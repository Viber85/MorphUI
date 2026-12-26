export const HOME_CSS=`
.morph-home{position:relative;isolation:isolate;width:100%;height:100vh;min-height:0;box-sizing:border-box;overflow:hidden;background:var(--morph-background,#000);color:var(--morph-text-primary,white);display:block;--morph-accent:#e52561;--morph-line:3px}
.morph-home *{box-sizing:border-box}
.morph-home .morph-hero,.morph-home .morph-scrim{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:-1}
.morph-home .morph-hero{inset:auto;left:50%;top:50%;transform:translate(-50%,-50%);width:100%;height:auto;max-height:100%;object-fit:contain;mask-image:linear-gradient(to bottom,transparent,#000 15%,#000 82%,transparent);-webkit-mask-image:linear-gradient(to bottom,transparent,#000 15%,#000 82%,transparent)}
.morph-home .morph-scrim{background:radial-gradient(ellipse 52% 54% at 50% 46%,rgba(0,0,0,.60),rgba(0,0,0,.72) 48%,rgba(0,0,0,.92) 85%,var(--morph-background,#000) 100%)}
.morph-home .morph-control{cursor:pointer;outline:2px solid transparent;outline-offset:2px;border-radius:4px;display:flex;align-items:center;justify-content:center;min-width:0;flex-shrink:0}
.morph-home .morph-control.morph-focused,.morph-home .morph-control:focus-visible{outline-color:#fff}
.morph-home .morph-header .morph-control>*{pointer-events:none}
.morph-home .morph-header .morph-control{pointer-events:auto}
.morph-home .morph-header .morph-status{z-index:2;touch-action:manipulation}
.morph-home .morph-header{position:relative;z-index:2;height:9vh;display:flex;align-items:center;justify-content:center}
.morph-home .morph-filters{position:relative;display:flex;gap:1.1cqw;align-items:center;font-size:1.17cqw;white-space:nowrap;text-transform:uppercase}
.morph-home .morph-filters .morph-control{padding:.5vh .18cqw;color:var(--morph-text-secondary,#eee);border-radius:0;outline:none;border-bottom:var(--morph-line) solid transparent}
.morph-home .morph-indicator{position:absolute;background:var(--morph-accent);pointer-events:none;border-radius:0}
/* Keep the line physically attached to its tab. Only its temporary
   transform is animated, so resize/scroll cannot leave a stale offset. */
.morph-home .morph-filters .morph-control{position:relative}
.morph-home .morph-tab-line{position:absolute;left:0;right:0;bottom:calc(-1 * var(--morph-line));height:var(--morph-line);background:var(--morph-accent);pointer-events:none;visibility:hidden;transform-origin:left center}
.morph-home .morph-tab-target>.morph-tab-line{visibility:visible}
.morph-home .morph-rail .morph-indicator{top:0;left:.55vw;width:var(--morph-line);height:clamp(16.8px,2.16vw,32.8px)}
@media(prefers-reduced-motion:no-preference){
 .morph-home .morph-indicator{transition:transform 155ms cubic-bezier(.22,1,.36,1),width 155ms cubic-bezier(.22,1,.36,1)}
}
.morph-home .morph-filters .morph-disabled:is(.morph-focused,:focus-visible){opacity:1;color:#999}
.morph-home .morph-filters .morph-disabled{opacity:.42}
.morph-home .morph-bumper{font-size:.86em;font-weight:700;color:#101316;background:#fff;border-radius:6px 6px 0 0;padding:0 6px}
.morph-home .morph-status{position:absolute;right:3.3cqw;top:50%;transform:translateY(-50%) scale(1.1);transform-origin:right center;display:flex;align-items:center;gap:.6cqw;font-size:clamp(10px,.87cqw,14px)}
.morph-home .morph-status .morph-control{gap:3px;padding:3px;font-size:clamp(14px,1.4cqw,22px)}
.morph-home .morph-status small{font-size:clamp(10px,1.008cqw,15.84px);white-space:nowrap;margin-right:-.6cqw}
.morph-home .morph-status img{width:1.9cqw;height:1.9cqw;border-radius:50%}
 .morph-home{--rail-motion:220ms cubic-bezier(.22,1,.36,1);--rail-extra:clamp(124px,10.8vw,210px);--shift:0px}
.morph-home:not(.morph-integrations-open):has(.morph-rail[aria-expanded="true"]){--shift:var(--rail-extra)}
.morph-home .morph-main{--cover-start:9.8cqw;position:absolute;inset:0 0 0 var(--shift);container-type:inline-size;transition:left var(--rail-motion)}
.morph-home .morph-rail{position:absolute;inset:0 auto 0 0;z-index:3;width:calc(5.1vw + var(--shift));padding:9.6vh .55vw 7.3vh;display:flex;flex-direction:column;gap:2.9vh;transition:width var(--rail-motion),background-color var(--rail-motion)}
.morph-home:not(.morph-integrations-open) .morph-rail[aria-expanded="true"]{background:var(--morph-rail-background,#0d131a)}
.morph-home .morph-rail .morph-control{position:relative;width:100%;height:4.7vh;font-size:clamp(16.8px,2.16vw,32.8px);justify-content:flex-start;outline:none;overflow:hidden;border-radius:0}
.morph-home .morph-rail svg{stroke-width:1.4;flex:none;width:4vw;height:1em}
.morph-home .morph-rail .morph-power{margin-top:auto}
.morph-home .morph-carousel-wrap{position:absolute;top:calc(11.3vh - 4px);--cover-inset:6px;left:calc(var(--cover-start) - var(--cover-inset));right:2.5cqw;height:37vh;display:flex;gap:1cqw}
.morph-home .morph-carousel{position:relative;display:flex;gap:.8cqw;min-width:0;flex:0 0 calc(82.25cqw + 2 * var(--cover-inset));height:100%;align-items:flex-start;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;padding:4px var(--cover-inset);scroll-padding-inline:var(--cover-inset);overflow-anchor:none}
.morph-home .morph-carousel::-webkit-scrollbar{display:none}
.morph-home .morph-cover{outline:1px solid transparent;outline-offset:2px;position:relative;width:12.3cqw;height:25.6vh;flex:0 0 auto;overflow:hidden;background:var(--morph-surface,#292d34);align-items:center;border-radius:1.3cqw}
.morph-home .morph-cover.morph-selected{width:16.75cqw;height:34.85vh}
@media(prefers-reduced-motion:no-preference){
 .morph-home .morph-carousel.morph-moving .morph-cover{transition:width 165ms cubic-bezier(.22,1,.36,1),height 165ms cubic-bezier(.22,1,.36,1)}
}
.morph-home .morph-cover:has(.morph-focused,.gpfocus,:focus-visible){outline:var(--morph-card-outline-width,1px) solid var(--morph-card-outline,#fff);outline-offset:min(2px,calc(3px - var(--morph-card-outline-width,1px)));z-index:1}
.morph-home .morph-cover .morph-poster{position:absolute;inset:0;outline:none;border-radius:inherit}
.morph-home .morph-transfer{position:absolute;inset:0;pointer-events:none;background:rgba(0,0,0,.54);color:var(--morph-text-primary,white)}
.morph-home .morph-fill{position:absolute;inset:0 auto 0 0;background:var(--morph-accent);opacity:.5}
.morph-home .morph-stats{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;align-items:center;font-size:min(1.09cqw,1.9vh);font-variant-numeric:tabular-nums;line-height:1.4;font-weight:400;text-shadow:0 1px 2px #161616}
.morph-home .morph-stats strong{font-size:1.5em;font-weight:700;line-height:1.2}
.morph-home .morph-selected .morph-stats strong{margin-bottom:1vh}
.morph-home .morph-stats span{font-weight:400;white-space:nowrap}
.morph-home .morph-transfer-controls{position:absolute;left:0;right:0;bottom:1.7vh;display:flex;justify-content:center;gap:1.65cqw}
.morph-home .morph-control.morph-transfer-button{width:min(3cqw,5.2vh);aspect-ratio:1;border:1px solid #fff;background:transparent;border-radius:50%;pointer-events:auto;font-size:1.55cqw;outline:none}
.morph-home .morph-control.morph-transfer-button:is(.morph-focused,:focus-visible){background:rgba(255,255,255,.16);border-color:var(--morph-accent)}
.morph-home .morph-actions .morph-primary.morph-downloading{font-size:1.42cqw;gap:.45cqw}
@media(prefers-reduced-motion:no-preference){.morph-home .morph-fill{transition:width 180ms linear}}
.morph-home .morph-cover img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.morph-home .morph-cover-name{font-size:clamp(11px,1.1cqw,17px);padding:10px;text-align:center}
.morph-home .morph-seeall{outline-width:1px;position:absolute;right:-.45cqw;margin-top:calc(12.8vh + 4px);transform:translateY(-50%);font-size:.82cqw;gap:0;white-space:nowrap}
.morph-home .morph-seeall svg{font-size:1.8em}
.morph-home .morph-detail{position:absolute;--detail-gap:3.2cqw;--arrow-slot:2.7cqw;left:var(--cover-start);right:5.2cqw;top:48.83vh;bottom:0;max-height:43.9vh;border-radius:1.25cqw;background:linear-gradient(rgba(0,0,0,.15),rgba(0,0,0,.15)),var(--morph-detail-surface,rgba(106,104,104,.43));display:grid;grid-template-columns:minmax(0,1fr) 18.2cqw calc(23cqw + 2 * var(--arrow-slot));column-gap:var(--detail-gap);padding:3.55vh 2.75cqw 0;align-items:start;font-size:min(.88cqw,1.52vh);line-height:1.2}
.morph-home .morph-gameinfo,.morph-home .morph-metrics,.morph-home .morph-media{min-width:0}
.morph-home h1{display:block;width:100%;min-width:0;scroll-behavior:auto;font-size:min(2.78cqw,4.6vh);line-height:1;margin:0 0 1.65vh;font-weight:700;overflow:hidden;white-space:nowrap;letter-spacing:-.03em}
.morph-home h2{font-size:min(1.68cqw,2.8vh);line-height:1.15;margin:0 0 1.9vh;display:flex;gap:.32cqw;align-items:center;white-space:nowrap;letter-spacing:-.025em}
.morph-home p{font-size:inherit;line-height:1.22;margin:.8vh 0 1.35vh;color:var(--morph-text-secondary,#eee)}
.morph-home .morph-owned{display:flex;align-items:center;gap:.9cqw;font-size:.97em;white-space:nowrap;margin-bottom:1.65vh}
.morph-home .morph-proton-badge{display:inline-flex;align-items:center;gap:.48cqw;line-height:1.2;font-size:1.05em;white-space:nowrap}
.morph-home .morph-proton-badge strong{font-weight:750;letter-spacing:.02em}
.morph-home .morph-proton-source{color:#bacce0;font-weight:650;font-size:.92em}
.morph-home .morph-proton-icon{font-size:1.25em}
.morph-home .morph-proton-badge.platinum {border-color:#b6e3fa;color:#d1f0ff;}
.morph-home .morph-proton-badge.gold {border-color:#ebc363;color:#f7d477;}
.morph-home .morph-proton-badge.silver {border-color:#c5cedc;color:#e1e9f3;}
.morph-home .morph-proton-badge.bronze {border-color:#c99570;color:#e5b08e;}
.morph-home .morph-proton-badge.borked {border-color:#f27986;color:#ff9da7;}
.morph-home .morph-proton-badge.unknown {border-color:rgba(139,166,200,.35);color:#b3c2d4;}
.morph-home .morph-actions{display:flex;gap:.65cqw;align-items:center;margin-bottom:1.15vh}
.morph-home .morph-actions .morph-control{padding:.84vh .3cqw;font-size:2.268cqw}
.morph-home .morph-actions .morph-primary{outline-width:1px;background:var(--morph-accent);color:var(--morph-text-primary,#fff);font-size:1.953cqw;font-weight:700;padding:1.02vh 1.32cqw;gap:.84cqw;border-radius:2.64vh;min-width:12.6cqw;height:6.3vh}
.morph-home .morph-space{font-size:.91em;line-height:1.2;color:var(--morph-text-secondary,#ddd);min-width:0}
.morph-home .morph-description{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:5;overflow:hidden;max-width:83%;margin:0}
.morph-home .morph-accent-button{background-color:transparent;border:1px solid #fff;font-size:.99em;gap:.35cqw;padding:0 .72cqw;font-weight:600;border-radius:1.6vh;width:max-content;height:3.1vh}
.morph-home .morph-accent-button:is(.morph-focused,:focus-visible){outline:none;background-color:rgba(255,255,255,.16);border-color:var(--morph-accent)}
.morph-home .morph-actions .morph-soft-focus{width:3.1cqw;height:3.1cqw;padding:0}
.morph-home .morph-status .morph-control{width:max(24px,2.5cqw);height:max(24px,2.5cqw);padding:0}
.morph-home .morph-control.morph-soft-focus,.morph-home .morph-status .morph-control{border-radius:50%}
.morph-home .morph-control.morph-soft-focus:is(.morph-focused,:focus-visible),
.morph-home .morph-status .morph-control:is(.morph-focused,:focus-visible){outline:none;border-color:transparent;background-color:rgba(255,255,255,.16)}
.morph-home .morph-times{display:grid;grid-template-columns:8.6cqw auto;row-gap:1.55vh;margin-bottom:1.9vh;line-height:1.15}
.morph-home .morph-times strong{display:block;font-size:1.4em;font-weight:700;white-space:nowrap}
.morph-home .morph-times small{font-size:.91em;white-space:nowrap;color:var(--morph-text-secondary,#ddd)}
.morph-home .morph-achievements{margin-top:2.3vh}
.morph-home .morph-achievements progress{display:inline-block;width:58%;height:.72vh;accent-color:var(--morph-accent);margin-left:.5cqw;vertical-align:middle}
.morph-home .morph-media-frame{position:relative;width:100%;height:24.1vh;background:var(--morph-surface,#15191c);overflow:hidden;display:flex;align-items:center;justify-content:center}
.morph-home .morph-media-frame img{width:100%;height:100%;object-fit:cover}
.morph-home .morph-media-frame p{padding:10px;text-align:center}
.morph-home .morph-media-row{position:relative;margin-bottom:1.2vh}
.morph-home .morph-media-frame:has(img)::after{content:"";position:absolute;inset:0;pointer-events:none;--fade:calc(1.2 * var(--arrow-slot));background:linear-gradient(to right,rgba(0,0,0,.62),transparent var(--fade),transparent calc(100% - var(--fade)),rgba(0,0,0,.62))}
.morph-home .morph-media-arrow{position:absolute;z-index:1;top:50%;transform:translateY(-50%);width:var(--arrow-slot);height:var(--arrow-slot);font-size:min(2.3cqw,34px)}
.morph-home .morph-media-row .morph-prev{left:0}
.morph-home .morph-media-row .morph-next{right:0}
.morph-home .morph-gameinfo>.morph-accent-button,.morph-home .morph-media>.morph-accent-button{position:absolute;top:34.7vh}
.morph-home .morph-achievements h2{margin-bottom:.8vh}
.morph-home .morph-latest{display:flex;gap:.45cqw;align-items:center;margin-top:.55vh;height:2.65vh}
.morph-home .morph-latest img{height:2.65vh;width:2.65vh;flex:none}
.morph-home .morph-latest strong{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.morph-home .morph-latest time{font-size:.85em;margin-left:auto;white-space:nowrap;flex:none}
.morph-home .morph-status time{font-weight:700;font-size:clamp(10px,1.008cqw,15.84px);white-space:nowrap}
.morph-home .morph-status .morph-tray-control{border-radius:4px}
.morph-home .morph-tray-download{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;width:100%;height:100%}
.morph-home .morph-tray-art{display:flex;align-items:center;justify-content:center;width:75%;aspect-ratio:1;min-height:0;overflow:hidden;border-radius:2px}
.morph-home .morph-status .morph-tray-art img{width:100%;height:100%;object-fit:cover;border-radius:0}
.morph-home .morph-tray-track{display:block;width:75%;height:2px;background:rgba(255,255,255,.25);overflow:hidden}
.morph-home .morph-tray-track>span{display:block;height:100%;background:var(--morph-accent)}
.morph-home:has(.morph-tray-control) .morph-filters{margin-right:4cqw}
.morph-home.morph-collection:has(.morph-tray-control) .morph-filters{margin-right:9cqw}
.morph-home .morph-status .morph-battery-control svg{transform:rotate(90deg)}
.morph-home h1 span{display:inline-block;width:max-content;max-width:none;white-space:nowrap}
.morph-home .morph-label{pointer-events:none;opacity:0;transform:translateX(-6px);transition:opacity 140ms ease,transform var(--rail-motion);white-space:nowrap;font-size:clamp(14px,1.35vw,25px);font-weight:400}
.morph-home:not(.morph-integrations-open) .morph-rail[aria-expanded="true"] .morph-label{opacity:1;transform:none;transition:opacity 150ms ease 50ms,transform var(--rail-motion)}
.morph-home .morph-hints{display:none;position:absolute;right:9.15vw;bottom:0;height:7.25vh;align-items:center;gap:3.8vw;font-size:clamp(11px,.95vw,21px);pointer-events:none}
.morph-home.morph-active-home .morph-hints,.morph-home .morph-hints span{display:flex;align-items:center;gap:.45vw}
.morph-home.morph-active-home .morph-hints{gap:3.8vw}
.morph-home .morph-hints b{background:#fff;color:#111;display:grid;place-items:center;width:1.65em;height:1.65em;border-radius:50%}
@media(prefers-reduced-motion:reduce){.morph-home .morph-main,.morph-home .morph-rail,.morph-home .morph-rail .morph-label{transition:none!important}}
@media(min-width:1600px){.morph-home{--morph-line:4px}}
@media(max-height:740px){
 .morph-home .morph-detail{padding-top:2.8vh}
 .morph-home .morph-achievements{margin-top:2vh}
 .morph-home .morph-description{-webkit-line-clamp:4}
}
@media(max-width:1100px){
 .morph-home .morph-status{gap:4px;right:1cqw}
 .morph-home .morph-seeall{font-size:.9cqw;gap:0}
}
.morph-home.morph-collection .morph-filters{font-size:1.04cqw;gap:.88cqw;margin-right:6cqw}
.morph-home.morph-library .morph-scrim{background:var(--morph-library-scrim,rgba(4,9,16,.84))}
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

/* Tab Manager — flat MorphUI controls, independent scroll areas. */
.morph-home .morph-tabs-page{background:var(--morph-background,#101116);padding:3.2vh 3vw 8vh;overflow:hidden;font-size:clamp(12px,1.35vw,22px)}
.morph-home .morph-tab-manager,.morph-home .morph-tab-manager-shell{height:100%;min-height:0;display:flex;flex-direction:column}
.morph-home .morph-tab-manager-header,.morph-home .morph-tab-smart-heading{flex:none;gap:1.6vw;margin:0 0 3vh}
.morph-home .morph-tab-manager-header h2,.morph-home .morph-tab-smart-heading h3{font-size:clamp(23px,2.7vw,40px);font-weight:600;letter-spacing:-.02em;text-transform:none;color:var(--morph-text-primary,#fff);line-height:1.1;margin:0}
.morph-home .morph-tab-manager-header p,.morph-home .morph-tab-smart-heading p{margin:.5vh 0 0;color:var(--morph-text-secondary,#a8adb5);font-size:.95em}
.morph-home .morph-tab-manager-layout{flex:1;min-height:0;grid-template-columns:24% minmax(0,1fr);gap:3vw}
.morph-home .morph-tab-manager-list,.morph-home .morph-tab-manager-editor{min-height:0;overflow:auto;scrollbar-width:none;padding:2px 3px;gap:1.1vh}
.morph-home .morph-tab-manager-list{border-right:1px solid #2b2d33;padding-right:2vw}
.morph-home .morph-tab-list-item{display:flex;flex-direction:column;gap:1vh}
.morph-home .morph-tab-list-item>.morph-tab-manager-caption{padding:.8vh .8vw;color:var(--morph-text-secondary,#a8adb5);font-size:.78em;letter-spacing:.06em}
.morph-home .morph-tab-manager-row{background:transparent!important;padding:1.2vh .8vw;border-radius:2px;border-left:3px solid transparent;min-height:5.5vh;justify-content:center;gap:.45vh;box-shadow:none!important}
.morph-home .morph-tab-manager-selected{border-left-color:var(--morph-accent)}
.morph-home .morph-tab-manager-row strong{font-weight:550;font-size:1em}
.morph-home .morph-tab-manager-row span{font-size:.83em}
.morph-home .morph-tab-manager-editor h3{font-size:clamp(24px,2.5vw,36px);line-height:1.15;margin:.3vh 0;font-weight:600}
.morph-home .morph-tab-manager-editor>p{margin:0 0 1.4vh;color:var(--morph-text-secondary,#a8adb5)}
.morph-home .morph-tab-manager-caption{font-size:.8em;letter-spacing:.06em}
.morph-home .morph-tab-manager-actions{gap:.7vw .7vw;align-content:flex-start}
.morph-home .morph-tabs-page .morph-tab-manager-action,.morph-home .morph-tabs-page .morph-tab-smart-choice,.morph-home .morph-tabs-page .morph-tab-smart-rule-picker,.morph-home .morph-tabs-page .morph-tab-smart-option{background:var(--morph-surface,#1b1d23)!important;color:var(--morph-text-secondary,#eee);border:0;border-radius:3px;box-shadow:none!important;min-height:5.2vh;padding:.9vh 1vw;font-size:.92em;font-weight:500;justify-content:center;outline:1px solid transparent;outline-offset:-1px}
.morph-home .morph-tabs-page .morph-tab-manager-primary{color:var(--morph-accent);background:var(--morph-surface,#201820)!important}
.morph-home .morph-tabs-page .morph-focused,.morph-home .morph-tabs-page :focus-visible{outline:1px solid white!important;outline-offset:-1px;box-shadow:none!important}
.morph-home .morph-tab-manager-create{border-top:1px solid #2b2d33;margin-top:2vh;padding-top:2.4vh;gap:1.5vh}
.morph-home .morph-tab-manager-create input,.morph-home .morph-tab-search-input input{width:100%;min-width:0;background:var(--morph-surface,#17191e)!important;border:1px solid #373941!important;border-radius:3px;color:var(--morph-text-primary,#fff);font-size:1em;padding:1vh .9vw;box-shadow:none!important}
.morph-home .morph-tab-type-row,.morph-home .morph-tab-smart-join{display:flex;align-items:center;gap:1.2vw}
.morph-home .morph-tab-segments{display:flex;min-width:0;gap:2px;align-items:stretch}
.morph-home .morph-tab-type-row .morph-tab-segments{flex:1}
.morph-home .morph-tab-type-row .morph-tab-segment{flex:1}
.morph-home .morph-tabs-page .morph-tab-segment-active,.morph-home .morph-tabs-page .morph-tab-smart-choice-active{background:var(--morph-accent)!important;color:var(--morph-text-primary,white)}
.morph-home .morph-tab-manager-create>.morph-tab-manager-primary{align-self:flex-start;background:transparent!important}
.morph-home .morph-tab-manager-note{font-size:.82em;line-height:1.4}
.morph-home .morph-tab-game-picker{flex:1;min-height:0;display:flex;flex-direction:column;gap:1.5vh}
.morph-home .morph-tab-picker-toolbar{flex:none;justify-content:flex-end;gap:1vw}
.morph-home .morph-tab-picker-toolbar .morph-tab-manager-primary,.morph-home .morph-tab-smart-heading .morph-tab-manager-primary{background:var(--morph-accent)!important;color:var(--morph-text-primary,white)}
.morph-home .morph-tab-picker-search{flex:none;display:flex;flex-wrap:nowrap;gap:.8vw;align-items:center}
.morph-home .morph-tab-search-input{flex:1;min-width:0}
.morph-home .morph-tab-search-input>div{width:100%;min-width:0}
.morph-home .morph-tab-picker-count{margin-left:auto;white-space:nowrap;color:var(--morph-text-secondary,#a8adb5);font-size:.83em}
.morph-home .morph-tab-picker-list{flex:1;min-height:0;overflow:auto;scrollbar-width:none;gap:0;padding:2px}
.morph-home .morph-tab-picker-game{flex:none;min-height:8.8vh;flex-direction:row;align-items:center;gap:1.4vw;padding:.7vh .5vw;border-bottom:1px solid #262830;border-radius:2px;background:transparent!important}
.morph-home .morph-tab-picker-game img,.morph-home .morph-tab-picker-no-cover{width:10vw;height:7.3vh;object-fit:cover;border-radius:3px;flex:none}
.morph-home .morph-tab-picker-game-text{min-width:0;gap:.5vh}
.morph-home .morph-tab-picker-game-text strong{font-weight:550;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.morph-home .morph-tab-game-meta{display:flex;align-items:center;gap:.45em;font-size:.82em!important;color:var(--morph-text-secondary,#a8adb5)}
.morph-home .morph-tab-game-meta svg{font-size:1.15em}
.morph-home .morph-tab-picker-check{font-size:1.5em;flex:none;margin-right:.5vw}
.morph-home .morph-tab-picker-checked .morph-tab-picker-check{color:var(--morph-accent)}
.morph-home .morph-tab-picker-footer{flex:none;font-size:.85em;color:var(--morph-text-secondary,#a8adb5);text-align:right}
.morph-home .morph-tab-smart-editor{display:flex;flex-direction:column;min-height:0;height:100%}
.morph-home .morph-tab-smart-heading .morph-tab-manager-primary{margin-left:auto}
.morph-home .morph-tab-smart-body{flex:1;min-height:0;overflow:auto;display:flex;flex-direction:column;gap:2vh;padding:2px;scrollbar-width:none}
.morph-home .morph-tab-smart-summary{font-size:.95em;color:var(--morph-text-secondary,#a8adb5)}
.morph-home .morph-tab-smart-summary strong{font-size:1.35em;color:var(--morph-text-primary,white);font-weight:600}
.morph-home .morph-tab-smart-join{flex-wrap:wrap}
.morph-home .morph-tab-smart-join .morph-tab-segments{flex:1}
.morph-home .morph-tab-smart-choice{flex:1}
.morph-home .morph-tab-smart-rule{display:grid;grid-template-columns:2vw minmax(0,1fr) auto;gap:1vw;align-items:center;margin:0;padding:1vh 0;border-bottom:1px solid #262830}
.morph-home .morph-tab-smart-rule-number{color:var(--morph-text-secondary,#a8adb5);text-align:center}
.morph-home .morph-tabs-page .morph-tab-smart-rule-picker{justify-content:space-between}
.morph-home .morph-tab-smart-options{grid-column:2/-1;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.6vw}
.morph-home .morph-tab-smart-option-current{color:var(--morph-accent)!important}
.morph-home .morph-tab-smart-body>.morph-tab-manager-action{align-self:flex-start}
.morph-home .morph-tab-smart-empty{color:var(--morph-text-secondary,#a8adb5);padding:2vh 0}

/* Center the natural-width tab group on the physical display. The measured
   limits only constrain it when the rail or system tray would overlap. */
.morph-home .morph-header{justify-content:center;padding:0;gap:0}
.morph-home .morph-header .morph-status{position:absolute;right:3.3cqw;top:50%;transform:translateY(-50%) scale(1.1);transform-origin:right center}
.morph-home .morph-tab-shell{position:absolute;left:var(--morph-tab-center,50%);transform:translateX(-50%);flex:0 1 auto;width:max-content;max-width:var(--morph-tab-max,62%);min-width:0;justify-content:center}
.morph-home .morph-tab-viewport{flex:0 1 auto;width:max-content;min-width:0;max-width:100%}

.morph-home .morph-tabs-page .morph-tab-home-checkbox{align-self:flex-start;background:transparent!important;justify-content:flex-start;padding-left:.2vw;gap:.7vw}
.morph-home .morph-tab-home-checkbox svg{font-size:1.35em;color:var(--morph-accent)}

.morph-home .morph-battery-icon,.morph-home .morph-battery-unknown{transform:rotate(90deg)}
.morph-home .morph-battery-icon{transform:none;flex:none;width:1.8em;height:1em}
.morph-home .morph-status .morph-battery-control .morph-battery-icon{transform:none;width:1.8em;height:1em}
.morph-home .morph-status .morph-battery-control{width:max(32px,3.2cqw);flex:none}
.morph-home .morph-integration-status .morph-battery-icon,.morph-home .morph-integration-status .morph-battery-unknown{flex:none}
.morph-home .morph-battery-rise{transform-box:fill-box;transform-origin:0% 50%;animation:morph-battery-charge 3.5s ease-in-out infinite}
@keyframes morph-battery-charge{0%,10%{transform:scaleX(0)}75%,90%{transform:scaleX(1)}100%{transform:scaleX(0)}}
@media(prefers-reduced-motion:reduce){.morph-home .morph-battery-rise{animation:none;display:none}}

.morph-home .morph-tab-shell{z-index:3;pointer-events:none}
.morph-home .morph-tab-viewport{pointer-events:auto;touch-action:none;overscroll-behavior-x:contain}
.morph-home .morph-filters .morph-control{touch-action:none;user-select:none;-webkit-user-select:none}

.morph-home .morph-main,.morph-home .morph-appearance-preview-content{
 --layout-height:100vh;
 --home-gap:calc(.8cqw * var(--morph-card-gap-x,1));
 --home-card-width:calc(12.3cqw * var(--morph-card-scale,1));
 --home-selected-width:calc(16.75cqw * var(--morph-card-scale,1));
 --home-card-height:min(calc(.32 * var(--layout-height)),calc(.256 * var(--layout-height) * var(--morph-card-scale,1)));
 --home-selected-height:min(calc(.355 * var(--layout-height)),calc(.3485 * var(--layout-height) * var(--morph-card-scale,1)));
}
.morph-home .morph-carousel{gap:var(--home-gap)}
.morph-home .morph-cover{width:var(--home-card-width);height:var(--home-card-height);border-radius:var(--morph-card-radius,1.3cqw)}
.morph-home .morph-cover.morph-selected{width:var(--home-selected-width);height:var(--home-selected-height)}
.morph-home[style*="--morph-card-aspect"] .morph-cover{width:auto;aspect-ratio:var(--morph-card-aspect)}
.morph-home.morph-library{--grid-top:17vh;--grid-bottom:7.5vh;--grid-fade:clamp(8px,1.5vh,18px)}
.morph-home.morph-library .morph-main,.morph-home .morph-appearance-preview-content{
 --grid-gap:calc(1.05cqw * var(--morph-card-gap-x,1));
 --grid-gap-y:calc(1.05cqw * var(--morph-card-gap-y,1));
 --grid-card-width:calc((88cqw - 6 * var(--grid-gap)) / 7);
 --grid-tile-width:calc(var(--grid-card-width) * min(1,var(--morph-card-scale,1)));
 --grid-card-height:min(calc(.31 * var(--layout-height)),calc(var(--grid-card-width) / var(--morph-card-aspect,.6667) * var(--morph-card-scale,1)));
 --grid-step:calc(var(--grid-card-height) + var(--grid-gap-y))
}
.morph-home .morph-tile-art{height:var(--grid-card-height);max-height:none;aspect-ratio:auto;border-radius:var(--morph-card-radius,.85cqw)}
.morph-home .morph-grid-row{align-items:stretch;grid-template-columns:repeat(7,minmax(0,var(--grid-tile-width)));justify-content:start}
.morph-home .morph-grid-spacer{position:relative}
.morph-home .morph-grid-row>.morph-tile{height:var(--grid-card-height);min-height:0}

/* In line mode only the focused tab text and the rail icon share the
   accent. The rail label keeps its normal theme color. */
.morph-home[data-menu-focus="line"] .morph-filters .morph-tab-target{color:var(--morph-accent)}
.morph-home[data-menu-focus="line"] .morph-activity-periods .morph-tab-target,
.morph-home[data-menu-focus="line"] .morph-completed-segments .morph-tab-target{color:var(--morph-accent)!important}
.morph-home[data-menu-focus="line"] .morph-rail [data-morph-line-target]>svg,
.morph-home[data-menu-focus="line"] .morph-rail:not(:has([data-morph-line-target])) .morph-rail-target>svg{color:var(--morph-accent)}
.morph-home[data-menu-focus="line"] .morph-rail [data-morph-line-target]>.morph-label,
.morph-home[data-menu-focus="line"] .morph-rail:not(:has([data-morph-line-target])) .morph-rail-target>.morph-label{color:var(--morph-accent)}
@media(prefers-reduced-motion:no-preference){
 .morph-home[data-menu-focus="line"] .morph-filters .morph-control,
 .morph-home[data-menu-focus="line"] .morph-activity-periods .morph-control,
 .morph-home[data-menu-focus="line"] .morph-completed-segments .morph-control,
 .morph-home[data-menu-focus="line"] .morph-rail .morph-control>svg{transition:color 155ms ease}
}

/* Full focus uses the same material as Appearance Live preview:
   accent foreground, thin accent frame, configured surface and a 4px radius.
   Inset frame avoids changing tab width or rail alignment. */
.morph-home[data-menu-focus="full"] .morph-tab-line,
.morph-home[data-menu-focus="full"] .morph-rail .morph-indicator{display:none!important}
.morph-home[data-menu-focus="full"] .morph-filters .morph-control{padding:.5vh .55cqw;border-bottom-color:transparent;border-radius:4px}
.morph-home[data-menu-focus="full"] .morph-rail .morph-control{border-radius:4px}
.morph-home[data-menu-focus="full"] .morph-filters .morph-tab-target,
.morph-home[data-menu-focus="full"] .morph-rail [data-morph-line-target],
.morph-home[data-menu-focus="full"] .morph-rail:not(:has([data-morph-line-target])) .morph-rail-target,
.morph-home .morph-appearance-preview[data-preview-focus="full"] .morph-appearance-preview-nav .morph-control.chosen,
.morph-home .morph-appearance-preview[data-preview-focus="full"] .morph-appearance-mini-rail .chosen,
.morph-home .morph-appearance-menu-sample.full>div:first-child,
.morph-home .morph-appearance-menu-sample.full .morph-appearance-menu-tabs span:first-child,
.morph-home[data-menu-focus="full"] .morph-activity-periods .morph-tab-target,
.morph-home[data-menu-focus="full"] .morph-completed-segments .morph-tab-target{color:var(--morph-accent)!important;background-color:var(--morph-surface,#161719)!important;box-shadow:inset 0 0 0 1px var(--morph-accent)!important;border-radius:4px;outline:none!important}
.morph-home[data-menu-focus="full"] .morph-rail [data-morph-line-target]>svg,
.morph-home[data-menu-focus="full"] .morph-rail:not(:has([data-morph-line-target])) .morph-rail-target>svg{color:var(--morph-accent)!important}
.morph-home[data-menu-focus="line"] .morph-filters .morph-control,.morph-home[data-menu-focus="line"] .morph-rail .morph-control{background-color:transparent!important;box-shadow:none!important}

.morph-home .morph-completed-page{padding:3.3vh 2.6vw 7vh;display:flex;flex-direction:column;overflow:hidden}
.morph-home .morph-completed-header{display:flex;align-items:center;justify-content:space-between;gap:1vw;margin-bottom:2vh;flex:none}
.morph-home .morph-completed-header h1{font-size:clamp(20px,2.4vw,36px);margin:0;white-space:nowrap;min-width:0}
.morph-home .morph-completed-header h1 small{font-size:.52em;font-weight:400;color:var(--morph-text-secondary,#adb4bf);margin-left:.5vw}
.morph-home .morph-completed-tools{display:flex;gap:.8vw;min-width:0}
.morph-home .morph-completed-button{font-size:clamp(12px,1.3vw,20px);padding:.7vh .9vw;gap:.4vw;border:1px solid rgba(255,255,255,.22);border-radius:var(--morph-card-radius,6px);max-width:22vw;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.morph-home .morph-completed-add{background:var(--morph-accent);color:#fff;border-color:transparent}
.morph-home .morph-completed-grid{flex:1;min-height:0;overflow:auto;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-content:start;gap:calc(1.7vh * var(--morph-card-gap-y,1)) calc(1.1vw * var(--morph-card-gap-x,1));padding:4px;scroll-padding:4px;scrollbar-width:none}
.morph-home .morph-completed-card{display:flex;justify-content:flex-start;align-items:stretch;height:calc(25vh * var(--morph-card-scale,1));min-height:124px;gap:1vw;background:var(--morph-surface,#181e26);border:1px solid rgba(255,255,255,.08);border-radius:var(--morph-card-radius,8px);overflow:hidden;outline-offset:-2px;color:var(--morph-text-primary,#fff)}
.morph-home .morph-completed-card:is(.morph-focused,:focus-visible){outline-color:var(--morph-accent);outline-width:2px}
.morph-home .morph-completed-art{height:100%;aspect-ratio:2/3;max-width:29%;flex:none;display:grid;place-items:center;overflow:hidden;background:rgba(255,255,255,.045);font-size:2vw}
.morph-home .morph-completed-art img{height:100%;width:100%;object-fit:cover}
.morph-home .morph-completed-data{display:flex;flex-direction:column;justify-content:space-between;min-width:0;flex:1;text-align:left;padding:1.2vh .8vw 1.2vh 0;gap:.35vh}
.morph-home .morph-completed-title{display:flex;align-items:center;gap:.5vw;min-width:0}
.morph-home .morph-completed-title strong{font-size:clamp(13px,1.6vw,24px);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1}
.morph-home .morph-completed-title small{color:var(--morph-text-secondary,#aab3c1);font-size:clamp(10px,1vw,15px);white-space:nowrap}
.morph-home .morph-completed-times{display:flex;gap:1vw}
.morph-home .morph-completed-times>span{display:flex;flex-direction:column;min-width:0}
.morph-home .morph-completed-times small{font-size:clamp(9px,.85vw,14px);color:var(--morph-text-secondary,#aab3c1);white-space:nowrap}
.morph-home .morph-completed-times strong{font-size:clamp(22px,2.75vw,39px);line-height:1.08;color:var(--morph-accent)}
.morph-home .morph-completed-times b{font-size:clamp(16px,1.8vw,26px);line-height:1.2}
.morph-home .morph-completed-ach{display:flex;align-items:center;gap:.4vw;font-size:clamp(11px,1.18vw,18px)}
.morph-home .morph-completed-dates{display:flex;flex-wrap:wrap;gap:.3vh 1vw;font-size:clamp(9px,.94vw,14px);color:var(--morph-text-secondary,#aab3c1)}
.morph-home .morph-completed-dates b{font-weight:500;color:var(--morph-text-primary,#fff);white-space:nowrap}
.morph-home .morph-completed-picker .morph-completed-card{height:12vh;min-height:64px}

/* Activity archive — flat, full-width chart, stable handheld focus regions. */
.morph-home .morph-activity-page{inset:0 0 0 5.1%;width:auto!important;max-width:94.9%;min-width:0;margin:0;padding:2.4vh 2vw 7vh;display:flex;flex-direction:column;overflow:hidden;gap:1vh;z-index:2;pointer-events:auto;touch-action:none;overscroll-behavior:contain;background:var(--morph-background,#08090a);font-variant-numeric:tabular-nums}
.morph-home .morph-activity-header{display:flex;justify-content:space-between;align-items:center;flex:none;min-height:4vh}
.morph-home .morph-activity-header h1{font-size:clamp(22px,2.4vw,36px);margin:0;font-weight:650;letter-spacing:-.03em}
.morph-home .morph-activity-filter{display:flex;align-items:center;justify-content:space-between;gap:8px;min-width:0;flex:none}
.morph-home .morph-activity-periods,.morph-home .morph-activity-tools{display:flex;align-items:center;gap:clamp(4px,1vw,16px);min-width:0}
.morph-home .morph-activity-tools{flex:none;gap:8px}
.morph-home .morph-activity-period,.morph-home .morph-activity-small{font-size:clamp(11px,1.25vw,17px);padding:5px clamp(4px,.9vw,12px);min-height:32px;gap:4px;white-space:nowrap;outline-offset:-1px;border-radius:4px}
.morph-home .morph-activity-period{position:relative;border:0;border-bottom:var(--morph-line) solid transparent;color:var(--morph-text-secondary,#adb4bf);border-radius:0;outline:none!important;background:transparent;box-shadow:none}
.morph-home[data-menu-focus="full"] .morph-activity-periods .morph-tab-target,
.morph-home[data-menu-focus="full"] .morph-completed-segments .morph-tab-target{border-bottom-color:transparent}
.morph-home .morph-activity-small{border:1px solid rgba(255,255,255,.18);background:transparent}
.morph-home .morph-activity-small svg{flex:none}
.morph-home .morph-activity-source-filter{min-width:clamp(90px,13vw,180px);justify-content:space-between}
.morph-home .morph-activity-summary{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));padding:1vh 1.2vw;background:var(--morph-surface,#0f1011);border-radius:4px;flex:none;gap:0}
.morph-home .morph-activity-summary>div{display:flex;flex-direction:column;padding-left:2vw;gap:3px;border-left:1px solid rgba(255,255,255,.14);min-width:0}
.morph-home .morph-activity-summary>div:first-child{border:0;padding-left:0}
.morph-home .morph-activity-summary small{color:var(--morph-text-secondary,#aab3c1);font-size:clamp(11px,1.2vw,17px);white-space:nowrap}
.morph-home .morph-activity-summary strong{font-size:clamp(23px,2.6vw,36px);line-height:1.04;font-weight:650}
.morph-home .morph-activity-panel{background:transparent;min-width:0;min-height:0;overflow:hidden;display:flex;flex-direction:column;gap:4px}
.morph-home .morph-activity-panel h2{color:var(--morph-text-primary,#fff);font-size:clamp(16px,1.6vw,24px);text-transform:none;letter-spacing:normal;font-weight:650;margin:0;flex:none}
.morph-home .morph-activity-panel h2 small{font-size:.65em;color:var(--morph-text-secondary,#aab3c1);font-weight:400}
.morph-home .morph-activity-chart{flex:0 0 24.5vh;min-height:138px;overflow:visible}
.morph-home .morph-activity-date-nav{display:flex;justify-content:center;align-items:center;gap:clamp(8px,2vw,32px);flex:none;min-height:4.5vh}
.morph-home .morph-activity-date-nav .morph-activity-range{font-size:clamp(16px,1.8vw,25px);text-align:center;line-height:1.15;max-width:72%;white-space:normal}
.morph-home .morph-activity-date-arrow{border:0;background:transparent;font-size:clamp(20px,2vw,29px);padding:2px 6px;min-height:30px}
.morph-home .morph-activity-arrow-inactive{opacity:.42}
.morph-home .morph-activity-chart-body{display:flex;flex:1;min-height:0;gap:8px;padding-top:12px}
.morph-home .morph-activity-axis{display:flex;flex-direction:column;justify-content:space-between;color:var(--morph-text-secondary,#aab3c1);font-size:clamp(10px,1vw,14px);padding:0 0 19px;white-space:nowrap;text-align:right}
.morph-home .morph-activity-bars{display:flex;flex:1;min-width:0;min-height:0;gap:0;align-items:stretch;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;padding-top:14px;touch-action:none}
.morph-home .morph-activity-axis{padding-top:8px}
.morph-home .morph-activity-bar.morph-activity-bar-long{flex-basis:36px;min-width:36px}
.morph-home .morph-activity-bar{flex:1 0 14px;min-width:14px;display:flex;flex-direction:column;justify-content:flex-end;align-items:stretch;outline-offset:-1px;border-radius:2px;gap:0;min-height:0}
.morph-home .morph-activity-bar-space{height:100%;min-height:0;display:flex;align-items:flex-end;justify-content:center;border-block:1px solid rgba(255,255,255,.2);background:none;position:relative;overflow:visible}
.morph-home .morph-activity-bar-space:before{content:"";position:absolute;top:50%;left:0;right:0;border-top:1px solid rgba(255,255,255,.13);pointer-events:none}
.morph-home .morph-activity-bar-space>span{width:72%;background:var(--morph-accent);display:block;position:relative;min-height:0;z-index:1}
.morph-home .morph-activity-bar .morph-activity-tick{font-size:clamp(9px,.9vw,13px);line-height:19px;text-align:center;color:var(--morph-text-secondary,#aab3c1);white-space:nowrap}
.morph-home .morph-activity-bar-value{display:none;position:absolute;bottom:100%;left:50%;transform:translateX(-50%);white-space:nowrap;text-align:center;font-size:clamp(9px,.85vw,13px);line-height:14px;color:var(--morph-text-primary,#fff);font-weight:500;pointer-events:none}
.morph-home .morph-activity-bar-value-visible,.morph-home .morph-activity-bar:is(.morph-focused,.gpfocus,:focus-visible) .morph-activity-bar-value{display:block}
.morph-home .morph-activity-selected,.morph-home .morph-activity-page .morph-control:not(.morph-activity-period):is(.morph-focused,.gpfocus,:focus-visible){outline:2px solid var(--morph-accent)!important;outline-offset:-1px;box-shadow:none!important}
.morph-home .morph-activity-layout{display:grid;grid-template-columns:minmax(0,1.65fr) minmax(0,1fr);gap:1.2vw;flex:1;min-height:0;overflow:hidden}
.morph-home .morph-activity-side{display:flex;flex-direction:column;gap:8px;border-left:1px solid rgba(255,255,255,.13);padding-left:1.2vw;min-width:0;min-height:0;overflow:auto;scrollbar-width:none}
.morph-home .morph-activity-most{flex:none}
.morph-home .morph-activity-top{height:6vh;min-height:34px;justify-content:flex-start;align-items:center;gap:8px;padding:3px 2px;border-bottom:1px solid rgba(255,255,255,.1);outline-offset:-1px}
.morph-home .morph-activity-art{height:100%;aspect-ratio:16/7;max-width:28%;background:rgba(255,255,255,.05);overflow:hidden;border-radius:4px;display:grid;place-items:center;flex:none}
.morph-home .morph-activity-art img{height:100%;width:100%;object-fit:cover}
.morph-home .morph-activity-game{display:flex;flex-direction:column;flex:1;min-width:0;gap:2px}
.morph-home .morph-activity-game strong,.morph-home .morph-activity-session-title strong{font-size:clamp(11px,1.23vw,17px);font-weight:600;line-height:1.15;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.morph-home .morph-activity-game small,.morph-home .morph-activity-session-title small{font-size:clamp(10px,1vw,14px);color:var(--morph-text-secondary,#aab3c1);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.morph-home .morph-activity-top>b{font-size:clamp(12px,1.15vw,17px);white-space:nowrap;font-weight:500}
.morph-home .morph-activity-sessions{min-height:0;overflow:auto;flex:1;scrollbar-width:none;padding:0 2px;touch-action:none}
.morph-home .morph-activity-session-columns,.morph-home .morph-activity-session{display:grid;grid-template-columns:minmax(0,18fr) minmax(0,40fr) minmax(0,25fr) minmax(0,17fr);gap:8px;align-items:center;padding:0 4px;min-width:0}
.morph-home .morph-activity-session-columns{min-height:28px;flex:none;color:var(--morph-text-secondary,#adb4bf);font-size:clamp(11px,1.1vw,16px);border-bottom:1px solid rgba(255,255,255,.2)}
.morph-home .morph-activity-session-columns>span:first-child{grid-column:span 2}
.morph-home .morph-activity-session-columns>span:last-child{text-align:right}
.morph-home .morph-activity-session{height:8.5vh;min-height:44px;border-bottom:1px solid rgba(255,255,255,.11);outline-offset:-1px}
.morph-home .morph-activity-session .morph-activity-art{width:100%;max-width:none;height:auto;max-height:calc(100% - 8px);aspect-ratio:16/7}
.morph-home .morph-activity-session-title{min-width:0;display:flex;flex-direction:column;gap:3px}
.morph-home .morph-activity-session-title strong{white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow-wrap:anywhere}
.morph-home .morph-activity-session time{font-size:clamp(10px,1.1vw,15px);white-space:normal;color:var(--morph-text-secondary,#aab3c1)}
.morph-home .morph-activity-session b{font-size:clamp(11px,1.22vw,18px);white-space:normal;text-align:right}
.morph-home .morph-activity-more{display:flex;justify-content:center}
.morph-home .morph-activity-sources{gap:2px;flex:none}
.morph-home .morph-activity-source-strip{display:flex;min-height:16px;height:2.8vh;background:rgba(255,255,255,.09);overflow:hidden;border-radius:3px}
.morph-home .morph-activity-source-strip>span{display:flex;align-items:center;justify-content:center;overflow:hidden;white-space:nowrap;background:var(--morph-accent);color:#fff;font-size:clamp(9px,.85vw,12px)}
.morph-home .morph-activity-source-row{display:flex;justify-content:space-between;gap:8px;align-items:center;min-height:19px;border-bottom:1px solid rgba(255,255,255,.1);font-size:clamp(10px,1.1vw,15px)}
.morph-home .morph-activity-source-row b{font-size:inherit;font-weight:400;white-space:nowrap}
.morph-home .morph-activity-message,.morph-home .morph-activity-panel p{font-size:clamp(10px,1vw,14px);margin:0;color:var(--morph-text-secondary,#aab3c1);line-height:1.25}
.morph-home .morph-activity-message{flex:none}
@media(max-width:1000px){
 .morph-home .morph-activity-filter{gap:4px}
 .morph-home .morph-activity-periods,.morph-home .morph-activity-tools{gap:3px}
 .morph-home .morph-activity-period,.morph-home .morph-activity-small{padding-inline:4px}
 .morph-home .morph-activity-session-columns,.morph-home .morph-activity-session{gap:4px;grid-template-columns:minmax(0,15fr) minmax(0,42fr) minmax(0,25fr) minmax(0,18fr)}
 .morph-home .morph-activity-session b{white-space:normal}
}
/* Completed Games owns its whole visible viewport and preserves a two-column focus grid. */
.morph-home .morph-completed-page{z-index:2;pointer-events:auto;touch-action:none;overscroll-behavior:contain;padding:5.5vh 3.2vw 8vh;gap:2.4vh}
.morph-home .morph-completed-header{margin:0;min-height:6vh;gap:2vw}
.morph-home .morph-completed-header h1{font-size:clamp(23px,2.7vw,39px)}
.morph-home .morph-completed-tools{gap:1vw}
.morph-home .morph-completed-button{min-height:5.8vh;padding:1vh 1.4vw;max-width:28vw;font-weight:600;touch-action:none}
.morph-home .morph-completed-button.morph-completed-add{background:var(--morph-accent)!important;color:#fff!important}
.morph-home .morph-completed-button:is(.morph-focused,:focus-visible){outline:2px solid var(--morph-accent)!important;box-shadow:none!important;background:var(--morph-surface,#181e26)!important;color:var(--morph-text-primary,#fff)!important}
.morph-home .morph-completed-summary{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:2vw;padding:1.6vh 0 2.4vh;border-bottom:1px solid rgba(255,255,255,.14);flex:none}
.morph-home .morph-completed-summary>div{display:flex;flex-direction:column;gap:.7vh;padding-left:1.1vw;border-left:3px solid var(--morph-accent)}
.morph-home .morph-completed-summary small{font-size:clamp(11px,1.15vw,19px);color:var(--morph-text-secondary,#adb4bf)}
.morph-home .morph-completed-summary strong{font-size:clamp(24px,3vw,44px);line-height:1.1}
.morph-home .morph-completed-grid{grid-auto-rows:max-content;gap:2vh 1.6vw;align-content:start;touch-action:none;overscroll-behavior:contain;padding:5px}
.morph-home .morph-completed-card{height:clamp(145px,calc(28vh * var(--morph-card-scale,1)),320px);gap:1.2vw;position:relative;background:var(--morph-surface,#181e26)!important;color:var(--morph-text-primary,#fff)!important;touch-action:none}
.morph-home .morph-completed-card:is(.morph-focused,:focus-visible){outline:2px solid var(--morph-accent)!important;box-shadow:none!important;background:var(--morph-surface,#181e26)!important}
.morph-home .morph-completed-card>*{pointer-events:none}
.morph-home .morph-completed-data{padding:1.6vh 1.2vw 1.6vh 0;gap:.6vh}
.morph-home .morph-completed-title strong{white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;line-height:1.15}
.morph-home .morph-completed-title{align-items:flex-start}
.morph-home .morph-completed-times{gap:1.4vw}
.morph-home .morph-completed-single{align-content:center;justify-items:center}
.morph-home .morph-completed-single .morph-completed-card{grid-column:1/-1;width:min(78%,920px);height:clamp(180px,36vh,340px)}
.morph-home .morph-completed-single .morph-completed-art{max-width:32%}
.morph-home .morph-completed-single .morph-completed-title strong{font-size:clamp(18px,2.2vw,32px)}
.morph-home .morph-completed-single .morph-completed-times strong{font-size:clamp(30px,4vw,48px)}
.morph-home .morph-completed-picker .morph-completed-card{height:14vh;min-height:80px}
.morph-home .morph-completed-progress{margin:0;color:var(--morph-text-secondary,#adb4bf);font-size:clamp(13px,1.2vw,20px)}

/* Same compact artwork/checklist language as manual custom tab membership. */
.morph-home .morph-completed-select-page{gap:1.6vh}
.morph-home .morph-completed-picker-toolbar{display:flex;align-items:center;gap:1vw;flex:none}
.morph-home .morph-completed-search{flex:1;justify-content:flex-start;max-width:none;min-width:0}
.morph-home .morph-completed-search span{min-width:0;overflow:hidden;text-overflow:ellipsis}
.morph-home .morph-completed-segments{display:flex;gap:.45vw;flex:none}
.morph-home .morph-completed-picker-toolbar>small{font-size:clamp(11px,1.15vw,18px);color:var(--morph-text-secondary,#adb4bf);white-space:nowrap}
.morph-home .morph-completed-checkbox{flex:none;font-size:clamp(22px,2.4vw,36px);margin-right:.5vw;color:var(--morph-text-secondary,#adb4bf)}
.morph-home .morph-completed-checked .morph-completed-checkbox{color:var(--morph-accent)}
.morph-home .morph-completed-picker-list .morph-completed-list-more{height:6vh;min-height:40px;justify-content:center;align-items:center;font-size:clamp(13px,1.3vw,19px)}
.morph-home .morph-completed-disabled{opacity:.55}
.morph-home .morph-completed-batch-progress{display:flex;align-items:center;gap:1.4vw;flex:none;font-size:clamp(12px,1.15vw,18px);color:var(--morph-text-secondary,#adb4bf)}
.morph-home .morph-completed-batch-progress progress{flex:1;height:1.3vh;accent-color:var(--morph-accent)}

/* Constrain to the actual Morph viewport, including Steam's handheld scaling.
 * No horizontal scroll on focus; preserve a visible right-hand safe area. */
.morph-home:has(.morph-completed-page){overflow:clip}
.morph-home .morph-completed-page{inset:0 0 0 5.1%;width:auto!important;max-width:94.9%;min-width:0;margin:0;padding:5.5vh clamp(24px,4.5vw,68px) 8vh clamp(18px,3vw,46px);overflow:hidden}
.morph-home .morph-completed-header{width:100%;min-width:0;flex-wrap:wrap;gap:1.2vh 1.4vw}
.morph-home .morph-completed-header h1{flex:1 1 auto;min-width:0;white-space:normal;overflow-wrap:anywhere}
.morph-home .morph-completed-tools{flex:0 0 auto;max-width:100%;margin-left:auto;justify-content:flex-end;flex-wrap:wrap}
.morph-home .morph-completed-button{max-width:100%;min-width:0;overflow:visible;text-overflow:clip;white-space:nowrap;outline-offset:1px}
.morph-home .morph-completed-picker-toolbar{width:100%;min-width:0;flex-wrap:wrap;gap:.8vw}
.morph-home .morph-completed-search{flex:1 1 32%;overflow:hidden;min-width:120px}
.morph-home .morph-completed-segments{flex:0 1 auto;min-width:0}
.morph-home .morph-completed-button:not(.morph-completed-segment):is(.morph-focused,.gpfocus,.gpfocuswithin,:focus-visible){background:var(--morph-surface,#181e26)!important;color:var(--morph-text-primary,#fff)!important;outline:2px solid var(--morph-accent)!important}
.morph-home .morph-completed-page .morph-completed-button.morph-completed-add{background:var(--morph-surface,#181e26)!important;border-color:var(--morph-accent)!important;color:var(--morph-text-primary,#fff)!important}
.morph-home .morph-completed-body{display:flex;flex:1;min-height:0;min-width:0;width:100%;gap:1vw;overflow:hidden}
.morph-home .morph-completed-body .morph-completed-grid{flex:1;min-width:0;width:0;overflow-x:hidden}
.morph-home .morph-completed-letters{flex:0 0 clamp(24px,2.7vw,42px);display:grid;grid-template-rows:repeat(27,minmax(0,1fr));align-items:stretch;text-align:center;font-size:clamp(9px,1.35vh,14px);line-height:1;touch-action:none;user-select:none;pointer-events:auto}
.morph-home .morph-completed-letters > span{display:flex;align-items:center;justify-content:center;opacity:.28;pointer-events:none}
.morph-home .morph-completed-letters .morph-control{font:inherit;min-height:0;outline-offset:0;border-radius:2px}
.morph-home .morph-completed-letters .morph-control:is(.morph-focused,.morph-completed-letter-active,:focus-visible){outline:none;color:var(--morph-accent);font-weight:700;background:transparent!important}

/* Completed Games archive and picker share the same compact list and theme. */
.morph-home .morph-completed-page{padding:3vh 2vw 7vh 2vw;gap:0;background:var(--morph-background,#08090a)}
.morph-home .morph-completed-page .morph-completed-header{min-height:5.5vh;margin:0 0 .7vh;flex-wrap:nowrap}
.morph-home .morph-completed-page .morph-completed-header h1{font-size:clamp(22px,2.7vw,36px);line-height:1.15;letter-spacing:-.03em}
.morph-home .morph-completed-page .morph-completed-tools{flex-wrap:nowrap;gap:1vw}
.morph-home .morph-completed-page .morph-completed-button{min-height:36px;padding:6px 12px;font-size:clamp(12px,1.15vw,16px);background:transparent!important;border:1px solid rgba(255,255,255,.14)!important}
.morph-home .morph-completed-page:not(.morph-completed-select-page) .morph-completed-summary{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:clamp(12px,1.35vw,18px);font-variant-numeric:tabular-nums;color:var(--morph-text-secondary,#adb4bf);padding:0 0 2vh;border-bottom:1px solid rgba(255,255,255,.14)}
.morph-home .morph-completed-page:not(.morph-completed-select-page) .morph-completed-summary strong{font-size:inherit;color:var(--morph-text-primary,#fff);font-weight:600}
.morph-home :is(.morph-completed-archive,.morph-completed-picker-list){display:flex;flex-direction:column;gap:0;padding:0 3px 4px;scroll-padding-top:42px}
.morph-home :is(.morph-completed-archive,.morph-completed-picker-list) :is(.morph-completed-columns,.morph-completed-archive-row,.morph-completed-list-row){display:grid;column-gap:8px;align-items:center;padding:0 8px;font-variant-numeric:tabular-nums;text-align:center}
.morph-home .morph-completed-archive :is(.morph-completed-columns,.morph-completed-archive-row){grid-template-columns:minmax(0,13fr) minmax(0,27fr) minmax(0,11fr) minmax(0,8fr) minmax(0,12fr) minmax(0,14.5fr) minmax(0,14.5fr)}
.morph-home .morph-completed-picker-list :is(.morph-completed-columns,.morph-completed-list-row){grid-template-columns:minmax(0,13fr) minmax(0,45fr) minmax(0,14fr) minmax(0,19fr) minmax(0,9fr)}
.morph-home .morph-completed-columns{flex:none;position:sticky;top:0;z-index:2;min-height:36px;background:var(--morph-background,#08090a);border-bottom:1px solid rgba(255,255,255,.2);color:var(--morph-text-secondary,#adb4bf);font-weight:500;font-size:clamp(10px,1.13vw,15px);line-height:1.12}
.morph-home .morph-completed-columns>span:first-child{grid-column:span 2;text-align:left}
.morph-home :is(.morph-completed-archive,.morph-completed-picker-list) :is(.morph-completed-archive-row,.morph-completed-list-row){height:clamp(56px,10.15vh,84px);min-height:0;flex:none;border:0;border-bottom:1px solid rgba(255,255,255,.11);border-radius:0;background:transparent!important;outline-offset:-2px;overflow:hidden}
.morph-home :is(.morph-completed-archive,.morph-completed-picker-list) :is(.morph-completed-archive-row,.morph-completed-list-row):is(.morph-focused,.gpfocus,.gpfocuswithin,:focus-visible){outline:2px solid var(--morph-accent)!important;background:var(--morph-surface,#161719)!important;border-radius:4px;box-shadow:none!important}
.morph-home :is(.morph-completed-archive,.morph-completed-picker-list) .morph-completed-art{width:100%;height:auto;max-width:none;max-height:calc(100% - 12px);aspect-ratio:16/7;border-radius:4px;font-size:clamp(13px,1.6vw,22px)}
.morph-home :is(.morph-completed-archive,.morph-completed-picker-list) .morph-completed-title{align-items:flex-start;justify-content:center;flex-direction:column;gap:4px;min-width:0;text-align:left}
.morph-home :is(.morph-completed-archive,.morph-completed-picker-list) .morph-completed-title strong{max-width:100%;font-size:clamp(12px,1.34vw,19px);font-weight:600;line-height:1.17;flex:none;overflow-wrap:anywhere;-webkit-line-clamp:2}
.morph-home :is(.morph-completed-archive,.morph-completed-picker-list) .morph-completed-title small{display:flex;align-items:center;gap:4px;font-size:clamp(10px,1.04vw,14px);line-height:1.12}
.morph-home .morph-completed-value{min-width:0;font-size:clamp(11px,1.27vw,17px);font-weight:400;line-height:1.18;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.morph-home .morph-completed-playtime{font-weight:600}
.morph-home .morph-completed-date{display:flex;align-items:center;flex-direction:column;gap:2px;font-size:clamp(10px,1.12vw,15px)}
.morph-home .morph-completed-date small{font-size:clamp(9px,.86vw,12px);color:var(--morph-text-secondary,#adb4bf);white-space:normal}
.morph-home .morph-completed-page .morph-completed-letters{margin-top:36px;flex-basis:clamp(20px,2.2vw,32px)}
@media(max-width:1000px){
 .morph-home .morph-completed-archive :is(.morph-completed-columns,.morph-completed-archive-row){column-gap:4px;padding-inline:4px;grid-template-columns:minmax(0,11fr) minmax(0,26fr) minmax(0,11fr) minmax(0,8fr) minmax(0,12fr) minmax(0,16fr) minmax(0,16fr)}
 .morph-home .morph-completed-date{font-size:10px}
}

.morph-home .morph-completed-select-page{gap:1vh}
.morph-home .morph-completed-heading{flex:1;min-width:0}
.morph-home .morph-completed-heading small{display:block;color:var(--morph-text-secondary,#adb4bf);font-size:clamp(11px,1.1vw,15px);line-height:1.2;margin-bottom:3px}
.morph-home .morph-completed-select-page .morph-completed-picker-toolbar{flex-wrap:nowrap}
.morph-home .morph-completed-segments .morph-completed-segment{position:relative;outline:none!important;border:0!important;border-bottom:var(--morph-line) solid transparent!important;box-shadow:none!important;background:transparent!important;color:var(--morph-text-secondary,#adb4bf);border-radius:0}
.morph-home .morph-completed-picker-columns{background:var(--morph-surface,#161719)}
.morph-home .morph-completed-picker-list .morph-completed-checkbox{justify-self:center;margin:0}
.morph-home .morph-completed-picker-list .morph-completed-picker-status{color:var(--morph-text-secondary,#adb4bf)}
@media(max-width:1000px){
 .morph-home .morph-completed-picker-list :is(.morph-completed-columns,.morph-completed-list-row){column-gap:4px;padding-inline:4px}
 .morph-home .morph-completed-select-page .morph-completed-button{padding-inline:7px}
}
@media(max-width:700px){.morph-home .morph-completed-select-page .morph-completed-picker-toolbar{flex-wrap:wrap}}

/* Appearance editor: neutral chrome remains readable even when the preview uses custom colors. */
.morph-home.morph-appearance-open .morph-rail{background:#08090a;color:#f7f8f8;border-right:1px solid #ffffff17}
.morph-home .morph-appearance-page{--editor-text:#f7f8f8;--editor-muted:#a8adb5;--editor-border:#ffffff24;--editor-surface:#161719;inset:0 0 0 5.1vw;padding:2vh 1.8vw 1.5vh;display:flex;flex-direction:column;gap:1.2vh;overflow:hidden;background:#08090a;color:var(--editor-text);font-size:clamp(12px,1.18vw,17px);z-index:2;touch-action:none}
.morph-home .morph-appearance-page .morph-control{font:inherit;color:inherit;background:transparent;outline:2px solid transparent;outline-offset:-2px;border-radius:6px;min-height:32px}
.morph-home .morph-appearance-page .morph-control:is(.morph-focused,.gpfocus,:focus-visible){outline-color:#fff!important;box-shadow:none!important}
.morph-home .morph-appearance-header{display:flex;align-items:center;justify-content:space-between;gap:12px;border-bottom:1px solid var(--editor-border);padding-bottom:1vh;flex:none}
.morph-home .morph-appearance-header h1{font-size:clamp(23px,2.4vw,36px);line-height:1.15;margin:0;width:auto;color:var(--editor-text)}
.morph-home .morph-appearance-header span{color:var(--editor-muted);font-size:.9em;text-align:right}
.morph-home .morph-appearance-workspace{display:grid;grid-template-columns:minmax(0,1.12fr) minmax(0,1fr);flex:1;min-height:0;gap:1.4vw;overflow:auto;scrollbar-width:none;align-items:start}
.morph-home .morph-appearance-left,.morph-home .morph-appearance-right{min-width:0;display:flex;flex-direction:column;gap:1.5vh}
.morph-home .morph-appearance-right{border-left:1px solid var(--editor-border);padding-left:1.4vw}
.morph-home .morph-appearance-page h2{color:var(--editor-text);font-size:clamp(17px,1.65vw,24px);text-transform:none;letter-spacing:-.02em;font-weight:650;margin:0 0 1vh;line-height:1.2}
.morph-home .morph-appearance-page h2 small{font-size:.78em;color:var(--editor-muted);font-weight:400}
.morph-home .morph-appearance-color-row,.morph-home .morph-appearance-step-row,.morph-home .morph-appearance-shape-row{display:flex;align-items:center;justify-content:space-between;min-width:0;gap:8px;border-block-start:1px solid var(--editor-border);min-height:6.5vh;padding:4px 0}
.morph-home .morph-appearance-colors{border-bottom:1px solid var(--editor-border)}
.morph-home .morph-appearance-color-row>span,.morph-home .morph-appearance-shape-row>span,.morph-home .morph-appearance-step-row>span{font-weight:500;min-width:0}
.morph-home .morph-appearance-swatches{display:flex;gap:4px;align-items:center;flex:none;justify-content:flex-end}
.morph-home .morph-appearance-swatches>div{min-width:0}
.morph-home .morph-appearance-page .morph-appearance-swatch{background:var(--swatch);color:var(--swatch-ink);width:clamp(23px,2.3vw,34px);height:clamp(28px,4.2vh,38px);min-height:0;border:1px solid #ffffff36;font-size:clamp(12px,1.35vw,19px);font-weight:600}
.morph-home .morph-appearance-page .chosen{border-color:var(--morph-accent)}
.morph-home .morph-appearance-page .morph-appearance-swatch.chosen{border:2px solid var(--morph-accent);outline:1px solid #ffffff80;outline-offset:-3px}
.morph-home .morph-appearance-page .morph-appearance-custom{border:1px solid var(--editor-border);gap:4px;padding:4px 6px;font-size:.81em;white-space:nowrap;min-width:66px}
.morph-home .morph-appearance-color-word{margin-left:-3px}
.morph-home .morph-appearance-custom-sample{width:12px;height:12px;border:1px solid #ffffff66;border-radius:2px;flex:none}
.morph-home .morph-appearance-shape-row>div{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;flex:0 0 72%}
.morph-home .morph-appearance-page .morph-appearance-shape{border:1px solid var(--editor-border);flex-direction:column;gap:6px;position:relative;min-height:12vh;padding:6px 2px;font-size:.86em}
.morph-home .morph-appearance-page .morph-appearance-shape.chosen,.morph-home .morph-appearance-page .morph-appearance-menu-option.chosen{border:2px solid var(--morph-accent);background:var(--editor-surface)}
.morph-home .morph-appearance-shape-icon{display:block;width:25px;height:32px;border:2px solid currentColor;border-radius:3px}
.morph-home .morph-appearance-shape-icon.poster{width:22px;height:34px}
.morph-home .morph-appearance-shape-icon.square{width:29px;height:29px}
.morph-home .morph-appearance-shape-icon.wide{width:38px;height:22px}
.morph-home .morph-appearance-shape-check{position:absolute;top:3px;right:4px;color:var(--morph-accent)}
.morph-home .morph-appearance-step-row{min-height:6vh}
.morph-home .morph-appearance-slider-row{border-block-start:1px solid var(--editor-border);padding:4px 0;min-height:6vh;display:flex;flex-direction:column;gap:2px}
.morph-home .morph-appearance-slider-row>div:first-child{display:flex;justify-content:space-between;font-weight:500}
.morph-home .morph-appearance-slider-control{width:100%;min-height:24px;padding:2px 6px;display:flex;align-items:center}
.morph-home .morph-appearance-range{appearance:none;-webkit-appearance:none;width:100%;height:5px;border-radius:4px;background:linear-gradient(to right,var(--morph-accent) 0 var(--range-fill),var(--editor-border) var(--range-fill) 100%);margin:8px 0;touch-action:none}
.morph-home .morph-appearance-range::-webkit-slider-thumb{appearance:none;-webkit-appearance:none;width:16px;height:16px;border-radius:50%;background:var(--morph-accent);border:1px solid #ffffff55}
.morph-home .morph-appearance-slider-control.morph-focused{outline:1px solid var(--morph-accent);outline-offset:1px}
.morph-home .morph-appearance-stepper{display:grid;grid-template-columns:minmax(32px,1fr) 2.4fr minmax(32px,1fr);align-items:center;flex:0 0 62%;border:1px solid var(--editor-border);border-radius:6px;text-align:center;overflow:hidden;font-variant-numeric:tabular-nums}
.morph-home .morph-appearance-stepper strong{font-weight:600;font-size:.94em}
.morph-home .morph-appearance-stepper .morph-control:first-child{border-right:1px solid var(--editor-border)}
.morph-home .morph-appearance-stepper .morph-control:last-child{border-left:1px solid var(--editor-border)}
.morph-home .morph-appearance-preview{height:46vh;min-height:220px;border:1px solid var(--editor-border);border-radius:8px;background:var(--morph-background,#000);color:var(--morph-text-primary,#fff);overflow:hidden;display:flex;flex-direction:column}
.morph-home .morph-appearance-preview-nav{display:flex;align-items:center;justify-content:center;gap:12px;padding:4px 8px;border-bottom:1px solid #ffffff24;flex:none}
.morph-home .morph-appearance-preview-nav .morph-control{gap:6px;padding:3px 12px;color:var(--morph-text-secondary,#a8adb5);font-size:.9em;border-bottom:2px solid transparent;border-radius:0}
.morph-home .morph-appearance-preview-nav .morph-control.chosen{color:var(--morph-accent);border-color:var(--morph-accent)}
.morph-home .morph-appearance-preview[data-preview-focus="full"] .morph-appearance-preview-nav .morph-control.chosen{border-bottom-color:transparent}
.morph-home .morph-appearance-preview[data-preview-focus="full"] .morph-appearance-preview-nav .morph-control.chosen:is(.morph-focused,.gpfocus,:focus-visible){outline:2px solid #fff!important;outline-offset:-3px}
.morph-home .morph-appearance-preview-body{display:flex;flex:1;min-height:0;gap:6px;padding:6px}
.morph-home .morph-appearance-mini-rail{display:flex;flex-direction:column;gap:10px;padding:4px;border-right:1px solid #ffffff17;color:var(--morph-text-secondary,#a8adb5);flex:none}
.morph-home .morph-appearance-mini-rail svg{width:16px;height:16px;stroke-width:1.4}
.morph-home .morph-appearance-mini-rail>span{display:grid;place-items:center;position:relative;width:24px;height:24px;margin:-4px;flex:none}
.morph-home .morph-appearance-preview[data-preview-focus="line"] .morph-appearance-mini-rail .chosen:before{content:"";position:absolute;left:0;top:3px;bottom:3px;width:2px;background:var(--morph-accent)}
.morph-home .morph-appearance-mini-rail .chosen{color:var(--morph-accent)}
.morph-home .morph-appearance-preview-content{container-type:inline-size;--layout-height:62.5cqw;display:flex;flex-direction:column;flex:1;min-width:0;min-height:0;gap:6px}
.morph-home .morph-appearance-preview-caption{display:flex;align-items:baseline;gap:6px;font-size:.88em;font-weight:600;flex:none}
.morph-home .morph-appearance-preview-caption small{font-weight:400;color:var(--morph-text-secondary,#a8adb5)}
.morph-home .morph-appearance-preview-grid{flex:1;min-height:0;display:grid;grid-template-columns:repeat(7,minmax(0,var(--grid-tile-width)));grid-auto-rows:var(--grid-card-height);gap:var(--grid-gap-y) var(--grid-gap);align-content:start;justify-content:start;overflow:hidden;padding:3px}
.morph-home .morph-appearance-preview-cover{position:relative;width:100%;height:var(--grid-card-height);border-radius:var(--morph-card-radius,.85cqw);background:var(--morph-surface,#161719);overflow:hidden;display:grid;place-items:center;outline:1px solid #ffffff20;outline-offset:-1px}
.morph-home .morph-appearance-preview[data-preview-view="home"] .morph-appearance-preview-grid{display:flex;gap:var(--home-gap);align-items:flex-start}
.morph-home .morph-appearance-preview[data-preview-view="home"] .morph-appearance-preview-cover{flex:0 0 auto;width:var(--home-card-width);height:var(--home-card-height);border-radius:var(--morph-card-radius,1.3cqw)}
.morph-home .morph-appearance-preview[data-preview-view="home"] .morph-appearance-preview-cover.chosen{width:var(--home-selected-width);height:var(--home-selected-height)}
.morph-home .morph-appearance-preview[data-preview-view="home"]:not([data-preview-shape="default"]) .morph-appearance-preview-cover{width:auto;aspect-ratio:var(--morph-card-aspect)}
.morph-home .morph-appearance-preview-cover.chosen{outline:var(--morph-card-outline-width,1px) solid var(--morph-card-outline,#fff);outline-offset:min(2px,calc(3px - var(--morph-card-outline-width,1px)));z-index:1}
.morph-home .morph-appearance-preview-cover img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.morph-home .morph-appearance-preview-cover span{position:absolute;bottom:0;left:0;right:0;background:#000a;color:#fff;padding:3px;font-size:clamp(9px,.8vw,12px);overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.morph-home .morph-appearance-preview-detail{background:var(--morph-surface,#161719);border-radius:4px;padding:8px;display:grid;grid-template-columns:1fr auto;align-items:center;gap:2px 6px;flex:none}
.morph-home .morph-appearance-preview-detail strong{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.morph-home .morph-appearance-preview-detail small{color:var(--morph-text-secondary,#a8adb5);grid-row:2}
.morph-home .morph-appearance-preview-detail span{grid-row:1/3;grid-column:2;background:var(--morph-accent);color:var(--morph-text-primary,#fff);padding:6px 12px;border-radius:2.64vh;font-weight:700}
.morph-home .morph-appearance-menus{border-top:1px solid var(--editor-border);padding-top:1.4vh}
.morph-home .morph-appearance-menus p{margin:0 0 1.2vh;font-size:.9em;color:var(--editor-muted)}
.morph-home .morph-appearance-menu-options{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.morph-home .morph-appearance-page .morph-appearance-menu-option{border:1px solid var(--editor-border);flex-direction:column;align-items:stretch;gap:6px;padding:8px;min-height:15vh}
.morph-home .morph-appearance-menu-option>span{display:flex;justify-content:center;gap:5px;align-items:center;font-size:.9em}
.morph-home .morph-appearance-menu-sample{background:#0f1011;border-radius:4px;padding:4px;font-size:.83em;display:flex;flex-direction:column;gap:4px}
.morph-home .morph-appearance-menu-sample>div{display:flex;align-items:center;gap:6px;padding:4px 6px;border-left:2px solid transparent}
.morph-home .morph-appearance-menu-sample.line>div:first-child{border-color:var(--morph-accent);color:var(--morph-accent)}
.morph-home .morph-appearance-menu-sample.full>div:first-child{border-left-color:transparent}
.morph-home .morph-appearance-menu-sample .morph-appearance-menu-tabs{border-top:1px solid #ffffff20;display:flex;justify-content:space-between;gap:4px;border-left:0;padding:4px 2px 0;font-size:.9em}
.morph-home .morph-appearance-menu-sample.line .morph-appearance-menu-tabs span:first-child{color:var(--morph-accent);border-bottom:2px solid var(--morph-accent)}
.morph-home .morph-appearance-menu-sample.full .morph-appearance-menu-tabs span:first-child{padding-inline:3px}
.morph-home .morph-appearance-footer{display:flex;align-items:center;gap:8px;flex:none;border-top:1px solid var(--editor-border);padding-top:1vh}
.morph-home .morph-appearance-footer>div:not(.morph-control){flex:1}
.morph-home .morph-appearance-page .morph-appearance-action{padding:6px 12px;border:1px solid var(--editor-border);min-height:5vh;font-weight:600;white-space:nowrap}
.morph-home .morph-appearance-page .morph-appearance-action.primary{background:var(--morph-accent);color:var(--editor-accent-ink,#fff);border:1px solid #ffffff33}
.morph-home .morph-appearance-page .morph-appearance-action.unavailable{opacity:.5}
.morph-home .morph-appearance-hints{display:flex;gap:6px;align-items:center;color:var(--editor-muted);padding-left:8px;white-space:nowrap;font-size:.85em}
.morph-home .morph-appearance-hints b{border:1px solid var(--editor-muted);border-radius:50%;width:1.5em;height:1.5em;display:grid;place-items:center;color:var(--editor-text)}
@media(max-width:1100px){.morph-home .morph-appearance-color-word{display:none}.morph-home .morph-appearance-swatches{gap:3px}.morph-home .morph-appearance-page .morph-appearance-custom{min-width:0}.morph-home .morph-appearance-custom-sample{display:none}.morph-home .morph-appearance-color-row>span{font-size:.9em}.morph-home .morph-appearance-shape-row>div{flex-basis:75%}}
@media(max-height:650px){.morph-home .morph-appearance-page{gap:6px}.morph-home .morph-appearance-page h2{margin-bottom:4px}.morph-home .morph-appearance-shape-icon{transform:scale(.8)}.morph-home .morph-appearance-page .morph-appearance-shape{gap:2px}.morph-home .morph-appearance-color-row,.morph-home .morph-appearance-step-row{padding:2px 0}.morph-home .morph-appearance-preview{min-height:180px}}

/* Same theme variables for actual focused cards / Play and the preview samples. */
.morph-home .morph-actions .morph-primary:is(.morph-focused,.gpfocus,:focus-visible),
.morph-home .morph-appearance-preview-detail .morph-preview-play{outline:var(--morph-play-outline-width,1px) solid var(--morph-play-outline,#fff);outline-offset:min(2px,calc(3px - var(--morph-play-outline-width,1px)))}
.morph-home .morph-appearance-preview-detail .morph-preview-play{background:var(--morph-accent);color:var(--morph-text-primary,#fff)}
.morph-home .morph-appearance-right{position:sticky;top:0}
.morph-home .morph-color-picker-layer{position:absolute;inset:0;z-index:10;background:#000a;display:grid;place-items:center;touch-action:none}
.morph-home .morph-color-picker{width:min(560px,90%);max-height:96%;overflow:auto;display:flex;flex-direction:column;gap:8px;padding:18px;background:var(--editor-surface);border:1px solid var(--editor-border);border-radius:8px}
.morph-home .morph-color-picker-label{display:flex;justify-content:space-between;align-items:center;font-weight:600;gap:8px}
.morph-home .morph-color-picker-label small{color:var(--editor-muted);font-weight:400}
.morph-home .morph-color-picker-field{padding:3px;width:100%;touch-action:none}
.morph-home .morph-appearance-page .morph-color-picker-field.editing{outline:2px solid var(--morph-accent)!important}
.morph-home .morph-color-picker-sv,.morph-home .morph-color-picker-hue{position:relative;width:100%;border-radius:3px}
.morph-home .morph-color-picker-sv{height:clamp(75px,18vh,136px)}
.morph-home .morph-color-picker-hue{height:24px;background:linear-gradient(to right,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)}
.morph-home .morph-color-picker-sv span,.morph-home .morph-color-picker-hue span{position:absolute;border:2px solid white;box-shadow:0 0 0 1px #000;pointer-events:none}
.morph-home .morph-color-picker-sv span{width:15px;height:15px;border-radius:50%;transform:translate(-50%,-50%)}
.morph-home .morph-color-picker-hue span{top:0;height:100%;width:7px;transform:translateX(-50%);border-radius:2px}
.morph-home .morph-color-picker-value{display:flex;align-items:center;gap:8px;font-variant-numeric:tabular-nums}
.morph-home .morph-color-picker-value span{width:30px;height:24px;border:1px solid #ffffff55;border-radius:3px}
.morph-home .morph-color-picker-actions{display:grid;grid-template-columns:1fr 1fr;gap:10px}

.morph-home .morph-color-picker{width:min(610px,94%);gap:clamp(4px,1vh,8px);padding:clamp(10px,2vh,18px)}
.morph-home .morph-color-picker h2{margin:0}
.morph-home .morph-color-picker-tools{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}
.morph-home .morph-color-picker-tools .morph-control{gap:5px;font-size:.9em;padding:4px 6px}
.morph-home .morph-color-picker-saved{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:5px;min-height:32px;align-items:center}
.morph-home .morph-color-picker-saved>small{grid-column:1/-1;color:var(--editor-muted)}
.morph-home .morph-appearance-page .morph-color-picker-swatch{aspect-ratio:1;min-height:0;border:1px solid #ffffff36;overflow:visible;padding:2px}
.morph-home .morph-color-picker-swatch>span{display:grid;width:100%;height:100%;place-items:center;aspect-ratio:1;border-radius:4px;color:#fff;text-shadow:0 0 2px #000}
.morph-home .morph-color-picker-swatch svg{filter:drop-shadow(0 1px 1px #000)}
.morph-home .morph-color-picker-status{color:var(--editor-muted);font-size:.82em;min-height:1.2em;line-height:1.2;overflow-wrap:anywhere}
.morph-home .morph-color-picker p{margin:4px 0 10px;color:var(--editor-muted)}
@media(max-height:650px){.morph-home .morph-color-picker-saved{gap:4px}.morph-home .morph-color-picker-tools .morph-control{min-height:30px}}

.morph-home .morph-color-picker-hex-row{display:grid;grid-template-columns:1.55fr 1fr 1fr;gap:7px;align-items:stretch}
.morph-home .morph-color-picker-hex-row .morph-control{gap:6px;min-height:32px;font-size:.9em;padding:4px 6px}
.morph-home .morph-appearance-page .morph-color-picker-hex-field{border:1px solid var(--editor-border);font-variant-numeric:tabular-nums;justify-content:flex-start;font-weight:600}
.morph-home .morph-color-picker-hex-field>span{width:24px;height:24px;border:1px solid #ffffff55;border-radius:3px;flex:none}
.morph-home .morph-color-picker-hex-field>svg{margin-left:auto}
.morph-home .morph-color-picker-tools{grid-template-columns:repeat(2,minmax(0,1fr))}
`;
