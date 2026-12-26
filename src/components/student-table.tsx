import Link from "next/link";
import type { CurrentUser } from "@/lib/auth";
import { formatGrade } from "@/lib/format";
import { Avatar, ProgressBar } from "./ui";

type Row = { student: CurrentUser; progress: { percent: number; average: number | null } };

/** All the students, with progress and average. A click on a row opens the student's page. */
export function StudentTable({ rows }: { rows: Row[] }) {
  return (
    <div className="card overflow-hidden">
      <table className="w-full text-left">
        <thead className="border-b border-line text-sm text-muted">
          <tr className="[&>th]:px-3.5 sm:[&>th]:px-5 [&>th]:py-2.5 [&>th]:font-medium">
            <th scope="col">Elev</th>
            <th scope="col" className="w-1/3">Parcurs</th>
            <th scope="col" className="text-right">Media</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map(({ student, progress }) => (
            <tr key={student.id} className="relative transition-colors hover:bg-paper [&>td]:px-3.5 sm:[&>td]:px-5 [&>td]:py-3">
              <td>
                <span className="flex items-center gap-3">
                  <span className="hidden sm:block"><Avatar name={student.name} /></span>
                  <span>
                    <Link href={`/panou/elevi/${student.id}`} className="font-semibold wrap-anywhere after:absolute after:inset-0">{student.name}</Link>
                    <span className="block text-sm text-muted">{student.goal}</span>
                  </span>
                </span>
              </td>
              <td>
                <span className="flex items-center gap-3">
                  <span className="hidden flex-1 sm:block"><ProgressBar value={progress.percent} label={`Materie parcursă de ${student.name}`} /></span>
                  <span className="w-10 text-muted sm:text-right tabular-nums">{progress.percent}%</span>
                </span>
              </td>
              <td className="text-right font-bold tabular-nums">
                {progress.average === null ? <span className="font-normal text-muted">–</span> : formatGrade(progress.average)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
