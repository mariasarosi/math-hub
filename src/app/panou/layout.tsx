import type { Metadata } from "next";
import { LogOut } from "lucide-react";
import { Logo } from "@/components/logo";
import { Nav } from "@/components/nav";
import { requireUser } from "@/lib/auth";
import { signOut } from "@/server/actions/auth";
import { getLiveClass } from "@/server/live";

export const metadata: Metadata = { title: "Panou" };

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const liveClass = await getLiveClass();

  return (
    <div className="flex flex-1 flex-col lg:flex-row">
      <a href="#continut" className="btn btn-primary fixed top-2 left-2 z-50 -translate-y-20 focus:translate-y-0">Sari la conținut</a>
      <aside className="on-board flex items-center justify-between bg-board px-4 py-2 text-chalk lg:sticky lg:top-0 lg:h-dvh lg:w-60 lg:shrink-0 lg:flex-col lg:items-stretch lg:justify-start lg:gap-8 lg:p-4">
        <Logo href="/panou" light />
        <Nav role={user.role} isLive={liveClass !== null} />
        <div className="flex items-center gap-2 lg:mt-auto lg:border-t lg:border-white/12 lg:pt-4 lg:pl-3">
          <div className="hidden min-w-0 flex-1 lg:block">
            <p className="truncate font-semibold text-white">{user.name}</p>
            <p className="text-sm text-chalk-dim">{user.role === "teacher" ? "Profesor" : "Elev"}</p>
          </div>
          <form action={signOut}>
            <button aria-label="Ieși din cont" title="Ieși din cont" className="grid size-11 place-items-center rounded-lg text-chalk-dim hover:bg-white/10 hover:text-white">
              <LogOut className="size-5" aria-hidden="true" />
            </button>
          </form>
        </div>
      </aside>
      <main id="continut" className="mx-auto w-full max-w-5xl min-w-0 flex-1 px-4 pt-8 pb-28 sm:px-8 lg:px-12 lg:pt-12 lg:pb-16">{children}</main>
    </div>
  );
}
