import { db } from "@/db";
import { sql } from "drizzle-orm";
import {
  documents,
  genesisPools,
  launchSteps,
  nftCards,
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
  NFT_CARDS,
  PARAMS,
  SAFETY_SWITCHES,
  SECURITY_FIXES,
} from "@/lib/content";
import { bestNftCombos } from "@/lib/engine";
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
CREATE TABLE IF NOT EXISTS nft_cards (
  id serial PRIMARY KEY, slug text NOT NULL UNIQUE, name text NOT NULL,
  rarity text NOT NULL, boost_bps integer NOT NULL, sustain integer NOT NULL,
  synergy text NOT NULL, supply integer NOT NULL,
  price_eth numeric NOT NULL DEFAULT 0,
  image text NOT NULL, description text NOT NULL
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
ALTER TABLE nft_cards ADD COLUMN IF NOT EXISTS price_eth numeric NOT NULL DEFAULT 0;
`;

let bootstrap: Promise<void> | null = null;

export function ensureSeed(): Promise<void> {
  if (!bootstrap) {
    bootstrap = (async () => {
      for (const stmt of DDL.split(";").map((s) => s.trim()).filter(Boolean)) {
        await db.execute(sql.raw(stmt));
      }
      // Il contenuto è seed deterministico: viene riallineato ad ogni bootstrap
      // (le tabelle utenti — pledges, simulations, proposals — restano intatte).
      await db.execute(
        sql`TRUNCATE protocol_params, genesis_pools, nft_cards, documents, security_fixes, launch_steps, safety_switches RESTART IDENTITY`,
      );
      await db.insert(protocolParams).values(PARAMS).onConflictDoNothing();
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
        .onConflictDoNothing();
      await db
        .insert(nftCards)
        .values(NFT_CARDS.map((n) => ({ ...n, priceEth: String(n.priceEth) })))
        .onConflictDoNothing();
      await db.insert(documents).values(DOCUMENTS).onConflictDoNothing();
      await db.insert(securityFixes).values(SECURITY_FIXES).onConflictDoNothing();
      await db.insert(launchSteps).values(LAUNCH_STEPS).onConflictDoNothing();
      await db.insert(safetySwitches).values(SAFETY_SWITCHES).onConflictDoNothing();
    })().catch((e) => {
      bootstrap = null;
      throw e;
    });
  }
  return bootstrap;
}

export async function getState(): Promise<AppState> {
  await ensureSeed();
  const [params, pools, nfts, pledgeRows, allPledges, sims, props, docs, fixes, steps, switches, codes, links] = await Promise.all([
    db.select().from(protocolParams).orderBy(protocolParams.id),
    db.select().from(genesisPools).orderBy(genesisPools.id),
    db.select().from(nftCards).orderBy(nftCards.id),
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
    params,
    pools: pools.map((p) => ({
      ...p,
      allocationPct: Number(p.allocationPct),
      targetLiquidityEth: Number(p.targetLiquidityEth),
      minEth: Number(p.minEth),
      maxEth: Number(p.maxEth),
    })),
    nfts: nfts.map((n) => ({ ...n, priceEth: Number(n.priceEth) })),
    pledges: pledgeRows.map((p) => ({ ...p, amount: Number(p.amount), createdAt: p.createdAt.toISOString() })),
    simulations: sims.map((s) => ({ id: s.id, label: s.label, score: Number(s.score), verdict: s.verdict, createdAt: s.createdAt.toISOString() })),
    proposals: props.map((p) => ({ ...p, switches: p.switches as string[], createdAt: p.createdAt.toISOString() })),
    documents: docs,
    fixes,
    steps,
    switches,
    bestCombos: bestNftCombos(4),
    referralCodes: codes.map(({ wallet, code }) => ({ wallet, code })),
    referralLinks: links.map(({ wallet, referrerWallet }) => ({ wallet, referrerWallet })),
    rewardShares,
    totalRaised: allPledges.reduce((sum, p) => sum + Number(p.amount), 0),
  };
}
