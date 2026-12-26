"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Pause, Play } from "lucide-react";
import { sphere } from "@/lib/figures";

/* What makes the figures move, and the sphere used inside the app. The geometry is in lib/figures.ts. */

/* One pause button stops all the figures on the page. */
let paused = false;
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};
export const usePaused = () => useSyncExternalStore(subscribe, () => paused, () => false);

export function PauseButton() {
  const isPaused = usePaused();
  const Icon = isPaused ? Play : Pause;
  const label = isPaused ? "Pornește mișcarea" : "Oprește mișcarea";
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={() => {
        paused = !paused;
        listeners.forEach((listener) => listener());
      }}
      className="grid size-11 place-items-center rounded-full hover:bg-current/10 motion-reduce:hidden"
    >
      <Icon className="size-4 fill-current" aria-hidden="true" />
    </button>
  );
}

/** Seconds that pass only while the figure is on screen. Stands still for people who turned animations off. */
export function useTime() {
  const svg = useRef<SVGSVGElement>(null);
  const [time, setTime] = useState(0);
  const isPaused = usePaused();

  useEffect(() => {
    if (isPaused || !svg.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    let last = 0;
    const tick = (now: number) => {
      // After a long gap, such as a hidden tab, continue from where it was.
      const step = last === 0 ? 0 : Math.min(now - last, 50) / 1000;
      last = now;
      setTime((old) => old + step);
      frame = requestAnimationFrame(tick);
    };
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      last = 0;
      if (entry.isIntersecting) frame = requestAnimationFrame(tick);
    });
    observer.observe(svg.current);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [isPaused]);

  return { svg, time };
}

const frame = { viewBox: "0 0 400 400", fill: "none", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

export function Sphere({ className }: { className?: string }) {
  const { svg, time } = useTime();
  const { front, back, light, dark } = sphere(time);
  return (
    <svg ref={svg} {...frame} className={className}>
      <path d={back} className="stroke-rose/30" />
      <path d={light} strokeWidth="0.7" className="fill-cream stroke-cream" />
      <path d={dark} strokeWidth="0.7" className="fill-rose stroke-rose" />
      <path d={front} className="stroke-rose" strokeWidth="1.5" />
      <circle cx="200" cy="200" r="175" className="stroke-rose" strokeWidth="1.5" />
    </svg>
  );
}
