#!/usr/bin/env node
/*
 * Read-only Robinhood testnet V2 candidate check.
 * No private keys, no signatures, and no state-changing transactions.
 * This does NOT verify that a third-party deployment is official or safe.
 */

const RPC = "https://rpc.testnet.chain.robinhood.com";
const EXPECTED = {
  chainId: "0xb626",
  factory: "0xa0cec339C549BB10b9720744CdAfb15A21B085A9",
  router: "0xdd67C669F804e36F496Eb228a361A465a1DDDAac",
  weth: "0xFea12dfD7FA27BFf872AEA477f728099B1c71Bd4",
};

let id = 0;
async function rpc(method, params) {
  const response = await fetch(RPC, {
    method: "POST",
    headers: { "content-type": "application/json", "user-agent": "SexTomb-Testnet-Check/1.0" },
    body: JSON.stringify({ jsonrpc: "2.0", id: ++id, method, params }),
  });
  if (!response.ok) throw new Error(`RPC HTTP ${response.status}`);
  const body = await response.json();
  if (body.error) throw new Error(`${method}: ${JSON.stringify(body.error)}`);
  return body.result;
}
const same = (a, b) => a.toLowerCase() === b.toLowerCase();
const addressFromWord = (hex) => `0x${hex.slice(-40)}`;
const numberFromWord = (hex) => Number(BigInt(hex));

const chainId = await rpc("eth_chainId", []);
console.log(`Chain ID: ${chainId} (${EXPECTED.chainId === chainId ? "Robinhood testnet" : "unexpected"})`);
if (chainId !== EXPECTED.chainId) process.exit(1);

for (const [name, address] of [["factory", EXPECTED.factory], ["router", EXPECTED.router], ["WETH", EXPECTED.weth]]) {
  const code = await rpc("eth_getCode", [address, "latest"]);
  const bytes = (code.length - 2) / 2;
  console.log(`${name}: ${address} · ${bytes} code bytes`);
  if (bytes === 0) throw new Error(`${name} has no code at ${address}`);
}

// Uniswap V2 Router02 factory() and WETH() selectors.
const factory = addressFromWord(await rpc("eth_call", [{ to: EXPECTED.router, data: "0xc45a0155" }, "latest"]));
const weth = addressFromWord(await rpc("eth_call", [{ to: EXPECTED.router, data: "0xad5c4648" }, "latest"]) );
const feeToSetter = addressFromWord(await rpc("eth_call", [{ to: EXPECTED.factory, data: "0x094b7415" }, "latest"]));
const allPairsLength = numberFromWord(await rpc("eth_call", [{ to: EXPECTED.factory, data: "0x574f2ba3" }, "latest"]));
console.log(`Router factory(): ${factory}`);
console.log(`Router WETH(): ${weth}`);
console.log(`Factory feeToSetter(): ${feeToSetter}`);
console.log(`Factory allPairsLength(): ${allPairsLength}`);
if (!same(factory, EXPECTED.factory) || !same(weth, EXPECTED.weth)) throw new Error("Router does not point to the expected factory/WETH");
console.log("Candidate check passed (code + router wiring only). Still requires source/explorer review before use.");
