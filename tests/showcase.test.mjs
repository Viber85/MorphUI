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
test("Showcase focus follows the reference: hero and media above stats and covers",()=>{
 const s={shared:{rail:8,filter:4,status:6},visibleCount:7,selectedIndex:3,activeFilter:2,hasSelection:true,hasTransfer:true};
 assert.deepEqual(showcaseMove(at("cover",3),"up",s),at("timing",0));
 assert.deepEqual(showcaseMove(at("action",3),"down",s),at("timing",0));
 assert.deepEqual(showcaseMove(at("action",2),"right",s),at("media",0));
 assert.deepEqual(showcaseMove(at("media",0),"left",s),at("action",2));
 assert.deepEqual(showcaseMove(at("media",0),"down",s),at("media",2));
 assert.deepEqual(showcaseMove(at("media",2),"down",s),at("timing",0));
 assert.deepEqual(showcaseMove(at("timing",0),"down",s),at("cover",3));
 assert.deepEqual(showcaseMove(at("cover",3),"down",s),at("transfer",0));
 assert.deepEqual(showcaseMove(at("transfer",1),"up",s),at("cover",3));
});
test("both visual layout choices are reachable from the rail, columns and save controls",()=>{
 const ids=[...colorRows.flat(),40,41,42,43,44,46,45,47,48,50,51,52,53,54,55,56,57,58,59,130,131];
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
 assert.match(SHOWCASE_CSS,/grid-template-areas:"hero media" "stats stats" "covers covers"/);
 assert.match(SHOWCASE_CSS,/grid-template-rows:minmax\(0,1fr\) 16% calc\(32.4% \* var\(--morph-card-scale,1\)\)/);
 assert.match(SHOWCASE_CSS,/--showcase-card-aspect:var\(--morph-card-aspect/);
 assert.match(SHOWCASE_CSS,/grid-template-columns:repeat\(4,minmax\(0,1fr\)\)/);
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

test("Showcase reference bands reserve separate space across all supported spacing and size settings",()=>{
 // Extract the production row proportions rather than repeating an unrelated mock layout.
 const m=SHOWCASE_CSS.match(/grid-template-rows:minmax\(0,1fr\) ([\d.]+)% calc\(([\d.]+)% \* var\(--morph-card-scale,1\)\)/);
 const gap=SHOWCASE_CSS.match(/row-gap:calc\(([\d.]+)% \* var\(--morph-card-gap-y,1\)\)/);
 assert.ok(m&&gap);
 for(const [w,h] of [[1280,800],[1280,720],[1920,1080],[1536,960]])for(const scale of [.8,1,1.2])for(const spacing of [0,1,1.5]){
  const contentH=h*(1-.101-.076);
  const statsH=contentH*Number(m[1])/100,coverH=contentH*Number(m[2])/100*scale;
  const verticalGap=contentH*Number(gap[1])/100*spacing;
  const heroH=contentH-statsH-coverH-2*verticalGap;
  assert.ok(heroH>=h*.32,JSON.stringify({w,h,scale,spacing,heroH}));
  assert.ok(statsH>=h*.13);
  assert.ok(coverH>=h*.21);
  const start=h*.101,statsTop=start+heroH+verticalGap,coversTop=statsTop+statsH+verticalGap;
  assert.ok(statsTop>=start+heroH&&coversTop>=statsTop+statsH);
  assert.ok(Math.abs(coversTop+coverH-h*.924)<.001);
 }
});
