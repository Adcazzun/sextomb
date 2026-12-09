// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

/**
 * @title GenesisPool
 * @notice Raccolta liquidità in genesis: 5 pool pesate, cap 5% per wallet (VULN-08),
 *         lock 24h, soglia minima/massima, exit tax 10% -> 0 in 7 giorni.
 * @dev FIX VULN-07: ReentrancyGuard + Checks-Effects-Interactions + SafeERC20.
 *      FIX VULN-08: wallet cap attivo e finestra di commit.
 */
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import {PenaltyRouter} from "./PenaltyRouter.sol";

contract GenesisPool is ReentrancyGuard {
    using SafeERC20 for IERC20;

    uint256 public constant LOCK = 24 hours;
    uint256 public constant WALLET_CAP_BPS = 500;       // 5% della pool
    uint256 public constant EXIT_TAX_START_BPS = 1000;  // 10% -> 0
    uint256 public constant EXIT_TAX_DECAY = 7 days;
    uint256 public constant MAX_BOOST_BPS = 0;          // NFT postponed: no live boost

    address public immutable operator;
    IERC20 public immutable lpToken;
    PenaltyRouter public immutable penaltyRouter;
    uint256 public immutable minEth;     // soglia minima per lanciare
    uint256 public immutable maxEth;     // tetto della pool
    uint256 public immutable walletCap;  // 5% di maxEth, raw LP units in this prototype

    uint256 public totalRaised;
    uint256 public startBlock;
    mapping(address => uint256) public userAmount;
    mapping(address => uint256) public userStakedAt;

    error BeforeStart();
    error PoolMaxReached();
    error WalletCapReached(uint256 cap);
    error StillLocked();
    error BoostCap();

    event Deposited(address indexed user, uint256 amount, uint256 boostBps);
    event Withdrawn(address indexed user, uint256 net, uint256 tax);

    constructor(IERC20 _lp, PenaltyRouter _router, uint256 _minEth, uint256 _maxEth) {
        require(_maxEth > _minEth && _minEth > 0, "invalid limits");
        operator = msg.sender;
        lpToken = _lp;
        penaltyRouter = _router;
        minEth = _minEth;
        maxEth = _maxEth;
        walletCap = (_maxEth * WALLET_CAP_BPS) / 10_000;
    }

    function open(uint256 _startBlock) external {
        require(msg.sender == operator, "not operator");
        require(startBlock == 0 && _startBlock > block.number, "opening must be future and once");
        startBlock = _startBlock;
    }

    function deposit(uint256 amount, uint256 boostBps) external nonReentrant {
        if (startBlock == 0 || block.number < startBlock) revert BeforeStart();
        if (boostBps > MAX_BOOST_BPS) revert BoostCap();
        if (totalRaised + amount > maxEth) revert PoolMaxReached();
        if (userAmount[msg.sender] + amount > walletCap) revert WalletCapReached(walletCap);

        // CEI
        userAmount[msg.sender] += amount;
        userStakedAt[msg.sender] = block.timestamp;
        totalRaised += amount;
        lpToken.safeTransferFrom(msg.sender, address(this), amount);
        emit Deposited(msg.sender, amount, boostBps);
    }

    /// @notice Exit tax decrescente: 10% -> 0 lineare in 7 giorni
    function exitTaxBps(address user) public view returns (uint256) {
        uint256 held = block.timestamp - userStakedAt[user];
        if (held >= EXIT_TAX_DECAY) return 0;
        return (EXIT_TAX_START_BPS * (EXIT_TAX_DECAY - held)) / EXIT_TAX_DECAY;
    }

    function withdraw(uint256 amount) external nonReentrant {
        if (block.timestamp - userStakedAt[msg.sender] < LOCK) revert StillLocked();
        uint256 tax = (amount * exitTaxBps(msg.sender)) / 10_000;
        uint256 net = amount - tax;

        userAmount[msg.sender] -= amount;
        totalRaised -= amount;
        userStakedAt[msg.sender] = block.timestamp;

        if (tax > 0) {
            // DAO escrow: 30% DAO, 70% reserved for future conditional $SEX buyback.
            lpToken.safeTransfer(address(penaltyRouter), tax);
            penaltyRouter.recordExitTax(address(lpToken), tax);
        }
        lpToken.safeTransfer(msg.sender, net);
        emit Withdrawn(msg.sender, net, tax);
    }

    /// @notice La genesis è lanciabile solo sopra la soglia minima
    function launchReady() external view returns (bool) {
        return totalRaised >= minEth;
    }

    function walletShareBps(address user) external view returns (uint256) {
        return (userAmount[user] * 10_000) / (maxEth == 0 ? 1 : maxEth);
    }
}
