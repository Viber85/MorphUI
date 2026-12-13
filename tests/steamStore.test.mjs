import {test} from "node:test";
import assert from "node:assert/strict";
import {resolveStore,parseSteamStore} from "../src/steamStore.ts";
const image="https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/42/ss_test.jpg";
const payload={42:{success:true,data:{steam_appid:42,short_description:"A &amp; B",screenshots:[
 {path_full:"https://example.com/image.jpg",path_thumbnail:image},{path_full:image}
]}}};
const fallback=async()=>Response.json(payload);
test("Decky recovers both fields when Python is unavailable",async()=>{
 const data=await resolveStore(42,async()=>{throw Error("backend")},fallback,()=>true);
 assert.equal(data.description,"A & B");
 assert.deepEqual(data.screenshots,[image]);
 assert.ok(parseSteamStore(payload,43).error);
});
test("preserves partial metadata and size on fallback",async()=>{
 const data=await resolveStore(42,async()=>({description:"Original",estimated_gb:5}),fallback,()=>true);
 assert.equal(data.description,"Original");
 assert.equal(data.estimated_gb,5);
 assert.deepEqual(data.screenshots,[image]);
});
test("skip extra requests on stale selections, complete data and rate limits",async()=>{
 let count=0;
 for(const [data,active] of [[{},false],[{error:"HTTP 429"},true],[{description:"A",screenshots:[image]},true]]){
  await resolveStore(42,async()=>data,async()=>{count++;return fallback()},()=>active);
 }
 assert.equal(count,0);
});
test("report Steam response errors", async()=>{
 const data=await resolveStore(42,async()=>({}),async()=>new Response("",{status:403}),()=>true);
 assert.equal(data.error,"HTTP 403");
});
