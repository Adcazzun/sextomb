import { test } from "node:test";
import assert from "node:assert/strict";
import {
  EPOCH_HOURS,
  SHARE_LOCK_EPOCHS,
  REWARD_LOCK_EPOCHS,
  SHARE_LOCK_HOURS,
  REWARD_LOCK_HOURS,
  RECOMMENDED_PARAMS,
  explainMasonryPenalty,
  routeFeeToTreasury,
  scoreParams,
} from "../src/lib/engine";

test("eight-hour epochs imply 48h share and 24h reward locks", () => {
  assert.equal(EPOCH_HOURS, 8);
  assert.equal(SHARE_LOCK_EPOCHS, 6);
  assert.equal(REWARD_LOCK_EPOCHS, 3);
  assert.equal(SHARE_LOCK_HOURS, 48);
  assert.equal(REWARD_LOCK_HOURS, 24);
  assert.equal(RECOMMENDED_PARAMS.penaltyDecayHours, 48);
});

test("withdraw blocked before hour 48, without collectible fee", () => {
  assert.deepEqual(explainMasonryPenalty(100, 47.999), { locked: true, pct: 0, fee: 0, received: 0 });
});

test("fee declines linearly: 6% at 48h, 3% at 72h, zero at 96h", () => {
  assert.deepEqual(explainMasonryPenalty(100, 48), { locked: false, pct: 6, fee: 6, received: 94 });
  assert.deepEqual(explainMasonryPenalty(100, 72), { locked: false, pct: 3, fee: 3, received: 97 });
  assert.deepEqual(explainMasonryPenalty(100, 96), { locked: false, pct: 0, fee: 0, received: 100 });
  assert.deepEqual(explainMasonryPenalty(100, 120), { locked: false, pct: 0, fee: 0, received: 100 });
});

test("100% of the collected fee goes to Treasury in kind", () => {
  const fee = explainMasonryPenalty(100, 48).fee;
  assert.deepEqual(routeFeeToTreasury(fee), { treasuryAmount: 6, automaticSwap: false });
  assert.deepEqual(routeFeeToTreasury(0), { treasuryAmount: 0, automaticSwap: false });
  assert.throws(() => routeFeeToTreasury(-1));
});

test("genesis exit tax is separate from Masonry fee", () => {
  assert.equal(RECOMMENDED_PARAMS.exitTaxStartPct, 10);
  assert.ok(Number.isFinite(scoreParams(RECOMMENDED_PARAMS).total));
});
