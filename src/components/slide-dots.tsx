"use client";

import { useEffect, useState } from "react";

/** The dots at the bottom of the landing page: one for each slide. */
export function SlideDots({ slides }: { slides: { id: string; title: string; dark: boolean }[] }) {
  const [current, setCurrent] = useState(slides[0].id);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          (entry.target as HTMLElement).dataset.seen = ""; // starts the entrance of the slide (globals.css)
          setCurrent(entry.target.id);
        }),
      { rootMargin: "-50% 0px -50% 0px" }, // the slide that crosses the middle of the screen
    );
    document.querySelector<HTMLElement>(".slides")!.dataset.ready = "";
    slides.forEach(({ id }) => observer.observe(document.getElementById(id)!));
    return () => observer.disconnect();
  }, [slides]);

  const dark = slides.find((slide) => slide.id === current)?.dark;
  return (
    <nav aria-label="Slide-uri" className={`fixed bottom-8 left-[max(1.5rem,calc((100vw-80rem)/2+1.5rem))] z-20 hidden lg:flex ${dark ? "text-cream" : "text-board"}`}>
      {slides.map(({ id, title }) => (
        <a key={id} href={`#${id}`} aria-label={title} title={title} aria-current={id === current ? "true" : undefined} className="group grid h-8 w-8 place-items-center">
          <span className={`h-2.5 rounded-full border-[1.5px] border-current transition-[width,background-color] duration-200 ${id === current ? "w-6 bg-current" : "w-2.5 group-hover:bg-current/40"}`} />
        </a>
      ))}
    </nav>
  );
}
