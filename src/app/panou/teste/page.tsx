import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Timer } from "lucide-react";
import { AttemptList } from "@/components/attempt-list";
import { Note } from "@/components/hand";
import { EmptyState, PageHeader } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { count } from "@/lib/format";
import { listStudentAttempts, listTests } from "@/server/tests";

export const metadata: Metadata = { title: "Teste" };

export default async function TestsPage() {
  const user = await requireUser();
  return user.role === "teacher" ? <TeacherTests /> : <StudentTests studentId={user.id} />;
}

async function StudentTests({ studentId }: { studentId: string }) {
  const attempts = await listStudentAttempts(studentId);
  const open = attempts.filter((a) => a.status === "assigned" || a.status === "started");
  const finished = attempts.filter((a) => a.status === "submitted" || a.status === "graded");
  const href = (attempt: { id: string }) => `/panou/teste/rezolva/${attempt.id}`;

  return (
    <>
      <PageHeader title="Teste" description="Cronometrul pornește abia când apeși „Începe testul”." />
      {attempts.length === 0 && <EmptyState icon={Timer} title="Niciun test încă" text="Testele apar aici când ți le dă profesorul." />}
      {open.length > 0 && <section className="mb-12"><h2 className="section-title flex items-center gap-3">De rezolvat <Note>hai că poți!</Note></h2><AttemptList attempts={open} hrefFor={href} /></section>}
      {finished.length > 0 && <section><h2 className="section-title">Predate</h2><AttemptList attempts={finished} hrefFor={href} /></section>}
    </>
  );
}

async function TeacherTests() {
  const tests = await listTests();
  return (
    <>
      <PageHeader title="Teste" description="Creezi testul, îl dai elevilor, apoi corectezi.">
        <Link href="/panou/teste/nou" className="btn btn-primary">Test nou</Link>
      </PageHeader>
      {tests.length === 0 ? (
        <EmptyState icon={Timer} title="Niciun test încă" text="Un test poate avea grile, care se punctează singure, și exerciții cu răspuns scris.">
          <Link href="/panou/teste/nou" className="btn btn-primary">Creează primul test</Link>
        </EmptyState>
      ) : (
        <ul className="card divide-y divide-line overflow-hidden">
          {tests.map((test) => {
            const waiting = test.attempts.filter((a) => a.status === "submitted").length;
            const handedIn = test.attempts.filter((a) => a.submittedAt).length;
            return (
              <li key={test.id}>
                <Link href={`/panou/teste/${test.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3.5 transition-colors hover:bg-paper sm:flex-nowrap">
                  <div className={`min-w-0 flex-1 ${waiting > 0 ? "max-sm:basis-full" : ""}`}>
                    <p className="font-semibold">{test.title}</p>
                    <p className="text-muted">
                      {count(test.questionCount, "întrebare", "întrebări")}, {count(test.durationMinutes, "minut", "minute")}.{" "}
                      {test.attempts.length === 0 ? "Încă nedat elevilor." : `Predat de ${handedIn} din ${count(test.attempts.length, "elev", "elevi")}.`}
                    </p>
                  </div>
                  {waiting > 0 && <Note className="text-pen">{waiting} de corectat</Note>}
                  <ChevronRight className="size-5 shrink-0 text-muted" aria-hidden="true" />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
