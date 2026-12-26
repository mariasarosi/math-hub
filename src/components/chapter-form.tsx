"use client";

import Link from "next/link";
import { LEVELS } from "@/lib/constants";
import { saveChapter } from "@/server/actions/resources";
import { SubmitButton } from "./buttons";
import { Field, FormError } from "./ui";
import { useFormAction } from "./use-form-action";

export function ChapterForm({ chapter }: { chapter?: { id: string; title: string; description: string; level: string } }) {
  const { error, pending, onSubmit } = useFormAction(saveChapter.bind(null, chapter?.id ?? null));
  return (
    <form onSubmit={onSubmit} className="card max-w-xl space-y-5 p-6">
      <Field label="Titlu"><input name="title" defaultValue={chapter?.title} required className="input" /></Field>
      <Field label="Descriere" hint="O propoziție despre ce conține capitolul.">
        <input name="description" defaultValue={chapter?.description} maxLength={300} className="input" />
      </Field>
      <Field label="Examen">
        <select name="level" defaultValue={chapter?.level} className="input">
          {LEVELS.map((level) => <option key={level}>{level}</option>)}
        </select>
      </Field>
      <FormError message={error} />
      <div className="flex gap-2">
        <SubmitButton pending={pending}>Salvează capitolul</SubmitButton>
        <Link href="/panou/resurse" className="btn btn-quiet">Renunță</Link>
      </div>
    </form>
  );
}
