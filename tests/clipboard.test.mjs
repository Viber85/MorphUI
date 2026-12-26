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

import {normalizeHex,copyPickerHex,pastePickerHex} from "../src/clipboard.ts";
test("valid HEX input accepts optional hash, whitespace and mixed case",()=>{
 assert.equal(normalizeHex(" AbCdEf "),"#abcdef");
 assert.equal(normalizeHex("#12aB34"),"#12ab34");
 for(const bad of ["#123","#12345678","red","#abcdeg","",null])assert.equal(normalizeHex(bad),null);
});
test("paste reads valid system clipboard, rejects invalid colors and falls back when blocked",async()=>{
 const system=fake(true,false);
 assert.equal(await copyPickerHex("#123456",system.doc),"system");
 const doc={defaultView:{navigator:{clipboard:{readText:async()=>" #ABCDEF "}}}};
 assert.deepEqual(await pastePickerHex(doc),{color:"#abcdef",source:"system"});
 doc.defaultView.navigator.clipboard.readText=async()=>"not a color";
 assert.deepEqual(await pastePickerHex(doc),{color:null,source:"invalid"});
 doc.defaultView.navigator.clipboard.readText=async()=>{throw Error("denied")};
 assert.deepEqual(await pastePickerHex(doc),{color:"#123456",source:"internal"});
 assert.equal(await copyPickerHex("#f0e0d0",fake(false,false).doc),"internal");
 assert.deepEqual(await pastePickerHex({defaultView:{navigator:{clipboard:{readText:async()=>"#000000"}}}}),{color:"#f0e0d0",source:"internal"});
});
