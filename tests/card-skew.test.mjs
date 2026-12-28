import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {defaults,normalizeAppearance,appearanceStyle,splitAppearance,libraryAppearanceFrom} from '../src/appearanceCore.ts';
import {editorRows,appearanceEditorMove} from '../src/appearanceEditorNavigation.ts';
import {geometrySliders,sliderAt,sliderStep} from '../src/appearanceNavigation.ts';
import {CARD_SKEW} from '../src/styles/cardSkew.ts';

test('legacy settings keep every card straight and Home only on',()=>{
 const a=normalizeAppearance({cardSize:110});
 assert.equal(a.cardSkew,0);assert.equal(a.cardSkewHomeOnly,true);
 assert.equal(appearanceStyle(a)['--morph-card-skew'],undefined);
 for(const angle of [-25,-15,-8,0,8,15,25]){
  const normalized=normalizeAppearance({cardSkew:angle,cardSkewHomeOnly:false});
  const clamped=Math.max(-15,Math.min(15,angle));assert.equal(normalized.cardSkew,clamped);
  assert.equal(splitAppearance(normalized).geometry.cardSkewHomeOnly,false);
  const css=appearanceStyle(normalized);
  if(clamped){assert.equal(css['--morph-card-skew'],clamped+'deg');assert.equal(css['--morph-card-unskew'],-clamped+'deg');assert.ok(Number(css['--morph-skew-zoom'])>=1);}
 }
 assert.equal(normalizeAppearance({cardSkew:'8',cardSkewHomeOnly:'false'}).cardSkewHomeOnly,true);
});
test('Home only controls Library skew without overwriting its Classic geometry',()=>{
 const classic={...defaults,cardSize:80,cardGapX:125,cardShape:'square',cardSkew:8};
 const home={...defaults,cardSize:120,cardSkew:-8,cardSkewHomeOnly:true,accent:'#123456'};
 const straight=libraryAppearanceFrom(home,classic);assert.equal(straight.cardSkew,0);assert.equal(straight.cardSize,80);assert.equal(straight.cardShape,'square');assert.equal(straight.accent,'#123456');
 const tilted=libraryAppearanceFrom({...home,cardSkewHomeOnly:false},classic);assert.equal(tilted.cardSkew,-8);assert.equal(tilted.cardGapX,125);assert.ok(!tilted.cardSkewHomeOnly);
});
test('both skew options are reachable in every card-bearing layout; no phantom Immersive controls',()=>{
 const slider=geometrySliders.find(r=>r[0]==='cardSkew');assert.deepEqual(slider.slice(2),[-15,15,1,2030]);
 for(const ribbon of [false,true]){const rows=editorRows('cards',6,false,ribbon).flat();assert.ok(rows.includes(2030));assert.ok(rows.includes(2031));assert.deepEqual(appearanceEditorMove({zone:'appearance',index:2030},'down','cards',6,false,false,ribbon),{zone:'appearance',index:2031});}
 assert.ok(!editorRows('cards',6,true,false).flat().includes(2030));assert.equal(sliderAt(0,-15,15,1),-15);assert.equal(sliderAt(1,-15,15,1),15);assert.equal(sliderStep(15,-15,15,1,'right'),15);
});
test('same frame transform applies to focused and idle covers; upright artwork and Ribbon controls',()=>{
 assert.match(CARD_SKEW,/\.morph-carousel-card,\.morph-tile-art\)\{transform:skewX/);
 assert.match(CARD_SKEW,/translate\(-50%,-50%\) skewX/);
 assert.match(CARD_SKEW,/\.morph-data-art>img\{transform:skewX\(var\(--morph-card-unskew\)\) scale/);
 assert.match(CARD_SKEW,/\.morph-data-active/);
 assert.match(CARD_SKEW,/--skew-edge:calc\(29.35cqh/);
 for(const path of ['ClassicAppearancePreview','DataAppearancePreview','ShowcaseAppearancePreview','FeatureLayouts'])assert.match(readFileSync('src/layouts/'+path+'.tsx','utf8'),/data-card-skew=\{draft.cardSkew\|\|undefined\}/);
 assert.match(readFileSync('src/Home.tsx','utf8'),/data-card-skew=\{displayedAppearance.cardSkew\|\|undefined\}/);
});
