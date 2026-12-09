export const SNAKE_REVENUE_STREAMS = [
  {
    title: "1. User-paid PSM fee in S",
    mechanism: "When users harvest gSNAKE from Forests, a fee in base asset S goes to Snake's treasury instead of being minted as SNAKE.",
    caveat: "It is a transfer from existing users, not money created for free. Snake pages cite both 15% and 30% in different places; verify current onchain settings.",
    source: "https://snake-finance.gitbook.io/snake-finance-docs/unique-features/peg-stability-module-psm",
  },
  {
    title: "2. LP strategies on Shadow",
    mechanism: "Snake describes putting user LP into Shadow DEX gauges and earning xSHADOW incentives and trading-related rewards.",
    caveat: "Third-party contract exposure, illiquid rewards, voter incentives, conversion costs and LP losses must be deducted before calling this net revenue.",
    source: "https://snake-finance.gitbook.io/snake-finance-docs/unique-features/lp-assets-rehypothecation-lpr",
  },
  {
    title: "3. Sonic-specific fee monetization",
    mechanism: "Sonic offers eligible applications a share of chain transaction fees; Snake has discussed it as a potential source.",
    caveat: "We have not verified Snake's actual receipts. A Sonic incentive must NOT be assumed to exist on Robinhood Chain.",
    source: "https://snakeonsonic.medium.com/snake-finance-path-ahead-7eeca1932fc9",
  },
] as const;

export const SNAKE_INSIGHTS = [
  {
    title: "Revenue-aware minting", sourceLabel: "Snake · Dynamic Nest Emissions",
    sourceUrl: "https://snake-finance.gitbook.io/snake-finance-docs/unique-features/dynamic-nest-emissions-dne",
    status: "Research only", verdict: "STUDY",
    summary: "Snake describes expansion linked to peg and Treasury inflows rather than above-peg price alone.",
    sexTomb: "Keep the 1.50% maximum as a testnet ceiling, and stress-test a SECOND limit based on genuinely realized new ETH revenue. No revenue could mean no illustrative mint.",
    warning: "This would not collateralize the existing SEX supply or guarantee ETH redemption. It is not implemented in Treasury.sol.",
  },
  {
    title: "Income beyond token printing", sourceLabel: "Snake · Peg Stability Module",
    sourceUrl: "https://snake-finance.gitbook.io/snake-finance-docs/unique-features/peg-stability-module-psm",
    status: "Avoid additional fees at launch", verdict: "DO NOT COPY FEES",
    summary: "Snake charges a claim fee denominated in the reference asset to bring non-minted assets into its treasury.",
    sexTomb: "Sex Tomb already specifies share and Genesis withdrawal fees. These may arrive as shares/LP units, not liquid ETH. Publish actual assets and net realized revenue before claiming extra backing.",
    warning: "Snake documents show 15% in Overview and 30% in PSM/Forests. Do not copy either rate or add a second fee without live data and legal review.",
  },
  {
    title: "Verifiable Treasury reporting", sourceLabel: "Snake · Treasury Management",
    sourceUrl: "https://snake-finance.gitbook.io/snake-finance-docs/information/treasury-management",
    status: "Priority before deposits", verdict: "HIGH PRIORITY",
    summary: "Snake publishes contract addresses and reserve reporting. Transparency is a feature even without automated trading.",
    sexTomb: "Publish the Treasury address, single-key custody risk, asset-by-asset balances, documented marketing/sustainability spending and onchain transaction references.",
    warning: "The Sex Tomb console shows demo pledges, not verified chain balances. Do not call them live reserves.",
  },
  {
    title: "Redemption needs locked reserves", sourceLabel: "Snake · Redeeming",
    sourceUrl: "https://snake-finance.gitbook.io/snake-finance-docs/protocol/redeeming",
    status: "Not at launch", verdict: "DEFER",
    summary: "Snake documents SNAKE-to-S redemption against PSM reserves.",
    sexTomb: "A SEX-to-ETH redemption would create ETH liabilities equal to redeemable SEX × 0.001 ETH, requiring restricted reserves and audited flow limits. Treasury discretionary spending cannot be called guaranteed backing.",
    warning: "Neither a market target nor operator-held assets entitle all SEX holders to ETH redemption.",
  },
  {
    title: "Avoid user LP reuse and public bonds", sourceLabel: "Snake · Features & Tokens",
    sourceUrl: "https://snake-finance.gitbook.io/snake-finance-docs/protocol/tokens",
    status: "Keep out of Genesis", verdict: "NOT FOR LAUNCH",
    summary: "Snake describes LP use in third-party farms and explicitly discourages public bond use even though a bond contract exists.",
    sexTomb: "Do not reuse returnable user LP principal in the 10–100 ETH Genesis. Keep DICKBOND purchases closed pending independently reviewed reserves and redemption.",
    warning: "Third-party strategies add custody and smart-contract risk. Do not copy the punitive burn of unclaimed rewards described in Snake documents.",
  },
] as const;

export const SNAKE_RESEARCH_DOC = {
  slug: "snake-study", title: "Snake Finance on Sonic · research", category: "Research",
  summary: "Useful mechanisms to study, and risky mechanics not suitable for Sex Tomb's small Genesis.",
  body: `## Sources and limits
Research is based on Snake's public account and official documentation. The longevity or TVL a team reports is NOT proof of peg safety or protocol security. Sex Tomb is independent from Snake Finance.

## Where does Snake's non-mint revenue come from?
1. User-paid PSM fees in S when harvesting share-token farm rewards. This is income beyond minting SNAKE, but from Snake's own participants, not an external free subsidy. Different documentation pages describe different historical percentages.
2. LP strategy rewards from Shadow: Snake says deposited LP is put into gauges, yielding xSHADOW, trading-linked incentives and voting-related rewards. Net liquid proceeds are smaller than quoted token valuations after bribes, costs, losses and liquidity limits.
3. Sonic FeeM: eligible apps may receive a share of chain transaction fees. We cannot attribute a verified amount to Snake, and Robinhood Chain cannot be assumed to pay the same rebate.
4. Additional investments of truly Treasury-owned assets are possible but subject to independent protocol, custody and loss risks.

## Gross flow versus profit
Net distributable revenue = realized external proceeds + collectible fees − bribes/incentives − operations − realized losses − user liabilities. Genesis principal and returnable user LP are LIABILITIES, not revenue. Newly minted SEX is not ETH income. Share/LP withdrawal fees reaching Sex Tomb's Treasury are not automatically liquid ETH.
Sources: https://snake-finance.gitbook.io/snake-finance-docs/unique-features/peg-stability-module-psm ; https://snake-finance.gitbook.io/snake-finance-docs/unique-features/lp-assets-rehypothecation-lpr ; https://snakeonsonic.medium.com/snake-finance-revenue-report-week-1-bd3efbea5412

## Dynamic emissions are worth stress-testing
Snake describes expansions linked to reserves and peg health. Its Nest documentation cites an historical maximum 0.85% per 6h epoch. Sex Tomb's present testnet ceiling is 1.50% per 8h epoch: maximum DAILY simple rates are 3.4% versus 4.5%, respectively, before compounding, not guaranteed actual emissions. An illustrative second revenue limit is in the simulator, NOT active policy. Example with 20,000 SEX supply: 1.50% ceiling is 300 SEX/epoch, nominal target value 0.3 ETH; with only 0.1 ETH of new realized net income, a revenue-constrained proposal would allow at most 100 SEX. This says nothing about backing of old supply.
Sources: https://snake-finance.gitbook.io/snake-finance-docs/protocol/nest and https://snake-finance.gitbook.io/snake-finance-docs/unique-features/dynamic-nest-emissions-dne

## Do not copy the entire stack
Snake's PSM pages disagree on 15% versus 30%; do not copy either as a Sex Tomb claim fee. User LP rehypothecation, unclaimed-reward burn and 1:1 redemption require deeper reserves, audits and user protections than this small project has. For a future Treasury dashboard, publish real addresses and transactions rather than off-chain demo figures.
Sources: https://snake-finance.gitbook.io/snake-finance-docs/unique-features/overview and https://snake-finance.gitbook.io/snake-finance-docs/protocol/tokens and https://snake-finance.gitbook.io/snake-finance-docs/protocol/redeeming`,
};
