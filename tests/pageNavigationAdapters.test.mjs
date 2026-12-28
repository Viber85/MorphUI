import test from "node:test";
import assert from "node:assert/strict";
import {downloadsMove,morphMove,libraryMove} from "../src/core/pageNavigation.ts";
const p=(zone,index)=>({zone,index});

test("Downloads moves through available settings, active jobs, store filters and history",()=>{
 const rows=[[0,1],[10,11],[2,3,4,5],[12,13],[6],[14]];
 const move=(i,d)=>downloadsMove(p("integration",i),d,rows);
 assert.deepEqual(downloadsMove(p("rail",4),"right",[[0],[2,3,4,5],[6]]),p("integration",0));
 assert.deepEqual(move(0,"left"),p("rail",4));
 assert.deepEqual(move(1,"down"),p("integration",11));
 assert.deepEqual(move(11,"down"),p("integration",3));
 assert.deepEqual(move(5,"down"),p("integration",13));
 assert.deepEqual(move(13,"down"),p("integration",6));
 assert.deepEqual(move(14,"up"),p("integration",6));
 assert.deepEqual(move(14,"right"),p("integration",14));
});

test("Morph uses displayed integration order, not numeric control order",()=>{
 assert.deepEqual(morphMove(p("rail",5),"right"),p("integration",3));
 const order=[3,4,5,0,1,2];
 for(let i=0;i<order.length;i++){
  assert.deepEqual(morphMove(p("integration",order[i]),"down"),p("integration",order[Math.min(i+1,order.length-1)]));
  assert.deepEqual(morphMove(p("integration",order[i]),"up"),p("integration",order[Math.max(i-1,0)]));
 }
 assert.deepEqual(morphMove(p("integration",4),"left"),p("rail",5));
});

test("Library focus jumps to virtualized cards and focuses already-rendered cards directly",()=>{
 const state={count:100,cursor:42,tab:1,letters:[1,4],currentLetter:1,topRow:0,rowsInView:2};
 assert.deepEqual(libraryMove(p("letter",1),"left",state),{kind:"jump",index:42});
 assert.deepEqual(libraryMove(p("letter",1),"left",{...state,topRow:5}),{kind:"focus",point:p("cover",42)});
 assert.deepEqual(libraryMove(p("letter",1),"right",state),{kind:"stay"});
 assert.equal(libraryMove(p("status",0),"left",state),null);
 assert.deepEqual(libraryMove(p("rail",1),"right",{...state,count:0}),{kind:"focus",point:p("tools",0)});
});
