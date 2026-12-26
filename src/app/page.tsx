import Link from "next/link";
import { connection } from "next/server";
import { ArrowRight } from "lucide-react";
import { DemoButtons } from "@/components/demo-buttons";
import { Cube, Focus, PauseButton, Sine, Sphere, Spiral, TimerFigure } from "@/components/figures";
import { Logo } from "@/components/logo";
import { SlideDots } from "@/components/slide-dots";
import { isDemoMode } from "@/db/client";
import { getCurrentUser } from "@/lib/auth";

/* The slides after the first one. To change a title, a color or the order, edit this list. */
const slides = [
  { id: "lectii", title: "Lecții", href: "/panou/resurse", color: "bg-cream", dark: false, Figure: Sine },
  { id: "teste", title: "Teste", href: "/panou/teste", color: "bg-rose", dark: false, Figure: TimerFigure },
  { id: "progres", title: "Progres", href: "/panou/progres", color: "bg-paper", dark: false, Figure: Spiral },
  { id: "ora-live", title: "Ora live", href: "/panou/ora-live", color: "bg-board", dark: true, Figure: Cube },
  { id: "asistent", title: "Asistent", href: "/panou/asistent", color: "bg-cream", dark: false, Figure: Focus },
];

const dots = [{ id: "start", title: "Început", dark: true }, ...slides.map(({ id, title, dark }) => ({ id, title, dark }))];

export default async function HomePage() {
  await connection();
  const user = await getCurrentUser();

  return (
    <main className="slides">
      <SlideDots slides={dots} />

      <section id="start" className="slide on-board relative flex flex-col overflow-hidden bg-board text-cream">
        <header className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-5 sm:px-10">
          <Logo light />
          <PauseButton />
        </header>
        <div className="relative z-10 mx-auto w-full max-w-7xl px-5 pt-8 sm:px-10 lg:my-auto lg:pt-0 lg:pb-24">
          <h1 className="text-[2.75rem] leading-[1.04] font-medium text-cream sm:max-w-[13ch] sm:text-6xl xl:text-7xl">
            Pregătirea la matematică, <span className="whitespace-nowrap">într-un</span> singur loc
          </h1>
          <div className="mt-10">
            {user ? (
              <Link href="/panou" className="btn bg-cream text-board hover:bg-white">Continuă <ArrowRight className="size-4" aria-hidden="true" /></Link>
            ) : isDemoMode ? (
              <>
                <DemoButtons onBoard />
                <Link href="/login" className="mt-3 inline-flex min-h-11 items-center underline underline-offset-4 hover:text-white">Am deja cont</Link>
              </>
            ) : (
              <Link href="/login" className="btn bg-cream text-board hover:bg-white">Intră în cont</Link>
            )}
          </div>
        </div>
        {/* Larger than the screen on purpose: the edge of the slide cuts it. */}
        <Sphere className="mt-12 -mr-24 w-[30rem] max-w-none shrink-0 self-end max-lg:-mb-40 lg:absolute lg:top-1/2 lg:-right-[12dvh] lg:mt-0 lg:mr-0 lg:w-[min(112dvh,62vw)] lg:-translate-y-1/2" />
      </section>

      {slides.map(({ id, title, href, color, dark, Figure }) => (
        <section key={id} id={id} className={`slide flex items-center ${color} ${dark ? "on-board text-cream" : "text-board"}`}>
          <div className="mx-auto grid w-full max-w-7xl items-center gap-14 px-5 py-16 sm:px-10 lg:grid-cols-[2fr_3fr] lg:gap-10">
            <h2 className="text-6xl leading-none font-medium sm:text-7xl lg:text-8xl">
              <Link href={href} className="group inline-flex flex-col items-start gap-8 rounded-xl">
                {title}
                <span className="grid size-14 place-items-center rounded-full border-2 border-current transition-transform group-hover:translate-x-2">
                  <ArrowRight className="size-6" aria-hidden="true" />
                </span>
              </Link>
            </h2>
            <Figure className="mx-auto w-full max-w-md lg:max-w-[min(42rem,78dvh)]" />
          </div>
        </section>
      ))}
    </main>
  );
}
