// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

/**
 * @title SexBond ($SEXBOND) — SEXTOMB BOND
 * @notice Erede di TBOND: si acquista bruciando $SEX sotto il peg.
 * @dev FIX VULN-04: emissione solo in contrazione; il riscatto è disciplinato
 *      dal Treasury (surplus reale + debt ceiling), non da questo token.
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
