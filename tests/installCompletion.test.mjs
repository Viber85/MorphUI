import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import ts from "typescript";
import * as core from "../src/downloadManagerCore.ts";

const source=readFileSync(new URL("../src/installCompletion.ts",import.meta.url),"utf8");
const js=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.CommonJS}}).outputText;
function harness(provider,state){
 const pendingSetup=new Set(),offers=[],queue=[],api={};
 const modules={
  "./downloadManagerCore":core,"./steam":{getActiveUserId:()=>state.account??"42"},
  "./DownloadOptions":{gameState:()=>state.playing??null,downloadPrefs:()=>state,pendingSetup},
  "./DownloadSetup":{setupVisible:()=>false,offerSetup:(...args)=>offers.push(args)},
  "./gogLaunchRequests":{inspectGogLaunch:async()=>({ok:true,install_dir:"test",shortcut:{ready:state.ready}})},
  "@decky/api":{toaster:{toast:()=>{}},callable:name=>async()=>name==="game_compatibility"?{ok:!state.failure}:{status:state.status,finished_at:100}}
 };
 new Function("exports","require","window",js)(api,name=>modules[name],{setTimeout:f=>queue.push(f),clearTimeout:()=>{}});
 const start=()=>api.watchInstall("42","game","Title",provider);
 start();start();
 return {offers,pendingSetup,start,tick:()=>queue.shift()(),queue};
}
for(const provider of ["gog","epic"]){
 test(provider+": offer setup once even if Steam running app data is unavailable",async()=>{
  const state={status:"downloading"};
  const h=harness(provider,state);
  assert.equal(h.queue.length,1);
  await h.tick();
  state.status="downloaded";
  await h.tick();h.start();await h.tick();
  assert.deepEqual(h.offers,[[provider,"42","game","Title",false,undefined]]);
  assert.equal(h.pendingSetup.size,0);
 });
 test(provider+": offer review after gameplay, including configured shortcuts",async()=>{
  const state={status:"downloaded",ready:true,playing:true};
  const h=harness(provider,state);
  await h.tick();assert.equal(h.offers.length,0);
  state.playing=false;await h.tick();
  assert.equal(h.offers[0][4],true);
 });
 test(provider+": component errors must not block manual setup",async()=>{
  const h=harness(provider,{status:"downloaded",failure:true});
  await h.tick();await h.tick();await h.tick();
  assert.equal(h.offers.length,1);
 });
 test(provider+": auto sleep still offers the timed setup action",async()=>{
  const h=harness(provider,{status:"downloaded",sleep:true});
  await h.tick();assert.equal(h.offers[0][5],true);
  assert.equal(h.pendingSetup.size,0);
 });
 test(provider+": cancellation, failed downloads and changed accounts never open setup",async()=>{
  for(const state of [{status:"cancelled"},{status:"error"},{status:"downloaded",account:"85"}]){
   const h=harness(provider,state);await h.tick();
   assert.equal(h.offers.length,0);assert.equal(h.pendingSetup.size,0);
  }
 });
}
