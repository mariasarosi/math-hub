import { describe, expect, it } from "vitest";
import { seedChapters } from "@/db/seed/lessons";
import { lessonPassages, search, slugify, tokenize } from "@/lib/search";

const passages = seedChapters.flatMap((chapter) =>
  chapter.lessons.flatMap((lesson) => lessonPassages({ ...lesson, id: lesson.key })),
);

describe("search over the demo lessons", () => {
  it.each([
    ["Cum aflu vârful unei parabole?", "gradul2", "Vârful parabolei"],
    ["cum rationalizez numitorul", "radicali", "Raționalizarea numitorului"],
    ["Care e formula pentru volumul piramidei?", "piramida", "Formule"],
    ["ecuatia tangentei la grafic", "derivate", "Ecuația tangentei"],
    ["reciproca lui pitagora", "pitagora", "Reciproca teoremei"],
    ["ce este panta", "gradul1", "Panta și monotonia"],
  ])("%s", (question, lessonId, place) => {
    expect(search(passages, question)[0]).toMatchObject({ lessonId, place });
  });

  it("returns nothing when the materials do not cover the question", () => {
    expect(search(passages, "Cine a scris Luceafărul?")).toEqual([]);
    expect(search(passages, "")).toEqual([]);
  });
});

describe("text helpers", () => {
  it("ignores diacritics and grammatical endings", () => {
    expect(tokenize("funcțiilor")).toEqual(tokenize("functii"));
  });
  it("builds section links", () => expect(slugify("Cum se aplică la examen")).toBe("cum-se-aplica-la-examen"));
});
