// Usage: npm run create-teacher -- "Full Name" email@example.com
// Creates a teacher, or gives the teacher role to an existing account.
import { existsSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import { eq } from "drizzle-orm";
import { hashPassword } from "../src/lib/password";

async function main() {
  if (existsSync(".env.local")) process.loadEnvFile(".env.local");
  // Imported after the env file, because the client reads it when it loads.
  const { getDb } = await import("../src/db/client");
  const { users } = await import("../src/db/schema");

  const [name, rawEmail] = process.argv.slice(2);
  const email = rawEmail?.trim().toLowerCase();
  if (!name || !email?.includes("@")) {
    console.error('Usage: npm run create-teacher -- "Full Name" email@example.com');
    process.exit(1);
  }

  const db = await getDb();
  const [existing] = await db.select({ id: users.id }).from(users).where(eq(users.email, email));
  if (existing) {
    await db.update(users).set({ role: "teacher" }).where(eq(users.id, existing.id));
    console.log(`${email} is now a teacher.`);
    process.exit(0);
  }

  const prompt = createInterface({ input: process.stdin, output: process.stdout });
  const password = await prompt.question("Password (at least 8 characters): ");
  prompt.close();
  if (password.length < 8) {
    console.error("The password is too short.");
    process.exit(1);
  }
  await db.insert(users).values({ name, email, role: "teacher", passwordHash: await hashPassword(password) });
  console.log(`Teacher account created for ${email}.`);
  process.exit(0);
}

main();
