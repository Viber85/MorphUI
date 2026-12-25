import test from "node:test";
import assert from "node:assert/strict";
import {completedMove,completedKey,gameSource,sortCompleted,validDate,validateCompleted,completionDates,appendCompleted,completionSummary,isControlTap} from "../src/completedCore.ts";
const p=(zone,index)=>({zone,index});
test("Completed navigation covers all tools, odd last row, rail and empty library",()=>{
 const m=(zone,index,d,n=5,tools=2)=>completedMove(p(zone,index),d,n,tools);
 assert.deepEqual(m("rail",2,"right"),p("completedTools",0));
 assert.deepEqual(m("completedTools",0,"left"),p("rail",2));
 assert.deepEqual(m("rail",2,"up"),p("rail",1));
 assert.deepEqual(m("rail",2,"down"),p("rail",3));
 assert.deepEqual(m("rail",6,"down"),p("rail",7));
 assert.equal(m("rail",7,"down"),null);
 assert.deepEqual(m("completedTools",0,"right"),p("completedTools",1));
 assert.deepEqual(m("completedTools",1,"down"),p("completedCard",1));
 assert.deepEqual(m("completedCard",1,"up"),p("completedTools",1));
 assert.deepEqual(m("completedCard",0,"right"),p("completedCard",1));
 assert.deepEqual(m("completedCard",2,"left"),p("rail",2));
 assert.deepEqual(m("completedCard",1,"down"),p("completedCard",3));
 assert.deepEqual(m("completedCard",3,"down"),p("completedCard",4));
 assert.equal(m("completedCard",4,"right"),null);
 assert.equal(m("completedCard",4,"down"),null);
 assert.equal(m("completedTools",0,"down",0),null);
 assert.deepEqual(m("completedTools",1,"right",5,3),p("completedTools",2));
 // Every returned point must be present on the corresponding page.
 for(let n=0;n<20;n++)for(const tools of [2,3])for(const zone of ["rail","completedTools","completedCard"]){
  const count=zone==="rail"?8:zone==="completedTools"?tools:n;
  for(let i=0;i<count;i++)for(const d of ["up","down","left","right"]){
   const dest=m(zone,i,d,n,tools);
   if(dest)assert.ok(dest.index>=0&&dest.index<(dest.zone==="rail"?8:dest.zone==="completedTools"?tools:n));
  }
 }
});
test("Store identities stay distinct and external keys survive transient Decky IDs",()=>{
 assert.equal(completedKey({id:42,nonSteam:false}),"steam:42");
 assert.equal(completedKey({id:-1,nonSteam:true}),"nonsteam:4294967295");
 assert.equal(completedKey({id:-1,provider:"gog",providerId:"42",nonSteam:true}),"gog:42");
 assert.equal(completedKey({id:-50,provider:"gog",providerId:"42",nonSteam:true}),"gog:42");
 assert.equal(gameSource({id:-1,provider:"epic",providerId:"42",nonSteam:true}),"epic");
});
test("Completed sorting uses completion year/date, name and actual playtime; unknown sorts last",()=>{
 const a={key:"steam:1",title:"Z",completed:"2026-03-01",playtime:null};
 const b={key:"steam:2",title:"A",completed:"2025-03-01",playtime:100};
 assert.equal(sortCompleted([a,b],"year")[0],a);
 assert.equal(sortCompleted([a,b],"title")[0],b);
 assert.equal(sortCompleted([a,b],"duration")[0],b);
});
test("Date and achievement validation preserves unknown data",()=>{
 const row={completed:"2024-12-01",firstPlayed:"",playtime:null,hltb:null,unlocked:null,total:null};
 assert.equal(validateCompleted(row),null);
 assert.equal(validDate("2024-02-30"),false);
 assert.ok(validateCompleted({...row,firstPlayed:"2025-01-01"}));
 assert.ok(validateCompleted({...row,unlocked:11,total:10}));
});

test("automatic completion uses latest known launch; no fabricated date",()=>{
 const a=new Date(2024,0,2,12).getTime(),b=new Date(2025,3,7,12).getTime();
 assert.deepEqual(completionDates([a/1000],[a,b/1000]),{firstPlayed:"2024-01-02",completed:"2025-04-07"});
 assert.deepEqual(completionDates([a],[undefined,0]),{firstPlayed:"2024-01-02",completed:""});
 assert.equal(completionDates([b],[a]).firstPlayed,"");
 assert.equal(validateCompleted({completed:"",firstPlayed:"",playtime:null,hltb:null,unlocked:null,total:null}),null);
});
test("duplicate completion preserves original snapshot and summary ignores missing durations",()=>{
 const a={key:"steam:1",playtime:100,unlocked:3},b={key:"steam:2",playtime:null,unlocked:null};
 const rows=appendCompleted([a],b);
 assert.equal(appendCompleted(rows,{...a,playtime:800}),rows);
 assert.deepEqual(completionSummary(rows),{games:2,minutes:100,known:1,unlocked:3,achievementKnown:true});
});
test("taps only activate the same target, never a scroll or a dragged release",()=>{
 const p={x:100,y:100,moved:false,key:"completedCard:1"};
 assert.equal(isControlTap(p,104,104,"completedCard:1"),true);
 assert.equal(isControlTap(p,104,104,"completedCard:2"),false);
 assert.equal(isControlTap(p,100,150,"completedCard:1"),false);
 assert.equal(isControlTap({...p,moved:true},100,100,"completedCard:1"),false);
});
