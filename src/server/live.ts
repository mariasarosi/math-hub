import "server-only";
import { eq, isNull } from "drizzle-orm";
import { getDb } from "@/db/client";
import { liveClasses, users } from "@/db/schema";

/** The class that is live right now, if there is one. */
export async function getLiveClass() {
  const db = await getDb();
  const [row] = await db
    .select({ id: liveClasses.id, title: liveClasses.title, startedAt: liveClasses.startedAt, teacherName: users.name })
    .from(liveClasses)
    .innerJoin(users, eq(users.id, liveClasses.teacherId))
    .where(isNull(liveClasses.endedAt));
  return row ?? null;
}

/** STUN lets browsers find each other; TURN relays the video when a network blocks direct connections. */
export function getIceServers(): RTCIceServer[] {
  const servers: RTCIceServer[] = [{ urls: "stun:stun.l.google.com:19302" }];
  if (process.env.TURN_URL) {
    servers.push({
      urls: process.env.TURN_URL,
      username: process.env.TURN_USERNAME,
      credential: process.env.TURN_CREDENTIAL,
    });
  }
  return servers;
}
