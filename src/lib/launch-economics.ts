export const GENESIS_DESIGN = {
  softCapEth: 10,
  hardCapEth: 100,
  epochHours: 8,
  genesisDays: 14,
  rewardSexPerEth: 100,
  maxRewardSex: 5_000,
  maxInitialMintSex: 31_500,
  sexWethLiquidityReserveSex: 17_500,
  sexUsdcLiquidityReserveSex: 9_000,
  liquidAtClosePct: 60,
  vestingDays: 30,
  targetEthPerSex: 0.001,
  shareMaxSupply: 70_000,
  shareLiquiditySeed: 1_000,
  shareFarmBudget: 69_000,
  shareFarmDays: 1_095,
  shareFarmSexWethPct: 60,
  walletCapPctOfPoolMax: 5,
  maximumExpansionPctPerEpoch: 1.5,
} as const;

/** Match the published five Genesis pool allocation weights (total 100%). */
export const GENESIS_POOL_ALLOCATION_PCT = [32, 24, 16, 18, 10] as const;

export type PoolRaise = { minEth: number; maxEth: number; raisedEth: number };

/**
 * Testnet economic baseline only, NOT an onchain mint or custody contract.
 * Pool valuations MUST be independently verified onchain. The 50/50 V2 pair
 * model below assumes spot value at target; it is not an ETH redemption promise.
 * Even a failed Genesis cannot burn SEX already sold from an initial market.
 */
export function draftGenesisEconomics(totalRaisedEth: number, pools: PoolRaise[]) {
  if (!Number.isFinite(totalRaisedEth) || totalRaisedEth < 0 || totalRaisedEth > GENESIS_DESIGN.hardCapEth || pools.length !== 5 ||
      Math.abs(pools.reduce((sum, p) => sum + p.raisedEth, 0) - totalRaisedEth) > 0.000001 ||
      pools.some((p) => !Number.isFinite(p.minEth) || !Number.isFinite(p.maxEth) || !Number.isFinite(p.raisedEth) ||
        p.minEth < 0 || p.maxEth < p.minEth || p.raisedEth < 0 || p.raisedEth > p.maxEth)) {
    throw new Error("Invalid Genesis valuation inputs");
  }
  const poolMinimumsMet = pools.every((p) => p.raisedEth >= p.minEth);
  const successful = totalRaisedEth >= GENESIS_DESIGN.softCapEth && poolMinimumsMet;
  const rewardSex = successful ? Math.min(GENESIS_DESIGN.maxRewardSex, totalRaisedEth * GENESIS_DESIGN.rewardSexPerEth) : 0;
  const epochs = GENESIS_DESIGN.genesisDays * 24 / GENESIS_DESIGN.epochHours;
  // At the target price only: a 50/50 V2 pair has half its notional value in SEX.
  const sexWethSeedSex = pools[0].raisedEth / (2 * GENESIS_DESIGN.targetEthPerSex);
  const sexUsdcSeedSex = pools[2].raisedEth / (2 * GENESIS_DESIGN.targetEthPerSex);
  if (sexWethSeedSex > GENESIS_DESIGN.sexWethLiquidityReserveSex ||
      sexUsdcSeedSex > GENESIS_DESIGN.sexUsdcLiquidityReserveSex) throw new Error("Liquidity reserve exceeded");

  const liquidSex = rewardSex * GENESIS_DESIGN.liquidAtClosePct / 100;
  const vestingSex = rewardSex - liquidSex;
  const seedSexAtTarget = sexWethSeedSex + sexUsdcSeedSex;
  const unusedEscrowSex = GENESIS_DESIGN.maxInitialMintSex - seedSexAtTarget - rewardSex;
  const illustrativeCirculatingSex = successful ? seedSexAtTarget + liquidSex : seedSexAtTarget;
  const shareFarmEpochs = GENESIS_DESIGN.shareFarmDays * 24 / GENESIS_DESIGN.epochHours;
  const shareFarmPerEpoch = GENESIS_DESIGN.shareFarmBudget / shareFarmEpochs;

  return {
    successful,
    poolMinimumsMet,
    refundRequired: !successful,
    refundFeePct: 0,
    refundAsset: "Original deposited asset or LP units, NOT guaranteed ETH market value",
    rewardSex,
    epochs,
    rewardPerEpochSex: rewardSex / epochs,
    poolRewardSex: GENESIS_POOL_ALLOCATION_PCT.map((weight) => rewardSex * weight / 100),
    liquidSex,
    vestingSex,
    targetNotionalEth: rewardSex * GENESIS_DESIGN.targetEthPerSex,
    maxInitialMintSex: GENESIS_DESIGN.maxInitialMintSex,
    sexWethSeedSex,
    sexUsdcSeedSex,
    seedSexAtTarget,
    unusedEscrowSex,
    illustrativeCirculatingSex,
    maxExpansionSexPerEpochIfAbovePeg: successful
      ? illustrativeCirculatingSex * GENESIS_DESIGN.maximumExpansionPctPerEpoch / 100
      : 0,
    shareFarmPerEpoch,
    shareFarmPerDay: GENESIS_DESIGN.shareFarmBudget / GENESIS_DESIGN.shareFarmDays,
    shareFarmSexWethPerEpoch: shareFarmPerEpoch * GENESIS_DESIGN.shareFarmSexWethPct / 100,
    shareFarmShareWethPerEpoch: shareFarmPerEpoch * (100 - GENESIS_DESIGN.shareFarmSexWethPct) / 100,
  };
}

/** Uniswap V2 fees accrue to LP OWNERS, not to the Treasury by default. */
export function estimateTreasuryLpFees(volumeEthPerDay: number, treasuryLpOwnershipPct: number, lpFeeBps = 25) {
  if (!Number.isFinite(volumeEthPerDay) || volumeEthPerDay < 0 || !Number.isFinite(treasuryLpOwnershipPct) ||
      treasuryLpOwnershipPct < 0 || treasuryLpOwnershipPct > 100 || ![25, 30].includes(lpFeeBps)) {
    throw new Error("Invalid LP fee inputs");
  }
  return {
    traderSwapFeeBps: 30,
    lpFeeBps,
    uniswapProtocolFeeBpsIfEnabled: lpFeeBps === 25 ? 5 : 0,
    hypotheticalTreasuryFeeEthPerDay: volumeEthPerDay * (lpFeeBps / 10_000) * (treasuryLpOwnershipPct / 100),
    hypotheticalUserLpFeeEthPerDay: volumeEthPerDay * (lpFeeBps / 10_000) * ((100 - treasuryLpOwnershipPct) / 100),
    caveat: "Illustrative ETH-equivalent gross fees, not cash received. Realized LP fees depend on actual SEX pool trading and LP ownership; impermanent loss and price moves can exceed fees.",
  };
}
