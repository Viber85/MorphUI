import {sortGames} from "../src/homeSort.ts";
import {letterForTitle as initial} from "../src/libraryAlphabet.ts";
import {test} from "node:test";
import assert from "node:assert/strict";
import {collection,gridMove} from "../src/libraryGrid.ts";
const games=[{title:"Z",installed:true,lastPlayed:4,playtimeMinutes:1},{title:"A",favorite:true,lastPlayed:2,playtimeMinutes:3},{title:"É",nonSteam:true,lastPlayed:1,playtimeMinutes:2}];
const titles=(tab,filter=0,sort=0)=>sortGames(collection(games,tab,filter),["alphabetical","alphabetical-desc","recent","most-played"][sort]).map(g=>g.title).join("");
test("library tabs and install filter include both installed and uninstalled games",()=>{
 assert.deepEqual([0,1,2,3,4,5].map(t=>titles(t)),["AÉZ","Z","AZ","É","","A"]);
 assert.equal(titles(2,2),"A");
});
test("letter navigation and sorts",()=>{
 assert.equal(initial(" Élan"),"E");assert.equal(initial("2048"),"#");
 assert.deepEqual([0,1,2,3].map(s=>titles(0,0,s)),["AÉZ","ZÉA","ZAÉ","AÉZ"]);
});
const move=(zone,index,d,n=17)=>gridMove({zone,index},d,n,13,0,[1,5,26],5);
test("partial final row and left rail",()=>{
 assert.deepEqual(move("cover",13,"down"),{zone:"cover",index:16});
 assert.deepEqual(move("cover",16,"up"),{zone:"cover",index:9});
 assert.deepEqual(move("cover",7,"left"),{zone:"rail",index:1});
 assert.deepEqual(move("filter",0,"down",0),{zone:"tools",index:0});
});
test("right edge enters index and skips missing letters",()=>{
 assert.deepEqual(move("cover",13,"right"),{zone:"letter",index:5});
 assert.deepEqual(move("letter",5,"down"),{zone:"letter",index:26});
 assert.deepEqual(move("letter",26,"left"),{zone:"cover",index:13});
});
import {libraryCount} from "../src/libraryGrid.ts";
test("library count includes active tab without duplicating games",()=>{
 assert.equal(libraryCount(500,2),"500 Steam games");
 assert.equal(libraryCount(1,3),"1 Non-Steam game");
 assert.equal(libraryCount(0,0),"0 games · All Games");
 assert.equal(libraryCount(9,5),"9 Favorites");
});
