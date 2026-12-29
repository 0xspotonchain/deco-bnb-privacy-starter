// Recipient user-decrypt existing entry via Zama relayer. BSC testnet 97 only, keys in memory only.
import fs from "node:fs"; import { createRequire } from "node:module"; import { ethers } from "ethers";
import { createFhevmClient, initFhevmRuntime, setFhevmRuntimeConfig } from "@fhevm/sdk/ethers";
import { bscTestnet, sepolia } from "@fhevm/sdk/chains";
import { BSC_TESTNET } from "../src/config.js";
const require = createRequire(import.meta.url);
const { loadWallet: loadQuest } = require("../../quest-wallet/src/keystore.js");
const provider = new ethers.JsonRpcProvider(BSC_TESTNET.rpc);
if (Number((await provider.getNetwork()).chainId) !== 97) throw new Error("refusing non-97");
const results = JSON.parse(fs.readFileSync(new URL("../results.json", import.meta.url), "utf8"));
const quest = loadQuest().connect(provider);
setFhevmRuntimeConfig({ singleThread: true }); await initFhevmRuntime();
const fhevm = createFhevmClient({ provider, chain: bscTestnet, options: { keyVerification: { chain: sepolia, client: new ethers.JsonRpcProvider("https://ethereum-sepolia-rpc.publicnode.com") } } });
const transportKeyPair = await fhevm.generateTransportKeyPair();
const signedPermit = await fhevm.signDecryptionPermit({ contractAddresses: [results.contract],
  startTimestamp: Math.floor(Date.now()/1000)-60, durationSeconds: 86400,
  signerAddress: quest.address, signer: quest, transportKeyPair });
const d = await fhevm.decryptValue({ encryptedValue: results.amountHandle, contractAddress: results.contract, transportKeyPair, signedPermit });
console.log("keys", Object.keys(d), "type", d.type, "value", d.value?.toString(), "handle", d.handle, "fheType", d.fheType);
results.decrypted = { type: d.type ?? d.fheType, value: d.value?.toString() ?? null, handle: results.amountHandle };
fs.writeFileSync(new URL("../results.json", import.meta.url), JSON.stringify(results,null,2)+"\n");
console.log(JSON.stringify(results.decrypted));
