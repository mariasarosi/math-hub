"use client";

import { useState } from "react";
import { PenLoop } from "./hand";
import { Markdown } from "./markdown";

const options = [String.raw`$5\sqrt{2}$`, String.raw`$2\sqrt{5}$`, String.raw`$25$`];

/** A real question on the landing page: the visitor can answer it. The first option is the correct one. */
export function QuestionPreview() {
  const [choice, setChoice] = useState<number>();
  return (
    <fieldset>
      <legend className="font-display text-4xl text-ink">Cât este √50?</legend>
      <div className="mt-6 grid gap-2.5">
        {options.map((option, i) => (
          <label key={i} className="press relative flex min-h-13 cursor-pointer items-center gap-4 rounded-xl border border-board/25 bg-white/35 px-4 hover:border-board hover:bg-white/60 has-checked:border-board has-checked:bg-white/70 has-focus-visible:outline-2">
            <input type="radio" name="exemplu" checked={choice === i} onChange={() => setChoice(i)} className="sr-only" />
            <span className="text-sm font-semibold opacity-70">{"abc"[i]}</span>
            <Markdown small>{option}</Markdown>
            {choice === i && i === 0 && <PenLoop className="absolute top-0 left-7 h-full w-[5.25rem] text-pen" />}
          </label>
        ))}
      </div>
      <p role="status" className="mt-4 min-h-8 -rotate-1 font-hand text-2xl leading-tight text-pen">
        {choice === undefined ? <span className="text-brand">tu ce zici?</span> : choice === 0 ? "da! √50 = √25 · √2 = 5√2" : "aproape. scrie 50 = 25 · 2"}
      </p>
    </fieldset>
  );
}
