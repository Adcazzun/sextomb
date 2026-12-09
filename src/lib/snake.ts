import { PEG_RATIO_ETH } from "@/lib/engine";

/**
 * Educational stress-test inspired by Snake's revenue-aware emissions.
 * NOT a Snake formula and NOT active Sex Tomb policy. Models only the maximum
 * NEW SEX mint whose target ETH value could be covered by net realized ETH income.
 * It does not establish backing of all existing supply or guarantee redemption.
 */
export function illustrativeRevenueCap({
  supplySex,
  netRevenueEth,
  twapRatio,
  maxExpansionPct = 1.5,
}: {
  supplySex: number;
  netRevenueEth: number;
  twapRatio: number;
  maxExpansionPct?: number;
}) {
  if (
    ![supplySex, netRevenueEth, twapRatio, maxExpansionPct].every(Number.isFinite) ||
    supplySex < 0 || netRevenueEth < 0 || twapRatio < 0 || maxExpansionPct < 0 || maxExpansionPct > 10
  ) {
    throw new Error("Invalid illustrative inputs");
  }
  const currentCapSex = supplySex * maxExpansionPct / 100;
  const revenueCoverableSex = netRevenueEth / PEG_RATIO_ETH;
  const eligibleAbovePeg = twapRatio >= 1.03;
  const hypotheticalMintSex = eligibleAbovePeg ? Math.min(currentCapSex, revenueCoverableSex) : 0;
  return {
    currentCapSex,
    revenueCoverableSex,
    hypotheticalMintSex,
    requiredEthForFullCap: currentCapSex * PEG_RATIO_ETH,
    constrainedByRevenue: eligibleAbovePeg && revenueCoverableSex < currentCapSex,
    eligibleAbovePeg,
  };
}
