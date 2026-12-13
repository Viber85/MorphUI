import {test} from "node:test";
import assert from "node:assert/strict";
import {restoreHome} from "../src/homeSettings.ts";
const live=()=>true, skip=async()=>{};
test("temporary read failures and missing file do not switch Home off",async()=>{
 let n=0;
 const read=async()=>{
  if(++n===1)throw new Error("backend starting");
  return n<4?{missing:true}:{enabled:true};
 };
 assert.equal(await restoreHome(read,live,skip),true);
 assert.equal(n,4);
});
test("explicit off and first install retain native Home",async()=>{
 assert.equal(await restoreHome(async()=>({enabled:false}),live,skip),false);
 assert.equal(await restoreHome(async()=>({missing:true}),live,skip),false);
});
test("invalid settings never count as disabled",async()=>{
 await assert.rejects(restoreHome(async()=>({}),live,skip));
});
test("a previous plugin instance cannot restore a stale preference",async()=>{
 let active=true;
 assert.equal(await restoreHome(async()=>{active=false;return {enabled:true}},()=>active,skip),undefined);
});
