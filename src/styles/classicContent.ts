export const CLASSIC_CONTENT=`.morph-home:where([data-home-layout="classic"]) .morph-carousel-wrap{position:absolute;top:calc(11.3vh - 4px);--cover-inset:6px;left:calc(var(--cover-start) - var(--cover-inset));right:2.5cqw;height:37vh;display:flex;gap:1cqw}
.morph-home:where([data-home-layout="classic"]) .morph-carousel{position:relative;display:flex;gap:.8cqw;min-width:0;flex:0 0 calc(82.25cqw + 2 * var(--cover-inset));height:100%;align-items:flex-start;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;padding:4px var(--cover-inset);scroll-padding-inline:var(--cover-inset);overflow-anchor:none}
.morph-home:where([data-home-layout="classic"]) .morph-carousel::-webkit-scrollbar{display:none}
.morph-home:where([data-home-layout="classic"]) .morph-cover{outline:1px solid transparent;outline-offset:2px;position:relative;width:12.3cqw;height:25.6vh;flex:0 0 auto;overflow:hidden;background:var(--morph-surface,#292d34);align-items:center;border-radius:1.3cqw}
.morph-home:where([data-home-layout="classic"]) .morph-cover.morph-selected{width:16.75cqw;height:34.85vh}
@media(prefers-reduced-motion:no-preference){
 .morph-home:where([data-home-layout="classic"]) .morph-carousel.morph-moving .morph-cover{transition:width 165ms cubic-bezier(.22,1,.36,1),height 165ms cubic-bezier(.22,1,.36,1)}
}
.morph-home:where([data-home-layout="classic"]) .morph-cover:has(.morph-focused,.gpfocus,:focus-visible){outline:var(--morph-card-outline-width,1px) solid var(--morph-card-outline,#fff);outline-offset:min(2px,calc(3px - var(--morph-card-outline-width,1px)));z-index:1}
.morph-home:where([data-home-layout="classic"]) .morph-cover .morph-poster{position:absolute;inset:0;outline:none;border-radius:inherit}
.morph-home:where([data-home-layout="classic"]) .morph-transfer{position:absolute;inset:0;pointer-events:none;background:rgba(0,0,0,.54);color:var(--morph-text-primary,white)}
.morph-home:where([data-home-layout="classic"]) .morph-fill{position:absolute;inset:0 auto 0 0;background:var(--morph-accent);opacity:.5}
.morph-home:where([data-home-layout="classic"]) .morph-stats{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;align-items:center;font-size:min(1.09cqw,1.9vh);font-variant-numeric:tabular-nums;line-height:1.4;font-weight:400;text-shadow:0 1px 2px #161616}
.morph-home:where([data-home-layout="classic"]) .morph-stats strong{font-size:1.5em;font-weight:700;line-height:1.2}
.morph-home:where([data-home-layout="classic"]) .morph-selected .morph-stats strong{margin-bottom:1vh}
.morph-home:where([data-home-layout="classic"]) .morph-stats span{font-weight:400;white-space:nowrap}
.morph-home:where([data-home-layout="classic"]) .morph-transfer-controls{position:absolute;left:0;right:0;bottom:1.7vh;display:flex;justify-content:center;gap:1.65cqw}
.morph-home:where([data-home-layout="classic"]) .morph-control.morph-transfer-button{width:min(3cqw,5.2vh);aspect-ratio:1;border:1px solid #fff;background:transparent;border-radius:50%;pointer-events:auto;font-size:1.55cqw;outline:none}
.morph-home:where([data-home-layout="classic"]) .morph-control.morph-transfer-button:is(.morph-focused,:focus-visible){background:rgba(255,255,255,.16);border-color:var(--morph-accent)}
.morph-home:where([data-home-layout="classic"]) .morph-actions .morph-primary.morph-downloading{font-size:1.42cqw;gap:.45cqw}
@media(prefers-reduced-motion:no-preference){.morph-home:where([data-home-layout="classic"]) .morph-fill{transition:width 180ms linear}}
.morph-home:where([data-home-layout="classic"]) .morph-cover img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.morph-home:where([data-home-layout="classic"]) .morph-cover-name{font-size:clamp(11px,1.1cqw,17px);padding:10px;text-align:center}
.morph-home:where([data-home-layout="classic"]) .morph-seeall{outline-width:1px;position:absolute;right:-.45cqw;margin-top:calc(12.8vh + 4px);transform:translateY(-50%);font-size:.82cqw;gap:0;white-space:nowrap}
.morph-home:where([data-home-layout="classic"]) .morph-seeall svg{font-size:1.8em}
.morph-home:where([data-home-layout="classic"]) .morph-detail{position:absolute;--detail-gap:3.2cqw;--arrow-slot:2.7cqw;left:var(--cover-start);right:5.2cqw;top:48.83vh;bottom:0;max-height:43.9vh;border-radius:1.25cqw;background:var(--morph-stats-background,var(--morph-detail-surface,rgba(106,104,104,.43)));box-shadow:inset 0 0 0 var(--morph-detail-outline-width,1px) var(--morph-detail-outline,#ffffff26);display:grid;grid-template-columns:minmax(0,1fr) 18.2cqw calc(23cqw + 2 * var(--arrow-slot));column-gap:var(--detail-gap);padding:3.55vh 2.75cqw 0;align-items:start;font-size:min(.88cqw,1.52vh);line-height:1.2}
.morph-home:where([data-home-layout="classic"]) .morph-gameinfo,.morph-home:where([data-home-layout="classic"]) .morph-metrics,.morph-home:where([data-home-layout="classic"]) .morph-media{min-width:0}
.morph-home h1{display:block;width:100%;min-width:0;scroll-behavior:auto;font-size:min(2.78cqw,4.6vh);line-height:1;margin:0 0 1.65vh;font-weight:700;overflow:hidden;white-space:nowrap;letter-spacing:-.03em}
.morph-home h2{font-size:min(1.68cqw,2.8vh);line-height:1.15;margin:0 0 1.9vh;display:flex;gap:.32cqw;align-items:center;white-space:nowrap;letter-spacing:-.025em}
.morph-home p{font-size:inherit;line-height:1.22;margin:.8vh 0 1.35vh;color:var(--morph-text-secondary,#eee)}
.morph-home:where([data-home-layout="classic"]) .morph-owned{display:flex;align-items:center;gap:.9cqw;font-size:.97em;white-space:nowrap;margin-bottom:1.65vh}
.morph-home:where([data-home-layout="classic"]) .morph-proton-badge{display:inline-flex;align-items:center;gap:.48cqw;line-height:1.2;font-size:1.05em;white-space:nowrap}
.morph-home:where([data-home-layout="classic"]) .morph-proton-badge strong{font-weight:750;letter-spacing:.02em}
.morph-home:where([data-home-layout="classic"]) .morph-proton-source{color:#bacce0;font-weight:650;font-size:.92em}
.morph-home:where([data-home-layout="classic"]) .morph-proton-icon{font-size:1.25em}
.morph-home:where([data-home-layout="classic"]) .morph-proton-badge.platinum {border-color:#b6e3fa;color:#d1f0ff;}
.morph-home:where([data-home-layout="classic"]) .morph-proton-badge.gold {border-color:#ebc363;color:#f7d477;}
.morph-home:where([data-home-layout="classic"]) .morph-proton-badge.silver {border-color:#c5cedc;color:#e1e9f3;}
.morph-home:where([data-home-layout="classic"]) .morph-proton-badge.bronze {border-color:#c99570;color:#e5b08e;}
.morph-home:where([data-home-layout="classic"]) .morph-proton-badge.borked {border-color:#f27986;color:#ff9da7;}
.morph-home:where([data-home-layout="classic"]) .morph-proton-badge.unknown {border-color:rgba(139,166,200,.35);color:#b3c2d4;}
.morph-home:where([data-home-layout="classic"]) .morph-actions{display:flex;gap:.65cqw;align-items:center;margin-bottom:1.15vh}
.morph-home:where([data-home-layout="classic"]) .morph-actions .morph-control{padding:.84vh .3cqw;font-size:2.268cqw}
.morph-home:where([data-home-layout="classic"]) .morph-actions .morph-primary{outline-width:1px;background:var(--morph-accent);color:var(--morph-text-primary,#fff);font-size:1.953cqw;font-weight:700;padding:1.02vh 1.32cqw;gap:.84cqw;border-radius:2.64vh;min-width:12.6cqw;height:6.3vh}
.morph-home:where([data-home-layout="classic"]) .morph-space{font-size:.91em;line-height:1.2;color:var(--morph-text-secondary,#ddd);min-width:0}
.morph-home:where([data-home-layout="classic"]) .morph-description{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:5;overflow:hidden;max-width:83%;margin:0}
.morph-home:where([data-home-layout="classic"]) .morph-accent-button{background-color:transparent;border:1px solid #fff;font-size:.99em;gap:.35cqw;padding:0 .72cqw;font-weight:600;border-radius:1.6vh;width:max-content;height:3.1vh}
.morph-home:where([data-home-layout="classic"]) .morph-accent-button:is(.morph-focused,:focus-visible){outline:none;background-color:rgba(255,255,255,.16);border-color:var(--morph-accent)}
.morph-home:where([data-home-layout="classic"]) .morph-actions .morph-soft-focus{width:3.1cqw;height:3.1cqw;padding:0}
.morph-home .morph-status .morph-control{width:max(24px,2.5cqw);height:max(24px,2.5cqw);padding:0}
.morph-home .morph-control.morph-soft-focus,.morph-home .morph-status .morph-control{border-radius:50%}
.morph-home .morph-control.morph-soft-focus:is(.morph-focused,:focus-visible),
.morph-home .morph-status .morph-control:is(.morph-focused,:focus-visible){outline:none;border-color:transparent;background-color:rgba(255,255,255,.16)}
.morph-home:where([data-home-layout="classic"]) .morph-times{display:grid;grid-template-columns:8.6cqw auto;row-gap:1.55vh;margin-bottom:1.9vh;line-height:1.15}
.morph-home:where([data-home-layout="classic"]) .morph-times strong{display:block;font-size:1.4em;font-weight:700;white-space:nowrap}
.morph-home:where([data-home-layout="classic"]) .morph-times small{font-size:.91em;white-space:nowrap;color:var(--morph-text-secondary,#ddd)}
.morph-home:where([data-home-layout="classic"]) .morph-achievements{margin-top:2.3vh}
.morph-home:where([data-home-layout="classic"]) .morph-achievements progress{display:inline-block;width:58%;height:.72vh;accent-color:var(--morph-accent);margin-left:.5cqw;vertical-align:middle}
.morph-home:where([data-home-layout="classic"]) .morph-media-frame{position:relative;width:100%;height:24.1vh;background:var(--morph-surface,#15191c);overflow:hidden;display:flex;align-items:center;justify-content:center}
.morph-home:where([data-home-layout="classic"]) .morph-media-frame img{width:100%;height:100%;object-fit:cover}
.morph-home:where([data-home-layout="classic"]) .morph-media-frame p{padding:10px;text-align:center}
.morph-home:where([data-home-layout="classic"]) .morph-media-row{position:relative;margin-bottom:1.2vh}
.morph-home:where([data-home-layout="classic"]) .morph-media-frame:has(img)::after{content:"";position:absolute;inset:0;pointer-events:none;--fade:calc(1.2 * var(--arrow-slot));background:linear-gradient(to right,rgba(0,0,0,.62),transparent var(--fade),transparent calc(100% - var(--fade)),rgba(0,0,0,.62))}
.morph-home:where([data-home-layout="classic"]) .morph-media-arrow{position:absolute;z-index:1;top:50%;transform:translateY(-50%);width:var(--arrow-slot);height:var(--arrow-slot);font-size:min(2.3cqw,34px)}
.morph-home:where([data-home-layout="classic"]) .morph-media-row .morph-prev{left:0}
.morph-home:where([data-home-layout="classic"]) .morph-media-row .morph-next{right:0}
.morph-home:where([data-home-layout="classic"]) .morph-gameinfo>.morph-accent-button,.morph-home:where([data-home-layout="classic"]) .morph-media>.morph-accent-button{position:absolute;top:34.7vh}
.morph-home:where([data-home-layout="classic"]) .morph-achievements h2{margin-bottom:.8vh}
.morph-home:where([data-home-layout="classic"]) .morph-latest{display:flex;gap:.45cqw;align-items:center;margin-top:.55vh;height:2.65vh}
.morph-home:where([data-home-layout="classic"]) .morph-latest img{height:2.65vh;width:2.65vh;flex:none}
.morph-home:where([data-home-layout="classic"]) .morph-latest strong{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.morph-home:where([data-home-layout="classic"]) .morph-latest time{font-size:.85em;margin-left:auto;white-space:nowrap;flex:none}
`;
