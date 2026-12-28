import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {HOME_CSS} from "../src/homeStyle.ts";
const read=path=>readFileSync(new URL("../src/"+path,import.meta.url),"utf8");

test("Classic presentation is registered as the default and is used by the non-grid host",()=>{
 const registry=read("layouts/homeLayoutRegistry.ts"),home=read("Home.tsx");
 assert.match(registry,/classicLayout=\{view:ClassicLayout,navigation:classicNavigation,geometry:classicGeometry,preview:ClassicAppearancePreview,label:"Classic",description:"[^"]+",css:""\}/);
 assert.match(registry,/const layouts=\{classic:classicLayout,showcase:showcaseLayout,data:dataLayout,coverflow:coverflowLayout,immersive:immersiveLayout,ribbon:ribbonLayout\}/);
 assert.match(registry,/DEFAULT_HOME_LAYOUT:HomeLayoutId="classic"/);
 assert.match(registry,/registeredLayoutId\(HOME_LAYOUT_IDS,DEFAULT_HOME_LAYOUT,id\)/);
 assert.match(home,/const activeHomeLayout=resolveHomeLayout\(homeLayout.id\)/);
 assert.match(home,/const layout=library\?classicLayout:activeHomeLayout/);
 assert.match(home,/const ActiveHomeLayout=layout.view/);
 assert.match(home,/<ActiveHomeLayout\s+carousel=\{\{visible,selectedIndex,downloads,control,transfer:install,library,activateGame:activateCover/);
 assert.doesNotMatch(home,/className="morph-carousel-wrap"/);
});

test("Classic view keeps original focus zones and delegates activation to the host",()=>{
 const view=read("layouts/ClassicLayout.tsx");
 assert.match(view,/control\(\{zone:"cover",index:i\}/);
 assert.match(view,/control\(\{zone:"cover",index:visible.length\}/);
 for(const index of [0,1,2,3])assert.ok(view.includes('zone:"action",index:'+index));
 for(const index of [0,1,2])assert.ok(view.includes('zone:"media",index:'+index));
 assert.match(view,/zone:"transfer",index/);
 assert.match(view,/zone:"timing",index:0/);
 assert.match(view,/ref=\{title\}/);
 assert.match(view,/\(\)=>activateGame\(g,i\)/);
 assert.match(view,/mediaLibrary,"Open local Steam media library"/);
 assert.doesNotMatch(view,/\b(callable|useInstall\(|useMetadata\(|Navigation\.|activateExternalGame|openSteamInstallWizard|trackLaunch)\b/);
});

test("shared rail and status bar retain native control point indices",()=>{
 const rail=read("components/NavigationRail.tsx"),status=read("components/StatusBar.tsx");
 for(let i=0;i<8;i++)assert.ok(rail.includes('zone:"rail",index:'+i));
 for(let i=0;i<5;i++)assert.ok(status.includes('zone:"status",index:'+i+'+(trayDownload?1:0)'));
 assert.match(status,/trayDownload&&control\(\{zone:"status",index:0\}/);
 assert.match(rail,/className="morph-indicator"/);
});

test("assembled CSS retains original class selectors and keeps cascade order",()=>{
 for(const selector of [".morph-carousel-wrap",".morph-detail",".morph-grid-row",".morph-activity-page",".morph-completed-picker-list",".morph-appearance-page"])assert.ok(HOME_CSS.includes(selector));
 assert.ok(HOME_CSS.indexOf(".morph-carousel{position:relative")<HOME_CSS.indexOf(".morph-carousel{gap:var(--home-gap)}"));
 assert.ok(HOME_CSS.indexOf(".morph-completed-grid{flex:1")<HOME_CSS.indexOf("/* Completed Games archive and picker share"));
});
