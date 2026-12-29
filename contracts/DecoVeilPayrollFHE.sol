// SPDX-License-Identifier: MIT
pragma solidity ^0.8.27;
import {FHE, euint64, externalEuint64} from "@fhevm/solidity/lib/FHE.sol";
import {ZamaBscConfig} from "@fhevm/solidity/config/ZamaConfig.sol";

/// @title DECO Veil Payroll FHE — confidential payroll ledger, BSC testnet (97)
/// @notice Amounts are euint64 ciphertext handles. Chain sees batch/recipient/claimed only.
/// @dev Employer encrypts client-side (@fhevm/sdk bscTestnet, relayer testnet) bound to
///      (this contract, employer); FHE.fromExternal verifies the ZK input proof onchain.
///      ACL: contract + employer + recipient can decrypt an entry; batch total: contract+employer.
///      Settlement in cUSDCMock (ERC-7984) is NOT wired yet — this is the encrypted ledger layer.
contract DecoVeilPayrollFHE is ZamaBscConfig {
    address public immutable employer;
    struct Entry { address recipient; euint64 amount; bool claimed; }
    mapping(bytes32 => Entry[]) private batches;
    mapping(bytes32 => euint64) private batchTotal;
    event BatchEntry(bytes32 indexed batchId, uint256 index, address indexed recipient, bytes32 amountHandle);
    event Claimed(bytes32 indexed batchId, uint256 index, address indexed recipient);
    error OnlyEmployer(); error OnlyRecipient(); error BadEntry(); error AlreadyClaimed();
    constructor() { employer = msg.sender; }

    function addEntry(bytes32 batchId, address recipient, externalEuint64 encAmount, bytes calldata inputProof) external {
        if (msg.sender != employer) revert OnlyEmployer();
        if (recipient == address(0) || batchId == bytes32(0)) revert BadEntry();
        euint64 amount = FHE.fromExternal(encAmount, inputProof);
        FHE.allowThis(amount); FHE.allow(amount, employer); FHE.allow(amount, recipient);
        uint256 index = batches[batchId].length;
        batches[batchId].push(Entry(recipient, amount, false));
        euint64 total = index == 0 ? amount : FHE.add(batchTotal[batchId], amount);
        batchTotal[batchId] = total;
        FHE.allowThis(total); FHE.allow(total, employer);
        emit BatchEntry(batchId, index, recipient, euint64.unwrap(amount));
    }
    function entryCount(bytes32 batchId) external view returns (uint256) { return batches[batchId].length; }
    function entryHandle(bytes32 batchId, uint256 i) external view returns (address recipient, bytes32 amountHandle, bool claimed) {
        Entry storage e = batches[batchId][i];
        return (e.recipient, euint64.unwrap(e.amount), e.claimed);
    }
    function totalHandle(bytes32 batchId) external view returns (bytes32) { return euint64.unwrap(batchTotal[batchId]); }
    /// @notice Recipient selectively discloses own entry to an auditor (ACL grant, no plaintext).
    function grantAuditor(bytes32 batchId, uint256 i, address auditor) external {
        Entry storage e = batches[batchId][i];
        if (msg.sender != e.recipient) revert OnlyRecipient();
        if (auditor == address(0)) revert BadEntry();
        FHE.allow(e.amount, auditor);
    }
    function markClaimed(bytes32 batchId, uint256 i) external {
        Entry storage e = batches[batchId][i];
        if (msg.sender != e.recipient) revert OnlyRecipient();
        if (e.claimed) revert AlreadyClaimed();
        e.claimed = true; emit Claimed(batchId, i, msg.sender);
    }
}
