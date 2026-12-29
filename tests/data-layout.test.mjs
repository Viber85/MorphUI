import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {dataMove,dataNavigation} from "../src/layouts/dataNavigation.ts";
import {dataScrollTarget,dataSwipeIndex} from "../src/layouts/dataCarouselCore.ts";
import {appearanceEditorMove,layoutIndex} from "../src/appearanceEditorNavigation.ts";
import {DATA_CSS} from "../src/styles/data.ts";
import {HERO_MASK,HERO_SCRIM,SHELL_BASE} from "../src/styles/shellBase.ts";
const dirs=["up","down","left","right"],key=p=>p.zone+":"+p.index;
const at=(zone,index)=>({zone,index});
const points=(zone,n)=>Array.from({length:n},(_,i)=>at(zone,i));
const state=(count,selected=0,transfer=false)=>({shared:{rail:8,filter:6,status:6,tools:0,letter:0,sort:0},visibleCount:count,selectedIndex:selected,activeFilter:2,library:false,hasSelection:count>0,hasTransfer:transfer});
test("Data keeps a left anchor until the trailing See all reaches the right boundary",()=>{
 for(const viewport of [800,1280,1920])for(const scale of [.8,1,1.2])for(const gap of [0,8,18]){
  const inset=6,compact=(viewport-2*inset-4*gap)/5.3*scale,expanded=1.3*compact;
  const total=2*inset+10*compact+expanded+10*gap;
  const max=total-viewport;
  let previous=-Infinity,atEnd=false;
  for(let i=0;i<10;i++){
   // Selection is always the only expanded card, so all preceding cards are compact.
   const start=inset+i*(compact+gap);
   const target=dataScrollTarget(start,inset,total,viewport);
   assert.ok(target>=previous&&target<=max+1e-8);
   assert.ok(start-target>=inset-1e-8);
   assert.ok(start+expanded-target<=viewport-inset+1e-8);
   if(target<max){assert.ok(!atEnd);assert.ok(Math.abs(start-target-inset)<1e-8);}
   else{atEnd=true;assert.ok(Math.abs(total-target-viewport)<1e-8);}
   previous=target;
  }
  assert.equal(dataScrollTarget(total-inset-compact,inset,total,viewport),max);
  assert.ok(atEnd);
 }
 // Short lists never scroll beyond the end or invent padding to force the anchor.
 assert.equal(dataScrollTarget(250,6,550,800),0);
});
test("swipes travel through the logical list and clamp at See all without wrapping",()=>{
 assert.equal(dataSwipeIndex(0,-150,150,10),0);
 assert.equal(dataSwipeIndex(0,30,150,10),1);
 assert.equal(dataSwipeIndex(6,305,150,10),8);
 assert.equal(dataSwipeIndex(9,400,150,10),10);
 assert.equal(dataSwipeIndex(10,200,150,10),10);
 assert.equal(dataSwipeIndex(10,-100,150,10),9);
 assert.equal(dataSwipeIndex(4,10,150,10),4);
 assert.equal(dataSwipeIndex(0,100,150,0),0);
});
test("Data four-direction focus reaches every available control, including empty and downloading tabs",()=>{
 for(const count of [0,1,4,10])for(const selected of [0,Math.max(0,count-1)])for(const transfer of [false,true]){
  if(transfer&&!count)continue;
  const s=state(count,selected,transfer);
  const all=[...points("rail",8),...points("filter",6),...points("status",6),...points("cover",count+1),...points("action",count?4:0),...points("timing",count?1:0),...points("media",count?3:0),...points("transfer",transfer?2:0)];
  const allowed=new Set(all.map(key)),seen=new Set(),queue=[at("rail",0)];
  for(const p of all)for(const d of dirs){const n=dataMove(p,d,s);if(n)assert.ok(allowed.has(key(n)),key(p)+" "+d+" -> "+key(n));}
  while(queue.length){const p=queue.shift();if(seen.has(key(p)))continue;seen.add(key(p));for(const d of dirs){const n=dataMove(p,d,s);if(n)queue.push(n);}}
  assert.deepEqual([...allowed].filter(k=>!seen.has(k)),[]);
 }
});
test("final cover moves right to See all, then stops; controller and download actions stay accessible",()=>{
 const s=state(10,9,true);
 assert.deepEqual(dataMove(at("cover",9),"right",s),at("cover",10));
 assert.equal(dataMove(at("cover",10),"right",s),null);
 assert.deepEqual(dataMove(at("cover",10),"left",s),at("cover",9));
 assert.deepEqual(dataMove(at("cover",9),"down",s),at("action",0));
 assert.deepEqual(dataMove(at("action",0),"right",s),at("action",1));
 assert.deepEqual(dataMove(at("action",1),"right",s),at("action",2));
 assert.deepEqual(dataMove(at("action",2),"left",s),at("action",1));
 assert.deepEqual(dataMove(at("action",0),"down",s),at("transfer",0));
 assert.deepEqual(dataMove(at("transfer",1),"down",s),at("timing",0));
 assert.deepEqual(dataMove(at("transfer",0),"down",s),at("action",3));
 assert.deepEqual(dataMove(at("action",1),"down",state(10)),at("action",3));
 assert.deepEqual(dataMove(at("action",2),"down",state(10)),at("timing",0));
 assert.deepEqual(dataMove(at("timing",0),"right",s),at("media",0));
 assert.deepEqual(dataNavigation.restore(at("cover",10),state(4,3)),at("cover",4));
 assert.deepEqual(dataNavigation.restore(at("cover",-1),state(4,3)),at("cover",3));
 assert.deepEqual(dataNavigation.restore(at("cover",0),state(0)),at("cover",0));
});
test("Layout choices remain reachable in the accordion (3 layouts)",()=>{
 const move=(index,d)=>appearanceEditorMove({zone:"appearance",index},d,"layout",3);
 assert.deepEqual(move(layoutIndex(0),"down"),{zone:"appearance",index:layoutIndex(1)});
 assert.deepEqual(move(layoutIndex(2),"right"),{zone:"appearance",index:50});
});
test("Data is registered with scoped geometry and shares real details, preview cards and theme tokens",()=>{
 const view=readFileSync("src/layouts/DataLayout.tsx","utf8");
 const preview=readFileSync("src/layouts/DataAppearancePreview.tsx","utf8");
 const registry=readFileSync("src/layouts/homeLayoutRegistry.ts","utf8");
 const host=readFileSync("src/Home.tsx","utf8");
 const geometry=readFileSync("src/layouts/dataGeometry.ts","utf8");
 assert.match(registry,/dataLayout=\{view:DataLayout,navigation:dataNavigation,geometry:dataGeometry,preview:DataAppearancePreview/);
 assert.match(view,/active&&details&&<DataActiveCard/);
 assert.match(view,/control\(\{zone:"cover",index:visible.length\}/);
 assert.match(view,/details.gameOptions/);
 assert.match(view,/<GamePrimaryAction/);
 assert.match(view,/<ClassicGameDetails .*cardActions/);
 assert.match(preview,/<DataCardStats/);
 assert.match(preview,/if\(view==="library"\)return <ClassicAppearancePreview/);
 assert.match(preview,/style=\{previewAppearanceStyle\(draft\)\}/);
 assert.match(host,/returnToEnd.current===homeLayout.id\?filtered.length:-1/);
 assert.match(host,/dataSwipeIndex\(from,delta,width,visible.length\)/);
 assert.match(geometry,/row.scrollWidth,row.clientWidth/);
 assert.match(DATA_CSS,/\[data-home-layout="data"\]/);
 assert.match(DATA_CSS,/\[data-preview-layout="data"\]/);
 assert.ok(!DATA_CSS.includes('[data-home-layout="classic"]'));
 for(const token of ["card-scale","card-gap-x","card-gap-y","card-aspect","card-radius","card-outline","play-outline","text-primary","surface"])assert.ok(DATA_CSS.includes("--morph-"+token),token);
});

test("Data uses original covers and groups all three controls in the active card and preview",()=>{
 const view=readFileSync("src/layouts/DataLayout.tsx","utf8");
 const preview=readFileSync("src/layouts/DataAppearancePreview.tsx","utf8");
 const classic=readFileSync("src/layouts/ClassicLayout.tsx","utf8");
 assert.match(view,/<CardArtwork game=\{game\} shape=\{shape\}/);
 assert.match(view,/<DataArtwork game=\{g\} shape=\{carousel.cardShape\}/);
 assert.match(preview,/<DataArtwork game=\{g\} shape=\{draft.cardShape\}/);
 assert.doesNotMatch(view,/heroCandidates|heroFallbackCandidates|kind="hero"/);
 assert.match(view,/index:1\},<MdSportsEsports\/>/);
 assert.match(view,/index:2\},<MdSettings\/>/);
 assert.match(classic,/!cardActions&&control\(\{zone:"action",index:1\}/);
 assert.match(preview,/morph-data-options"[^>]*><MdSportsEsports\/>.*morph-data-options"><MdSettings\/>/);
 assert.match(DATA_CSS,/morph-data-art img\{[^}]*object-fit:cover/);
 assert.match(DATA_CSS,/morph-detail>div\+div::before\{[^}]*top:10%;bottom:10%/);
});

test("Data covers fill their frames, titles blend into the surface, and secondary focus has a single configurable border",()=>{
 const css=DATA_CSS;
 assert.match(css,/morph-data-art img\{[^}]*object-fit:cover;object-position:center 25%/);
 assert.match(css,/morph-data-art:has\(img\)::after\{[^}]*linear-gradient\(to bottom,transparent,var\(--morph-surface,#181d24\)\)/);
 const focus=readFileSync("src/styles/buttonAppearance.ts","utf8");
 assert.ok(focus);
 assert.match(focus,/outline:var\(--morph-button-outline-width,2px\) solid var\(--morph-button-outline,var\(--morph-accent\)\)/);
 assert.match(focus,/border-color:transparent!important/);
 assert.match(css,/morph-metrics\{background:transparent/);
 assert.match(css,/morph-detail\{[^}]*--morph-stats-background/);
 assert.match(focus,/box-shadow:none!important/);
 assert.doesNotMatch(css,/morph-data-actions \.morph-control:is\([^)]*\)\{[^}]*box-shadow:inset/);
 const achievements=css.match(/\.morph-data-preview\) \.morph-achievements\{([^}]*)\}/)?.[1];
 assert.ok(achievements);
 assert.doesNotMatch(achievements,/border-top/);
});

test("Data hero fills the whole viewport and preview with Classic's readability fade",()=>{
 const hero=DATA_CSS.match(/morph-data-preview-hero\{([^}]*)\}/)?.[1];
 const scrim=DATA_CSS.match(/morph-data-preview-scrim\{([^}]*)\}/)?.[1];
 assert.ok(hero&&scrim);
 assert.match(hero,/position:absolute;inset:0;width:100%;height:100%/);
 assert.match(hero,/object-fit:cover;object-position:center/);
 assert.ok(hero.includes("mask-image:"+HERO_MASK));
 assert.ok(scrim.includes("background:"+HERO_SCRIM));
 assert.ok(SHELL_BASE.includes("background:"+HERO_SCRIM));
 assert.ok(SHELL_BASE.includes("mask-image:"+HERO_MASK));
 assert.match(hero,/pointer-events:none;z-index:-1/);
 assert.match(scrim,/pointer-events:none;z-index:-1/);
 assert.match(DATA_CSS,/\[data-preview-layout="data"\]\{position:relative;isolation:isolate\}/);
 const preview=readFileSync("src/layouts/DataAppearancePreview.tsx","utf8");
 assert.match(preview,/heroCandidates\(first\).*heroFallbackCandidates\(first\).*kind="hero".*className="morph-data-preview-hero"/);
 assert.match(preview,/morph-data-preview-scrim/);
});

test("Only a focused carousel cover has an outline, independent of selection and nested buttons",()=>{
 const theme=readFileSync("src/styles/themeAndGeometry.ts","utf8");
 assert.match(theme,/morph-carousel-card\{border:0;outline:none\}/);
 assert.match(theme,/morph-carousel-card:has\(>\.morph-carousel-card-hit:is\(\.morph-focused,\.gpfocus,\.gpfocuswithin,:focus-visible\)\)/);
 assert.match(theme,/morph-carousel-card\.morph-preview-card-focus\{outline:var\(--morph-card-outline-width,1px\) solid var\(--morph-card-outline,#fff\)/);
 for(const file of ["classicContent","data","showcase"]){
  const css=readFileSync("src/styles/"+file+".ts","utf8");
  assert.doesNotMatch(css,/(?:morph-cover|morph-data-card)\.morph-selected\{[^}]*outline:/);
 }
 assert.doesNotMatch(DATA_CSS,/morph-data-card\{[^}]*border:1px/);
 for(const name of ["Classic","Data"]){
  const view=readFileSync("src/layouts/"+name+"Layout.tsx","utf8");
  assert.match(view,/morph-carousel-card/);
  assert.match(view,/morph-carousel-card-hit/);
 }
 for(const name of ["Classic","Data","Showcase"]){
  const preview=readFileSync("src/layouts/"+name+"AppearancePreview.tsx","utf8");
  assert.match(preview,/!secondaryFocus\?" morph-preview-card-focus"/);
 }
});
