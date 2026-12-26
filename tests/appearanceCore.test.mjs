import test from "node:test";
import assert from "node:assert/strict";
import {defaults,normalizeAppearance,appearanceStyle,splitAppearance,globalAppearanceStyle,layoutAppearanceStyle} from "../src/appearanceCore.ts";
import {readFileSync} from "node:fs";

test("legacy appearance restores geometry and accents without changing defaults",()=>{
 const old={accent:"#e52561",primary:"#101010",cardSize:110,cardGap:75,cardRadius:0,cardShape:"wide"};
 const a=normalizeAppearance(old);
 assert.equal(a.cardGapX,75);
 assert.equal(a.cardGapY,75);
 assert.equal(a.cardRadius,0);
 assert.equal(a.cardOutlineWidth,1);
 assert.equal(a.playOutlineWidth,1);
 assert.equal(a.menuFocus,"line");
 const {global,geometry}=splitAppearance(a);
 assert.equal(global.primary,"#101010");
 assert.equal(geometry.cardShape,"wide");
 assert.deepEqual({...global,...geometry},a);
});
test("shared preview/live style preserves all color and geometry tokens",()=>{
 const a=normalizeAppearance({...defaults,accent:"#ff8800",background:"#101112",surface:"#29384a",primary:"#ffffff",secondary:"#aabbcc",cardOutline:"#123456",playOutline:"#654321",cardShape:"square",cardSize:120,cardGapX:0,cardGapY:150,cardRadius:9,cardOutlineWidth:0,playOutlineWidth:6});
 const {global,geometry}=splitAppearance(a);
 assert.deepEqual(appearanceStyle(a),{...globalAppearanceStyle(global),...layoutAppearanceStyle(geometry)});
 assert.deepEqual(appearanceStyle(a),{
  "--morph-accent":"#ff8800","--morph-background":"#101112","--morph-rail-background":"#101112","--morph-library-scrim":"#101112d6",
  "--morph-surface":"#29384a","--morph-detail-surface":"#29384ab0","--morph-text-primary":"#ffffff","--morph-text-secondary":"#aabbcc",
  "--morph-card-outline":"#123456","--morph-play-outline":"#654321","--morph-card-outline-width":"0px","--morph-play-outline-width":"6px",
  "--morph-card-scale":"1.2","--morph-card-gap-scale":"0","--morph-card-gap-x":"0","--morph-card-gap-y":"1.5","--morph-card-radius":"9px","--morph-card-aspect":"1"
 });
});
test("default shape/radius inherit CSS and preview uses exactly the live token renderer",()=>{
 const css=appearanceStyle(defaults);
 assert.equal(css["--morph-card-aspect"],undefined);
 assert.equal(css["--morph-card-radius"],undefined);
 const preview=readFileSync("src/layouts/ClassicAppearancePreview.tsx","utf8");
 const home=readFileSync("src/Home.tsx","utf8");
 assert.match(preview,/style=\{appearanceStyle\(draft\)\}/);
 assert.match(home,/style=\{appearanceStyle\(appearance.preview\?\?appearance.value\)\}/);
 assert.match(home,/Preview=\{activeHomeLayout.preview\}/);
 assert.doesNotMatch(preview,/--preview-/);
});
