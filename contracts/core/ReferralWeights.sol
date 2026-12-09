// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

/**
 * @notice Referral registry prototype. No token minting: the pool reward budget is fixed.
 * @dev One referral code / account, one referrer / invitee, no self-referrals.
 *      Only an authorized pool can qualify an invitee after verifying an actual deposit.
 *      Wallet-only identity cannot stop Sybil accounts. Not audited. Do not deploy.
 */
contract ReferralWeights {
    uint256 public constant BONUS_BPS_PER_INVITEE = 100; // +1% relative farming weight
    uint256 public constant MAX_BONUS_BPS = 1000;        // +10% maximum
    address public immutable admin;
    mapping(address => bool) public authorizedPool;
    mapping(bytes32 => address) public codeOwner;
    mapping(address => bytes32) public codeOf;
    mapping(address => address) public invitedBy;
    mapping(address => bool) public qualified;
    mapping(address => uint256) public qualifiedCount;

    error NotAuthorized();
    error InvalidCode();
    error AlreadyRegistered();
    error AlreadyLinked();
    error SelfReferral();

    constructor() { admin = msg.sender; }

    function authorizePool(address pool, bool allowed) external {
        if (msg.sender != admin) revert NotAuthorized();
        authorizedPool[pool] = allowed;
    }

    function register(bytes32 code) external {
        if (code == bytes32(0)) revert InvalidCode();
        if (codeOf[msg.sender] != bytes32(0) || codeOwner[code] != address(0)) revert AlreadyRegistered();
        codeOwner[code] = msg.sender;
        codeOf[msg.sender] = code;
    }

    /// @notice Call before the invitee's first stake. Pool must independently enforce first stake.
    function link(bytes32 code) external {
        address referrer = codeOwner[code];
        if (referrer == address(0)) revert InvalidCode();
        if (referrer == msg.sender) revert SelfReferral();
        if (invitedBy[msg.sender] != address(0)) revert AlreadyLinked();
        invitedBy[msg.sender] = referrer;
    }

    function qualify(address invitee) external {
        if (!authorizedPool[msg.sender]) revert NotAuthorized();
        if (qualified[invitee]) revert AlreadyLinked();
        address referrer = invitedBy[invitee];
        if (referrer == address(0)) revert InvalidCode();
        qualified[invitee] = true;
        qualifiedCount[referrer]++;
    }

    function weight(address account, uint256 stake) public view returns (uint256) {
        uint256 bonusBps = qualifiedCount[account] * BONUS_BPS_PER_INVITEE;
        if (bonusBps > MAX_BONUS_BPS) bonusBps = MAX_BONUS_BPS;
        return stake + (stake * bonusBps) / 10_000;
    }

    /**
     * @param fixedBudget Reward budget for this pool and epoch (never increases).
     * @param accountWeight Weight returned by weight(account, stake).
     * @param totalWeight Sum of ALL account weights in this pool at the snapshot.
     * @return claim Reward allocated from existing fixed budget.
     * @dev Call only with an immutable epoch snapshot; never trust caller-supplied
     *      totalWeight or accountWeight for production payouts.
     */
    function share(uint256 fixedBudget, uint256 accountWeight, uint256 totalWeight)
        external pure returns (uint256 claim)
    {
        if (totalWeight == 0) return 0;
        return (fixedBudget * accountWeight) / totalWeight;
    }
}
