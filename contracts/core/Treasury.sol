// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

/**
 * @title Treasury
 * @notice Monetary prototype: TWAP-based expansion/contraction, emission cap,
 *         two feeds, parked circuit breaker concept and bond debt ceiling.
 * @dev PROTOTYPE ONLY: mint authority, real circulating supply (escrow exclusion),
 *      oracle maturity, redemption and receipt accounting are NOT ready for deployment.
 *      Legacy pause code exists in source but is parked and not exposed in the UI.
 */
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import {SextombToken} from "./SextombToken.sol";
import {SexBond} from "./SexBond.sol";

interface IOracleFeed {
    /// @return price price in wei per SEX
    /// @return updatedAt observation timestamp
    function consult() external view returns (uint256 price, uint256 updatedAt);
}

contract Treasury is ReentrancyGuard {
    uint256 public constant PEG_RATIO = 0.001 ether;
    uint256 public constant EXPANSION_CAP_BPS = 150;          // 1.50% supply / epoch
    uint256 public constant EPOCH = 8 hours;
    uint256 public constant EXPANSION_THRESHOLD_BPS = 10300;  // 1.03x peg
    uint256 public constant CONTRACTION_THRESHOLD_BPS = 9700; // 0.97x peg
    uint256 public constant ORACLE_MAX_DEVIATION_BPS = 200;   // 2%
    uint256 public constant ORACLE_STALENESS = 10 minutes;
    uint256 public constant DEBT_CEILING_BPS = 500;           // 5% supply / epoch

    SextombToken public immutable sex;
    SexBond public immutable bond;
    IOracleFeed public immutable oraclePrimary;
    IOracleFeed public immutable oracleSecondary;

    address public governance;
    address public guardian; // legacy prototype only; no emergency UI or live guardian
    bool public paused;
    uint256 public lastEpoch;
    uint256 public surplusWei;      // bond redemption buffer
    uint256 public redeemedThisEpoch;

    error NotGovernance();
    error NotGuardian();
    error Paused();
    error StaleOracle();
    error OracleDivergence();
    error BelowExpansion();
    error AboveContraction();
    error ExpansionCap();
    error NoSurplus();
    error DebtCeiling();

    event Expansion(uint256 minted, uint256 twap);
    event BondPurchased(uint256 burnedSex, uint256 issuedBond);
    event BondRedeemed(uint256 burnedBond, uint256 paidWei);
    event PausedSet(bool paused);

    constructor(
        SextombToken _sex,
        SexBond _bond,
        IOracleFeed _primary,
        IOracleFeed _secondary
    ) {
        sex = _sex;
        bond = _bond;
        oraclePrimary = _primary;
        oracleSecondary = _secondary;
        governance = msg.sender;
    }

    function setPaused(bool p) external {
        if (msg.sender != guardian && msg.sender != governance) revert NotGuardian();
        paused = p;
        emit PausedSet(p);
    }

    function setGuardian(address g) external {
        if (msg.sender != governance) revert NotGovernance();
        guardian = g;
    }

    function consultTwap() public view returns (uint256 twap, uint256 updatedAt) {
        (uint256 p1, uint256 t1) = oraclePrimary.consult();
        (uint256 p2, uint256 t2) = oracleSecondary.consult();
        if (block.timestamp - t1 > ORACLE_STALENESS || block.timestamp - t2 > ORACLE_STALENESS) revert StaleOracle();
        uint256 diff = p1 > p2 ? p1 - p2 : p2 - p1;
        if ((diff * 10_000) / ((p1 + p2) / 2) > ORACLE_MAX_DEVIATION_BPS) revert OracleDivergence();
        return ((p1 + p2) / 2, t1 < t2 ? t1 : t2);
    }

    /// @notice Expansion epoch prototype: proposed distribution 80/15/5
    function epochExpand(address masonry) external nonReentrant {
        if (msg.sender != governance) revert NotGovernance();
        require(masonry != address(0), "missing recipient");
        if (paused) revert Paused();
        if (block.timestamp < lastEpoch + EPOCH) revert BelowExpansion();
        (uint256 twap, ) = consultTwap();
        if ((twap * 10_000) / PEG_RATIO < EXPANSION_THRESHOLD_BPS) revert BelowExpansion();

        uint256 mintAmount = (sex.totalSupply() * EXPANSION_CAP_BPS) / 10_000;
        if (mintAmount == 0) revert ExpansionCap();
        lastEpoch = block.timestamp;

        // Exactly mintAmount is created (not twice). The accounting of the
        // remaining Treasury portion and exclusion of locked Genesis escrow
        // from circulating supply still require integration and external audit.
        uint256 toMasonry = (mintAmount * 8000) / 10_000;
        sex.mint(masonry, toMasonry);
        sex.mint(address(this), mintAmount - toMasonry);
        emit Expansion(mintAmount, twap);
    }

    /// @notice Contraction prototype: burn SEX and issue bonds
    function buyBonds(uint256 sexAmount) external nonReentrant {
        if (paused) revert Paused();
        (uint256 twap, ) = consultTwap();
        if ((twap * 10_000) / PEG_RATIO > CONTRACTION_THRESHOLD_BPS) revert AboveContraction();
        uint256 issued = (sexAmount * PEG_RATIO) / twap; // sconto proporzionale allo scostamento
        sex.burnFrom(msg.sender, sexAmount);
        bond.issue(msg.sender, issued);
        emit BondPurchased(sexAmount, issued);
    }

    /// @notice Bond redemption requires realized surplus and debt ceiling (VULN-04)
    function redeemBonds(uint256 bondAmount, uint256 totalSupplySex) external nonReentrant {
        uint256 due = bondAmount + ((bondAmount * 15) / 100); // illustrative premium (not a validated decay formula)
        if (due > surplusWei) revert NoSurplus();
        if (redeemedThisEpoch + due > (totalSupplySex * DEBT_CEILING_BPS) / 10_000) revert DebtCeiling();
        surplusWei -= due;
        redeemedThisEpoch += due;
        bond.redeem(msg.sender, bondAmount);
        (bool ok, ) = msg.sender.call{value: due}("");
        require(ok, "payout failed");
        emit BondRedeemed(bondAmount, due);
    }

    function recordSurplus() external payable {
        surplusWei += msg.value;
    }

    receive() external payable {
        surplusWei += msg.value;
    }
}
