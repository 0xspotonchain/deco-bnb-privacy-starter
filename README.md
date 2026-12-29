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
