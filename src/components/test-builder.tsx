"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { LoaderCircle, Plus, Trash2 } from "lucide-react";
import { saveTest, type TestInput } from "@/server/actions/tests";
import { Note } from "./hand";
import { Markdown } from "./markdown";
import { Field, FormError } from "./ui";

type Question = Omit<TestInput["questions"][number], "points"> & { key: number; points: string };
type Test = Omit<TestInput, "questions"> & { id: string; questions: TestInput["questions"] };

// Questions loaded from the server use 0, 1, 2...; the ones added in the browser continue from here.
let nextKey = 1000;
const emptyQuestion = (kind: Question["kind"], key = nextKey++): Question => ({
  key,
  kind,
  prompt: "",
  points: kind === "choice" ? "2" : "5",
  options: ["", "", "", ""],
  correctOption: null,
  solution: "",
});

/** Create or edit a test. Everything stays in the browser until "Salvează testul". */
export function TestBuilder({ test }: { test?: Test }) {
  const [title, setTitle] = useState(test?.title ?? "");
  const [description, setDescription] = useState(test?.description ?? "");
  const [duration, setDuration] = useState(String(test?.durationMinutes ?? 30));
  const [questions, setQuestions] = useState<Question[]>(
    () => test?.questions.map((q, index) => ({ ...q, key: index, points: String(q.points) })) ?? [emptyQuestion("choice", 0)],
  );
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  const change = (key: number, values: Partial<Question>) =>
    setQuestions((old) => old.map((q) => (q.key === key ? { ...q, ...values } : q)));
  const toNumber = (value: string) => Number(value.replace(",", "."));
  const total = questions.reduce((sum, q) => sum + (toNumber(q.points) || 0), 0);

  function save() {
    startTransition(async () => {
      const result = await saveTest(test?.id ?? null, {
        title,
        description,
        durationMinutes: toNumber(duration),
        questions: questions.map((question) => ({
          kind: question.kind,
          prompt: question.prompt,
          points: toNumber(question.points),
          options: question.options,
          correctOption: question.correctOption,
          solution: question.solution,
        })),
      });
      setError(result?.error);
    });
  }

  return (
    <div className="space-y-6">
      <div className="card grid gap-5 p-6 sm:grid-cols-[1fr_12rem]">
        <Field label="Titlu"><input value={title} onChange={(e) => setTitle(e.target.value)} className="input" /></Field>
        <Field label="Durată în minute"><input type="number" min={1} max={300} value={duration} onChange={(e) => setDuration(e.target.value)} className="input" /></Field>
        <div className="sm:col-span-2">
          <Field label="Descriere"><input value={description} onChange={(e) => setDescription(e.target.value)} maxLength={300} className="input" /></Field>
        </div>
      </div>

      <p className="text-muted">Formulele se scriu între semne dolar, de exemplu <code className="rounded bg-white px-1.5 py-0.5">$x^2 + 1$</code>.</p>

      <ol className="space-y-6">
        {questions.map((question, index) => (
          <li key={question.key} className="card p-6">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-xl font-medium">Întrebarea {index + 1} <span className="font-normal text-muted">{question.kind === "choice" ? "grilă" : "răspuns scris"}</span></h2>
              <button
                type="button"
                aria-label={`Șterge întrebarea ${index + 1}`}
                disabled={questions.length === 1}
                onClick={() => setQuestions((old) => old.filter((q) => q.key !== question.key))}
                className="btn btn-quiet"
              >
                <Trash2 className="size-5" aria-hidden="true" />
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-[1fr_7rem]">
              <Field label="Enunț"><textarea rows={3} value={question.prompt} onChange={(e) => change(question.key, { prompt: e.target.value })} className="input" /></Field>
              <Field label="Puncte"><input inputMode="decimal" value={question.points} onChange={(e) => change(question.key, { points: e.target.value })} className="input" /></Field>
            </div>
            {question.prompt.includes("$") && <div className="mt-3 rounded-lg bg-paper px-4 py-3"><Markdown small>{question.prompt}</Markdown></div>}

            {question.kind === "choice" && (
              <fieldset className="mt-5">
                <legend className="mb-2 text-[15px] font-semibold">Variante, cu cea corectă bifată</legend>
                <div className="grid gap-3 sm:grid-cols-2">
                  {question.options.map((option, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <label className="grid size-11 shrink-0 cursor-pointer place-items-center">
                        <span className="sr-only">Varianta {"abcdef"[i]} este corectă</span>
                        <input type="radio" name={`correct-${question.key}`} checked={question.correctOption === i} onChange={() => change(question.key, { correctOption: i })} className="size-5 accent-brand" />
                      </label>
                      <input
                        aria-label={`Varianta ${"abcdef"[i]}`}
                        value={option}
                        onChange={(e) => change(question.key, { options: question.options.map((old, j) => (j === i ? e.target.value : old)) })}
                        className="input"
                      />
                    </div>
                  ))}
                </div>
              </fieldset>
            )}

            <div className="mt-5">
              <Field label="Rezolvare" hint="Elevul o vede după ce primește nota.">
                <textarea rows={2} value={question.solution} onChange={(e) => change(question.key, { solution: e.target.value })} className="input" />
              </Field>
            </div>
          </li>
        ))}
      </ol>

      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className="btn btn-secondary" onClick={() => setQuestions((old) => [...old, emptyQuestion("choice")])}><Plus className="size-4" aria-hidden="true" /> Grilă</button>
        <button type="button" className="btn btn-secondary" onClick={() => setQuestions((old) => [...old, emptyQuestion("open")])}><Plus className="size-4" aria-hidden="true" /> Răspuns scris</button>
        <p className="ml-auto"><Note>total: {String(total).replace(".", ",")} puncte + 1 din oficiu</Note></p>
      </div>

      <FormError message={error} />
      <div className="flex gap-2">
        <button type="button" onClick={save} disabled={pending} className="btn btn-primary">
          {pending && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />} Salvează testul
        </button>
        <Link href={test ? `/panou/teste/${test.id}` : "/panou/teste"} className="btn btn-quiet">Renunță</Link>
      </div>
    </div>
  );
}
