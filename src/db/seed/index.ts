import type { Db } from "../client";
import * as t from "../schema";
import { seedChapters } from "./lessons";
import { seedTests } from "./tests";

/** Fills a new database with starter lessons and tests. The teacher can edit or delete all of them. */
export async function seedContent(db: Db) {
  await db.transaction(async (tx) => {
    for (const [position, { lessons, ...chapter }] of seedChapters.entries()) {
      const [chapterRow] = await tx.insert(t.chapters).values({ ...chapter, position }).returning({ id: t.chapters.id });
      await tx.insert(t.lessons).values(
        lessons.map((lesson, index) => ({ ...lesson, content: lesson.content.trim(), chapterId: chapterRow.id, position: index })),
      );
    }
    for (const { questions, ...test } of seedTests) {
      const [testRow] = await tx.insert(t.tests).values(test).returning({ id: t.tests.id });
      await tx.insert(t.questions).values(questions.map((question, position) => ({ ...question, testId: testRow.id, position })));
    }
  });
}
