import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, Check, Pencil } from "lucide-react";
import { Note } from "@/components/hand";
import { Badge, EmptyState, PageHeader, Shape } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { LEVELS } from "@/lib/constants";
import { count } from "@/lib/format";
import { listChapters } from "@/server/resources";

export const metadata: Metadata = { title: "Lecții" };

export default async function LessonsPage({ searchParams }: { searchParams: Promise<{ examen?: string }> }) {
  const user = await requireUser();
  const isTeacher = user.role === "teacher";
  const { examen } = await searchParams;
  const level = LEVELS.find((l) => l === examen) ?? LEVELS.find((l) => l === user.goal) ?? LEVELS[0];
  const chapters = (await listChapters(user)).filter((chapter) => chapter.level === level && (isTeacher || chapter.lessons.length > 0));

  const next = isTeacher ? undefined : chapters.flatMap((chapter) => chapter.lessons).find((lesson) => !lesson.done);

  return (
    <>
      <PageHeader title="Lecții" description={isTeacher ? "Tot ce modifici aici ajunge imediat la elevi." : "Teorie, exemple și fișe, în ordinea în care se învață."}>
        {isTeacher && (
          <>
            <Link href="/panou/resurse/capitol" className="btn btn-secondary">Capitol nou</Link>
            <Link href="/panou/resurse/nou" className="btn btn-primary">Lecție nouă</Link>
          </>
        )}
      </PageHeader>

      <nav aria-label="Examen" className="mb-8 flex gap-6 border-b border-line">
        {LEVELS.map((l) => (
          <Link
            key={l}
            href={`/panou/resurse?examen=${encodeURIComponent(l)}`}
            aria-current={l === level ? "page" : undefined}
            className={`-mb-px flex min-h-11 items-center border-b-2 font-semibold ${l === level ? "border-brand text-brand-dark" : "border-transparent text-muted hover:text-ink"}`}
          >
            {l}
          </Link>
        ))}
      </nav>

      {chapters.length === 0 && (
        <EmptyState icon={BookOpen} title="Niciun capitol încă" text={isTeacher ? "Începe cu un capitol, apoi adaugă lecții în el." : "Lecțiile apar aici imediat ce profesorul le publică."}>
          {isTeacher && <Link href="/panou/resurse/capitol" className="btn btn-primary">Adaugă un capitol</Link>}
        </EmptyState>
      )}

      <div className="space-y-10">
        {chapters.map((chapter, index) => (
          <section key={chapter.id} className="grid gap-x-10 gap-y-4 md:grid-cols-[16rem_1fr]">
            <div>
              <div className="mb-3"><Shape index={index} large /></div>
              <h2 className="text-xl font-medium">{chapter.title}</h2>
              <p className="mt-1.5 text-muted">{chapter.description}</p>
              {isTeacher ? (
                <Link href={`/panou/resurse/capitol?id=${chapter.id}`} className="mt-1 inline-flex min-h-11 items-center gap-1.5 font-semibold text-brand hover:underline">
                  <Pencil className="size-4" aria-hidden="true" /> Editează capitolul
                </Link>
              ) : (
                <p className="mt-2 flex items-center gap-3 font-semibold text-brand-dark">
                  {chapter.lessons.filter((l) => l.done).length} din {chapter.lessons.length} parcurse
                  {chapter.lessons.every((l) => l.done) && <Note>bravo!</Note>}
                </p>
              )}
            </div>
            {chapter.lessons.length === 0 ? (
              <p className="text-muted">Capitolul nu are încă lecții.</p>
            ) : (
              <ol className="card divide-y divide-line overflow-hidden self-start">
                {chapter.lessons.map((lesson, i) => (
                  <li key={lesson.id}>
                    <Link href={`/panou/resurse/${lesson.id}`} className="flex gap-4 px-5 py-3.5 transition-colors hover:bg-paper">
                      <span className={`mt-0.5 grid size-7 shrink-0 place-items-center rounded-full text-sm font-bold ${lesson.done ? "bg-brand text-white" : "bg-paper text-muted ring-1 ring-line"}`}>
                        {lesson.done ? <Check className="size-4" strokeWidth={3} aria-label="Parcursă" /> : i + 1}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold">{lesson.title}</span>
                        <span className="block text-muted">{lesson.summary}</span>
                        {lesson === next && <span className="mt-1 block"><Note arrow="left">{chapters.some((c) => c.lessons.some((l) => l.done)) ? "aici ai rămas" : "începe de aici"}</Note></span>}
                      </span>
                      <span className="flex shrink-0 flex-col items-end gap-1 text-muted">
                        <span title={count(lesson.minutes, "minut", "minute")}>{lesson.minutes} min</span>
                        {!lesson.published && <Badge tone="amber">Ciornă</Badge>}
                      </span>
                    </Link>
                  </li>
                ))}
              </ol>
            )}
          </section>
        ))}
      </div>
    </>
  );
}
