import { Check, X } from "lucide-react";
import type { getReviewedAnswers } from "@/server/tests";
import { formatNumber } from "@/lib/format";
import { Markdown } from "./markdown";

type Reviewed = Awaited<ReturnType<typeof getReviewedAnswers>>[number];

/** One question with the student's answer and the correct one. `children` holds the points and the comment. */
export function ReviewedAnswer({ item: { question, answer }, number, children }: { item: Reviewed; number: number; children: React.ReactNode }) {
  return (
    <li className="card p-5 sm:p-7">
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 gap-3 text-lg"><span className="font-bold">{number}.</span><Markdown small>{question.prompt}</Markdown></div>
        <span className="shrink-0 text-muted">{formatNumber(question.points)} p</span>
      </div>

      {question.kind === "choice" ? (
        <ul className="mt-5 grid gap-2 sm:grid-cols-2">
          {question.options.map((option, i) => {
            const correct = i === question.correctOption;
            const chosen = i === answer.choice;
            return (
              <li key={i} className={`flex min-h-12 items-center gap-3 rounded-lg border px-4 ${correct ? "border-brand bg-brand-soft" : chosen ? "border-pen bg-pen-soft" : "border-line"}`}>
                {correct ? <Check className="size-5 shrink-0 text-brand" aria-label="Corect" /> : chosen ? <X className="size-5 shrink-0 text-pen" aria-label="Greșit" /> : <span className="size-5 shrink-0" />}
                <Markdown small>{option}</Markdown>
                {chosen && <span className="ml-auto shrink-0 text-sm font-semibold">răspunsul ales</span>}
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="mt-5 rounded-lg bg-paper p-4">
          {answer.text.trim() ? (
            // Keep the line breaks the student typed.
            <Markdown small>{answer.text.replace(/\n/g, "  \n")}</Markdown>
          ) : (
            <p className="text-muted">Fără răspuns.</p>
          )}
        </div>
      )}

      {question.solution && (
        <details className="mt-4">
          <summary className="min-h-8 font-semibold text-brand-dark">Rezolvarea completă</summary>
          <div className="mt-2"><Markdown small>{question.solution}</Markdown></div>
        </details>
      )}
      <div className="mt-4 border-t border-line pt-4">{children}</div>
    </li>
  );
}
