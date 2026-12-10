export const DEX_DECISION = {
  venue: "Uniswap",
  lpVersion: "Uniswap v2 · fungible ERC-20 LP",
  mainnetChainId: 4663,
  testnetChainId: 46630,
  factoryMainnet: "0x8bceaa40b9acdfaedf85adf4ff01f5ad6517937f",
  routerMainnet: "0x89e5db8b5aa49aa85ac63f691524311aeb649eba",
  testnetStatus: "Two candidate V2 pairs on chain 46630 passed code/router read-only checks; neither is source-verified on the testnet explorer. Primary candidate: factory 0xa0cec339C549BB10b9720744CdAfb15A21B085A9 (10,988 code bytes, 6 pairs), router 0xdd67C669F804e36F496Eb228a361A465a1DDDAac (17,944 bytes). Router factory() and WETH() resolve correctly. It is a third-party candidate, NOT an official Uniswap testnet deployment. Run node scripts/check-robinhood-testnet.mjs to repeat the check; no pool has been created.",
  volumeSnapshot: "DefiLlama, Dec 9, 2026: Uniswap ~$164.58M/24h vs Aero ~$42.31M/24h on Robinhood Chain (all Uniswap versions combined; rolling figures).",
  volumeSource: "https://defillama.com/dexs/chain/robinhood-chain",
  deploymentSource: "https://developers.uniswap.org/docs/protocols/v2/deployments",
  feeSource: "https://developers.uniswap.org/docs/get-started/concepts/fees",
  caveat: "Uniswap leads by aggregated venue volume in this dated snapshot. V2 is NOT its highest-volume version, and a new SEX pair has no guaranteed volume. V2 is chosen only for fungible ERC-20 LP compatibility. Verify factory/router, WETH, pair addresses, testnet support, liquidity and independent price oracles before funding anything.",
} as const;

export const PARKED_SWITCH_KEYS = ["circuit_breaker", "pausable_guardian", "emergency_withdraw_delay"] as const;

export const LAUNCH_GATES = [
  {
    code: "GATE-01", title: "Token mint, escrow and rewards", priority: "Technical blocker",
    current: "The numerical testnet baseline sets a 31,500 SEX maximum initial escrow and a 70,000 PUSSYSHARE cap; contracts still lack escrow restrictions, mint authority wiring and a secure bootstrap market. Deploy.s.sol deliberately reverts.",
    requirement: "Audit a locked escrow with one-time seeding rules, burn of UNUSED tokens, Treasury mint authorization, verified circulating-supply accounting, exact reward funding and 30-day vesting. Tokens sold from a live pool cannot be retroactively burned on Genesis failure.",
  },
  {
    code: "GATE-02", title: "Uniswap venue selected; v2 pairs unverified", priority: "Technical blocker",
    current: "Uniswap leads the cited aggregate DEX ranking. Two third-party V2 pairs exist on testnet 46630 and pass code/router checks; neither is source-verified on the explorer. The alternate factory runtime matches the official mainnet factory byte-for-byte, but provenance is still not endorsed.",
    requirement: "Resolve candidate provenance before use: both explorers records are unverified. Compare source/bytecode and pair pricing, then choose the primary candidate or deploy isolated test mocks.  Chain 46630 candidate: factory 0xa0cec339C549BB10b9720744CdAfb15A21B085A9, router 0xdd67C669F804e36F496Eb228a361A465a1DDDAac, WETH 0xFea12dfD7FA27BFf872AEA477f728099B1c71Bd4. Alternate factory 0x95891978Cb7b2f68Cf1DA5830255E559F829a828 (runtime matches official mainnet factory), router 0x2E6adBE62B09341c39274E64B0b45E2EB61DbfFB, WETH 0x7943e237c7f95da44e0301572d358911207852fa. Repeat with node scripts/check-robinhood-testnet.mjs. Do not reuse mainnet addresses on testnet."
  },
  {
    code: "GATE-03", title: "ETH-equivalent caps and failure refund", priority: "Technical blocker",
    current: "10/100 ETH caps, five pool minimums and the 5% wallet cap apply only to the demo. GenesisPool handles raw LP units, not verified ETH value. No global coordinator or failed-Genesis refund exists.",
    requirement: "Implement resistant asset valuation and global/per-pool caps. If the deadline passes without 10 ETH equivalent AND all pool minimums, each user must claim 100% of their ORIGINAL deposited asset or LP units permissionlessly, without withdrawal fee or rewards. LP market value in ETH cannot be guaranteed.",
  },
  {
    code: "GATE-04", title: "Peg market and pricing feeds", priority: "Technical blocker",
    current: "1 SEX ≈ 0.001 ETH is a target, not a redemption right. The SEX/WETH market and an independently verified secondary feed are not integrated.",
    requirement: "Use a mature TWAP for the actual chosen SEX market, minimum liquidity, freshness and independent validation. No expansion from empty or manipulable pools. Parked emergency controls must not be marketed as live safeguards.",
  },
  {
    code: "GATE-05", title: "Fixed-budget rewards and referrals", priority: "Technical blocker",
    current: "The model proposes 1,000–5,000 SEX Genesis rewards across 42 epochs and 69,000 PUSSYSHARE over three years AFTER Genesis. All figures are calculator specifications, not funded onchain reward pools.",
    requirement: "Implement real reward escrow, epoch snapshots, integer rounding, 60/40 payout and vesting, wallet signatures and anti-Sybil checks. Referral weights must dilute a fixed reward budget, never create additional token emissions.",
  },
  {
    code: "GATE-06", title: "Treasury custody and spending disclosure", priority: "Operational blocker",
    current: "100% of penalties would route to a Treasury wallet, but there is no published address or verified asset ledger. One person will control a single key rather than multi-party custody.",
    requirement: "Define and publish the wallet address, secure key custody and publicly itemized marketing/sustainability transactions. Disclose that theft, loss or misuse of the single key can drain Treasury assets. No promised buybacks.",
  },
  {
    code: "GATE-07", title: "Testnet and independent security review", priority: "Security blocker",
    current: "Core Solidity files compile and simulator tests run. Foundry invariant tests, external audit and incident response are unfinished; emergency buttons are parked and not operational.",
    requirement: "Exercise testnet 46630 with valueless tokens. Fuzz mint/refund/locks/oracle/reentrancy and verify all addresses on explorer. Publish an independent audit and a real incident-response procedure before any real deposits.",
  },
  {
    code: "GATE-08", title: "Legal review and go/no-go", priority: "Launch blocker",
    current: "Brand, adult-themed naming, Treasury discretion, rewards and token disclosures have not received documented legal review. The social kit is explicitly pre-launch.",
    requirement: "Publish reviewed risks, contract addresses, refund evidence, legal analysis, budget and audit. If any gate stays open: NO-GO. No APY, guaranteed peg or official Robinhood affiliation claims.",
  },
] as const;

export const FUTURE_YIELD_DOC = {
  slug: "future-yield", title: "Future development · DeFi yield on Treasury-owned assets", category: "Future development",
  summary: "Potential yield on Treasury-owned assets only, never on customer Genesis deposits.",
  body: `## Not a live feature
The Treasury may one day use some assets it actually owns to seek DeFi yield. There is no guaranteed return, approved strategy or active contract today. This is excluded from all reward, peg and backing estimates.

## Ownership comes first
Only assets legitimately transferred to the Treasury under the disclosed policy (such as withdrawal fees in PUSSYSHARE or LP units) and independently funded Treasury assets qualify. User-provided Genesis LP tokens are returnable user positions, NOT Treasury revenue or capital to reuse.

## Risk controls before any strategy
Publish the asset inventory, an investment policy, position size cap, withdrawal plan, third-party protocol audit and realized net revenue after incentives, costs, losses and liabilities. Treasury custody uses a single key in the current design: key loss, theft or misuse can remove Treasury funds. Neither LP units nor shares are instantly spendable ETH.

## Not at launch
No rehypothecation of user deposits during the small 10–100 ETH Genesis. Snake Finance's Shadow LP strategy is a research example, not an active Sex Tomb feature.
Source: https://snake-finance.gitbook.io/snake-finance-docs/unique-features/lp-assets-rehypothecation-lpr`,
};

export const LP_FEES_DOC = {
  slug: "lp-fees", title: "Who earns the Uniswap LP fees?", category: "Economics",
  summary: "LP swap fees belong to LP owners. Treasury earns them only on positions it actually owns.",
  body: `## Uniswap v2 swap fees
Traders pay a 0.30% swap fee to a v2 pool. According to Uniswap documentation, if the Uniswap protocol fee switch applies, 0.25% accrues to LPs and 0.05% goes to the UNISWAP protocol, not to Sex Tomb. If the switch is off, the full 0.30% accrues to LPs. Verify the actual factory feeTo and applicable configuration on Robinhood Chain before claiming any current rate. V2 fees grow in pool reserves; the LP holder benefits pro rata as the position value changes, not via an automatic ETH payout each trade.

## Treasury vs users
Users who own or have staked LP tokens retain the economic claim on their liquidity and underlying swap fees. Holding their LP token in a Genesis contract does NOT make those fees Treasury income. If the Treasury contributes its OWN liquidity and owns its LP tokens, it benefits proportionally. LP tokens received from a disclosed withdrawal fee become Treasury-owned, but their price and realized proceeds may fall.

## Illustrative math, not a yield prediction
Treasury fee value ≈ own share of the pool × pool swap volume × LP fee rate. At 5 ETH-equivalent DAILY volume, 10% genuine Treasury LP ownership and 0.25% LP fee, the gross notional share is 0.00125 ETH-equivalent/day. With 0% Treasury LP ownership it is ZERO even if the rest of Uniswap handles billions in volume. Impermanent loss, gas, pricing and thin liquidity can outweigh fees. Sex Tomb does not control Uniswap's protocol fee.

Sources: https://developers.uniswap.org/docs/get-started/concepts/fees and https://developers.uniswap.org/docs/protocols/protocol-fee/concepts/fees`,
};

export const LAUNCH_READINESS_DOC = {
  slug: "launch-readiness", title: "Launch preparation · Go/No-Go", category: "Launch",
  summary: "Numerical testnet baseline, venue choice, failure refunds and eight blockers before any real deposits.",
  body: `## Status: NOT READY TO DEPLOY
The website is an educational simulator. No wallets connect to working launch contracts. Deploy.s.sol intentionally reverts. A green web build is not a financial or security audit.

## Confirmed project decisions
Three tokens SEX, PUSSYSHARE and DICKBOND; 1 SEX ≈ 0.001 ETH is a TARGET, not a guarantee; 8-hour epochs, 10 ETH soft cap, 100 ETH hard cap, 5% of each pool maximum per wallet, five Genesis pools, and 100% of collected fees routed to Treasury. Treasury spending is intended for marketing and protocol sustainability, with public onchain reporting. Emergency controls are parked, not live.

## Chosen DEX venue
Uniswap led aggregated Robinhood Chain spot DEX volume in the DefiLlama snapshot dated Dec 9, 2026: about $164.58M/24h vs Aero $42.31M/24h. All Uniswap versions are counted. Its v2 version is NOT the largest by volume; v2 is proposed for fungible ERC-20 LP compatibility with the GenesisPool prototype. Official Robinhood Chain v2 factory and router are in the Uniswap deployments page. Robinhood testnet check: the published MAINNET v2 factory/router addresses return 0x code on chain 46630 and must not be reused there. A third-party V2 candidate pair was found and passed code/factory()/WETH() read-only checks (factory 0xa0cec339C549BB10b9720744CdAfb15A21B085A9; router 0xdd67C669F804e36F496Eb228a361A465a1DDDAac; WETH 0xFea12dfD7FA27BFf872AEA477f728099B1c71Bd4). Neither candidate is source-verified on the testnet explorer. An alternate factory runtime matches the official mainnet factory byte-for-byte, but that does not prove provenance. No candidate is accepted yet. Run: node scripts/check-robinhood-testnet.mjs
Sources: https://defillama.com/dexs/chain/robinhood-chain and https://developers.uniswap.org/docs/protocols/v2/deployments

## Numerical Genesis baseline — NOT funded or audited
One-time initial SEX mint CEILING: 31,500 SEX into restricted escrow. Reserve up to 17,500 SEX for SEX/WETH liquidity, up to 9,000 SEX for SEX/USDC liquidity and at most 5,000 SEX for 14-day Genesis rewards (42 eight-hour epochs). At target and 50/50 v2 pair valuation, the 4 ETH minimum SEX/WETH pool needs 2,000 SEX paired with 2 ETH; the 1.5 ETH minimum SEX/USDC pool needs 750 SEX paired with USDC worth 0.75 ETH. These market seeds must be funded and locked transparently BEFORE expecting users to deposit those LP tokens. Source, custody and funding of the paired ETH/USDC are UNRESOLVED. Unused escrow tokens must be burned by audited rules after finalization; tokens already sold into a live pool cannot be clawed back or burned on failure.
Genesis rewards if all five minimums and global 10 ETH soft cap are met: min(5,000, 100 × verified ETH-equivalent funds raised) SEX. 10 ETH → 1,000 reward SEX; 100 ETH → 5,000 reward SEX. Pool weights 32/24/16/18/10. 60% available at successful close and 40% linearly vested over 30 days. No rewards when campaign fails. The complete 31,500 SEX is minted into escrow upfront in this MODEL, but locked/vested tokens must be EXCLUDED from the circulating supply used to calculate the 1.50% maximum monetary expansion. No expansion before successful Genesis, mature oracle and above-peg TWAP. At the 10 ETH minimum, an illustrative 2,750 SEX pair seed + 600 liquid reward yields 3,350 circulating SEX and a conditional max expansion of 50.25 SEX per 8h. At the 100 ETH hard cap: 26,500 seed + 3,000 liquid reward = 29,500 circulating, conditional max expansion 442.5 SEX per 8h. These are ceilings, NOT promised yields, and they can dilute holders.
PUSSYSHARE cap: 70,000. Draft one-time initial 1,000-share liquidity seed with no team allocation; remaining 69,000 farm emissions over 1,095 days AFTER Genesis = ~63.014 shares/day or ~21.005 shares per 8-hour epoch, with a proposed 60% to SEX/WETH LP farmers and 40% to PUSSYSHARE/WETH LP farmers. Share price has no peg and cannot be assumed from SEX price. All these rules need an audited emission/vesting contract and a viable initial liquidity source.

## Failure refunds — requirement, NOT implemented
At the deadline, if global funding is below 10 ETH equivalent OR any pool minimum is unmet: ZERO rewards and 100% of each original deposited token/LP unit claimable by its owner, fee-free, without team permission. An EVM contract cannot push to unlimited wallets in one transaction: users must be able to claim permissionlessly (or bounded keeper batches). Refund of original LP UNITS is not a refund of the original ETH market value; SEX pools might have moved in price. The existing prototype lacks the global coordinator and refund code: DO NOT ACCEPT REAL FUNDS.

## Treasury and emergency status
The proposed Treasury is controlled by one private key, not multi-party custody. Theft, loss or misuse could remove all Treasury assets. Publish the address, balances and marketing/sustainability spending before any funds are accepted. Emergency pause/exit buttons are deliberately parked and non-operational; do not market them as active protections.

## Next implementation sprint
Verify Uniswap v2 factory/router and LP pair contracts on testnet 46630; solve seed funding and escrow; build valuation and refund contracts; integrate Treasury/oracles/reward funding/referral authentication; perform Foundry fuzz/invariant tests and independent audit; obtain legal review. Any open gate means NO-GO for real deposits.

## Five pool thresholds
Pool minimums 4 + 2 + 1.5 + 1.5 + 1 = 10 ETH equivalent; maximums 35 + 25 + 18 + 15 + 7 = 100. A 5% per-pool cap needs at least 20 distinct wallets to fill a pool, but cannot prevent Sybil accounts. PostgreSQL demo pledges do not prove onchain liquidity.`,
};
