import test from "node:test";
import assert from "node:assert/strict";
import {mediaByTitle} from "../src/steamStore.ts";
test("Thief uses store media even without a shortcut mapping or search",async()=>{
 for(const title of ["Thief","Thief™","Thief (2014)"]){
 const result=await mediaByTitle(title,async()=>{throw Error("search unavailable")},async id=>({screenshots:[String(id)]}));
 assert.deepEqual(result.screenshots,["239160"]);
 }
});
test("do not match a sequel or conflicting results",async()=>{
 const search=async()=>({items:[{name:"Thief",id:239160},{name:"Test",id:1},{name:"Test",id:2}]});
 for(const title of ["Thief II","Test"])assert.deepEqual(await mediaByTitle(title,search,async()=>({screenshots:["wrong"]})),{});
});
test("other shortcuts use an exact store title",async()=>{
 const result=await mediaByTitle("20XX",async()=>({items:[{name:"20XX",id:42}]}),async id=>({screenshots:[String(id)]}));
 assert.deepEqual(result.screenshots,["42"]);
});