import { NFT_CARDS, SAFETY_SWITCHES } from "@/lib/content";

export type SimParams = {
  epochHours: number;
  expansionCapPct: number;
  withdrawLockHours: number;
  penaltyStartPct: number;
  penaltyDecayHours: number;
  exitTaxStartPct: number;
  exitTaxDays: number;
  enabledSwitches: string[];
  nftSlugs: string[];
};

export type NftCombo = {
  slugs: string[];
  boostBps: number;
  sustainAvg: number;
  distinctSynergies: number;
  utility: number;
};

export type ScoreBreakdown = {
  emission: number;
  lock: number;
  penalty: number;
  exitTax: number;
  safety: number;
  nft: number;
  responsiveness: number;
  total: number;
  effectiveEmissionPct: number;
  dailyEmissionCeilingPct: number;
  boostBps: number;
  verdict: string;
  warnings: string[];
};

export const PEG_RATIO_ETH = 0.001;
export const EPOCH_HOURS = 8;
export const SHARE_LOCK_EPOCHS = 6;
export const REWARD_LOCK_EPOCHS = 3;
export const SHARE_LOCK_HOURS = EPOCH_HOURS * SHARE_LOCK_EPOCHS; // 48h
export const REWARD_LOCK_HOURS = EPOCH_HOURS * REWARD_LOCK_EPOCHS; // 24h

/** Fee remains in the collected asset. All of it belongs to the DAO treasury. */
export function routeFeeToTreasury(amount: number) {
  if (!Number.isFinite(amount) || amount < 0) throw new Error("Importo non valido");
  return { treasuryAmount: amount, automaticSwap: false };
}

/** Illustrative, NOT activated: amount withdrawn after unlock in PUSSYSHARE units. */
export function explainMasonryPenalty(amount: number, hoursSinceStake: number, startPct = 6, decayHours = 48) {
  if (!Number.isFinite(amount) || amount < 0 || !Number.isFinite(hoursSinceStake) || hoursSinceStake < 0 || decayHours <= 0) {
    throw new Error("Invalid illustration inputs");
  }
  const locked = hoursSinceStake < SHARE_LOCK_HOURS;
  const elapsedAfterUnlock = Math.max(0, hoursSinceStake - SHARE_LOCK_HOURS);
  const pct = locked ? 0 : Math.max(0, startPct * (1 - elapsedAfterUnlock / decayHours));
  const fee = locked ? 0 : amount * pct / 100;
  return { locked, pct, fee, received: locked ? 0 : amount - fee };
}

export const DEFAULT_SWITCHES = [
  "wallet_cap",
  "circuit_breaker",
  "bond_debt_ceiling",
  "external_reward_cap",
  "immutable_oracle",
];

export const RECOMMENDED_PARAMS: SimParams = {
  epochHours: EPOCH_HOURS,
  expansionCapPct: 1.5,
  withdrawLockHours: SHARE_LOCK_HOURS,
  penaltyStartPct: 6,
  penaltyDecayHours: 48,
  exitTaxStartPct: 10,
  exitTaxDays: 7,
  enabledSwitches: DEFAULT_SWITCHES,
  nftSlugs: [],
};

const clamp = (n: number, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, n));

export function comboStats(slugs: string[]): NftCombo {
  const cards = NFT_CARDS.filter((c) => slugs.includes(c.slug)).slice(0, 3);
  const raw = cards.reduce((s, c) => s + c.boostBps, 0);
  // diminishing returns beyond 800 bps, hard cap 1200 bps
  const boostBps = Math.min(1200, Math.round(raw > 800 ? 800 + (raw - 800) * 0.6 : raw));
  const sustainAvg = cards.length
    ? cards.reduce((s, c) => s + c.sustain, 0) / cards.length
    : 70;
  const distinctSynergies = new Set(cards.map((c) => c.synergy)).size;
  const diversity = 1 + 0.12 * Math.max(0, distinctSynergies - 1);
  const concentrationPenalty = distinctSynergies < 2 ? 0.78 : 1;
  const overCapPenalty = raw > 1200 ? 1 - Math.min(0.18, (raw - 1200) / 6000) : 1;
  const utility =
    (boostBps / 1200) * 100 * Math.pow(sustainAvg / 100, 1.35) * diversity * concentrationPenalty * overCapPenalty;
  return {
    slugs: cards.map((c) => c.slug),
    boostBps,
    sustainAvg: Math.round(sustainAvg * 10) / 10,
    distinctSynergies,
    utility: Math.round(utility * 10) / 10,
  };
}

export function bestNftCombos(limit = 4): NftCombo[] {
  const out: NftCombo[] = [];
  for (let a = 0; a < NFT_CARDS.length; a++) {
    out.push(comboStats([NFT_CARDS[a].slug]));
    for (let b = a + 1; b < NFT_CARDS.length; b++) {
      out.push(comboStats([NFT_CARDS[a].slug, NFT_CARDS[b].slug]));
      for (let c = b + 1; c < NFT_CARDS.length; c++) {
        out.push(comboStats([NFT_CARDS[a].slug, NFT_CARDS[b].slug, NFT_CARDS[c].slug]));
      }
    }
  }
  return out.sort((x, y) => y.utility - x.utility).slice(0, limit);
}

export function scoreParams(p: SimParams): ScoreBreakdown {
  const emission = clamp(100 - Math.abs(p.expansionCapPct - 1.5) * 30 - Math.max(0, p.expansionCapPct - 2.5) * 18);
  const lock = clamp(100 - Math.abs(p.withdrawLockHours - SHARE_LOCK_HOURS) * 4.5);
  const penalty = clamp(
    100 - Math.abs(p.penaltyStartPct - 6) * 8 - Math.abs(p.penaltyDecayHours - 48) * 1.5 - Math.max(0, p.penaltyStartPct - 10) * 4,
  );
  const safety = clamp(40 + 60 * (p.enabledSwitches.length / SAFETY_SWITCHES.length));
  const nft = 0; // NFT deferred: no active mint, no genesis reward boost.
  const responsiveness = clamp(100 - Math.abs(p.epochHours - 8) * 9);
  // exit tax ideale: 10% che decade in 7 giorni — scoraggia lo sniping senza bloccare i fondi
  const exitTax = clamp(
    100 -
      Math.abs(p.exitTaxStartPct - 10) * 6 -
      Math.abs(p.exitTaxDays - 7) * 5 -
      Math.max(0, p.exitTaxStartPct - 18) * 5,
  );

  let total =
    emission * 0.25 +
    lock * 0.16 +
    penalty * 0.14 +
    exitTax * 0.11 +
    safety * 0.20 +
    responsiveness * 0.14;
  if (p.expansionCapPct > 2.5 && p.enabledSwitches.length < 5) total -= 8;
  if (p.withdrawLockHours < SHARE_LOCK_HOURS) total -= 10;
  if (p.exitTaxDays < 3) total -= 5;
  total = clamp(total);

  const boostBps = 0; // no NFT boost while the collection is postponed
  const effectiveEmissionPct = p.expansionCapPct;
  const dailyEmissionCeilingPct = effectiveEmissionPct * (24 / p.epochHours);
  const warnings: string[] = [];
  if (dailyEmissionCeilingPct > 6) warnings.push("Tetto di emissione giornaliera oltre il 6%: inflazione aggressiva.");
  if (p.withdrawLockHours !== SHARE_LOCK_HOURS) warnings.push("Il lock share fissato dal design è 6 epoch = 48 ore.");
  if (p.penaltyStartPct > 0) warnings.push("La penalty Masonry è solo un'ipotesi: con 48h di lock potrebbe essere superflua. Non confonderla con l'exit tax genesis.");
  if (p.enabledSwitches.length < 5) warnings.push("Meno di 5 interruttori di sicurezza attivi.");
  // NFT intentionally excluded from live emissions.
  if (p.penaltyStartPct > 10) warnings.push("Penalty iniziale oltre il 10%: rischio di blocco percepito dei fondi.");

  const verdict =
    total >= 85
      ? "Combinazione ideale: disciplina di emissione, lock adeguato e sicurezza bilanciata."
      : total >= 70
        ? "Sostenibile, ma c'è margine di ottimizzazione sui parametri."
        : total >= 55
          ? "Configurazione fragile: rischio di spirale del peg nel medio periodo."
          : "Non sostenibile: emissioni o assenza di guard-rail troppo aggressive.";

  const r = (n: number) => Math.round(n * 10) / 10;
  return {
    emission: r(emission),
    lock: r(lock),
    penalty: r(penalty),
    exitTax: r(exitTax),
    safety: r(safety),
    nft: r(nft),
    responsiveness: r(responsiveness),
    total: r(total),
    effectiveEmissionPct: r(effectiveEmissionPct),
    dailyEmissionCeilingPct: r(dailyEmissionCeilingPct),
    boostBps,
    verdict,
    warnings,
  };
}

export function optimize(): { params: SimParams; breakdown: ScoreBreakdown; rank: number }[] {
  const results: { params: SimParams; breakdown: ScoreBreakdown }[] = [];
  for (const epochHours of [EPOCH_HOURS]) {
    for (const expansionCapPct of [0.75, 1, 1.25, 1.5, 1.75, 2, 2.5, 3]) {
      for (const withdrawLockHours of [SHARE_LOCK_HOURS]) {
        for (const penaltyStartPct of [0, 3, 4, 6, 8, 10, 15]) {
          for (const penaltyDecayHours of [12, 24, 36, 48, 60, 72]) {
            const params: SimParams = {
              epochHours,
              expansionCapPct,
              withdrawLockHours,
              penaltyStartPct,
              penaltyDecayHours,
              exitTaxStartPct: 10,
              exitTaxDays: 7,
              enabledSwitches: DEFAULT_SWITCHES,
              nftSlugs: [],
            };
            results.push({ params, breakdown: scoreParams(params) });
          }
        }
      }
    }
  }
  return results
    .sort((a, b) => b.breakdown.total - a.breakdown.total)
    .slice(0, 5)
    .map((x, i) => ({ ...x, rank: i + 1 }));
}

export function fmt(n: number, digits = 2) {
  return n.toLocaleString("it-IT", { minimumFractionDigits: digits, maximumFractionDigits: digits });
}
