import { test } from "node:test";
import assert from "node:assert/strict";
import { illustrativeRevenueCap } from "../src/lib/snake";

const base = { supplySex: 20000, twapRatio: 1.05, maxExpansionPct: 1.5 };

test("illustrative cap uses verified net ETH flow, never creates backing from nothing", () => {
  const r = illustrativeRevenueCap({ ...base, netRevenueEth: 0.1 });
  assert.equal(r.currentCapSex, 300);
  assert.equal(r.revenueCoverableSex, 100);
  assert.ok(Math.abs(r.requiredEthForFullCap - 0.3) < 1e-12);
  assert.equal(r.hypotheticalMintSex, 100);
  assert.equal(r.constrainedByRevenue, true);
});

test("no new revenue or below-peg TWAP means zero hypothetical mint", () => {
  assert.equal(illustrativeRevenueCap({ ...base, netRevenueEth: 0 }).hypotheticalMintSex, 0);
  assert.equal(illustrativeRevenueCap({ ...base, netRevenueEth: 1, twapRatio: 1.02 }).hypotheticalMintSex, 0);
});

test("mint never exceeds the existing cap even with high net revenue", () => {
  const r = illustrativeRevenueCap({ ...base, netRevenueEth: 1 });
  assert.equal(r.hypotheticalMintSex, 300);
  assert.equal(r.constrainedByRevenue, false);
});

test("negative or nonfinite simulated values are rejected", () => {
  assert.throws(() => illustrativeRevenueCap({ ...base, netRevenueEth: -1 }));
  assert.throws(() => illustrativeRevenueCap({ ...base, supplySex: Number.POSITIVE_INFINITY, netRevenueEth: 1 }));
});
