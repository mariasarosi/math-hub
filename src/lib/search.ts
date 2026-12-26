/**
 * Local search over the teacher's materials (BM25 ranking, no external service).
 * Covered by tests/search.test.ts.
 */

export type Passage = {
  lessonId: string;
  lessonTitle: string;
  /** Section heading, or "fisa.pdf · pagina 2" for attachments. */
  place: string;
  href: string;
  text: string;
};

export const stripDiacritics = (text: string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "");

/** "Cum se aplică" -> "cum-se-aplica". Used for the links to lesson sections. */
export const slugify = (text: string) =>
  stripDiacritics(text).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const STOP_WORDS = new Set(
  ("a ai al ale am ar are as asta au avea ca care ce cel cea cand cat cu cum da daca de deci din dintre dintr despre e ea ei el este esti eu fac face " +
    "fi fie fost iar ii il imi in intr intre isi la le lui mai ma mi ne nu o pe pentru poate pot prin sa sau se si sunt " +
    "te ti tu un una unde unei unui vreau va explica afla calculez calculeaza inseamna spune arata").split(" "),
);

// Longest first, so "formulelor" loses "elor" and not only "r".
const ENDINGS = ["urilor", "iilor", "ilor", "elor", "ului", "iile", "iei", "ile", "ele", "uri", "lui", "lor", "ii", "ul", "ei", "ea", "ie", "ia", "le", "a", "e", "i", "u"];

function stem(word: string) {
  for (const ending of ENDINGS) {
    if (word.endsWith(ending) && word.length - ending.length >= 4) return word.slice(0, -ending.length);
  }
  return word;
}

export function tokenize(text: string) {
  return (stripDiacritics(text).toLowerCase().match(/[a-z]{2,}|\d+/g) ?? [])
    .filter((word) => !STOP_WORDS.has(word))
    .map(stem);
}

/** Splits a lesson into one passage for each "## heading". */
export function lessonPassages(lesson: { id: string; title: string; summary: string; content: string }): Passage[] {
  const href = `/panou/resurse/${lesson.id}`;
  const [intro, ...sections] = lesson.content.split(/^## +/m);
  const passages: Passage[] = [];
  const add = (place: string, text: string, anchor = "") => {
    if (text.trim()) {
      passages.push({ lessonId: lesson.id, lessonTitle: lesson.title, place, href: href + anchor, text: text.trim() });
    }
  };

  add("Introducere", intro);
  for (const section of sections) {
    const [heading, ...body] = section.split("\n");
    add(heading.trim(), body.join("\n"), `#${slugify(heading)}`);
  }
  return passages;
}

export function search(passages: Passage[], query: string, limit = 4): Passage[] {
  const terms = [...new Set(tokenize(query))];
  if (terms.length === 0 || passages.length === 0) return [];

  // Titles count more than the body, so their words are repeated.
  const documents = passages.map((p) => tokenize(`${p.lessonTitle} ${p.lessonTitle} ${p.place} ${p.place} ${p.place} ${p.text}`));
  const averageLength = documents.reduce((sum, words) => sum + words.length, 0) / documents.length;
  const K1 = 1.4;
  const B = 0.6;

  const scores = documents.map(() => 0);
  for (const term of terms) {
    const frequencies = documents.map((words) => words.filter((word) => word === term).length);
    const containing = frequencies.filter(Boolean).length;
    if (containing === 0) continue;
    const rarity = Math.log(1 + (documents.length - containing + 0.5) / (containing + 0.5));
    frequencies.forEach((tf, i) => {
      const length = 1 - B + (B * documents[i].length) / averageLength;
      scores[i] += (rarity * tf * (K1 + 1)) / (tf + K1 * length);
    });
  }

  const best = Math.max(...scores);
  return passages
    .map((passage, i) => ({ passage, score: scores[i] }))
    .filter(({ score }) => score > 0 && score >= best * 0.45)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ passage }) => passage);
}
