// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;
/// @title DECO Veil Payroll — commitment registry starter (BSC testnet, chain 97)
/// @notice Public chain sees recipient + amount commitment only. Amount+salt revealed off-chain to recipient.
/// @dev Zama track next step: store FHE euint64 encrypted amounts via Zama Protocol instead of hash commitments.
contract DecoVeilPayroll {
    address public immutable employer;
    struct Entry { address recipient; bytes32 commitment; bool claimed; }
    mapping(bytes32 => Entry[]) private batches;
    event BatchEntry(bytes32 indexed batchId, address indexed recipient, bytes32 commitment);
    event Claimed(bytes32 indexed batchId, uint256 index, address indexed recipient);
    constructor(){ employer = msg.sender; }
    function addEntry(bytes32 batchId, address recipient, bytes32 commitment) external {
        require(msg.sender == employer, "only employer");
        require(recipient != address(0) && commitment != bytes32(0), "bad entry");
        batches[batchId].push(Entry(recipient, commitment, false));
        emit BatchEntry(batchId, recipient, commitment);
    }
    function entryCount(bytes32 batchId) external view returns (uint256){ return batches[batchId].length; }
    function getEntry(bytes32 batchId, uint256 i) external view returns (address, bytes32, bool){
        Entry memory e = batches[batchId][i]; return (e.recipient, e.commitment, e.claimed);
    }
    function markClaimed(bytes32 batchId, uint256 i) external {
        Entry storage e = batches[batchId][i];
        require(msg.sender == e.recipient, "only recipient");
        require(!e.claimed, "already claimed");
        e.claimed = true; emit Claimed(batchId, i, msg.sender);
    }
}
