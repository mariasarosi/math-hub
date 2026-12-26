import type { Metadata } from "next";
import { ProgressView } from "@/components/progress-view";
import { PageHeader } from "@/components/ui";
import { requireStudent } from "@/lib/auth";
import { getProgress } from "@/server/students";

export const metadata: Metadata = { title: "Progres" };

export default async function ProgressPage() {
  const student = await requireStudent();
  return (
    <>
      <PageHeader title="Progresul tău" description={`Materia pentru ${student.goal}.`} />
      <ProgressView progress={await getProgress(student)} />
    </>
  );
}
