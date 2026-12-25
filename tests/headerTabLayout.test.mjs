import test from "node:test";
import assert from "node:assert/strict";
import {centeredTabPosition} from "../src/headerTabLayout.ts";

test("the top tabs use the screen midpoint when there is enough room",()=>{
 assert.equal(centeredTabPosition(640,90,1120,440),640);
});
test("expanded rail uses the physical screen midpoint in local coordinates",()=>{
 assert.equal(centeredTabPosition(480,70,960,400),480);
});
test("a wide menu yields only enough to avoid the status tray",()=>{
 assert.equal(centeredTabPosition(640,85,1000,800),600);
});
test("the menu never extends behind the rail or tray when available width shrinks",()=>{
 assert.equal(centeredTabPosition(175,200,600,300),350);
 assert.equal(centeredTabPosition(640,100,500,700),300);
 assert.equal(centeredTabPosition(640,100,100,0),100);
});
