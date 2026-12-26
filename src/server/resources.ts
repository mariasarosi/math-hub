import "server-only";
import { and, asc, eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import { chapters, files, lessonProgress, lessons } from "@/db/schema";
import type { CurrentUser } from "@/lib/auth";

/** Students never see drafts. */
const canSee = (user: CurrentUser) => (user.role === "teacher" ? undefined : eq(lessons.published, true));

/** Chapters in order, each with its lessons. `done` is about the given user. */
export async function listChapters(user: CurrentUser) {
  const db = await getDb();
  const [chapterRows, lessonRows, doneRows] = await Promise.all([
    db.select().from(chapters).orderBy(asc(chapters.position), asc(chapters.title)),
    db
      .select({
        id: lessons.id,
        chapterId: lessons.chapterId,
        title: lessons.title,
        summary: lessons.summary,
        minutes: lessons.minutes,
        published: lessons.published,
      })
      .from(lessons)
      .where(canSee(user))
      .orderBy(asc(lessons.position), asc(lessons.title)),
    db.select({ lessonId: lessonProgress.lessonId }).from(lessonProgress).where(eq(lessonProgress.studentId, user.id)),
  ]);
  const done = new Set(doneRows.map((row) => row.lessonId));
  return chapterRows.map((chapter) => ({
    ...chapter,
    lessons: lessonRows
      .filter((lesson) => lesson.chapterId === chapter.id)
      .map((lesson) => ({ ...lesson, done: done.has(lesson.id) })),
  }));
}

export async function getLesson(id: string, user: CurrentUser) {
  const db = await getDb();
  const [row] = await db
    .select({ lesson: lessons, chapter: chapters })
    .from(lessons)
    .innerJoin(chapters, eq(chapters.id, lessons.chapterId))
    .where(and(eq(lessons.id, id), canSee(user)));
  if (!row) return null;

  const [attachments, [progress]] = await Promise.all([
    db
      .select({ id: files.id, name: files.name, mime: files.mime, size: files.size })
      .from(files)
      .where(eq(files.lessonId, id))
      .orderBy(asc(files.createdAt)),
    db
      .select()
      .from(lessonProgress)
      .where(and(eq(lessonProgress.lessonId, id), eq(lessonProgress.studentId, user.id))),
  ]);
  return { ...row.lesson, chapter: row.chapter, files: attachments, done: Boolean(progress) };
}
