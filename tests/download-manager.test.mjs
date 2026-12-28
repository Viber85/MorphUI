import test from "node:test";
import assert from "node:assert/strict";
import {settingsMove} from "../src/downloadSettingsNavigation.ts";
import {automaticTarget,normalizePrefs,speedValue,SleepGate,rates,chartCeiling,steamActivity} from "../src/downloadManagerCore.ts";
import {deriveDownloadsPage} from "../src/pages/downloadsPageModel.ts";

test("Custom rates accept decimal commas and reject malformed, zero and excessive values",()=>{
 for(const bad of ["","0","0,01","1e2","1.222","1001","Infinity","50 Mbps","-2"])assert.equal(speedValue(bad),null);
 assert.equal(speedValue(" 0,25 "),.25);
 assert.equal(speedValue("1000"),1000);
});
test("Old speed settings survive migration, no automatic sleep or contradictory policy",()=>{
 const prefs=normalizePrefs({prevent:true,epic:{pause:true,background:true,limit:10},gog:{limit:1}});
 assert.deepEqual(prefs,{prevent:true,sleep:false,pause:true,background:false,limit:1,gamingLimit:2,autoProton:false,autoComponents:true,notify:true});
});
const job=(id,status="downloading")=>({store:"epic",id,status,time:1});
const success=job("1","downloaded");
test("Sleep requires all watched jobs and a complete warning interval, once per batch",()=>{
 const g=new SleepGate();
 assert.equal(g.check([success],1,true),"wait");
 assert.equal(g.check([job("1"),job("2","queued")],100,true),"wait");
 assert.equal(g.check([success,job("2","paused")],500,true),"wait");
 const end=[success,job("2","downloaded")];
 assert.equal(g.check(end,1000,true),"warn");
 assert.equal(g.check(end,30999,true),"wait");
 assert.equal(g.check(end,31000,true),"sleep");
 assert.equal(g.check(end,90000,true),"wait");
});
test("Cancel, lost status, errors, starting a game and stale timers cannot suspend",()=>{
 for(const end of [[],[job("1","cancelled")],[job("1","error")]]){
  const g=new SleepGate();
  g.check([job("1")],0,true);
  assert.equal(g.check(end,2,true),"wait");
  assert.equal(g.check([success],45000,true),"wait");
 }
 for(const interrupt of ["unsafe","cancel","late"]){
  const g=new SleepGate();
  g.check([job("1")],1,true);
  assert.equal(g.check([success],10,true),"warn");
  if(interrupt==="unsafe")g.check([success],30000,false);
  if(interrupt==="cancel")g.reset();
  assert.equal(g.check([success],interrupt==="late"?45000:31000,true),"wait");
 }
});
test("Queue changes reset the countdown, missing telemetry is not a measured zero",()=>{
 const g=new SleepGate();
 g.check([job("1")],1,true);
 g.check([success],2,true);
 assert.equal(g.check([success,job("2","queued")],15000,true),"wait");
 assert.equal(g.counting,false);
 assert.equal(rates([undefined,null,-10]),null);
 assert.equal(rates([0]),0);
 assert.equal(rates([1048576,2097152]),3);
 assert.equal(chartCeiling([{disk:68,network:77}]),80);
});
test("Only Steam completion evidence counts and gaming holds are omitted from the tray",()=>{
 const rows=steamActivity([{appid:1,completed:true,completed_time:500},{appid:2,active:true,paused:true},{appid:3,queue_index:1},{appid:4,completed:true,update_error:"failed"}]);
 assert.deepEqual(rows.map(x=>x.status),["downloaded","paused","queued","error"]);
 assert.equal(rows[0].time,500);
 const map=new Map([[1,{appId:1,transfer:{phase:"downloading"},gamingPause:true}]]);
 const result=deriveDownloadsPage(new Map(),map,[{id:1}],undefined);
 assert.equal(result.downloadRows.length,1);
 assert.equal(result.activeDownloads.length,0);
});
test("Global limits and opt-outs round trip, old unlimited does not override a cap",()=>{
 const value=normalizePrefs({gog:{limit:0},epic:{limit:8,background:true},gamingLimit:0.5,autoProton:true,autoComponents:false,notify:false});
 assert.deepEqual(value,{pause:false,background:true,limit:8,gamingLimit:.5,autoProton:true,autoComponents:false,notify:false,sleep:false,prevent:false});
 assert.deepEqual(normalizePrefs(value),value);
});
test("Proton setup resolves existing or declared targets without guessing between executables",()=>{
 const candidates=["first","second"].map(relative=>({relative,recommended:true}));
 assert.equal(automaticTarget({candidates}),null);
 assert.equal(automaticTarget({candidates:candidates.slice(1)}),"second");
 assert.equal(automaticTarget({candidates,automatic:"missing"}),null);
 assert.equal(automaticTarget({candidates,automatic:"second"}),"second");
 assert.equal(automaticTarget({candidates,automatic:"second",shortcut:{relative:"first"}}),"first");
});
test("All settings and the return button are reachable with directional input",()=>{
 const ids=[0,1,2,3,10,11,12,13,14,15,16,17,18,20,21,22,23,30,31,40,41,42];
 for(const start of ids){
  const found=new Set([start]);
  for(const index of found)for(const d of ["left","right","up","down"]){
   const next=settingsMove({zone:"integration",index},d);
   if(next.zone==="integration")found.add(next.index);
  }
  assert.deepEqual(found,new Set(ids));
 }
});

test("A quick speed change while a policy request is pending reaches both stores and survives reopening",async()=>{
 const {readFileSync}=await import("node:fs");
 const {default:ts}=await import("typescript");
 const core=await import("../src/downloadManagerCore.ts");
 const src=readFileSync(new URL("../src/DownloadOptions.tsx",import.meta.url),"utf8");
 const js=ts.transpileModule(src,{compilerOptions:{target:ts.ScriptTarget.ES2020,jsx:ts.JsxEmit.React,module:ts.ModuleKind.CommonJS}}).outputText;
 const storage=new Map(),calls=[];
 let release;
 const first=new Promise(r=>{release=r});
 const modules={
  "./downloadManagerCore":core,"./steam":{getActiveUserId:()=>"42"},
  "./playtimeCore":{runningAppIds:()=>new Set()},
  "@decky/api":{callable:name=>async(...args)=>{
   assert.equal(name,"download_policy");
   calls.push(args[4]);
   if(calls.length===1)await first;
   return true;
  }}
 };
 const load=()=>{
  const api={};
  new Function("exports","require","window","localStorage","setInterval",js)(
   api,name=>modules[name]??{},{dispatchEvent(){}},{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},()=>0);
  return api;
 };
 const ui=load(),stop=ui.startDownloadPolicy();
 ui.savePrefs({...ui.downloadPrefs(),limit:10});
 ui.savePrefs({...ui.downloadPrefs(),limit:2});
 release();
 await new Promise(resolve=>setImmediate(resolve));
 assert.deepEqual(calls.map(c=>[c.gog.limit,c.epic.limit]),[[10,10],[2,2]]);
 assert.equal(load().downloadPrefs().limit,2);
 stop();
});
