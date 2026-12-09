// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

/**
 * @title SextombToken ($SEX)
 * @notice Token a peg algoritmico, erede di TOMB.
 * @dev FIX VULN-01: nessuna sell tax (Gatekeeper), nessun transfer hook,
 *      nessun meccanismo aggirabile lato token. La stabilizzazione vive nel Treasury.
 *      FIX VULN-02: il rapporto di peg è una costante immutabile, non settabile.
 */
import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";

contract SextombToken is ERC20 {
    /// @notice 1 SEX = 0.001 ETH — fissato al deploy, immutabile
    uint256 public constant PEG_RATIO = 0.001 ether;

    address public immutable minter; // Treasury
    address public immutable burner; // Treasury (bond burn)

    error NotMinter();
    error NotBurner();

    modifier onlyMinter() {
        if (msg.sender != minter) revert NotMinter();
        _;
    }

    constructor(address _minter, address _burner) ERC20("SEXTOMB", "SEX") {
        minter = _minter;
        burner = _burner;
    }

    function mint(address to, uint256 amount) external onlyMinter {
        _mint(to, amount);
    }

    function burn(uint256 amount) external {
        _burn(msg.sender, amount);
    }

    function burnFrom(address from, uint256 amount) external {
        if (msg.sender != burner) revert NotBurner();
        _burn(from, amount);
    }

    /// @notice prezzo target in wei per 1 SEX
    function targetPriceWei() external pure returns (uint256) {
        return PEG_RATIO;
    }
}
