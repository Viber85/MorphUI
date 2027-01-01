import test from "node:test";
import assert from "node:assert/strict";
import {initial,profiles,normalizeMotion,fields,mask,modes,screens,presets} from "../src/motionCore.ts";
import {defaults,normalizeAppearance,libraryAppearanceFrom,splitAppearance} from "../src/appearanceCore.ts";
test("Motion remains opt-in and profiles are independent of layout geometry",()=>{
 const pair=profiles();
 assert.equal(pair.home.enabled,false);
 pair.library.enabled=true;pair.library.mode=4;pair.home.scale=119;
 const a=normalizeAppearance({...defaults,motion:pair});
 assert.equal(a.motion.home.enabled,false);
 assert.equal(a.motion.library.scale,108);
 assert.equal(a.motion.library.mode,4);
 assert.deepEqual(libraryAppearanceFrom(a,defaults).motion,pair);
 assert.ok(!("motion" in splitAppearance(a).geometry));
 assert.deepEqual(normalizeAppearance({}),defaults);
});
test("Invalid animation inputs fall back and presets stay in range",()=>{
 assert.deepEqual(normalizeMotion({enabled:1,mode:8,scale:999,screen:-1,duration:NaN,opacity:"0"}),initial);
 assert.deepEqual(Object.keys(initial).sort(),fields.map(f=>f[0]).sort());
 for(const patch of Object.values(presets))assert.deepEqual(normalizeMotion(patch),{...initial,...patch});
 assert.equal(modes.length,8);assert.equal(screens.length,6);
});
test("The Library fades vertically, Home horizontally",()=>{
 assert.match(mask(initial,true),/to bottom/);
 assert.match(mask(initial,false),/to right/);
 assert.equal(mask({...initial,edge:false},true),"none");
});
