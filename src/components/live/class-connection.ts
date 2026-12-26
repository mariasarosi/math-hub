import type { PollRequest, PollResponse } from "@/app/api/live/[id]/route";
import type { PeerState } from "@/db/schema";

const POLL_MS = 1000;

export type RemotePeer = PollResponse["peers"][number] & { stream: MediaStream; connected: boolean };
type Link = { pc: RTCPeerConnection; stream: MediaStream; waitingCandidates: RTCIceCandidateInit[] };
type Tracks = { audio: MediaStreamTrack | null; video: MediaStreamTrack | null };

/**
 * Connects this browser directly to every other browser in the class (WebRTC mesh).
 * The server is used only to exchange the connection messages.
 *
 * For each pair, the browser with the greater id makes the offer. Each connection has
 * exactly one audio and one video channel from the start, so turning the camera on or
 * sharing the screen only replaces a track and never needs a new offer.
 */
export class ClassConnection {
  private peerId = crypto.randomUUID();
  private links = new Map<string, Link>();
  private outbox: PollRequest["signals"] = [];
  private peers: PollResponse["peers"] = [];
  private timer?: ReturnType<typeof setTimeout>;
  private stopped = false;

  constructor(
    private options: {
      classId: string;
      iceServers: RTCIceServer[];
      tracks: Tracks;
      state: PeerState;
      onPeers: (peers: RemotePeer[]) => void;
      onEnd: () => void;
      onOnline: (online: boolean) => void;
    },
  ) {}

  start() {
    void this.poll();
  }

  stop() {
    if (this.stopped) return;
    this.stopped = true;
    clearTimeout(this.timer);
    this.closeAll();
    // keepalive lets the message leave even while the page is closing.
    void this.request(true).catch(() => {});
  }

  setState(state: PeerState) {
    this.options.state = state;
  }

  async setTrack(kind: "audio" | "video", track: MediaStreamTrack | null) {
    this.options.tracks[kind] = track;
    await Promise.all(
      [...this.links.values()].map(async ({ pc }) => {
        const channel = pc.getTransceivers().find((t) => t.receiver.track.kind === kind);
        await channel?.sender.replaceTrack(track);
      }),
    );
  }

  private async request(leave = false): Promise<PollResponse> {
    const signals = this.outbox;
    this.outbox = [];
    try {
      const response = await fetch(`/api/live/${this.options.classId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ peerId: this.peerId, state: this.options.state, signals, leave } satisfies PollRequest),
        keepalive: leave,
      });
      if (!response.ok) throw new Error(`Live class request failed: ${response.status}`);
      return await response.json();
    } catch (error) {
      this.outbox = [...signals, ...this.outbox]; // try again with the next request
      throw error;
    }
  }

  private async poll() {
    try {
      const { ended, joined, peers, signals } = await this.request();
      if (this.stopped) return;
      this.options.onOnline(true);
      if (ended) {
        this.stopped = true;
        this.closeAll();
        this.options.onEnd();
        return;
      }
      if (joined && this.links.size > 0) {
        // The others already dropped this browser, so join again as a new one.
        this.closeAll();
        this.peerId = crypto.randomUUID();
        this.peers = [];
      } else {
        this.peers = peers;
        const present = new Set(peers.map((peer) => peer.id));
        for (const id of this.links.keys()) if (!present.has(id)) this.close(id);
        for (const { id } of peers) if (!this.links.has(id)) await this.connect(id);
        for (const { from, payload } of signals) await this.receive(from, payload);
      }
      this.emit();
    } catch {
      if (!this.stopped) this.options.onOnline(false);
    }
    if (!this.stopped) this.timer = setTimeout(() => this.poll(), POLL_MS);
  }

  private isCaller(peerId: string) {
    return this.peerId > peerId;
  }

  private async connect(peerId: string) {
    const pc = new RTCPeerConnection({ iceServers: this.options.iceServers });
    const link: Link = { pc, stream: new MediaStream(), waitingCandidates: [] };
    this.links.set(peerId, link);

    pc.onicecandidate = ({ candidate }) => {
      if (candidate) this.outbox.push({ to: peerId, payload: { candidate: candidate.toJSON() } });
    };
    pc.ontrack = ({ track }) => {
      link.stream.addTrack(track);
      this.emit();
    };
    pc.onconnectionstatechange = () => {
      if (pc.connectionState === "failed" && this.isCaller(peerId)) void this.offer(peerId, true);
      this.emit();
    };

    if (this.isCaller(peerId)) {
      for (const kind of ["audio", "video"] as const) {
        const channel = pc.addTransceiver(kind, { direction: "sendrecv" });
        await channel.sender.replaceTrack(this.options.tracks[kind]);
      }
      await this.offer(peerId);
    }
  }

  private async offer(peerId: string, iceRestart = false) {
    const pc = this.links.get(peerId)?.pc;
    if (!pc) return;
    await pc.setLocalDescription(await pc.createOffer({ iceRestart }));
    this.outbox.push({ to: peerId, payload: { description: pc.localDescription!.toJSON() } });
  }

  private async receive(peerId: string, payload: { description?: RTCSessionDescriptionInit; candidate?: RTCIceCandidateInit }) {
    const link = this.links.get(peerId);
    if (!link) return;
    const { pc } = link;
    try {
      if (payload.description) {
        await pc.setRemoteDescription(payload.description);
        for (const candidate of link.waitingCandidates.splice(0)) await pc.addIceCandidate(candidate);
        if (payload.description.type === "offer") {
          for (const channel of pc.getTransceivers()) {
            channel.direction = "sendrecv";
            await channel.sender.replaceTrack(this.options.tracks[channel.receiver.track.kind as keyof Tracks]);
          }
          await pc.setLocalDescription(await pc.createAnswer());
          this.outbox.push({ to: peerId, payload: { description: pc.localDescription!.toJSON() } });
        }
      } else if (payload.candidate) {
        if (pc.remoteDescription) await pc.addIceCandidate(payload.candidate);
        else link.waitingCandidates.push(payload.candidate);
      }
    } catch (error) {
      console.warn("Live class: a connection message was ignored.", error);
    }
  }

  private close(peerId: string) {
    this.links.get(peerId)?.pc.close();
    this.links.delete(peerId);
  }

  private closeAll() {
    for (const id of [...this.links.keys()]) this.close(id);
  }

  private emit() {
    this.options.onPeers(
      this.peers.flatMap((peer) => {
        const link = this.links.get(peer.id);
        return link ? [{ ...peer, stream: link.stream, connected: link.pc.connectionState === "connected" }] : [];
      }),
    );
  }
}
