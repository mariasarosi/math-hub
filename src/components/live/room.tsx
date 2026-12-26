"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle, Mic, MicOff, MonitorUp, PhoneOff, Video, VideoOff, type LucideIcon } from "lucide-react";
import { ClassConnection, type RemotePeer } from "./class-connection";
import { initials } from "@/lib/format";
import { endClass } from "@/server/actions/live";
import { ConfirmButton } from "../buttons";
import { FormError } from "../ui";

type Props = { classId: string; title: string; user: { name: string; role: "teacher" | "student" }; iceServers: RTCIceServer[] };

export function LiveRoom({ classId, title, user, iceServers }: Props) {
  const router = useRouter();
  const connection = useRef<ClassConnection | null>(null);
  const camera = useRef<MediaStream | null>(null);
  const screen = useRef<MediaStream | null>(null);
  const [joined, setJoined] = useState(false);
  const [joining, setJoining] = useState(false);
  const [notice, setNotice] = useState<string>();
  const [online, setOnline] = useState(true);
  const [peers, setPeers] = useState<RemotePeer[]>([]);
  const [mine, setMine] = useState({ mic: false, camera: false, screen: false });
  const [preview, setPreview] = useState<MediaStream | null>(null);

  const update = (state: typeof mine) => {
    setMine(state);
    connection.current?.setState(state);
  };

  function stopEverything() {
    connection.current?.stop();
    connection.current = null;
    for (const stream of [camera.current, screen.current]) stream?.getTracks().forEach((track) => track.stop());
    camera.current = null;
    screen.current = null;
  }

  // Leave the class when the page changes or the tab is closed.
  useEffect(() => {
    window.addEventListener("pagehide", stopEverything);
    return () => {
      window.removeEventListener("pagehide", stopEverything);
      stopEverything();
    };
  }, []);

  /** Camera and microphone if possible, otherwise only one of them, otherwise nothing. */
  async function openDevices() {
    for (const constraints of [
      { audio: true, video: { width: { ideal: 960 }, height: { ideal: 540 } } },
      { audio: true },
      { video: true },
    ]) {
      try {
        return await navigator.mediaDevices.getUserMedia(constraints);
      } catch {
        // Not allowed or not connected: try with less.
      }
    }
    return null;
  }

  async function join() {
    setJoining(true);
    const stream = await openDevices();
    camera.current = stream;
    const audio = stream?.getAudioTracks()[0] ?? null;
    const video = stream?.getVideoTracks()[0] ?? null;
    if (!audio || !video) {
      const missing = !audio && !video ? "camera și microfonul" : audio ? "camera" : "microfonul";
      setNotice(`Browserul nu a putut porni ${missing}. Ceilalți te văd în oră, iar tu îi vezi și îi auzi. Verifică permisiunile din bara de adresă, apoi intră din nou.`);
    }
    const state = { mic: Boolean(audio), camera: Boolean(video), screen: false };
    setMine(state);
    setPreview(stream);
    connection.current = new ClassConnection({
      classId,
      iceServers,
      tracks: { audio, video },
      state,
      onPeers: setPeers,
      onOnline: setOnline,
      onEnd: () => {
        stopEverything();
        setJoined(false);
        router.refresh();
      },
    });
    connection.current.start();
    setJoined(true);
    setJoining(false);
  }

  function leave() {
    stopEverything();
    setJoined(false);
    setPeers([]);
    setNotice(undefined);
  }

  function toggle(kind: "mic" | "camera") {
    const track = kind === "mic" ? camera.current?.getAudioTracks()[0] : camera.current?.getVideoTracks()[0];
    if (!track) return;
    track.enabled = !track.enabled;
    update({ ...mine, [kind]: track.enabled });
  }

  async function stopSharing() {
    screen.current?.getTracks().forEach((track) => track.stop());
    screen.current = null;
    const track = camera.current?.getVideoTracks()[0] ?? null;
    await connection.current?.setTrack("video", track);
    setPreview(camera.current);
    setMine((old) => {
      const state = { ...old, screen: false };
      connection.current?.setState(state);
      return state;
    });
  }

  async function toggleScreen() {
    if (mine.screen) return stopSharing();
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({ video: true });
      screen.current = stream;
      const [track] = stream.getVideoTracks();
      track.contentHint = "detail"; // keeps small text and formulas sharp
      track.onended = () => void stopSharing(); // the browser's own "stop sharing" button
      await connection.current?.setTrack("video", track);
      setPreview(stream);
      update({ ...mine, screen: true });
    } catch {
      // The person closed the window picker.
    }
  }

  if (!joined) {
    return (
      <section className="card max-w-xl p-6 sm:p-8">
        <p className="flex items-center gap-2 font-semibold text-pen"><span className="size-2.5 rounded-full bg-pen" /> În direct</p>
        <h2 className="mt-2 text-2xl font-medium">{title}</h2>
        <p className="mt-2 text-lg text-muted">Browserul îți cere voie să folosească microfonul și camera. Le poți opri oricând.</p>
        <div className="mt-6 flex flex-wrap gap-2">
          <button type="button" onClick={join} disabled={joining} className="btn btn-primary">
            {joining && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />} Intră în oră
          </button>
          {user.role === "teacher" && <EndButton classId={classId} />}
        </div>
      </section>
    );
  }

  const shared = peers.find((peer) => peer.state.screen);
  const others = peers.filter((peer) => peer !== shared);

  return (
    <section aria-label={title} className="on-board rounded-2xl bg-board p-3 text-white sm:p-4">
      <div className="mb-3 flex items-center justify-between gap-3 px-1">
        <h2 className="truncate text-lg font-medium">{title}</h2>
        <p className="shrink-0 text-chalk" role="status">{online ? (peers.length === 0 ? "Ești singur aici" : `${peers.length + 1} în oră`) : "Se reconectează"}</p>
      </div>
      {notice && <div className="mb-3"><FormError message={notice} /></div>}

      {shared && <div className="mb-3"><Tile name={shared.name} teacher={shared.role === "teacher"} stream={shared.stream} state={shared.state} connected={shared.connected} /></div>}
      <div className={`grid gap-3 ${others.length + 1 > 1 ? "sm:grid-cols-2" : ""} ${shared || others.length > 3 ? "lg:grid-cols-3" : ""}`}>
        {others.map((peer) => (
          <Tile key={peer.id} name={peer.name} teacher={peer.role === "teacher"} stream={peer.stream} state={peer.state} connected={peer.connected} />
        ))}
        <Tile name={`${user.name} (tu)`} teacher={user.role === "teacher"} stream={preview} state={mine} connected self />
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
        <Control on={mine.mic} icon={mine.mic ? Mic : MicOff} label={mine.mic ? "Oprește microfonul" : "Pornește microfonul"} onClick={() => toggle("mic")} />
        <Control on={mine.camera} icon={mine.camera ? Video : VideoOff} label={mine.camera ? "Oprește camera" : "Pornește camera"} onClick={() => toggle("camera")} />
        <Control on={!mine.screen} icon={MonitorUp} label={mine.screen ? "Oprește partajarea" : "Partajează ecranul"} onClick={toggleScreen} />
        <button type="button" onClick={leave} className="btn bg-white text-board hover:bg-chalk"><PhoneOff className="size-5" aria-hidden="true" /> Ieși</button>
        {user.role === "teacher" && <EndButton classId={classId} />}
      </div>
    </section>
  );
}

function EndButton({ classId }: { classId: string }) {
  return (
    <ConfirmButton action={endClass.bind(null, classId)} title="Închei ora?" text="Toți elevii sunt scoși din oră." confirmLabel="Încheie ora" className="btn-danger">
      Încheie ora
    </ConfirmButton>
  );
}

function Control({ on, icon: Icon, label, onClick }: { on: boolean; icon: LucideIcon; label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} title={label} className={`grid size-12 place-items-center rounded-full transition-colors ${on ? "bg-white/14 hover:bg-white/24" : "bg-pen hover:bg-pen-dark"}`}>
      <Icon className="size-5" aria-hidden="true" />
    </button>
  );
}

function Tile({ name, teacher, stream, state, connected, self = false }: { name: string; teacher: boolean; stream: MediaStream | null; state: RemotePeer["state"]; connected: boolean; self?: boolean }) {
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    if (video.current && video.current.srcObject !== stream) video.current.srcObject = stream;
  }, [stream]);
  const visible = connected && (state.camera || state.screen);

  return (
    <figure className="relative aspect-video overflow-hidden rounded-xl bg-[#3d181e]">
      {/* The video stays in the page even when hidden, because it also plays the sound. */}
      <video
        ref={video}
        autoPlay
        playsInline
        muted={self}
        className={`size-full ${state.screen ? "object-contain" : "object-cover"} ${self && !state.screen ? "-scale-x-100" : ""} ${visible ? "" : "opacity-0"}`}
      />
      {!visible && (
        <span className="absolute inset-0 grid place-items-center">
          {connected ? (
            <span aria-hidden="true" className="grid size-20 place-items-center rounded-full bg-board-light text-2xl font-bold">{initials(name)}</span>
          ) : (
            <span className="flex items-center gap-2 text-chalk"><LoaderCircle className="size-5 animate-spin" aria-hidden="true" /> Se conectează</span>
          )}
        </span>
      )}
      <figcaption className="absolute bottom-2 left-2 flex max-w-[calc(100%-1rem)] items-center gap-2 rounded-md bg-black/65 px-2.5 py-1 text-[15px] font-medium">
        {!state.mic && <MicOff className="size-4 shrink-0" aria-label="Microfon oprit" />}
        <span className="truncate">{name}{teacher && !self ? ", profesor" : ""}</span>
      </figcaption>
    </figure>
  );
}
