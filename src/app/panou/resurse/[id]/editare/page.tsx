import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ConfirmButton } from "@/components/buttons";
import { LessonForm } from "@/components/lesson-form";
import { PageHeader } from "@/components/ui";
import { requireTeacher } from "@/lib/auth";
import { readId } from "@/lib/params";
import { deleteLesson } from "@/server/actions/resources";
import { getLesson, listChapters } from "@/server/resources";

export const metadata: Metadata = { title: "Editează lecția" };

export default async function EditLessonPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireTeacher();
  const [lesson, chapters] = await Promise.all([getLesson(await readId(params), user), listChapters(user)]);
  if (!lesson) notFound();
  const { id, title, summary, chapterId, minutes, content, published } = lesson;

  return (
    <>
      <PageHeader title="Editează lecția" back={{ href: `/panou/resurse/${id}`, label: title }}>
        <ConfirmButton
          action={deleteLesson.bind(null, id)}
          title="Ștergi lecția?"
          text={`Se șterg definitiv „${title}”, fișierele ei și progresul elevilor la această lecție.`}
          confirmLabel="Șterge lecția"
        >
          Șterge
        </ConfirmButton>
      </PageHeader>
      <LessonForm
        lesson={{ id, title, summary, chapterId, minutes, content, published }}
        chapters={chapters.map((chapter) => ({ id: chapter.id, title: chapter.title, level: chapter.level }))}
      />
    </>
  );
}
