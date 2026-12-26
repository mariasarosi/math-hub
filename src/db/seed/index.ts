import { randomBytes } from "node:crypto";
import type { Db } from "../client";
import * as t from "../schema";
import { DEMO_STUDENT_EMAIL, DEMO_TEACHER_EMAIL, type Level } from "../../lib/constants";
import { hashPassword } from "../../lib/password";
import { seedChapters } from "./lessons";
import { seedTests } from "./tests";

const daysAgo = (days: number, extraMinutes = 0) =>
  new Date(Date.now() - days * 86_400_000 + extraMinutes * 60_000);

type SeedStudent = { name: string; email: string; goal: Level; done: string[] };

// Fictional people, only for the demo.
const students: SeedStudent[] = [
  { name: "Andrei Popa", email: DEMO_STUDENT_EMAIL, goal: "Bacalaureat", done: ["gradul1", "limite"] },
  { name: "Ioana Marin", email: "ioana@demo.mathhub.ro", goal: "Bacalaureat", done: ["gradul1", "gradul2", "limite", "derivate"] },
  { name: "Matei Dobre", email: "matei@demo.mathhub.ro", goal: "Evaluarea Națională", done: ["radicali"] },
  { name: "Sofia Rusu", email: "sofia@demo.mathhub.ro", goal: "Evaluarea Națională", done: ["radicali", "formule", "pitagora", "trigonometrie", "prisma"] },
];

type SeedAnswer = { choice?: number; text?: string; points?: number; comment?: string };
type SeedAttempt = {
  test: string;
  student: number;
  day: number;
  /** Omitted while the student has not started the test. */
  answers?: SeedAnswer[];
  /** Omitted while the teacher has not graded the test. */
  feedback?: string;
};

const attempts: SeedAttempt[] = [
  {
    test: "gradul1", student: 0, day: 12,
    answers: [
      { choice: 1, points: 2 },
      { choice: 2, points: 3 },
      { text: "b = 1 pentru că f(0) = 1.\n2a + 1 = 5, deci a = 2.\nf(x) = 2x + 1", points: 4, comment: "Corect. Scrie și de unde vine ecuația: f(2) = 5." },
    ],
    feedback: "Foarte bine! Mai ai puțin de lucrat la explicarea pașilor.",
  },
  { test: "gradul2", student: 0, day: 1 },
  {
    test: "derivate", student: 0, day: 5,
    answers: [
      { choice: 2, points: 3 },
      { text: "f'(x) = 2x, f'(1) = 2\ny - 2 = 2(x - 1)", points: 5, comment: "Nu te opri aici. Adu ecuația la forma finală: y = 2x." },
    ],
    feedback: "Stăpânești regulile de derivare.",
  },
  {
    test: "gradul1", student: 1, day: 12,
    answers: [{ choice: 1, points: 2 }, { choice: 2, points: 3 }, { text: "f(x) = 2x + 1, din sistemul f(0) = 1, f(2) = 5", points: 5 }],
    feedback: "Impecabil.",
  },
  {
    test: "gradul2", student: 1, day: 1,
    answers: [{ choice: 0, points: 2 }, { choice: 3, points: 3 }, { text: "S = 4, P = 1\nx1^2 + x2^2 = S^2 - 2P = 16 - 2 = 14" }],
  },
  {
    test: "algebra", student: 2, day: 6,
    answers: [{ choice: 0, points: 2 }, { choice: 0, points: 0 }, { text: "(x+1)^2 + 4", points: 3, comment: "Ai găsit pătratul. Lipsește concluzia: un pătrat este cel puțin 0." }],
    feedback: "Recitește lecția despre formulele de calcul prescurtat.",
  },
  {
    test: "algebra", student: 3, day: 2,
    answers: [{ choice: 0, points: 2 }, { choice: 1, points: 3 }, { text: "x^2 + 2x + 5 = (x+1)^2 + 4 și (x+1)^2 >= 0, deci suma e cel puțin 4" }],
  },
];

/** Fills an empty database with lessons, tests and fictional students. */
export async function seedDemo(db: Db) {
  // Demo accounts are entered with one click, so nobody needs their password.
  const passwordHash = await hashPassword(randomBytes(24).toString("hex"));

  await db.transaction(async (tx) => {
    await tx.insert(t.users).values({ name: "Elena Ionescu", email: DEMO_TEACHER_EMAIL, role: "teacher", passwordHash });

    const studentIds: string[] = [];
    for (const { name, email, goal } of students) {
      const [row] = await tx.insert(t.users).values({ name, email, goal, passwordHash, createdAt: daysAgo(30) }).returning();
      studentIds.push(row.id);
    }

    const lessonIds = new Map<string, string>();
    for (const [position, { lessons, ...chapter }] of seedChapters.entries()) {
      const [chapterRow] = await tx.insert(t.chapters).values({ ...chapter, position }).returning();
      for (const [index, { key, ...lesson }] of lessons.entries()) {
        const [row] = await tx
          .insert(t.lessons)
          .values({ ...lesson, content: lesson.content.trim(), chapterId: chapterRow.id, position: index })
          .returning({ id: t.lessons.id });
        lessonIds.set(key, row.id);
      }
    }

    for (const [index, student] of students.entries()) {
      await tx.insert(t.lessonProgress).values(
        student.done.map((key, i) => ({
          studentId: studentIds[index],
          lessonId: lessonIds.get(key)!,
          completedAt: daysAgo((student.done.length - i) * 3),
        })),
      );
    }

    const testRows = new Map<string, { id: string; questionIds: string[] }>();
    for (const { key, questions, ...test } of seedTests) {
      const [row] = await tx.insert(t.tests).values({ ...test, createdAt: daysAgo(14) }).returning();
      const inserted = await tx
        .insert(t.questions)
        .values(questions.map((question, position) => ({ ...question, testId: row.id, position })))
        .returning({ id: t.questions.id, position: t.questions.position });
      inserted.sort((a, b) => a.position - b.position);
      testRows.set(key, { id: row.id, questionIds: inserted.map((q) => q.id) });
    }

    for (const attempt of attempts) {
      const test = testRows.get(attempt.test)!;
      const taken = attempt.answers !== undefined;
      const graded = attempt.feedback !== undefined;
      const [row] = await tx
        .insert(t.attempts)
        .values({
          testId: test.id,
          studentId: studentIds[attempt.student],
          assignedAt: daysAgo(attempt.day + 1),
          startedAt: taken ? daysAgo(attempt.day) : null,
          submittedAt: taken ? daysAgo(attempt.day, 17) : null,
          gradedAt: graded ? daysAgo(attempt.day - 1) : null,
          feedback: attempt.feedback ?? "",
        })
        .returning({ id: t.attempts.id });
      if (attempt.answers) {
        await tx.insert(t.answers).values(
          attempt.answers.map((answer, i) => ({ ...answer, attemptId: row.id, questionId: test.questionIds[i] })),
        );
      }
    }
  });
}
