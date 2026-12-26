import { and, asc, eq, inArray, isNull, lt, ne } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db/client";
import { liveClasses, livePeers, liveSignals, users, type PeerState } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

/** A browser that stays silent this long has left the class. */
const SILENCE_MS = 15_000;

const bodySchema = z.object({
  peerId: z.uuid(),
  state: z.object({ mic: z.boolean(), camera: z.boolean(), screen: z.boolean() }),
  signals: z.array(z.object({ to: z.uuid(), payload: z.record(z.string(), z.unknown()) })).max(200),
  leave: z.boolean().optional(),
});

export type PollRequest = z.input<typeof bodySchema>;
export type PollResponse = {
  ended: boolean;
  /** True when the server did not know this browser: first call, or it was silent for too long. */
  joined: boolean;
  peers: { id: string; name: string; role: "teacher" | "student"; state: PeerState }[];
  signals: { from: string; payload: Record<string, unknown> }[];
};

/**
 * Each browser in the class calls this every second. It says "I'm here", delivers its
 * WebRTC messages for the others and collects the ones waiting for it.
 * The video itself never passes through the server.
 */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "unauthorized" }, { status: 401 });
  const { id: classId } = await params;
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success || !z.uuid().safeParse(classId).success) return Response.json({ error: "invalid" }, { status: 400 });
  const { peerId, state, signals, leave } = parsed.data;

  const db = await getDb();
  const [open] = await db.select({ id: liveClasses.id }).from(liveClasses).where(and(eq(liveClasses.id, classId), isNull(liveClasses.endedAt)));
  if (!open) return Response.json({ ended: true, joined: false, peers: [], signals: [] } satisfies PollResponse);

  const mine = and(eq(livePeers.id, peerId), eq(livePeers.userId, user.id), eq(livePeers.classId, classId));
  if (leave) {
    await db.delete(livePeers).where(mine);
    return Response.json({ ended: false, joined: false, peers: [], signals: [] } satisfies PollResponse);
  }

  await db.delete(livePeers).where(and(eq(livePeers.classId, classId), ne(livePeers.id, peerId), lt(livePeers.lastSeen, new Date(Date.now() - SILENCE_MS))));
  const [known] = await db.update(livePeers).set({ lastSeen: new Date(), state }).where(mine).returning({ id: livePeers.id });
  if (!known) {
    const [inserted] = await db.insert(livePeers).values({ id: peerId, classId, userId: user.id, state }).onConflictDoNothing().returning({ id: livePeers.id });
    if (!inserted) return Response.json({ error: "peer id already used" }, { status: 409 });
  }

  const peers = await db
    .select({ id: livePeers.id, name: users.name, role: users.role, state: livePeers.state })
    .from(livePeers)
    .innerJoin(users, eq(users.id, livePeers.userId))
    .where(and(eq(livePeers.classId, classId), ne(livePeers.id, peerId)));

  const present = new Set(peers.map((peer) => peer.id));
  const outgoing = signals.filter((signal) => present.has(signal.to));
  if (outgoing.length > 0) {
    await db.insert(liveSignals).values(outgoing.map(({ to, payload }) => ({ fromPeer: peerId, toPeer: to, payload })));
  }
  const incoming = await db.select().from(liveSignals).where(eq(liveSignals.toPeer, peerId)).orderBy(asc(liveSignals.id));
  if (incoming.length > 0) await db.delete(liveSignals).where(inArray(liveSignals.id, incoming.map((signal) => signal.id)));

  return Response.json({
    ended: false,
    joined: !known,
    peers,
    signals: incoming.map((signal) => ({ from: signal.fromPeer, payload: signal.payload as Record<string, unknown> })),
  } satisfies PollResponse);
}
