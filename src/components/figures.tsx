"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Pause, Play } from "lucide-react";
import { SPIRAL_STEPS, cube, focusFigure, focusPoints, sine, sphere, spiralCount, spiralTriangles, timer, timerMarks } from "@/lib/figures";

/* The moving figures. Their geometry is in lib/figures.ts, their colors are set here. */

/* One pause button stops all the figures on the page. */
let paused = false;
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};
const usePaused = () => useSyncExternalStore(subscribe, () => paused, () => false);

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
function useTime() {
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

export function Sine({ className }: { className?: string }) {
  const { svg, time } = useTime();
  const { radius, triangle, link, wave, tip, degrees, value } = sine(time);
  return (
    <svg ref={svg} {...frame} viewBox="0 85 400 240" className={className}>
      <path d="M4 200H396M92 108V292" className="stroke-board/30" />
      <circle cx="92" cy="200" r="78" className="fill-white/50 stroke-board" strokeWidth="2" />
      <path d={triangle} className="fill-rose" />
      <path d={link} className="stroke-board/60" strokeDasharray="3 6" />
      <path d={radius} className="stroke-board" strokeWidth="2" />
      <path d={wave} className="stroke-board" strokeWidth="4" />
      <circle cx={tip[0].toFixed(1)} cy={tip[1].toFixed(1)} r="6" className="fill-board" />
      <text x="292" y="318" textAnchor="middle" className="fill-board font-heading text-[19px] tabular-nums">
        sin {degrees}° = {value.toFixed(2).replace(".", ",").replace("-", "−")}
      </text>
    </svg>
  );
}

export function TimerFigure({ className }: { className?: string }) {
  const { svg, time } = useTime();
  const { slice, end, label } = timer(time);
  return (
    <svg ref={svg} {...frame} className={className}>
      <circle cx="200" cy="200" r="150" className="fill-paper/45" />
      <path d={slice} className="fill-board" />
      <path d={timerMarks} className="stroke-board" strokeWidth="3" />
      <circle cx={end[0].toFixed(1)} cy={end[1].toFixed(1)} r="8" className="fill-cream" />
      <circle cx="200" cy="200" r="62" className="fill-cream" />
      <text x="200" y="212" textAnchor="middle" className="fill-board font-heading text-[34px] font-medium tabular-nums">{label}</text>
    </svg>
  );
}

const spiralColors = ["fill-board", "fill-rose", "fill-cream"];

export function Spiral({ className }: { className?: string }) {
  const { svg, time } = useTime();
  const visible = spiralCount(time);
  return (
    <svg ref={svg} {...frame} className={className}>
      {spiralTriangles.map((path, i) => (
        <path key={i} d={path} strokeWidth="1.5" className={`stroke-board transition-opacity duration-500 ${spiralColors[i % 3]} ${i < visible ? "" : "opacity-0"}`} />
      ))}
      <text x="396" y="392" textAnchor="end" className="fill-board font-heading text-[26px] tabular-nums">√{Math.min(visible, SPIRAL_STEPS) + 1}</text>
    </svg>
  );
}

const cubeColors = ["fill-cream", "fill-cream", "fill-paper", "fill-paper", "fill-rose", "fill-rose"];

export function Cube({ className }: { className?: string }) {
  const { svg, time } = useTime();
  return (
    <svg ref={svg} {...frame} className={className}>
      {cube(time).map(({ path, visible }, i) => visible && <path key={i} d={path} strokeWidth="2" className={`stroke-board ${cubeColors[i]}`} />)}
    </svg>
  );
}

export function Focus({ className }: { className?: string }) {
  const { svg, time } = useTime();
  return (
    <svg ref={svg} {...frame} className={className}>
      <path d={focusFigure.rays} className="stroke-board/35" />
      <path d={focusFigure.curve} className="stroke-board" strokeWidth="4" />
      {focusPoints(time).map(([x, y], i) => <circle key={i} cx={x.toFixed(1)} cy={y.toFixed(1)} r="5" className="fill-board" />)}
      <circle cx={focusFigure.focus[0]} cy={focusFigure.focus[1]} r="16" className="fill-rose stroke-board" strokeWidth="2" />
      <text x="228" y="256" className="fill-board font-heading text-[22px]">F</text>
    </svg>
  );
}
