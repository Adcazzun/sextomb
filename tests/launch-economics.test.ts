import { test } from "node:test";
import assert from "node:assert/strict";
import { GENESIS_POOLS, GENESIS_THRESHOLDS, TOKENS } from "../src/lib/content";
import { DEX_DECISION, LAUNCH_GATES, PARKED_SWITCH_KEYS } from "../src/lib/launch";
import { GENESIS_DESIGN, draftGenesisEconomics, estimateTreasuryLpFees } from "../src/lib/launch-economics";

const minPools = GENESIS_POOLS.map((p) => ({ minEth: p.minEth, maxEth: p.maxEth, raisedEth: p.minEth }));
const maxPools = GENESIS_POOLS.map((p) => ({ minEth: p.minEth, maxEth: p.maxEth, raisedEth: p.maxEth }));

test("Sprint 1 freezes three roles, Uniswap venue and five Genesis pools", () => {
  assert.deepEqual(TOKENS.map((t) => t.ticker), ["$SEX", "$PUSSYSHARE", "$DICKBOND"]);
  assert.equal(DEX_DECISION.venue, "Uniswap");
  assert.equal(DEX_DECISION.lpVersion, "Uniswap v2 · fungible ERC-20 LP");
  assert.equal(GENESIS_POOLS.length, 5);
  assert.equal(GENESIS_THRESHOLDS.walletCapBps, 500);
  assert.equal(PARKED_SWITCH_KEYS.length, 3);
  assert.equal(LAUNCH_GATES.length, 8);
});

test("10 ETH success: seed 2750 SEX, reward 1000 SEX, 42 epochs, vesting", () => {
  const r = draftGenesisEconomics(10, minPools);
  assert.equal(r.successful, true);
  assert.equal(r.refundRequired, false);
  assert.equal(r.rewardSex, 1000);
  assert.equal(r.sexWethSeedSex, 2000);
  assert.equal(r.sexUsdcSeedSex, 750);
  assert.equal(r.seedSexAtTarget, 2750);
  assert.equal(r.unusedEscrowSex, 27750);
  assert.equal(r.illustrativeCirculatingSex, 3350); // 2750 seed + 600 liquid rewards
  assert.equal(r.maxExpansionSexPerEpochIfAbovePeg, 50.25);
  assert.equal(r.targetNotionalEth, 1);
  assert.equal(r.epochs, 42);
  assert.equal(r.liquidSex, 600);
  assert.equal(r.vestingSex, 400);
  assert.equal(r.poolRewardSex.reduce((a, b) => a + b, 0), 1000);
});

test("100 ETH hard cap: maximum escrow 31500 SEX and 70000 SHARE cap", () => {
  const r = draftGenesisEconomics(100, maxPools);
  assert.equal(r.rewardSex, 5000);
  assert.equal(r.sexWethSeedSex, 17500);
  assert.equal(r.sexUsdcSeedSex, 9000);
  assert.equal(r.unusedEscrowSex, 0);
  assert.equal(r.illustrativeCirculatingSex, 29500);
  assert.equal(r.maxExpansionSexPerEpochIfAbovePeg, 442.5);
  assert.equal(r.liquidSex, 3000);
  assert.equal(r.vestingSex, 2000);
  assert.equal(GENESIS_DESIGN.maxInitialMintSex, 31500);
  assert.equal(GENESIS_DESIGN.shareMaxSupply, 70000);
  assert.equal(GENESIS_DESIGN.shareLiquiditySeed + GENESIS_DESIGN.shareFarmBudget, 70000);
  assert.ok(Math.abs(r.shareFarmPerDay - 63.013698630136986) < 1e-9);
  assert.ok(Math.abs(r.shareFarmPerEpoch - 21.00456621004566) < 1e-9);
});

test("failed soft cap or pool min means zero rewards and full original-asset claim", () => {
  const lowPools = minPools.map((p) => ({ ...p, raisedEth: p.minEth * 0.9 }));
  const low = draftGenesisEconomics(9, lowPools);
  assert.equal(low.rewardSex, 0);
  assert.equal(low.refundRequired, true);
  assert.equal(low.refundFeePct, 0);
  assert.match(low.refundAsset, /NOT guaranteed ETH market value/);
  const uneven = minPools.map((p) => ({ ...p }));
  uneven[0].raisedEth -= 1;
  uneven[1].raisedEth += 1;
  const failed = draftGenesisEconomics(10, uneven);
  assert.equal(failed.poolMinimumsMet, false);
  assert.equal(failed.rewardSex, 0);
  assert.equal(failed.refundRequired, true);
});

test("invalid global, pool, or incomplete ETH-equivalent valuations are rejected", () => {
  assert.throws(() => draftGenesisEconomics(101, maxPools));
  assert.throws(() => draftGenesisEconomics(10, minPools.slice(1)));
  assert.throws(() => draftGenesisEconomics(11, minPools));
  const abovePoolMax = minPools.map((p) => ({ ...p }));
  abovePoolMax[0].raisedEth = abovePoolMax[0].maxEth + 1;
  assert.throws(() => draftGenesisEconomics(42, abovePoolMax));
});

test("Uniswap swap fees accrue only on Treasury-owned LP, not user LP", () => {
  const noLp = estimateTreasuryLpFees(5, 0);
  assert.equal(noLp.hypotheticalTreasuryFeeEthPerDay, 0);
  assert.equal(noLp.uniswapProtocolFeeBpsIfEnabled, 5);
  const tenPct = estimateTreasuryLpFees(5, 10);
  assert.ok(Math.abs(tenPct.hypotheticalTreasuryFeeEthPerDay - 0.00125) < 1e-12);
  assert.ok(Math.abs(tenPct.hypotheticalUserLpFeeEthPerDay - 0.01125) < 1e-12);
  assert.equal(estimateTreasuryLpFees(5, 10, 30).uniswapProtocolFeeBpsIfEnabled, 0);
  assert.throws(() => estimateTreasuryLpFees(5, 101));
});
