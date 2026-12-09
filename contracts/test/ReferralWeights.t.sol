// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

import {Test} from "forge-std/Test.sol";
import {ReferralWeights} from "../core/ReferralWeights.sol";

contract ReferralWeightsTest is Test {
    ReferralWeights registry;
    address alice = address(0xA11CE);
    address bob = address(0xB0B);
    address carol = address(0xCA20);
    bytes32 code = keccak256("alice-red-list");

    function setUp() public {
        registry = new ReferralWeights();
        registry.authorizePool(address(this), true);
        vm.prank(alice);
        registry.register(code);
    }

    function test_OneQualifiedInviteAddsOnePercentWithoutMint() public {
        vm.prank(bob);
        registry.link(code);
        registry.qualify(bob);
        assertEq(registry.qualifiedCount(alice), 1);
        assertEq(registry.weight(alice, 100 ether), 101 ether);
        assertEq(registry.weight(carol, 100 ether), 100 ether);
        uint256 poolBudget = 100 ether;
        uint256 a = registry.share(poolBudget, 101 ether, 201 ether);
        uint256 c = registry.share(poolBudget, 100 ether, 201 ether);
        assertLe(a + c, poolBudget); // remainder stays unallocated due to integer rounding
    }

    function test_SelfReferralIsRejected() public {
        vm.prank(alice);
        vm.expectRevert(ReferralWeights.SelfReferral.selector);
        registry.link(code);
    }

    function test_QualificationRequiresAuthorizedPool() public {
        vm.prank(bob);
        registry.link(code);
        vm.prank(carol);
        vm.expectRevert(ReferralWeights.NotAuthorized.selector);
        registry.qualify(bob);
    }

    function test_CannotQualifyTwice() public {
        vm.prank(bob);
        registry.link(code);
        registry.qualify(bob);
        vm.expectRevert(ReferralWeights.AlreadyLinked.selector);
        registry.qualify(bob);
    }

    function test_BonusCapsAtTenPercent() public {
        for (uint160 i = 1; i <= 20; i++) {
            address invitee = address(i + 0x10000);
            vm.prank(invitee);
            registry.link(code);
            registry.qualify(invitee);
        }
        assertEq(registry.weight(alice, 100 ether), 110 ether);
    }
}
