import {test} from "node:test";
import assert from "node:assert/strict";
import {historyMinutes,historySeeds,rankRecommendations,pickRecommendations,advanceRecommendationCycle,interleaveSources,titleKey,metadataKey,recommendationMove} from "../src/whatToPlayCore.ts";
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
 const picks=rank();assert.notDeepEqual(pickRecommendations(picks,new Set(),1),pickRecommendations(picks));
});
test("compass is reachable between Library and Completed, all recommendation controls are connected",()=>{
 assert.deepEqual(RAIL_ORDER,[0,1,8,2,3,4,5,6,7]);assert.deepEqual(railStep(1,"down"),{zone:"rail",index:8});assert.deepEqual(railStep(8,"down"),{zone:"rail",index:2});
 for(let count=0;count<=4;count++)for(const reset of [false,true]){
  const ids=[0,1,2,3,4,5,11,12,...(count?[6,7]:reset?[6]:[]),...Array.from({length:Math.max(0,count-1)},(_,i)=>8+i)];
  const allowed=new Set([...ids.map(i=>"recommendation:"+i),...RAIL_ORDER.map(i=>"rail:"+i)]);
  const q=[{zone:"rail",index:8}],seen=new Set();
  while(q.length){const p=q.shift(),key=p.zone+":"+p.index;if(seen.has(key))continue;seen.add(key);for(const d of ["up","down","left","right"]){const to=recommendationMove(p,d,count,0,reset);if(to){assert.ok(allowed.has(to.zone+":"+to.index));q.push(to);}}}
  assert.deepEqual([...allowed].filter(x=>!seen.has(x)),[]);
 }
});
test("What to Play reuses guarded Steam and provider launch, native focus and touch, and has no hardcoded games",()=>{
 const home=readFileSync("src/Home.tsx","utf8"),page=readFileSync("src/pages/WhatToPlayPage.tsx","utf8"),hook=readFileSync("src/pages/useWhatToPlay.ts","utf8");
 assert.match(home,/onWhatToPlay=\{openWhatToPlay\}/);assert.match(home,/recommendationMove\(p,d,recommendations.items.length/);assert.match(home,/morph-what-to-play/);assert.match(home,/hint\("refresh",recommendations.refresh\)/);
 assert.match(page,/model.items.slice\(1\)/);assert.doesNotMatch(page,/Cyberpunk|Deus Ex|Banishers/);assert.match(hook,/yourPlaytimeMinutes\(account,g/);assert.match(hook,/readActivity\(account,0,Date.now\(\)\+1\)/);assert.match(hook,/slice\(0,64\)/);
});


test("mixed Steam/GOG/Epic catalogs include all stores and refresh retires the entire displayed page",()=>{
 const mixed=[...Array.from({length:15},(_,i)=>game(100+i,"Steam "+i,{installed:true})),...Array.from({length:5},(_,i)=>game(-100-i,"GOG "+i,{provider:"gog",providerId:String(i),nonSteam:true,playtimeKnown:false})),...Array.from({length:6},(_,i)=>game(-200-i,"Epic "+i,{provider:"epic",providerId:String(i),nonSteam:true,playtimeKnown:false}))];
 const ranked=rankRecommendations(mixed,[],[],new Map(),[],new Map(),new Map(),new Set());
 assert.equal(ranked.length,26);
 let seen=new Set(),shown=new Set();
 for(let round=0;round<7;round++){
  const picks=pickRecommendations(ranked,seen);
  if(round===0){assert.ok(picks.some(x=>x.game.provider==="gog"));assert.ok(picks.some(x=>x.game.provider==="epic"));}
  for(const p of picks){assert.ok(!shown.has(p.key),"repeated "+p.key);shown.add(p.key);}
  const next=advanceRecommendationCycle(ranked,seen,[],picks);
  if(round<6)assert.equal(next.cycled,false);
  else assert.equal(next.cycled,true);
  seen=next.seen;
 }
 assert.equal(shown.size,26);
 assert.deepEqual(interleaveSources(mixed,g=>g).slice(0,3).map(g=>g.provider??"steam"),["steam","gog","epic"]);
 const gogOnly=rankRecommendations(mixed,[],[],new Map(),[],new Map(),new Map(),new Set(),0,"gog");
 assert.equal(gogOnly.length,5);assert.ok(gogOnly.every(r=>r.game.provider==="gog"));
 const dup=rankRecommendations(games,seeds,completed,new Map(),[],metadata,times,new Set(),0,"epic");
 assert.equal(dup[0].game.id,epic.id);
});
test("explanation exposes actual shared tags and explicitly labels missing metadata",()=>{
 const a=rank()[0];assert.match(a.reason,/completed Cyberpunk/);assert.match(a.explanation,/Shared: Stealth/);
 const blank=rankRecommendations([game(-30,"Unknown Epic",{nonSteam:true,provider:"epic",providerId:"x",playtimeKnown:false})],[],[],new Map(),[],new Map(),new Map(),new Set());
 assert.match(blank[0].explanation,/metadata pending.*playtime unknown/);
});


test("related recommendations cite two actual played games and concrete shared features, not generic Action/Adventure tags",()=>{
 const a=game(101,"Source Alpha",{playtimeMinutes:2400,lastPlayed:1000});
 const b=game(102,"Source Beta",{playtimeMinutes:1400,lastPlayed:1000});
 const favorite=game(103,"Unplayed favorite",{favorite:true});
 const candidate=game(104,"Candidate",{});
 const unrelated=game(105,"Only generic",{});
 const missing=game(106,"Missing metadata",{});
 const actual=[a,b,favorite,candidate,unrelated,missing];
 const features=new Map([
  [metadataKey(a),{genres:["RPG","Action"],storeTags:["Cyberpunk","Stealth"]}],
  [metadataKey(b),{genres:["Role-playing","Adventure"],storeTags:["Cyberpunk","Stealth"]}],
  [metadataKey(favorite),{storeTags:["Cyberpunk","Stealth","Horror"]}],
  [metadataKey(candidate),{genres:["RPG","Action"],storeTags:["Cyberpunk","Stealth"]}],
  [metadataKey(unrelated),{genres:["Action","Adventure"],storeTags:["Atmospheric","Singleplayer"]}]
 ]);
 const seeds=historySeeds(actual,[],new Map(),[]);
 assert.ok(!seeds.some(s=>s.game.id===favorite.id));
 const related=rankRecommendations(actual,seeds,[],new Map(),[],features,new Map(),new Set(),0,"all","related");
 assert.deepEqual(related.map(r=>r.game.id).sort(),[103,104]);
 const top=related.find(r=>r.game.id===104);assert.equal(top.reason,"Because you played Source Alpha and Source Beta");
 assert.match(top.explanation,/Cyberpunk/);assert.match(top.explanation,/Stealth/);
 assert.equal(top.matches.length,2);assert.ok(top.related);
 const discovery=rankRecommendations(actual,seeds,[],new Map(),[],features,new Map(),new Set(),0,"all","discover");
 assert.ok(discovery.some(r=>r.game.id===unrelated.id));assert.ok(discovery.some(r=>r.game.id===missing.id));assert.ok(discovery.every(r=>!r.related));
 assert.ok(!related.some(r=>r.game.id===105||r.game.id===106));
});
test("one genuine link is displayed as one source, no invented second game",()=>{
 const related=rankRecommendations(games,seeds,completed,new Map(),[],metadata,times,new Set(),0,"all","related");
 assert.equal(related[0].reason,"Because you completed Cyberpunk");
 assert.equal(related[0].matches.length,1);
 assert.ok(related.every(r=>r.related&&r.matches.length>0&&r.explanation.startsWith("Shared:")));
});


test("one coarse genre alone does not create a similarity claim",()=>{
 const a=game(200,"Played RPG",{playtimeMinutes:1800});
 const b=game(201,"Different RPG");
 const m=new Map([[metadataKey(a),{genres:["RPG"],storeTags:["RPG","Open World"]}],[metadataKey(b),{genres:["RPG"],storeTags:["RPG","Turn-Based"]}]]);
 const seeds=historySeeds([a,b],[],new Map(),[]);
 assert.equal(rankRecommendations([a,b],seeds,[],new Map(),[],m,new Map(),new Set(),0,"all","related").length,0);
});
