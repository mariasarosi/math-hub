"use client";

import { useState } from "react";
import { BookOpen, Mic, MonitorUp, Video } from "lucide-react";
import { Cube } from "./figures";
import { Markdown } from "./markdown";
import { ProgressBar } from "./ui";

/* Small pieces of the app, shown on the landing page. */

const card = "rounded-2xl bg-white p-5 text-[15px] text-ink shadow-float sm:p-6";

export function LessonPreview() {
  return (
    <div className={card}>
      <p className="mb-3 font-heading text-lg font-medium">Cercul trigonometric</p>
      <Markdown small>{String.raw`$$\sin^2 x + \cos^2 x = 1$$`}</Markdown>
    </div>
  );
}

const options = [String.raw`$5\sqrt{2}$`, String.raw`$2\sqrt{5}$`, String.raw`$25$`];

/** A real question: the visitor can answer it. */
export function QuestionPreview() {
  const [choice, setChoice] = useState<number>();
  return (
    <div className={card}>
      <fieldset>
        <legend className="font-heading text-lg font-medium">Cât este √50?</legend>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {options.map((option, i) => (
            <label key={i} className={`grid min-h-12 cursor-pointer place-items-center rounded-[0.625rem] border transition-colors has-focus-visible:outline-2 ${choice === i ? (i === 0 ? "border-brand bg-brand text-white" : "border-pen bg-pen-soft text-pen") : "border-field hover:border-brand"}`}>
              <input type="radio" name="exemplu" checked={choice === i} onChange={() => setChoice(i)} className="sr-only" />
              <Markdown small>{option}</Markdown>
            </label>
          ))}
        </div>
      </fieldset>
      <p role="status" className="mt-3 text-muted">{choice === undefined ? "Alege un răspuns." : choice === 0 ? "Corect: 50 = 25 · 2." : "Mai încearcă: 50 = 25 · 2."}</p>
    </div>
  );
}

export function ProgressPreview() {
  const chapters = [["Calcul algebric", 100], ["Geometrie plană", 50], ["Geometrie în spațiu", 25]] as const;
  return (
    <ul className={`${card} space-y-4`}>
      {chapters.map(([title, value]) => (
        <li key={title}>
          <p className="mb-2 flex justify-between gap-3"><span className="font-semibold">{title}</span><span className="text-muted tabular-nums">{value}%</span></p>
          <ProgressBar value={value} label={title} />
        </li>
      ))}
    </ul>
  );
}

/** The video room, with the turning cube as the shared screen. */
export function LivePreview({ className }: { className?: string }) {
  return (
    <div className={`rounded-2xl bg-[#3d181e] p-4 shadow-float ${className}`}>
      <p className="flex items-center gap-2 text-[15px] font-semibold text-chalk"><span className="size-2.5 rounded-full bg-[#e5564c]" /> În direct</p>
      <div className="mt-3 rounded-xl bg-rose/90"><Cube className="mx-auto w-3/5" /></div>
      <div className="mt-4 flex justify-center gap-2 text-white" aria-hidden="true">
        {[Mic, Video, MonitorUp].map((Icon, i) => <span key={i} className="grid size-11 place-items-center rounded-full bg-white/14"><Icon className="size-5" /></span>)}
      </div>
    </div>
  );
}

export function AssistantPreview() {
  return (
    <div className={card}>
      <p className="font-heading text-lg font-medium">Cum aflu vârful unei parabole?</p>
      <p className="mt-2 text-muted">Găsești formula și un exemplu rezolvat aici:</p>
      <p className="mt-3 flex items-center gap-2 border-t border-line pt-3 font-semibold text-brand"><BookOpen className="size-4 shrink-0" aria-hidden="true" /> Funcția de gradul al II-lea</p>
    </div>
  );
}
