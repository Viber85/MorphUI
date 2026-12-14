import test from "node:test";
import assert from "node:assert/strict";
import {watchPlaytime,linkShortcut,yourPlaytime} from "../src/playtime.ts";
test("provider and shortcut share playtime without double counting",()=>{
 const db=new Map();
 globalThis.localStorage={getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)};
 let cb,minutes=60;
 globalThis.window={appStore:{GetAppOverviewByAppID:()=>({minutes_playtime_forever:minutes})},SteamClient:{GameSessions:{RegisterForAppLifetimeNotifications:f=>{cb=f}}}};
 const stop=watchPlaytime(()=>"1");
 try{
 for(const provider of ["gog","epic"]){
  const id=provider==="gog"?3000000001:3000000002;
  const game={id:-1,provider,providerId:"x",playtimeMinutes:0};
  minutes=60;
  linkShortcut("1",provider,"x",id);
  cb({unAppID:id|0,nInstanceID:5,bRunning:true});
  minutes=0;
  cb({unAppID:id|0,nInstanceID:5,bRunning:false});
  assert.equal(yourPlaytime("1",game,id),"1.0 h");
  assert.equal(yourPlaytime("1",{id,playtimeMinutes:60}),"1.0 h");
  assert.equal(yourPlaytime("2",game,id),"0.0 h");
 }
 }finally{stop()}
});