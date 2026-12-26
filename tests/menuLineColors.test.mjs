import test from "node:test";
import assert from "node:assert/strict";
import {HOME_CSS} from "../src/homeStyle.ts";

test("line focus uses theme accent on current tab and directly on the rail SVG",()=>{
 assert.match(HOME_CSS,/\[data-menu-focus="line"\] \.morph-filters \.morph-tab-target\{color:var\(--morph-accent\)\}/);
 assert.match(HOME_CSS,/\[data-menu-focus="line"\] \.morph-rail \[data-morph-line-target\]>svg/);
 assert.match(HOME_CSS,/\.morph-rail-target>svg\{color:var\(--morph-accent\)\}/);
 assert.match(HOME_CSS,/\.morph-rail-target>\.morph-label\{color:var\(--morph-accent\)\}/);
 assert.match(HOME_CSS,/\[data-menu-focus="line"\] \.morph-rail \.morph-control\{background-color:transparent!important;box-shadow:none!important\}/);
});
test("full focus shares one definition with the Appearance preview and both menu samples",()=>{
 const rule=HOME_CSS.match(/\.morph-home\[data-menu-focus="full"\] \.morph-filters \.morph-tab-target,\s*([^{}]+)\{([^{}]+)\}/);
 assert.ok(rule);
 for(const selector of ['.morph-rail [data-morph-line-target]','.morph-rail-target','.morph-appearance-preview-nav .morph-control.chosen','.morph-appearance-mini-rail .chosen','.morph-appearance-menu-sample.full>div:first-child','.morph-activity-periods .morph-tab-target','.morph-completed-segments .morph-tab-target'])assert.ok(rule[1].includes(selector),selector);
 for(const token of ['color:var(--morph-accent)!important','background-color:var(--morph-surface,#161719)!important','box-shadow:inset 0 0 0 1px var(--morph-accent)!important','border-radius:4px'])assert.ok(rule[2].includes(token),token);
 assert.match(HOME_CSS,/\[data-menu-focus="full"\] \.morph-tab-line,\s*\.morph-home\[data-menu-focus="full"\] \.morph-rail \.morph-indicator\{display:none!important\}/);
});

test("activity and picker tabs share the animated line without the generic focus outline",()=>{
 for(const group of ["morph-activity-periods","morph-completed-segments"]){
  assert.ok(HOME_CSS.includes('[data-menu-focus="line"] .'+group+' .morph-tab-target'));
  assert.ok(HOME_CSS.includes('[data-menu-focus="full"] .'+group+' .morph-tab-target'));
 }
 assert.ok(HOME_CSS.includes(".morph-activity-page .morph-control:not(.morph-activity-period):is("));
 assert.ok(HOME_CSS.includes(".morph-completed-button:not(.morph-completed-segment):is("));
 assert.doesNotMatch(HOME_CSS,/\.morph-activity-period\.morph-activity-active\{/);
});
