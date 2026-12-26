import test from "node:test";
import assert from "node:assert/strict";
import {deriveDownloadsPage} from "../src/pages/downloadsPageModel.ts";
const game=(id,provider)=>({id,title:"Game "+id,provider});
const snapshot=(appId,phase,percent=null)=>({appId,transfer:phase?{phase,percent}:null});
const map=(...items)=>new Map(items.map(item=>[item.appId,item]));
test("Home tray, Library cards and Downloads share the provider-merged snapshots",()=>{
 const a=game(1),b=game(2,"gog"),c=game(3,"epic");
 const idle=snapshot(1,null),active=snapshot(2,"downloading",43),queued=snapshot(3,"queued");
 const model=deriveDownloadsPage(map(idle),map(active,queued),[a,b,c],c);
 assert.deepEqual([...model.downloads.keys()],[1,2,3]);
 assert.deepEqual(model.downloadRows,[{snapshot:active,game:b},{snapshot:queued,game:c}]);
 assert.deepEqual(model.activeDownloads,[active]);
 assert.equal(model.trayDownload,active);
 assert.equal(model.trayGame,b);
 assert.equal(model.trayPercent,43);
 assert.equal(model.snapshot,queued);
});
test("Paused and queued rows remain controllable but do not populate the active tray",()=>{
 const a=game(1),b=game(2,"gog");
 const model=deriveDownloadsPage(map(snapshot(1,"paused")),map(snapshot(2,"queued")),[a,b],a);
 assert.equal(model.downloadRows.length,2);
 assert.equal(model.activeDownloads.length,0);
 assert.equal(model.trayDownload,undefined);
 assert.equal(model.snapshot.transfer.phase,"paused");
});
test("External snapshots keep merge precedence and missing library entries do not render rows",()=>{
 const a=game(1,"gog");
 const local=snapshot(1,"queued"),external=snapshot(1,"downloading",60),unknown=snapshot(9,"verifying");
 const model=deriveDownloadsPage(map(local,unknown),map(external),[a],a);
 assert.equal(model.snapshot,external);
 assert.deepEqual(model.downloadRows,[{snapshot:external,game:a}]);
 assert.equal(model.trayDownload,external);
 assert.deepEqual(model.activeDownloads,[external,unknown]);
});
