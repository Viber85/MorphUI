import test from "node:test";
import assert from "node:assert/strict";
import {tabLineStart} from "../src/tabLineMotion.ts";
import {libraryTabCount,DEFAULT_LIBRARY_TABS} from "../src/libraryTabs.ts";

test("provider counts use the tab kind instead of its position",()=>{
 const tab=(kind)=>DEFAULT_LIBRARY_TABS.find(t=>t.kind===kind);
 assert.equal(libraryTabCount(488,tab("steam")),"488 Steam games");
 assert.equal(libraryTabCount(0,tab("gog")),"0 GOG games");
 assert.equal(libraryTabCount(1,tab("epic")),"1 Epic game");
 assert.equal(libraryTabCount(42,tab("installed")),"42 installed games");
 assert.equal(libraryTabCount(814,tab("all")),"814 games");
 assert.equal(libraryTabCount(2,tab("nonsteam")),"2 Non-Steam games");
 assert.equal(libraryTabCount(1,tab("favorites")),"1 favorite");
 assert.equal(libraryTabCount(3,{kind:"custom",title:"Apps"}),"3 games · Apps");
});
test("line moves from previous subpixel position and scales to new tab",()=>{
 assert.equal(tabLineStart({left:120.5,width:90},{left:225.75,width:60},60),"translateX(-105.25px) scaleX(1.5)");
});
test("line corrects for scaled Steam UI coordinates",()=>{
 assert.equal(tabLineStart({left:80,width:40},{left:120,width:80},100),"translateX(-50px) scaleX(0.5)");
});
test("no animation for zero-sized tabs or unchanged bounds",()=>{
 assert.equal(tabLineStart({left:10,width:0},{left:20,width:50},50),undefined);
 assert.equal(tabLineStart({left:10,width:50},{left:10,width:50},50),undefined);
});
