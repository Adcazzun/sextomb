# Sex Tomb · numerical testnet specification and Solidity prototypes

**NOT DEPLOYABLE. NOT AUDITED. DO NOT SEND FUNDS.** `script/Deploy.s.sol` intentionally reverts with `PrototypeNotReady`.

The Next.js app is an off-chain PostgreSQL simulator. Wallet addresses and ETH-equivalent LP amounts are unverified inputs. The contract sources do NOT form a functional launch stack.

## Three-token baseline

- **SEX:** targets 0.001 ETH, not collateralized. Proposed one-time initial escrow mint CEILING: **31,500 SEX**, divided into up to 17,500 for SEX/WETH pair seeding, up to 9,000 for SEX/USDC seeding and up to 5,000 for Genesis rewards. Escrow release rules, founder funding for the ETH/USDC legs, unused-token burns and actual circulating-supply accounting must be audited. A token sold to a third party cannot be clawed back on Genesis failure.
- **PUSSYSHARE:** 70,000 hard cap; 1,000 proposed initial market seed + 69,000 proposed linear farming emissions over 1,095 days after successful Genesis. ~63.014 shares/day, ~21.005 per eight-hour epoch; 60% SEX/WETH LP farm and 40% PUSSYSHARE/WETH LP farm proposed. No share price peg and no team mint proposed.
- **DICKBOND:** purely conceptual/high risk. Public bond sale must stay closed until reserve/redemption accounting and audit are complete.

## Genesis schedule and maximums

- Five pool minimum ETH-equivalents: 4 / 2 / 1.5 / 1.5 / 1 (sum 10). Maximums: 35 / 25 / 18 / 15 / 7 (sum 100). Max 5% of each pool maximum per wallet. These figures are **not enforced in ETH-equivalent terms onchain**: GenesisPool.sol currently counts raw LP units.
- Draft SEX reward budget after successful close: **min(5,000, 100 × verified ETH-equivalent funds raised)**. At 10 ETH = 1,000 SEX; at 100 ETH = 5,000 SEX. Duration 14 days = 42 eight-hour epochs; 60% available at successful close, 40% vested linearly for 30 days. Reward allocation weights 32/24/16/18/10 across the proposed five pools. This is a funding/model specification, NOT an implemented reward contract.
- Before any real deposits, prove where the initial paired ETH, USDC, PUSSYSHARE and PONS come from; founder-owned LP must not be counted as independent third-party soft-cap participation.
- Uniswap is selected by **aggregate** Robinhood Chain DEX volume in the dated DefiLlama snapshot. Uniswap v2 fungible ERC-20 LPs are proposed for GenesisPool compatibility, even though v2 is NOT Uniswap's highest-volume version. Verify mainnet/testnet factory, router, WETH and each pair. A brand's overall volume is not the volume of a new SEX market.

## Conditional expansion ceiling (never promised yield)

At the 10 ETH minimum, illustrative seed 2,000 SEX in SEX/WETH + 750 SEX in SEX/USDC + 600 liquid Genesis reward SEX = 3,350 SEX circulating (assuming target price and 50/50 v2 valuation). A MAXIMUM 1.50% expansion would be 50.25 SEX per eight-hour epoch **only if above-peg TWAP and all safeguards pass**. At the 100 ETH hard cap: 17,500 + 9,000 + 3,000 = 29,500 SEX circulating, conditional maximum expansion 442.5 SEX per epoch. Locked escrow and vested rewards MUST NOT be counted as circulating supply. These ceilings can dilute holders; they are not forecasts or a revenue source.

## Failure refund is a mandatory blocker

At deadline, if total verified funding is below 10 ETH equivalent OR any one pool minimum is missed, reward mint must be ZERO and users must be able to claim **100% of the original deposited token/LP units, fee-free, without operator approval**. A contract cannot push to unlimited users in one transaction. The LP units returned can be worth LESS ETH than when deposited. Refund and global coordinator are **not implemented**. NO REAL FUNDS until they are.

## LP swap fees are not automatic Treasury revenue

Uniswap v2 traders pay 0.30% per swap. If the protocol fee switch applies, LPs receive 0.25% and the **Uniswap** protocol receives 0.05%; if off, LPs receive 0.30%. Verify the actual factory setting on the chosen deployment. Fees accrue inside pair reserves and economically belong to LP owners pro rata. User-owned LP deposited in Genesis is **not Treasury-owned liquidity**. Treasury earns a share only if it owns LP positions or LP units legitimately transferred as disclosed fees. No swap volume in a new SEX pair is guaranteed. Sources: https://developers.uniswap.org/docs/get-started/concepts/fees and https://developers.uniswap.org/docs/protocols/protocol-fee/concepts/fees

## Custody and security

Treasury is proposed as a single-key wallet used for marketing and protocol sustainability. Key compromise/loss/misuse can remove all Treasury assets and is a material risk that must be disclosed to users. The 8-hour epoch design has a 48-hour share withdrawal lock, 24-hour reward claim lock and a proposed share fee declining 6%→0 between hours 48–96; Genesis exit fee declines 10%→0 over seven days. Collected fees are routed in kind to Treasury. Pauses, circuit breakers and extraordinary exit buttons remain **parked and non-operational**.

Build checks: `node tests/compile-contracts.mjs` and `npx tsx --test tests/*.test.ts`. Foundry tests in `contracts/test/` have **not** been run in this preview. Successful compilation is not an audit. Resolve mint authority, escrow/refund, asset valuation, mature TWAP, reward accounting, wallet authentication and legal review before testnet with real funds or mainnet.

## Testnet fixtures prepared (not deployed)

`contracts/testnet/TestTokens.sol` contains valueless `tSEX` and `tSHARE` fixtures. Their constructors and faucet revert unless `block.chainid` is Robinhood testnet (46630) or a local Foundry chain (31337). `script/DeployTestnetMocks.s.sol` is a separate testnet-only deployment helper and also reverts on any other chain. It has NOT been broadcast in this work. Robinhood testnet has two third-party V2 candidates under review; neither is source-verified on the testnet explorer, and no candidate is accepted as official. Repeat the read-only wiring check with `node scripts/check-robinhood-testnet.mjs`.

A local burner deployer at `0xbA15A8D60eA4a53A91478d92815F121ab0198f42` (public address only; its key lives in ignored `.env.testnet.local`) deployed the valueless fixtures on Robinhood testnet: tSEX `0x1B541680e16aD792Ff538D20d40bda8b02F155aD` and tSHARE `0x36E86c5D3304F7BbADa3C8521221b7428A1Ff941`. A first candidate-A pair `0x77d01C31b2a9e4Ae56052674f8B177088a474Bc6` was seeded with 1 tSEX + 0.001 test ETH. A subsequent rehearsal swapped 0.1 tSEX for WETH and withdrew 10% of the deployer's LP; both transactions confirmed and reserves were independently re-read (0.99 tSEX / 0.000818 WETH after the exercise). See `deployments/robinhood-testnet-mocks.json`, `deployments/robinhood-testnet-pair.json` and `deployments/robinhood-testnet-rehearsal.json`. These are rehearsal contracts only, not Sex Tomb tokens or a launch. Candidate DEX source remains unverified on the testnet explorer. Never send mainnet ETH to the burner and never share or commit its private key.
