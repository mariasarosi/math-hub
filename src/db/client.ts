import { mkdirSync } from "node:fs";
import path from "node:path";
import type { ExtractTablesWithRelations } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import * as schema from "./schema";
import { seedDemo } from "./seed";

export type Db = PgDatabase<PgQueryResultHKT, typeof schema, ExtractTablesWithRelations<typeof schema>>;

export const LOCAL_DB_DIR = path.join(process.cwd(), ".data", "postgres");
const MIGRATIONS = path.join(process.cwd(), "drizzle");

/**
 * Demo mode: sample data plus one-click demo accounts.
 * On by default without a real database; force it with DEMO_MODE=true / false.
 */
export const isDemoMode = process.env.DEMO_MODE
  ? process.env.DEMO_MODE === "true"
  : !process.env.DATABASE_URL;

/**
 * Same schema and queries in both cases:
 * - DATABASE_URL set   -> a PostgreSQL server (Supabase, Neon, ...)
 * - DATABASE_URL unset -> PGlite, a PostgreSQL that runs inside Node, saved in .data/
 */
async function connect(): Promise<Db> {
  let db: Db;

  if (process.env.DATABASE_URL) {
    const { default: postgres } = await import("postgres");
    const { drizzle } = await import("drizzle-orm/postgres-js");
    const { migrate } = await import("drizzle-orm/postgres-js/migrator");
    // prepare: false is required by connection poolers such as Supabase's.
    const pg = drizzle(postgres(process.env.DATABASE_URL, { prepare: false }), { schema });
    await migrate(pg, { migrationsFolder: MIGRATIONS });
    db = pg as unknown as Db;
  } else {
    const { PGlite } = await import("@electric-sql/pglite");
    const { drizzle } = await import("drizzle-orm/pglite");
    const { migrate } = await import("drizzle-orm/pglite/migrator");
    // Vercel's disk is read-only, so an online demo keeps its data in memory.
    if (!process.env.VERCEL) mkdirSync(LOCAL_DB_DIR, { recursive: true });
    const lite = drizzle(new PGlite(process.env.VERCEL ? undefined : LOCAL_DB_DIR), { schema });
    await migrate(lite, { migrationsFolder: MIGRATIONS });
    db = lite as unknown as Db;
  }

  if (isDemoMode) {
    const [existing] = await db.select({ id: schema.users.id }).from(schema.users).limit(1);
    if (!existing) await seedDemo(db);
  }
  return db;
}

// Kept on globalThis so that hot reload in development reuses the connection.
const store = globalThis as unknown as { mathHubDb?: Promise<Db> };

export function getDb(): Promise<Db> {
  store.mathHubDb ??= connect().catch((error) => {
    store.mathHubDb = undefined;
    throw error;
  });
  return store.mathHubDb;
}
