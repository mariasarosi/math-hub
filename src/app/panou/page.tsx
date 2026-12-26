import Link from "next/link";
import { ArrowRight, ChevronRight, CircleCheck, Users } from "lucide-react";
import { AttemptList } from "@/components/attempt-list";
import { Avatar, EmptyState, Grade, PageHeader, ProgressBar, ProgressPie } from "@/components/ui";
import { requireUser, type CurrentUser } from "@/lib/auth";
import { count, formatDate } from "@/lib/format";
import { getLiveClass } from "@/server/live";
import { getProgress, listStudents } from "@/server/students";
import { listAllAttempts } from "@/server/tests";

export default async function HomePage() {
  const user = await requireUser();
  const liveClass = await getLiveClass();
  return (
    <>
      {liveClass && (
        <Link href="/panou/ora-live" className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-pen px-5 py-4 text-white hover:bg-pen-dark">
          <span className="text-lg font-semibold">Acum în direct: {liveClass.title}</span>
          <span className="inline-flex items-center gap-2 font-semibold">Intră în oră <ArrowRight className="size-5" aria-hidden="true" /></span>
        </Link>
      )}
      {user.role === "teacher" ? <TeacherHome user={user} /> : <StudentHome user={user} />}
    </>
  );
}

async function StudentHome({ user }: { user: CurrentUser }) {
  const progress = await getProgress(user);
  const todo = progress.attempts.filter((attempt) => attempt.status === "assigned" || attempt.status === "started");
  const next = progress.nextLesson;

  return (
    <>
      <PageHeader title={`Salut, ${user.name.split(" ")[0]}`} description={`Te pregătești pentru ${user.goal}.`} />

      <section className="card grid gap-8 p-6 sm:p-8 md:grid-cols-[1fr_9rem]">
        <div>
          {next ? (
            <>
              <p className="font-medium text-muted">Urmează în {next.chapterTitle}</p>
              <h2 className="mt-1 text-2xl font-medium sm:text-3xl">{next.title}</h2>
              <p className="mt-2 text-lg text-muted">{next.summary}</p>
              <Link href={`/panou/resurse/${next.id}`} className="btn btn-primary mt-6">
                Deschide lecția <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </>
          ) : (
            <>
              <h2 className="text-2xl font-medium">{progress.lessonCount ? "Ai parcurs toată materia" : "Încă nu sunt lecții"}</h2>
              <p className="mt-2 text-lg text-muted">
                {progress.lessonCount ? "Recapitulează lecțiile sau exersează la teste." : "Lecțiile apar aici imediat ce profesorul le publică."}
              </p>
            </>
          )}
        </div>
        <div className="flex items-center gap-5 md:flex-col md:items-start">
          <ProgressPie value={progress.percent} label="Materie parcursă" />
          <div>
            <p className="font-heading text-4xl font-medium tabular-nums">{progress.percent}%</p>
            <p className="text-muted">{progress.doneCount} din {count(progress.lessonCount, "lecție", "lecții")}</p>
          </div>
        </div>
      </section>

      <section className="mt-12">
        <h2 className="mb-4 text-2xl font-medium">Teste de rezolvat</h2>
        {todo.length > 0 ? (
          <AttemptList attempts={todo} hrefFor={(attempt) => `/panou/teste/rezolva/${attempt.id}`} />
        ) : (
          <p className="flex items-center gap-2 text-lg text-muted">
            <CircleCheck className="size-5 text-brand" aria-hidden="true" /> Nu ai niciun test de rezolvat.
          </p>
        )}
      </section>

      {progress.graded.length > 0 && (
        <section className="mt-12">
          <div className="mb-4 flex items-baseline justify-between gap-4">
            <h2 className="text-2xl font-medium">Ultimele note</h2>
            <Link href="/panou/progres" className="font-semibold text-brand underline underline-offset-2">Tot progresul</Link>
          </div>
          <AttemptList attempts={progress.graded.slice(-3).reverse()} hrefFor={(attempt) => `/panou/teste/rezolva/${attempt.id}`} />
        </section>
      )}
    </>
  );
}

async function TeacherHome({ user }: { user: CurrentUser }) {
  const [students, attempts] = await Promise.all([listStudents(), listAllAttempts()]);
  const progress = await Promise.all(students.map((student) => getProgress(student)));
  const toGrade = attempts.filter((attempt) => attempt.status === "submitted");

  return (
    <>
      <PageHeader
        title={`Bună, ${user.name.split(" ")[0]}`}
        description={toGrade.length ? `Ai ${count(toGrade.length, "lucrare", "lucrări")} de corectat.` : "Toate lucrările sunt corectate."}
      >
        <Link href="/panou/resurse/nou" className="btn btn-secondary">Lecție nouă</Link>
        <Link href="/panou/teste/nou" className="btn btn-primary">Test nou</Link>
      </PageHeader>

      {toGrade.length > 0 && (
        <section className="mb-12">
          <h2 className="mb-4 text-2xl font-medium">De corectat</h2>
          <ul className="card divide-y divide-line">
            {toGrade.map((attempt) => (
              <li key={attempt.id}>
                <Link href={`/panou/teste/corecteaza/${attempt.id}`} className="flex items-center gap-4 rounded-xl px-5 py-4 transition-colors hover:bg-brand-soft/50">
                  <Avatar name={attempt.studentName} />
                  <div className="min-w-0 flex-1">
                    <p className="text-lg font-semibold">{attempt.title}</p>
                    <p className="text-muted">{attempt.studentName}, predat pe {formatDate(attempt.submittedAt!)}</p>
                  </div>
                  <span className="hidden font-semibold text-brand sm:block">Corectează</span>
                  <ChevronRight className="size-5 shrink-0 text-muted" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section>
        <h2 className="mb-4 text-2xl font-medium">Elevii tăi</h2>
        {students.length === 0 ? (
          <EmptyState icon={Users} title="Niciun elev încă" text="Trimite-le elevilor adresa site-ului. După ce își fac cont, apar aici." />
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">
            {students.map((student, i) => (
              <li key={student.id}>
                <Link href={`/panou/elevi/${student.id}`} className="card block p-5 transition-colors hover:border-brand">
                  <div className="flex items-center gap-3">
                    <Avatar name={student.name} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-lg font-semibold">{student.name}</p>
                      <p className="text-muted">{student.goal}</p>
                    </div>
                    {progress[i].average !== null && <Grade value={progress[i].average!} />}
                  </div>
                  <div className="mt-4 flex items-center gap-3">
                    <div className="flex-1"><ProgressBar value={progress[i].percent} label={`Materie parcursă de ${student.name}`} /></div>
                    <span className="w-10 text-right font-medium text-muted tabular-nums">{progress[i].percent}%</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
