"use client";

import { useRef } from "react";
import { useFormStatus } from "react-dom";
import { LoaderCircle } from "lucide-react";

/** Submit button that shows a spinner while its form is being sent. */
export function SubmitButton({
  children,
  className = "btn-primary",
  pending: pendingProp = false,
  ...props
}: React.ComponentProps<"button"> & { pending?: boolean }) {
  const status = useFormStatus();
  const pending = pendingProp || status.pending;
  return (
    <button {...props} type="submit" disabled={pending || props.disabled} className={`btn ${className}`}>
      {pending && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}

/** Opens a confirmation dialog before running an action that can't be undone. */
export function ConfirmButton({
  action,
  title,
  text,
  confirmLabel,
  children,
  className = "btn-secondary",
}: {
  action: () => Promise<void>;
  title: string;
  text: string;
  confirmLabel: string;
  children: React.ReactNode;
  className?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" className={`btn ${className}`} onClick={() => dialog.current?.showModal()}>
        {children}
      </button>
      <dialog ref={dialog} className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-xl p-6 text-left whitespace-normal text-ink backdrop:bg-board/60">
        <h2 className="text-xl font-medium">{title}</h2>
        <p className="mt-2 text-muted">{text}</p>
        <form action={action} className="mt-6 flex flex-wrap justify-end gap-2">
          <button type="button" className="btn btn-secondary" onClick={() => dialog.current?.close()}>Renunță</button>
          <SubmitButton className="btn-danger">{confirmLabel}</SubmitButton>
        </form>
      </dialog>
    </>
  );
}
