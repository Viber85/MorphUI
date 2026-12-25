import test from "node:test";
import assert from "node:assert/strict";
import {HOME_CSS} from "../src/homeStyle.ts";

test("line focus uses theme accent on current tab and directly on the rail SVG",()=>{
 assert.match(HOME_CSS,/\[data-menu-focus="line"\] \.morph-filters \.morph-tab-target\{color:var\(--morph-accent\)\}/);
 assert.match(HOME_CSS,/\[data-menu-focus="line"\] \.morph-rail \[data-morph-line-target\]>svg/);
 assert.match(HOME_CSS,/\.morph-rail-target>svg\{color:var\(--morph-accent\)\}/);
 assert.doesNotMatch(HOME_CSS,/\[data-menu-focus="line"\][^\n{]*\.morph-label\{[^}]*color:/);
});
test("full focus retains its own accent outline and fill",()=>{
 assert.match(HOME_CSS,/\[data-menu-focus="full"\] \.morph-rail \.morph-rail-target\{[^}]*box-shadow:inset 0 0 0 1px var\(--morph-accent\)/);
});
