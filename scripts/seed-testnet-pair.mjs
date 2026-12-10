#!/usr/bin/env node
/*
 * Prepare or (only with explicit confirmation) seed a VALUELESS tSEX/WETH
 * test pool on Robinhood Chain testnet. Default mode is READ-ONLY dry-run.
 *
 * Broadcast requirements:
 *   - deployments/robinhood-testnet-mocks.json exists from deploy-testnet-mocks.mjs
 *   - TESTNET_V2_CANDIDATE=A or B is selected explicitly (default A)
 *   - --broadcast AND CONFIRM_TESTNET_SEED=YES are both supplied
 *   - .env.testnet.local contains the burner key (never printed)
 * Candidate DEX contracts are third-party and source-unverified on explorer.
 */
import fs from "node:fs";
import path from "node:path";
import { Contract, JsonRpcProvider, Wallet, formatEther, parseEther } from "ethers";

const root = process.cwd();
const deploymentPath = path.join(root, "deployments/robinhood-testnet-mocks.json");
if (!fs.existsSync(deploymentPath)) {
  console.log("No mock deployment record yet. First fund the burner and run scripts/deploy-testnet-mocks.mjs.");
  process.exit(2);
}
const deployment = JSON.parse(fs.readFileSync(deploymentPath, "utf8"));
const sex = deployment.contracts?.find((c) => c.symbol === "tSEX");
if (!sex?.address) throw new Error("tSEX address missing from deployment record");

const CANDIDATES = {
  A: { factory: "0xa0cec339C549BB10b9720744CdAfb15A21B085A9", router: "0xdd67C669F804e36F496Eb228a361A465a1DDDAac", weth: "0xFea12dfD7FA27BFf872AEA477f728099B1c71Bd4" },
  B: { factory: "0x95891978Cb7b2f68Cf1DA5830255E559F829a828", router: "0x2E6adBE62B09341c39274E64B0b45E2EB61DbfFB", weth: "0x7943e237c7f95da44e0301572d358911207852fa" },
};
const choice = (process.env.TESTNET_V2_CANDIDATE || "A").toUpperCase();
const dex = CANDIDATES[choice];
if (!dex) throw new Error("TESTNET_V2_CANDIDATE must be A or B");

const RPC = process.env.ROBINHOOD_TESTNET_RPC || "https://rpc.testnet.chain.robinhood.com";
const provider = new JsonRpcProvider(RPC);
const network = await provider.getNetwork();
if (network.chainId !== 46630n) throw new Error(`Refusing chain ${network.chainId}; expected 46630`);

const ERC20 = ["function name() view returns (string)", "function symbol() view returns (string)", "function balanceOf(address) view returns (uint256)", "function approve(address,uint256) returns (bool)"];
const FACTORY = ["function getPair(address,address) view returns (address)"];
const ROUTER = ["function factory() view returns (address)", "function WETH() view returns (address)", "function addLiquidityETH(address,uint256,uint256,uint256,address,uint256) payable returns (uint256,uint256,uint256)"];

const token = new Contract(sex.address, ERC20, provider);
const factory = new Contract(dex.factory, FACTORY, provider);
const router = new Contract(dex.router, ROUTER, provider);
const [name, symbol, routerFactory, routerWeth, pair] = await Promise.all([
  token.name(), token.symbol(), router.factory(), router.WETH(), factory.getPair(sex.address, dex.weth),
]);
if (routerFactory.toLowerCase() !== dex.factory.toLowerCase() || routerWeth.toLowerCase() !== dex.weth.toLowerCase()) {
  throw new Error("Selected router does not point to its expected factory/WETH");
}
const sexAmount = parseEther(process.env.TEST_SEX_LIQUIDITY || "100");
const ethAmount = parseEther(process.env.TEST_ETH_LIQUIDITY || "0.1");
console.log(`Candidate: ${choice} (third-party, explorer source unverified)`);
console.log(`Token: ${symbol} (${name}) at ${sex.address}`);
console.log(`Pair: ${pair === "0x0000000000000000000000000000000000000000" ? "not created yet" : pair}`);
console.log(`Planned seed: ${formatEther(sexAmount)} tSEX + ${formatEther(ethAmount)} test ETH (target ratio 0.001 ETH/SEX before fees)`);

if (!process.argv.includes("--broadcast")) {
  console.log("DRY RUN ONLY: no approval, pair creation or liquidity transaction was sent.");
  process.exit(0);
}
if (process.env.CONFIRM_TESTNET_SEED !== "YES") throw new Error("Broadcast blocked: set CONFIRM_TESTNET_SEED=YES explicitly.");

const envPath = path.join(root, ".env.testnet.local");
for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
  const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
  if (match && !process.env[match[1]]) process.env[match[1]] = match[2];
}
if (!process.env.TESTNET_PRIVATE_KEY) throw new Error("TESTNET_PRIVATE_KEY missing");
const wallet = new Wallet(process.env.TESTNET_PRIVATE_KEY, provider);
const balance = await provider.getBalance(wallet.address);
if (balance <= ethAmount) throw new Error(`Burner balance ${formatEther(balance)} ETH is not enough for seed plus gas.`);
const signedToken = new Contract(sex.address, ERC20, wallet);
const signedRouter = new Contract(dex.router, ROUTER, wallet);
console.log(`Approving router for ${formatEther(sexAmount)} tSEX...`);
await (await signedToken.approve(dex.router, sexAmount)).wait();
const deadline = Math.floor(Date.now() / 1000) + 1200;
console.log("Adding test liquidity...");
const tx = await signedRouter.addLiquidityETH(sex.address, sexAmount, 0, 0, wallet.address, deadline, { value: ethAmount });
console.log(`Liquidity tx: ${tx.hash}`);
await tx.wait();
console.log(`Pair after seed: ${await factory.getPair(sex.address, dex.weth)}`);
