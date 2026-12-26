import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {showcaseMove} from "../src/layouts/showcaseNavigation.ts";
import {appearanceMove,colorRows} from "../src/appearanceNavigation.ts";
import {SHOWCASE_CSS} from "../src/styles/showcase.ts";
const dirs=["up","down","left","right"],key=p=>p.zone+":"+p.index;
const at=(zone,index)=>({zone,index});
const points=(zone,n)=>Array.from({length:n},(_,i)=>at(zone,i));
test("Showcase four-way focus reaches every action and cover, with no nonexistent targets",()=>{
 for(const count of [0,1,7,10])for(const transfer of [false,true]){
  if(transfer&&!count)continue;
  const s={shared:{rail:8,filter:4,status:6,tools:0,letter:0,sort:0},visibleCount:count,selectedIndex:Math.max(0,count-1),activeFilter:2,library:false,hasSelection:!!count,hasTransfer:transfer};
  const all=[...points("rail",8),...points("filter",4),...points("status",6),...points("cover",count+1),...points("action",count?4:0),...points("timing",count?1:0),...points("media",count?3:0),...points("transfer",transfer?2:0)];
  const allowed=new Set(all.map(key)),seen=new Set(),queue=[at("rail",0)];
  for(const p of all)for(const d of dirs){const n=showcaseMove(p,d,s);if(n)assert.ok(allowed.has(key(n)),key(p)+" "+d+" -> "+key(n));}
  while(queue.length){const p=queue.shift();if(seen.has(key(p)))continue;seen.add(key(p));for(const d of dirs){const n=showcaseMove(p,d,s);if(n)queue.push(n);}}
  assert.deepEqual([...allowed].filter(k=>!seen.has(k)),[]);
 }
});
test("Showcase links the upper hero, lower games and right information column",()=>{
 const s={shared:{rail:8,filter:4,status:6},visibleCount:7,selectedIndex:3,activeFilter:2,hasSelection:true,hasTransfer:true};
 assert.deepEqual(showcaseMove(at("cover",3),"up",s),at("action",0));
 assert.deepEqual(showcaseMove(at("action",3),"down",s),at("cover",3));
 assert.deepEqual(showcaseMove(at("action",2),"right",s),at("timing",0));
 assert.deepEqual(showcaseMove(at("timing",0),"down",s),at("media",0));
 assert.deepEqual(showcaseMove(at("cover",3),"down",s),at("transfer",0));
 assert.deepEqual(showcaseMove(at("transfer",1),"up",s),at("cover",3));
});
test("both visual layout choices are reachable from the rail, columns and save controls",()=>{
 const ids=[...colorRows.flat(),40,41,42,43,44,46,45,47,48,50,51,52,53,54,55,56,57,58,59];
 const all=[...ids.map(i=>at("appearance",i)),...points("rail",8)],allowed=new Set(all.map(key)),seen=new Set(),queue=[at("rail",5)];
 while(queue.length){const p=queue.shift();if(seen.has(key(p)))continue;seen.add(key(p));for(const d of dirs){const n=appearanceMove(p,d,true);if(n){assert.ok(allowed.has(key(n)));queue.push(n);}}}
 assert.deepEqual([...allowed].filter(k=>!seen.has(k)),[]);
 assert.deepEqual(appearanceMove(at("appearance",58),"right",true),at("appearance",59));
 assert.deepEqual(appearanceMove(at("appearance",59),"down",true),at("appearance",7));
});
test("Showcase styling is scoped, preview geometry shared, and active layout changes only on Apply",()=>{
 assert.ok(SHOWCASE_CSS.includes('[data-home-layout="showcase"]'));
 assert.ok(!SHOWCASE_CSS.includes('[data-home-layout="classic"]'));
 assert.ok(SHOWCASE_CSS.includes('[data-preview-layout="showcase"]'));
 assert.match(SHOWCASE_CSS,/--showcase-card-height:calc/);
 const registry=readFileSync("src/layouts/homeLayoutRegistry.ts","utf8");assert.match(registry,/navigation:showcaseNavigation,geometry:showcaseGeometry/);
 const home=readFileSync("src/Home.tsx","utf8"),editor=readFileSync("src/appearance.tsx","utf8"),preview=readFileSync("src/layouts/ShowcaseAppearancePreview.tsx","utf8");
 assert.match(home,/if\(!await editorAppearance.apply\(next\)\)return false/);
 assert.match(home,/editorLayout===homeLayout.id\|\|await homeLayout.select\(editorLayout\)/);
 assert.match(home,/select:setEditorLayout/);
 assert.match(editor,/const ok=await onApply\(draft\)/);
 assert.match(editor,/layoutChoice.select\(id\)/);
 assert.match(preview,/if\(view==="library"\)return <ClassicAppearancePreview/);
 assert.match(preview,/style=\{appearanceStyle\(draft\)\}/);
});
