#!/usr/bin/env node
/*
 * Tiny VALUELESS swap + LP withdrawal rehearsal on Robinhood testnet.
 * Default: read-only dry run. Broadcast requires both:
 *   --broadcast and CONFIRM_TESTNET_REHEARSAL=YES
 * Candidate DEX contracts are third-party and source-unverified on explorer.
 */
import fs from "node:fs";
import path from "node:path";
import { Contract, JsonRpcProvider, Wallet, formatEther, parseEther } from "ethers";

const root = process.cwd();
const deployment = JSON.parse(fs.readFileSync(path.join(root, "deployments/robinhood-testnet-mocks.json"), "utf8"));
const pairRecord = JSON.parse(fs.readFileSync(path.join(root, "deployments/robinhood-testnet-pair.json"), "utf8"));
const tokenInfo = deployment.contracts?.find((c) => c.symbol === "tSEX");
if (!tokenInfo?.address || !pairRecord.pair) throw new Error("Missing tSEX or pair deployment record");

const dex = {
  factory: "0xa0cec339C549BB10b9720744CdAfb15A21B085A9",
  router: "0xdd67C669F804e36F496Eb228a361A465a1DDDAac",
  weth: "0xFea12dfD7FA27BFf872AEA477f728099B1c71Bd4",
};
const provider = new JsonRpcProvider(process.env.ROBINHOOD_TESTNET_RPC || "https://rpc.testnet.chain.robinhood.com");
const network = await provider.getNetwork();
if (network.chainId !== 46630n) throw new Error(`Refusing chain ${network.chainId}; expected 46630`);

const ERC20 = ["function balanceOf(address) view returns (uint256)", "function approve(address,uint256) returns (bool)"];
const ROUTER = [
  "function factory() view returns (address)", "function WETH() view returns (address)",
  "function getAmountsOut(uint256,address[]) view returns (uint256[])",
  "function swapExactTokensForETH(uint256,uint256,address[],address,uint256) returns (uint256[])",
  "function removeLiquidityETH(address,uint256,uint256,uint256,address,uint256) returns (uint256,uint256)",
];
const PAIR = [
  "function getReserves() view returns (uint112,uint112,uint32)", "function totalSupply() view returns (uint256)",
  "function balanceOf(address) view returns (uint256)", "function approve(address,uint256) returns (bool)",
];

const token = new Contract(tokenInfo.address, ERC20, provider);
const router = new Contract(dex.router, ROUTER, provider);
const pair = new Contract(pairRecord.pair, PAIR, provider);
const [routerFactory, routerWeth] = await Promise.all([router.factory(), router.WETH()]);
if (routerFactory.toLowerCase() !== dex.factory.toLowerCase() || routerWeth.toLowerCase() !== dex.weth.toLowerCase()) {
  throw new Error("Candidate router wiring mismatch");
}

const swapAmount = parseEther(process.env.TEST_SWAP_TSEX || "0.1");
const withdrawBps = Number(process.env.TEST_WITHDRAW_LP_BPS || "1000");
if (!Number.isInteger(withdrawBps) || withdrawBps < 1 || withdrawBps > 5000) throw new Error("TEST_WITHDRAW_LP_BPS must be 1..5000");
const quote = await router.getAmountsOut(swapAmount, [tokenInfo.address, dex.weth]);
const [reserveBefore, lpSupplyBefore] = await Promise.all([pair.getReserves(), pair.totalSupply()]);
console.log(`Pair ${pairRecord.pair}`);
console.log(`Reserves before: ${formatEther(reserveBefore[0])} tSEX / ${formatEther(reserveBefore[1])} WETH`);
console.log(`Quote: ${formatEther(swapAmount)} tSEX -> ${formatEther(quote[1])} WETH`);
console.log(`Planned LP withdrawal: ${withdrawBps / 100}% of deployer LP (total LP ${formatEther(lpSupplyBefore)})`);

if (!process.argv.includes("--broadcast")) {
  console.log("DRY RUN ONLY: no approval, swap or withdrawal was sent.");
  process.exit(0);
}
if (process.env.CONFIRM_TESTNET_REHEARSAL !== "YES") throw new Error("Broadcast blocked: set CONFIRM_TESTNET_REHEARSAL=YES explicitly.");

const envPath = path.join(root, ".env.testnet.local");
for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
  const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
  if (match && !process.env[match[1]]) process.env[match[1]] = match[2];
}
if (!process.env.TESTNET_PRIVATE_KEY) throw new Error("TESTNET_PRIVATE_KEY missing from .env.testnet.local");
const wallet = new Wallet(process.env.TESTNET_PRIVATE_KEY, provider);
if (wallet.address.toLowerCase() !== deployment.deployer.toLowerCase()) throw new Error("Burner key does not match recorded deployer");

const signedToken = new Contract(tokenInfo.address, ERC20, wallet);
const signedRouter = new Contract(dex.router, ROUTER, wallet);
const signedPair = new Contract(pairRecord.pair, PAIR, wallet);
const ethBefore = await provider.getBalance(wallet.address);
const tokenBefore = await token.balanceOf(wallet.address);
const lpBefore = await pair.balanceOf(wallet.address);
const liquidity = lpBefore * BigInt(withdrawBps) / 10000n;
if (liquidity === 0n) throw new Error("No LP available to withdraw");
const amountOutMin = quote[1] * 80n / 100n;
const deadline = Math.floor(Date.now() / 1000) + 1200;

console.log(`Approving ${formatEther(swapAmount)} tSEX...`);
await (await signedToken.approve(dex.router, swapAmount)).wait();
console.log("Swapping tSEX -> test ETH...");
const swapTx = await signedRouter.swapExactTokensForETH(swapAmount, amountOutMin, [tokenInfo.address, dex.weth], wallet.address, deadline);
console.log(`Swap tx: ${swapTx.hash}`);
await swapTx.wait();

console.log(`Approving ${formatEther(liquidity)} LP for withdrawal...`);
await (await signedPair.approve(dex.router, liquidity)).wait();
console.log("Removing test liquidity...");
const removeTx = await signedRouter.removeLiquidityETH(tokenInfo.address, liquidity, 0, 0, wallet.address, deadline);
console.log(`Remove liquidity tx: ${removeTx.hash}`);
await removeTx.wait();

const [reserveAfter, lpAfter, tokenAfter, ethAfter] = await Promise.all([
  pair.getReserves(), pair.balanceOf(wallet.address), token.balanceOf(wallet.address), provider.getBalance(wallet.address),
]);
const result = {
  network: "Robinhood Chain Testnet", chainId: 46630,
  warning: "Valueless rehearsal only. Candidate DEX source is unverified on the testnet explorer.",
  pair: pairRecord.pair, router: dex.router,
  swap: { inputTSEX: formatEther(swapAmount), quotedWETH: formatEther(quote[1]), minimumAcceptedWETH: formatEther(amountOutMin), transactionHash: swapTx.hash },
  withdrawal: { lpBps: withdrawBps, lpBurned: formatEther(liquidity), transactionHash: removeTx.hash },
  before: { reserveTSEX: formatEther(reserveBefore[0]), reserveWETH: formatEther(reserveBefore[1]), deployerTSEX: formatEther(tokenBefore), deployerETHWei: ethBefore.toString(), deployerLP: formatEther(lpBefore) },
  after: { reserveTSEX: formatEther(reserveAfter[0]), reserveWETH: formatEther(reserveAfter[1]), deployerTSEX: formatEther(tokenAfter), deployerETHWei: ethAfter.toString(), deployerLP: formatEther(lpAfter) },
  completedAt: new Date().toISOString(),
};
await fs.promises.writeFile(path.join(root, "deployments/robinhood-testnet-rehearsal.json"), `${JSON.stringify(result, null, 2)}\n`);
console.log(JSON.stringify(result, null, 2));
console.log("Saved deployments/robinhood-testnet-rehearsal.json");
