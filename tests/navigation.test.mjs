import {test} from "node:test";
import assert from "node:assert/strict";
import {nextPoint} from "../src/navigation.ts";
const c={rail:3,filter:3,cover:8,action:2};
test("four directional carousel and cross-zone navigation",()=>{
 assert.deepEqual(nextPoint({zone:"cover",index:3},"left",c,3,1),{zone:"cover",index:2});
 assert.deepEqual(nextPoint({zone:"cover",index:3},"right",c,3,1),{zone:"cover",index:4});
 assert.deepEqual(nextPoint({zone:"cover",index:3},"up",c,3,1),{zone:"filter",index:1});
 assert.deepEqual(nextPoint({zone:"cover",index:3},"down",c,3,1),{zone:"action",index:0});
 assert.deepEqual(nextPoint({zone:"cover",index:0},"left",c,0,1),{zone:"rail",index:0});
 assert.deepEqual(nextPoint({zone:"rail",index:1},"right",c,3,1),{zone:"cover",index:3});
 assert.deepEqual(nextPoint({zone:"action",index:1},"up",c,3,1),{zone:"cover",index:3});
 assert.deepEqual(nextPoint({zone:"rail",index:1},"down",c,3,1),{zone:"rail",index:2});
 assert.equal(nextPoint({zone:"cover",index:7},"right",c,7,1),null);
});
test("empty catalog preserves rail/filter path",()=>assert.deepEqual(nextPoint({zone:"rail",index:0},"right",{...c,cover:0,action:0},0,1),{zone:"filter",index:1}));
