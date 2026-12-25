import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import ts from "typescript";
import {appId,eventAppId,runningAppIds,PlaytimeLedger} from "../src/playtimeCore.ts";

test("canonical Steam shortcut lifetime IDs include signed and 64-bit representations",()=>{
 const id=0xf1234567;
 assert.equal(appId(id|0),id);
 assert.equal(eventAppId({unAppID:id|0}),id);
 assert.equal(eventAppId({ulGameID:((BigInt(id)<<32n)|0x02000000n).toString()}),id);
 assert.equal(eventAppId({unAppID:0,ulGameID:"not an ID"}),null);
 assert.equal(runningAppIds(undefined),null);
 assert.deepEqual([...runningAppIds([{appid:String(id)},{appid:42}])],[id,42]);
 assert.deepEqual([...runningAppIds([])],[]);
 assert.deepEqual([...runningAppIds([id|0,String(id),{gameID:((BigInt(id)<<32n)|0x02000000n).toString()},42])],[id,42]);
});
test("confirmed sessions count real duration and exclude long suspension gaps",()=>{
 const values=new Map();
 const ledger=new PlaytimeLedger({read:k=>values.get(k)??0,write:(k,v)=>values.set(k,v)});
 ledger.tick(1000);assert.equal(values.size,0);
 ledger.start(1,"ordinary",0,1000);
 ledger.tick(6000);ledger.tick(11000);ledger.stop(1,13000);
 assert.equal(values.get("ordinary"),12000);
 ledger.start(1,"ordinary",0,14000);ledger.tick(3600000);
 assert.equal(values.get("ordinary"),27000);
});
test("linked shortcuts migrate duration without counting simultaneous sessions twice",()=>{
 const values=new Map([["product",3000]]);
 const ledger=new PlaytimeLedger({read:k=>values.get(k)??0,write:(k,v)=>values.set(k,v)});
 ledger.start(1,"shortcut",0,0);ledger.tick(5000);
 ledger.rekey(1,"product",0,5000);
 assert.equal(values.get("product"),5000);
 ledger.start(2,"product",0,5000);ledger.tick(10000);
 assert.equal(values.get("product"),10000);
 ledger.stopAll(12000);
 assert.equal(values.get("product"),12000);
});
test("runtime records ordinary non-Steam playtime from actual Steam events and running-app polling",async()=>{
 const src=readFileSync(new URL("../src/playtime.ts",import.meta.url),"utf8");
 const js=ts.transpileModule(src,{compilerOptions:{target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.ESNext}}).outputText.replace("./playtimeCore",new URL("../src/playtimeCore.ts",import.meta.url).href);
 const play=await import("data:text/javascript;base64,"+Buffer.from(js).toString("base64"));
 const previous=new Map();
 const replace=(key,value)=>{previous.set(key,Object.getOwnPropertyDescriptor(globalThis,key));Object.defineProperty(globalThis,key,{configurable:true,writable:true,value});};
 const values=new Map();let now=0,tick,notify;
 const window={SteamClient:{GameSessions:{RegisterForAppLifetimeNotifications:fn=>{notify=fn;return {unregister(){}}}}},SteamUIStore:{RunningApps:[]},appStore:{GetAppOverviewByAppID:()=>undefined}};
 const id=0xf1234567,other=0xf1234568;
 replace("window",window);replace("localStorage",{getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v)});
 replace("performance",{now:()=>now});replace("setInterval",fn=>{tick=fn;return 1;});replace("clearInterval",()=>{});
 let stop;const observed=[];
 try{
  stop=play.watchPlaytime(()=>"user",{running:(a,id)=>observed.push(["running",id]),stopped:(a,id)=>observed.push(["stopped",id]),reset:()=>{}});
  play.trackShortcut("user",id);
  assert.equal(play.yourPlaytime("user",{id,nonSteam:true,playtimeMinutes:0}),"—");
  notify({unAppID:42,bRunning:true,nInstanceID:99});
  notify({unAppID:42,bRunning:false,nInstanceID:99});
  assert.deepEqual(observed.slice(-2),[["running",42],["stopped",42]]);
  assert.equal(values.size,0);
  // No time is accrued merely because a launch button was pressed.
  now=5000;tick();assert.equal(values.size,0);
  window.SteamUIStore.RunningApps=[{appid:id|0}];
  notify({unAppID:id|0,bRunning:true,nInstanceID:1});
  for(let i=0;i<13;i++){now+=5000;tick();}
  notify({unAppID:id,bRunning:false,nInstanceID:1});
  window.SteamUIStore.RunningApps=[];
  assert.equal(play.yourPlaytime("user",{id,nonSteam:true,playtimeMinutes:0}),"1 min");
  play.linkShortcut("user","epic","abc",id);
  assert.equal(play.yourPlaytime("user",{id:12,provider:"epic",providerId:"abc",playtimeMinutes:0},id),"1 min");
  // A manually added EXE launched directly in Steam: no MorphUI launch,
  // provider binding, or lifetime callback; Steam reports raw shortcut IDs.
  window.SteamUIStore.RunningApps=[other|0];now+=5000;tick();
  now+=5000;tick();
  assert.equal(play.yourPlaytime("user",{id:other,nonSteam:true,playtimeMinutes:0}),"< 1 min");
  window.SteamUIStore.RunningApps=[];now+=5000;tick();
  const saved=values.get("morph.play.user.shortcut."+other);
  now+=5000;tick();assert.equal(values.get("morph.play.user.shortcut."+other),saved);
 }finally{
  stop?.();
  for(const [key,descriptor] of previous){if(descriptor)Object.defineProperty(globalThis,key,descriptor);else delete globalThis[key];}
 }
});
