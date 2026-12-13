import assert from "node:assert/strict";
import test from "node:test";
import {
  requestNativeSteamInstallWizard,STEAM_LOCAL_INSTALL_CLIENT_ID
} from "../src/nativeSteamInstallCore.ts";


test("Install invokes Steam's own InstallApp store for precisely the selected AppID",()=>{
  const calls=[];
  const store={
    m_unAppIDExpectedInstall:0,
    InstallApp(id,client){calls.push({id,client,thisValue:this});}
  };
  const client={Installs:{OpenInstallWizard(){throw Error("store call must be preferred");}}};
  assert.deepEqual(requestNativeSteamInstallWizard(1091500,false,store,client),
    {opened:true,method:"steam-ui-store"});
  assert.deepEqual(calls,[{id:1091500,client:"0",thisValue:store}]);
  assert.equal(STEAM_LOCAL_INSTALL_CLIENT_ID,"0");
});

test("when UI InstallApp store is absent, use SteamClient.Installs.OpenInstallWizard",()=>{
  const calls=[];
  const installs={OpenInstallWizard(ids,localClientId){
    calls.push({ids,localClientId,thisValue:this});
  }};
  assert.deepEqual(requestNativeSteamInstallWizard(1091500,false,null,{Installs:installs}),
    {opened:true,method:"steam-installs"});
  assert.deepEqual(calls,[{ids:[1091500],localClientId:"0",thisValue:installs}]);
});

test("InstallApp errors fallback to native wizard without routing to old Steam details",()=>{
  const calls=[];
  const store={InstallApp(){throw Error("store not ready");}};
  const client={Installs:{OpenInstallWizard(ids,clientId){calls.push([ids,clientId]);}}};
  assert.deepEqual(requestNativeSteamInstallWizard(730,false,store,client),
    {opened:true,method:"steam-installs"});
  assert.deepEqual(calls,[[[730],"0"]]);
});

test("invalid AppIDs and non-Steam shortcuts cannot reach Steam's installer",()=>{
  let calls=0;
  const store={InstallApp(){calls++;}};
  const client={Installs:{OpenInstallWizard(){calls++;}}};
  for(const id of [0,-1,NaN,Infinity,1.5,2**32,"1091500",null])
    assert.deepEqual(requestNativeSteamInstallWizard(id,false,store,client),
      {opened:false,reason:"invalid-app"},String(id));
  for(const id of [0x80000000,0xffffffff])
    assert.deepEqual(requestNativeSteamInstallWizard(id,false,store,client),
      {opened:false,reason:"non-steam"},String(id));
  assert.deepEqual(requestNativeSteamInstallWizard(730,true,store,client),
    {opened:false,reason:"non-steam"});
  assert.equal(calls,0);
});

test("without a native install API, fail visibly instead of silently opening original Details",()=>{
  assert.deepEqual(requestNativeSteamInstallWizard(730,false,null,{}),
    {opened:false,reason:"unavailable"});
  assert.deepEqual(requestNativeSteamInstallWizard(730,false,{
    InstallApp(){throw Error("failed");}
  },{Installs:{OpenInstallWizard(){throw Error("failed");}}}),
  {opened:false,reason:"request-failed"});
});
