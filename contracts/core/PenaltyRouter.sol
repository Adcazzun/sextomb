// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

/**
 * @title PenaltyRouter — prototype, NOT audited/deployed
 * @notice Routes 100% of each collected fee to one immutable Treasury wallet.
 *         $PUSSYSHARE and LP remain the asset received: no automatic swaps.
 * @dev The source transfers ERC20 to the router and calls recordPenalty/ExitTax
 *      in the same transaction. Only authorized sources can route their asset.
 */
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

contract PenaltyRouter is ReentrancyGuard {
    using SafeERC20 for IERC20;

    address public immutable treasury;
    mapping(address => address) public authorizedAsset; // source => exact asset

    error NotTreasury();
    error NotAuthorized();
    error InsufficientReceived();
    event RoutedToTreasury(address indexed source, address indexed asset, uint256 amount);

    constructor(address treasuryWallet) {
        require(treasuryWallet != address(0), "zero treasury");
        treasury = treasuryWallet;
    }

    function setCallerAsset(address caller, address asset) external {
        if (msg.sender != treasury) revert NotTreasury();
        require(caller != address(0) && asset != address(0), "zero address");
        authorizedAsset[caller] = asset;
    }

    function recordPenalty(address asset, uint256 amount) external nonReentrant {
        _route(asset, amount);
    }

    function recordExitTax(address asset, uint256 amount) external nonReentrant {
        _route(asset, amount);
    }

    function _route(address asset, uint256 amount) private {
        if (authorizedAsset[msg.sender] != asset || asset == address(0) || amount == 0) revert NotAuthorized();
        if (IERC20(asset).balanceOf(address(this)) < amount) revert InsufficientReceived();
        IERC20(asset).safeTransfer(treasury, amount);
        emit RoutedToTreasury(msg.sender, asset, amount);
    }
}
