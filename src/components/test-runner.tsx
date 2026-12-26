"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, LoaderCircle, Timer, TriangleAlert } from "lucide-react";
import { saveAnswers } from "@/server/actions/tests";
import { Note } from "./hand";
import { Markdown } from "./markdown";

type Question = { id: string; kind: "choice" | "open"; prompt: string; points: number; options: string[]; choice: number | null; text: string };
type Answers = Record<string, { choice: number | null; text: string }>;

const AUTOSAVE_MS = 800;

function formatTime(ms: number) {
  const seconds = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

/** The test as the student takes it: countdown, automatic saving, automatic hand-in. */
export function TestRunner({ attemptId, questions, remainingMs }: { attemptId: string; questions: Question[]; remainingMs: number }) {
  const router = useRouter();
  const [answers, setAnswers] = useState<Answers>(() => Object.fromEntries(questions.map((q) => [q.id, { choice: q.choice, text: q.text }])));
  const [left, setLeft] = useState(remainingMs);
  const [status, setStatus] = useState<"saved" | "saving" | "error" | "submitting">("saved");
  const [confirming, setConfirming] = useState(false);
  const latest = useRef(answers);
  const submitted = useRef(false);

  async function send(submit: boolean) {
    if (submitted.current) return;
    submitted.current = submit;
    setStatus(submit ? "submitting" : "saving");
    try {
      const list = Object.entries(latest.current).map(([questionId, answer]) => ({ questionId, ...answer }));
      const stillOpen = await saveAnswers(attemptId, list, submit);
      if (submit || !stillOpen) {
        submitted.current = true;
        router.refresh();
      } else if (!submitted.current) {
        setStatus("saved");
      }
    } catch {
      submitted.current = false;
      setStatus("error");
    }
  }

  // The timers below must call the newest version of `send`.
  const sendRef = useRef(send);
  useEffect(() => {
    sendRef.current = send;
  });

  // Save shortly after the last change.
  const firstRender = useRef(true);
  useEffect(() => {
    latest.current = answers;
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const timer = setTimeout(() => sendRef.current(false), AUTOSAVE_MS);
    return () => clearTimeout(timer);
  }, [answers]);

  // Count from the time left on the server, so a wrong clock on the computer doesn't matter.
  useEffect(() => {
    const end = performance.now() + remainingMs;
    let timeUp = false;
    const timer = setInterval(() => {
      const now = end - performance.now();
      setLeft(now);
      if (now <= 0 && !timeUp) {
        timeUp = true;
        sendRef.current(true);
      }
    }, 250);
    return () => clearInterval(timer);
  }, [remainingMs]);

  const change = (id: string, value: Partial<Answers[string]>) => setAnswers((old) => ({ ...old, [id]: { ...old[id], ...value } }));
  const answered = questions.filter((q) => (q.kind === "choice" ? answers[q.id].choice !== null : answers[q.id].text.trim())).length;
  const locked = status === "submitting" || left <= 0;
  const hurry = left < 60_000;

  return (
    <div>
      <div className={`sticky top-0 z-10 -mx-4 mb-6 flex items-center justify-between gap-4 border-b border-line bg-white px-4 py-3 sm:mx-0 sm:rounded-xl sm:border sm:px-6 lg:top-4 ${hurry ? "text-pen" : ""}`}>
        <span className="flex items-center gap-2 text-2xl font-bold tabular-nums" role="timer">
          <Timer className="size-6" aria-hidden="true" />
          <span className="sr-only">Timp rămas</span>
          {formatTime(left)}
        </span>
        <span className="flex items-center gap-1.5 text-[15px] text-muted" role="status">
          {status === "saved" && <><Check className="size-4" aria-hidden="true" /> Salvat</>}
          {status === "saving" && "Se salvează"}
          {status === "submitting" && "Se predă"}
          {status === "error" && <span className="flex items-center gap-1.5 font-semibold text-pen"><TriangleAlert className="size-4" aria-hidden="true" /> Nesalvat, verifică internetul</span>}
        </span>
        <span className="hidden text-muted sm:block">{answered} din {questions.length} completate</span>
      </div>

      <ol className="space-y-6">
        {questions.map((question, index) => (
          <li key={question.id} className="card p-5 sm:p-7">
            <div className="flex items-start justify-between gap-4">
              <div className="flex min-w-0 gap-3 text-lg"><span className="font-bold">{index + 1}.</span><Markdown small>{question.prompt}</Markdown></div>
              <span className="shrink-0 text-muted">{String(question.points).replace(".", ",")} p</span>
            </div>
            {question.kind === "choice" ? (
              <fieldset disabled={locked} className="mt-5 grid gap-3 sm:grid-cols-2">
                <legend className="sr-only">Răspuns la întrebarea {index + 1}</legend>
                {question.options.map((option, i) => (
                  <label key={i} className="flex min-h-14 cursor-pointer items-center gap-3 rounded-lg border border-field px-4 transition-colors hover:border-brand has-checked:border-brand has-checked:bg-brand-soft has-focus-visible:outline-2 has-focus-visible:outline-brand">
                    <input type="radio" name={question.id} checked={answers[question.id].choice === i} onChange={() => change(question.id, { choice: i })} className="size-5 shrink-0 accent-brand outline-none" />
                    <Markdown small>{option}</Markdown>
                  </label>
                ))}
              </fieldset>
            ) : (
              <label className="mt-5 block">
                <span className="mb-1.5 flex items-center gap-3 text-[15px] font-semibold">Rezolvarea ta <Note>scrie și pașii</Note></span>
                <textarea
                  rows={6}
                  disabled={locked}
                  value={answers[question.id].text}
                  onChange={(event) => change(question.id, { text: event.target.value })}
                  className="input"
                />
                <span className="mt-1.5 block text-sm text-muted">Poți scrie simplu, ca x^2, sau cu formule între semne dolar.</span>
              </label>
            )}
          </li>
        ))}
      </ol>

      <div className="mt-8 flex flex-wrap items-center gap-3">
        {confirming ? (
          <>
            <p className="w-full font-semibold">
              {answered < questions.length ? `Ai ${questions.length - answered} fără răspuns. Predai testul așa?` : "Predai testul? După aceea nu mai poți schimba răspunsurile."}
            </p>
            <button type="button" disabled={locked} onClick={() => send(true)} className="btn btn-primary">
              {status === "submitting" && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />} Da, predau
            </button>
            <button type="button" disabled={locked} onClick={() => setConfirming(false)} className="btn btn-quiet">Mai lucrez</button>
          </>
        ) : (
          <button type="button" disabled={locked} onClick={() => setConfirming(true)} className="btn btn-primary">Predă testul</button>
        )}
        {status === "error" && left <= 0 && <button type="button" onClick={() => send(true)} className="btn btn-danger">Încearcă din nou să predai</button>}
      </div>
    </div>
  );
}
