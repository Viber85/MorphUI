import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {FEATURE_CSS} from "../src/styles/feature.ts";
import {RIBBON_CSS} from "../src/styles/ribbon.ts";
import {CLASSIC_CONTENT} from "../src/styles/classicContent.ts";
import {SHELL_BASE} from "../src/styles/shellBase.ts";
import {SHOWCASE_CSS} from "../src/styles/showcase.ts";
import {DATA_CSS} from "../src/styles/data.ts";
const read=p=>readFileSync(new URL("../src/"+p,import.meta.url),"utf8");
test("all Home layout variants leave header font, spacing, height and controls to the shared shell",()=>{
 for(const css of [FEATURE_CSS,RIBBON_CSS,SHOWCASE_CSS,DATA_CSS]){
  assert.doesNotMatch(css,/\.morph-(?:header|tab-shell|tab-viewport|filters|status|bumper)(?=[\s.{:#>])/);
 }
 assert.match(SHELL_BASE,/\.morph-header\{[^}]*height:9vh/);
 assert.match(SHELL_BASE,/\.morph-filters\{[^}]*font-size:1.17cqw/);
 assert.doesNotMatch(FEATURE_CSS,/--morph-line:/);
 assert.doesNotMatch(read("layouts/homeLayoutRegistry.ts"),/fitTabs/);
 assert.doesNotMatch(read("layouts/classicGeometry.ts"),/fitTabs/);
});
test("feature lower descriptions and HLTB values have readable sizes without modifying the Classic shell",()=>{
 assert.match(CLASSIC_CONTENT,/\.morph-detail\{[^}]*font-size:min\(\.88cqw,1\.52vh\)/);
 assert.match(CLASSIC_CONTENT,/\.morph-times strong\{[^}]*font-size:1.4em/);
 assert.match(CLASSIC_CONTENT,/\.morph-times small\{[^}]*font-size:.91em/);
 assert.match(FEATURE_CSS,/--feature-body:min\(1.25cqw,2.05cqh\)/);
 assert.ok(1.25*.927>.88*1.3);
 assert.match(FEATURE_CSS,/--feature-value:calc\(var\(--feature-body\) \* 1.55\)/);
 assert.match(FEATURE_CSS,/--feature-label:calc\(var\(--feature-body\) \* .96\)/);
 assert.match(FEATURE_CSS,/\.morph-feature-copy p\{[^}]*font-size:var\(--feature-body\)/);
 assert.match(FEATURE_CSS,/\.morph-feature-value strong\{[^}]*font-size:var\(--feature-value\)/);
 assert.match(FEATURE_CSS,/\.morph-feature-value small\{[^}]*font-size:var\(--feature-label\)/);
 assert.match(RIBBON_CSS,/\.morph-ribbon-summary p\{[^}]*font-size:var\(--feature-body\)/);
 assert.match(RIBBON_CSS,/\.morph-ribbon-achievements \.morph-latest\{[^}]*font-size:var\(--feature-body\)/);
 assert.doesNotMatch(FEATURE_CSS,/\.morph-immersive \.morph-feature-value (?:strong|small)\{/);
});

test("every layout inherits Classic rail geometry, including icon size, focus indicator and expanded width",()=>{
 for(const css of [FEATURE_CSS,RIBBON_CSS,SHOWCASE_CSS,DATA_CSS,read("styles/whatToPlay.ts")])
  assert.doesNotMatch(css,/\.morph-rail(?=[\s.{:#>])/);
 assert.match(SHELL_BASE,/\.morph-rail\{[^}]*width:calc\(5\.1vw \+ var\(--shift\)\)[^}]*gap:2\.45vh/);
 assert.match(SHELL_BASE,/\.morph-rail svg\{[^}]*width:4vw/);
 assert.match(FEATURE_CSS,/\.morph-feature\{[^}]*inset:0 0 0 var\(--feature-inset,5\.1vw\)/);
 assert.doesNotMatch(FEATURE_CSS,/\.morph-appearance-mini-rail (?:svg|>span)/);
});
