import test from "node:test";
import assert from "node:assert/strict";
import {homeTabBounds} from "../src/headerTabLayout.ts";
import {alphabetPreviewLetter,alphabetLetters} from "../src/libraryAlphabet.ts";

test("Home centers on the screen even when the status tray takes extra space",()=>{
 assert.deepEqual(homeTabBounds(640,125,920),{center:640,maxWidth:560});
 assert.deepEqual(homeTabBounds(495,110,830),{center:495,maxWidth:670});
});
test("Home uses the remaining safe interval if the center cannot be reached",()=>{
 assert.deepEqual(homeTabBounds(150,200,600),{center:400,maxWidth:400});
});
test("alphabet touch preview follows scrubbed letters before release",()=>{
 const order=alphabetLetters(false),populated=new Map([[1,0],[13,50]]);
 assert.equal(alphabetPreviewLetter(true,"M",1,order,populated,false),"M");
 assert.equal(alphabetPreviewLetter(false,"M",1,order,populated,false),null);
 assert.equal(alphabetPreviewLetter(true,null,null,order,populated,false),null);
});
test("controller alphabet focus highlights a populated letter and closes on selection",()=>{
 const order=alphabetLetters(false),populated=new Map([[13,50]]);
 assert.equal(alphabetPreviewLetter(true,null,13,order,populated,false),"M");
 assert.equal(alphabetPreviewLetter(true,null,13,order,populated,true),null);
 assert.equal(alphabetPreviewLetter(true,null,12,order,populated,false),null);
});
test("reverse alphabet resolves the letter in its visible order",()=>{
 const order=alphabetLetters(true),populated=new Map([[0,0],[1,1]]);
 assert.equal(alphabetPreviewLetter(true,null,0,order,populated,false),"Z");
 assert.equal(alphabetPreviewLetter(true,null,1,order,populated,false),"Y");
});
