// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

/**
 * @title SexBond ($SEXBOND) — SEXTOMB BOND
 * @notice TBOND-inspired concept: purchased by burning SEX below target.
 * @dev FIX VULN-04: issue only during contraction; redemption is controlled
 *      by the Treasury (real surplus + debt ceiling), not by this token.
 */
import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";

contract SexBond is ERC20 {
    address public immutable issuer; // Treasury

    error NotIssuer();

    constructor(address _issuer) ERC20("DICKBOND", "DICKBOND") {
        issuer = _issuer;
    }

    function issue(address to, uint256 amount) external {
        if (msg.sender != issuer) revert NotIssuer();
        _mint(to, amount);
    }

    function redeem(address from, uint256 amount) external {
        if (msg.sender != issuer) revert NotIssuer();
        _burn(from, amount);
    }
}
