// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

import {Script} from "forge-std/Script.sol";

/**
 * @notice INTENTIONALLY DISABLED. The contract prototypes compile but are not
 * interconnected, audited or safe to deploy. No transaction should be broadcast.
 *
 * Required before replacing this guard:
 * 1. Resolve immutable Treasury/token circular authorization; seed SEX genesis supply.
 * 2. Integrate ReferralWeights qualification into actual pool stake snapshots and
 *    distribute from a fixed pre-funded pool budget (no referral mint).
 * 3. Price LP and USDC deposits in ETH using robust oracles; cap 10/100 ETH globally.
 * 4. Integrate token-aware PenaltyRouter; do not mix LP and ETH balances.
 * 5. Implement reliable TWAP feeds, custody, payout accounting and multisig timelock.
 * 6. Fix legacy reward snapshot timing, verify epoch boundaries and de-peg handling.
 * 7. Remove/disable optional GenesisNFT; NFT sale is postponed until phase 2.
 * 8. Run Foundry invariant tests and independent audits, then testnet chain 46630.
 */
contract Deploy is Script {
    error PrototypeNotReady();

    function run() external pure {
        revert PrototypeNotReady();
    }
}
