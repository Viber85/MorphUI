import test from "node:test";
import assert from "node:assert/strict";
import {ALL_BACKUP_CATEGORIES,backupDue,backupMove,collectBrowser,mergeBrowser,defaultBackupPrefs,localCategory,normalizeBackupPrefs} from "../src/backupCore.ts";
const storage=(data={})=>{const m=new Map(Object.entries(data));return {get length(){return m.size},key:i=>[...m.keys()][i]??null,getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}};
test("allowlisted browser data is account scoped and excludes authentication",()=>{
 const mem=storage({"morph.downloads.123":"{}", "morph.downloads.456":"{}", "morph.play.123.gog.1":"42","morphui.recommendation.metadata.v3":"{}","morph.activity.outbox.123":"[]","morph.ribbon.crop.123.steam.42":"{}","morph.shortcut.123.3000000000":"morph.play.123.gog.1","steam.token":"private","morph.backup.config.123":"{}"});
 const values=collectBrowser(mem,"123",ALL_BACKUP_CATEGORIES);
 assert.equal(Object.keys(values).length,6);
 assert.equal(localCategory("morph.play.123.gog.1","123"),"activity");
 assert.equal(localCategory("morph.downloads.456","123"),undefined);
 assert.deepEqual(collectBrowser(mem,"123",["downloads"]),{"morph.downloads.123":"{}"});
});
test("restore merges playtime and skips unknown shortcuts, supports undo",()=>{
 const mem=storage({"morph.play.123.gog.1":"1000","morph.downloads.123":"old"});
 const undo=mergeBrowser(mem,"123",["downloads","activity","setup"],{"morph.play.123.gog.1":"100","morph.downloads.123":"new","morph.shortcut.123.3000000000":"morph.play.123.gog.1"},new Set());
 assert.equal(mem.getItem("morph.play.123.gog.1"),"1000");
 assert.equal(mem.getItem("morph.downloads.123"),"new");
 assert.equal(mem.getItem("morph.shortcut.123.3000000000"),null);
 undo();assert.equal(mem.getItem("morph.downloads.123"),"old");
});
test("restore rollback on rejected account or storage quota",()=>{
 const mem=storage({"morph.downloads.123":"old"});
 assert.throws(()=>mergeBrowser(mem,"123",["downloads"],{"morph.downloads.123":"new","morph.downloads.456":"foreign"},new Set()));
 assert.equal(mem.getItem("morph.downloads.123"),"old");
});
test("daily and weekly schedules opt in and use last verified success",()=>{
 const p=defaultBackupPrefs();assert.equal(backupDue(p,1e12),false);
 assert.equal(backupDue({...p,schedule:"daily",last:1000},86400999),false);
 assert.equal(backupDue({...p,schedule:"daily",last:1000},86401000),true);
 assert.equal(normalizeBackupPrefs({schedule:"invalid",categories:["bogus"]}).schedule,"off");
});
test("backup page is reachable using the controller in both columns",()=>{
 const p=i=>({zone:"integration",index:i});
 assert.deepEqual(backupMove({zone:"rail",index:5},"right"),p(0));
 assert.deepEqual(backupMove(p(0),"right"),p(1));
 assert.deepEqual(backupMove(p(1),"down"),p(3));
 assert.deepEqual(backupMove(p(8),"down"),p(10));
 assert.deepEqual(backupMove(p(10),"down"),p(11));
 assert.deepEqual(backupMove(p(11),"right"),p(12));
 assert.deepEqual(backupMove(p(12),"down"),p(14));
 assert.deepEqual(backupMove(p(14),"down"),p(15));
 assert.deepEqual(backupMove(p(2),"left"),{zone:"rail",index:5});
});
