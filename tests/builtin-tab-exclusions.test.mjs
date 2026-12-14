import test from "node:test";
import assert from "node:assert/strict";
import {DEFAULT_LIBRARY_TABS,assignSmartExceptions,gamesForLibraryTab,newLibraryTab,assignManualGames} from "../src/libraryTabs.ts";
test("built-in exclusions are local and reversible",()=>{
 const game={id:123,installed:true,nonSteam:true};
 const games=[game];
 let tabs=assignSmartExceptions(DEFAULT_LIBRARY_TABS,"Installed","exclude",["steam:123"]);
 tabs=newLibraryTab(tabs,"Apps","all","custom-apps1","manual");
 tabs=assignManualGames(tabs,"custom-apps1",["steam:123"]);
 const get=id=>gamesForLibraryTab(tabs.find(t=>t.id===id),games).games;
 assert.equal(get("Installed").length,0);
 assert.equal(get("AllGames").length,1);
 assert.equal(get("custom-apps1").length,1);
 tabs=assignSmartExceptions(tabs,"Installed","exclude",[]);
 assert.equal(get("Installed").length,1);
});
