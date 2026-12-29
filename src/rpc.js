import { BSC_TESTNET } from "./config.js";
export async function rpc(method, params=[]){
  const r=await fetch(BSC_TESTNET.rpc,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({jsonrpc:"2.0",id:1,method,params})});
  const j=await r.json(); if(j.error) throw new Error(j.error.message); return j.result;
}
export async function chainStatus(){ return {chainId:parseInt(await rpc("eth_chainId"),16), block:parseInt(await rpc("eth_blockNumber"),16)}; }
if(import.meta.url===`file://${process.argv[1]}`) console.log(await chainStatus());
