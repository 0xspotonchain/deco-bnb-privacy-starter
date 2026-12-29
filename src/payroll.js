import { commitAmount, makeSalt, verifyCommitment } from "./commitment.js";
// Public view exposes recipient + commitment only; amount+salt stay with employer/recipient.
// Next step for Zama track: replace commitment with FHE euint64 encrypted amount on BSC testnet.
export class PayrollBatch {
  constructor(id){ this.id=id; this.entries=[]; }
  add(recipient, amount, salt=makeSalt()){
    const commitment=commitAmount({recipient,amount,salt});
    this.entries.push({recipient:recipient.toLowerCase(), commitment});
    return {recipient:recipient.toLowerCase(), amount, salt, commitment}; // private receipt, never publish
  }
  publicView(){ return {id:this.id, count:this.entries.length, entries:this.entries}; }
  verify(receipt){ return verifyCommitment(receipt); }
}
