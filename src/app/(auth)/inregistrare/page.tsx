import type { Metadata } from "next";
import Link from "next/link";
import { SignUpForm } from "@/components/auth-form";

export const metadata: Metadata = { title: "Cont nou de elev" };

export default function SignUpPage() {
  return (
    <>
      <h1 className="text-3xl font-medium">Cont nou de elev</h1>
      <p className="mt-2 mb-6 text-muted">
        Ai deja cont?{" "}
        <Link href="/login" className="font-semibold text-brand underline underline-offset-2">Intră în cont</Link>
      </p>
      <SignUpForm />
    </>
  );
}
