import test from "node:test";
import assert from "node:assert/strict";
import {coverSlot,dotSlot,featureNavigation,wrapGame} from "../src/layouts/featureNavigation.ts";
import {appearanceEditorMove,layoutIndex,sectionIndex} from "../src/appearanceEditorNavigation.ts";

const at=(zone,index=0)=>({zone,index});
const state=(count,selectedIndex,mediaCount=0,hasTransfer=false)=>({
 shared:{filter:6,status:5,rail:8,tools:0,letter:0,sort:0},visibleCount:count,selectedIndex,
 activeFilter:1,library:false,hasSelection:count>0,mediaCount,hasTransfer
});

test("one centered cover per game, unique adjacent covers and at most three visible dots",()=>{
 for(let n=1;n<=10;n++)for(let i=0;i<n;i++){
  const indices=Array.from({length:n},(_,j)=>j);
  const slots=indices.map(j=>coverSlot(j,i,n));
  assert.equal(slots[i],0);
  assert.equal(new Set(slots).size,n);
  assert.equal(slots.filter(x=>Math.abs(x)<=2).length,Math.min(n,5));
  const dots=indices.map(j=>dotSlot(j,i,n));
  assert.ok(Math.abs(dots[i])<=1);
  assert.equal(dots.filter(x=>Math.abs(x)<=1).length,Math.min(n,3));
  if(n>=3){
   assert.equal(slots[wrapGame(i-1,n)],-1);
   assert.equal(slots[wrapGame(i+1,n)],1);
  }
 }
});

for(const immersive of [false,true]){
 const nav=featureNavigation(immersive);
 const name=immersive?"Immersive":"Coverflow";
 test(name+" wraps games, restores focus and keeps the empty library entry reachable",()=>{
  const s=state(10,9);
  assert.deepEqual(nav.preferred(s),immersive?at("action"):at("cover",9));
  assert.deepEqual(nav.move(at("cover",9),"right",s),at("cover"));
  assert.deepEqual(nav.move(at("cover"),"left",state(10,0)),at("cover",9));
  assert.deepEqual(nav.restore(at("cover",-1),s),nav.preferred(s));
  assert.deepEqual(nav.restore(at("cover",9),state(0,0)),at("cover"));
  assert.deepEqual(nav.move(at("filter"),"down",state(0,0)),at("cover"));
  assert.deepEqual(nav.move(at("cover"),"up",s),at("filter",1));
  assert.deepEqual(nav.move(at("cover"),"left",state(1,0)),at("rail"));
 });
 test(name+" reaches every rendered control without entering missing screenshots or downloads",()=>{
  for(const count of [0,1,2,5,10])for(const shots of [0,1,2,10])for(const active of [false,true]){
   const s=state(count,0,count?shots:0,!!count&&active);
   const sizes={rail:8,status:5,filter:6,cover:Math.max(count,1),action:count?3:0,timing:count?1:0,media:immersive?Math.min(s.mediaCount,2):0,transfer:s.hasTransfer?2:0};
   const queue=[nav.preferred(s)],seen=new Set();
   while(queue.length){
    const p=queue.shift(),key=p.zone+":"+p.index;
    if(seen.has(key))continue;
    assert.ok(p.index>=0&&p.index<sizes[p.zone],key);
    seen.add(key);
    for(const dir of ["up","down","left","right"]){
     const n=nav.move(p,dir,s,null,null);
     if(n)queue.push(n);
    }
   }
   assert.equal(seen.size,Object.values(sizes).reduce((a,b)=>a+b,0));
  }
 });
}
test("Appearance exposes both new layouts and skips absent cover geometry in Immersive",()=>{
 const a=i=>at("appearance",i);
 assert.deepEqual(appearanceEditorMove(a(layoutIndex(3)),"down","layout",5),a(layoutIndex(4)));
 assert.deepEqual(appearanceEditorMove(a(sectionIndex("cards")),"down","cards",5,false,true),a(47));
 assert.deepEqual(appearanceEditorMove(a(47),"down","cards",5,false,true),a(sectionIndex("panels")));
});
