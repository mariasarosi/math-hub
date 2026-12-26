"use client";

import { useDeferredValue, useState } from "react";
import Link from "next/link";
import { saveLesson } from "@/server/actions/resources";
import { SubmitButton } from "./buttons";
import { Note } from "./hand";
import { Markdown } from "./markdown";
import { Field, FormError } from "./ui";
import { useFormAction } from "./use-form-action";

type Lesson = { id: string; title: string; summary: string; chapterId: string; minutes: number; content: string; published: boolean };

const STARTER = `## Definiție

Scrie aici teoria. O formulă în text se pune între semne dolar: $a^2 + b^2 = c^2$.

O formulă pe rândul ei:

$$x_{1,2} = \\frac{-b \\pm \\sqrt{\\Delta}}{2a}$$

## Cum se aplică la examen

1. Primul pas
2. Al doilea pas
`;

export function LessonForm({ lesson, chapters }: { lesson?: Lesson; chapters: { id: string; title: string; level: string }[] }) {
  const { error, pending, onSubmit } = useFormAction(saveLesson.bind(null, lesson?.id ?? null));
  const [values, setValues] = useState({
    title: lesson?.title ?? "",
    summary: lesson?.summary ?? "",
    chapterId: lesson?.chapterId ?? chapters[0]?.id ?? "",
    minutes: String(lesson?.minutes ?? 20),
    content: lesson?.content ?? STARTER,
    published: lesson?.published ?? true,
  });
  const preview = useDeferredValue(values.content);
  const bind = (name: Exclude<keyof typeof values, "published">) => ({
    name,
    value: values[name],
    onChange: (event: { target: { value: string } }) => setValues((old) => ({ ...old, [name]: event.target.value })),
  });

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div className="card grid gap-5 p-6 sm:grid-cols-[1fr_16rem]">
        <Field label="Titlu"><input {...bind("title")} required className="input" /></Field>
        <Field label="Capitol">
          <select {...bind("chapterId")} className="input">
            {chapters.map((chapter) => <option key={chapter.id} value={chapter.id}>{chapter.title} ({chapter.level})</option>)}
          </select>
        </Field>
        <Field label="Rezumat"><input {...bind("summary")} maxLength={300} className="input" /></Field>
        <Field label="Durată în minute"><input {...bind("minutes")} type="number" min={1} max={300} required className="input" /></Field>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Field label="Conținut">
          <textarea {...bind("content")} spellCheck={false} className="input min-h-[32rem] resize-y font-mono text-[15px] leading-relaxed" />
        </Field>
        <section aria-label="Previzualizare" className="min-w-0">
          <p className="mb-1.5 flex h-[1.4rem] items-center"><Note arrow="down">așa o vede elevul</Note></p>
          <div className="card min-h-[32rem] p-6"><Markdown small>{preview}</Markdown></div>
        </section>
      </div>

      <details className="card px-5 py-3">
        <summary className="min-h-8 font-semibold">Cum scriu formule și titluri</summary>
        <table className="my-3 w-full max-w-xl text-left">
          <tbody className="[&_td]:py-1.5 [&_td]:pr-6">
            <tr><td><code>## Titlu</code></td><td>titlu de secțiune</td></tr>
            <tr><td><code>**text**</code></td><td>text îngroșat</td></tr>
            <tr><td><code>$x^2$</code></td><td>x la puterea a doua</td></tr>
            <tr><td><code>{"$\\frac{a}{b}$"}</code></td><td>fracția a supra b</td></tr>
            <tr><td><code>{"$\\sqrt{x}$"}</code></td><td>radical din x</td></tr>
            <tr><td><code>{"$x \\ge 0$"}</code></td><td>x mai mare sau egal cu 0</td></tr>
          </tbody>
        </table>
      </details>

      <label className="flex min-h-11 items-center gap-3 text-lg">
        <input
          type="checkbox"
          name="published"
          checked={values.published}
          onChange={(event) => setValues((old) => ({ ...old, published: event.target.checked }))}
          className="size-5 accent-brand"
        />
        Vizibilă pentru elevi
      </label>
      <FormError message={error} />
      <div className="flex gap-2">
        <SubmitButton pending={pending}>Salvează lecția</SubmitButton>
        <Link href={lesson ? `/panou/resurse/${lesson.id}` : "/panou/resurse"} className="btn btn-quiet">Renunță</Link>
      </div>
    </form>
  );
}
