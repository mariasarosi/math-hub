import "server-only";
import { and, asc, eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import { users } from "@/db/schema";
import type { CurrentUser } from "@/lib/auth";
import { percent } from "@/lib/format";
import { listChapters } from "./resources";
import { listStudentAttempts } from "./tests";

const studentFields = { id: users.id, name: users.name, email: users.email, role: users.role, goal: users.goal, createdAt: users.createdAt };

export async function listStudents() {
  const db = await getDb();
  return db.select(studentFields).from(users).where(eq(users.role, "student")).orderBy(asc(users.name));
}

export async function getStudent(id: string) {
  const db = await getDb();
  const [student] = await db.select(studentFields).from(users).where(and(eq(users.id, id), eq(users.role, "student")));
  return student ?? null;
}

/** False only in a new app, before the teacher makes the first account. */
export async function hasTeacher() {
  const db = await getDb();
  const [teacher] = await db.select({ id: users.id }).from(users).where(eq(users.role, "teacher")).limit(1);
  return Boolean(teacher);
}

/** Everything about how a student is doing. Only chapters for the student's own exam count. */
export async function getProgress(student: CurrentUser) {
  const [allChapters, attempts] = await Promise.all([listChapters(student), listStudentAttempts(student.id)]);
  const chapters = allChapters
    .filter((chapter) => chapter.level === student.goal && chapter.lessons.length > 0)
    .map((chapter) => {
      const done = chapter.lessons.filter((lesson) => lesson.done).length;
      return { ...chapter, done, percent: percent(done, chapter.lessons.length) };
    });
  const lessons = chapters.flatMap((chapter) => chapter.lessons.map((lesson) => ({ ...lesson, chapterTitle: chapter.title })));
  const done = lessons.filter((lesson) => lesson.done).length;
  const graded = attempts
    .filter((attempt) => attempt.status === "graded")
    .sort((a, b) => a.submittedAt!.getTime() - b.submittedAt!.getTime());
  const average = graded.length ? graded.reduce((sum, attempt) => sum + attempt.grade!, 0) / graded.length : null;

  return {
    chapters,
    attempts,
    /** Oldest first. */
    graded,
    average,
    lessonCount: lessons.length,
    doneCount: done,
    percent: percent(done, lessons.length),
    nextLesson: lessons.find((lesson) => !lesson.done) ?? null,
  };
}
