import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { SignInForm } from "@/components/auth-form";
import { hasTeacher } from "@/server/students";

export const metadata: Metadata = { title: "Intră în cont" };

export default async function LoginPage() {
  await connection();
  if (!(await hasTeacher())) redirect("/inregistrare"); // a new app starts with the teacher's account
  return (
    <>
      <h1 className="text-3xl font-medium">Intră în cont</h1>
      <p className="mt-2 mb-7 text-muted">
        Ești elev nou?{" "}
        <Link href="/inregistrare" className="font-semibold text-brand underline underline-offset-2">Creează un cont</Link>
      </p>
      <SignInForm />
    </>
  );
}
