import { describe, expect, it } from "vitest";
import { autoPoints, deadline, GRACE_MS, isExpired, toGrade } from "@/lib/grading";

describe("toGrade", () => {
  it("goes from 1 to 10", () => {
    expect(toGrade(0, 10)).toBe(1);
    expect(toGrade(10, 10)).toBe(10);
    expect(toGrade(9, 10)).toBe(9.1);
  });
  it("does not divide by zero", () => expect(toGrade(0, 0)).toBe(1));
});

describe("time limit", () => {
  const start = new Date("2026-01-01T10:00:00Z");
  const end = deadline(start, 30);

  it("ends after the given minutes", () => expect(end.toISOString()).toBe("2026-01-01T10:30:00.000Z"));
  it("accepts a save inside the grace period", () => {
    expect(isExpired(start, 30, new Date(end.getTime() + GRACE_MS))).toBe(false);
  });
  it("rejects a save after the grace period", () => {
    expect(isExpired(start, 30, new Date(end.getTime() + GRACE_MS + 1))).toBe(true);
  });
});

describe("autoPoints", () => {
  const choice = { kind: "choice" as const, points: 3, correctOption: 0 };
  const open = { kind: "open" as const, points: 5, correctOption: null };

  it("scores multiple choice", () => {
    expect(autoPoints(choice, { choice: 0, text: "" })).toBe(3);
    expect(autoPoints(choice, { choice: 1, text: "" })).toBe(0);
    expect(autoPoints(choice, { choice: null, text: "" })).toBe(0);
  });
  it("leaves written answers to the teacher, unless they are blank", () => {
    expect(autoPoints(open, { choice: null, text: "x = 2" })).toBeNull();
    expect(autoPoints(open, { choice: null, text: "  " })).toBe(0);
  });
});
