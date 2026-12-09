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
 * 3. Verify Uniswap v2 LP ERC20 pair contracts and testnet addresses.
 * 4. Price LP/USDC deposits in ETH; enforce global caps 10/100 ETH and 5%/wallet.
 * 5. Add fee-free permissionless refunds if the Genesis minimum is not met.
 * 6. Review token-aware fee routing, Treasury single-key custody, reward accounting,
 *    TWAP feeds, epoch boundaries and de-peg behavior. Emergency controls are parked.
 * 7. Run Foundry invariant tests and independent audits, then testnet chain 46630.
 */
contract Deploy is Script {
    error PrototypeNotReady();

    function run() external pure {
        revert PrototypeNotReady();
    }
}
