import { SNAKE_RESEARCH_DOC } from "@/lib/snake-insights";
import { FUTURE_YIELD_DOC, LAUNCH_READINESS_DOC, LP_FEES_DOC } from "@/lib/launch";

export const CHAIN = {
  name: "Robinhood Chain", chainId: 4663, testnetChainId: 46630,
  rpc: "https://rpc.mainnet.chain.robinhood.com",
  testnetRpc: "https://rpc.testnet.chain.robinhood.com",
  explorer: "https://robinhoodchain.blockscout.com",
  gas: "ETH", stack: "Arbitrum Orbit L2 · EVM", docs: "https://docs.robinhood.com/chain",
};

export const PEG = {
  ratio: 0.001,
  label: "1 $SEX targets 0.001 ETH",
  targetPrice: "0.001 ETH",
  note: "A target ratio, not a collateralized redemption promise or a guaranteed price.",
};

export const TOKENS = [
  {
    ticker: "$SEX", name: "SEXTOMB", role: "Algorithmic target token",
    maps: "TOMB → SEXTOMB", peg: "1 SEX targets 0.001 ETH",
    supply: "Genesis escrow ceiling: 31,500 SEX; post-Genesis expansion capped per epoch",
    accent: "pink",
    blurb: "The protocol's target asset. It is NOT a stablecoin backed by ETH. Any above-peg mint requires rules, price feeds and an audit that do not exist as a live deployment yet.",
  },
  {
    ticker: "$PUSSYSHARE", name: "PUSSYSHARE", role: "Governance / share token",
    maps: "TSHARE → PUSSYSHARE", peg: "No target price",
    supply: "70,000 maximum: 1,000 liquidity seed + 69,000 proposed farm distribution over 3 years",
    accent: "gold",
    blurb: "Share token for future expansion rewards. Its price is determined by the market, not by the SEX/ETH target. The distribution schedule is a testnet economic baseline, not a funded contract.",
  },
  {
    ticker: "$DICKBOND", name: "DICKBOND", role: "Experimental contraction bond",
    maps: "TBOND → DICKBOND", peg: "No guaranteed redemption",
    supply: "Issued only under approved contraction rules, not available to the public",
    accent: "red",
    blurb: "Highly speculative bond concept. Do not expose bond purchases until reserve accounting, redemption mechanics, external tests and an audit are complete.",
  },
];

export const GENESIS_POOLS = [
  {
    symbol: "SEX-ETH", name: "The Red Room", pair: "$SEX / WETH", kind: "Core",
    allocationPct: 32, lockHours: 24, boostBps: 0, targetLiquidityEth: 18,
    minEth: 4, maxEth: 35, risk: "High",
    note: "Proposed Uniswap v2 LP. Needs a pre-funded SEX/WETH seed and an independent, mature price feed. Users must not assume the target price is guaranteed.", core: true,
  },
  {
    symbol: "PUSSYSHARE-ETH", name: "The Pleasure Palace", pair: "$PUSSYSHARE / WETH", kind: "Core",
    allocationPct: 24, lockHours: 24, boostBps: 150, targetLiquidityEth: 13,
    minEth: 2, maxEth: 25, risk: "Very high",
    note: "Proposed ERC-20 LP. Share price has no peg; an initial share and ETH liquidity seed must be funded before users can deposit LP.", core: true,
  },
  {
    symbol: "USDC-SEX", name: "Safe Word Suite", pair: "USDC / $SEX", kind: "Stability ramp",
    allocationPct: 16, lockHours: 24, boostBps: 100, targetLiquidityEth: 12,
    minEth: 1.5, maxEth: 18, risk: "High",
    note: "Requires verified USDC token address, pre-funded SEX/USDC liquidity and ETH-equivalent valuation. Not the sole peg oracle.", core: false,
  },
  {
    symbol: "PONS-ETH", name: "The Afterparty", pair: "$PONS / WETH", kind: "Partner",
    allocationPct: 18, lockHours: 36, boostBps: 200, targetLiquidityEth: 10,
    minEth: 1.5, maxEth: 15, risk: "Very high",
    note: "Third-party volatile asset; not affiliated with Robinhood. A new v2 pair does not inherit liquidity from existing v3/v4 markets. Never use it as the peg oracle.", core: false,
  },
  {
    symbol: "ETH-ONLY", name: "The Safe Word Vault", pair: "WETH single-asset deposit", kind: "Single asset",
    allocationPct: 10, lockHours: 12, boostBps: 0, targetLiquidityEth: 5,
    minEth: 1, maxEth: 7, risk: "Market risk",
    note: "WETH is ERC-20; this is a deposit, NOT an LP position earning Uniswap swap fees. The 10% weight is proposed Genesis reward allocation.", core: false,
  },
];

export const GENESIS_THRESHOLDS = {
  minTotalEth: 10, maxTotalEth: 100, walletCapBps: 500,
  commitHours: 48, durationDays: 14, vestingDays: 30, payoutAtClosePct: 60,
  note: "At close, the global 10 ETH minimum AND every pool minimum must hold. Otherwise, zero rewards and a permissionless fee-free claim of the ORIGINAL deposited assets are required. This refund is NOT implemented in the current prototype; LP market value in ETH cannot be guaranteed.",
};

export const TREASURY_FEE_POLICY = {
  name: "Treasury · 100% of collected fees",
  note: "Withdrawal penalties and Genesis exit fees route in kind to the Treasury wallet. Its intended discretionary spending purposes are marketing and protocol sustainability; no automatic swap or guaranteed buyback exists.",
  caution: "Treasury custody is designed around ONE private key. Theft, loss or misuse of that key may result in loss of all Treasury assets. Address and transactions must be disclosed before any real funds are accepted.",
};

export const TAX_POLICY = {
  name: "Genesis exit fee: 10% → 0 over 7 days",
  startPct: 10, decayDays: 7,
  note: "Separate from the share withdrawal penalty. 100% of collected fee units go to the Treasury in the asset received. Failure refunds must be fee-free.",
};

export const PENALTY_POLICY = {
  name: "Share withdrawal fee: 6% → 0 over 48h",
  note: "At the end of the 48h share lock, the fee is 6% and declines linearly to 0 at hour 96. Fees go to the Treasury, with no automatic conversion.",
};

export const PARAMS = [
  { key: "peg_ratio", label: "SEX target", value: "0.001", unit: "ETH per SEX", category: "Target" },
  { key: "epoch_hours", label: "Epoch duration", value: "8", unit: "hours", category: "Emissions" },
  { key: "expansion_cap_pct", label: "Maximum expansion per epoch", value: "1.50", unit: "% circulating supply", category: "Emissions" },
  { key: "expansion_threshold", label: "Expansion threshold", value: "1.03", unit: "× target TWAP", category: "Emissions" },
  { key: "contraction_threshold", label: "Contraction threshold", value: "0.97", unit: "× target TWAP", category: "Emissions" },
  { key: "pussy_max_supply", label: "PUSSYSHARE maximum", value: "70000", unit: "tokens", category: "Emissions" },
  { key: "withdraw_lock_hours", label: "Share withdrawal lock", value: "48", unit: "hours (6 epochs)", category: "Withdrawal" },
  { key: "reward_lock_hours", label: "SEX reward claim lock", value: "24", unit: "hours (3 epochs)", category: "Withdrawal" },
  { key: "genesis_lock_hours", label: "Genesis withdrawal lock", value: "24", unit: "hours", category: "Withdrawal" },
  { key: "exit_tax_start_pct", label: "Genesis exit fee initial", value: "10", unit: "%", category: "Fees" },
  { key: "exit_tax_decay_days", label: "Genesis exit fee decay", value: "7", unit: "days", category: "Fees" },
  { key: "exit_tax_policy", label: "Genesis fee destination", value: "100% Treasury wallet", unit: "policy", category: "Fees" },
  { key: "penalty_start_pct", label: "Share fee initial", value: "6.0", unit: "%", category: "Fees" },
  { key: "penalty_decay_hours", label: "Share fee decay", value: "48", unit: "hours after unlock", category: "Fees" },
  { key: "penalty_policy", label: "Share fee destination", value: "100% Treasury wallet", unit: "policy", category: "Fees" },
  { key: "genesis_min_eth", label: "Genesis soft cap", value: "10", unit: "ETH equivalent", category: "Genesis" },
  { key: "genesis_max_eth", label: "Genesis hard cap", value: "100", unit: "ETH equivalent", category: "Genesis" },
  { key: "genesis_reward_draft", label: "Genesis reward budget · testnet baseline", value: "min(5000, 100 × ETH)", unit: "SEX if successful", category: "Genesis" },
  { key: "genesis_initial_mint_max", label: "Initial SEX escrow ceiling · testnet baseline", value: "31500", unit: "SEX, mostly locked", category: "Genesis" },
  { key: "share_farm_budget", label: "Post-Genesis share farm budget", value: "69000", unit: "over 1095 days", category: "Genesis" },
  { key: "referral_bonus_per_qualified", label: "Relative weight per qualified invitee", value: "1", unit: "% (max 10%)", category: "Referral" },
  { key: "wallet_cap_bps", label: "Per-wallet cap (demo only)", value: "5.0", unit: "% of pool max", category: "Genesis" },
  { key: "oracle_twap_minutes", label: "Proposed TWAP window", value: "30", unit: "minutes", category: "Security" },
  { key: "oracle_max_deviation_pct", label: "Proposed feed divergence", value: "2.0", unit: "%", category: "Security" },
];

export const SAFETY_SWITCHES = [
  { key: "wallet_cap", label: "5% per-wallet Genesis cap (demo)", detail: "Applied only in the off-chain demo. Onchain ETH-equivalent enforcement is not implemented.", enabled: true },
  { key: "circuit_breaker", label: "TWAP circuit breaker · parked", detail: "Not operational. No emergency pause button is provided.", enabled: false },
  { key: "bond_debt_ceiling", label: "Bond debt ceiling proposal", detail: "Redemption should not exceed genuinely available reserves. Not a live control.", enabled: false },
  { key: "pausable_guardian", label: "Manual pause · parked", detail: "No operational pause. The legacy contract prototype is not deployed.", enabled: false },
  { key: "rate_limiter", label: "Redemption flow limit proposal", detail: "Additional protection to research; not active onchain.", enabled: false },
  { key: "emergency_withdraw_delay", label: "Emergency exit · parked", detail: "Not available. The mandatory failed-Genesis refund is a separate requirement.", enabled: false },
  { key: "external_reward_cap", label: "Partner pool reward cap proposal", detail: "No more than 20% of future emissions to third-party assets. Not enforced onchain.", enabled: false },
  { key: "immutable_oracle", label: "Oracle governance proposal", detail: "Pricing sources must be verified and controlled before deployment. Not active.", enabled: false },
];

export const SECURITY_FIXES = [
  { code: "VULN-01", title: "Bypassable sell tax", severity: "Critical", originalRisk: "Tomb's Gatekeeper sell-tax design was bypassed, contributing to an historic loss of peg.", mitigation: "No token-level sell tax in SEX. Genesis/share withdrawal fees are separate and require review.", status: "Design only · not audited" },
  { code: "VULN-02", title: "Manipulable spot price", severity: "Critical", originalRisk: "A thin or stale pool can be manipulated to trigger expansion or bond logic.", mitigation: "Proposed v2 TWAP from the chosen SEX pair plus independent validation and liquidity/freshness gates; not integrated.", status: "Open technical blocker" },
  { code: "VULN-03", title: "Uncapped expansion", severity: "High", originalRisk: "Repeated above-peg mint can rapidly dilute the market.", mitigation: "1.50% maximum per epoch calculated on actual circulating supply, excluding locked escrow. No expansion before successful Genesis; not implemented end to end.", status: "Open technical blocker" },
  { code: "VULN-04", title: "Unpayable bond debt", severity: "Critical", originalRisk: "Bond redemption can create future liabilities that the Treasury cannot honor.", mitigation: "Keep DICKBOND purchases closed until genuine reserves, debt ceilings and an audited redemption path exist.", status: "Do not offer bonds" },
  { code: "VULN-05", title: "Epoch stake timing", severity: "High", originalRisk: "Tomb's historical share lock was 36h at 6h epochs; it did not charge our new withdrawal fee.", mitigation: "Sex Tomb proposes 8h epochs, a 48h share lock, 24h reward claim lock and a 6%→0 fee over the following 48h. Prototype only.", status: "Prototype · audit required" },
  { code: "VULN-06", title: "Share dilution and mint authority", severity: "High", originalRisk: "Incorrect operator privileges can create arbitrary supply.", mitigation: "70,000 SHARE cap, proposed 1,000 initial LP seed and 69,000 linear farm emissions over three years; mint privileges need integration/audit.", status: "Open technical blocker" },
  { code: "VULN-07", title: "Reentrancy and accounting", severity: "High", originalRisk: "Incorrect transfer ordering can drain reward and LP pools.", mitigation: "Solidity 0.8.24, SafeERC20, CEI and reentrancy guards are prototypes; Foundry invariant coverage is still required.", status: "Prototype · audit required" },
  { code: "VULN-08", title: "Genesis concentration", severity: "Medium", originalRisk: "A small set of wallets can dominate early reward weight.", mitigation: "5% of a pool's maximum per wallet in demo; Sybil resistance and genuine global ETH-equivalent caps still missing onchain.", status: "Demo only" },
  { code: "VULN-09", title: "No live emergency switch", severity: "High", originalRisk: "A severe depeg or oracle fault can escalate before anyone acts.", mitigation: "Emergency pause/exit UI controls are parked, NOT deployed or operational. A real incident response plan is still required.", status: "Parked · NOT a safeguard" },
  { code: "VULN-10", title: "ETH and third-party token exposure", severity: "Medium", originalRisk: "The ETH target moves in USD; USDC and PONS add third-party and liquidity risks.", mitigation: "Exclude partner pools from peg pricing, verify underlying token contracts and avoid assuming other DEX versions provide v2 pair volume.", status: "Open listing policy" },
  { code: "VULN-11", title: "Misleading UI and central custody", severity: "High", originalRisk: "A high-risk token and a single-key Treasury can be marketed as protected or decentralized when they are not.", mitigation: "Prominent risk warnings, independent branding, no live deposits and explicit single-key custody disclosure. Legal review required.", status: "Disclosure in UI · not audited" },
];

export const DOCUMENTS = [
  {
    slug: "overview", title: "What is Sex Tomb?", category: "Protocol", summary: "The three-token design and what is — and is not — live.",
    body: `## Concept
Sex Tomb is an experimental, independent seigniorage design for Robinhood Chain (EVM L2, chain 4663; gas ETH). It is NOT deployed and has no real deposit flow.

## Three tokens
$SEX (SEXTOMB) targets 0.001 ETH, $PUSSYSHARE is the capped share token, and $DICKBOND is a HIGH-RISK bond concept with no public sale. The target is algorithmic, not backed by an ETH redemption guarantee.

## Current status
The website is a PostgreSQL demo with educational scenarios. Wallet inputs are unsigned text. Solidity files compile but do not form an audited protocol; Deploy.s.sol deliberately reverts. No one should send funds based on this interface.

## Sprint 1 decisions
Five proposed Genesis pools, 10 ETH global soft cap, 100 ETH hard cap, 5% per-wallet cap in the demo, 8h epochs, Treasury fee destination and Uniswap as the venue. Numerical reward/escrow plans and open funding risks are in Launch Preparation.`,
  },
  {
    slug: "tokenomics", title: "Tokenomics and emissions", category: "Protocol", summary: "0.001 ETH target, initial escrow ceiling, reward budgets and withdrawal fees.",
    body: `## Target and epochs
1 SEX targets 0.001 ETH. An 8-hour epoch may expand only above a proposed 1.03× TWAP threshold with a MAXIMUM 1.50% of genuinely circulating SEX per epoch. This is a cap, NOT a promised return. 0.97× is the proposed contraction threshold, but bond purchases remain closed.

## Numerical testnet baseline, not a funded contract
Maximum initial SEX issuance: 31,500 into restrictive escrow, earmarked 17,500 for SEX/WETH liquidity, 9,000 for SEX/USDC liquidity and up to 5,000 for Genesis rewards. Unused escrow SEX must be burned at finalization by audited rules. SEX already sold from an open pool cannot be clawed back. Exclude locked escrow/vesting from circulating supply before calculating expansion.
Successful 14-day Genesis: min(5,000, 100 × ETH-equivalent funding) SEX rewards across 42 eight-hour epochs, pool weights 32/24/16/18/10. 60% available at successful close, 40% vested over 30 days. At the 10 ETH minimum: 1,000 SEX rewards. At 100 ETH: 5,000 SEX rewards. Failure means ZERO rewards. Founder funding of the initial ETH/USDC sides of each market has not been arranged: no real launch can proceed without it.
PUSSYSHARE hard cap: 70,000; propose 1,000 initial liquidity shares and 69,000 emitted to LP farms over 1,095 days AFTER successful Genesis. About 63.014 shares/day or 21.005 shares per eight-hour epoch, with a proposed 60% SEX/WETH and 40% PUSSYSHARE/WETH farm allocation. Share price has no target or guaranteed value.

## Locks and fees
Pleasure Palace share withdrawals require 6 epochs (48h). SEX reward claims require 3 epochs (24h). The proposed share exit fee is 6% at hour 48, 3% at hour 72 and 0% at hour 96; claims can reset timers. Genesis exit fee declines from 10% to 0 across seven days. Fees go 100% to the Treasury wallet, in the asset actually collected; no automatic swap. Failed-Genesis refunds must be fee-free.

## Why an 8h epoch or 31,500 initial mint does not guarantee a peg
At the target, 31,500 SEX have a notional value of 31.5 ETH. A 10 ETH Genesis minimum is NOT 31.5 ETH in reserves. Pool token value can collapse, and escrow is not ETH collateral. The supply reserve cannot be released at the operator's discretion. These are BASELINE figures pending testnet simulations, funding, oracle design and independent audit.`,
  },
  {
    slug: "genesis", title: "Genesis pools and failure refunds", category: "Launch", summary: "Five proposed pools, 10–100 ETH equivalent, 5% cap and an unimplemented refund requirement.",
    body: `## Five proposed pools
SEX/WETH (32% reward weight, min 4/max 35 ETH equivalent), PUSSYSHARE/WETH (24%, 2/25), USDC/SEX (16%, 1.5/18), PONS/WETH (18%, 1.5/15), and WETH single-asset deposits (10%, 1/7). All caps require verifiable ETH-equivalent prices, not raw LP amounts. PONS is a third-party asset and not a Robinhood token.

## A bootstrap dependency
You cannot require users to deposit SEX/WETH or SHARE/WETH LP before those tokens and the pools exist. The numerical seed model assumes the founder funds ETH/USDC sides of initial pools and restricted SEX/SHARE escrow supplies the token sides. That funding, pool initialization, oracle maturity and concentration risks are not resolved. Founder-owned seed liquidity must not be misrepresented as independent third-party funding toward the 10 ETH soft cap.

## If Genesis fails
At the deadline, if global ETH-equivalent funding is below 10 ETH OR ANY pool minimum is missed, there must be ZERO rewards and an unconditional fee-free claim of each original deposited asset/LP unit by its owner. This is not a guaranteed refund of its prior ETH market value: LP composition may change. The user-initiated claim needs no operator approval. It does not yet exist in GenesisPool.sol. No real deposits may be opened until it does.

## Market choice
Uniswap is the reference venue by aggregated spot volume in a dated DefiLlama snapshot. V2 LPs are the initial ERC-20-compatible proposal, even though v2 itself is NOT the highest-volume Uniswap version. Existing PONS v3/v4 volumes do not create liquidity in a new PONS/WETH v2 pool. Verify every pool address and the true market depth.`,
  },
  {
    slug: "tomb-history", title: "Historical Tomb versus this design", category: "Research", summary: "Original Tomb locks and sell tax are distinct from Sex Tomb's new withdrawal fees.",
    body: `## Tomb's historical lock
Tomb documentation specified 6 epochs of 6h (36h) before TSHARE withdrawal and 3 epochs (18h) before TOMB reward claim. The historical Masonry code returned staked shares without this project's proposed percentage withdrawal fee.

## Separate Gatekeeper tax
Tomb's Gatekeeper was a TOMB sell tax, not a Masonry withdrawal penalty. The 6% share withdrawal fee and 10% Genesis exit fee here are NEW design decisions, not inherited Tomb protections.

## Source references
https://docs.tomb.com/faq-1
https://github.com/mentasuave01/tomb-finance-core/blob/master/Masonry/Masonry.sol`,
  },
  {
    slug: "security", title: "Security and audit blockers", category: "Security", summary: "Source code compilation is not an audit, and no real-money deployment exists.",
    body: `## Status
The 8 Solidity core files are PROTOTYPES. Token/Treasury mint authorization, real reward funding, LP ETH-equivalent caps, permissionless refunds and price-feed integration are missing. Deploy.s.sol deliberately reverts; do not remove that guard before independent review.

## No emergency button is live
Circuit breakers, operator pause and exceptional exits are PARKED ideas. The website intentionally disables these controls. A failed-Genesis refund is a distinct MANDATORY requirement, not an optional emergency button.

## Custody and design risks
The intended Treasury is controlled by a single private key. Loss, theft or misuse could move all Treasury assets. The Genesis website demos do not authenticate wallet ownership and provide no Sybil resistance. Uniswap v3 ERC-721 liquidity positions are not fungible ERC-20 LP units and cannot be deposited in the current GenesisPool prototype.

## Before real assets
Foundry fuzz/invariant tests, audited escrow and refund, deep price-feed validation, incident response, published contract addresses and independent legal review.`,
  },
  {
    slug: "governance", title: "Treasury and operational policy", category: "Operations", summary: "Manual Treasury spending on marketing and sustainability; centralized custody risk.",
    body: `## Single-key Treasury
100% of collected withdrawal fees are intended to reach one Treasury wallet. One private key controls that wallet; this is CENTRALIZED custody. Its address and all balances must be published before real deposits. Compromise or misuse could drain it.

## Spending policy
Marketing and protocol sustainability are the stated spending categories. Any decision to hold shares, trade SEX or deploy Treasury-owned liquidity is discretionary and must be explained publicly with asset, amount, recipient and transaction hash. No buyback or peg rescue is guaranteed. User LP deposits are returnable positions, not Treasury property.

## Website controls
The current proposal form is a DEMO and cannot vote, execute transactions or enable parked emergency features. Changing a deployed Treasury recipient would require a reviewed migration, not a hidden admin switch.`,
  },
  {
    slug: "disclaimer", title: "Risk disclaimer", category: "Legal", summary: "Total loss is possible; no guaranteed peg, active deposits or audited contracts.",
    body: `## VERY HIGH RISK — READ BEFORE PARTICIPATING
Sex Tomb is an experimental algorithmic target design. SEX is NOT an ETH-backed stablecoin. 1 SEX ≈ 0.001 ETH is a target, not a guaranteed price or redemption right. SEX, PUSSYSHARE and DICKBOND may become worthless. Impermanent loss, oracle manipulation, bad debt, code errors, thin liquidity and third-party assets are material risks.

## Centralized Treasury custody
The proposed Treasury wallet is controlled by ONE private key. Compromise, theft, loss or abuse of that key can result in loss of the assets it holds. Treasury may spend on marketing and sustainability at its discretion; these assets are not reserved as guaranteed collateral for users. The address is not published because no real deployment exists.

## Not live and not an investment offer
This website is an educational demo. No real funds are accepted; wallet strings and ETH-equivalent deposits entered here are unverified. The Solidity code is not integrated or audited and the deploy script is disabled. Genesis refund, funding, liquidity seed and reward distribution are NOT implemented onchain. No financial, investment or legal advice is provided.

## Independent identity
This project is NOT affiliated with Robinhood Markets, Robinhood Chain, Pons Labs or Tomb Finance. PONS is not an official Robinhood token. Review legal rules and contracts before any real-money launch. Adult-themed, non-explicit cartoon styling is intended for adults.`,
  },
];

export const LAUNCH_STEPS = [
  { stepNo: 1, phase: "Preparation", title: "Freeze the economic testnet baseline", duration: "Before testnet", detail: "Three tokens, 0.001 ETH SEX target, 8h epoch, 10/100 ETH-equivalent limits, five pools, 5% wallet cap and 100% Treasury fee routing. Draft initial SEX escrow ceiling 31,500 and PUSSYSHARE cap 70,000. The required ETH/USDC market seed and onchain escrow remain open blockers." },
  { stepNo: 2, phase: "Preparation", title: "Verify Uniswap v2 pairs and oracles", duration: "Before testnet deposits", detail: "Uniswap is the selected aggregated-volume venue; v2 LP ERC-20 is the farm proposal. Verify factory/router on both networks, WETH, SEX/USDC and PONS addresses, initial market depth, mature TWAP and independent pricing." },
  { stepNo: 3, phase: "Testnet design", title: "Implement a refundable Genesis coordinator", duration: "Before any funds", detail: "Track verified ETH-equivalent contributions, five pool minimums, global soft/hard caps and wallet limits. At the deadline, below the global minimum or any pool minimum: zero rewards, fee-free permissionless claim of the ORIGINAL token or LP units. A refund of prior ETH market value is not guaranteed." },
  { stepNo: 4, phase: "Testnet design", title: "Fund a restricted reward and market escrow", duration: "Before any funds", detail: "Enforce escrow release only for audited pair funding and up to 5,000 SEX reward distribution; burn unused escrow on finalization. Prove that all initial paired ETH/USDC has a legitimate source and that locked tokens are excluded from circulating-supply expansion." },
  { stepNo: 5, phase: "Genesis proposal", title: "Review fixed-budget referrals and farm emissions", duration: "14-day scenario", detail: "SEX rewards are 100 per verified ETH equivalent, max 5,000, 42 epochs with 60/40 liquid/vested split. PUSSYSHARE: 1,000 initial LP shares, 69,000 farm shares over three years after success. No additional referral mint. These are not funded onchain today." },
  { stepNo: 6, phase: "Testnet", title: "Verify Treasury and stress-test the system", duration: "Before mainnet", detail: "Publish Treasury address, custody risk and marketing/sustainability spend records. Fuzz locks, penalties, refunds, double claims, depeg, thin pool pricing and reward accounting with valueless test tokens on chain 46630." },
  { stepNo: 7, phase: "Security", title: "Independent audit and incident plan", duration: "Mandatory", detail: "Obtain an independent audit, legal review and public incident response. Pause, circuit breaker and exceptional exit buttons are parked, not operational. Do not advertise them as existing safeguards." },
  { stepNo: 8, phase: "Decision", title: "Publish a documented go/no-go", duration: "After all gates", detail: "Verify contracts and market addresses in a block explorer; publish risk, fee, escrow and refund policies. If any technical, legal or custody blocker remains open: no mainnet and no real-money Genesis." },
  { stepNo: 9, phase: "Future", title: "Review optional Treasury-owned strategies", duration: "Only after launch review", detail: "Only Treasury-owned assets could be considered for future DeFi yield after separate risk review. User LP principal is not Treasury revenue or investable capital." },
];

export const CONTRACT_SNIPPETS = [
  {
    name: "ReferralWeights.sol · relative weight (prototype)", language: "solidity",
    code: `// Educational excerpt: fixed reward budget, no referral mint.
uint256 public constant BONUS_BPS_PER_INVITEE = 100;
uint256 public constant MAX_BONUS_BPS = 1000;

function weight(address account, uint256 stake) public view returns (uint256) {
    uint256 bps = qualifiedCount[account] * BONUS_BPS_PER_INVITEE;
    if (bps > MAX_BONUS_BPS) bps = MAX_BONUS_BPS;
    return stake + stake * bps / 10_000;
}
// reward = fixedPoolBudget * accountWeight / sumAllWeightsAtSnapshot;`,
  },
  {
    name: "Deploy.s.sol · deliberate safety guard", language: "solidity",
    code: `// Source prototypes are not integrated or audited.
contract Deploy is Script {
    error PrototypeNotReady();
    function run() external pure {
        revert PrototypeNotReady();
    }
}`,
  },
];

export const FAQ = [
  { q: "Is the old Tomb source public?", a: "Historical contracts are documented and mirrors exist, but verify the exact repository, source and license before reuse. The deployed Tomb system is not a safety certification for this project." },
  { q: "Does one SEX equal 0.001 ETH?", a: "It is a pricing TARGET only. There is no guaranteed redemption or ETH collateral. The market can trade below or above target permanently." },
  { q: "Why does the share withdrawal fee begin after a lock?", a: "The prototype bars withdrawal for 48h. If approved, a 100-share withdrawal at hour 48 returns 94 shares and routes 6 to Treasury; at hour 72 it returns 97 and routes 3; at hour 96 it returns all 100. Claims can reset the lock timers. This fee did not exist in Tomb's historical Masonry." },
  { q: "What happens if Genesis misses its minimum?", a: "The REQUIRED design is zero rewards and a fee-free, permissionless claim of 100% of the ORIGINAL deposited asset or LP units after the deadline. LP market value in ETH is not guaranteed. The prototype DOES NOT implement this yet; do not deposit real assets." },
  { q: "Do Uniswap LP swap fees go to the Treasury?", a: "Only if the Treasury actually owns LP tokens. User-owned/staked LP economic rights remain with users. V2 swap fees accrue inside pair reserves and the Uniswap protocol may separately take a fee; our Treasury does not receive that Uniswap cut." },
  { q: "Can I launch alone with this website?", a: "No. It is a demo and a testnet design baseline. Real-money launch requires paired market funding, verified oracles, actual escrow/refunds, extensive Foundry tests, independent audit and legal review. The planned single-key Treasury is an additional custody risk." },
];

export const ROOMS = [
  { name: "The Red Room", role: "Genesis", description: "Five proposed pools, 10–100 ETH-equivalent limits. No real deposits.", image: "/api/art/red-room.jpg" },
  { name: "The Pleasure Palace", role: "Share staking", description: "PUSSYSHARE staking and possible SEX expansion, pending funded and audited contracts.", image: "/api/art/after-hours.jpg" },
  { name: "The Bondage Chamber", role: "Bond concept", description: "DICKBOND is not offered publicly: redemption cannot be guaranteed.", image: "/api/art/room-moon.jpg" },
  { name: "The Afterparty", role: "Partner pool", description: "PONS/WETH is third-party risk, never the peg price source.", image: "/api/art/room-neon.jpg" },
  { name: "The Safe Word Vault", role: "Treasury", description: "Marketing and sustainability spending, one-key custody risk and public reporting.", image: "/api/art/room-velvet.jpg" },
];

export const REFERRAL_POLICY = {
  bonusBpsPerQualified: 100,
  maxBonusBps: 1000,
  note: "Each distinct referred wallet with a demo pledge adds 1% relative farm weight (maximum 10%) without increasing the fixed pool reward budget.",
  caution: "Unsigned demo addresses prove no wallet ownership. Never distribute real tokens from these records. Real launch requires signed wallets, actual qualified deposits and Sybil resistance.",
};

export const REFERRAL_DOC = {
  slug: "referral", title: "The Red List · fixed-budget referrals", category: "Genesis",
  summary: "1% relative weight per qualified invited wallet, up to 10%; no additional mint.",
  body: `## Demo mechanics
Generate a code for an address; an invitee may enter it before their first demo pledge. One invitee counts once after a pledge is recorded; no self-referral. An invited wallet is not authenticated in the demo, so this is not proof of genuine users.

## Fixed emission budget
For each pool: weight = stake × (1 + min(qualified invitees, 10) × 0.01). Individual reward = FIXED pool budget × weight / sum of all weights in the same pool. Referrals dilute other shares; they never create extra rewards. No real mint exists in the demo.

## Before a real Genesis
Signed wallet ownership, Sybil controls and an audited, immutable epoch snapshot are required. Rewards must come from the prefunded escrow, never from an operator-controlled faucet.`,
};

export const SOCIAL_KIT_DOC = {
  slug: "social-kit", title: "Pre-launch social kit", category: "Communications",
  summary: "Five downloadable graphics and English captions; no live-deposit or guaranteed-peg claims.",
  body: `## Scope
Download the X, square and portrait cards from Social Kit. The five branded PNG assets are part of the public site; caption drafts are copyable. The tagline "Before the peg, the proof" is a commitment to testnet and review, NOT proof that an audit has occurred.

## Publishing guardrails
Describe Sex Tomb as an independent concept under preparation. Never suggest that a real-money Genesis, claim, redemption, APR or audited contracts exist today. State that 0.001 ETH is a target, not a guarantee. Include very-high-risk and Robinhood Markets non-affiliation notices. Do not direct anyone to deposit or sign transactions.

## Further editing
Editorial rules and filenames are in SOCIAL_KIT.md. All captions should be reviewed for applicable advertising and financial promotion law before publication.`,
};

DOCUMENTS.push(REFERRAL_DOC, SNAKE_RESEARCH_DOC, FUTURE_YIELD_DOC, LP_FEES_DOC, LAUNCH_READINESS_DOC, SOCIAL_KIT_DOC);
