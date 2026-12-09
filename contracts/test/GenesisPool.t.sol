// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

import {Test} from "forge-std/Test.sol";
import {GenesisPool} from "../core/GenesisPool.sol";
import {PenaltyRouter} from "../core/PenaltyRouter.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";

contract MockLP is IERC20 {
    string public name = "Mock LP";
    string public symbol = "MLP";
    uint8 public decimals = 18;
    uint256 public totalSupply;
    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;
    function mint(address to, uint256 a) external { balanceOf[to] += a; totalSupply += a; }
    function approve(address s, uint256 a) external returns (bool) { allowance[msg.sender][s] = a; return true; }
    function transfer(address to, uint256 a) external returns (bool) { balanceOf[msg.sender] -= a; balanceOf[to] += a; return true; }
    function transferFrom(address f, address to, uint256 a) external returns (bool) {
        allowance[f][msg.sender] -= a; balanceOf[f] -= a; balanceOf[to] += a; return true;
    }
}

/// @notice Prototype: raw LP units, NOT genuine ETH-equivalent oracle valuation.
contract GenesisPoolTest is Test {
    GenesisPool pool;
    MockLP lp;
    PenaltyRouter router;
    address whale = address(0x1234);
    address shrimp = address(0x5);

    function setUp() public {
        router = new PenaltyRouter(address(this));
        lp = new MockLP();
        pool = new GenesisPool(IERC20(address(lp)), router, 4 ether, 35 ether);
        router.setCallerAsset(address(pool), address(lp));
        pool.open(block.number + 1);
        vm.roll(block.number + 1);
        lp.mint(whale, 10 ether);
        lp.mint(shrimp, 10 ether);
        vm.prank(whale);
        lp.approve(address(pool), type(uint256).max);
        vm.prank(shrimp);
        lp.approve(address(pool), type(uint256).max);
    }

    function test_CapFivePercentOfPoolMax() public {
        assertEq(pool.WALLET_CAP_BPS(), 500);
        assertEq(pool.walletCap(), 1.75 ether);
        vm.prank(shrimp);
        pool.deposit(1.75 ether, 0);
        vm.prank(shrimp);
        vm.expectRevert(abi.encodeWithSelector(GenesisPool.WalletCapReached.selector, 1.75 ether));
        pool.deposit(0.01 ether, 0);
    }

    function test_LockAndExitTaxToDao() public {
        vm.prank(shrimp);
        pool.deposit(1 ether, 0);
        vm.prank(shrimp);
        vm.expectRevert(GenesisPool.StillLocked.selector);
        pool.withdraw(1 ether);
        skip(24 hours);
        uint256 expectedTax = (1 ether * pool.exitTaxBps(shrimp)) / 10_000;
        vm.prank(shrimp);
        pool.withdraw(1 ether);
        assertEq(lp.balanceOf(router.daoTreasury()), expectedTax);
        assertEq(lp.balanceOf(address(router)), 0);
    }

    function test_ExitTaxDecaysToZeroInSevenDays() public {
        vm.prank(shrimp);
        pool.deposit(1 ether, 0);
        assertEq(pool.exitTaxBps(shrimp), 1000);
        skip(3.5 days);
        assertEq(pool.exitTaxBps(shrimp), 500);
        skip(3.5 days);
        assertEq(pool.exitTaxBps(shrimp), 0);
    }

    function test_LaunchNeedsMinimum() public {
        assertFalse(pool.launchReady());
        vm.prank(shrimp);
        pool.deposit(1.75 ether, 0);
        assertFalse(pool.launchReady());
    }

    function test_NftBoostDisabled() public {
        vm.prank(shrimp);
        vm.expectRevert(GenesisPool.BoostCap.selector);
        pool.deposit(1 ether, 100);
    }
}
