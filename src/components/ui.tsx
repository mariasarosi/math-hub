import Link from "next/link";
import { ArrowLeft, type LucideIcon } from "lucide-react";
import { formatGrade, initials } from "@/lib/format";
import { Note, PenLoop } from "./hand";

/** Small building blocks shared by all pages. */

export function PageHeader({
  title,
  description,
  back,
  children,
}: {
  title: string;
  description?: React.ReactNode;
  back?: { href: string; label: string };
  /** Buttons shown on the right. */
  children?: React.ReactNode;
}) {
  return (
    <header className="mb-8">
      {back && (
        <Link href={back.href} className="mb-1 inline-flex min-h-11 items-center gap-1.5 font-medium text-muted hover:text-brand-dark">
          <ArrowLeft className="size-4" aria-hidden="true" />
          {back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl min-w-0 wrap-anywhere">
          <h1 className="text-3xl font-medium sm:text-[2rem] sm:leading-tight">{title}</h1>
          {description && <p className="mt-1.5 text-base text-muted">{description}</p>}
        </div>
        {children && <div className="flex flex-wrap gap-2">{children}</div>}
      </div>
    </header>
  );
}

const tones = {
  neutral: "bg-paper text-muted ring-line",
  brand: "bg-brand-soft text-brand-dark ring-brand/20",
  amber: "bg-amber-soft text-amber ring-amber/20",
  pen: "bg-pen-soft text-pen ring-pen/20",
};

export function Badge({ tone = "neutral", children }: { tone?: keyof typeof tones; children: React.ReactNode }) {
  return (
    <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-md px-2 py-0.5 text-sm font-medium whitespace-nowrap ring-1 ring-inset ${tones[tone]}`}>
      {children}
    </span>
  );
}

export function ProgressBar({ value, label }: { value: number; label: string }) {
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} className="h-1.5 overflow-hidden rounded-full bg-brand-soft">
      <div className="h-full rounded-full bg-brand" style={{ width: `${value}%` }} />
    </div>
  );
}

/** The part already done, as a slice of a circle. */
export function ProgressPie({ value, label }: { value: number; label: string }) {
  const angle = (Math.min(value, 99.99) / 100) * 2 * Math.PI;
  const end = `${(50 + 46 * Math.sin(angle)).toFixed(2)} ${(50 - 46 * Math.cos(angle)).toFixed(2)}`;
  return (
    <svg viewBox="0 0 100 100" role="img" aria-label={`${label}: ${value}%`} className="size-24 shrink-0">
      <circle cx="50" cy="50" r="46" className="fill-cream" />
      {value > 0 && <path d={`M50 50V4A46 46 0 ${value > 50 ? 1 : 0} 1 ${end}Z`} className="fill-board" />}
      <circle cx="50" cy="50" r="46" className="fill-none stroke-board" strokeWidth="1.5" />
    </svg>
  );
}

const shapes = [
  <circle key="circle" cx="20" cy="20" r="17" />,
  <path key="triangle" d="M20 4 37 35H3Z" />,
  <path key="square" d="M5 5h30v30H5Z" />,
  <path key="semicircle" d="M3 29a17 17 0 0 1 34 0Z" />,
  <path key="hexagon" d="M20 2 35.6 11v18L20 38 4.4 29V11Z" />,
];
const shapeColors = ["fill-rose", "fill-cream", "fill-board"];

/* What is measured on each figure above: a line, a letter and the place of the letter. */
const measures = [
  { line: "M20 20 32 8", letter: "r", x: 16.5, y: 13.5 },
  { line: "M20 5v29", letter: "h", x: 22, y: 29 },
  { line: "", letter: "a", x: 40, y: 23 },
  { line: "M3 33h34", letter: "d", x: 17, y: 43 },
  { line: "M20 20 35 11M20 20 35 29", letter: "60°", x: 25, y: 22.5 },
];

/** A geometric figure that marks a chapter. The large one is measured by hand, like in a notebook. */
export function Shape({ index, large = false }: { index: number; large?: boolean }) {
  const { line, letter, x, y } = measures[index % measures.length];
  if (large) {
    return (
      <svg viewBox="0 0 48 46" aria-hidden="true" className="h-24 shrink-0 overflow-visible stroke-board" strokeWidth="0.9" strokeLinejoin="round" strokeLinecap="round">
        <g className={shapeColors[index % shapeColors.length]}>{shapes[index % shapes.length]}</g>
        <g className={index % shapeColors.length === 2 && letter !== "a" ? "fill-cream stroke-cream" : "fill-board stroke-board"}>
          <path d={line} fill="none" strokeDasharray="1.6 1.8" />
          <text x={x} y={y} fontSize={letter.length > 1 ? 7 : 10} className="stroke-none font-hand">{letter}</text>
        </g>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" className={`size-10 shrink-0 stroke-board ${shapeColors[index % shapeColors.length]}`} strokeWidth="1.5" strokeLinejoin="round">
      {shapes[index % shapes.length]}
    </svg>
  );
}

/** A row of numbers inside one card. A circled number is one that needs attention. */
export function Stats({ items }: { items: { label: string; value: string; detail: string; circled?: boolean }[] }) {
  return (
    <dl className={`card grid grid-cols-2 gap-px overflow-hidden bg-line ${items.length === 4 ? "lg:grid-cols-4" : "max-sm:grid-cols-1 sm:grid-cols-3"}`}>
      {items.map(({ label, value, detail, circled }) => (
        <div key={label} className="bg-white px-5 py-4">
          <dt className="font-medium">{label}</dt>
          <dd className="mt-2 font-heading text-3xl leading-none font-medium tabular-nums">
            <span className="relative">{value}{circled && <PenLoop className="absolute -top-1 -left-4 h-[calc(100%+0.5rem)] w-[calc(100%+2rem)] text-pen" />}</span>
          </dd>
          <dd className="mt-1.5 text-sm text-muted">{detail}</dd>
        </div>
      ))}
    </dl>
  );
}

/** A grade, circled by hand like on paper. */
export function Grade({ value, large = false }: { value: number; large?: boolean }) {
  return (
    <span className={`relative inline-grid shrink-0 place-items-center font-bold text-board tabular-nums ${large ? "h-20 w-28 text-4xl" : "h-9 w-16 text-base"}`}>
      <svg viewBox="0 0 112 80" preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden="true">
        <path d="M70 6C38 1 7 14 5 39c-2 24 26 36 54 35 28-1 49-13 48-36C106 17 80 5 48 9" fill="none" className="stroke-rose" strokeWidth="2.5" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </svg>
      <span className="sr-only">Nota </span>
      {formatGrade(value)}
    </span>
  );
}

export function Avatar({ name }: { name: string }) {
  return (
    <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-rose/35 text-[13px] font-bold text-brand-dark">
      {initials(name)}
    </span>
  );
}

export function EmptyState({ icon: Icon, title, text, note, children }: { icon: LucideIcon; title: string; text: string; note?: string; children?: React.ReactNode }) {
  return (
    <div className="card flex flex-col items-center px-6 py-14 text-center">
      <Icon className="size-8 text-brand" strokeWidth={1.75} aria-hidden="true" />
      <h2 className="mt-4 text-xl font-medium">{title}</h2>
      <p className="mt-1.5 max-w-md text-muted">{text}</p>
      {note && <p className="mt-4"><Note>{note}</Note></p>}
      {children && <div className="mt-6">{children}</div>}
    </div>
  );
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[15px] font-semibold">{label}</span>
      {children}
      {hint && <span className="mt-1.5 block text-sm text-muted">{hint}</span>}
    </label>
  );
}

export function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return <p role="alert" className="rounded-lg bg-pen-soft px-4 py-3 text-[15px] font-medium text-pen">{message}</p>;
}
