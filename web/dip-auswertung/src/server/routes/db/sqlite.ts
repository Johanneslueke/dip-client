// src/server/routes/db/sqlite.ts
import Database from "better-sqlite3";
import { resolve } from "path";

const dbPath = resolve(process.cwd(), "./../../dip.clean.db");
const db = new Database(dbPath, { readonly: false });

// Connection Pool für bessere Performance
db.pragma("journal_mode = WAL");
db.pragma("cache_size = 10000");

export { db };