"use server";

import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb, isDemoMode } from "@/db/client";
import { users } from "@/db/schema";
import { createSession, destroySession } from "@/lib/auth";
import { DEMO_STUDENT_EMAIL, DEMO_TEACHER_EMAIL, LEVELS } from "@/lib/constants";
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
  goal: z.enum(LEVELS, "Alege examenul pentru care te pregătești."),
});

/** New accounts are always students. A teacher is created with `npm run create-teacher`. */
export async function signUp(_: FormState, form: FormData): Promise<FormState> {
  const parsed = signUpSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const { password, ...data } = parsed.data;
  const db = await getDb();
  const [user] = await db
    .insert(users)
    .values({ ...data, passwordHash: await hashPassword(password) })
    .onConflictDoNothing()
    .returning({ id: users.id });
  if (!user) return { error: "Există deja un cont cu acest email. Intră în cont." };

  await createSession(user.id);
  redirect("/panou");
}

export async function signInDemo(role: "teacher" | "student") {
  if (!isDemoMode) redirect("/login");
  const db = await getDb();
  const demoEmail = role === "teacher" ? DEMO_TEACHER_EMAIL : DEMO_STUDENT_EMAIL;
  const [user] = await db.select({ id: users.id }).from(users).where(eq(users.email, demoEmail));
  if (!user) redirect("/login");
  await createSession(user.id);
  redirect("/panou");
}

export async function signOut() {
  await destroySession();
  redirect("/login");
}
