"use client";

import { LEVELS } from "@/lib/constants";
import { signIn, signUp } from "@/server/actions/auth";
import { SubmitButton } from "./buttons";
import { Field, FormError } from "./ui";
import { useFormAction } from "./use-form-action";

export function SignInForm() {
  const { error, pending, onSubmit } = useFormAction(signIn);
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Field label="Email"><input name="email" type="email" autoComplete="email" required className="input" /></Field>
      <Field label="Parolă"><input name="password" type="password" autoComplete="current-password" required className="input" /></Field>
      <FormError message={error} />
      <SubmitButton pending={pending} className="btn-primary w-full">Intră în cont</SubmitButton>
    </form>
  );
}

export function SignUpForm({ forStudent }: { forStudent: boolean }) {
  const { error, pending, onSubmit } = useFormAction(signUp);
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Field label="Nume și prenume"><input name="name" autoComplete="name" required className="input" /></Field>
      <Field label="Email"><input name="email" type="email" autoComplete="email" required className="input" /></Field>
      <Field label="Parolă" hint="Cel puțin 8 caractere.">
        <input name="password" type="password" autoComplete="new-password" required minLength={8} className="input" />
      </Field>
      {forStudent && (
        <Field label="Mă pregătesc pentru">
          <select name="goal" className="input">
            {LEVELS.map((level) => <option key={level}>{level}</option>)}
          </select>
        </Field>
      )}
      <FormError message={error} />
      <SubmitButton pending={pending} className="btn-primary w-full">Creează contul</SubmitButton>
    </form>
  );
}
