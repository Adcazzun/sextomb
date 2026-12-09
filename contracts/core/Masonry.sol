// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

/**
 * @notice Sex Tomb Pleasure Palace prototype. NOT audited or deployable.
 * @dev Proposed 8h epoch, 6-epoch (48h) share lock, 3-epoch (24h) reward lock.
 * Original Tomb used 6/3 epochs of 6h (36h/18h), WITHOUT a percentage fee.
 * Our proposed 6% -> 0 penalty from hour 48 to 96 is NEW, not inherited.
 * Reward-per-share checkpoint prevents a late staker claiming a prior epoch.
 * Claiming rewards resets both withdrawal and next reward-claim clocks.
 */
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import {PenaltyRouter} from "./PenaltyRouter.sol";

contract Masonry is ReentrancyGuard {
    using SafeERC20 for IERC20;

    uint256 public constant EPOCH = 8 hours;
    uint256 public constant SHARE_LOCK_EPOCHS = 6;
    uint256 public constant REWARD_LOCK_EPOCHS = 3;
    uint256 public constant SHARE_LOCK = SHARE_LOCK_EPOCHS * EPOCH;  // 48 hours
    uint256 public constant REWARD_LOCK = REWARD_LOCK_EPOCHS * EPOCH; // 24 hours
    uint256 public constant LOCK = SHARE_LOCK; // legacy test compatibility
    uint256 public constant DECAY = 48 hours;
    uint256 public constant PENALTY_START_BPS = 600; // 6% -> 0 from hour 48 to 96
    uint256 public constant LONG_STAKE = 30 days;
    uint256 private constant SCALE = 1e18;

    IERC20 public immutable share;       // $PUSSYSHARE
    IERC20 public immutable reward;      // $SEX
    PenaltyRouter public immutable penaltyRouter;
    address public immutable treasury;

    uint256 public totalStaked;
    uint256 public epochIndex;
    uint256 public accRewardPerShare;
    uint256 public lastEpochAt;
    uint256 public rewardReserve;

    struct Position {
        uint256 amount;
        uint256 stakedAt;
        uint256 rewardDebt;
        uint256 accrued;
    }
    mapping(address => Position) public positions;

    error StillLocked();
    error RewardStillLocked();
    error NothingStaked();
    error NoReward();
    error NotTreasury();
    error EpochNotElapsed();
    error InsufficientRewardFunding();

    event Staked(address indexed user, uint256 amount);
    event Withdrawn(address indexed user, uint256 amount, uint256 penalty);
    event RewardClaimed(address indexed user, uint256 amount);
    event EpochOpened(uint256 indexed epoch, uint256 allocated);

    constructor(IERC20 _share, IERC20 _reward, PenaltyRouter _router) {
        share = _share;
        reward = _reward;
        penaltyRouter = _router;
        treasury = msg.sender; // must be a timelocked treasury / multisig before any deployment
        lastEpochAt = block.timestamp;
    }

    function _checkpoint(Position storage p) internal {
        uint256 entitled = (p.amount * accRewardPerShare) / SCALE;
        if (entitled > p.rewardDebt) p.accrued += entitled - p.rewardDebt;
        p.rewardDebt = entitled;
    }

    /// @notice Caller must be the configured Treasury and have prefunded $SEX rewards.
    function beginEpoch(uint256 rewardAmount) external nonReentrant {
        if (msg.sender != treasury) revert NotTreasury();
        if (block.timestamp < lastEpochAt + EPOCH) revert EpochNotElapsed();
        if (totalStaked == 0 || rewardAmount == 0) revert NoReward();
        if (reward.balanceOf(address(this)) < rewardReserve + rewardAmount) revert InsufficientRewardFunding();
        lastEpochAt = block.timestamp;
        epochIndex += 1;
        rewardReserve += rewardAmount;
        accRewardPerShare += (rewardAmount * SCALE) / totalStaked;
        emit EpochOpened(epochIndex, rewardAmount);
    }

    function stake(uint256 amount) external nonReentrant {
        if (amount == 0) revert NothingStaked();
        Position storage p = positions[msg.sender];
        _checkpoint(p); // existing stake receives earlier epochs; new stake does not
        p.amount += amount;
        p.stakedAt = block.timestamp; // restarts both timers on interaction
        p.rewardDebt = (p.amount * accRewardPerShare) / SCALE;
        totalStaked += amount;
        share.safeTransferFrom(msg.sender, address(this), amount);
        emit Staked(msg.sender, amount);
    }

    function pendingReward(address user) public view returns (uint256) {
        Position storage p = positions[user];
        uint256 entitled = (p.amount * accRewardPerShare) / SCALE;
        return p.accrued + (entitled > p.rewardDebt ? entitled - p.rewardDebt : 0);
    }

    function claimReward() external nonReentrant {
        Position storage p = positions[msg.sender];
        if (block.timestamp < p.stakedAt + REWARD_LOCK) revert RewardStillLocked();
        _checkpoint(p);
        uint256 due = p.accrued;
        if (due == 0) revert NoReward();
        p.accrued = 0;
        p.stakedAt = block.timestamp; // Tomb-style: claiming resets both timers
        rewardReserve -= due;
        reward.safeTransfer(msg.sender, due);
        emit RewardClaimed(msg.sender, due);
    }

    /** Proposed share withdrawal fee in the prototype, not an original Tomb mechanism. */
    function exitTaxBps(address user) public view returns (uint256) {
        Position storage p = positions[user];
        if (p.amount == 0) return 0;
        uint256 held = block.timestamp - p.stakedAt;
        if (held < SHARE_LOCK) return 0; // withdrawal blocked, fee not payable
        if (held >= SHARE_LOCK + DECAY) return 0;
        return (PENALTY_START_BPS * (SHARE_LOCK + DECAY - held)) / DECAY;
    }

    function withdraw(uint256 amount) external nonReentrant {
        Position storage p = positions[msg.sender];
        if (amount == 0 || p.amount < amount) revert NothingStaked();
        if (block.timestamp < p.stakedAt + SHARE_LOCK) revert StillLocked();
        _checkpoint(p);
        uint256 penalty = (amount * exitTaxBps(msg.sender)) / 10_000;
        p.amount -= amount;
        p.rewardDebt = (p.amount * accRewardPerShare) / SCALE;
        p.stakedAt = block.timestamp; // if still staked, both timers reset
        totalStaked -= amount;

        if (penalty > 0) {
            // Experimental token-aware routing NOT integrated or audited; deploy is blocked.
            share.safeTransfer(address(penaltyRouter), penalty);
            penaltyRouter.recordPenalty(address(share), penalty);
        }
        share.safeTransfer(msg.sender, amount - penalty);
        emit Withdrawn(msg.sender, amount, penalty);
    }

    function isLongStaker(address user) external view returns (bool) {
        Position storage p = positions[user];
        return p.amount > 0 && block.timestamp - p.stakedAt >= LONG_STAKE;
    }
}
