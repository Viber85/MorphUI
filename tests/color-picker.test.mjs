import test from "node:test";
import assert from "node:assert/strict";
import {pickerMove,pickerStep,pickerPointer,hexToHSV,hsvToHex,normalizeSavedColors,savedColorIndex} from "../src/colorPickerCore.ts";
import {geometrySliders,sliderAt,sliderStep} from "../src/appearanceNavigation.ts";
import {HOME_CSS} from "../src/homeStyle.ts";
import {readFileSync} from "node:fs";
test("picker focus: enter/exit adjustment, hue, Done and Cancel",()=>{
 assert.equal(pickerMove(80,"down",false),81);
 assert.equal(pickerMove(80,"down",true),null);
 assert.equal(pickerMove(81,"up",false),80);
 assert.equal(pickerMove(81,"down",false),89);
 assert.equal(pickerMove(82,"right",false),83);
 assert.equal(pickerMove(83,"up",false),86);
});
test("HSV direction adjusts both axes and wraps hue",()=>{
 const hsv={h:359,s:.5,v:.5};
 assert.equal(pickerStep(hsv,81,"right").h,2);
 assert.equal(pickerStep(hsv,80,"right").s,.52);
 assert.equal(pickerStep(hsv,80,"up").v,.52);
 assert.equal(pickerStep({h:0,s:0,v:1},80,"left").s,0);
 assert.equal(pickerStep({h:0,s:0,v:1},80,"up").v,1);
 assert.deepEqual(pickerPointer(hsv,80,2,-1),{h:359,s:1,v:1});
 assert.equal(hsvToHex(hexToHSV("#e52561")),"#e52561");
});
test("all geometry sliders accept direction and touch without overflow",()=>{
 for(const [, ,min,max,step] of geometrySliders){
  assert.equal(sliderStep(min,min,max,step,"left"),min);
  assert.equal(sliderStep(min,min,max,step,"right"),min+step);
  assert.equal(sliderStep(max,min,max,step,"right"),max);
  assert.equal(sliderAt(-1,min,max,step),min);
  assert.equal(sliderAt(2,min,max,step),max);
 }
});
test("preview and real UI share the configured outline and Play ink",()=>{
 assert.match(HOME_CSS,/morph-carousel-card:has\(>\.morph-carousel-card-hit:is\([^}]+outline:var\(--morph-card-outline-width,1px\) solid var\(--morph-card-outline,#fff\)/);
 assert.match(HOME_CSS,/morph-tile-art\{outline:var\(--morph-card-outline-width,1px\) solid var\(--morph-card-outline,#fff\)/);
 assert.match(HOME_CSS,/morph-carousel-card\.morph-preview-card-focus\{outline:var\(--morph-card-outline-width,1px\) solid var\(--morph-card-outline,#fff\)/);
 assert.match(HOME_CSS,/morph-primary\{[^}]+color:var\(--morph-text-primary,#fff\)/);
 assert.match(HOME_CSS,/morph-preview-play\{background:var\(--morph-accent\);color:var\(--morph-text-primary,#fff\)/);
 assert.match(HOME_CSS,/morph-primary:is\([^}]+morph-preview-play\{outline:var\(--morph-play-outline-width,1px\) solid var\(--morph-play-outline,#fff\)/);
 const home=readFileSync("src/Home.tsx","utf8");
 assert.ok(home.includes('appearanceInput.current?.move'));
 assert.ok(home.includes('appearanceInput.current?.pointer'));
 assert.ok(home.includes('appearanceInput.current?.cancel'));
});

test("every picker control is reachable for 0 to 12 saved colors",()=>{
 for(let count=0;count<=12;count++){
  const allowed=[80,81,89,84,103,85,86,82,83,...Array.from({length:count},(_,i)=>savedColorIndex(i))];
  const seen=new Set(),queue=[80];
  while(queue.length){const index=queue.shift();if(seen.has(index))continue;seen.add(index);for(const d of ["up","down","left","right"]){const next=pickerMove(index,d,false,count);if(next!==null){assert.ok(allowed.includes(next));queue.push(next);}}}
  assert.deepEqual(allowed.filter(i=>!seen.has(i)),[]);
 }
 assert.equal(pickerMove(87,"right",false,12,true),88);
 assert.equal(pickerMove(88,"left",false,12,true),87);
 assert.equal(pickerMove(88,"down",false,12,true),null);
});
test("palette validates, deduplicates case-insensitively and caps at 12",()=>{
 assert.deepEqual(normalizeSavedColors(["#AABBCC","bad","#aabbcc",null,"#123456"]),["#aabbcc","#123456"]);
 assert.equal(normalizeSavedColors(Array.from({length:20},(_,i)=>"#"+i.toString(16).padStart(6,"0"))).length,12);
});

test("outline widths are 0 to 6 pixels and independent, matching preview styles",()=>{
 const sliders=geometrySliders.filter(r=>r[0].endsWith("OutlineWidth"));
 assert.deepEqual(sliders.map(([key,,min,max,step])=>[key,min,max,step]),[["cardOutlineWidth",0,6,1],["playOutlineWidth",0,6,1],["screenshotOutlineWidth",0,6,1],["detailOutlineWidth",0,6,1],["buttonOutlineWidth",0,6,1]]);
 for(const [key,,min,max,step] of sliders){
  assert.equal(sliderAt(0,min,max,step),0);
  assert.equal(sliderAt(1,min,max,step),6);
  assert.equal(sliderStep(1,min,max,step,"left"),0);
 }
 const panel=readFileSync("src/appearanceCore.ts","utf8");
 assert.ok(panel.includes('css["--morph-card-outline-width"]=a.cardOutlineWidth+"px"'));
 assert.ok(panel.includes('css["--morph-play-outline-width"]=a.playOutlineWidth+"px"'));
});
