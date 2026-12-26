import type { Metadata } from "next";
import { Users } from "lucide-react";
import { InviteButton } from "@/components/invite-button";
import { StudentTable } from "@/components/student-table";
import { EmptyState, PageHeader } from "@/components/ui";
import { requireTeacher } from "@/lib/auth";
import { getProgress, listStudents } from "@/server/students";

export const metadata: Metadata = { title: "Elevi" };

export default async function StudentsPage() {
  await requireTeacher();
  const students = await listStudents();
  const rows = await Promise.all(students.map(async (student) => ({ student, progress: await getProgress(student) })));

  if (rows.length === 0) {
    return (
      <>
        <PageHeader title="Elevi" />
        <EmptyState icon={Users} title="Niciun elev încă" text="Trimite-le elevilor linkul de înscriere. După ce își fac cont, apar aici.">
          <InviteButton className="btn-primary" />
        </EmptyState>
      </>
    );
  }
  return (
    <>
      <PageHeader title="Elevi" description="Cât a parcurs fiecare și ce medie are la teste."><InviteButton /></PageHeader>
      <StudentTable rows={rows} />
    </>
  );
}
