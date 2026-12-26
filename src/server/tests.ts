import "server-only";
import { and, asc, desc, eq, isNotNull, isNull, sql, type SQL } from "drizzle-orm";
import { getDb } from "@/db/client";
import { answers, attempts, questions, tests, users } from "@/db/schema";
import { autoPoints, deadline, isExpired, toGrade } from "@/lib/grading";

export type AttemptStatus = "assigned" | "started" | "submitted" | "graded";

/** Closes an attempt and scores everything that does not need the teacher. */
export async function finishAttempt(attemptId: string, submittedAt: Date) {
  const db = await getDb();
  await db.transaction(async (tx) => {
    // The condition makes sure that only one request can close the attempt.
    const [closed] = await tx
      .update(attempts)
      .set({ submittedAt })
      .where(and(eq(attempts.id, attemptId), isNull(attempts.submittedAt)))
      .returning({ id: attempts.id });
    if (!closed) return;

    const rows = await tx
      .select({ question: questions, answer: answers })
      .from(answers)
      .innerJoin(questions, eq(questions.id, answers.questionId))
      .where(eq(answers.attemptId, attemptId));
    let needsTeacher = false;
    for (const { question, answer } of rows) {
      const points = autoPoints(question, answer);
      if (points === null) needsTeacher = true;
      await tx
        .update(answers)
        .set({ points })
        .where(and(eq(answers.attemptId, attemptId), eq(answers.questionId, question.id)));
    }
    if (!needsTeacher) await tx.update(attempts).set({ gradedAt: submittedAt }).where(eq(attempts.id, attemptId));
  });
}

/** A student can close the browser during a test, so expired attempts are closed when somebody looks at them. */
async function closeExpiredAttempts() {
  const db = await getDb();
  const open = await db
    .select({ id: attempts.id, startedAt: attempts.startedAt, duration: tests.durationMinutes })
    .from(attempts)
    .innerJoin(tests, eq(tests.id, attempts.testId))
    .where(and(isNotNull(attempts.startedAt), isNull(attempts.submittedAt)));
  for (const { id, startedAt, duration } of open) {
    if (startedAt && isExpired(startedAt, duration)) await finishAttempt(id, deadline(startedAt, duration));
  }
}

async function selectAttempts(where?: SQL) {
  await closeExpiredAttempts();
  const db = await getDb();
  const rows = await db
    .select({
      id: attempts.id,
      testId: attempts.testId,
      studentId: attempts.studentId,
      assignedAt: attempts.assignedAt,
      startedAt: attempts.startedAt,
      submittedAt: attempts.submittedAt,
      gradedAt: attempts.gradedAt,
      feedback: attempts.feedback,
      title: tests.title,
      description: tests.description,
      durationMinutes: tests.durationMinutes,
      studentName: users.name,
      points: sql`(select coalesce(sum(${answers.points}), 0) from ${answers} where ${answers.attemptId} = ${attempts.id})`.mapWith(Number),
      total: sql`(select coalesce(sum(${questions.points}), 0) from ${questions} where ${questions.testId} = ${attempts.testId})`.mapWith(Number),
      questionCount: sql`(select count(*) from ${questions} where ${questions.testId} = ${attempts.testId})`.mapWith(Number),
    })
    .from(attempts)
    .innerJoin(tests, eq(tests.id, attempts.testId))
    .innerJoin(users, eq(users.id, attempts.studentId))
    .where(where)
    .orderBy(desc(attempts.assignedAt), asc(users.name));

  return rows.map((row) => {
    const status: AttemptStatus = row.gradedAt ? "graded" : row.submittedAt ? "submitted" : row.startedAt ? "started" : "assigned";
    return { ...row, status, grade: row.gradedAt ? toGrade(row.points, row.total) : null };
  });
}

export type Attempt = Awaited<ReturnType<typeof selectAttempts>>[number];

export const listAllAttempts = () => selectAttempts();
export const listStudentAttempts = (studentId: string) => selectAttempts(eq(attempts.studentId, studentId));
export const listTestAttempts = (testId: string) => selectAttempts(eq(attempts.testId, testId));
export const getAttempt = async (id: string): Promise<Attempt | undefined> => (await selectAttempts(eq(attempts.id, id)))[0];

export async function listTests() {
  const db = await getDb();
  const [testRows, attemptRows, questionRows] = await Promise.all([
    db.select().from(tests).orderBy(desc(tests.createdAt), asc(tests.title)),
    selectAttempts(),
    db.select({ testId: questions.testId }).from(questions),
  ]);
  return testRows.map((test) => ({
    ...test,
    questionCount: questionRows.filter((q) => q.testId === test.id).length,
    attempts: attemptRows.filter((attempt) => attempt.testId === test.id),
  }));
}

export async function getTest(id: string) {
  const db = await getDb();
  const [test] = await db.select().from(tests).where(eq(tests.id, id));
  if (!test) return null;
  const questionRows = await db.select().from(questions).where(eq(questions.testId, id)).orderBy(asc(questions.position));
  return { ...test, questions: questionRows };
}

/** The questions as a student may see them during the test: no solution and no correct option. */
export async function getOpenQuestions(attemptId: string) {
  const db = await getDb();
  return db
    .select({
      id: questions.id,
      kind: questions.kind,
      prompt: questions.prompt,
      points: questions.points,
      options: questions.options,
      choice: answers.choice,
      text: answers.text,
    })
    .from(answers)
    .innerJoin(questions, eq(questions.id, answers.questionId))
    .where(eq(answers.attemptId, attemptId))
    .orderBy(asc(questions.position));
}

/** Questions with answers, points and solutions. Only for the teacher, or for the student after grading. */
export async function getReviewedAnswers(attemptId: string) {
  const db = await getDb();
  return db
    .select({ question: questions, answer: answers })
    .from(answers)
    .innerJoin(questions, eq(questions.id, answers.questionId))
    .where(eq(answers.attemptId, attemptId))
    .orderBy(asc(questions.position));
}
