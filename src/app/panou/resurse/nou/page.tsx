import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LessonForm } from "@/components/lesson-form";
import { PageHeader } from "@/components/ui";
import { requireTeacher } from "@/lib/auth";
import { listChapters } from "@/server/resources";

export const metadata: Metadata = { title: "Lecție nouă" };

export default async function NewLessonPage() {
  const user = await requireTeacher();
  const chapters = await listChapters(user);
  if (chapters.length === 0) redirect("/panou/resurse/capitol"); // a lesson needs a chapter
  return (
    <>
      <PageHeader title="Lecție nouă" back={{ href: "/panou/resurse", label: "Lecții" }} />
      <LessonForm chapters={chapters.map(({ id, title, level }) => ({ id, title, level }))} />
    </>
  );
}
