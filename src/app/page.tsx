import Link from "next/link";
import { connection } from "next/server";
import { ArrowRight } from "lucide-react";
import { PauseButton } from "@/components/figures";
import { GlowSphere } from "@/components/glow-sphere";
import { Logo } from "@/components/logo";
import { QuestionPreview } from "@/components/question-preview";
import { ClockScene, CubeScene, DunesScene, FocusScene, StepsScene } from "@/components/scenes";
import { getCurrentUser } from "@/lib/auth";
import { hasTeacher } from "@/server/students";

/* The four cards with pictures. To change a text or the order, edit this list. */
const cards = [
  { id: "teste", title: "Teste", text: "Cu timp, ca la examen.", href: "/panou/teste", Scene: ClockScene },
  { id: "progres", title: "Progres", text: "Vezi cât ai parcurs.", href: "/panou/progres", Scene: StepsScene },
  { id: "ora-live", title: "Ora live", text: "Video, direct în aplicație.", href: "/panou/ora-live", Scene: CubeScene },
  { id: "asistent", title: "Asistent", text: "Găsește locul din lecție.", href: "/panou/asistent", Scene: FocusScene },
];

const menu = [{ id: "lectii", title: "Lecții" }, ...cards];
const label = "text-xs font-semibold tracking-[0.14em] uppercase";

export default async function HomePage() {
  await connection();
  const [user, ready] = await Promise.all([getCurrentUser(), hasTeacher()]);
  const start = user
    ? { href: "/panou", text: "Continuă" }
    : ready
      ? { href: "/login", text: "Intră în cont" }
      : { href: "/inregistrare", text: "Creează contul de profesor" };

  return (
    <main className="night on-board overflow-x-clip pb-6 text-chalk sm:pb-16">
      <section className="relative mx-auto flex min-h-dvh max-w-7xl flex-col px-5 sm:px-10">
        <header className="relative z-10 flex items-center py-5">
          <Logo light />
          <nav aria-label="Secțiuni" className="mx-auto hidden lg:flex">
            {menu.map(({ id, title }) => <a key={id} href={`#${id}`} className="px-4 py-2.5 text-[15px] text-chalk-dim transition-colors hover:text-cream">{title}</a>)}
          </nav>
          <div className="ml-auto flex items-center gap-1 lg:ml-0">
            <PauseButton />
            {(user || ready) && <Link href={start.href} className="btn btn-rose max-sm:hidden">{start.text}</Link>}
          </div>
        </header>

        <GlowSphere className="pointer-events-none absolute max-lg:top-[44%] max-lg:left-1/2 max-lg:size-[36rem] max-lg:-translate-x-1/2 lg:top-1/2 lg:-right-[12%] lg:size-[min(68vw,60rem)] lg:-translate-y-1/2" />

        <div className="relative z-10 pt-10 lg:my-auto lg:pt-0 lg:pb-32">
          <p className={`rise text-rose ${label}`}>Evaluarea Națională și Bacalaureat</p>
          <h1 className="rise mt-6 font-display text-[2.9rem] leading-[1.06] font-normal text-cream [animation-delay:60ms] sm:text-7xl xl:text-[5.25rem]">
            Matematica,<br /><span className="text-rose">pas cu pas.</span>
          </h1>
          <p className="rise mt-6 max-w-sm text-lg [animation-delay:150ms]">Lecții, teste și ore live, într-un singur loc.</p>
          <div className="rise mt-9 flex flex-wrap gap-3 [animation-delay:210ms]">
            <Link href={start.href} className="btn btn-rose min-h-12 px-6">{start.text} <ArrowRight className="size-4" aria-hidden="true" /></Link>
            {!user && ready && <Link href="/inregistrare" className="btn min-h-12 border border-rose/40 px-6 hover:border-rose hover:bg-white/5">Cont nou de elev</Link>}
          </div>
        </div>
      </section>

      <div className="sheet relative z-10 mx-3 max-w-6xl space-y-3 rounded-[1.75rem] p-3 text-ink max-lg:mt-14 sm:mx-6 sm:space-y-4 sm:p-4 lg:-mt-20 xl:mx-auto">
        <div className="grid gap-3 sm:gap-4 lg:grid-cols-[7fr_5fr]">
          <section id="lectii" className="panel grid scroll-mt-6 gap-8 p-6 sm:grid-cols-2 sm:p-8">
            <div className="flex flex-col items-start">
              <p className={`text-brand ${label}`}>Lecții</p>
              <h2 className="mt-6 font-display text-4xl leading-[1.12] font-normal">Teorie scurtă, exemple rezolvate.</h2>
              <p className="mt-4 text-ink/80">În ordinea în care se învață, pentru fiecare examen.</p>
              <Link href="/panou/resurse" className="group mt-6 inline-flex min-h-11 items-center gap-2 font-semibold text-brand underline-offset-4 hover:underline sm:mt-auto">
                Vezi lecțiile <ArrowRight className="size-4 transition-transform duration-200 ease-out group-hover:translate-x-1" aria-hidden="true" />
              </Link>
            </div>
            <DunesScene className="aspect-square w-full rounded-2xl" />
          </section>
          <section className="panel p-6 sm:p-8">
            <p className={`mb-6 text-brand ${label}`}>Încearcă</p>
            <QuestionPreview />
          </section>
        </div>

        <ul className="panel grid gap-x-4 gap-y-7 p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-4">
          {cards.map(({ id, title, text, href, Scene }) => (
            <li key={id} id={id} className="scroll-mt-6">
              <Link href={href} className="group block rounded-2xl">
                <span className="block overflow-hidden rounded-2xl"><Scene className="aspect-[4/3] w-full transition-transform duration-500 ease-out group-hover:scale-[1.04]" /></span>
                <span className="mt-4 flex items-center justify-between px-1 font-display text-2xl">
                  {title}
                  <ArrowRight className="size-4 text-brand transition-transform duration-200 ease-out group-hover:translate-x-1" aria-hidden="true" />
                </span>
                <span className="mt-1 block px-1 text-[15px] text-ink/80">{text}</span>
              </Link>
            </li>
          ))}
        </ul>

        <section className="flex flex-wrap items-center justify-between gap-6 rounded-[1.25rem] bg-linear-to-r from-rose to-[#ecc9bd] px-6 py-7 sm:px-8">
          <h2 className="font-display text-3xl font-normal">Începem?</h2>
          <Link href={start.href} className="btn btn-primary min-h-12 px-6">{start.text} <ArrowRight className="size-4" aria-hidden="true" /></Link>
        </section>
      </div>
    </main>
  );
}
