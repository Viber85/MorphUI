import {motionRows} from "../src/motionCore.ts";
import test from "node:test";
import assert from "node:assert/strict";
import {appearanceEditorMove,editorRows,editorSections,layoutIndex,sectionIndex,expandPreviewIndex} from "../src/appearanceEditorNavigation.ts";
import {colorRows,geometrySliders} from "../src/appearanceNavigation.ts";
import {readFileSync} from "node:fs";
const dirs=["up","down","left","right"],key=p=>p.zone+":"+p.index;
const at=index=>({zone:"appearance",index}),rail=index=>({zone:"rail",index});
test("each accordion state has valid destinations and all rendered controls are reachable",()=>{
 for(const count of [1,2,3,7,12])for(const section of [null,...editorSections]){
  if(count===1&&section==="layout")continue;
  const rows=editorRows(section,count),ids=[...rows.flat(),50,51,expandPreviewIndex,54,55,56];
  const points=[...ids.map(at),...Array.from({length:9},(_,index)=>rail(index))];
  const allowed=new Set(points.map(key)),seen=new Set(),queue=[rail(5)];
  while(queue.length){const p=queue.shift();if(seen.has(key(p)))continue;seen.add(key(p));for(const d of dirs){
   // Slider horizontal buttons adjust the slider rather than move to another control.
   if(p.zone==="appearance"&&geometrySliders.some(row=>row[5]===p.index)&&(d==="left"||d==="right"))continue;
   const n=appearanceEditorMove(p,d,section,count);if(n){assert.ok(allowed.has(key(n)),key(n));queue.push(n);}
  }}
  assert.deepEqual([...allowed].filter(k=>!seen.has(k)),[],JSON.stringify({count,section}));
  for(const p of points)for(const d of dirs){const n=appearanceEditorMove(p,d,section,count);if(n)assert.ok(allowed.has(key(n)));}
 }
});
test("collapsed categories contain no hidden controls and every option is retained in its respective category",()=>{
 const headers=editorSections.map(sectionIndex);
 assert.deepEqual(editorRows(null,3).flat(),headers);
 const all=editorSections.flatMap(s=>editorRows(s,3).flat().filter(i=>!headers.includes(i)));
 assert.deepEqual([...all].sort((a,b)=>a-b),[...motionRows.flat(),...colorRows.flat(),...geometrySliders.map(x=>x[5]),40,41,42,43,52,53,150,151,152,2031].sort((a,b)=>a-b));
 assert.deepEqual(editorRows("layout",3).slice(1,4),[[150],[151],[152]]);
});
test("expanded preview is a separate focus graph with no hidden settings or rail destinations",()=>{
 const points=[50,51,expandPreviewIndex].map(at),allowed=new Set(points.map(key)),seen=new Set(),queue=[at(expandPreviewIndex)];
 while(queue.length){const p=queue.shift();if(seen.has(key(p)))continue;seen.add(key(p));for(const d of dirs){const n=appearanceEditorMove(p,d,"layout",3,true);if(n){assert.ok(allowed.has(key(n)));queue.push(n);}}}
 assert.deepEqual([...allowed].filter(k=>!seen.has(k)),[]);
});
test("layout choices browse vertically; right opens preview navigation, left returns to rail",()=>{
 const move=(i,d)=>appearanceEditorMove(at(i),d,"layout",3);
 assert.deepEqual(move(layoutIndex(0),"down"),at(layoutIndex(1)));
 assert.deepEqual(move(layoutIndex(1),"down"),at(layoutIndex(2)));
 assert.deepEqual(move(layoutIndex(2),"down"),at(sectionIndex("colors")));
 assert.deepEqual(move(layoutIndex(2),"right"),at(50));
 assert.deepEqual(move(layoutIndex(2),"left"),rail(5));
});
test("appearance retains real preview controls, saved colors, and apply without closing",()=>{
 const home=readFileSync("src/Home.tsx","utf8"),panel=readFileSync("src/appearance.tsx","utf8"),thumb=readFileSync("src/layouts/LayoutThumbnail.tsx","utf8");
 assert.ok(!home.includes('strTitle="Appearance"'));
 assert.match(home,/appearanceInput.current\?\.destination\(p,d\)/);
 assert.match(home,/onOptionsButton=\{appearanceOpen&&!appearancePicker.current/);
 assert.match(home,/isExpanded\(\)\)appearanceInput.current.togglePreview/);
 assert.match(panel,/store.setPreview\(null\)/);
 assert.match(panel,/if\(ok\)setMessage\("Changes saved"\)/);
 assert.match(panel,/if\(cancel\)\{const next=/);
 assert.match(panel,/section===id&&<div className="morph-editor-group-content">/);
 assert.match(panel,/\(\)=>chooseLayout\(option.id\)/);
 assert.match(thumb,/<Preview .*button=\{passiveButton\}/);
 assert.doesNotMatch(thumb,/data-morph-zone|Focusable/);
});

test("Appearance X and the Apply changes button share the guarded submission",()=>{
 const home=readFileSync("src/Home.tsx","utf8"),panel=readFileSync("src/appearance.tsx","utf8");
 assert.match(home,/onSecondaryButton=\{appearanceOpen&&!appearancePicker.current\?e=>\{[^}]*!e.detail\?\.is_repeat\)appearanceInput.current\?\.applyChanges\(\)/);
 assert.match(panel,/applyChanges:submit/);
 assert.match(panel,/button\(56,.*morph-apply-key">X<\/b>.*submit,"Apply changes"/);
 assert.match(panel,/if\(pickerState\|\|nativeHexOpen.current\|\|!store.ready\|\|store.busy.*saving.current.*return/);
});
