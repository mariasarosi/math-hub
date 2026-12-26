import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { TestBuilder } from "@/components/test-builder";
import { PageHeader } from "@/components/ui";
import { requireTeacher } from "@/lib/auth";
import { readId } from "@/lib/params";
import { getTest, listTestAttempts } from "@/server/tests";

export const metadata: Metadata = { title: "Editează testul" };

export default async function EditTestPage({ params }: { params: Promise<{ id: string }> }) {
  await requireTeacher();
  const id = await readId(params);
  const [test, attempts] = await Promise.all([getTest(id), listTestAttempts(id)]);
  if (!test) notFound();
  if (attempts.some((attempt) => attempt.startedAt)) redirect(`/panou/teste/${id}`);
  return (
    <>
      <PageHeader title="Editează testul" back={{ href: `/panou/teste/${id}`, label: test.title }} />
      <TestBuilder test={test} />
    </>
  );
}
