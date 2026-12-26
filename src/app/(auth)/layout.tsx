import { GlowSphere } from "@/components/glow-sphere";
import { SphereNotes } from "@/components/hand";
import { Logo } from "@/components/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid flex-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <aside className="night on-board flex overflow-hidden flex-col justify-between px-6 py-5 text-chalk sm:px-10 lg:py-10">
        <Logo light />
        <div className="relative mx-auto hidden aspect-square w-full max-w-xl lg:block">
          <GlowSphere className="size-full" />
          <SphereNotes />
        </div>
        <p className="hidden max-w-sm font-display text-4xl leading-tight text-cream lg:block">
          Lecțiile, testele și orele de matematică stau în același loc.
        </p>
      </aside>
      <main className="flex items-start justify-center px-6 py-10 sm:items-center">
        <div className="w-full max-w-sm">{children}</div>
      </main>
    </div>
  );
}
