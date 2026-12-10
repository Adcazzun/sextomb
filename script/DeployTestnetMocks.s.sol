// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

import {Script, console2} from "forge-std/Script.sol";
import {TestSexToken, TestPussyShareToken} from "../contracts/testnet/TestTokens.sol";

/**
 * @notice TESTNET ONLY deployment helper for valueless mock tokens.
 * @dev This script is NOT run by the website and must never be used with a
 *      mainnet key. It reverts unless the connected chain is Robinhood testnet
 *      (46630). Broadcasting still requires an explicit operator command and a
 *      burner PRIVATE_KEY supplied outside source control.
 */
contract DeployTestnetMocks is Script {
    error WrongChain(uint256 chainId);

    function run() external returns (address sex, address share) {
        if (block.chainid != 46630) revert WrongChain(block.chainid);
        uint256 pk = vm.envUint("PRIVATE_KEY");
        vm.startBroadcast(pk);
        sex = address(new TestSexToken());
        share = address(new TestPussyShareToken());
        vm.stopBroadcast();
        console2.log("TESTNET tSEX", sex);
        console2.log("TESTNET tSHARE", share);
    }
}
