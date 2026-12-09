// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

/**
 * @title RevenueSplitter
 * @notice Destina il ricavato della vendita NFT:
 *         45% liquidità permanente (LP bruciato) · 25% audit & bug bounty ·
 *         20% buffer di stabilizzazione · 10% team con vesting 12 mesi.
 * @dev La quota team è l'unica vestita e non è ritirabile prima dello scadere.
 */
contract RevenueSplitter {
    uint256 public constant LP_BPS = 4500;
    uint256 public constant AUDIT_BPS = 2500;
    uint256 public constant BUFFER_BPS = 2000;
    uint256 public constant TEAM_BPS = 1000;
    uint256 public constant VESTING = 365 days;

    address public immutable governance;
    address public lpTreasury;
    address public auditFund;
    address public stabilization;
    address public team;

    uint256 public teamAccrued;
    uint256 public vestingStart;

    error NotGovernance();
    error NotTeam();
    error VestingNotStarted();
    error NothingVested();

    event Distributed(uint256 amount);

    constructor(address _governance, address _team) {
        governance = _governance;
        team = _team;
    }

    function setRecipients(address _lp, address _audit, address _buffer) external {
        if (msg.sender != governance) revert NotGovernance();
        lpTreasury = _lp;
        auditFund = _audit;
        stabilization = _buffer;
    }

    receive() external payable {
        distribute();
    }

    function distribute() public payable {
        uint256 amount = msg.value;
        if (vestingStart == 0) vestingStart = block.timestamp;
        uint256 toTeam = (amount * TEAM_BPS) / 10_000;
        uint256 toLp = (amount * LP_BPS) / 10_000;
        uint256 toAudit = (amount * AUDIT_BPS) / 10_000;
        uint256 toBuffer = amount - toTeam - toLp - toAudit;

        teamAccrued += toTeam;
        if (toLp > 0) _pay(lpTreasury, toLp);
        if (toAudit > 0) _pay(auditFund, toAudit);
        if (toBuffer > 0) _pay(stabilization, toBuffer);
        emit Distributed(amount);
    }

    function vestedTeam() public view returns (uint256) {
        if (vestingStart == 0) return 0;
        return (teamAccrued * (block.timestamp - vestingStart)) / VESTING;
    }

    function claimTeam() external {
        if (msg.sender != team) revert NotTeam();
        if (vestingStart == 0) revert VestingNotStarted();
        uint256 claimable = vestedTeam();
        if (claimable == 0) revert NothingVested();
        teamAccrued -= claimable;
        vestingStart = block.timestamp;
        _pay(team, claimable);
    }

    function _pay(address to, uint256 amount) internal {
        (bool ok, ) = to.call{value: amount}("");
        require(ok, "payment failed");
    }
}
