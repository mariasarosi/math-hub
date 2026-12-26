"use client";

import { gradeAttempt } from "@/server/actions/tests";
import { SubmitButton } from "./buttons";
import { Field, FormError } from "./ui";
import { useFormAction } from "./use-form-action";

export function GradeForm({ attemptId, feedback, children }: { attemptId: string; feedback: string; children: React.ReactNode }) {
  const { error, pending, onSubmit } = useFormAction(gradeAttempt.bind(null, attemptId));
  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {children}
      <div className="card p-5 sm:p-7">
        <Field label="Observație generală"><textarea name="feedback" rows={3} maxLength={2000} defaultValue={feedback} className="input font-hand text-2xl leading-snug text-pen" /></Field>
      </div>
      <FormError message={error} />
      <SubmitButton pending={pending}>Trimite nota elevului</SubmitButton>
    </form>
  );
}
