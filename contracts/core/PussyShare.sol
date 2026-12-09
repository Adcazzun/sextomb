// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

/**
 * @title PussyShare ($PUSSYSHARE)
 * @notice Erede di TSHARE: share di governance, incassa l'espansione nella Masonry.
 * @dev FIX VULN-06: cap rigido 70.000, mint disabilitato oltre il cap.
 */
import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";

contract PussyShare is ERC20 {
    uint256 public constant MAX_SUPPLY = 70_000 ether;

    address public minter; // GenesisRewardPool / TShareRewardPool
    address public governance;

    error CapExceeded();
    error NotMinter();
    error NotGovernance();

    constructor() ERC20("PUSSYSHARE", "PUSSYSHARE") {
        governance = msg.sender;
    }

    function setMinter(address m) external {
        if (msg.sender != governance) revert NotGovernance();
        minter = m;
    }

    function mint(address to, uint256 amount) external {
        if (msg.sender != minter && msg.sender != governance) revert NotMinter();
        if (totalSupply() + amount > MAX_SUPPLY) revert CapExceeded();
        _mint(to, amount);
    }

    function burn(uint256 amount) external {
        _burn(msg.sender, amount);
    }
}
