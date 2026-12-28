import test from "node:test";
import assert from "node:assert/strict";
import {coverShift,dotSlot,featureNavigation,gameStep,shotStep,shotWindow} from "../src/layouts/featureNavigation.ts";
import {appearanceEditorMove,layoutIndex,sectionIndex} from "../src/appearanceEditorNavigation.ts";

const at=(zone,index=0)=>({zone,index});
const state=(count,selectedIndex,mediaCount=0,hasTransfer=false)=>({
 shared:{filter:6,status:5,rail:8,tools:0,letter:0,sort:0},visibleCount:count,selectedIndex,
 activeFilter:1,library:false,hasSelection:count>0,mediaCount,hasTransfer
});

test("finite cover groups stay on screen and the current game stays visible in the pager",()=>{
 for(let n=1;n<=10;n++)for(let i=0;i<n;i++){
  const indices=Array.from({length:n},(_,j)=>j);
  const shift=coverShift(i,n);
  const slots=[...indices,n].map(j=>j-i).filter(slot=>Math.abs(slot)<=2);
  for(const slot of slots){
   const center=[9.9,25.8,49,72.4,89.35][slot+2]+shift;
   const half=[13,7.75,6.8][Math.abs(slot)];
   assert.ok(center-half>=0&&center+half<=100);
  }
  const dots=indices.map(j=>dotSlot(j,i,n));
  assert.ok(Math.abs(dots[i])<=1);
  assert.equal(dots.filter(x=>Math.abs(x)<=1).length,Math.min(n,3));
  assert.equal(gameStep(i,1,n),i+1);
  assert.equal(gameStep(0,-1,n),0);
  assert.equal(gameStep(n,1,n),n);
 }
});

for(const immersive of [false,true]){
 const nav=featureNavigation(immersive);
 const name=immersive?"Immersive":"Coverflow";
 test(name+" ends at See all, restores focus and keeps the empty library entry reachable",()=>{
  const s=state(10,9);
  assert.deepEqual(nav.preferred(s),immersive?at("action"):at("cover",9));
  assert.deepEqual(nav.move(at("cover",9),"right",s),at("cover",10));
  assert.equal(nav.move(at("cover",10),"right",s),null);
  assert.deepEqual(nav.move(at("cover",10),"left",s),at("cover",9));
  assert.deepEqual(nav.restore(at("cover",10),s),at("cover",10));
  assert.deepEqual(nav.move(at("cover"),"left",state(10,0)),at("rail"));
  assert.deepEqual(nav.restore(at("cover",-1),s),nav.preferred(s));
  assert.deepEqual(nav.restore(at("cover",9),state(0,0)),at("cover"));
  assert.deepEqual(nav.move(at("filter"),"down",state(0,0)),at("cover"));
  assert.deepEqual(nav.move(at("cover"),"up",s),at("filter",1));
  assert.deepEqual(nav.move(at("cover"),"left",state(1,0)),at("rail"));
 });
 test(name+" reaches every rendered control without entering missing screenshots or downloads",()=>{
  for(const count of [0,1,2,5,10])for(const shots of [0,1,2,10])for(const active of [false,true]){
   const s=state(count,0,count?shots:0,!!count&&active);
   const sizes={rail:8,status:5,filter:6,cover:count+1,action:count?3:0,timing:count?1:0,media:immersive?Math.min(s.mediaCount,2):0,transfer:s.hasTransfer?2:0};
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

test("the screenshot strip moves through every image without skipping the last odd item",()=>{
 for(const count of [1,2,3,7,12]){
  let cursor={start:0,slot:0};
  for(let i=1;i<count;i++){
   cursor=shotStep(cursor.start,cursor.slot,1,count);
   assert.equal(cursor.start+cursor.slot,i);
   assert.ok(cursor.slot===0||cursor.slot===1);
  }
  assert.equal(shotStep(cursor.start,cursor.slot,1,count),null);
  for(let i=count-2;i>=0;i--){
   cursor=shotStep(cursor.start,cursor.slot,-1,count);
   assert.equal(cursor.start+cursor.slot,i);
  }
  assert.equal(shotStep(0,0,-1,count),null);
  assert.equal(shotWindow(99,count),Math.max(0,count-2));
  assert.equal(shotWindow(-1,count),0);
 }
 assert.equal(shotWindow(0,0),0);
 assert.equal(shotStep(0,0,1,0),null);
});
