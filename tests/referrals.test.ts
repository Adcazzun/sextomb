import { test } from "node:test";
import assert from "node:assert/strict";
import { referralShares } from "../src/lib/referrals";

const positions = [
  { wallet: "alice", poolSymbol: "SEX-ETH", amount: 1, qualifiedReferrals: 1 },
  { wallet: "bob", poolSymbol: "SEX-ETH", amount: 1, qualifiedReferrals: 0 },
];

test("referral adds 1% relative weight but never inflates the reward budget", () => {
  const result = referralShares(positions, 100);
  assert.equal(result[0].bonusPct, 1);
  assert.ok(Math.abs(result[0].reward - 50.24875621890547) < 1e-8);
  assert.ok(Math.abs(result[1].reward - 49.75124378109453) < 1e-8);
  assert.ok(Math.abs(result.reduce((s, p) => s + p.reward, 0) - 100) < 1e-8);
});

test("bonus is capped at ten invitees (10%)", () => {
  const result = referralShares([{ ...positions[0], qualifiedReferrals: 999 }, positions[1]], 100);
  assert.equal(result[0].bonusPct, 10);
  assert.ok(Math.abs(result[0].reward + result[1].reward - 100) < 1e-8);
});

test("no participants means no rewards paid", () => {
  assert.deepEqual(referralShares([], 100), []);
});

test("one participant with referrals does not create additional tokens", () => {
  const result = referralShares([positions[0]], 32);
  assert.equal(result[0].reward, 32);
  assert.equal(result[0].sharePct, 100);
});

test("budget is allocated independently per pool", () => {
  const red = referralShares(positions, 32);
  const vault = referralShares([{ wallet: "charlie", poolSymbol: "ETH-ONLY", amount: 2, qualifiedReferrals: 0 }], 10);
  assert.ok(Math.abs(red.reduce((s, p) => s + p.reward, 0) - 32) < 1e-8);
  assert.equal(vault[0].reward, 10);
});
