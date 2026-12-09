# Deploying the Sex Tomb research website on Vercel

## Why the old build failed

The `Failed to collect configuration for /api/health` / `DATABASE_URL is required` error came from throwing during database-module import. Vercel imports route modules during `next build`, and a local `.env` is not automatically inherited by Vercel.

The current code builds without a database. It then shows a **read-only educational website**; `/api/health` returns 503 and demo writes are disabled. This does **not** configure PostgreSQL for you and does **not** deploy blockchain contracts.

## Connecting remote PostgreSQL

1. Create a REMOTE PostgreSQL database (such as Neon or Supabase). `127.0.0.1` points to the Vercel function itself, not your computer.
2. Copy the provider's connection string, typically `postgresql://USER:PASSWORD@REMOTE_HOST/DATABASE?sslmode=require`. For serverless runtime use the provider-recommended pooled endpoint if available; use a direct endpoint for schema changes if required by that provider.
3. In **Vercel → Project → Settings → Environment Variables**, add `DATABASE_URL` as a server-only Secret for **Production**, plus **Preview** if branch previews require demo data. Prefer different database branches for these environments. Never prefix it with `NEXT_PUBLIC_`.
4. Redeploy. Changes to environment variables do not affect an existing deployment.
5. Apply schema to the REMOTE database with `npx drizzle-kit push` from your local terminal with the correct `DATABASE_URL`. Double-check the target host and back up an existing database before accepting any destructive schema change. `drizzle.config.ts` reads the environment, not a hardcoded localhost URL.
6. Visit `/api/health`: `{ "ok": true, "database": "connected" }` means the server reached PostgreSQL. `not_configured` indicates a missing/wrong-scope variable; `unavailable` indicates URL, SSL, password, network, permissions or connection-pool trouble.
7. Visit `/api/state` and the site to check demo pools and documents. A database-backed demo still has **unsigned wallet addresses, no onchain custody and no live deposits**.

## Security

- `.env` and `.env.local` are ignored by Git. Never commit the real URL or private keys. If credentials were already published, rotate them; `.gitignore` cannot erase Git history.
- Vercel cannot access the local PostgreSQL database supplied by the previous development sandbox.
- A green build does not prove the database is connected; always check `/api/health`.
- Solidity sources are unaudited prototypes. The deployment script deliberately reverts, and there is no working real-money refund contract.
