import {test} from "node:test";
import assert from "node:assert/strict";
import {parseAchievementResponse} from "../src/achievements.ts";
test("last unlock requires reliable timestamps and ignores locked games",()=>{
 const list=[{bAchieved:true,rtUnlocked:32,strName:"Second"},{bAchieved:true,rtUnlocked:10,strName:"First"},{bAchieved:false,rtUnlocked:50}];
 const read=()=>parseAchievementResponse({data:{rgAchievements:list}});
 assert.equal(read().latest.name,"Second");
 delete list[1].rtUnlocked;
 assert.equal(read().latest,undefined);
 assert.equal(read().achieved,2);
});
