import test from "node:test";
import assert from "node:assert/strict";
import {appearanceMove,colorRows} from "../src/appearanceNavigation.ts";
import {readFileSync} from "node:fs";
const dirs=["up","down","left","right"];
const ids=[...colorRows.flat(),40,41,42,43,44,46,45,47,48,50,51,52,53,54,55,56,57,130,131];
const key=p=>p.zone+":"+p.index;
test("all appearance controls are reachable from rail and have valid directional destinations",()=>{
 const points=[...ids.map(index=>({zone:"appearance",index})),...Array.from({length:8},(_,index)=>({zone:"rail",index}))];
 const allowed=new Set(points.map(key)),seen=new Set(),queue=[{zone:"rail",index:5}];
 while(queue.length){const p=queue.shift();if(seen.has(key(p)))continue;seen.add(key(p));for(const d of dirs){const n=appearanceMove(p,d);if(n){assert.ok(allowed.has(key(n)),key(n));queue.push(n);}}}
 assert.deepEqual([...allowed].filter(k=>!seen.has(k)),[]);
 for(const p of points)for(const d of dirs){const n=appearanceMove(p,d);if(n)assert.ok(allowed.has(key(n)));}
});
test("color rows, preview, menu samples and save/cancel connect across columns",()=>{
 const move=(index,d)=>appearanceMove({zone:"appearance",index},d);
 const p=index=>({zone:"appearance",index});
 assert.deepEqual(move(7,"right"),p(50));
 assert.deepEqual(move(50,"left"),p(7));
 assert.deepEqual(move(50,"down"),p(52));
 assert.deepEqual(move(52,"right"),p(53));
 assert.deepEqual(move(53,"down"),p(56));
 assert.deepEqual(move(56,"left"),p(55));
 assert.deepEqual(move(55,"left"),p(54));
 assert.deepEqual(move(54,"up"),p(131));
 assert.deepEqual(move(48,"down"),p(57));
 assert.deepEqual(move(57,"down"),p(130));
 assert.deepEqual(move(57,"up"),p(48));
 assert.equal(move(57,"left"),null);
 assert.equal(move(57,"right"),null);
});
test("appearance is full screen rather than embedded in a Steam confirm dialog",()=>{
 const home=readFileSync("src/Home.tsx","utf8");
 const panel=readFileSync("src/appearance.tsx","utf8");
 assert.ok(!home.includes('strTitle="Appearance"'));
 assert.ok(home.includes('appearanceMove(p,d)'));
 assert.ok(home.includes('appearancePicker.current'));
 assert.ok(panel.includes('morph-appearance-workspace'));
 assert.ok(panel.includes('store.setPreview(null)'));
 assert.ok(panel.includes('if(ok)setMessage("Changes saved")'));
 assert.ok(!panel.includes('if(ok)onClose()'));
 assert.ok(readFileSync('src/appearanceCore.ts','utf8').includes('cardGapX'));
 assert.ok(readFileSync('src/appearanceCore.ts','utf8').includes('cardGapY'));
 assert.ok(panel.includes('if(cancel){const next='));
});

test("outline rows are connected to the geometry controls",()=>{
 const move=(index,d)=>appearanceMove({zone:"appearance",index},d);
 assert.deepEqual(move(38,"down"),{zone:"appearance",index:70});
 assert.deepEqual(move(70,"down"),{zone:"appearance",index:78});
 assert.deepEqual(move(78,"down"),{zone:"appearance",index:116});
});

test("outline width controls are in the card settings sequence",()=>{
 const move=(index,d)=>appearanceMove({zone:"appearance",index},d);
 assert.deepEqual(move(46,"down"),{zone:"appearance",index:45});
 assert.deepEqual(move(45,"down"),{zone:"appearance",index:47});
 assert.deepEqual(move(47,"down"),{zone:"appearance",index:48});
 assert.equal(move(45,"left"),null);
 assert.equal(move(47,"right"),null);
});

test("global panel controls navigate from colors through sliders and back to footer",()=>{
 const move=(index,d)=>appearanceMove({zone:"appearance",index},d);
 assert.deepEqual(move(116,"down"),{zone:"appearance",index:126});
 assert.deepEqual(move(126,"down"),{zone:"appearance",index:43});
 assert.deepEqual(move(130,"down"),{zone:"appearance",index:131});
 assert.deepEqual(move(131,"down"),{zone:"appearance",index:54});
 assert.equal(move(130,"left"),null);
 assert.equal(move(131,"right"),null);
});
