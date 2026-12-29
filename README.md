# DECO Veil Payroll — BNB Privacy Hackathon starter

Confidential payroll for the **Zama — Confidential Onchain Finance** track ($10,000 cUSDT, up to 5 winners), BNB Smart Chain **testnet (97)**.
Deadline **2027-01-15 23:59 UTC / 2027-01-16 06:59 GMT+7**. Status: **starter built, not submitted**. X thread + 3-min video still needed from deco personally before any submission.

## What is real today
- `src/commitment.js` — SHA-256 amount commitments with random salt, constant-time verify.
- `src/payroll.js` — batch ledger; public view exposes recipient + commitment only, never amount/salt.
- `src/rpc.js` — read-only BSC testnet chain/block check (`npm run status`).
- `contracts/DecoVeilPayroll.sol` — commitment registry (employer adds, recipient marks claimed).
- `app/` — static demo creating commitments in-browser via WebCrypto.
- Tests: `npm test` (node:test, no dependencies).

## Honest limits / next steps
- Hash commitments hide amounts but cannot compute on them. Zama track next step: replace commitments with FHE `euint64` encrypted amounts via Zama Protocol on BSC testnet, deploy + verify, wire frontend decryption for recipient only.
- No mainnet, no real funds, no prize/KYC promise. Payout KYC is not stated on hackathon/Zama pages, but HackQuest privacy policy reserves KYC/KYB if required for payouts — if demanded at prize time, deco's no-KYC rule means forfeit/skip.

## Links
- HackQuest: https://www.hackquest.io/hackathons/BNB-Privacy-Hackathon
- BNB Chain blog: https://www.bnbchain.org/en/blog/introducing-the-bnb-chain-privacy-hackathon-with-65-000-in-base-prizes
- Zama track: https://www.zama.org/post/zama-developer-program-mainnet-season-6-build-confidential-finance-on-bnb-chain
- Built with Muse (https://muse.ai, invite code 3TPA8I)

## FHE upgrade (2026-12-30, DEPLOYED BSC testnet + decrypt proven)
- `contracts/DecoVeilPayrollFHE.sol` — `ZamaBscConfig` (`@fhevm/solidity@0.14.9`, npm `next`), amounts `euint64`,
  `FHE.fromExternal(enc, inputProof)`, ACL `allowThis`+`allow(employer)`+`allow(recipient)`, encrypted batch
  total via `FHE.add`, recipient-only auditor grant + claim flag. Compiles: solc 0.8.28 viaIR/cancun,
  deployed size 2,509 bytes (`npm run compile`).
- `src/fhe-config.js` — BSC testnet Zama host contracts + relayer `https://relayer.testnet.zama.org`,
  protocolId 10001, cUSDCMock ERC-7984 address (settlement NOT wired yet).
- **Deployed 2026-12-30 04:09 GMT+7**: contract `0x5f1dF574015C9D044b4C9Ef658cD55aFcC13D783`
  https://testnet.bscscan.com/address/0x5f1dF574015C9D044b4C9Ef658cD55aFcC13D783
  deploy tx https://testnet.bscscan.com/tx/0xa9b0c666400224699cc4d2e7c7f3221b15043a5cad2c16135410f24f1f6df4df
  block 151370974, gasUsed 671,676 @0.1 gwei, code 2,509B, protocolId 10001, employer burner.
  Faucet funding 0.0005 tBNB each burner/quest; burner left 0.0003910779, quest 0.0005.
- **Encrypted entry proven**: SDK `@fhevm/sdk@0.14.10` bscTestnet encrypt euint64 123456,
  addEntry recipient quest `0x49a2E10221b2e3D25225cDbf489Ab728854a36a2`
  tx https://testnet.bscscan.com/tx/0xd9e705ba8269a0bcd8f65214a57c14ffe22948f73c38ff20abd63e38a3391691
  gasUsed 417,545, handle `0xb3cf4db3eabf6e96ae5001c166f640c4d39521dfd50000000000000000610500`,
  recipient relayer user-decrypt returned **uint64 123456**. Results: `results.json`.
  Scripts: `scripts/deploy-from-keystore.mjs`, `scripts/add-entry-decrypt.mjs`, `scripts/decrypt-entry.mjs`.
- Tests 3/3: 2 commitment + 1 clear-text ACL model (labelled mock, not real FHE).
- Pending: wire cUSDCMock settlement → frontend decrypt UI → HackQuest/X/video (deco). NOT submitted.
