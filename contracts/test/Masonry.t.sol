// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

import {Test} from "forge-std/Test.sol";
import {Masonry} from "../core/Masonry.sol";
import {PussyShare} from "../core/PussyShare.sol";
import {SextombToken} from "../core/SextombToken.sol";
import {PenaltyRouter} from "../core/PenaltyRouter.sol";

/// @notice Experimental tests: 8h epoch, 6-epoch 48h share lock, 3-epoch 24h reward lock.
contract MasonryTest is Test {
    Masonry masonry;
    PussyShare share;
    SextombToken sex;
    PenaltyRouter router;
    address alice = address(0xA11CE);
    address bob = address(0xB0B);

    function setUp() public {
        router = new PenaltyRouter(address(this));
        share = new PussyShare();
        sex = new SextombToken(address(this), address(this));
        masonry = new Masonry(share, sex, router);
        router.setCallerAsset(address(masonry), address(share));
        share.mint(alice, 200 ether);
        share.mint(bob, 200 ether);
        vm.prank(alice);
        share.approve(address(masonry), type(uint256).max);
        vm.prank(bob);
        share.approve(address(masonry), type(uint256).max);
        sex.mint(address(masonry), 1_000 ether);
    }

    function test_EpochAndLockDurations() public {
        assertEq(masonry.EPOCH(), 8 hours);
        assertEq(masonry.SHARE_LOCK_EPOCHS(), 6);
        assertEq(masonry.REWARD_LOCK_EPOCHS(), 3);
        assertEq(masonry.SHARE_LOCK(), 48 hours);
        assertEq(masonry.REWARD_LOCK(), 24 hours);
    }

    function test_ShareCannotWithdrawBefore48Hours() public {
        vm.prank(alice);
        masonry.stake(100 ether);
        skip(48 hours - 1);
        vm.prank(alice);
        vm.expectRevert(Masonry.StillLocked.selector);
        masonry.withdraw(100 ether);
        skip(1);
        vm.prank(alice);
        masonry.withdraw(100 ether);
        assertEq(share.balanceOf(alice), 194 ether); // hypothetical 6% after unlock
    }

    function test_LateStakerCannotEarnEarlierEpoch() public {
        vm.prank(bob);
        masonry.stake(50 ether);
        skip(8 hours);
        masonry.beginEpoch(100 ether);
        vm.prank(alice);
        masonry.stake(50 ether);
        assertEq(masonry.pendingReward(alice), 0);
        assertEq(masonry.pendingReward(bob), 100 ether);
    }

    function test_RewardRequires24Hours_ClaimResetsWithdrawalClock() public {
        vm.prank(alice);
        masonry.stake(100 ether);
        skip(8 hours);
        masonry.beginEpoch(100 ether);
        skip(16 hours - 1);
        vm.prank(alice);
        vm.expectRevert(Masonry.RewardStillLocked.selector);
        masonry.claimReward();
        skip(1); // 24h after stake
        vm.prank(alice);
        masonry.claimReward();
        assertEq(sex.balanceOf(alice), 100 ether);
        skip(48 hours - 1);
        vm.prank(alice);
        vm.expectRevert(Masonry.StillLocked.selector); // claim reset both clocks
        masonry.withdraw(100 ether);
    }

    function test_PenaltyExampleAt48h54h60h() public {
        vm.prank(alice);
        masonry.stake(100 ether);
        skip(48 hours);
        assertEq(masonry.exitTaxBps(alice), 600); // 6 shares on 100
        skip(6 hours);
        assertEq(masonry.exitTaxBps(alice), 300); // 3 shares on 100
        skip(6 hours);
        assertEq(masonry.exitTaxBps(alice), 0);   // all 100 shares returned
    }

    function test_PenaltyRoutesAllSharesToTreasuryWallet() public {
        vm.prank(alice);
        masonry.stake(100 ether);
        skip(48 hours);
        vm.prank(alice);
        masonry.withdraw(100 ether);
        assertEq(share.balanceOf(router.treasury()), 6 ether);
        assertEq(share.balanceOf(address(router)), 0);
        // These are PUSSYSHARE units: no automatic ETH or SEX appears.
    }
}
