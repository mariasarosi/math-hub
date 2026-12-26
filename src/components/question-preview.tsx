"use client";

import { useState } from "react";
import { Markdown } from "./markdown";

const options = [String.raw`$5\sqrt{2}$`, String.raw`$2\sqrt{5}$`, String.raw`$25$`];

/** A real question on the landing page: the visitor can answer it. The first option is the correct one. */
export function QuestionPreview() {
  const [choice, setChoice] = useState<number>();
  const hint = "50 = 25 · 2, iar √25 = 5.";
  return (
    <fieldset>
      <legend className="font-display text-3xl text-ink">Cât este √50?</legend>
      <div className="mt-6 grid gap-2.5">
        {options.map((option, i) => {
          const color = choice !== i ? "border-board/25 bg-white/35 hover:border-board hover:bg-white/60" : i === 0 ? "border-board bg-board text-cream" : "border-pen bg-pen-soft text-pen-dark";
          return (
            <label key={i} className={`press flex min-h-13 cursor-pointer items-center gap-4 rounded-xl border px-4 has-focus-visible:outline-2 ${color}`}>
              <input type="radio" name="exemplu" checked={choice === i} onChange={() => setChoice(i)} className="sr-only" />
              <span className="text-sm font-semibold opacity-70">{"abc"[i]}</span>
              <Markdown small>{option}</Markdown>
            </label>
          );
        })}
      </div>
      <p role="status" className="mt-4 min-h-6 text-[15px]">{choice === undefined ? "Alege un răspuns." : choice === 0 ? `Corect. ${hint}` : `Mai încearcă. ${hint}`}</p>
    </fieldset>
  );
}
