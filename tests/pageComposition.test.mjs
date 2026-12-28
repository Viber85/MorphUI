import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=path=>readFileSync(new URL("../src/"+path,import.meta.url),"utf8");
const home=read("Home.tsx");
test("The host mounts one shared model for each page and passes it to its view",()=>{
 for(const [hook,model,view] of [["useLibraryPage","libraryPage","LibraryPage"],["useCompletedPage","completedPage","CompletedGamesPage"],["useDownloadsPage","downloadsPage","DownloadsPage"]]){
  assert.equal((home.match(new RegExp("const "+model+"="+hook+"\\(","g"))||[]).length,1);
  assert.match(home,new RegExp("<"+view+" model=\\{"+model+"\\}"));
 }
 assert.match(home,/useActivity\(account,activityOpen,completedStore.entries,time\)/);
 assert.match(home,/const completedPage=useCompletedPage\(\{account,completedStore,/);
});
test("Page views preserve shared control zones and do not subscribe to transfer providers",()=>{
 const library=read("pages/LibraryPage.tsx"),completed=read("pages/CompletedGamesPage.tsx"),downloads=read("pages/DownloadsPage.tsx"),hook=read("pages/useDownloadsPage.ts");
 assert.match(library,/zone:"cover",index:row\*7\+j/);
 assert.match(completed,/zone:"completedCard",index:i/);
 assert.match(completed,/zone:"letter",index:i/);
 assert.match(downloads,/offset=\{10\+i\*2\}/);
 assert.match(downloads,/zone:"integration",index/);
 for(const view of [library,completed,downloads])assert.doesNotMatch(view,/\buse(?:Steam|Gog)Downloads\(/);
 assert.equal((hook.match(/useSteamDownloads\(/g)||[]).length,1);
 assert.equal((hook.match(/useGogDownloads\(/g)||[]).length,1);
});
