import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {registeredLayoutId,nextLayoutId} from "../src/layouts/layoutSelectionCore.ts";
import {createProfileRequests} from "../src/layouts/profileRequestCore.ts";
import {appearanceMove} from "../src/appearanceNavigation.ts";
import {HOME_CSS} from "../src/homeStyle.ts";
const defer=()=>{let resolve;const promise=new Promise(r=>resolve=r);return {promise,resolve};};
test("registry only accepts registered IDs and defaults unknown persisted values to Classic",()=>{
 const ids=["classic","fixture"];
 for(const id of [null,undefined,"unknown","constructor","__proto__",1])assert.equal(registeredLayoutId(ids,"classic",id),"classic");
 assert.equal(registeredLayoutId(ids,"classic","fixture"),"fixture");
 assert.equal(nextLayoutId(ids,"classic"),"fixture");
 assert.equal(nextLayoutId(ids,"fixture"),"classic");
});
test("late profile load and save cannot update a new layout generation",async()=>{
 const requests=createProfileRequests(),first=defer(),second=defer(),oldSave=defer();let profile,applied=[];
 const a=requests.begin();const aLoad=first.promise.then(v=>{if(requests.current(a))profile=v;});const aSave=oldSave.promise.then(v=>{if(requests.current(a))applied.push(v);});
 requests.cancel(a);const b=requests.begin();const bLoad=second.promise.then(v=>{if(requests.current(b))profile=v;});
 second.resolve("B");await bLoad;first.resolve("A");oldSave.resolve("old A");await Promise.all([aLoad,aSave]);
 assert.equal(profile,"B");assert.deepEqual(applied,[]);assert.ok(requests.current(b));
 requests.cancel(b);const aAgain=requests.begin();assert.ok(requests.current(aAgain));assert.ok(!requests.current(a));
 const hook=readFileSync("src/appearance.tsx","utf8");assert.match(hook,/\},\[layoutId,revision\]\)/);assert.match(hook,/stored\?\.id===layoutId/);assert.match(hook,/save\(normalizeAppearance\(next\),layoutId\)/);
});
test("layout chooser is reachable only if there are additional choices; Classic geometry is scoped",()=>{
 const p={zone:"appearance",index:0};assert.equal(appearanceMove(p,"up"),null);
 assert.deepEqual(appearanceMove(p,"up",true),{zone:"appearance",index:58});assert.deepEqual(appearanceMove({zone:"appearance",index:58},"down",true),p);
 assert.ok(HOME_CSS.includes('.morph-home:where([data-home-layout="classic"]) .morph-carousel-wrap'));
 assert.ok(HOME_CSS.includes('.morph-home :where([data-preview-layout="classic"]) .morph-appearance-preview-content'));
});
