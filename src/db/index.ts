import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

// Next/Vercel imports route modules while collecting build-time page data.
// Do not connect to Postgres or throw at module import time. Runtime database
// operations are guarded in ensureSeed() and in /api/health.
const globalForDb = globalThis as typeof globalThis & {
  __sexTombPool?: Pool;
};

export const pool =
  globalForDb.__sexTombPool ??
  new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 5,
    connectionTimeoutMillis: 5000,
    idleTimeoutMillis: 10000,
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.__sexTombPool = pool;
}

export const db = drizzle(pool);
