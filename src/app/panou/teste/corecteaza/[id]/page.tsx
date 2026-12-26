import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { GradeForm } from "@/components/grade-form";
import { ReviewedAnswer } from "@/components/reviewed-answer";
import { Field, Grade, PageHeader } from "@/components/ui";
import { requireTeacher } from "@/lib/auth";
import { formatDate, formatNumber } from "@/lib/format";
import { readId } from "@/lib/params";
import { getAttempt, getReviewedAnswers } from "@/server/tests";

export const metadata: Metadata = { title: "Corectare" };

export default async function GradingPage({ params }: { params: Promise<{ id: string }> }) {
  await requireTeacher();
  const attempt = await getAttempt(await readId(params));
  if (!attempt) notFound();
  if (!attempt.submittedAt) redirect(`/panou/teste/${attempt.testId}`);
  const items = await getReviewedAnswers(attempt.id);

  return (
    <>
      <PageHeader title={attempt.studentName} description={`Predat pe ${formatDate(attempt.submittedAt)}. Nota se calculează din puncte, cu un punct din oficiu.`} back={{ href: `/panou/teste/${attempt.testId}`, label: attempt.title }}>
        {attempt.grade !== null && <Grade value={attempt.grade} large />}
      </PageHeader>
      <GradeForm attemptId={attempt.id} feedback={attempt.feedback}>
        <ol className="space-y-6">
          {items.map((item, index) => (
            <ReviewedAnswer key={item.question.id} item={item} number={index + 1}>
              <div className="grid gap-4 sm:grid-cols-[9rem_1fr]">
                <Field label={`Puncte din ${formatNumber(item.question.points)}`}>
                  <input name={`points-${item.question.id}`} inputMode="decimal" required defaultValue={item.answer.points === null ? "" : formatNumber(item.answer.points)} className="input py-1.5 font-hand text-2xl text-pen" />
                </Field>
                <Field label="Observație">
                  <input name={`comment-${item.question.id}`} maxLength={2000} defaultValue={item.answer.comment} className="input py-1.5 font-hand text-2xl text-pen" />
                </Field>
              </div>
            </ReviewedAnswer>
          ))}
        </ol>
      </GradeForm>
    </>
  );
}
