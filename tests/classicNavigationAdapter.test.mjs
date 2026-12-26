import test from "node:test";
import assert from "node:assert/strict";
import {classicNavigation,classicCounts,statusAboveClassicCover} from "../src/layouts/classicNavigation.ts";
import {nextPoint} from "../src/navigation.ts";
import {readFileSync} from "node:fs";

const base={shared:{rail:8,filter:4,status:5,tools:0,letter:0,sort:11},visibleCount:7,selectedIndex:3,activeFilter:1,library:false,hasSelection:true,hasTransfer:false};
const point=(zone,index)=>({zone,index});
const dirs=["left","right","up","down"];

test("Classic adapter preserves all four-way transitions, including empty and downloading states",()=>{
 for(const state of [base,{...base,hasTransfer:true},{...base,visibleCount:0,selectedIndex:0,hasSelection:false},{...base,library:true,visibleCount:1,selectedIndex:0,hasTransfer:true}]){
  const legacy={...state.shared,transfer:state.hasTransfer?2:0,cover:state.visibleCount+1,action:state.hasSelection?4:0,timing:state.hasSelection?1:0,media:state.hasSelection?3:0};
  assert.deepEqual(classicCounts(state),legacy);
  for(const zone of ["rail","filter","status","cover","action","timing","media","transfer"]){
   for(let i=0;i<legacy[zone];i++)for(const d of dirs){
    assert.deepEqual(classicNavigation.move(point(zone,i),d,state,null,null),nextPoint(point(zone,i),d,legacy,state.selectedIndex,state.activeFilter),zone+" "+i+" "+d);
   }
  }
 }
});

function measuredRoot(cardLeft,cardWidth,nextRight,viewportRight,centers){
 const card={getBoundingClientRect:()=>({left:cardLeft,width:cardWidth}),parentElement:{getBoundingClientRect:()=>({right:viewportRight})},nextElementSibling:nextRight===null?null:{getBoundingClientRect:()=>({right:nextRight})}};
 const tile={closest:()=>card};
 return {querySelector:()=>tile,querySelectorAll:()=>centers.map(center=>({getBoundingClientRect:()=>({left:center-10,width:20})}))};
}

test("Measured status target follows the visible right edge rather than a fixed game index",()=>{
 const centers=[1000,1040,1080,1130,1220];
 const root=measuredRoot(1040,60,1300,1230,centers);
 assert.equal(statusAboveClassicCover(root,3,7),2);
 assert.deepEqual(classicNavigation.move(point("cover",3),"up",base,root,null),point("status",2));
 const left=measuredRoot(470,100,760,1230,centers);
 assert.equal(statusAboveClassicCover(left,1,7),undefined);
 assert.deepEqual(classicNavigation.move(point("cover",1),"up",base,left,null),point("filter",1));
 assert.equal(statusAboveClassicCover(null,0,7),undefined);
});

test("See all round-trip remembers the origin only when entering status and Library detail is independent",()=>{
 const seeAll=point("cover",base.visibleCount);
 let memory=classicNavigation.afterMove(null,seeAll,point("status",4));
 assert.deepEqual(memory,seeAll);
 memory=classicNavigation.afterMove(memory,point("status",4),point("status",3));
 assert.deepEqual(classicNavigation.move(point("status",3),"down",base,null,memory),seeAll);
 assert.deepEqual(classicNavigation.move(point("status",3),"down",{...base,library:true},null,memory),point("cover",base.selectedIndex));
 assert.equal(classicNavigation.afterMove(memory,point("filter",3),point("status",0)),null);
});

test("Focus restoration, transfer entry/exit and tab switches keep existing destinations",()=>{
 assert.deepEqual(classicNavigation.preferred(base),point("cover",3));
 assert.deepEqual(classicNavigation.transferEntry(base),point("transfer",0));
 assert.deepEqual(classicNavigation.transferReturn(base),point("cover",3));
 assert.deepEqual(classicNavigation.restore(point("cover",-1),base),point("cover",3));
 assert.deepEqual(classicNavigation.restore(point("cover",-1),{...base,visibleCount:0}),point("filter",1));
 assert.deepEqual(classicNavigation.restore(point("completedCard",4),base),point("completedCard",4));
 assert.deepEqual(classicNavigation.tabChange(point("action",2),2,true),{point:point("cover",0),selectFirst:true});
 assert.deepEqual(classicNavigation.tabChange(point("filter",1),2,true),{point:point("filter",2),selectFirst:false});
 assert.deepEqual(classicNavigation.tabChange(point("cover",2),2,false),{point:point("filter",2),selectFirst:false});
 assert.equal(classicNavigation.tabChange(point("rail",1),2,true),null);
});

test("Host uses the registered adapter, shared page focus restore and native Steam focus",()=>{
 const home=readFileSync(new URL("../src/Home.tsx",import.meta.url),"utf8");
 assert.match(home,/navigation.move\(p,d,navigationState,root.current,memory\)/);
 assert.match(home,/if\(moved\)navigationMemory.current.set\(navigation,navigation.afterMove/);
 assert.match(home,/restoreNavigation=sharedPageOpen\?classicLayout.navigation:navigation/);
 assert.match(home,/takeNativeGamepadFocus\(trees,node,b\)/);
 assert.match(home,/geometry.observeSelection\(root.current\)/);
 assert.match(home,/geometry.observeHeader\(root.current/);
 assert.doesNotMatch(home,/statusAbove\(|nextPoint\(|gridMove\(|\.morph-carousel|\.morph-selected/);
});
