"use client";

import { Note } from "@/components/hand";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="mx-auto flex max-w-lg flex-1 flex-col items-start justify-center px-6 py-20">
      <Note className="mb-3 text-brand">hopa, ceva nu a ieșit.</Note>
      <h1 className="text-3xl font-medium">Pagina nu s-a putut încărca</h1>
      <p className="mt-3 text-lg text-muted">Verifică legătura la internet, apoi încearcă din nou.</p>
      <button type="button" onClick={reset} className="btn btn-primary mt-6">Încearcă din nou</button>
    </main>
  );
}
