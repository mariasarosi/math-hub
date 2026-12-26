import { mkdirSync } from "node:fs";
import path from "node:path";
import { sql, type ExtractTablesWithRelations } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import * as schema from "./schema";
import { seedContent } from "./seed";

export type Db = PgDatabase<PgQueryResultHKT, typeof schema, ExtractTablesWithRelations<typeof schema>>;

export const LOCAL_DB_DIR = path.join(process.cwd(), ".data", "postgres");
/** Any number works, as long as nothing else in the app locks with the same one. */
const STARTUP_LOCK = 20261226;
const MIGRATIONS = path.join(process.cwd(), "drizzle");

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
    // Neon adds this option to its address, but this driver would send it on and be refused.
    const url = new URL(process.env.DATABASE_URL);
    url.searchParams.delete("channel_binding");
    // prepare: false is required by connection poolers such as Supabase's.
    // Few connections, because online several copies of the app can run at the same time.
    const pg = drizzle(postgres(url.href, { prepare: false, max: 5, idle_timeout: 20, onnotice: () => {} }), { schema });
    db = pg as unknown as Db;
    // Copies that start together wait here for each other, so only one creates the tables and the lessons.
    await pg.transaction(async (tx) => {
      await tx.execute(sql`select pg_advisory_xact_lock(${STARTUP_LOCK})`);
      await migrate(pg, { migrationsFolder: MIGRATIONS });
      await seedNewDatabase(db);
    });
  } else {
    const { PGlite } = await import("@electric-sql/pglite");
    const { drizzle } = await import("drizzle-orm/pglite");
    const { migrate } = await import("drizzle-orm/pglite/migrator");
    // Vercel's disk is read-only, so without DATABASE_URL the data stays in memory there.
    if (!process.env.VERCEL) mkdirSync(LOCAL_DB_DIR, { recursive: true });
    const lite = drizzle(new PGlite(process.env.VERCEL ? undefined : LOCAL_DB_DIR), { schema });
    await migrate(lite, { migrationsFolder: MIGRATIONS });
    db = lite as unknown as Db;
    await seedNewDatabase(db);
  }
  return db;
}

/** A brand new database starts with lessons and tests, but with no people. */
async function seedNewDatabase(db: Db) {
  const [user] = await db.select({ id: schema.users.id }).from(schema.users).limit(1);
  const [chapter] = await db.select({ id: schema.chapters.id }).from(schema.chapters).limit(1);
  if (!user && !chapter) await seedContent(db);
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
