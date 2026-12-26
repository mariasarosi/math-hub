import type { Metadata } from "next";
import { TestBuilder } from "@/components/test-builder";
import { PageHeader } from "@/components/ui";
import { requireTeacher } from "@/lib/auth";

export const metadata: Metadata = { title: "Test nou" };

export default async function NewTestPage() {
  await requireTeacher();
  return (
    <>
      <PageHeader title="Test nou" back={{ href: "/panou/teste", label: "Teste" }} />
      <TestBuilder />
    </>
  );
}
