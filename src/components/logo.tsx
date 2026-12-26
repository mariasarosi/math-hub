import Link from "next/link";

/** The mark: a square cut by a right angle and a half circle becomes an M, with a ball resting in it. */
export function LogoMark({ light = false, className = "size-8" }: { light?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <path className={light ? "fill-cream" : "fill-board"} d="M4 8 50 54 96 8V92H74A24 24 0 0 0 26 92H4Z" />
      <circle className="fill-rose" cx="50" cy="25" r="17" />
    </svg>
  );
}

export function Logo({ href = "/", light = false }: { href?: string; light?: boolean }) {
  return (
    <Link href={href} className={`inline-flex min-h-11 items-center gap-3 font-heading text-xl font-medium ${light ? "text-cream" : "text-ink"}`}>
      <LogoMark light={light} />
      Math Hub
    </Link>
  );
}
