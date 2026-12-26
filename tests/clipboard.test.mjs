import test from "node:test";
import assert from "node:assert/strict";
import {copyHex} from "../src/clipboard.ts";
const fake=(works,clipboard)=>{
 let captured="",restored=false,removed=false,written="";
 const input={style:{},setAttribute(){},select(){captured=this.value;},remove(){removed=true;}};
 const doc={createElement:()=>input,body:{appendChild(){}},activeElement:{focus(){restored=true;}},execCommand:()=>works,defaultView:{navigator:{clipboard:clipboard?{writeText:async v=>{written=v;}}:undefined}}};
 return {doc,result:()=>({captured,restored,removed,written})};
};
test("copies uppercase HEX synchronously and restores previous focus",async()=>{
 const f=fake(true,false);
 assert.equal(await copyHex("#e52561",f.doc),true);
 assert.deepEqual(f.result(),{captured:"#E52561",restored:true,removed:true,written:""});
});
test("falls back to clipboard API and does not report failed copy as success",async()=>{
 const f=fake(false,true);
 assert.equal(await copyHex("#abcdef",f.doc),true);
 assert.equal(f.result().written,"#ABCDEF");
 assert.equal(await copyHex("#abcdef",fake(false,false).doc),false);
 assert.equal(await copyHex("invalid",f.doc),false);
});
