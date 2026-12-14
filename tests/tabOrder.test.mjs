import test from "node:test";
import assert from "node:assert/strict";
import {DEFAULT_LIBRARY_TABS,newLibraryTab,moveLibraryTab,normalizeLibraryTabs,visibleHomeTabs} from "../src/libraryTabs.ts";
test("Apps can cross built-in tabs and stay before Installed after reload",()=>{
 const id="custom-apps12345";
 let tabs=newLibraryTab(DEFAULT_LIBRARY_TABS,"Apps","all",id,"manual");
 for(let i=tabs.length-1;i>1;i--)tabs=moveLibraryTab(tabs,id,-1);
 const saved=normalizeLibraryTabs(JSON.parse(JSON.stringify(tabs)));
 for(const rows of [saved,visibleHomeTabs(saved)]){
  assert.deepEqual(rows.slice(0,3).map(t=>t.id),["AllGames",id,"Installed"]);
 }
 assert.equal(moveLibraryTab(saved,id,1)[2].id,id);
});