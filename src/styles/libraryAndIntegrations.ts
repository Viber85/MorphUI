export const LIBRARY_AND_INTEGRATIONS=`.morph-home.morph-library .morph-scrim{background:var(--morph-library-scrim,rgba(4,9,16,.84))}
.morph-home .morph-toolbar{position:absolute;inset:10vh 4.7cqw auto 7.3cqw;height:6vh;display:flex;align-items:center;gap:1cqw;font-size:1.2cqw}
.morph-home .morph-toolbar strong{font-size:1.8cqw}
.morph-home .morph-toolbar small{margin-right:auto;font-size:1.1cqw}
.morph-home .morph-toolbar .morph-control{gap:.5em;padding:.35em}
.morph-home .morph-grid{position:absolute;inset:var(--grid-top) 4.25cqw var(--grid-bottom) 6.85cqw;
 mask-image:linear-gradient(to bottom,#000 calc(100% - var(--grid-fade)),transparent 100%);
 -webkit-mask-image:linear-gradient(to bottom,#000 calc(100% - var(--grid-fade)),transparent 100%);
 overflow-y:auto;scrollbar-width:none;overflow-anchor:none;scroll-padding-bottom:var(--grid-fade)}
.morph-home .morph-grid::-webkit-scrollbar{display:none}
.morph-home .morph-grid-row{height:var(--grid-step);padding:calc(var(--grid-gap-y) / 2) .45cqw;display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:var(--grid-gap)}
.morph-home .morph-tile{position:relative;overflow:hidden;border-radius:.9cqw;background:var(--morph-surface,#1a222e);outline-width:1px;text-align:center;font-size:1.12cqw}
.morph-home .morph-tile img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.morph-home .morph-check{position:absolute;top:.6cqw;right:.6cqw;font-size:1.55cqw;border-radius:50%;background:#111b}
.morph-home .morph-letters{position:absolute;inset:var(--grid-top) 0 calc(var(--grid-bottom) + var(--grid-fade)) auto;width:4.15cqw;display:grid;grid-template-rows:repeat(27,1fr);font-size:min(1.05cqw,1.8vh);text-align:center}
.morph-home .morph-letters span{opacity:.35}
.morph-home .morph-letters .morph-current{color:var(--morph-accent);font-weight:700}
.morph-home .morph-letters .morph-control.morph-focused{outline:none;background:white;color:#101316}
.morph-home .morph-grid-row{align-items:center}
.morph-home .morph-control.morph-tile{flex-direction:column;background:none;overflow:visible;outline:none}
.morph-home .morph-tile-art{position:relative;display:grid;place-items:center;overflow:hidden;background:var(--morph-surface,#1a222e);width:100%;height:calc(var(--grid-step) - var(--grid-gap-y));border-radius:.85cqw}
.morph-home .morph-tile:is(.morph-focused,.gpfocus,:focus-visible){z-index:1}
.morph-home .morph-tile:is(.morph-focused,.gpfocus,:focus-visible) .morph-tile-art{outline:var(--morph-card-outline-width,1px) solid var(--morph-card-outline,#fff);outline-offset:min(2px,calc(3px - var(--morph-card-outline-width,1px)));z-index:1}
.morph-home .morph-tile-info{display:flex;align-items:center;justify-content:space-between;position:absolute;inset:auto 0 0;padding:2.1cqw .48cqw .52cqw;background:linear-gradient(transparent,rgba(0,0,0,.78) 63%,rgba(0,0,0,.9));color:var(--morph-text-primary,white);pointer-events:none;font-size:min(.92cqw,1.6vh);line-height:1.2;white-space:nowrap}
.morph-home .morph-tile-info span{display:flex;align-items:center;gap:.22cqw}
.morph-home .morph-tile-info svg{font-size:1.16em}
.morph-home .morph-store-mark{display:grid;place-items:center;flex:none;color:var(--morph-text-primary,#fff);background:rgba(0,0,0,.72);width:clamp(20px,2.1vw,36px);height:clamp(20px,2.1vw,36px);border-radius:3px;font-size:clamp(13px,1.3vw,23px)}
.morph-home .morph-tile-art>.morph-store-mark{position:absolute;top:.45cqw;left:.45cqw;z-index:2;pointer-events:none}
.morph-home .morph-download-list{display:flex;flex-direction:column;gap:2vh}
.morph-home .morph-download-row{display:flex;align-items:center;gap:2vw;padding:1.5vh 0;border-bottom:1px solid rgba(255,255,255,.1)}
.morph-home .morph-download-art{width:7vw;height:13vh;flex:none;display:grid;place-items:center;background:var(--morph-surface,#20252c);overflow:hidden}
.morph-home .morph-download-art img{width:100%;height:100%;object-fit:cover}
.morph-home .morph-download-data{flex:1;min-width:0;display:flex;flex-direction:column;gap:.8vh}
.morph-home .morph-download-title{display:flex;align-items:center;gap:.7vw}
.morph-home .morph-download-title .morph-store-mark{background:none;width:auto;height:auto;opacity:.85}
.morph-home .morph-download-title small{font-size:clamp(11px,1vw,18px);color:var(--morph-text-secondary,#cbd6e5);border:1px solid #ffffff36;border-radius:4px;padding:1px 5px}
.morph-home .morph-download-data strong{font-size:clamp(14px,1.7vw,28px);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.morph-home .morph-download-meta{display:flex;justify-content:space-between;color:var(--morph-text-secondary,#b9bdc4);font-size:clamp(11px,1vw,17px)}
.morph-home .morph-download-progress{height:4px;background:#353a42}
.morph-home .morph-download-progress>span{display:block;height:100%;background:var(--morph-accent)}
.morph-home .morph-download-buttons{display:flex;gap:1vw}
.morph-home .morph-download-back{margin-bottom:2vh;padding:.7vh 1vw;font-size:clamp(12px,1vw,18px)}
.morph-home .morph-download-page .morph-integration-header{margin-bottom:1.5vh}
.morph-home .morph-letters{touch-action:none;user-select:none;cursor:pointer;pointer-events:auto}
.morph-home .morph-letters>*{pointer-events:none}
/* The alphabet rail stays above the transient overlay and keeps its native
   focus targets/pointer capture. Its container tracks the main content width. */
.morph-home .morph-alphabet-layer{position:absolute;inset:0 0 0 var(--shift);container-type:inline-size;pointer-events:none;z-index:4;transition:left var(--rail-motion)}
.morph-home .morph-alphabet-overlay{position:absolute;inset:0;z-index:4;display:grid;place-items:center;pointer-events:none;background:rgba(6,9,14,.60);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);opacity:0;visibility:hidden;transition:opacity 140ms ease,visibility 0s linear 140ms}
.morph-home .morph-alphabet-overlay.morph-alphabet-visible{opacity:1;visibility:visible;transition:opacity 120ms ease,visibility 0s}
.morph-home .morph-alphabet-overlay>span{font-size:clamp(72px,15vh,160px);font-weight:700;line-height:1;color:#fff;text-align:center}
.morph-home.morph-alphabet-active .morph-letters .morph-control.morph-focused{background:none;color:var(--morph-accent)}
@media(prefers-reduced-motion:reduce){.morph-home .morph-alphabet-layer,.morph-home .morph-alphabet-overlay{transition:none!important}}
.morph-home .morph-toolbar .morph-control,.morph-home .morph-sort-row .morph-control{outline-width:1px;outline-offset:1px;border-radius:.42vw}
.morph-home .morph-sort-layer{position:absolute;inset:0;z-index:5;display:flex;justify-content:flex-end;background:rgba(0,0,0,.54);overscroll-behavior:contain;touch-action:none}
.morph-home .morph-sort-panel{width:37vw;height:100%;padding:4vh 1.65vw 11vh;background:var(--morph-surface,#0b1425);color:var(--morph-text-primary,white);display:grid;grid-template-rows:8vh repeat(11,1fr);font-size:min(1.48vw,2.38vh)}
.morph-home .morph-sort-panel h2{margin:0;padding-left:.9vw;display:flex;align-items:center;gap:.55em;font-size:1.42em;font-weight:600}
.morph-home .morph-sort-row{position:relative;display:flex;align-items:center;white-space:nowrap}
.morph-home .morph-sort-row .morph-sort-choice{width:100%;height:5.8vh;justify-content:flex-start;padding:0 1vw;font-weight:400}
.morph-home .morph-sort-choice:is(.morph-focused,:focus-visible){background:rgba(255,255,255,.065)}
.morph-home .morph-direction{position:absolute;right:.7vw;display:flex;align-items:center;pointer-events:none;font-size:.95em}
.morph-home .morph-direction button{display:grid;place-items:center;pointer-events:auto;background:none;color:var(--morph-text-primary,white);border:0;padding:0;width:2.55vw;height:5.6vh;font:inherit;cursor:pointer}
.morph-home .morph-direction button svg{font-size:1.45em}
.morph-home .morph-applied{margin-left:.5vw;color:var(--morph-accent);font-size:1.35em}
.morph-home .morph-sort-layer + .morph-hints{z-index:6;right:2.2vw}
.morph-home.morph-integrations-open{background:var(--morph-background,#101419)}
.morph-home.morph-integrations-open .morph-rail{background:var(--morph-rail-background,#0b0e12);width:5.1vw;transition:none}
.morph-home.morph-integrations-open .morph-label{display:none}
.morph-home.morph-integrations-open .morph-rail .morph-control.morph-active{color:var(--morph-text-primary,#fff);border-left:2px solid var(--morph-accent)}
.morph-home .morph-rail .morph-control:is(.morph-focused,:focus-visible){outline:none!important;box-shadow:none!important}
.morph-home.morph-integrations-open .morph-rail .morph-control.morph-active{border-left:0}
.morph-home .morph-integration-page{position:absolute;inset:0 0 0 5.1vw;padding:4.5vh 4.5vw 9vh;overflow:auto;background:var(--morph-background,#101419);color:var(--morph-text-primary,#fff)}
.morph-home .morph-integration-header{display:flex;align-items:center;justify-content:space-between;margin-bottom:4vh}
.morph-home .morph-integration-header h1{font-size:clamp(24px,3vw,48px);font-weight:600;margin:0}
.morph-home .morph-integration-status{display:flex;align-items:center;gap:.8vw;color:var(--morph-text-secondary,#b9bdc4);font-size:clamp(12px,1.4vw,24px)}
.morph-home .morph-integration-page h2{margin:0 0 1.8vh;color:var(--morph-text-secondary,#a8adb5);font-size:clamp(12px,1.3vw,22px);font-weight:500;text-transform:uppercase;letter-spacing:.04em}
.morph-home .morph-integration-list{display:flex;flex-direction:column;gap:1.3vh;max-width:100%}
.morph-home .morph-integration-row{display:flex;justify-content:flex-start;align-items:center;gap:1.7vw;padding:1.8vh 1.8vw;min-height:12vh;width:100%;outline-width:1px;outline-offset:0;background:transparent;text-align:left;border-radius:4px}
.morph-home .morph-integration-row>svg{flex:none;width:2.4vw;height:2.4vw}
.morph-home .morph-integration-name{display:flex;flex:1;min-width:0;flex-direction:column;gap:.5vh}
.morph-home .morph-integration-name strong{font-size:clamp(15px,1.9vw,30px);font-weight:500}
.morph-home .morph-integration-name small,.morph-home .morph-integration-state{font-size:clamp(11px,1.3vw,22px);color:var(--morph-text-secondary,#a8adb5)}
.morph-home .morph-integration-state{flex:none;white-space:nowrap;display:flex;align-items:center;gap:.55em}
.morph-home .morph-integration-state svg{width:1.15em;height:1.15em;flex:none}
.morph-home .morph-provider-connected{color:var(--morph-text-primary,#fff)}
.morph-home .morph-provider-disconnected{color:var(--morph-text-secondary,#a8adb5)}
.morph-home .morph-integration-row .morph-integration-chevron{width:1.4vw;height:1.4vw;color:var(--morph-text-secondary,#a8adb5)}
.morph-home .morph-integration-row:is(.morph-focused,:focus-visible){background:rgba(255,255,255,.035);outline-color:#fff}
.morph-home.morph-integrations-open .morph-hints{display:flex;right:4.5vw;z-index:4}
.morph-home .morph-sgdb-input{width:32%;min-width:0;background:var(--morph-rail-background,#0b0e12);color:var(--morph-text-primary,white);border:1px solid #565b62;padding:.6em;font:inherit;border-radius:4px}
.morph-home .morph-sgdb-message{color:var(--morph-text-secondary,#b9bdc4);font-size:clamp(12px,1.3vw,20px);margin:1vh 1.8vw}

.morph-home .morph-header{justify-content:space-between;padding-left:9.8cqw;padding-right:3.3cqw;gap:2cqw}
.morph-home .morph-header .morph-status{position:relative;right:auto;top:auto;transform:none;flex:none}
.morph-home .morph-tab-shell{display:flex;align-items:center;gap:.8cqw;min-width:0;max-width:65%;flex:1}
.morph-home .morph-tab-viewport{overflow-x:auto;overflow-y:hidden;scrollbar-width:none;min-width:0;max-width:100%;padding:3px 2px;touch-action:none}
.morph-home .morph-tab-viewport::-webkit-scrollbar{display:none}
.morph-home .morph-tab-viewport .morph-filters{width:max-content;margin:0!important;gap:1.1cqw;font-size:1.17cqw}
.morph-home .morph-filters .morph-control{flex:none}
.morph-home .morph-tab-shell>.morph-bumper{flex:none;font-size:1cqw}
.morph-home .morph-library-heading{margin-top:3vh!important}
.morph-home .morph-tabs-page{padding-top:3vh}
.morph-home .morph-tab-manager-header,.morph-home .morph-tab-smart-heading{display:flex;align-items:center;gap:2vw;margin-bottom:2vh}
.morph-home .morph-tab-manager-header h2,.morph-home .morph-tab-smart-heading h3{margin:0;color:var(--morph-text-primary,white);font-size:2vw}
.morph-home .morph-tab-manager-header p,.morph-home .morph-tab-manager-caption,.morph-home .morph-tab-manager-note{color:var(--morph-text-secondary,#a8adb5);font-size:1.15vw}
.morph-home .morph-tab-manager-layout{display:grid;grid-template-columns:30% minmax(0,1fr);gap:3vw}
.morph-home .morph-tab-manager-list,.morph-home .morph-tab-manager-editor,.morph-home .morph-tab-manager-create{display:flex;flex-direction:column;gap:1vh}
.morph-home .morph-tab-manager-row,.morph-home .morph-tab-picker-game{display:flex;flex-direction:column;align-items:flex-start;padding:1vh 1vw;border-radius:3px;outline:1px solid transparent}
.morph-home .morph-tab-manager-row span,.morph-home .morph-tab-picker-game span{font-size:1.1vw;color:var(--morph-text-secondary,#a8adb5)}
.morph-home .morph-tab-manager-selected{border-left:2px solid var(--morph-accent)}
.morph-home .morph-tab-manager-actions,.morph-home .morph-tab-picker-toolbar,.morph-home .morph-tab-picker-search,.morph-home .morph-tab-smart-join{display:flex;gap:.8vw;flex-wrap:wrap;align-items:center}
.morph-home .morph-tab-manager-action,.morph-home .morph-tab-smart-choice,.morph-home .morph-tab-smart-option,.morph-home .morph-tab-smart-rule-picker{display:flex;align-items:center;gap:.5vw;padding:1vh 1vw;outline:1px solid transparent;border-radius:3px;background:var(--morph-surface,#20252c)}
.morph-home .morph-tab-manager-primary,.morph-home .morph-tab-smart-choice-active{color:var(--morph-accent)}
.morph-home .morph-tab-manager-row.morph-focused,.morph-home .morph-tab-picker-game.morph-focused,.morph-home .morph-tab-manager-action.morph-focused,.morph-home .morph-tab-smart-choice.morph-focused,.morph-home .morph-tab-smart-option.morph-focused,.morph-home .morph-tab-smart-rule-picker.morph-focused{outline:1px solid white}
.morph-home .morph-tab-picker-list{display:flex;flex-direction:column;gap:.5vh}
.morph-home .morph-tab-picker-game{flex-direction:row;align-items:center;gap:1vw}
.morph-home .morph-tab-picker-game img{width:3vw;height:5vh;object-fit:cover}
.morph-home .morph-tab-picker-game-text{flex:1;display:flex;flex-direction:column}
.morph-home .morph-tab-smart-rule{display:flex;align-items:center;gap:1vw;flex-wrap:wrap;margin:1vh 0}
.morph-home .morph-tab-smart-options{width:100%;display:flex;flex-wrap:wrap;gap:.5vw}
.morph-home .morph-tab-manager-error{color:#ff9ba9}

.morph-home .morph-library-heading{margin-top:0!important}
.morph-home .morph-integrations-heading{margin-top:2vh!important}
.morph-home .morph-integration-page:not(.morph-tabs-page):not(.morph-download-page) .morph-integration-row{min-height:10vh;padding:1vh 1.8vw}
.morph-home .morph-ui-revision{font-size:12px;color:var(--morph-text-secondary,#a8adb5);font-weight:400}

`;
