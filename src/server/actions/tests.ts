"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq, inArray, isNotNull, isNull } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db/client";
import { answers, attempts, questions, tests, users } from "@/db/schema";
import { requireStudent, requireTeacher } from "@/lib/auth";
import { deadline, isExpired } from "@/lib/grading";
import { finishAttempt } from "../tests";
import type { FormState } from "./auth";

const refresh = () => revalidatePath("/panou", "layout");

/* ------------------------------- Teacher ------------------------------ */

const questionSchema = z
  .object({
    kind: z.enum(["choice", "open"]),
    prompt: z.string().trim().min(1, "Scrie enunțul fiecărei întrebări.").max(5000),
    points: z.number("Scrie punctajul fiecărei întrebări.").positive("Fiecare întrebare trebuie să aibă un punctaj mai mare ca 0.").max(100),
    options: z.array(z.string().trim()).max(6),
    correctOption: z.number().int().min(0).nullable(),
    solution: z.string().trim().max(5000),
  })
  .superRefine((question, context) => {
    if (question.kind !== "choice") return;
    if (question.options.length < 2 || question.options.some((option) => !option)) {
      context.addIssue({ code: "custom", message: "Completează toate variantele de răspuns la grile." });
    } else if (question.correctOption === null || question.correctOption >= question.options.length) {
      context.addIssue({ code: "custom", message: "Alege varianta corectă la fiecare grilă." });
    }
  })
  .transform((question) => (question.kind === "open" ? { ...question, options: [], correctOption: null } : question));

const testSchema = z.object({
  title: z.string().trim().min(3, "Scrie titlul testului.").max(160),
  description: z.string().trim().max(300),
  durationMinutes: z.number("Scrie durata în minute.").int("Durata trebuie să fie un număr întreg.").min(1, "Durata minimă este 1 minut.").max(300, "Durata maximă este 300 de minute."),
  questions: z.array(questionSchema).min(1, "Adaugă cel puțin o întrebare.").max(50),
});

export type TestInput = z.input<typeof testSchema>;

export async function saveTest(id: string | null, input: TestInput): Promise<FormState> {
  await requireTeacher();
  const parsed = testSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { questions: questionRows, ...test } = parsed.data;

  const db = await getDb();
  const testId = await db.transaction(async (tx) => {
    let savedId = id;
    if (savedId) {
      // Changing questions after a student started would make the results wrong.
      const [started] = await tx
        .select({ id: attempts.id })
        .from(attempts)
        .where(and(eq(attempts.testId, savedId), isNotNull(attempts.startedAt)))
        .limit(1);
      if (started) return null;
      await tx.update(tests).set(test).where(eq(tests.id, savedId));
      await tx.delete(questions).where(eq(questions.testId, savedId));
    } else {
      const [row] = await tx.insert(tests).values(test).returning({ id: tests.id });
      savedId = row.id;
    }
    await tx.insert(questions).values(questionRows.map((question, position) => ({ ...question, testId: savedId, position })));
    return savedId;
  });
  if (!testId) return { error: "Un elev a început deja testul, așa că întrebările nu mai pot fi schimbate." };
  refresh();
  redirect(`/panou/teste/${testId}`);
}

export async function deleteTest(id: string) {
  await requireTeacher();
  const db = await getDb();
  await db.delete(tests).where(eq(tests.id, id));
  refresh();
  redirect("/panou/teste");
}

export async function assignTest(testId: string, form: FormData) {
  await requireTeacher();
  const ids = z.array(z.uuid()).parse(form.getAll("student"));
  if (ids.length === 0) return;
  const db = await getDb();
  const students = await db.select({ id: users.id }).from(users).where(and(inArray(users.id, ids), eq(users.role, "student")));
  if (students.length > 0) {
    await db.insert(attempts).values(students.map((student) => ({ testId, studentId: student.id }))).onConflictDoNothing();
  }
  refresh();
}

export async function unassignTest(attemptId: string) {
  await requireTeacher();
  const db = await getDb();
  await db.delete(attempts).where(and(eq(attempts.id, attemptId), isNull(attempts.startedAt)));
  refresh();
}

export async function gradeAttempt(attemptId: string, _: FormState, form: FormData): Promise<FormState> {
  await requireTeacher();
  const db = await getDb();
  const [attempt] = await db.select().from(attempts).where(and(eq(attempts.id, attemptId), isNotNull(attempts.submittedAt)));
  if (!attempt) return { error: "Elevul nu a predat încă testul." };

  const rows = await db.select().from(questions).where(eq(questions.testId, attempt.testId)).orderBy(questions.position);
  const graded: { questionId: string; points: number; comment: string }[] = [];
  for (const [index, question] of rows.entries()) {
    const raw = String(form.get(`points-${question.id}`) ?? "").trim().replace(",", ".");
    const points = Number(raw);
    if (raw === "" || !Number.isFinite(points) || points < 0 || points > question.points) {
      return { error: `Întrebarea ${index + 1}: scrie un punctaj între 0 și ${question.points}.` };
    }
    graded.push({ questionId: question.id, points, comment: String(form.get(`comment-${question.id}`) ?? "").trim().slice(0, 2000) });
  }

  await db.transaction(async (tx) => {
    for (const { questionId, ...values } of graded) {
      await tx.update(answers).set(values).where(and(eq(answers.attemptId, attemptId), eq(answers.questionId, questionId)));
    }
    const feedback = String(form.get("feedback") ?? "").trim().slice(0, 2000);
    await tx.update(attempts).set({ feedback, gradedAt: new Date() }).where(eq(attempts.id, attemptId));
  });
  refresh();
  redirect(`/panou/teste/${attempt.testId}`);
}

/* ------------------------------- Student ------------------------------ */

export async function startAttempt(attemptId: string) {
  const student = await requireStudent();
  const db = await getDb();
  await db.transaction(async (tx) => {
    const [attempt] = await tx
      .update(attempts)
      .set({ startedAt: new Date() })
      .where(and(eq(attempts.id, attemptId), eq(attempts.studentId, student.id), isNull(attempts.startedAt)))
      .returning();
    if (!attempt) return; // already started, for example in another tab
    const rows = await tx.select({ id: questions.id }).from(questions).where(eq(questions.testId, attempt.testId));
    await tx.insert(answers).values(rows.map((question) => ({ attemptId, questionId: question.id })));
  });
  refresh();
}

const answersSchema = z.array(
  z.object({ questionId: z.uuid(), choice: z.number().int().min(0).nullable(), text: z.string().max(20_000) }),
);

/** Saves all answers. With `submit`, it also hands in the test. Returns false when the time is up. */
export async function saveAnswers(attemptId: string, input: z.input<typeof answersSchema>, submit: boolean) {
  const student = await requireStudent();
  const values = answersSchema.parse(input);
  const db = await getDb();
  const [attempt] = await db
    .select({ startedAt: attempts.startedAt, submittedAt: attempts.submittedAt, duration: tests.durationMinutes })
    .from(attempts)
    .innerJoin(tests, eq(tests.id, attempts.testId))
    .where(and(eq(attempts.id, attemptId), eq(attempts.studentId, student.id)));
  if (!attempt?.startedAt || attempt.submittedAt) return false;

  const end = deadline(attempt.startedAt, attempt.duration);
  if (isExpired(attempt.startedAt, attempt.duration)) {
    await finishAttempt(attemptId, end);
    refresh();
    return false;
  }

  for (const { questionId, choice, text } of values) {
    await db.update(answers).set({ choice, text }).where(and(eq(answers.attemptId, attemptId), eq(answers.questionId, questionId)));
  }
  if (submit) {
    const now = new Date();
    await finishAttempt(attemptId, now < end ? now : end);
    refresh();
  }
  return true;
}
