// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";

/**
 * @notice Valueless Robinhood testnet fixtures only.
 * @dev Constructors and faucet revert on every chain except Robinhood testnet
 *      (46630) and a local Foundry/Anvil chain (31337). Never use on mainnet.
 */
abstract contract TestnetOnlyToken is ERC20 {
    uint256 public constant FAUCET_AMOUNT = 10_000 ether;
    error WrongChain(uint256 chainId);

    constructor(string memory name_, string memory symbol_, uint256 initialSupply) ERC20(name_, symbol_) {
        _requireTestChain();
        _mint(msg.sender, initialSupply);
    }

    function _requireTestChain() internal view {
        if (block.chainid != 46630 && block.chainid != 31337) revert WrongChain(block.chainid);
    }

    /// @notice Anyone may mint a bounded amount of valueless test tokens.
    function faucet() external {
        _requireTestChain();
        _mint(msg.sender, FAUCET_AMOUNT);
    }
}

contract TestSexToken is TestnetOnlyToken {
    constructor() TestnetOnlyToken("Sex Tomb Test SEX", "tSEX", 1_000_000 ether) {}
}

contract TestPussyShareToken is TestnetOnlyToken {
    constructor() TestnetOnlyToken("Sex Tomb Test Share", "tSHARE", 100_000 ether) {}
}
