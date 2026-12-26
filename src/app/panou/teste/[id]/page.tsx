import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ConfirmButton, SubmitButton } from "@/components/buttons";
import { Note } from "@/components/hand";
import { Markdown } from "@/components/markdown";
import { Avatar, Badge, Grade, PageHeader } from "@/components/ui";
import { requireTeacher } from "@/lib/auth";
import { count, formatDate, formatNumber } from "@/lib/format";
import { readId } from "@/lib/params";
import { assignTest, deleteTest, unassignTest } from "@/server/actions/tests";
import { listStudents } from "@/server/students";
import { getTest, listTestAttempts } from "@/server/tests";

export const metadata: Metadata = { title: "Test" };

export default async function TestPage({ params }: { params: Promise<{ id: string }> }) {
  await requireTeacher();
  const id = await readId(params);
  const [test, attempts, students] = await Promise.all([getTest(id), listTestAttempts(id), listStudents()]);
  if (!test) notFound();

  const canEdit = attempts.every((attempt) => !attempt.startedAt);
  const total = test.questions.reduce((sum, question) => sum + question.points, 0);
  const available = students.filter((student) => !attempts.some((attempt) => attempt.studentId === student.id));

  return (
    <>
      <PageHeader
        title={test.title}
        description={`${test.description ? `${test.description} ` : ""}${count(test.durationMinutes, "minut", "minute")}.`}
        back={{ href: "/panou/teste", label: "Teste" }}
      >
        <ConfirmButton action={deleteTest.bind(null, id)} title="Ștergi testul?" text="Se șterg definitiv întrebările, răspunsurile elevilor și notele la acest test." confirmLabel="Șterge testul">Șterge</ConfirmButton>
        {canEdit && <Link href={`/panou/teste/${id}/editare`} className="btn btn-primary">Editează testul</Link>}
      </PageHeader>

      <section>
        <h2 className="section-title">Elevi</h2>
        {attempts.length > 0 && (
          <ul className="card mb-6 divide-y divide-line overflow-hidden">
            {attempts.map((attempt) => (
              <li key={attempt.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3.5">
                <Avatar name={attempt.studentName} />
                <div className="min-w-0 flex-1 wrap-anywhere">
                  <p className="font-semibold">{attempt.studentName}</p>
                  <p className="text-muted">
                    {attempt.submittedAt ? `Predat pe ${formatDate(attempt.submittedAt)}` : attempt.startedAt ? "Lucrează acum" : `Primit pe ${formatDate(attempt.assignedAt)}`}
                  </p>
                </div>
                {attempt.status === "graded" && <Grade value={attempt.grade!} />}
                {attempt.status === "submitted" && <Link href={`/panou/teste/corecteaza/${attempt.id}`} className="btn btn-primary">Corectează</Link>}
                {attempt.status === "graded" && <Link href={`/panou/teste/corecteaza/${attempt.id}`} className="btn btn-quiet">Vezi lucrarea</Link>}
                {attempt.status === "started" && <Badge tone="pen">În lucru</Badge>}
                {attempt.status === "assigned" && <form action={unassignTest.bind(null, attempt.id)}><SubmitButton className="btn-quiet">Retrage</SubmitButton></form>}
              </li>
            ))}
          </ul>
        )}

        {available.length > 0 ? (
          <form action={assignTest.bind(null, id)} className="card p-5">
            <fieldset>
              <legend className="contents"><span className="font-semibold">Dă testul elevilor</span></legend>
              <div className="mt-3 grid gap-x-6 sm:grid-cols-2">
                {available.map((student) => (
                  <label key={student.id} className="flex min-h-11 cursor-pointer items-center gap-3">
                    <input type="checkbox" name="student" value={student.id} className="size-5 accent-brand" />
                    <span>{student.name} <span className="text-muted">({student.goal})</span></span>
                  </label>
                ))}
              </div>
            </fieldset>
            <SubmitButton className="btn-primary mt-4">Trimite testul</SubmitButton>
          </form>
        ) : (
          <p className="text-muted">{students.length ? "Toți elevii au primit testul." : "Încă nu ai elevi. După ce își fac cont, le poți da testul de aici."}</p>
        )}
      </section>

      <section className="mt-12">
        <h2 className="section-title flex flex-wrap items-center gap-x-3">Întrebări <Note>{formatNumber(total)} puncte + 1 din oficiu</Note></h2>
        {!canEdit && <p className="mb-4 text-muted">Un elev a început testul, așa că întrebările nu mai pot fi schimbate.</p>}
        <ol className="card divide-y divide-line overflow-hidden">
          {test.questions.map((question, index) => (
            <li key={question.id} className="flex gap-3 px-5 py-4 text-lg">
              <span className="font-bold">{index + 1}.</span>
              <div className="min-w-0 flex-1"><Markdown small>{question.prompt}</Markdown></div>
              <span className="shrink-0 text-base text-muted">{formatNumber(question.points)} p</span>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
