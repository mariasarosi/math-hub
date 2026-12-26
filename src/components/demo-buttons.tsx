import { signInDemo } from "@/server/actions/auth";
import { SubmitButton } from "./buttons";

/** One-click demo accounts. Shown only in demo mode. */
export function DemoButtons({ onBoard = false }: { onBoard?: boolean }) {
  const primary = onBoard ? "bg-cream text-board hover:bg-white" : "btn-primary";
  const secondary = onBoard ? "border border-cream/50 text-cream hover:bg-white/10" : "btn-secondary";
  return (
    <div className="flex flex-wrap gap-3">
      <form action={signInDemo.bind(null, "student")} className="grow sm:grow-0">
        <SubmitButton className={`${primary} w-full`}>Intră ca elev</SubmitButton>
      </form>
      <form action={signInDemo.bind(null, "teacher")} className="grow sm:grow-0">
        <SubmitButton className={`${secondary} w-full`}>Intră ca profesor</SubmitButton>
      </form>
    </div>
  );
}
