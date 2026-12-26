import test from "node:test";
import assert from "node:assert/strict";
import {classicGeometry} from "../src/layouts/classicGeometry.ts";

test("Classic header observes the scoped nodes, uses scaled coordinates and releases its observer",()=>{
 const oldObserver=globalThis.ResizeObserver,oldStyle=globalThis.getComputedStyle;
 let observer,hidden=false;
 globalThis.ResizeObserver=class {
  constructor(callback){this.callback=callback;this.nodes=[];observer=this;}
  observe(node){this.nodes.push(node);}
  disconnect(){this.disconnected=true;}
 };
 globalThis.getComputedStyle=()=>({width:"1000px"});
 const values=new Map();
 const tray={getBoundingClientRect:()=>({left:700,width:120})};
 const shell={getBoundingClientRect:()=>({width:300})};
 const header={querySelector:s=>s===".morph-status"?tray:s===".morph-tab-shell"?shell:null,
  getBoundingClientRect:()=>({left:20,width:hidden?0:800}),style:{setProperty:(name,value)=>values.set(name,value)}};
 const root={querySelector:s=>s===".morph-header"?header:null,getBoundingClientRect:()=>({left:0,width:1000})};
 try{
  const cleanup=classicGeometry.observeHeader(root,{library:false,grid:false});
  assert.deepEqual(observer.nodes,[root,header,tray,shell]);
  assert.equal(values.get("--morph-tab-center"),"600px");
  assert.equal(values.get("--morph-tab-max"),"464px");
  hidden=true;observer.callback();
  assert.equal(values.get("--morph-tab-max"),"464px");
  cleanup();assert.equal(observer.disconnected,true);
  hidden=false;
  const closeLibrary=classicGeometry.observeHeader(root,{library:true,grid:true});
  assert.equal(values.get("--morph-tab-center"),"600px");
  assert.equal(values.get("--morph-tab-max"),"763.5px");
  closeLibrary();assert.equal(observer.disconnected,true);
  assert.equal(classicGeometry.observeHeader(null,{library:false,grid:false}),undefined);
 }finally{
  globalThis.ResizeObserver=oldObserver;globalThis.getComputedStyle=oldStyle;
 }
});

test("Classic geometry marks moving carousel and scrolls non-cover focus into view",()=>{
 const classes=[],calls=[];
 const root={querySelector:selector=>{assert.equal(selector,".morph-carousel");return {classList:{add:name=>classes.push(name)}};}};
 classicGeometry.markSelectionMoving(root);
 assert.deepEqual(classes,["morph-moving"]);
 const node={scrollIntoView:opts=>calls.push(opts)};
 classicGeometry.revealFocus(node,{zone:"cover",index:3});
 classicGeometry.revealFocus(node,{zone:"transfer",index:0});
 assert.equal(calls.length,0);
 classicGeometry.revealFocus(node,{zone:"action",index:1});
 assert.deepEqual(calls,[{block:"nearest",inline:"nearest"}]);
});
