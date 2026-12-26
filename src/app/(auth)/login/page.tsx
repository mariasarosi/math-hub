import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { SignInForm } from "@/components/auth-form";
import { DemoButtons } from "@/components/demo-buttons";
import { isDemoMode } from "@/db/client";

export const metadata: Metadata = { title: "Intră în cont" };

export default async function LoginPage() {
  await connection(); // demo mode is read from the environment at request time
  return (
    <>
      <h1 className="text-3xl font-medium">Intră în cont</h1>
      <p className="mt-2 mb-6 text-muted">
        Ești elev nou?{" "}
        <Link href="/inregistrare" className="font-semibold text-brand underline underline-offset-2">Creează un cont</Link>
      </p>
      <SignInForm />
      {isDemoMode && (
        <section className="mt-8 border-t border-line pt-6">
          <h2 className="font-semibold">Vrei doar să te uiți?</h2>
          <p className="mt-1 mb-4 text-muted">Conturile demo au lecții, teste și elevi fictivi.</p>
          <DemoButtons />
        </section>
      )}
    </>
  );
}
