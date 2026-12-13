import {test} from "node:test";import assert from "node:assert/strict";import {nextPoint,integrationMove} from "../src/navigation.ts";
const c={rail:6,filter:4,status:5,cover:8,action:4,timing:1,media:3};
const check=(zone,index,d,toZone,toIndex)=>assert.deepEqual(nextPoint({zone,index},d,c,3,1),{zone:toZone,index:toIndex});
test("four directions and new reference zones",()=>{check("cover",3,"left","cover",2);check("cover",3,"right","cover",4);check("cover",3,"up","filter",1);check("cover",3,"down","timing",0);check("cover",0,"left","rail",0);check("rail",3,"right","cover",3);check("rail",3,"down","rail",4);check("filter",3,"right","status",0);check("status",0,"left","filter",3);check("status",3,"down","cover",3);check("timing",0,"left","action",2);check("timing",0,"right","media",0);check("media",0,"left","timing",0);check("media",1,"right","media",2);check("media",2,"up","media",0);});
test("settings and power are adjacent",()=>{
 check("rail",4,"down","rail",5);
 check("rail",5,"up","rail",4);
 assert.equal(nextPoint({zone:"rail",index:5},"down",c,0,0),null);
});
import {statusAbove} from "../src/navigation.ts";
test("Up from the visible right edge targets the closest status icon even midway through the library",()=>{
 const centers=[1000,1040,1080,1130,1220];
 const up=(index,x,last)=>nextPoint({zone:"cover",index},"up",{...c,cover:101},index,1,statusAbove(x,last,centers));
 assert.deepEqual(up(5,1070,true),{zone:"status",index:2});
 assert.deepEqual(up(72,980,true),{zone:"status",index:0});
 assert.deepEqual(up(100,1230,true),{zone:"status",index:4});
 assert.deepEqual(up(64,520,false),{zone:"filter",index:1});
});
test("download controls stay on the selected game",()=>{
 const move=(zone,index,d)=>nextPoint({zone,index},d,{...c,transfer:2},3,1);
 assert.deepEqual(move("cover",3,"down"),{zone:"transfer",index:0});
 assert.deepEqual(move("transfer",0,"right"),{zone:"transfer",index:1});
 assert.deepEqual(move("transfer",1,"up"),{zone:"cover",index:3});
 assert.deepEqual(move("transfer",0,"down"),{zone:"action",index:0});
 assert.equal(move("transfer",1,"right"),null);
});

test("Morph returns to the fourth icon and Power ends the rail",()=>{
 assert.deepEqual(integrationMove({zone:"integration",index:0},"left"),{zone:"rail",index:3});
 assert.equal(integrationMove({zone:"rail",index:5},"down"),null);
 check("rail",2,"down","rail",3);
});
