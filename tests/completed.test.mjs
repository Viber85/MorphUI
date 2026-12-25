import test from "node:test";
import assert from "node:assert/strict";
import {completedMove,completedKey,gameSource,sortCompleted,validDate,validateCompleted,completionDates,appendCompleted,completionSummary,isControlTap,completedPickerMove,toggleCompletedSelection,completionPickerResults,appendCompletedBatch,collectInBatches,firstPlayedEvidence,completionAlphabetMove,limitForLetter} from "../src/completedCore.ts";
const p=(zone,index)=>({zone,index});
test("Completed navigation covers all tools, single-column archive, rail and empty library",()=>{
 const m=(zone,index,d,n=5,tools=2)=>completedMove(p(zone,index),d,n,tools);
 assert.deepEqual(m("rail",2,"right"),p("completedTools",0));
 assert.deepEqual(m("completedTools",0,"left"),p("rail",2));
 assert.deepEqual(m("rail",2,"up"),p("rail",1));
 assert.deepEqual(m("rail",2,"down"),p("rail",3));
 assert.deepEqual(m("rail",6,"down"),p("rail",7));
 assert.equal(m("rail",7,"down"),null);
 assert.deepEqual(m("completedTools",0,"right"),p("completedTools",1));
 assert.deepEqual(m("completedTools",1,"down"),p("completedCard",0));
 assert.deepEqual(m("completedCard",1,"up"),p("completedCard",0));
 assert.equal(m("completedCard",0,"right"),null);
 assert.deepEqual(m("completedCard",0,"up"),p("completedTools",0));
 assert.deepEqual(m("completedCard",2,"left"),p("rail",2));
 assert.deepEqual(m("completedCard",1,"down"),p("completedCard",2));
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

test("checkbox selection is stable across search and already completed games are excluded",()=>{
 const games=[{id:1,title:"Alpha",nonSteam:false},{id:2,title:"Beta",nonSteam:false},{id:-1,title:"Alpha GOG",nonSteam:true,provider:"gog",providerId:"1"}];
 let keys=toggleCompletedSelection([],"steam:1");
 keys=toggleCompletedSelection(keys,"gog:1");
 assert.deepEqual(completionPickerResults(games,["steam:2"],keys,"gog",false).map(completedKey),["gog:1"]);
 assert.deepEqual(completionPickerResults(games,["steam:2"],keys,"",true).map(completedKey),["steam:1","gog:1"]);
 assert.deepEqual(toggleCompletedSelection(keys,"steam:1"),["gog:1"]);
});
test("batch append retains existing snapshots and suppresses duplicate provider keys",()=>{
 const a={key:"steam:1",title:"Old"},b={key:"gog:1",title:"New"};
 assert.deepEqual(appendCompletedBatch([a],[{...a,title:"Overwrite"},b,b]),[a,b]);
});
test("single column picker navigates toolbar, list, more and rail safely",()=>{
 assert.deepEqual(completedPickerMove(p("completedTools",1),"down",80),p("completedTools",4));
 assert.deepEqual(completedPickerMove(p("completedTools",2),"down",80),p("completedCard",0));
 assert.deepEqual(completedPickerMove(p("completedCard",0),"up",80),p("completedTools",2));
 assert.deepEqual(completedPickerMove(p("completedCard",79),"down",81),p("completedCard",80));
 assert.deepEqual(completedPickerMove(p("completedCard",80),"left",81),p("rail",2));
 for(let n=0;n<12;n++)for(const zone of ["rail","completedTools","completedCard"]){
  const count=zone==="rail"?8:zone==="completedTools"?5:n;
  for(let i=0;i<count;i++)for(const d of ["up","down","left","right"]){
   const dest=completedPickerMove(p(zone,i),d,n);
   if(dest)assert.ok(dest.index>=0&&dest.index<(dest.zone==="rail"?8:dest.zone==="completedTools"?5:n));
  }
 }
});
test("metadata collection batches bound concurrency, report progress and preserve ordering",async()=>{
 let active=0,peak=0;const progress=[];
 const out=await collectInBatches([1,2,3,4,5,6,7],async n=>{
  active++;peak=Math.max(peak,active);await new Promise(r=>setTimeout(r,2));active--;return n*2;
 },n=>progress.push(n));
 assert.equal(peak,3);assert.deepEqual(progress,[3,6,7]);assert.deepEqual(out,[2,4,6,8,10,12,14]);
});

test("first played exact date wins and historical evidence is labelled and bounded by completion",()=>{
 const a=new Date(2024,0,2,12).getTime(),b=new Date(2025,0,2,12).getTime(),c=new Date(2026,0,2,12).getTime();
 assert.deepEqual(firstPlayedEvidence("2025-12-01",[a],[b],b),{firstPlayed:"2024-01-02",firstPlayedSource:undefined});
 assert.deepEqual(firstPlayedEvidence("2025-12-01",[],[b,c],a),{firstPlayed:"2024-01-02",firstPlayedSource:"achievement"});
 assert.deepEqual(firstPlayedEvidence("2025-12-01",[],[a,b],b),{firstPlayed:"2024-01-02",firstPlayedSource:"recorded"});
 assert.equal(firstPlayedEvidence("2025-12-01",[c],[c],c).firstPlayed,"");
});
test("alphabet focus skips unavailable letters and can reach a late picker result",()=>{
 assert.deepEqual(completionAlphabetMove(p("completedCard",0),"right",800,2,[1,5,26],true,5),p("letter",5));
 assert.deepEqual(completionAlphabetMove(p("letter",5),"down",800,2,[1,5,26],true,5),p("letter",26));
 assert.equal(completionAlphabetMove(p("letter",26),"down",800,2,[1,5,26],true,26),null);
 assert.deepEqual(completionAlphabetMove(p("completedCard",1),"right",16,2,[1,5,26],false,1),p("letter",1));
 assert.deepEqual(completionAlphabetMove(p("completedCard",2),"right",16,2,[1,5,26],false,5),p("letter",5));
 assert.deepEqual(completionAlphabetMove(p("completedCard",2),"left",16,2,[1,5,26],false,5),p("rail",2));
 assert.equal(limitForLetter(80,796),800);
 assert.equal(limitForLetter(400,82),400);
});
