import test from "node:test"; import assert from "node:assert/strict";
import { PayrollBatch } from "../src/payroll.js";
const A="0x49a2E10221b2e3D25225cDbf489Ab728854a36a2";
test("commitment hides amount in public view and verifies reveal",()=>{
  const b=new PayrollBatch("2027-01"); const r=b.add(A,"250");
  assert.equal(b.publicView().count,1);
  assert.equal(JSON.stringify(b.publicView()).includes("250"),false);
  assert.equal(b.verify(r),true);
  assert.equal(b.verify({...r,amount:"251"}),false);
});
test("rejects bad recipient/amount",()=>{ const b=new PayrollBatch("x"); assert.throws(()=>b.add("nope","1")); assert.throws(()=>b.add(A,"0")); });
