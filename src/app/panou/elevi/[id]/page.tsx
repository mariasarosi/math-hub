import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AttemptList } from "@/components/attempt-list";
import { ProgressView } from "@/components/progress-view";
import { PageHeader } from "@/components/ui";
import { requireTeacher } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { readId } from "@/lib/params";
import { getProgress, getStudent } from "@/server/students";

export const metadata: Metadata = { title: "Elev" };

export default async function StudentPage({ params }: { params: Promise<{ id: string }> }) {
  await requireTeacher();
  const student = await getStudent(await readId(params));
  if (!student) notFound();
  const progress = await getProgress(student);

  return (
    <>
      <PageHeader
        title={student.name}
        description={<>{student.goal}. {student.email}, cont creat pe {formatDate(student.createdAt)}.</>}
        back={{ href: "/panou/elevi", label: "Elevi" }}
      />
      <ProgressView progress={progress} />
      {progress.attempts.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 text-2xl font-medium">Toate testele</h2>
          <AttemptList attempts={progress.attempts} hrefFor={(attempt) => (attempt.submittedAt ? `/panou/teste/corecteaza/${attempt.id}` : `/panou/teste/${attempt.testId}`)} />
        </section>
      )}
    </>
  );
}
