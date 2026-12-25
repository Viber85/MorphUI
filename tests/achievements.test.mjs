import {test} from "node:test";
import assert from "node:assert/strict";
import {parseAchievementResponse} from "../src/achievements.ts";
const read=list=>parseAchievementResponse({data:{rgAchievements:list}});
const unlock=t=>({bAchieved:true,rtUnlocked:t,strName:String(t)});
test("show three newest dated unlocks, excluding locked entries",()=>{
 const r=read([unlock(20),unlock(10),unlock(40),unlock(30),{...unlock(50),bAchieved:false}]);
 assert.deepEqual(r.latest.map(a=>a.time),[40,30,20]);
 assert.equal(r.achieved,4);
});
test("missing dates do not erase valid unlocks or alter the total",()=>{
 const r=read([unlock(32),unlock(undefined),unlock(0),unlock(Date.now())]);
 assert.deepEqual(r.latest.map(a=>a.time),[32]);
 assert.equal(r.achieved,4);
 assert.deepEqual(read([{bAchieved:false}]).latest,[]);
});

test("earliest unlocked achievement is available independently of latest three",()=>{
 const r=read([unlock(20),unlock(10),unlock(40),unlock(30),{...unlock(5),bAchieved:false}]);
 assert.equal(r.firstUnlocked,10);
 assert.equal(read([unlock(0),unlock(undefined)]).firstUnlocked,undefined);
});
