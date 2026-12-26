"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq, max } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db/client";
import { chapters, files, lessonProgress, lessons } from "@/db/schema";
import { requireStudent, requireTeacher } from "@/lib/auth";
import { FILE_TYPES, LEVELS, MAX_FILE_BYTES } from "@/lib/constants";
import type { FormState } from "./auth";

const refresh = () => revalidatePath("/panou", "layout");

const chapterSchema = z.object({
  title: z.string().trim().min(3, "Scrie titlul capitolului.").max(120),
  description: z.string().trim().max(300),
  level: z.enum(LEVELS),
});

/** Creates a chapter, or updates it when `id` is given. */
export async function saveChapter(id: string | null, _: FormState, form: FormData): Promise<FormState> {
  await requireTeacher();
  const parsed = chapterSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const db = await getDb();
  if (id) {
    await db.update(chapters).set(parsed.data).where(eq(chapters.id, id));
  } else {
    const [last] = await db.select({ position: max(chapters.position) }).from(chapters);
    await db.insert(chapters).values({ ...parsed.data, position: (last.position ?? -1) + 1 });
  }
  refresh();
  redirect("/panou/resurse");
}

export async function deleteChapter(id: string) {
  await requireTeacher();
  const db = await getDb();
  await db.delete(chapters).where(eq(chapters.id, id));
  refresh();
  redirect("/panou/resurse");
}

const lessonSchema = z.object({
  title: z.string().trim().min(3, "Scrie titlul lecției.").max(160),
  summary: z.string().trim().max(300, "Rezumatul poate avea cel mult 300 de caractere."),
  chapterId: z.uuid("Alege capitolul."),
  minutes: z.coerce.number("Scrie durata în minute.").int().min(1, "Durata minimă este 1 minut.").max(300, "Durata maximă este 300 de minute."),
  content: z.string().max(100_000, "Lecția este prea lungă."),
  published: z.string().optional().transform((value) => value === "on"),
});

export async function saveLesson(id: string | null, _: FormState, form: FormData): Promise<FormState> {
  await requireTeacher();
  const parsed = lessonSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const db = await getDb();
  let lessonId = id;
  if (lessonId) {
    await db.update(lessons).set({ ...parsed.data, updatedAt: new Date() }).where(eq(lessons.id, lessonId));
  } else {
    const [last] = await db
      .select({ position: max(lessons.position) })
      .from(lessons)
      .where(eq(lessons.chapterId, parsed.data.chapterId));
    const [row] = await db
      .insert(lessons)
      .values({ ...parsed.data, position: (last.position ?? -1) + 1 })
      .returning({ id: lessons.id });
    lessonId = row.id;
  }
  refresh();
  redirect(`/panou/resurse/${lessonId}`);
}

export async function deleteLesson(id: string) {
  await requireTeacher();
  const db = await getDb();
  await db.delete(lessons).where(eq(lessons.id, id));
  refresh();
  redirect("/panou/resurse");
}

/** The first bytes tell the real type; the name and the declared type can lie. */
function hasExpectedSignature(bytes: Uint8Array, mime: string) {
  const start = Buffer.from(bytes.subarray(0, 12)).toString("latin1");
  if (mime === "application/pdf") return start.startsWith("%PDF-");
  if (mime === "image/png") return start.startsWith("\x89PNG");
  if (mime === "image/jpeg") return start.startsWith("\xff\xd8\xff");
  return start.startsWith("RIFF") && start.endsWith("WEBP");
}

export async function uploadFile(lessonId: string, _: FormState, form: FormData): Promise<FormState> {
  await requireTeacher();
  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) return { error: "Alege un fișier." };
  if (file.size > MAX_FILE_BYTES) return { error: "Fișierul depășește 8 MB. Alege unul mai mic." };
  const data = new Uint8Array(await file.arrayBuffer());
  if (!(file.type in FILE_TYPES) || !hasExpectedSignature(data, file.type)) {
    return { error: "Poți încărca doar fișiere PDF, PNG, JPG sau WEBP." };
  }

  let pages: string[] = [];
  if (file.type === "application/pdf") {
    try {
      const { extractText } = await import("unpdf");
      // The PDF reader takes over the buffer it gets, so it receives a copy.
      const { text } = await extractText(data.slice(), { mergePages: false });
      // PostgreSQL text can't contain the null character.
      pages = text.map((page) => page.replaceAll("\0", ""));
    } catch {
      // A scanned or protected PDF still can be downloaded; it just isn't searchable.
    }
  }

  const db = await getDb();
  await db.insert(files).values({ lessonId, name: file.name.slice(0, 200), mime: file.type, size: file.size, data, pages });
  refresh();
  return {};
}

export async function deleteFile(id: string) {
  await requireTeacher();
  const db = await getDb();
  await db.delete(files).where(eq(files.id, id));
  refresh();
}

export async function setLessonDone(lessonId: string, done: boolean) {
  const student = await requireStudent();
  const db = await getDb();
  if (done) {
    await db.insert(lessonProgress).values({ studentId: student.id, lessonId }).onConflictDoNothing();
  } else {
    await db
      .delete(lessonProgress)
      .where(and(eq(lessonProgress.studentId, student.id), eq(lessonProgress.lessonId, lessonId)));
  }
  refresh();
}
