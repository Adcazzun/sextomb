# Sex Tomb — specification and experimental contract prototypes

**NOT DEPLOYABLE. NOT AUDITED. DO NOT SEND FUNDS.**

The Next.js app is an off-chain PostgreSQL simulator; wallet addresses and ETH-equivalent LP values are unverified text. No real deposits, NFT sales or buybacks exist. `script/Deploy.s.sol` deliberately reverts.

## Current specification

- Peg target: **1 SEX = 0.001 ETH**, algorithmic and **not collateralized**.
- Fixed 8-hour epochs: withdraw $PUSSYSHARE after 6 epochs = **48h**; claim $SEX rewards after 3 epochs = **24h**. Prototype resets both timers on stake/reward claim.
- Proposed Masonry fee: **6% at hour 48**, **3% at hour 72**, **0% at hour 96** (linear decline over 48h after unlock). The entire fee is charged on withdrawn **$PUSSYSHARE**, never on $SEX rewards.
- Genesis exit tax: **10% → 0 over 7 days**; separate from Masonry fee, same DAO destination.
- **100% of every collected fee to the immutable DAO Treasury wallet**, in the asset collected (share or LP). `PenaltyRouter` is a token-aware routing prototype, not a swapper. A multisig can later manually acquire $PUSSYSHARE, swap into $SEX if useful for the peg, or pursue another publicly disclosed use. **No automated buyback, no dedicated 70% reserve, no guaranteed peg support.** DAO discretion introduces custody/governance risk; require publicly identified multisig, transaction reporting and legal/security review.
- Genesis soft cap 10 ETH equivalent / hard cap 100 ETH equivalent. Five pools with min 4/2/1.5/1.5/1 and max 35/25/18/15/7 ETH equivalents. Wallet cap **5% of each pool maximum** (20 distinct wallets needed to fill a pool). Raw LP units in Solidity are **NOT** ETH equivalents: an audited pricing oracle is a blocker before any real launch.
- Referral +1% relative weight per distinct qualified invitee (max +10%), fixed reward budget. No new token or new emissions.
- NFT artwork preview only. NFT sale, royalty and boost postponed.

## Build and tests

```bash
node tests/compile-contracts.mjs
npx tsx --test tests/referrals.test.ts tests/locks.test.ts
```

Foundry contracts and experimental tests are in `contracts/core` and `contracts/test`. Foundry is not installed in this web preview; `forge test` has **not** been run here. To run it separately after installing Foundry, forge-std and OpenZeppelin remappings: `forge test -vvv`. Successful `solc` compilation or JS tests are **not** a security audit.

## Blockers before any testnet with funds

1. Treasury/token circular mint permissions, genesis supply, epoch and reward accounting must be designed and independently audited.
2. GenesisPool prototype caps raw LP units, NOT ETH-equivalent value; implement robust oracle valuation across LPs and USDC before enforcing real 10/100 ETH limits.
3. PenaltyRouter must be configured only by reviewed DAO multisig. Test all ERC20 variants (fee-on-transfer, callbacks, reentrancy), source authorization and emergency flows. DAO wallet is immutable here; changing it later requires a reviewed migration rather than a hidden admin edit.
4. Masonry prototype checkpoints reward debt. Audit reward-reserve accounting, time boundaries, claims resetting lock timers and all withdrawal edge cases.
5. Integrate ReferralWeights with real pool deposits and signatures, anti-Sybil and fixed-budget snapshots.
6. Build/test Uniswap V3 TWAP + independent feed, liveness and circuit breakers. Any **manual** treasury swap still needs price checks, slippage policy and public execution reporting; it is not guaranteed to restore peg.
7. Multisig 3/5, formal governance, incident response, independent audit, full fuzz/invariant tests, legal review, verification on Blockscout and testnet validation are mandatory before mainnet.

## Historical distinction

Tomb's [FAQ](https://docs.tomb.com/faq-1) describes 6 epochs of 6h = 36h to withdraw TSHARE and 3 epochs = 18h to claim TOMB. The historical [Masonry](https://github.com/mentasuave01/tomb-finance-core/blob/master/Masonry/Masonry.sol) and [GenesisRewardPool](https://github.com/mentasuave01/tomb-finance-core/blob/master/TombGenesisRewardPool/TombGenesisRewardPool.sol) sources examined returned deposited principal without the proposed Sex Tomb withdrawal fees. The Gatekeeper sell tax was a separate trading mechanism. Sex Tomb's 6% declining fee and genesis exit tax are **new proposed rules**.
