#!/usr/bin/env node
/*
 * Deploy ONLY valueless Sex Tomb test tokens to Robinhood Chain testnet.
 * Safety properties:
 * - reads TESTNET_PRIVATE_KEY from .env.testnet.local (never prints it);
 * - refuses every chain except 46630;
 * - refuses to broadcast with a zero balance;
 * - deploys contracts whose constructors also revert off testnet/local chains;
 * - writes public deployment addresses to deployments/robinhood-testnet-mocks.json.
 */
import fs from "node:fs";
import path from "node:path";
import solc from "solc";
import { ContractFactory, JsonRpcProvider, Wallet } from "ethers";

const root = process.cwd();
const envPath = path.join(root, ".env.testnet.local");
if (!fs.existsSync(envPath)) throw new Error("Missing .env.testnet.local. Create a local burner wallet first; never commit it.");
for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
  const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
  if (match && !process.env[match[1]]) process.env[match[1]] = match[2];
}
const privateKey = process.env.TESTNET_PRIVATE_KEY;
if (!privateKey) throw new Error("TESTNET_PRIVATE_KEY is missing from .env.testnet.local");

const RPC = process.env.ROBINHOOD_TESTNET_RPC || "https://rpc.testnet.chain.robinhood.com";
const provider = new JsonRpcProvider(RPC);
const network = await provider.getNetwork();
if (network.chainId !== 46630n) throw new Error(`Refusing to deploy: expected chain 46630, got ${network.chainId}`);

const wallet = new Wallet(privateKey, provider);
const balance = await provider.getBalance(wallet.address);
console.log(`Deployer: ${wallet.address}`);
console.log(`Chain: ${network.chainId} · balance: ${balance} wei`);
if (balance === 0n) {
  console.log("ACTION REQUIRED: fund this burner address with Robinhood TESTNET ETH from the official faucet, then rerun this script.");
  console.log("Faucet: https://faucet.testnet.chain.robinhood.com");
  console.log("Do not send mainnet ETH and never share the private key.");
  process.exit(2);
}

const sourcePath = path.join(root, "contracts/testnet/TestTokens.sol");
const input = {
  language: "Solidity",
  sources: { "contracts/testnet/TestTokens.sol": { content: fs.readFileSync(sourcePath, "utf8") } },
  settings: { optimizer: { enabled: true, runs: 200 }, outputSelection: { "*": { "*": ["abi", "evm.bytecode.object"] } } },
};
function findImports(importPath) {
  const p = importPath.startsWith("@openzeppelin/") ? path.join(root, "node_modules", importPath) : path.join(root, importPath);
  return fs.existsSync(p) ? { contents: fs.readFileSync(p, "utf8") } : { error: `Import not found: ${importPath}` };
}
const output = JSON.parse(solc.compile(JSON.stringify(input), { import: findImports }));
const errors = (output.errors ?? []).filter((e) => e.severity === "error");
if (errors.length) { console.error(errors.map((e) => e.formattedMessage).join("\n")); process.exit(1); }

async function deploy(name) {
  const artifact = output.contracts["contracts/testnet/TestTokens.sol"][name];
  const factory = new ContractFactory(artifact.abi, artifact.evm.bytecode.object, wallet);
  console.log(`Deploying ${name}...`);
  const contract = await factory.deploy();
  const tx = contract.deploymentTransaction();
  console.log(`  tx: ${tx?.hash}`);
  await contract.waitForDeployment();
  const address = await contract.getAddress();
  const [tokenName, symbol, totalSupply] = await Promise.all([contract.name(), contract.symbol(), contract.totalSupply()]);
  console.log(`  ${symbol} (${tokenName}) at ${address} · supply ${totalSupply}`);
  return { name, symbol, address, transactionHash: tx?.hash };
}

const sex = await deploy("TestSexToken");
const share = await deploy("TestPussyShareToken");
const deployment = {
  network: "Robinhood Chain Testnet",
  chainId: 46630,
  rpc: RPC,
  explorer: "https://explorer.testnet.chain.robinhood.com",
  deployer: wallet.address,
  deployedAt: new Date().toISOString(),
  warning: "Valueless test fixtures only. Not SEX, not PUSSYSHARE, not a protocol launch.",
  contracts: [sex, share],
};
await fs.promises.mkdir(path.join(root, "deployments"), { recursive: true });
await fs.promises.writeFile(path.join(root, "deployments/robinhood-testnet-mocks.json"), `${JSON.stringify(deployment, null, 2)}\n`);
console.log("Saved deployments/robinhood-testnet-mocks.json");
