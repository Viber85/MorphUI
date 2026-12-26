import test from "node:test";
import assert from "node:assert/strict";
import {activateHomeCover,activateHomePrimary} from "../src/core/homeLaunchActions.ts";

function fixture(){
 const calls=[];
 const ports=Object.fromEntries(["select","track","transfer","launchSelectedExternal","launchSelectedSteam","launchExternal","playSteam","installSteam","unavailable"].map(name=>[name,(...args)=>{calls.push([name,...args]);}]));
 const steam={id:1,title:"Steam game",installed:false,nonSteam:false};
 const epic={id:2,title:"Epic game",provider:"epic",providerId:"product",installed:false,nonSteam:true};
 return {ports,calls,steam,epic};
}
test("active native cover keeps selection and playtime tracking before the current install action",()=>{
 const {ports,calls,steam}=fixture();
 activateHomeCover(steam,undefined,true,ports);
 assert.deepEqual(calls,[["select",steam],["track",steam],["launchSelectedSteam"]]);
});
test("inactive native cover respects live installed state, falling back to the library game",()=>{
 const {ports,calls,steam}=fixture();
 activateHomeCover(steam,{installed:true},false,ports);
 assert.deepEqual(calls,[["select",steam],["track",steam],["playSteam",{...steam,installed:true}]]);
 calls.length=0;
 activateHomeCover({...steam,installed:true},{installed:false},false,ports);
 assert.equal(calls.at(-1)[0],"installSteam");
});
test("selected and unselected external covers retain their separate launch paths",()=>{
 const {ports,calls,epic}=fixture();
 activateHomeCover(epic,undefined,true,ports);
 assert.deepEqual(calls,[["select",epic],["launchSelectedExternal"]]);
 calls.length=0;
 activateHomeCover(epic,undefined,false,ports);
 assert.deepEqual(calls,[["select",epic],["launchExternal",epic]]);
});
test("a transfer never starts a duplicate game launch, and only the active cover enters transfer controls",()=>{
 const {ports,calls,steam}=fixture();
 activateHomeCover(steam,{transfer:{}},true,ports);
 assert.deepEqual(calls,[["select",steam],["transfer"]]);
 calls.length=0;
 activateHomeCover(steam,{transfer:{}},false,ports);
 assert.deepEqual(calls,[["select",steam]]);
});
test("primary action validates providers and delegates to the same host ports",()=>{
 const {ports,calls,steam,epic}=fixture();
 activateHomePrimary(undefined,false,ports);
 activateHomePrimary(steam,true,ports);
 activateHomePrimary(steam,false,ports);
 activateHomePrimary({...epic,providerId:""},false,ports);
 activateHomePrimary(epic,false,ports);
 assert.deepEqual(calls,[["transfer"],["track",steam],["launchSelectedSteam"],["unavailable"],["launchSelectedExternal"]]);
});
