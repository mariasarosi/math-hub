"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq, isNull } from "drizzle-orm";
import { getDb } from "@/db/client";
import { liveClasses, livePeers } from "@/db/schema";
import { requireTeacher } from "@/lib/auth";

export async function startClass(form: FormData) {
  const teacher = await requireTeacher();
  const title = String(form.get("title") ?? "").trim().slice(0, 120) || "Ora de matematică";
  const db = await getDb();
  // The database allows one open class, so a second click changes nothing.
  await db.insert(liveClasses).values({ title, teacherId: teacher.id }).onConflictDoNothing();
  revalidatePath("/panou", "layout");
  redirect("/panou/ora-live");
}

export async function endClass(id: string) {
  await requireTeacher();
  const db = await getDb();
  await db.update(liveClasses).set({ endedAt: new Date() }).where(and(eq(liveClasses.id, id), isNull(liveClasses.endedAt)));
  await db.delete(livePeers).where(eq(livePeers.classId, id));
  revalidatePath("/panou", "layout");
  redirect("/panou/ora-live");
}
