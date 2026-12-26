// Deletes the local database. The app recreates it, with the starter lessons and no accounts, at the next start.
import { rmSync } from "node:fs";
import { LOCAL_DB_DIR } from "../src/db/client";

if (process.env.DATABASE_URL) {
  console.error("DATABASE_URL is set. This script only deletes the local database, so it stops here.");
  process.exit(1);
}
rmSync(LOCAL_DB_DIR, { recursive: true, force: true });
console.log("Local database deleted. Run `npm run dev` to create a fresh one.");
