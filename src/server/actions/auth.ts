"use server";

import { redirect } from "next/navigation";
import { eq, sql } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db/client";
import { users } from "@/db/schema";
import { createSession, destroySession } from "@/lib/auth";
import { LEVELS } from "@/lib/constants";
import { hashPassword, verifyPassword } from "@/lib/password";

export type FormState = { error?: string };

const email = z.string().trim().toLowerCase().pipe(z.email("Scrie o adresă de email validă."));

export async function signIn(_: FormState, form: FormData): Promise<FormState> {
  const parsed = email.safeParse(form.get("email"));
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const db = await getDb();
  const [user] = await db.select().from(users).where(eq(users.email, parsed.data));
  const valid = user && (await verifyPassword(String(form.get("password") ?? ""), user.passwordHash));
  if (!valid) return { error: "Emailul sau parola nu se potrivesc. Verifică-le și încearcă din nou." };

  await createSession(user.id);
  redirect("/panou");
}

const signUpSchema = z.object({
  name: z.string().trim().min(3, "Scrie numele și prenumele.").max(80, "Numele este prea lung."),
  email,
  password: z.string().min(8, "Parola trebuie să aibă cel puțin 8 caractere.").max(200, "Parola este prea lungă."),
  // The form asks for the exam only when the account is for a student.
  goal: z.enum(LEVELS, "Alege examenul pentru care te pregătești.").optional(),
});

/** The first account is the teacher's. After that, every new account is a student. */
export async function signUp(_: FormState, form: FormData): Promise<FormState> {
  const parsed = signUpSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const { password, goal, ...data } = parsed.data;
  const passwordHash = await hashPassword(password);
  const db = await getDb();
  const result = await db.transaction(async (tx) => {
    // The lock stops two people who sign up at the same moment from both becoming the teacher.
    await tx.execute(sql`select pg_advisory_xact_lock(1)`);
    const [teacher] = await tx.select({ id: users.id }).from(users).where(eq(users.role, "teacher")).limit(1);
    if (teacher && !goal) return { error: "Alege examenul pentru care te pregătești." };
    const [user] = await tx
      .insert(users)
      .values(teacher ? { ...data, passwordHash, goal } : { ...data, passwordHash, role: "teacher" })
      .onConflictDoNothing()
      .returning({ id: users.id });
    return user ?? { error: "Există deja un cont cu acest email. Intră în cont." };
  });
  if ("error" in result) return result;

  await createSession(result.id);
  redirect("/panou");
}

export async function signOut() {
  await destroySession();
  redirect("/login");
}
