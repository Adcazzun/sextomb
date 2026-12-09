import { REFERRAL_POLICY } from "@/lib/content";

export type FarmPosition = { wallet: string; poolSymbol: string; amount: number; qualifiedReferrals: number };

/** Reward budget is fixed PER POOL. Bonuses alter relative weights, not emissions. */
export function referralShares(positions: FarmPosition[], poolBudget: number) {
  if (!Number.isFinite(poolBudget) || poolBudget < 0) throw new Error("Invalid budget");
  const weights = positions.map((p) => {
    const bonusBps = Math.min(REFERRAL_POLICY.maxBonusBps, Math.max(0, p.qualifiedReferrals) * REFERRAL_POLICY.bonusBpsPerQualified);
    return p.amount * (1 + bonusBps / 10000);
  });
  const denominator = weights.reduce((sum, n) => sum + n, 0);
  return positions.map((p, i) => ({
    ...p,
    bonusPct: Math.min(REFERRAL_POLICY.maxBonusBps, Math.max(0, p.qualifiedReferrals) * REFERRAL_POLICY.bonusBpsPerQualified) / 100,
    weight: weights[i],
    sharePct: denominator ? (weights[i] / denominator) * 100 : 0,
    reward: denominator ? poolBudget * weights[i] / denominator : 0,
  }));
}
