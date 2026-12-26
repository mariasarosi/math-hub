import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Hourglass } from "lucide-react";
import { SubmitButton } from "@/components/buttons";
import { Note } from "@/components/hand";
import { ReviewedAnswer } from "@/components/reviewed-answer";
import { TestRunner } from "@/components/test-runner";
import { EmptyState, Grade, PageHeader } from "@/components/ui";
import { requireStudent } from "@/lib/auth";
import { count, formatNumber } from "@/lib/format";
import { deadline } from "@/lib/grading";
import { readId } from "@/lib/params";
import { startAttempt } from "@/server/actions/tests";
import { getAttempt, getOpenQuestions, getReviewedAnswers } from "@/server/tests";

export const metadata: Metadata = { title: "Test" };

const timeLeft = (startedAt: Date, minutes: number) => deadline(startedAt, minutes).getTime() - Date.now();

/** One page for the whole life of a test: start, solve, wait, see the grade. */
export default async function TakeTestPage({ params }: { params: Promise<{ id: string }> }) {
  const student = await requireStudent();
  const attempt = await getAttempt(await readId(params));
  if (!attempt || attempt.studentId !== student.id) notFound();
  const back = { href: "/panou/teste", label: "Teste" };

  if (attempt.status === "assigned") {
    return (
      <>
        <PageHeader title={attempt.title} description={attempt.description} back={back} />
        <section className="card max-w-xl p-6 sm:p-8">
          <p className="text-2xl font-bold">{count(attempt.questionCount, "întrebare", "întrebări")} în {count(attempt.durationMinutes, "minut", "minute")}</p>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-muted">
            <li>Cronometrul nu se oprește dacă închizi pagina.</li>
            <li>Răspunsurile se salvează singure.</li>
            <li>Când expiră timpul, testul se predă automat.</li>
          </ul>
          <form action={startAttempt.bind(null, attempt.id)} className="mt-6 flex items-center gap-3"><SubmitButton>Începe testul</SubmitButton><Note>succes!</Note></form>
        </section>
      </>
    );
  }

  if (attempt.status === "started") {
    return (
      <>
        <PageHeader title={attempt.title} />
        <TestRunner attemptId={attempt.id} questions={await getOpenQuestions(attempt.id)} remainingMs={timeLeft(attempt.startedAt!, attempt.durationMinutes)} />
      </>
    );
  }

  if (attempt.status === "submitted") {
    return (
      <>
        <PageHeader title={attempt.title} back={back} />
        <EmptyState icon={Hourglass} title="Testul a fost predat" text="Profesorul îl corectează. Nota, observațiile și rezolvările apar aici." note="gata, acum respiră!" />
      </>
    );
  }

  const items = await getReviewedAnswers(attempt.id);
  return (
    <>
      <PageHeader title={attempt.title} description={`${formatNumber(attempt.points)} din ${formatNumber(attempt.total)} puncte, plus un punct din oficiu.`} back={back}>
        <Grade value={attempt.grade!} large />
      </PageHeader>
      {attempt.feedback && <p className="mb-6 rounded-xl bg-pen-soft px-6 py-5 font-hand text-2xl leading-snug text-pen">{attempt.feedback}</p>}
      <ol className="space-y-6">
        {items.map((item, index) => (
          <ReviewedAnswer key={item.question.id} item={item} number={index + 1}>
            <p className="font-hand text-[1.3rem] leading-tight text-pen">{formatNumber(item.answer.points ?? 0)} din {formatNumber(item.question.points)} puncte</p>
            {item.answer.comment && <p className="mt-1.5 font-hand text-[1.3rem] leading-snug text-pen">{item.answer.comment}</p>}
          </ReviewedAnswer>
        ))}
      </ol>
    </>
  );
}
