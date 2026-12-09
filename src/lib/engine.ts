import { SAFETY_SWITCHES } from "@/lib/content";

export type SimParams = {
  epochHours: number;
  expansionCapPct: number;
  withdrawLockHours: number;
  penaltyStartPct: number;
  penaltyDecayHours: number;
  exitTaxStartPct: number;
  exitTaxDays: number;
  enabledSwitches: string[];
};

export type ScoreBreakdown = {
  emission: number;
  lock: number;
  penalty: number;
  exitTax: number;
  safety: number;
  responsiveness: number;
  total: number;
  effectiveEmissionPct: number;
  dailyEmissionCeilingPct: number;
  verdict: string;
  warnings: string[];
};

export const PEG_RATIO_ETH = 0.001;
export const EPOCH_HOURS = 8;
export const SHARE_LOCK_EPOCHS = 6;
export const REWARD_LOCK_EPOCHS = 3;
export const SHARE_LOCK_HOURS = EPOCH_HOURS * SHARE_LOCK_EPOCHS;
export const REWARD_LOCK_HOURS = EPOCH_HOURS * REWARD_LOCK_EPOCHS;

/** Fee stays in the collected asset and is routed entirely to the Treasury. */
export function routeFeeToTreasury(amount: number) {
  if (!Number.isFinite(amount) || amount < 0) throw new Error("Invalid amount");
  return { treasuryAmount: amount, automaticSwap: false };
}

/** Illustrative model only; no funds or tokens are handled by this function. */
export function explainMasonryPenalty(amount: number, hoursSinceStake: number, startPct = 6, decayHours = 48) {
  if (!Number.isFinite(amount) || amount < 0 || !Number.isFinite(hoursSinceStake) || hoursSinceStake < 0 || decayHours <= 0) {
    throw new Error("Invalid simulation inputs");
  }
  const locked = hoursSinceStake < SHARE_LOCK_HOURS;
  const elapsedAfterUnlock = Math.max(0, hoursSinceStake - SHARE_LOCK_HOURS);
  const pct = locked ? 0 : Math.max(0, startPct * (1 - elapsedAfterUnlock / decayHours));
  const fee = locked ? 0 : amount * pct / 100;
  return { locked, pct, fee, received: locked ? 0 : amount - fee };
}

export const DEFAULT_SWITCHES = [
  "wallet_cap", "bond_debt_ceiling", "external_reward_cap", "immutable_oracle",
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
};

const clamp = (n: number, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, n));

/** Heuristic for exploring assumptions, NOT an economic forecast or a peg guarantee. */
export function scoreParams(p: SimParams): ScoreBreakdown {
  const emission = clamp(100 - Math.abs(p.expansionCapPct - 1.5) * 30 - Math.max(0, p.expansionCapPct - 2.5) * 18);
  const lock = clamp(100 - Math.abs(p.withdrawLockHours - SHARE_LOCK_HOURS) * 4.5);
  const penalty = clamp(
    100 - Math.abs(p.penaltyStartPct - 6) * 8 - Math.abs(p.penaltyDecayHours - 48) * 1.5 - Math.max(0, p.penaltyStartPct - 10) * 4,
  );
  const safety = clamp(40 + 60 * (p.enabledSwitches.length / SAFETY_SWITCHES.length));
  const responsiveness = clamp(100 - Math.abs(p.epochHours - EPOCH_HOURS) * 9);
  const exitTax = clamp(
    100 - Math.abs(p.exitTaxStartPct - 10) * 6 - Math.abs(p.exitTaxDays - 7) * 5 - Math.max(0, p.exitTaxStartPct - 18) * 5,
  );

  let total = emission * 0.25 + lock * 0.16 + penalty * 0.14 + exitTax * 0.11 + safety * 0.2 + responsiveness * 0.14;
  if (p.expansionCapPct > 2.5 && p.enabledSwitches.length < 5) total -= 8;
  if (p.withdrawLockHours < SHARE_LOCK_HOURS) total -= 10;
  if (p.exitTaxDays < 3) total -= 5;
  total = clamp(total);

  const effectiveEmissionPct = p.expansionCapPct;
  const dailyEmissionCeilingPct = effectiveEmissionPct * (24 / p.epochHours);
  const warnings: string[] = [];
  if (dailyEmissionCeilingPct > 6) warnings.push("Maximum daily issuance exceeds 6% of supply: aggressive inflation.");
  if (p.withdrawLockHours !== SHARE_LOCK_HOURS) warnings.push("The specified share lock is six epochs = 48 hours.");
  if (p.penaltyStartPct > 0) warnings.push("The withdrawal fee is not deployed; on top of a 48-hour lock it raises the cost of exiting.");
  if (p.enabledSwitches.length < 5) warnings.push("Fewer than five research assumptions selected; parked controls are not active.");
  if (p.penaltyStartPct > 10) warnings.push("Initial withdrawal fee above 10% may feel punitive.");

  const verdict = total >= 85
    ? "Near the illustrative baseline. This is not a peg guarantee."
    : total >= 70
      ? "Assumptions require independent testing and audit."
      : total >= 55
        ? "Fragile scenario with substantial economic risk."
        : "Very high-risk experimental scenario.";

  const r = (n: number) => Math.round(n * 10) / 10;
  return {
    emission: r(emission), lock: r(lock), penalty: r(penalty), exitTax: r(exitTax),
    safety: r(safety), responsiveness: r(responsiveness), total: r(total),
    effectiveEmissionPct: r(effectiveEmissionPct), dailyEmissionCeilingPct: r(dailyEmissionCeilingPct),
    verdict, warnings,
  };
}

export function optimize(): { params: SimParams; breakdown: ScoreBreakdown; rank: number }[] {
  const results: { params: SimParams; breakdown: ScoreBreakdown }[] = [];
  for (const expansionCapPct of [0.75, 1, 1.25, 1.5, 1.75, 2, 2.5, 3]) {
    for (const penaltyStartPct of [0, 3, 4, 6, 8, 10, 15]) {
      for (const penaltyDecayHours of [12, 24, 36, 48, 60, 72]) {
        const params: SimParams = {
          epochHours: EPOCH_HOURS, expansionCapPct, withdrawLockHours: SHARE_LOCK_HOURS,
          penaltyStartPct, penaltyDecayHours, exitTaxStartPct: 10, exitTaxDays: 7,
          enabledSwitches: DEFAULT_SWITCHES,
        };
        results.push({ params, breakdown: scoreParams(params) });
      }
    }
  }
  return results.sort((a, b) => b.breakdown.total - a.breakdown.total).slice(0, 5)
    .map((x, i) => ({ ...x, rank: i + 1 }));
}

export function fmt(n: number, digits = 2) {
  return n.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
}
