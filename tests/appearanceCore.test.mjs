import test from "node:test";
import assert from "node:assert/strict";
import {defaults,normalizeAppearance,appearanceStyle,splitAppearance,globalAppearanceStyle,layoutAppearanceStyle,previewAppearanceStyle} from "../src/appearanceCore.ts";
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
  "--morph-screenshot-outline-width":"1px","--morph-detail-outline-width":"1px","--morph-button-outline-width":"2px","--morph-card-outline":"#123456","--morph-play-outline":"#654321","--morph-card-outline-width":"0px","--morph-play-outline-width":"6px",
  "--morph-card-scale":"1.2","--morph-card-gap-scale":"0","--morph-card-gap-x":"0","--morph-card-gap-y":"1.5","--morph-card-radius":"9px","--morph-card-aspect":"1"
 });
});
test("default shape/radius inherit CSS and preview uses exactly the live token renderer",()=>{
 const css=appearanceStyle(defaults);
 assert.equal(css["--morph-card-aspect"],undefined);
 assert.equal(css["--morph-card-radius"],undefined);
 const preview=readFileSync("src/layouts/ClassicAppearancePreview.tsx","utf8");
 const home=readFileSync("src/Home.tsx","utf8");
 assert.match(preview,/style=\{previewAppearanceStyle\(draft\)\}/);
 assert.match(home,/style=\{appearanceStyle\(displayedAppearance\)\}/);
 assert.match(home,/Preview=\{editorDefinition.preview\}/);
 assert.doesNotMatch(preview,/--preview-/);
});

test("statistics and screenshot styles are global, with transparent backgrounds not faded content",()=>{
 const a=normalizeAppearance({...defaults,surface:"#123456",statsOpacity:50,screenshotOutline:"#abcdef",screenshotOutlineWidth:6});
 const {global,geometry}=splitAppearance(a);
 assert.equal(global.statsOpacity,50);
 assert.equal(global.screenshotOutlineWidth,6);
 assert.equal(geometry.statsOpacity,undefined);
 assert.equal(geometry.screenshotOutlineWidth,undefined);
 assert.equal(appearanceStyle(a)["--morph-stats-background"],"#12345680");
 assert.equal(appearanceStyle({...a,statsColor:"#654321",statsOpacity:0})["--morph-stats-background"],"#65432100");
 assert.equal(appearanceStyle({...a,statsColor:"#654321",statsOpacity:-1})["--morph-stats-background"],"#654321ff");
 assert.equal(appearanceStyle(defaults)["--morph-stats-background"],undefined);
 assert.equal(appearanceStyle(a)["--morph-screenshot-outline"],"#abcdef");
 assert.equal(appearanceStyle(a)["--morph-screenshot-outline-width"],"6px");
 assert.equal(appearanceStyle({...a,screenshotOutlineWidth:0})["--morph-screenshot-outline-width"],"0px");
 assert.equal(normalizeAppearance({statsOpacity:200,screenshotOutlineWidth:-5}).statsOpacity,100);
 assert.equal(normalizeAppearance({statsOpacity:200,screenshotOutlineWidth:-5}).screenshotOutlineWidth,0);
 for(const path of ["src/styles/classicContent.ts","src/styles/data.ts","src/styles/showcase.ts","src/styles/buttonAppearance.ts"]){
  const css=readFileSync(path,"utf8");
  assert.match(css,/--morph-stats-background/);
  assert.match(css,/--morph-detail-outline-width/);
 }
});

test("details and secondary button outline settings are global and have reset-safe preview tokens",()=>{
 const a=normalizeAppearance({detailOutline:"#112233",detailOutlineWidth:0,buttonOutline:"#ffaa00",buttonOutlineWidth:6});
 const {global,geometry}=splitAppearance(a);
 assert.equal(geometry.buttonOutlineWidth,undefined);
 assert.equal(geometry.detailOutline,undefined);
 assert.equal(global.detailOutlineWidth,0);
 const css=appearanceStyle(a);
 assert.equal(css["--morph-detail-outline"],"#112233");
 assert.equal(css["--morph-detail-outline-width"],"0px");
 assert.equal(css["--morph-button-outline"],"#ffaa00");
 assert.equal(css["--morph-button-outline-width"],"6px");
 assert.equal(previewAppearanceStyle(defaults)["--morph-button-outline"],"initial");
 assert.equal(previewAppearanceStyle(defaults)["--morph-stats-background"],"initial");
});
