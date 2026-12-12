import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
test("active UI version matches the packaged release",()=>{
 const version=JSON.parse(readFileSync("package.json","utf8")).version;
 assert.ok(readFileSync("src/UpdatesPanel.tsx","utf8").includes('const ACTIVE_UI="'+version+'"'));
});
