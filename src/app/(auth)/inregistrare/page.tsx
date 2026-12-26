import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { SignUpForm } from "@/components/auth-form";
import { hasTeacher } from "@/server/students";

export const metadata: Metadata = { title: "Cont nou" };

/** The first person to sign up is the teacher, everybody after that is a student. */
export default async function SignUpPage() {
  await connection();
  const forStudent = await hasTeacher();
  return (
    <>
      <h1 className="text-3xl font-medium">{forStudent ? "Cont nou de elev" : "Contul de profesor"}</h1>
      <p className="mt-2 mb-7 text-muted">
        {forStudent ? (
          <>
            Ai deja cont?{" "}
            <Link href="/login" className="font-semibold text-brand underline underline-offset-2">Intră în cont</Link>
          </>
        ) : (
          "Primul cont este al profesorului. După el, oricine se înscrie este elev."
        )}
      </p>
      <SignUpForm forStudent={forStudent} />
    </>
  );
}
