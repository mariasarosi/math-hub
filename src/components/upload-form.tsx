"use client";

import { useActionState } from "react";
import { FILE_TYPES } from "@/lib/constants";
import { uploadFile } from "@/server/actions/resources";
import { SubmitButton } from "./buttons";
import { Field, FormError } from "./ui";

export function UploadForm({ lessonId }: { lessonId: string }) {
  const [state, action] = useActionState(uploadFile.bind(null, lessonId), {});
  return (
    <form action={action} className="space-y-3">
      <Field label="Adaugă un fișier" hint="PDF sau imagine, cel mult 8 MB.">
        <input type="file" name="file" required accept={Object.keys(FILE_TYPES).join(",")} className="input text-[15px] file:mr-3 file:rounded-md file:border-0 file:bg-brand-soft file:px-3 file:py-1 file:font-semibold file:text-brand-dark" />
      </Field>
      <FormError message={state.error} />
      <SubmitButton className="btn-secondary">Încarcă</SubmitButton>
    </form>
  );
}
