/** Pure functions for timing and scoring tests. Covered by tests/grading.test.ts. */

/** Extra time for the last save to travel over a slow connection. */
export const GRACE_MS = 15_000;

export function deadline(startedAt: Date, durationMinutes: number) {
  return new Date(startedAt.getTime() + durationMinutes * 60_000);
}

export function isExpired(startedAt: Date, durationMinutes: number, now = new Date()) {
  return now.getTime() > deadline(startedAt, durationMinutes).getTime() + GRACE_MS;
}

/** Romanian grade from 1 to 10: one point is given by default ("din oficiu"). */
export function toGrade(points: number, total: number) {
  if (total <= 0) return 1;
  return Math.round((1 + (9 * points) / total) * 100) / 100;
}

type Gradable = { kind: "choice" | "open"; points: number; correctOption: number | null };

/**
 * Points that need no teacher: multiple choice, and open questions left blank.
 * Returns null when a person has to read the answer.
 */
export function autoPoints(question: Gradable, answer: { choice: number | null; text: string }) {
  if (question.kind === "choice") {
    return answer.choice !== null && answer.choice === question.correctOption ? question.points : 0;
  }
  return answer.text.trim() === "" ? 0 : null;
}
