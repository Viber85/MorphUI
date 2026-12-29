import {cardFit} from "../src/components/cardFit.ts";
import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=p=>readFileSync(new URL("../src/"+p,import.meta.url),"utf8");
test("explicit card shapes select appropriate artwork and preserve the original aspect ratio",()=>{
 const art=read("components/GameArtwork.tsx");
 assert.match(art,/shape==="wide"\s*\?\[\.\.\.new Set\(\[\.\.\.wideCapsuleCandidates\(game\),\.\.\.heroCandidates\(game\),\.\.\.posterCandidates\(game\)\]/);
 assert.match(art,/:posterCandidates\(game\)/);
 assert.match(art,/style=\{cardFit\[shape\]\}/);
 assert.match(art,/key=\{game.id\+":"\+shape\+":"\+urls.join/);
});
test("shape-aware artwork is shared by the home layouts, library and previews",()=>{
 const feature=read("layouts/FeatureLayouts.tsx");
 assert.match(feature,/<CardArtwork game=\{g\} shape=\{shape\}/);
 assert.match(feature,/shape=\{c\?\.cardShape\?\?preview\?\.draft.cardShape\?\?"default"\}/);
 assert.match(read("layouts/ClassicLayout.tsx"),/<CardArtwork game=\{g\} shape=\{cardShape\}/);
 assert.match(read("pages/LibraryPage.tsx"),/<CardArtwork game=\{g\} shape=\{cardShape\}/);
 for(const p of ["Classic","Showcase"])assert.match(read("layouts/"+p+"AppearancePreview.tsx"),/art\(g,draft.cardShape\)/);
 assert.match(read("Home.tsx"),/cardShape:displayedAppearance.cardShape/);
 assert.match(read("Home.tsx"),/<LibraryPage model=\{libraryPage\} cardShape=\{displayedAppearance.cardShape\}/);
});

test("Square and Wide fill every edge while Default and Poster keep their previous fit",()=>{
 const {square,wide,poster,default:standard}=cardFit;
 assert.equal(standard,undefined);
 assert.equal(poster.objectFit,"contain");
 assert.equal(square.objectFit,"cover");
 assert.equal(square.objectPosition,"50% 35%");
 assert.equal(wide.objectFit,"cover");
 assert.equal(wide.objectPosition,"center");
});
