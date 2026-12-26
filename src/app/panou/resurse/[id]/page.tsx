import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Check, FileText, Image as ImageIcon } from "lucide-react";
import { ConfirmButton, SubmitButton } from "@/components/buttons";
import { Note } from "@/components/hand";
import { Markdown } from "@/components/markdown";
import { Badge, PageHeader } from "@/components/ui";
import { UploadForm } from "@/components/upload-form";
import { requireUser } from "@/lib/auth";
import { FILE_TYPES } from "@/lib/constants";
import { formatNumber } from "@/lib/format";
import { readId } from "@/lib/params";
import { slugify } from "@/lib/search";
import { deleteFile, setLessonDone } from "@/server/actions/resources";
import { getLesson, listChapters } from "@/server/resources";

export const metadata: Metadata = { title: "Lecție" };

export default async function LessonPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const lesson = await getLesson(await readId(params), user);
  if (!lesson) notFound();

  const isTeacher = user.role === "teacher";
  const sameLevel = (await listChapters(user)).filter((c) => c.level === lesson.chapter.level).flatMap((c) => c.lessons);
  const sections = [...lesson.content.matchAll(/^## +(.+)$/gm)].map(([, heading]) => heading.trim());
  const next = sameLevel[sameLevel.findIndex((l) => l.id === lesson.id) + 1];

  return (
    <>
      <PageHeader title={lesson.title} description={lesson.summary} back={{ href: `/panou/resurse?examen=${encodeURIComponent(lesson.chapter.level)}`, label: lesson.chapter.title }}>
        {!lesson.published && <span className="self-center"><Badge tone="amber">Ciornă, elevii nu o văd</Badge></span>}
        {isTeacher && <Link href={`/panou/resurse/${lesson.id}/editare`} className="btn btn-primary">Editează lecția</Link>}
      </PageHeader>

      <div className="grid items-start gap-8 xl:grid-cols-[minmax(0,1fr)_14rem]">
        <article className="card px-5 py-7 sm:px-10 sm:py-9">
          <div className="max-w-[42rem]"><Markdown>{lesson.content}</Markdown></div>
        </article>
        {sections.length > 1 && (
          <nav aria-label="Cuprinsul lecției" className="sticky top-10 hidden xl:block">
            <p className="mb-2"><Note arrow="down">în lecția asta</Note></p>
            <ol className="border-l border-line">
              {sections.map((section) => (
                <li key={section}><a href={`#${slugify(section)}`} className="-ml-px block border-l-2 border-transparent py-1.5 pl-4 text-muted hover:border-brand hover:text-brand-dark">{section}</a></li>
              ))}
            </ol>
          </nav>
        )}
      </div>

      {(lesson.files.length > 0 || isTeacher) && (
        <section className="mt-10">
          <h2 className="section-title">Fișiere</h2>
          <div className="grid items-start gap-6 md:grid-cols-2">
            {lesson.files.length > 0 ? (
              <ul className="card divide-y divide-line overflow-hidden">
                {lesson.files.map((file) => (
                  <li key={file.id} className="flex items-center gap-2 pr-3">
                    <a href={`/api/files/${file.id}`} target="_blank" className="flex min-w-0 flex-1 items-center gap-3 rounded-xl px-5 py-4 hover:text-brand-dark">
                      {file.mime === "application/pdf" ? <FileText className="size-6 shrink-0 text-brand" aria-hidden="true" /> : <ImageIcon className="size-6 shrink-0 text-brand" aria-hidden="true" />}
                      <span className="min-w-0">
                        <span className="block truncate font-semibold">{file.name}</span>
                        <span className="text-muted">{FILE_TYPES[file.mime]}, {formatNumber(Math.max(0.01, file.size / 1024 / 1024))} MB</span>
                      </span>
                    </a>
                    {isTeacher && (
                      <ConfirmButton action={deleteFile.bind(null, file.id)} title="Ștergi fișierul?" text={`„${file.name}” se șterge definitiv.`} confirmLabel="Șterge fișierul" className="btn-quiet">
                        Șterge
                      </ConfirmButton>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted">Lecția nu are fișiere atașate.</p>
            )}
            {isTeacher && <div className="card p-5"><UploadForm lessonId={lesson.id} /></div>}
          </div>
        </section>
      )}

      {!isTeacher && (
        <footer className="mt-10 flex flex-wrap items-center justify-between gap-3">
          <form action={setLessonDone.bind(null, lesson.id, !lesson.done)} className="flex flex-wrap items-center gap-3">
            {lesson.done && <p className="inline-flex items-center gap-2 font-semibold text-brand-dark"><Check className="size-5" strokeWidth={3} aria-hidden="true" /> Lecție parcursă</p>}
            <SubmitButton className={lesson.done ? "btn-quiet" : "btn-primary"}>{lesson.done ? "Marchează ca neparcursă" : "Am parcurs lecția"}</SubmitButton>
          </form>
          {next && (
            <Link href={`/panou/resurse/${next.id}`} className="btn btn-secondary max-w-full">
              <span className="truncate">Urmează: {next.title}</span> <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
            </Link>
          )}
        </footer>
      )}
    </>
  );
}
