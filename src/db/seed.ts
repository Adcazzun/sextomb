import { db } from "@/db";
import { eq, sql } from "drizzle-orm";
import {
  documents,
  genesisPools,
  launchSteps,
  proposals,
  safetySwitches,
  securityFixes,
  simulations,
  protocolParams,
  pledges,
  referralCodes,
  referralLinks,
} from "@/db/schema";
import { referralShares } from "@/lib/referrals";
import {
  DOCUMENTS,
  GENESIS_POOLS,
  LAUNCH_STEPS,
  PARAMS,
  SAFETY_SWITCHES,
  SECURITY_FIXES,
} from "@/lib/content";
import type { AppState } from "@/lib/types";

const DDL = `
CREATE TABLE IF NOT EXISTS protocol_params (
  id serial PRIMARY KEY, key text NOT NULL UNIQUE, label text NOT NULL,
  value text NOT NULL, unit text NOT NULL, category text NOT NULL
);
CREATE TABLE IF NOT EXISTS genesis_pools (
  id serial PRIMARY KEY, symbol text NOT NULL UNIQUE, name text NOT NULL,
  pair text NOT NULL, kind text NOT NULL, allocation_pct numeric NOT NULL,
  lock_hours integer NOT NULL, boost_bps integer NOT NULL,
  target_liquidity_eth numeric NOT NULL,
  min_eth numeric NOT NULL DEFAULT 0, max_eth numeric NOT NULL DEFAULT 0,
  risk text NOT NULL, note text NOT NULL,
  core boolean NOT NULL DEFAULT false
);
CREATE TABLE IF NOT EXISTS pledges (
  id serial PRIMARY KEY, wallet text NOT NULL, pool_symbol text NOT NULL,
  amount numeric NOT NULL, boost_bps integer NOT NULL DEFAULT 0,
  created_at timestamp NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS referral_codes (
  wallet text PRIMARY KEY, code text NOT NULL UNIQUE,
  created_at timestamp NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS referral_links (
  wallet text PRIMARY KEY, referrer_wallet text NOT NULL,
  created_at timestamp NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS simulations (
  id serial PRIMARY KEY, label text NOT NULL, params jsonb NOT NULL,
  score numeric NOT NULL, verdict text NOT NULL, created_at timestamp NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS proposals (
  id serial PRIMARY KEY, title text NOT NULL, switches jsonb NOT NULL,
  note text NOT NULL, applied boolean NOT NULL DEFAULT false,
  created_at timestamp NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS documents (
  id serial PRIMARY KEY, slug text NOT NULL UNIQUE, title text NOT NULL,
  category text NOT NULL, summary text NOT NULL, body text NOT NULL
);
CREATE TABLE IF NOT EXISTS security_fixes (
  id serial PRIMARY KEY, code text NOT NULL UNIQUE, title text NOT NULL,
  severity text NOT NULL, original_risk text NOT NULL, mitigation text NOT NULL, status text NOT NULL
);
CREATE TABLE IF NOT EXISTS launch_steps (
  id serial PRIMARY KEY, step_no integer NOT NULL UNIQUE, phase text NOT NULL,
  title text NOT NULL, detail text NOT NULL, duration text NOT NULL
);
CREATE TABLE IF NOT EXISTS safety_switches (
  id serial PRIMARY KEY, key text NOT NULL UNIQUE, label text NOT NULL,
  detail text NOT NULL, enabled boolean NOT NULL DEFAULT false
);
ALTER TABLE genesis_pools ADD COLUMN IF NOT EXISTS min_eth numeric NOT NULL DEFAULT 0;
ALTER TABLE genesis_pools ADD COLUMN IF NOT EXISTS max_eth numeric NOT NULL DEFAULT 0;
`;

let bootstrap: Promise<void> | null = null;

export function ensureSeed(): Promise<void> {
  if (!process.env.DATABASE_URL) {
    return Promise.reject(new Error("DATABASE_URL is not configured. Connect a remote PostgreSQL database in Vercel."));
  }
  if (!bootstrap) {
    bootstrap = (async () => {
      for (const stmt of DDL.split(";").map((s) => s.trim()).filter(Boolean)) {
        await db.execute(sql.raw(stmt));
      }
      // Batch upserts preserve user data and avoid destructive resets on each
      // Vercel cold start. Production migrations should be run explicitly.
      await db.insert(protocolParams).values(PARAMS).onConflictDoUpdate({
        target: protocolParams.key,
        set: {
          label: sql`excluded.label`, value: sql`excluded.value`,
          unit: sql`excluded.unit`, category: sql`excluded.category`,
        },
      });
      await db
        .insert(genesisPools)
        .values(
          GENESIS_POOLS.map((p) => ({
            ...p,
            allocationPct: String(p.allocationPct),
            targetLiquidityEth: String(p.targetLiquidityEth),
            minEth: String(p.minEth),
            maxEth: String(p.maxEth),
          })),
        )
        .onConflictDoUpdate({
          target: genesisPools.symbol,
          set: {
            name: sql`excluded.name`, pair: sql`excluded.pair`, kind: sql`excluded.kind`,
            allocationPct: sql`excluded.allocation_pct`, lockHours: sql`excluded.lock_hours`,
            boostBps: sql`excluded.boost_bps`, targetLiquidityEth: sql`excluded.target_liquidity_eth`,
            minEth: sql`excluded.min_eth`, maxEth: sql`excluded.max_eth`,
            risk: sql`excluded.risk`, note: sql`excluded.note`, core: sql`excluded.core`,
          },
        });
      await db.insert(documents).values(DOCUMENTS).onConflictDoUpdate({
        target: documents.slug,
        set: { title: sql`excluded.title`, category: sql`excluded.category`, summary: sql`excluded.summary`, body: sql`excluded.body` },
      });
      await db.insert(securityFixes).values(SECURITY_FIXES).onConflictDoUpdate({
        target: securityFixes.code,
        set: {
          title: sql`excluded.title`, severity: sql`excluded.severity`, originalRisk: sql`excluded.original_risk`,
          mitigation: sql`excluded.mitigation`, status: sql`excluded.status`,
        },
      });
      await db.insert(launchSteps).values(LAUNCH_STEPS).onConflictDoUpdate({
        target: launchSteps.stepNo,
        set: { phase: sql`excluded.phase`, title: sql`excluded.title`, detail: sql`excluded.detail`, duration: sql`excluded.duration` },
      });
      await db.insert(safetySwitches).values(SAFETY_SWITCHES).onConflictDoUpdate({
        target: safetySwitches.key,
        set: { label: sql`excluded.label`, detail: sql`excluded.detail` },
      });
      // Remove only obsolete seed records from previous versions. Never reset user data.
      await db.delete(documents).where(eq(documents.slug, "nft"));
      await db.delete(protocolParams).where(sql`${protocolParams.key} LIKE 'nft_%'`);
      await db.delete(launchSteps).where(eq(launchSteps.stepNo, 10));
    })().catch((e) => {
      bootstrap = null;
      throw e;
    });
  }
  return bootstrap;
}

export function getOfflineState(): AppState {
  const withId = <T extends object>(items: T[]) => items.map((item, index) => ({ ...item, id: index + 1 }));
  return {
    databaseReady: false,
    params: withId(PARAMS),
    pools: withId(GENESIS_POOLS),
    pledges: [], simulations: [], proposals: [],
    documents: withId(DOCUMENTS),
    fixes: withId(SECURITY_FIXES),
    steps: withId(LAUNCH_STEPS),
    switches: withId(SAFETY_SWITCHES),
    referralCodes: [], referralLinks: [], rewardShares: [], totalRaised: 0,
  };
}

export async function getState(): Promise<AppState> {
  if (!process.env.DATABASE_URL) return getOfflineState();
  await ensureSeed();
  const [params, pools, pledgeRows, allPledges, sims, props, docs, fixes, steps, switches, codes, links] = await Promise.all([
    db.select().from(protocolParams).orderBy(protocolParams.id),
    db.select().from(genesisPools).orderBy(genesisPools.id),
    db.select().from(pledges).orderBy(sql`${pledges.id} desc`).limit(40),
    db.select().from(pledges),
    db.select().from(simulations).orderBy(sql`${simulations.id} desc`).limit(12),
    db.select().from(proposals).orderBy(sql`${proposals.id} desc`).limit(12),
    db.select().from(documents).orderBy(documents.id),
    db.select().from(securityFixes).orderBy(securityFixes.id),
    db.select().from(launchSteps).orderBy(launchSteps.stepNo),
    db.select().from(safetySwitches).orderBy(safetySwitches.id),
    db.select().from(referralCodes),
    db.select().from(referralLinks),
  ]);
  const qualified = new Map<string, number>();
  const pledgedWallets = new Set(allPledges.map((p) => p.wallet.toLowerCase()));
  for (const link of links) {
    if (pledgedWallets.has(link.wallet.toLowerCase())) {
      qualified.set(link.referrerWallet.toLowerCase(), (qualified.get(link.referrerWallet.toLowerCase()) ?? 0) + 1);
    }
  }
  const byPosition = new Map<string, { wallet: string; poolSymbol: string; amount: number; qualifiedReferrals: number }>();
  for (const p of allPledges) {
    const key = `${p.wallet.toLowerCase()}:${p.poolSymbol}`;
    const existing = byPosition.get(key);
    if (existing) existing.amount += Number(p.amount);
    else byPosition.set(key, { wallet: p.wallet.toLowerCase(), poolSymbol: p.poolSymbol, amount: Number(p.amount), qualifiedReferrals: qualified.get(p.wallet.toLowerCase()) ?? 0 });
  }
  const rewardShares = pools.flatMap((pool) =>
    referralShares([...byPosition.values()].filter((p) => p.poolSymbol === pool.symbol), Number(pool.allocationPct)),
  );
  return {
    databaseReady: true,
    params,
    pools: pools.map((p) => ({
      ...p,
      allocationPct: Number(p.allocationPct),
      targetLiquidityEth: Number(p.targetLiquidityEth),
      minEth: Number(p.minEth),
      maxEth: Number(p.maxEth),
    })),
    pledges: pledgeRows.map((p) => ({ ...p, amount: Number(p.amount), createdAt: p.createdAt.toISOString() })),
    simulations: sims.map((s) => ({ id: s.id, label: s.label, score: Number(s.score), verdict: s.verdict, createdAt: s.createdAt.toISOString() })),
    proposals: props.map((p) => ({ ...p, switches: p.switches as string[], createdAt: p.createdAt.toISOString() })),
    documents: docs,
    fixes,
    steps,
    switches,
    referralCodes: codes.map(({ wallet, code }) => ({ wallet, code })),
    referralLinks: links.map(({ wallet, referrerWallet }) => ({ wallet, referrerWallet })),
    rewardShares,
    totalRaised: allPledges.reduce((sum, p) => sum + Number(p.amount), 0),
  };
}
