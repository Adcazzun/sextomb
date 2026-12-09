import {
  boolean,
  integer,
  jsonb,
  numeric,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

export const protocolParams = pgTable("protocol_params", {
  id: serial("id").primaryKey(),
  key: text("key").notNull().unique(),
  label: text("label").notNull(),
  value: text("value").notNull(),
  unit: text("unit").notNull(),
  category: text("category").notNull(),
});

export const genesisPools = pgTable("genesis_pools", {
  id: serial("id").primaryKey(),
  symbol: text("symbol").notNull().unique(),
  name: text("name").notNull(),
  pair: text("pair").notNull(),
  kind: text("kind").notNull(),
  allocationPct: numeric("allocation_pct").notNull(),
  lockHours: integer("lock_hours").notNull(),
  boostBps: integer("boost_bps").notNull(),
  targetLiquidityEth: numeric("target_liquidity_eth").notNull(),
  minEth: numeric("min_eth").notNull().default("0"),
  maxEth: numeric("max_eth").notNull().default("0"),
  risk: text("risk").notNull(),
  note: text("note").notNull(),
  core: boolean("core").notNull().default(false),
});

export const nftCards = pgTable("nft_cards", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  rarity: text("rarity").notNull(),
  boostBps: integer("boost_bps").notNull(),
  sustain: integer("sustain").notNull(),
  synergy: text("synergy").notNull(),
  supply: integer("supply").notNull(),
  priceEth: numeric("price_eth").notNull().default("0"),
  image: text("image").notNull(),
  description: text("description").notNull(),
});

export const pledges = pgTable("pledges", {
  id: serial("id").primaryKey(),
  wallet: text("wallet").notNull(),
  poolSymbol: text("pool_symbol").notNull(),
  amount: numeric("amount").notNull(),
  boostBps: integer("boost_bps").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const referralCodes = pgTable("referral_codes", {
  wallet: text("wallet").primaryKey(),
  code: text("code").notNull().unique(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const referralLinks = pgTable("referral_links", {
  wallet: text("wallet").primaryKey(),
  referrerWallet: text("referrer_wallet").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const simulations = pgTable("simulations", {
  id: serial("id").primaryKey(),
  label: text("label").notNull(),
  params: jsonb("params").notNull(),
  score: numeric("score").notNull(),
  verdict: text("verdict").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const proposals = pgTable("proposals", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  switches: jsonb("switches").notNull(),
  note: text("note").notNull(),
  applied: boolean("applied").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const documents = pgTable("documents", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  category: text("category").notNull(),
  summary: text("summary").notNull(),
  body: text("body").notNull(),
});

export const securityFixes = pgTable("security_fixes", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  title: text("title").notNull(),
  severity: text("severity").notNull(),
  originalRisk: text("original_risk").notNull(),
  mitigation: text("mitigation").notNull(),
  status: text("status").notNull(),
});

export const launchSteps = pgTable("launch_steps", {
  id: serial("id").primaryKey(),
  stepNo: integer("step_no").notNull().unique(),
  phase: text("phase").notNull(),
  title: text("title").notNull(),
  detail: text("detail").notNull(),
  duration: text("duration").notNull(),
});

export const safetySwitches = pgTable("safety_switches", {
  id: serial("id").primaryKey(),
  key: text("key").notNull().unique(),
  label: text("label").notNull(),
  detail: text("detail").notNull(),
  enabled: boolean("enabled").notNull().default(false),
});
