import type { Metadata } from "next";
import Link from "next/link";
import { Users } from "lucide-react";
import { EmptyState, PageHeader, ProgressBar } from "@/components/ui";
import { requireTeacher } from "@/lib/auth";
import { formatGrade } from "@/lib/format";
import { getProgress, listStudents } from "@/server/students";

export const metadata: Metadata = { title: "Elevi" };

export default async function StudentsPage() {
  await requireTeacher();
  const students = await listStudents();
  const rows = await Promise.all(students.map(async (student) => ({ student, progress: await getProgress(student) })));

  return (
    <>
      <PageHeader title="Elevi" description="Cât a parcurs fiecare și ce note are la teste." />
      {rows.length === 0 ? (
        <EmptyState icon={Users} title="Niciun elev încă" text="Trimite-le elevilor adresa site-ului. După ce își fac cont, apar aici." />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-left">
            <thead className="border-b border-line text-[15px] text-muted">
              <tr className="[&>th]:px-5 [&>th]:py-3 [&>th]:font-semibold">
                <th scope="col">Elev</th>
                <th scope="col" className="hidden md:table-cell">Examen</th>
                <th scope="col" className="w-1/3">Materie parcursă</th>
                <th scope="col" className="text-right">Media</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map(({ student, progress }) => (
                <tr key={student.id} className="relative transition-colors hover:bg-brand-soft/50 [&>td]:px-5 [&>td]:py-4">
                  <td>
                    <Link href={`/panou/elevi/${student.id}`} className="text-lg font-semibold after:absolute after:inset-0">{student.name}</Link>
                    <span className="block text-muted md:hidden">{student.goal}</span>
                  </td>
                  <td className="hidden text-muted md:table-cell">{student.goal}</td>
                  <td>
                    <span className="mb-1.5 block font-medium tabular-nums">{progress.percent}%</span>
                    <ProgressBar value={progress.percent} label={`Materie parcursă de ${student.name}`} />
                  </td>
                  <td className="text-right text-lg font-bold tabular-nums">{progress.average === null ? <span className="font-normal text-muted">fără note</span> : formatGrade(progress.average)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
