import Link from "next/link";
import { Check } from "lucide-react";
import type { getProgress } from "@/server/students";
import { count, formatDate, formatGrade } from "@/lib/format";
import { Note } from "./hand";
import { Grade, ProgressBar, Shape, Stats } from "./ui";

type Progress = Awaited<ReturnType<typeof getProgress>>;

/** Chapters and grades of one student. Used by the student and by the teacher. */
export function ProgressView({ progress }: { progress: Progress }) {
  return (
    <>
      <Stats
        items={[
          { label: "Materie parcursă", value: `${progress.percent}%`, detail: `${progress.doneCount} din ${count(progress.lessonCount, "lecție", "lecții")}` },
          { label: "Media testelor", value: progress.average === null ? "–" : formatGrade(progress.average), detail: count(progress.graded.length, "test corectat", "teste corectate") },
          { label: "Rămase de parcurs", value: String(progress.lessonCount - progress.doneCount), detail: progress.lessonCount - progress.doneCount === 1 ? "lecție" : "lecții" },
        ]}
      />

      {progress.graded.length > 1 && (
        <section className="mt-12">
          <h2 className="section-title">Note la teste</h2>
          <GradeChart graded={progress.graded} />
        </section>
      )}

      <section className="mt-12">
        <h2 className="section-title">Capitole</h2>
        {progress.chapters.length === 0 && <p className="text-muted">Încă nu sunt lecții pentru acest examen.</p>}
        <div className="grid items-start gap-4 md:grid-cols-2">
          {progress.chapters.map((chapter, index) => (
            <article key={chapter.id} className="card p-5">
              <div className="flex items-center gap-3">
                <Shape index={index} />
                <h3 className="flex-1 text-lg font-medium">{chapter.title}</h3>
                {chapter.done === chapter.lessons.length && <Note>gata!</Note>}
                <span className="font-semibold text-muted tabular-nums">{chapter.done}/{chapter.lessons.length}</span>
              </div>
              <div className="mt-3 mb-3"><ProgressBar value={chapter.percent} label={`Progres la ${chapter.title}`} /></div>
              <ul>
                {chapter.lessons.map((lesson) => (
                  <li key={lesson.id}>
                    <Link href={`/panou/resurse/${lesson.id}`} className="flex min-h-11 items-center gap-3 hover:text-brand-dark hover:underline">
                      {lesson.done ? (
                        <Check className="size-5 shrink-0 text-brand" strokeWidth={3} aria-label="Parcursă" />
                      ) : (
                        <span className="grid size-5 shrink-0 place-items-center"><span className="size-3.5 rounded-full border-2 border-field" /></span>
                      )}
                      {lesson.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}

/** Bars from 1 to 10. Every value is written, so the chart also works without colors. */
function GradeChart({ graded }: { graded: Progress["graded"] }) {
  const best = Math.max(...graded.map((attempt) => attempt.grade!));
  const onlyOneBest = graded.filter((attempt) => attempt.grade === best).length === 1;
  return (
    <ol className="card space-y-4 p-5">
      {graded.map((attempt) => (
        <li key={attempt.id} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1.5 sm:grid-cols-[15rem_1fr_4rem]">
          <span className="min-w-0">
            <span className="block truncate font-semibold">{attempt.title}</span>
            <span className="text-sm text-muted">{formatDate(attempt.submittedAt!)}</span>
            {onlyOneBest && attempt.grade === best && <span className="ml-3"><Note>cea mai bună!</Note></span>}
          </span>
          <span className="order-last col-span-2 h-2 rounded-full bg-brand-soft sm:order-none sm:col-span-1" aria-hidden="true">
            <span className="block h-full rounded-full bg-brand" style={{ width: `${attempt.grade! * 10}%` }} />
          </span>
          <Grade value={attempt.grade!} />
        </li>
      ))}
    </ol>
  );
}
