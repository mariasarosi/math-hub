"use client";

import { startTransition, useActionState } from "react";
import type { FormState } from "@/server/actions/auth";

/**
 * Runs a Server Action from a form and keeps what the user typed when it returns an error.
 * (React empties a form that uses `action={...}` directly, even after an error.)
 */
export function useFormAction(action: (state: FormState, form: FormData) => Promise<FormState>) {
  const [state, dispatch, pending] = useActionState(action, {});
  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    startTransition(() => dispatch(form));
  }
  return { error: state.error, pending, onSubmit };
}
