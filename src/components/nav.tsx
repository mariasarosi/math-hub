"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, ChartNoAxesColumn, House, MessageCircleQuestionMark, Timer, Users, Video } from "lucide-react";

const links = {
  teacher: [
    { href: "/panou", label: "Acasă", icon: House },
    { href: "/panou/resurse", label: "Lecții", icon: BookOpen },
    { href: "/panou/teste", label: "Teste", icon: Timer },
    { href: "/panou/elevi", label: "Elevi", icon: Users },
    { href: "/panou/ora-live", label: "Ora live", icon: Video },
    { href: "/panou/asistent", label: "Asistent", icon: MessageCircleQuestionMark },
  ],
  student: [
    { href: "/panou", label: "Acasă", icon: House },
    { href: "/panou/resurse", label: "Lecții", icon: BookOpen },
    { href: "/panou/teste", label: "Teste", icon: Timer },
    { href: "/panou/progres", label: "Progres", icon: ChartNoAxesColumn },
    { href: "/panou/ora-live", label: "Ora live", icon: Video },
    { href: "/panou/asistent", label: "Asistent", icon: MessageCircleQuestionMark },
  ],
};

/** Sidebar on large screens, bar at the bottom on phones. */
export function Nav({ role, isLive }: { role: keyof typeof links; isLive: boolean }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Meniu principal" className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-6 border-t border-line bg-white px-1 pb-[env(safe-area-inset-bottom)] lg:static lg:flex lg:flex-col lg:gap-1 lg:border-0 lg:bg-transparent lg:p-0">
      {links[role].map(({ href, label, icon: Icon }) => {
        const active = href === "/panou" ? pathname === href : pathname.startsWith(href);
        const live = isLive && href === "/panou/ora-live";
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`relative flex min-h-14 flex-col items-center justify-center gap-1 rounded-[0.625rem] text-xs font-medium transition-colors lg:min-h-10 lg:flex-row lg:justify-start lg:gap-3 lg:px-3 lg:text-[15px] ${
              active ? "text-brand lg:bg-white lg:shadow-card" : "text-muted hover:text-ink lg:hover:bg-white/60"
            }`}
          >
            <Icon className="size-5" strokeWidth={active ? 2.25 : 1.75} aria-hidden="true" />
            {label}
            {live && (
              <span className="absolute top-1.5 right-2 size-2.5 rounded-full bg-pen ring-2 ring-white lg:static lg:ml-auto">
                <span className="sr-only">în desfășurare</span>
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
