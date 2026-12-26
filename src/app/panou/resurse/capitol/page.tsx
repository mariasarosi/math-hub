import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ConfirmButton } from "@/components/buttons";
import { ChapterForm } from "@/components/chapter-form";
import { PageHeader } from "@/components/ui";
import { requireTeacher } from "@/lib/auth";
import { count } from "@/lib/format";
import { deleteChapter } from "@/server/actions/resources";
import { listChapters } from "@/server/resources";

export const metadata: Metadata = { title: "Capitol" };

/** New chapter, or an existing one when the address has ?id=... */
export default async function ChapterPage({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  const user = await requireTeacher();
  const { id } = await searchParams;
  const chapter = id ? (await listChapters(user)).find((c) => c.id === id) : undefined;
  if (id && !chapter) notFound();

  return (
    <>
      <PageHeader title={chapter ? "Editează capitolul" : "Capitol nou"} back={{ href: "/panou/resurse", label: "Lecții" }}>
        {chapter && (
          <ConfirmButton
            action={deleteChapter.bind(null, chapter.id)}
            title="Ștergi capitolul?"
            text={`Se șterg definitiv capitolul „${chapter.title}” și ${count(chapter.lessons.length, "lecție", "lecții")} din el, împreună cu fișierele lor.`}
            confirmLabel="Șterge capitolul"
          >
            Șterge
          </ConfirmButton>
        )}
      </PageHeader>
      <ChapterForm chapter={chapter} />
    </>
  );
}
