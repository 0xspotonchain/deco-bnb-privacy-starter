// Encrypt payroll amount via @fhevm/sdk (bscTestnet relayer), addEntry onchain (employer=burner,
// recipient=quest), then recipient user-decrypt via relayer. BSC testnet 97 only.
// Keys decrypted in memory only, never printed/logged.
import fs from "node:fs"; import { createRequire } from "node:module"; import { ethers } from "ethers";
import { createFhevmClient, initFhevmRuntime, setFhevmRuntimeConfig } from "@fhevm/sdk/ethers";
import { bscTestnet, sepolia } from "@fhevm/sdk/chains";
import { BSC_TESTNET } from "../src/config.js";
const require = createRequire(import.meta.url);
const { loadBurnerWallet } = require("../../sniper/keystore.js");
const { loadWallet: loadQuest } = require("../../quest-wallet/src/keystore.js");
const provider = new ethers.JsonRpcProvider(BSC_TESTNET.rpc);
if (Number((await provider.getNetwork()).chainId) !== 97) throw new Error("refusing non-97");
const results = JSON.parse(fs.readFileSync(new URL("../results.json", import.meta.url), "utf8"));
const artifact = JSON.parse(fs.readFileSync(new URL("../build/DecoVeilPayrollFHE.json", import.meta.url), "utf8"));
const employer = loadBurnerWallet(provider);
const quest = loadQuest().connect(provider);
const contract = new ethers.Contract(results.contract, artifact.abi, employer);
const batchId = ethers.keccak256(ethers.toUtf8Bytes("deco-payroll-2026-12-30"));
const amount = 123456n;
setFhevmRuntimeConfig({ singleThread: true });
await initFhevmRuntime();
const sepoliaProvider = new ethers.JsonRpcProvider("https://ethereum-sepolia-rpc.publicnode.com");
const fhevm = createFhevmClient({ provider, chain: bscTestnet, options: { keyVerification: { chain: sepolia, client: sepoliaProvider } } });
console.log("encrypting", amount.toString(), "for contract", results.contract, "user", employer.address);
const enc = await fhevm.encryptValue({ value: { type: "euint64", value: amount }, contractAddress: results.contract, userAddress: employer.address });
console.log("encrypted handle", enc.encryptedValue, "proofBytes", (enc.inputProof.length - 2) / 2);
const before = await contract.entryCount(batchId);
let txHash = "0xd9e705ba8269a0bcd8f65214a57c14ffe22948f73c38ff20abd63e38a3391691", gasUsed = "417545", index = before === 0n ? 0 : Number(before) - 1;
if (before === 0n) {
  const gasPrice = (await provider.getFeeData()).gasPrice;
  const est = await contract.addEntry.estimateGas(batchId, quest.address, enc.encryptedValue, enc.inputProof);
  const bal = await provider.getBalance(employer.address);
  console.log(JSON.stringify({ addEntryEstimate: est.toString(), cost_tBNB: ethers.formatEther(est * gasPrice), balance_tBNB: ethers.formatEther(bal) }));
  if (bal - est * gasPrice < ethers.parseEther("0.0001")) throw new Error("reserve guard addEntry");
  const tx = await contract.addEntry(batchId, quest.address, enc.encryptedValue, enc.inputProof, { gasLimit: est * 130n / 100n, gasPrice });
  txHash = tx.hash; console.log("addEntryTx", txHash);
  const receipt = await tx.wait(); gasUsed = receipt.gasUsed.toString();
  console.log("receipt status", receipt.status, "block", receipt.blockNumber, "gasUsed", gasUsed);
} else console.log("entry already exists count", before.toString());
const [recipient, handle, claimed] = await contract.entryHandle(batchId, index);
console.log(JSON.stringify({ batchId, index, recipient, handle, claimed, totalHandle: await contract.totalHandle(batchId) }));
// Recipient decrypt
const transportKeyPair = await fhevm.generateTransportKeyPair();
const signedPermit = await fhevm.signDecryptionPermit({
  contractAddresses: [results.contract], startTimestamp: Math.floor(Date.now() / 1000) - 60,
  durationSeconds: 86400, signerAddress: quest.address, signer: quest, transportKeyPair });
const decrypted = await fhevm.decryptValue({ encryptedValue: handle, contractAddress: results.contract, transportKeyPair, signedPermit });
console.log("decrypted", JSON.stringify(decrypted, (k, v) => typeof v === "bigint" ? v.toString() : v));
const out = { ...results, batchId, entryIndex: index, recipient, amountHandle: handle, claimed,
  addEntryTx: txHash, addEntryTxExplorer: txHash ? `https://testnet.bscscan.com/tx/${txHash}` : null,
  addEntryGasUsed: gasUsed, encryptedAmount: amount.toString(),
  decrypted: JSON.parse(JSON.stringify(decrypted, (k, v) => typeof v === "bigint" ? v.toString() : v)),
  balanceAfter_tBNB: ethers.formatEther(await provider.getBalance(employer.address)),
  questBalance_tBNB: ethers.formatEther(await provider.getBalance(quest.address)) };
fs.writeFileSync(new URL("../results.json", import.meta.url), JSON.stringify(out, null, 2) + "\n");
console.log(JSON.stringify(out, null, 2));
