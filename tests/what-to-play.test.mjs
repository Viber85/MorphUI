import {test} from "node:test";
import assert from "node:assert/strict";
import {historyMinutes,historySeeds,rankRecommendations,pickRecommendations,metadataKey,recommendationMove} from "../src/whatToPlayCore.ts";
import {railStep,RAIL_ORDER} from "../src/navigation.ts";
import {readFileSync} from "node:fs";
const game=(id,title,more={})=>({id,title,installed:false,favorite:false,nonSteam:false,lastPlayed:0,playtimeMinutes:0,playtimeKnown:true,appType:1,...more});
const cyber=game(1,"Cyberpunk",{playtimeMinutes:6000,lastPlayed:1000});
const stealth=game(2,"Stealth City",{installed:true});
const racer=game(3,"Racer",{installed:true});
const horror=game(4,"Haunted Castle");
const finished=game(5,"Finished",{playtimeMinutes:120});
const epic=game(-1,"Stealth City",{provider:"epic",providerId:"x",nonSteam:true,playtimeKnown:false,appType:undefined});
const app=game(6,"Browser",{appType:2,installed:true});
const old=game(7,"Previously played",{playtimeMinutes:900});
const completed=[{key:"steam:1",source:"steam",gameId:1,title:"Cyberpunk",playtime:6000},{key:"steam:5",source:"steam",gameId:5,title:"Finished",playtime:120}];
const metadata=new Map([[metadataKey(cyber),{genres:["RPG"],tags:["Cyberpunk","Stealth"],kind:"game"}],[metadataKey(stealth),{genres:["RPG"],tags:["Stealth"],kind:"game"}],[metadataKey(epic),{genres:["RPG"],tags:["Stealth"],kind:"game"}],[metadataKey(racer),{genres:["Racing"],kind:"game"}],[metadataKey(horror),{genres:["Horror"],kind:"game"}]]);
const times=new Map([[metadataKey(stealth),12],[metadataKey(racer),4],[metadataKey(epic),12]]);
const games=[cyber,stealth,racer,horror,finished,epic,app,old];
const seeds=historySeeds(games,completed,new Map(),[]);
const rank=(filter=0,hidden=new Set())=>rankRecommendations(games,seeds,completed,new Map(),[],metadata,times,hidden,filter);

test("uses pre-install native lifetime and historical activity without adding overlapping totals",()=>{
 assert.equal(historyMinutes(cyber,new Map([["steam:1",1200]]),[{key:"steam:1",ms:60000*7000}]),7000);
 assert.equal(historyMinutes(epic,new Map(),[]),null);
 assert.ok(historySeeds([cyber],[],new Map(),[])[0].minutes>=6000);
 const archived=historySeeds([],[],new Map(),[{key:"steam:9",appId:9,title:"Old game",source:"steam",ms:3600000}]);
 assert.equal(archived[0].game.title,"Old game");
 assert.equal(seeds[0].completed,true);
});
test("ranks shared real themes above unrelated installed games; excludes finished, played, non-game and duplicates",()=>{
 const picks=rank();
 assert.equal(picks[0].game.id,stealth.id);assert.equal(picks[0].reason,"Because you completed Cyberpunk");
 assert.equal(picks[1].reason,"Installed and ready");
 assert.equal(picks.filter(x=>x.game.title==="Stealth City").length,1);
 for(const id of [1,5,6,7])assert.ok(!picks.some(x=>x.game.id===id));
 assert.ok(!rank(0,new Set(["stealthcity"])).some(x=>x.game.title==="Stealth City"));
});
test("duration filters are based on known main story values only, never unknown treated as 0",()=>{
 assert.deepEqual(rank(2).map(x=>x.game.id),[3]);
 assert.deepEqual(rank(3).map(x=>x.game.id),[2]);
 assert.deepEqual(rank(4),[]);
 assert.ok(rank(1).every(x=>x.game.installed));
 const picks=[...rank(),...rank()];assert.notDeepEqual(pickRecommendations(picks,1),pickRecommendations(picks,0));
});
test("compass is reachable between Library and Completed, all recommendation controls are connected",()=>{
 assert.deepEqual(RAIL_ORDER,[0,1,8,2,3,4,5,6,7]);assert.deepEqual(railStep(1,"down"),{zone:"rail",index:8});assert.deepEqual(railStep(8,"down"),{zone:"rail",index:2});
 for(let count=0;count<=4;count++)for(const reset of [false,true]){
  const ids=[0,1,2,3,4,5,...(count?[6,7]:reset?[6]:[]),...Array.from({length:Math.max(0,count-1)},(_,i)=>8+i)];
  const allowed=new Set([...ids.map(i=>"recommendation:"+i),...RAIL_ORDER.map(i=>"rail:"+i)]);
  const q=[{zone:"rail",index:8}],seen=new Set();
  while(q.length){const p=q.shift(),key=p.zone+":"+p.index;if(seen.has(key))continue;seen.add(key);for(const d of ["up","down","left","right"]){const to=recommendationMove(p,d,count,0,reset);if(to){assert.ok(allowed.has(to.zone+":"+to.index));q.push(to);}}}
  assert.deepEqual([...allowed].filter(x=>!seen.has(x)),[]);
 }
});
test("What to Play reuses guarded Steam and provider launch, native focus and touch, and has no hardcoded games",()=>{
 const home=readFileSync("src/Home.tsx","utf8"),page=readFileSync("src/pages/WhatToPlayPage.tsx","utf8"),hook=readFileSync("src/pages/useWhatToPlay.ts","utf8");
 assert.match(home,/onWhatToPlay=\{openWhatToPlay\}/);assert.match(home,/recommendationMove\(p,d,recommendations.items.length/);assert.match(home,/morph-what-to-play/);assert.match(home,/hint\("refresh",recommendations.refresh\)/);
 assert.match(page,/model.items.slice\(1\)/);assert.doesNotMatch(page,/Cyberpunk|Deus Ex|Banishers/);assert.match(hook,/yourPlaytimeMinutes\(account,g/);assert.match(hook,/readActivity\(account,0,Date.now\(\)\+1\)/);assert.match(hook,/slice\(0,32\)/);
});
