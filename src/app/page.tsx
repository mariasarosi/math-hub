import Link from "next/link";
import { connection } from "next/server";
import { ArrowRight } from "lucide-react";
import { Focus, PauseButton, Sine, Sphere, Spiral, TimerFigure } from "@/components/figures";
import { Logo } from "@/components/logo";
import { AssistantPreview, LessonPreview, LivePreview, ProgressPreview, QuestionPreview } from "@/components/previews";
import { SlideDots } from "@/components/slide-dots";
import { getCurrentUser } from "@/lib/auth";
import { hasTeacher } from "@/server/students";

/*
 * The slides after the first one. To change a text, a color or the order, edit this list.
 * Figure is the moving drawing, Preview is the small piece of the app in front of it.
 */
const slides = [
  { id: "lectii", title: "Lecții", text: "Teorie scurtă și exemple rezolvate, în ordinea în care se învață.", href: "/panou/resurse", color: "bg-cream", dark: false, Figure: Sine, Preview: LessonPreview },
  { id: "teste", title: "Teste", text: "Cu timp, ca la examen. Profesorul corectează și explică.", href: "/panou/teste", color: "bg-rose", dark: false, Figure: TimerFigure, Preview: QuestionPreview },
  { id: "progres", title: "Progres", text: "Se vede ce ai parcurs și ce mai ai de învățat.", href: "/panou/progres", color: "bg-paper", dark: false, Figure: Spiral, Preview: ProgressPreview },
  { id: "ora-live", title: "Ora live", text: "Video, sunet și ecran partajat, direct în aplicație.", href: "/panou/ora-live", color: "bg-board", dark: true, Figure: LivePreview, Preview: null },
  { id: "asistent", title: "Asistent", text: "Întrebi, iar el îți arată locul exact din lecție.", href: "/panou/asistent", color: "bg-cream", dark: false, Figure: Focus, Preview: AssistantPreview },
];

const dots = [{ id: "start", title: "Început", dark: true }, ...slides.map(({ id, title, dark }) => ({ id, title, dark }))];

export default async function HomePage() {
  await connection();
  const [user, ready] = await Promise.all([getCurrentUser(), hasTeacher()]);

  return (
    <main className="slides">
      <SlideDots slides={dots} />

      <section id="start" className="slide on-board relative flex flex-col overflow-hidden bg-board text-cream">
        <header className="relative z-10 mx-auto flex w-full max-w-7xl items-center gap-2 px-5 py-5 sm:px-10">
          <Logo light />
          <nav aria-label="Secțiuni" className="ml-auto hidden lg:flex">
            {slides.map(({ id, title }) => <a key={id} href={`#${id}`} className="rounded-lg px-3.5 py-2.5 text-[15px] font-medium text-chalk hover:bg-white/10">{title}</a>)}
          </nav>
          <div className="max-lg:ml-auto"><PauseButton /></div>
        </header>
        <div className="relative z-10 mx-auto w-full max-w-7xl px-5 pt-8 sm:px-10 lg:my-auto lg:pt-0 lg:pb-24">
          <h1 className="rise text-[2.75rem] leading-[1.04] font-medium text-cream sm:max-w-[13ch] sm:text-6xl xl:text-7xl">
            Pregătirea la matematică, <span className="whitespace-nowrap">într-un</span> singur loc
          </h1>
          <p className="rise mt-6 text-lg text-chalk [animation-delay:70ms]">Evaluarea Națională și Bacalaureat</p>
          <div className="rise mt-9 flex flex-wrap gap-3 [animation-delay:120ms]">
            {user ? (
              <Link href="/panou" className="btn btn-light min-h-12">Continuă <ArrowRight className="size-4" aria-hidden="true" /></Link>
            ) : ready ? (
              <>
                <Link href="/login" className="btn btn-light min-h-12">Intră în cont</Link>
                <Link href="/inregistrare" className="btn min-h-12 border border-cream/50 hover:bg-white/10">Cont nou de elev</Link>
              </>
            ) : (
              <Link href="/inregistrare" className="btn btn-light min-h-12">Creează contul de profesor <ArrowRight className="size-4" aria-hidden="true" /></Link>
            )}
          </div>
        </div>
        {/* Larger than the screen on purpose: the edge of the slide cuts it. */}
        <Sphere className="mt-12 -mr-24 w-[30rem] max-w-none shrink-0 self-end max-lg:-mb-40 lg:absolute lg:top-1/2 lg:-right-[12dvh] lg:mt-0 lg:mr-0 lg:w-[min(112dvh,62vw)] lg:-translate-y-1/2" />
      </section>

      {slides.map(({ id, title, text, href, color, dark, Figure, Preview }) => (
        <section key={id} id={id} className={`slide flex items-center ${color} ${dark ? "on-board text-cream" : "text-board"}`}>
          <div className="mx-auto grid w-full max-w-7xl items-center gap-12 px-5 py-16 sm:px-10 lg:grid-cols-[2fr_3fr] lg:gap-16">
            <div>
              <h2 className="text-5xl leading-none font-medium sm:text-6xl lg:text-7xl">{title}</h2>
              <p className={`mt-6 max-w-sm text-xl leading-normal ${dark ? "text-chalk" : "text-ink"}`}>{text}</p>
              <Link href={href} className={`btn mt-8 min-h-12 ${dark ? "btn-light" : "btn-primary"}`}>Deschide <ArrowRight className="size-4" aria-hidden="true" /></Link>
            </div>
            {Preview ? (
              <div>
                <Figure className="mx-auto w-full max-w-md lg:mr-0 lg:max-w-[min(35rem,62dvh)]" />
                <div className="preview relative mx-auto -mt-6 max-w-sm lg:mx-0 lg:-mt-16"><Preview /></div>
              </div>
            ) : (
              <Figure className="mx-auto w-full max-w-2xl" />
            )}
          </div>
        </section>
      ))}
    </main>
  );
}
