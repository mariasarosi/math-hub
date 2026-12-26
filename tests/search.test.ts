import { describe, expect, it } from "vitest";
import { seedChapters } from "@/db/seed/lessons";
import { lessonPassages, search, slugify, tokenize } from "@/lib/search";

const passages = seedChapters.flatMap((chapter) =>
  chapter.lessons.flatMap((lesson) => lessonPassages({ ...lesson, id: lesson.title })),
);

describe("search over the starter lessons", () => {
  it.each([
    ["Cum aflu vârful unei parabole?", "Funcția de gradul al II-lea", "Vârful parabolei"],
    ["cum rationalizez numitorul", "Radicali: scoaterea și introducerea factorilor", "Raționalizarea numitorului"],
    ["Care e formula pentru volumul piramidei?", "Piramida regulată", "Formule"],
    ["ecuatia tangentei la grafic", "Derivate: tabel și reguli de calcul", "Ecuația tangentei"],
    ["reciproca lui pitagora", "Teorema lui Pitagora", "Reciproca teoremei"],
    ["ce este panta", "Funcția de gradul I", "Panta și monotonia"],
  ])("%s", (question, lessonTitle, place) => {
    expect(search(passages, question)[0]).toMatchObject({ lessonTitle, place });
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
