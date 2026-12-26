import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { Attempt } from "@/server/tests";
import { count, formatDate } from "@/lib/format";
import { Badge, Grade } from "./ui";

/** The tests of one student. */
export function AttemptList({ attempts, hrefFor }: { attempts: Attempt[]; hrefFor: (attempt: Attempt) => string | null }) {
  return (
    <ul className="card divide-y divide-line overflow-hidden">
      {attempts.map((attempt) => {
        const href = hrefFor(attempt);
        const content = (
          <>
            <div className="min-w-0 flex-1 basis-full sm:basis-0">
              <p className="font-semibold">{attempt.title}</p>
              <p className="text-muted">
                {attempt.submittedAt
                  ? `Predat pe ${formatDate(attempt.submittedAt)}`
                  : `${count(attempt.questionCount, "întrebare", "întrebări")}, ${count(attempt.durationMinutes, "minut", "minute")}`}
              </p>
            </div>
            {attempt.status === "graded" && <Grade value={attempt.grade!} />}
            {attempt.status === "submitted" && <Badge tone="amber">Așteaptă corectarea</Badge>}
            {attempt.status === "started" && <Badge tone="pen">În lucru</Badge>}
            {attempt.status === "assigned" && <Badge tone="brand">De rezolvat</Badge>}
            {href && <ChevronRight className="size-5 shrink-0 text-muted" aria-hidden="true" />}
          </>
        );
        const layout = "flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-4 sm:flex-nowrap";
        return (
          <li key={attempt.id}>
            {href ? <Link href={href} className={`${layout} rounded-xl transition-colors hover:bg-brand-soft/50`}>{content}</Link> : <div className={layout}>{content}</div>}
          </li>
        );
      })}
    </ul>
  );
}
