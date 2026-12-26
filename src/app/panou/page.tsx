import Link from "next/link";
import { ArrowRight, Check, ChevronRight, CircleCheck, Video } from "lucide-react";
import { AttemptList } from "@/components/attempt-list";
import { Sphere } from "@/components/figures";
import { Note } from "@/components/hand";
import { InviteButton } from "@/components/invite-button";
import { StudentTable } from "@/components/student-table";
import { Avatar, PageHeader, ProgressBar, ProgressPie, Stats } from "@/components/ui";
import { requireUser, type CurrentUser } from "@/lib/auth";
import { count, formatDate, formatGrade } from "@/lib/format";
import { getLiveClass } from "@/server/live";
import { listChapters } from "@/server/resources";
import { getProgress, listStudents } from "@/server/students";
import { listAllAttempts, listTests } from "@/server/tests";

export default async function HomePage() {
  const user = await requireUser();
  const liveClass = await getLiveClass();
  return (
    <>
      {liveClass && (
        <Link href="/panou/ora-live" className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-pen px-5 py-4 text-white hover:bg-pen-dark">
          <span className="font-semibold">Acum în direct: {liveClass.title}</span>
          <span className="inline-flex items-center gap-2 font-semibold">Intră în oră <ArrowRight className="size-5" aria-hidden="true" /></span>
        </Link>
      )}
      {user.role === "teacher" ? <TeacherHome user={user} /> : <StudentHome user={user} />}
    </>
  );
}

/** The burgundy panel at the top of the page, with the turning sphere on the right. */
function Hero({ label, title, text, children }: { label: string; title: string; text: string; children?: React.ReactNode }) {
  return (
    <section className="on-board relative flex min-h-72 items-center overflow-hidden rounded-2xl bg-board p-6 text-chalk sm:p-9">
      <Sphere className="absolute top-1/2 -right-24 w-88 -translate-y-1/2 max-sm:hidden" />
      <div className="relative z-10 sm:max-w-[56%]">
        <p className="text-chalk-dim">{label}</p>
        <h2 className="mt-2 text-3xl leading-[1.15] font-medium text-cream">{title}</h2>
        <p className="mt-3 text-base">{text}</p>
        {children && <div className="mt-7 flex flex-wrap items-center gap-x-3 gap-y-2">{children}</div>}
      </div>
    </section>
  );
}

async function StudentHome({ user }: { user: CurrentUser }) {
  const progress = await getProgress(user);
  const todo = progress.attempts.filter((attempt) => attempt.status === "assigned" || attempt.status === "started");
  const next = progress.nextLesson;

  return (
    <>
      <PageHeader title={`Salut, ${user.name.split(" ")[0]}`} description={`Te pregătești pentru ${user.goal}.`} />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_21rem]">
        {next ? (
          <Hero label={`Urmează în ${next.chapterTitle}`} title={next.title} text={next.summary}>
            <Link href={`/panou/resurse/${next.id}`} className="btn btn-light">Deschide lecția <ArrowRight className="size-4" aria-hidden="true" /></Link>
            <Note arrow="left" className="text-cream">{progress.doneCount > 0 ? "aici ai rămas" : "începe de aici"}</Note>
          </Hero>
        ) : progress.lessonCount > 0 ? (
          <Hero label="Felicitări" title="Ai parcurs toată materia" text="Recapitulează lecțiile sau exersează la teste." />
        ) : (
          <Hero label="În curând" title="Încă nu sunt lecții" text="Apar aici imediat ce profesorul le publică." />
        )}

        <section className="card p-5">
          <div className="flex items-center gap-5">
            <ProgressPie value={progress.percent} label="Materie parcursă" />
            <div>
              <h2 className="font-heading text-4xl leading-none font-medium tabular-nums">{progress.percent}%</h2>
              <p className="mt-1.5 text-muted">{progress.doneCount} din {count(progress.lessonCount, "lecție", "lecții")}</p>
            </div>
          </div>
          <ul className="mt-5 space-y-3.5 border-t border-line pt-4">
            {progress.chapters.map((chapter) => (
              <li key={chapter.id}>
                <p className="mb-1.5 flex justify-between gap-3"><span className="truncate font-medium">{chapter.title}</span><span className="text-muted tabular-nums">{chapter.done}/{chapter.lessons.length}</span></p>
                <ProgressBar value={chapter.percent} label={`Progres la ${chapter.title}`} />
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className={`mt-9 grid items-start gap-x-5 gap-y-9 ${progress.graded.length > 0 ? "lg:grid-cols-2" : ""}`}>
        <section>
          <h2 className="section-title">Teste de rezolvat</h2>
          {todo.length > 0 ? (
            <AttemptList attempts={todo} hrefFor={(attempt) => `/panou/teste/rezolva/${attempt.id}`} />
          ) : (
            <p className="card flex items-center gap-2.5 px-5 py-4 text-muted">
              <CircleCheck className="size-5 text-brand" aria-hidden="true" /> Nu ai niciun test de rezolvat.
            </p>
          )}
        </section>

        {progress.graded.length > 0 && (
          <section>
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="section-title">Ultimele note</h2>
              <Link href="/panou/progres" className="font-semibold text-brand hover:underline">Tot progresul</Link>
            </div>
            <AttemptList attempts={progress.graded.slice(-3).reverse()} hrefFor={(attempt) => `/panou/teste/rezolva/${attempt.id}`} />
          </section>
        )}
      </div>
    </>
  );
}

async function TeacherHome({ user }: { user: CurrentUser }) {
  const [students, attempts, chapters, tests] = await Promise.all([listStudents(), listAllAttempts(), listChapters(user), listTests()]);
  const lessons = chapters.flatMap((chapter) => chapter.lessons).filter((lesson) => lesson.published);
  const header = (
    <PageHeader title={`Bună, ${user.name.split(" ")[0]}`}>
      <Link href="/panou/resurse/nou" className="btn btn-secondary">Lecție nouă</Link>
      <Link href="/panou/teste/nou" className="btn btn-primary">Test nou</Link>
    </PageHeader>
  );

  if (students.length === 0) {
    return (
      <>
        {header}
        <Hero label="Totul este pregătit" title="Invită primul elev" text="Trimite-i linkul. După ce își face cont, apare aici și îi poți da teste.">
          <InviteButton className="btn-light" />
          <Note arrow="left" className="text-cream">începe de aici</Note>
        </Hero>
        <h2 className="section-title mt-9">Până atunci</h2>
        <ul className="card divide-y divide-line overflow-hidden">
          <Step done={lessons.length > 0} href="/panou/resurse" title="Uită-te prin lecții" text={lessons.length ? `Ai deja ${count(lessons.length, "lecție publicată", "lecții publicate")}. Le poți schimba pe toate.` : "Adaugă prima lecție."} />
          <Step done={tests.length > 0} href="/panou/teste" title="Verifică testele" text={tests.length ? `Ai ${count(tests.length, "test gata", "teste gata")} de dat elevilor.` : "Creează primul test."} />
          <Step done={false} href="/panou/ora-live" title="Încearcă ora live" text="Vezi cum arată sala video înainte de prima oră." />
        </ul>
      </>
    );
  }

  const rows = await Promise.all(students.map(async (student) => ({ student, progress: await getProgress(student) })));
  const toGrade = attempts.filter((attempt) => attempt.status === "submitted");
  const grades = attempts.flatMap((attempt) => attempt.grade ?? []);
  const average = grades.reduce((sum, grade) => sum + grade, 0) / grades.length;

  return (
    <>
      {header}
      <Stats
        items={[
          { label: "De corectat", value: String(toGrade.length), circled: toGrade.length > 0, detail: toGrade.length === 1 ? "lucrare" : "lucrări" },
          { label: "Elevi", value: String(students.length), detail: students.length === 1 ? "cont activ" : "conturi active" },
          { label: "Media la teste", value: grades.length ? formatGrade(average) : "–", detail: `din ${count(grades.length, "notă", "note")}` },
          { label: "Lecții publicate", value: String(lessons.length), detail: `în ${count(chapters.length, "capitol", "capitole")}` },
        ]}
      />

      <div className="mt-9 grid items-start gap-x-5 gap-y-9 xl:grid-cols-[minmax(0,1fr)_21rem]">
        <div className="min-w-0 space-y-9">
          <section>
            <h2 className="section-title">De corectat</h2>
            {toGrade.length === 0 ? (
              <p className="card flex items-center gap-2.5 px-5 py-4 text-muted">
                <CircleCheck className="size-5 text-brand" aria-hidden="true" /> Toate lucrările sunt corectate.
                <Note className="ml-auto text-brand">gata pe azi!</Note>
              </p>
            ) : (
              <ul className="card divide-y divide-line overflow-hidden">
                {toGrade.map((attempt) => (
                  <li key={attempt.id}>
                    <Link href={`/panou/teste/corecteaza/${attempt.id}`} className="row">
                      <Avatar name={attempt.studentName} />
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold">{attempt.title}</p>
                        <p className="text-sm text-muted">{attempt.studentName}, predat pe {formatDate(attempt.submittedAt!)}</p>
                      </div>
                      <span className="hidden font-semibold text-brand sm:block">Corectează</span>
                      <ChevronRight className="size-5 shrink-0 text-muted" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section>
            <h2 className="section-title">Elevii tăi</h2>
            <StudentTable rows={rows} />
          </section>
        </div>

        <aside className="grid gap-5 md:grid-cols-2 xl:grid-cols-1 xl:pt-9">
          <section className="on-board rounded-2xl bg-board p-6 text-chalk">
            <Video className="size-6 text-rose" strokeWidth={1.75} aria-hidden="true" />
            <h2 className="mt-4 text-xl font-medium text-cream">Ora live</h2>
            <p className="mt-1.5">Elevii văd butonul de intrare imediat ce pornești ora.</p>
            <Link href="/panou/ora-live" className="btn btn-light mt-5">Pornește o oră</Link>
          </section>
          <section className="card p-6">
            <h2 className="text-xl font-medium">Elev nou?</h2>
            <p className="mt-1.5 mb-5 text-muted">Trimite-i linkul și își face singur cont.</p>
            <InviteButton />
          </section>
        </aside>
      </div>
    </>
  );
}

function Step({ done, href, title, text }: { done: boolean; href: string; title: string; text: string }) {
  return (
    <li>
      <Link href={href} className="row">
        <span className={`grid size-7 shrink-0 place-items-center rounded-full ${done ? "bg-brand text-white" : "border-2 border-field"}`}>
          {done && <Check className="size-4" strokeWidth={3} aria-label="Gata" />}
        </span>
        <span className="min-w-0 flex-1"><span className="block font-semibold">{title}</span><span className="block text-muted">{text}</span></span>
        <ChevronRight className="size-5 shrink-0 text-muted" aria-hidden="true" />
      </Link>
    </li>
  );
}
