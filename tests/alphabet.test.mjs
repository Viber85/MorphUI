import assert from "node:assert/strict";
import test from "node:test";
import {readFileSync} from "node:fs";
import {
  LIBRARY_LETTERS,letterForTitle,alphabetLetters,alphabetIndicatorEnabled,
  firstGameByLetter,nextPopulatedLetter,isRightEdgeGame,
  letterAtRailPosition,nearestPopulatedLetter,
} from "../src/libraryAlphabet.ts";

test("Letters are Latin A-Z and #, with Croatian diacritics folded",()=>{
  assert.equal(LIBRARY_LETTERS.length,27);
  assert.equal(new Set(LIBRARY_LETTERS).size,27);
  const examples=new Map([
    ["Hades","H"],["  Čovjek ","C"],["Šuma","S"],
    ["Život","Z"],["Đavolji","D"],["Élite","E"],
    ["3D Mark","#"],["!Action","#"],
  ]);
  for(const [title,letter] of examples)
    assert.equal(letterForTitle(title),letter,title);
  assert.equal(letterForTitle(""),"#");
  assert.equal(letterForTitle("  "), "#");
  assert.equal(letterForTitle("a game"),"A");
});

test("Desc list reverses the passive index, without changing Steam sorting",()=>{
  assert.equal(alphabetLetters(false)[0],"#");
  assert.equal(alphabetLetters(false).at(-1),"Z");
  assert.equal(alphabetLetters(true)[0],"Z");
  assert.equal(alphabetLetters(true).at(-1),"#");
});

test("Interactive rail maps letters to the first game in the whole sorted list",()=>{
  const games=[
    {title:"Alba"},{title:"Atlas"},
    {title:"Hades"},{title:"Hollow Knight"},
    {title:"Spire"},{title:"Zelda"},
  ];
  const map=firstGameByLetter(games);
  assert.deepEqual([...map.entries()],[["A",0],["H",2],["S",4],["Z",5]]);
  assert.equal(map.has("B"),false);
  assert.equal(firstGameByLetter([]).size,0);
  const far=Array.from({length:120},(_,i)=>({title:i<115?"Alien "+i:"Zelda "+i}));
  assert.equal(firstGameByLetter(far).get("Z"),115,
    "Must jump beyond the first 60 mounted posters");
});

test("D-pad up/down skips letters with no games without wrapping",()=>{
  const targets=firstGameByLetter([
    {title:"Alpha"},{title:"Hades"},{title:"Zelda"},
  ]);
  const asc=alphabetLetters(false),desc=alphabetLetters(true);
  assert.equal(nextPopulatedLetter("A",1,asc,targets),"H");
  assert.equal(nextPopulatedLetter("H",-1,asc,targets),"A");
  assert.equal(nextPopulatedLetter("H",1,asc,targets),"Z");
  assert.equal(nextPopulatedLetter("Z",1,asc,targets),"Z");
  assert.equal(nextPopulatedLetter("A",-1,asc,targets),"A");
  assert.equal(nextPopulatedLetter("Z",1,desc,targets),"H");
  assert.equal(nextPopulatedLetter("H",-1,desc,targets),"Z");
  assert.equal(nextPopulatedLetter("A",1,desc,targets),"A");
});

test("Only the right edge of a full or partial row enters the A-Z rail",()=>{
  for(const cols of [4,5,6]){
    const total=cols*3+2;
    assert.equal(isRightEdgeGame(cols-1,total,cols),true);
    assert.equal(isRightEdgeGame(cols*2-1,total,cols),true);
    assert.equal(isRightEdgeGame(total-1,total,cols),true);
    assert.equal(isRightEdgeGame(cols,total,cols),false);
    assert.equal(isRightEdgeGame(total-2,total,cols),false);
    assert.equal(isRightEdgeGame(-1,total,cols),false);
    assert.equal(isRightEdgeGame(total,total,cols),false);
    assert.equal(isRightEdgeGame(0,total,0),false);
  }
});

test("touch coordinate maps to correct rail letter for both A-Z and Z-A",()=>{
  const asc=alphabetLetters(false),desc=alphabetLetters(true);
  assert.equal(letterAtRailPosition(110,100,270,asc),"A");
  assert.equal(letterAtRailPosition(100,100,270,asc),"#");
  assert.equal(letterAtRailPosition(370,100,270,asc),"Z");
  assert.equal(letterAtRailPosition(40,100,270,asc),"#");
  assert.equal(letterAtRailPosition(999,100,270,asc),"Z");
  assert.equal(letterAtRailPosition(100,100,270,desc),"Z");
  assert.equal(letterAtRailPosition(370,100,270,desc),"#");
  // 10px top/bottom padding: 250px / 25 letters = 10px each.
  assert.equal(letterAtRailPosition(115,100,270,["A","B","C","D","E"],10,10),"A");
  assert.equal(letterAtRailPosition(170,100,270,["A","B","C","D","E"],10,10),"B");
  assert.equal(letterAtRailPosition(100,100,0,asc),null);
  assert.equal(letterAtRailPosition(NaN,100,270,asc),null);
  assert.equal(letterAtRailPosition(110,100,270,[]),null);
});

test("touch selection snaps to nearest available letter, in displayed order",()=>{
  const available=firstGameByLetter([
    {title:"Alpha"},{title:"Hades"},{title:"Zelda"},
  ]);
  const asc=alphabetLetters(false),desc=alphabetLetters(true);
  assert.equal(nearestPopulatedLetter("A",asc,available),"A");
  assert.equal(nearestPopulatedLetter("G",asc,available),"H");
  assert.equal(nearestPopulatedLetter("B",asc,available),"A");
  assert.equal(nearestPopulatedLetter("P",asc,available),"H");
  assert.equal(nearestPopulatedLetter("X",asc,available),"Z");
  assert.equal(nearestPopulatedLetter("G",desc,available),"H");
  assert.equal(nearestPopulatedLetter("Q",desc,available),"H");
  assert.equal(nearestPopulatedLetter("X",desc,available),"Z");
  assert.equal(nearestPopulatedLetter("?",asc,available),null);
  assert.equal(nearestPopulatedLetter("Q",asc,new Map()),null);
});
