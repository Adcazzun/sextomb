// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

import {Test} from "forge-std/Test.sol";
import {Treasury, IOracleFeed} from "../core/Treasury.sol";
import {SextombToken} from "../core/SextombToken.sol";
import {SexBond} from "../core/SexBond.sol";

/// @notice Feed oracolare manipolabile per i test (TWAP 30 min simulato).
contract MockFeed is IOracleFeed {
    uint256 public price = 0.001 ether;
    uint256 public updatedAt;

    function set(uint256 p) external {
        price = p;
        updatedAt = block.timestamp;
    }

    function consult() external view returns (uint256, uint256) {
        return (price, updatedAt);
    }
}

/// @notice Casi VULN-02 (oracle), VULN-03 (cap espansione), VULN-04 (debt ceiling bond).
contract TreasuryTest is Test {
    Treasury treasury;
    SextombToken sex;
    SexBond bond;
    MockFeed primary;
    MockFeed secondary;
    address masonry = address(0x1000);
    address holder = address(0x2000);

    function setUp() public {
        primary = new MockFeed();
        secondary = new MockFeed();
        sex = new SextombToken(address(this), address(this));
        bond = new SexBond(address(this));
        treasury = new Treasury(sex, bond, primary, secondary);
        treasury.setGuardian(address(this));
    }

    function test_PegIsImmutableAtPoint001Eth() public {
        assertEq(sex.PEG_RATIO(), 0.001 ether, "peg 1 SEX = 0.001 ETH");
        assertEq(sex.targetPriceWei(), 0.001 ether);
    }

    function test_StaleOracleReverts() public {
        primary.set(0.00105 ether);
        secondary.set(0.00105 ether);
        skip(1 hours);
        vm.expectRevert(Treasury.StaleOracle.selector);
        treasury.consultTwap();
    }

    function test_OracleDivergenceReverts() public {
        primary.set(0.001 ether);
        secondary.set(0.0011 ether); // +10% di divergenza
        vm.expectRevert(Treasury.OracleDivergence.selector);
        treasury.consultTwap();
    }

    function test_ExpansionRequiresPegAbove103() public {
        primary.set(0.001 ether);
        secondary.set(0.001 ether);
        skip(8 hours);
        vm.expectRevert(Treasury.BelowExpansion.selector);
        treasury.epochExpand(masonry);
    }

    function test_ExpansionIsCappedAt150Bps() public {
        primary.set(0.00105 ether);
        secondary.set(0.00105 ether);
        skip(8 hours);
        sex.mint(holder, 10_000 ether);
        uint256 supplyBefore = sex.totalSupply();
        treasury.epochExpand(masonry);
        uint256 minted = sex.totalSupply() - supplyBefore;
        assertLe(minted, (supplyBefore * 150) / 10_000, "cap 1,50% per epoch");
        assertGt(minted, 0, "mint occurs only above the threshold");
    }

    function test_PausedGuardianBlocksExpansion() public {
        primary.set(0.00105 ether);
        secondary.set(0.00105 ether);
        skip(8 hours);
        treasury.setPaused(true);
        vm.expectRevert(Treasury.Paused.selector);
        treasury.epochExpand(masonry);
    }

    function test_BondRedemptionRequiresSurplus() public {
        vm.deal(address(this), 2 ether);
        treasury.recordSurplus{value: 1 ether}();
        vm.expectRevert(Treasury.NoSurplus.selector);
        treasury.redeemBonds(2 ether, 1_000_000 ether);
    }

    function test_BondRedemptionRespectsDebtCeiling() public {
        vm.deal(address(this), 100 ether);
        treasury.recordSurplus{value: 100 ether}();
        // debt ceiling = 5% di una supply di 10 ETH = 0.5 ETH
        vm.expectRevert(Treasury.DebtCeiling.selector);
        treasury.redeemBonds(1 ether, 10 ether);
    }
}
