import test from "node:test";
import assert from "node:assert/strict";
import {activityRange,activityBuckets,activityStats,overlap,sessionDuration,SessionCapture,activityMove} from "../src/activityCore.ts";
const game={appId:42,key:"steam:42",title:"Test",source:"steam"};
test("confirmed activity spans exclude suspend and clock jumps, with no phantom launch time",()=>{
 const records=[];const capture=new SessionCapture(()=>"id",(_,row)=>records.push(row));
 const start=Date.UTC(2026,0,1);
 capture.running("a",game,0,start);assert.equal(records.length,0);
 capture.running("a",game,5000,start+5000);
 capture.running("a",game,600000,start+600000);
 capture.running("a",game,605000,start+605000);
 capture.stopped("a",42,607000,start+607000);
 const last=records.at(-1);
 assert.deepEqual(last.spans,[[start,start+5000],[start+600000,start+607000]]);
 assert.equal(overlap(last.spans,{start,end:start+1000000,label:""}),12000);
 assert.equal(sessionDuration(last),12000);
 assert.equal(capture.has("a",42),false);
});
test("calendar ranges use Monday weeks, inclusive custom days and boundaries",()=>{
 const n=new Date(2026,11,25,12);
 const week=activityRange("week",0,n);
 assert.equal(week.start,+new Date(2026,11,21));
 assert.equal(week.end,+new Date(2026,11,28));
 assert.equal(activityRange("month",-1,n).start,+new Date(2026,10,1));
 const custom=activityRange("custom",0,n,["2026-12-01","2026-12-25"]);
 assert.equal(custom.end,+new Date(2026,11,26));
 assert.equal(activityRange("custom",0,n,["2026-12-27","2026-12-28"]),null);
 assert.equal(activityRange("custom",0,n,["2026-02-31","2026-03-01"]),null);
});
test("statistics clip overnight sessions and bucket totals exactly match; source filtering and completed dates",()=>{
 const start=+new Date(2026,11,24,23),mid=+new Date(2026,11,25),end=+new Date(2026,11,25,1);
 const a={...game,id:"a",start,end,spans:[[start,end]]};
 const b={...game,appId:43,id:"b",source:"gog",key:"gog:1",start:mid,end,spans:[[mid,end]]};
 const range=activityRange("day",0,new Date(2026,11,25,12));
 const done=[{source:"steam",completed:"2026-12-25"},{source:"gog",completed:"2026-12-24"}];
 const stats=activityStats([a,b],done,range,"all");
 assert.equal(stats.ms,7200000);assert.equal(stats.games.length,2);assert.equal(stats.completed,1);
 assert.equal(activityStats([a,b],done,range,"gog").ms,3600000);
 assert.equal(activityStats([a,b],done,range,"gog").completed,0);
 assert.equal(activityBuckets(range,"day",[a,b],"all").reduce((n,x)=>n+x.ms,0),stats.ms);
});
test("no out of range focus target for every activity zone and empty data",()=>{
 for(const bars of [0,7,31])for(const top of [0,3])for(const sessions of [0,1,25]){
  const c={period:6,tools:4,bars,top,sessions};
  const counts={rail:8,activityPeriod:6,activityTools:4,activityBar:bars,activityTop:top,activitySession:sessions};
  for(const [zone,n] of Object.entries(counts))for(let i=0;i<n;i++)for(const d of ["up","down","left","right"]){
   const dest=activityMove({zone,index:i},d,c);if(dest)assert.ok(dest.index>=0&&dest.index<counts[dest.zone]);
  }
 }
 assert.deepEqual(activityMove({zone:"rail",index:3},"right",{period:6,tools:4,bars:0,top:0,sessions:0}),{zone:"activityPeriod",index:0});
});

test("lifetime totals are maxima, never added to dated sessions or period charts",()=>{
 const start=+new Date(2026,11,25,10),end=start+3600000,range=activityRange("all",0,new Date(2026,11,25,12));
 const row={...game,id:"a",start,end,spans:[[start,end]],origin:"steam-log"};
 const lifetime=[{...game,ms:36000000},{...game,ms:18000000},{appId:0,key:"epic:game",title:"Epic",source:"epic",ms:7200000}];
 assert.equal(activityStats([row],[],range,"all",lifetime).ms,43200000);
 assert.equal(activityStats([row],[],range,"steam",lifetime).ms,36000000);
 assert.equal(activityStats([row],[],range,"all").ms,3600000);
 assert.equal(activityBuckets(range,"all",[row],"all").reduce((n,b)=>n+b.ms,0),3600000);
 assert.equal(activityStats([row],[],range,"all",[{...game,ms:1000}]).ms,3600000);
});
test("redesigned activity focus follows filters, centered date arrows, full chart and both lower columns",()=>{
 const c={period:6,tools:4,bars:31,top:3,sessions:5,activePeriod:2};
 const run=(zone,index,d)=>activityMove({zone,index},d,c);
 const p=(zone,index)=>({zone,index});
 assert.deepEqual(run("rail",3,"right"),p("activityPeriod",2));
 assert.deepEqual(run("activityPeriod",5,"right"),p("activityTools",2));
 assert.deepEqual(run("activityTools",2,"right"),p("activityTools",3));
 assert.deepEqual(run("activityTools",2,"left"),p("activityPeriod",5));
 assert.deepEqual(run("activityPeriod",2,"down"),p("activityTools",0));
 assert.deepEqual(run("activityTools",3,"down"),p("activityTools",1));
 assert.deepEqual(run("activityTools",0,"right"),p("activityTools",1));
 assert.deepEqual(run("activityTools",0,"down"),p("activityBar",14));
 assert.deepEqual(run("activityBar",10,"down"),p("activitySession",0));
 assert.deepEqual(run("activityBar",26,"down"),p("activityTop",0));
 assert.deepEqual(run("activitySession",1,"right"),p("activityTop",1));
 assert.deepEqual(run("activityTop",1,"left"),p("activitySession",1));
 assert.deepEqual(run("activitySession",0,"up"),p("activityBar",9));
 assert.deepEqual(run("activityTop",0,"up"),p("activityBar",25));
});
