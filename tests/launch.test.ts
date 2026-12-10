import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DOCUMENTS, GENESIS_POOLS, GENESIS_THRESHOLDS, LAUNCH_STEPS, PARAMS, TOKENS } from "../src/lib/content";
import { DEX_DECISION, FUTURE_YIELD_DOC, LAUNCH_GATES, LAUNCH_READINESS_DOC } from "../src/lib/launch";
import { ROBINHOOD_TESTNET, TESTNET_DEPLOYER, TESTNET_REHEARSAL, TESTNET_V2_ALTERNATE, TESTNET_V2_CANDIDATE } from "../src/lib/chain";

test("launch specification has five pools with 10 ETH min and 100 ETH max", () => {
  assert.equal(GENESIS_POOLS.length, 5);
  assert.equal(GENESIS_POOLS.reduce((sum, p) => sum + p.minEth, 0), 10);
  assert.equal(GENESIS_POOLS.reduce((sum, p) => sum + p.maxEth, 0), 100);
  assert.equal(GENESIS_THRESHOLDS.walletCapBps, 500);
});

test("launch gates are unique and do not claim the protocol is ready", () => {
  assert.equal(LAUNCH_GATES.length, 8);
  assert.equal(new Set(LAUNCH_GATES.map((g) => g.code)).size, 8);
  const lpGate = LAUNCH_GATES.find((g) => g.code === "GATE-02");
  assert.ok(lpGate?.current.includes("Two third-party V2 pairs"));
  assert.ok(lpGate?.requirement.includes("check-robinhood-testnet.mjs"));
  assert.equal(ROBINHOOD_TESTNET.chainId, 46630);
  assert.match(TESTNET_DEPLOYER, /^0x[a-fA-F0-9]{40}$/);
  assert.match(TESTNET_REHEARSAL.tSex, /^0x[a-fA-F0-9]{40}$/);
  assert.match(TESTNET_REHEARSAL.tSexWethPair, /^0x[a-fA-F0-9]{40}$/);
  const rehearsal = JSON.parse(readFileSync("deployments/robinhood-testnet-rehearsal.json", "utf8")) as { swap: { transactionHash: string }; withdrawal: { transactionHash: string } };
  assert.equal(rehearsal.swap.transactionHash, TESTNET_REHEARSAL.swapTransaction);
  assert.equal(rehearsal.withdrawal.transactionHash, TESTNET_REHEARSAL.withdrawalTransaction);
  assert.ok(DEX_DECISION.testnetStatus.includes(TESTNET_V2_CANDIDATE.factory));
  assert.ok(TESTNET_V2_CANDIDATE.status.includes("not endorsed"));
  assert.ok(TESTNET_V2_ALTERNATE.status.includes("factory bytecode matches mainnet"));
  assert.equal(TESTNET_V2_ALTERNATE.factoryCodeBytes, 13859);
  assert.ok(LAUNCH_READINESS_DOC.body.includes("NOT READY TO DEPLOY"));
  const deploy = readFileSync("script/Deploy.s.sol", "utf8");
  assert.ok(deploy.includes("revert PrototypeNotReady()"));
  const mocks = readFileSync("contracts/testnet/TestTokens.sol", "utf8");
  assert.ok(mocks.includes("block.chainid != 46630"));
  assert.ok(readFileSync("script/DeployTestnetMocks.s.sol", "utf8").includes("block.chainid != 46630"));
});

test("initial protocol stays at three tokens and nine contiguous launch steps", () => {
  assert.equal(TOKENS.length, 3);
  assert.equal(LAUNCH_STEPS.length, 9);
  assert.deepEqual(LAUNCH_STEPS.map((step) => step.stepNo), [1, 2, 3, 4, 5, 6, 7, 8, 9]);
  assert.ok(DOCUMENTS.every((doc) => !doc.slug.includes("nft")));
  assert.ok(PARAMS.every((param) => !param.key.startsWith("nft_")));
});

test("future yield is restricted to treasury-owned assets, excluding user LP custody", () => {
  assert.ok(FUTURE_YIELD_DOC.body.includes("Only assets legitimately transferred"));
  assert.ok(FUTURE_YIELD_DOC.body.includes("User-provided Genesis LP tokens are returnable user positions"));
  assert.ok(FUTURE_YIELD_DOC.body.includes("No rehypothecation of user deposits"));
});
