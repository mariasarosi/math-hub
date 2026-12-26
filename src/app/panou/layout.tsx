import type { Metadata } from "next";
import { LogOut } from "lucide-react";
import { Logo } from "@/components/logo";
import { Nav } from "@/components/nav";
import { Avatar } from "@/components/ui";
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
      <aside className="flex items-center justify-between border-line bg-side px-4 py-2 max-lg:border-b lg:sticky lg:top-0 lg:h-dvh lg:w-60 lg:border-r lg:shrink-0 lg:flex-col lg:items-stretch lg:justify-start lg:gap-7 lg:p-4">
        <div className="lg:px-2"><Logo href="/panou" /></div>
        <Nav role={user.role} isLive={liveClass !== null} />
        <div className="flex items-center gap-2 lg:mt-auto lg:border-t lg:border-line lg:pt-4 lg:pl-1">
          <div className="hidden lg:block"><Avatar name={user.name} /></div>
          <div className="hidden min-w-0 flex-1 text-[15px] leading-snug lg:block">
            <p className="truncate font-semibold">{user.name}</p>
            <p className="text-sm text-muted">{user.role === "teacher" ? "Profesor" : "Elev"}</p>
          </div>
          <form action={signOut}>
            <button aria-label="Ieși din cont" title="Ieși din cont" className="grid size-11 place-items-center rounded-lg text-muted hover:bg-white hover:text-ink">
              <LogOut className="size-5" aria-hidden="true" />
            </button>
          </form>
        </div>
      </aside>
      <main id="continut" className="mx-auto w-full max-w-[74rem] min-w-0 flex-1 px-4 pt-7 pb-28 text-[15px] sm:px-8 lg:px-10 lg:pt-10 lg:pb-16">{children}</main>
    </div>
  );
}
