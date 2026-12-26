/* Everything that looks written by hand. Burgundy notes are hints, the red pen belongs to the teacher. */

/** A line drawn by hand. It draws itself once, after `delay` milliseconds. */
function Stroke({ d, delay }: { d: string; delay: number }) {
  return <path d={d} pathLength="1" className="draw" style={{ animationDelay: `${delay}ms` }} />;
}

const pen = { fill: "none", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

/** Two quick lines under a word. */
export function Underline({ className }: { className?: string }) {
  return (
    <svg {...pen} viewBox="0 0 300 24" preserveAspectRatio="none" strokeWidth="3" className={className}>
      <Stroke d="M4 11C48 5 118 4 176 6c48 1 86 2 119 0" delay={700} />
      <Stroke d="M291 10c-62 0-124 2-168 8" delay={1050} />
    </svg>
  );
}

/** The radius and the area, written on the sphere. The square is the same one as in lib/glow.ts: center 50, radius 31. */
export function SphereNotes() {
  const text = "write font-hand fill-current stroke-none";
  return (
    <svg {...pen} viewBox="0 0 100 100" strokeWidth="0.42" className="absolute inset-0 size-full text-cream">
      <Stroke d="M50.2 50.3C57 45.6 64.8 38.4 74.3 31.2" delay={900} />
      <Stroke d="M71.2 31.7c1.2-.3 2.2-.4 3.3-.7-.5 1.1-.9 2-1.2 3.1" delay={1300} />
      <circle cx="50.2" cy="50.3" r="0.7" className="write fill-current stroke-none" />
      <text x="59.6" y="39.2" fontSize="5.4" className={text} style={{ animationDelay: "1400ms" }}>r</text>
      <text x="18.5" y="19.5" fontSize="4.6" transform="rotate(-5 18 19)" className={text} style={{ animationDelay: "1700ms" }}>A = 4πr²</text>
      <Stroke d="M26 21.6c.6 2.7 2 4.7 5 6.2" delay={2000} />
      <Stroke d="M28.6 28.2c1 0 1.800 0 2.700-.2-.4-.9-.7-1.6-.9-2.5" delay={2250} />
    </svg>
  );
}

/** A loop drawn with the red pen, like around a good answer on paper. */
export function PenLoop({ className }: { className?: string }) {
  return (
    <svg {...pen} viewBox="0 0 112 60" preserveAspectRatio="none" strokeWidth="2.4" className={className}>
      <path d="M72 5C40 0 8 9 5 29c-3 19 27 28 55 27 27-1 49-10 47-28C105 12 79 3 46 7" pathLength="1" vectorEffect="non-scaling-stroke" className="draw" style={{ animationDuration: "450ms" }} />
    </svg>
  );
}

const arrows = {
  left: "M36 6C27 17 17 20 5 17M12 10c-3 2-5 4-7 7 3 2 5 4 8 7",
  right: "M4 6c9 11 19 14 31 11M28 10c3 2 5 4 7 7-3 2-5 4-8 7",
  down: "M12 3c-3 8-2 16 5 23M9 22c3 2 5 3 8 4 1-3 2-6 2-9",
};

/**
 * A short note written by hand. Use at most one or two on a page.
 * The arrow points to what the note is about.
 * On a phone the note moves under the button, so the left arrow is hidden.
 */
export function Note({ arrow, className = "text-brand", children }: { arrow?: keyof typeof arrows; className?: string; children: React.ReactNode }) {
  const line = arrow && (
    <svg {...pen} viewBox="0 0 40 28" strokeWidth="2" className={`h-6 w-9 shrink-0 ${arrow === "left" ? "max-sm:hidden" : ""}`}><path d={arrows[arrow]} /></svg>
  );
  return (
    <span className={`inline-flex items-center gap-1.5 font-hand text-[1.3rem] leading-tight ${className}`}>
      {arrow === "left" && line}
      <span className="-rotate-2">{children}</span>
      {arrow !== "left" && line}
    </span>
  );
}
