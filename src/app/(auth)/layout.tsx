import { Sphere } from "@/components/figures";
import { Logo } from "@/components/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid flex-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <aside className="on-board flex flex-col justify-between bg-board px-6 py-5 text-chalk sm:px-10 lg:py-10">
        <Logo light />
        <Sphere className="mx-auto hidden w-full max-w-md lg:block" />
        <p className="hidden max-w-sm font-heading text-3xl leading-tight text-cream lg:block">
          Lecțiile, testele și orele de matematică stau în același loc.
        </p>
      </aside>
      <main className="flex items-start justify-center px-6 py-10 sm:items-center">
        <div className="w-full max-w-sm">{children}</div>
      </main>
    </div>
  );
}
