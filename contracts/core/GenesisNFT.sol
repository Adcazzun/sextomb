// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

/**
 * @title GenesisNFT
 * @notice Collezione cinematografica non esplicita: prezzi per rarità, max 3 per wallet,
 *         royalty 5% (ERC2981), ricavato instradato al RevenueSplitter.
 * @dev FIX VULN-11: nessun contenuto esplicito, nessun claim di rendimento.
 */
import {ERC721} from "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import {ERC2981} from "@openzeppelin/contracts/token/common/ERC2981.sol";
import {RevenueSplitter} from "./RevenueSplitter.sol";

contract GenesisNFT is ERC721, ERC2981 {
    enum Tier {
        Common,
        Uncommon,
        Rare,
        Legendary
    }

    uint256[4] public prices = [0.008 ether, 0.025 ether, 0.08 ether, 0.25 ether];
    uint256 public constant MAX_PER_WALLET = 3;
    uint256 public constant ROYALTY_BPS = 500; // 5%
    uint256 public constant BOOST_CAP_BPS = 1200;

    RevenueSplitter public immutable splitter;
    uint256 public totalMinted;
    mapping(address => uint256) public minted;
    mapping(uint256 => Tier) public tierOf;
    mapping(uint256 => uint256) public boostBpsOf;

    uint256[4] public tierBoost = [120, 260, 420, 700];

    error MaxPerWallet();
    error WrongPrice();
    error TooManyHeld();

    constructor(address _splitter, address _royaltyReceiver)
        ERC721("SEX TOMB GENESIS REEL", "STGR")
    {
        splitter = RevenueSplitter(payable(_splitter));
        _setDefaultRoyalty(_royaltyReceiver, uint96(ROYALTY_BPS));
    }

    function mint(Tier t) external payable {
        if (minted[msg.sender] >= MAX_PER_WALLET) revert MaxPerWallet();
        if (msg.value != prices[uint256(t)]) revert WrongPrice();

        uint256 tokenId = ++totalMinted;
        tierOf[tokenId] = t;
        boostBpsOf[tokenId] = tierBoost[uint256(t)];
        minted[msg.sender] += 1;
        _safeMint(msg.sender, tokenId);

        // CEI: il ricavato va allo splitter (45% LP bruciato, 25% audit, 20% buffer, 10% team vestito)
        splitter.distribute{value: msg.value}();
    }

    /// @notice Boost complessivo di un wallet, con cap 1200 bps e diminishing returns
    function supportsInterface(bytes4 interfaceId) public view override(ERC721, ERC2981) returns (bool) {
        return super.supportsInterface(interfaceId);
    }

    function walletBoostBps(address user) external view returns (uint256 total, uint256 count) {
        // nota: in produzione indicizzare i token per owner; qui dimostrativo
        for (uint256 i = 1; i <= totalMinted; i++) {
            if (ownerOf(i) == user) {
                total += boostBpsOf[i];
                count++;
            }
        }
        if (total > 800) total = 800 + ((total - 800) * 60) / 100;
        if (total > BOOST_CAP_BPS) total = BOOST_CAP_BPS;
    }
}
