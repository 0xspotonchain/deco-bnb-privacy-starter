// Deploy DecoVeilPayrollFHE BSC TESTNET ONLY (97) from deco burner encrypted keystore.
// Key decrypted in memory only, never printed/logged/committed. Refuses other chains,
// unfunded deployer, or gas cost leaving <0.0002 tBNB reserve.
import fs from "node:fs"; import { createRequire } from "node:module"; import { ethers } from "ethers";
import { BSC_TESTNET } from "../src/config.js"; import { ZAMA_BSC_TESTNET } from "../src/fhe-config.js";
const require = createRequire(import.meta.url);
const { loadBurnerWallet } = require("../../sniper/keystore.js");
const provider = new ethers.JsonRpcProvider(BSC_TESTNET.rpc);
const net = await provider.getNetwork();
if (Number(net.chainId) !== 97) throw new Error(`refusing chain ${net.chainId}`);
for (const [n,a] of Object.entries(ZAMA_BSC_TESTNET.host)) {
  if (await provider.getCode(a) === "0x") throw new Error("host missing "+n);
}
const artifact = JSON.parse(fs.readFileSync(new URL("../build/DecoVeilPayrollFHE.json", import.meta.url),"utf8"));
const wallet = loadBurnerWallet(provider);
const bal = await provider.getBalance(wallet.address);
const gasPrice = (await provider.getFeeData()).gasPrice;
const est = await provider.estimateGas({ from: wallet.address, data: artifact.bytecode });
const cost = est * gasPrice;
console.log(JSON.stringify({deployer:wallet.address,balance_tBNB:ethers.formatEther(bal),gasPrice_gwei:ethers.formatUnits(gasPrice,"gwei"),estimate:est.toString(),cost_tBNB:ethers.formatEther(cost)}));
if (bal - cost < ethers.parseEther("0.0002")) throw new Error("reserve guard: would leave <0.0002 tBNB");
const factory = new ethers.ContractFactory(artifact.abi, artifact.bytecode, wallet);
const contract = await factory.deploy({ gasLimit: est * 120n / 100n, gasPrice });
const tx = contract.deploymentTransaction();
console.log("deployTx", tx.hash);
await contract.waitForDeployment();
const addr = await contract.getAddress();
const receipt = await provider.getTransactionReceipt(tx.hash);
const code = await provider.getCode(addr);
const result = { chainId:97, contract:addr, deployTx:tx.hash, block:receipt.blockNumber,
  gasUsed:receipt.gasUsed.toString(), status:receipt.status, codeBytes:(code.length-2)/2,
  employer: await contract.employer(), protocolId:(await contract.confidentialProtocolId()).toString(),
  explorer:`https://testnet.bscscan.com/address/${addr}`, txExplorer:`https://testnet.bscscan.com/tx/${tx.hash}`,
  balanceAfter_tBNB: ethers.formatEther(await provider.getBalance(wallet.address)),
  deployedAtGMT7: new Date(Date.now()+7*3600e3).toISOString().replace("Z"," GMT+7") };
fs.writeFileSync(new URL("../results.json", import.meta.url), JSON.stringify(result,null,2)+"\n");
console.log(JSON.stringify(result,null,2));
