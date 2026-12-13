import {test} from "node:test";
import assert from "node:assert/strict";
import {requiredInstallBytes,requestNativeRequiredInstallBytes,subscribeNativeRequiredInstallBytes} from "../src/steamNativeRequiredSize.ts";
test("native disk requirement rejects zero and accepts Steam byte strings",()=>{
 assert.equal(requiredInstallBytes({lDiskSpaceRequiredBytes:0}),null);
 assert.equal(requiredInstallBytes({lDiskSpaceRequiredBytes:"75161927680"}),75161927680);
});
test("request uncached details, accept a delayed Steam update and unsubscribe",async()=>{
 let released=false,value=0;
 globalThis.window={appDetailsStore:{RequestAppDetails:async id=>({lDiskSpaceRequiredBytes:id*1024})},
 SteamClient:{Apps:{RegisterForAppDetails:(id,cb)=>{cb({lDiskSpaceRequiredBytes:500});return {unregister(){released=true}}}}}};
 try{
  assert.equal(await requestNativeRequiredInstallBytes(2),2048);
  const stop=subscribeNativeRequiredInstallBytes(2,n=>value=n);
  assert.equal(value,500);stop();assert.ok(released);
 }finally{delete globalThis.window}
});
