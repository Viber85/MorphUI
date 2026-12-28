import test from "node:test";
import assert from "node:assert/strict";
import {parseStripCrop,ribbonSlots,stripPosition} from "../src/layouts/ribbonCore.ts";
import {appearanceEditorMove,editorRows,layoutIndex} from "../src/appearanceEditorNavigation.ts";

test("Ribbon preserves valid manual positions and handles stale or damaged overrides",()=>{
 for(const data of [null,"{","null",'{"x":"42"}','{"x":110,"hero":1}']){
  assert.deepEqual(parseStripCrop(data),{hero:false,x:null});
 }
 for(const x of [0,42,100])assert.deepEqual(parseStripCrop(JSON.stringify({hero:true,x})),{hero:true,x});
 assert.deepEqual(parseStripCrop('{"hero":true,"x":null}'),{hero:true,x:null});
});

test("Ribbon follows off-center detail without favoring a logo at the bottom",()=>{
 const art=(start,y0=11)=>{
  const data=new Uint8ClampedArray(64*64*4);
  for(let y=y0;y<Math.min(64,y0+24);y++)for(let x=start;x<start+10;x++){
   const i=(y*64+x)*4;
   if(x%4<2)data.fill(255,i,i+4);
  }
  return data;
 };
 const position=(data,fraction=.38)=>stripPosition(data,64,64,fraction);
 assert.equal(position(new Uint8ClampedArray(64*64*4)),50);
 assert.equal(position(art(5),1),50);
 assert.equal(position(art(5,50)),50);
 assert.ok(position(art(5))<25);
 assert.ok(position(art(49))>75);
});

test("Ribbon shows up to four next slots, including one terminal See all without wrap",()=>{
 for(let n=0;n<=10;n++)for(let i=0;i<Math.max(1,n);i++){
  const remaining=ribbonSlots(i,n);
  assert.ok(remaining>=0&&remaining<=4);
  assert.equal(remaining+i,Math.min(i+4,n));
  assert.equal(remaining+i===n,n-i<=4);
 }
});

test("Ribbon is reachable in Appearance and only exposes controls it uses",()=>{
 const at=index=>({zone:"appearance",index});
 assert.deepEqual(appearanceEditorMove(at(layoutIndex(4)),"down","layout",6),at(layoutIndex(5)));
 assert.deepEqual(editorRows("cards",6,false,true).flat().filter(i=>i<140),[46,45,47,48]);
});

test("Ribbon artwork uses natural proportions and its detail grid has no vertical rules",async()=>{
 const {RIBBON_CSS}=await import("../src/styles/ribbon.ts");
 assert.match(RIBBON_CSS,/\.morph-ribbon-capsule\{[^}]*height:auto;max-height:100%;bottom:auto/);
 assert.match(RIBBON_CSS,/\.morph-feature-band\{[^}]*grid-template-columns:\S+fr \S+fr \S+fr/);
 assert.doesNotMatch(RIBBON_CSS,/border-(left|right|inline)|\.morph-feature-(times|value)[^{]*:before/);
});

test("Ribbon and Classic share the dated unlock rows, including in Ribbon preview",async()=>{
 const {readFileSync}=await import("node:fs");
 const read=path=>readFileSync(new URL("../src/"+path,import.meta.url),"utf8");
 const feature=read("layouts/FeatureLayouts.tsx");
 assert.match(read("layouts/ClassicLayout.tsx"),/<RecentAchievements latest=\{ach\?\.latest\}/);
 assert.match(feature,/<RecentAchievements latest=\{value.latest\}/);
 assert.match(feature,/sample\?\.achievements/);
 assert.match(read("Home.tsx"),/achievements:meta.ach\?\.status==="ok"\?meta.ach:undefined/);
 assert.match(read("components/RecentAchievements.tsx"),/latest\?\.slice\(0,3\)/);
});

test("footer taps take priority over the full-screen layout and retain the current action",async()=>{
 const {readFileSync}=await import("node:fs");
 const home=readFileSync(new URL("../src/Home.tsx",import.meta.url),"utf8");
 const hit=home.slice(home.indexOf("const hit=(x:"),home.indexOf("const action=(h:Hit)"));
 assert.ok(hit.includes("[data-morph-hint]")&&hit.indexOf("[data-morph-hint]")<hit.indexOf(".morph-main .morph-feature"));
 assert.match(home,/hint\("select",confirmPoint\)/);
 assert.match(home,/hint\("crop",\(\)=>adjustCrop\(cropGame\)\)/);
 assert.match(home,/hint\("back",\(\)=>back\(focus\)\)/);
});
