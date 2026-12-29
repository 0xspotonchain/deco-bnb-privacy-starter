import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
export function makeSalt(){ return randomBytes(16).toString("hex"); }
export function commitAmount({recipient, amount, salt}){
  if(!/^0x[0-9a-fA-F]{40}$/.test(recipient)) throw new Error("recipient must be EVM address");
  if(!(Number(amount)>0)) throw new Error("amount must be > 0");
  if(!/^[0-9a-f]{32}$/.test(salt)) throw new Error("salt must be 16 bytes hex");
  return createHash("sha256").update(`${recipient.toLowerCase()}:${amount}:${salt}`).digest("hex");
}
export function verifyCommitment({recipient, amount, salt, commitment}){
  const a=Buffer.from(commitAmount({recipient,amount,salt}),"hex"), b=Buffer.from(commitment,"hex");
  return a.length===b.length && timingSafeEqual(a,b);
}
