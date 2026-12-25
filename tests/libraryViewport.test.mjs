import test from "node:test";
import assert from "node:assert/strict";
import {gridRowsInView,gridRenderRows,gridRowScrollTarget} from "../src/libraryViewport.ts";

test("the viewport adapts to taller, square and wide tiles",()=>{
 assert.equal(gridRowsInView(220,560),4);
 assert.equal(gridRowsInView(150,560),5);
 assert.equal(gridRowsInView(70,560),9);
 assert.deepEqual(gridRenderRows(8,9,30),Array.from({length:13},(_,i)=>i+6));
});
test("virtualized rows remain inside the library bounds",()=>{
 assert.deepEqual(gridRenderRows(0,4,3),[0,1,2]);
 assert.deepEqual(gridRenderRows(99,4,10),[7,8,9]);
 assert.deepEqual(gridRenderRows(0,4,0),[]);
});
test("a third fully visible row does not scroll unnecessarily",()=>{
 assert.equal(gridRowScrollTarget(2,170,0,550,12),0);
});
test("partially visible rows scroll just enough to clear the fade",()=>{
 assert.equal(gridRowScrollTarget(2,210,0,550,12),92);
 assert.equal(gridRowScrollTarget(0,210,92,550,12),0);
 assert.equal(gridRowScrollTarget(4,210,420,550,12),512);
});
test("invalid or unmeasurable rows leave the scroll alone",()=>{
 assert.equal(gridRowScrollTarget(1,0,100,550,12),100);
 assert.equal(gridRowScrollTarget(1,210,100,0,12),100);
});
