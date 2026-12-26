import {CLASSIC_CONTENT} from "./classicContent.ts";
// Inherit the existing control/artwork styling, without any global selectors
// or Classic layout geometry leaking into Library or other pages.
const base=CLASSIC_CONTENT.split("\n").filter(line=>line.includes('.morph-home:where([data-home-layout="classic"])')&&!line.includes('@media')&&!line.includes('transition:')).join("\n").split('[data-home-layout="classic"]').join('[data-home-layout="showcase"]');
export const SHOWCASE_CSS=base+`
/* Mirror the core geometric ratios in the live Home and its miniature. */
.morph-home:where([data-home-layout="showcase"]) .morph-main,
.morph-home :where([data-preview-layout="showcase"]) .morph-showcase-mini{
 --showcase-card-height:calc(.235 * var(--layout-height) * var(--morph-card-scale,1));
 --showcase-card-width:calc(var(--showcase-card-height) * var(--morph-card-aspect,.6667));
 --showcase-gap:calc(.8cqw * var(--morph-card-gap-x,1));
 --showcase-vertical:calc(.025 * var(--layout-height) * var(--morph-card-gap-y,1));
}
.morph-home:where([data-home-layout="showcase"]) .morph-hero{inset:0 auto auto 5.1vw;width:68%;height:64vh;max-height:none;transform:none;object-fit:cover;object-position:center;mask-image:none;-webkit-mask-image:none}
.morph-home:where([data-home-layout="showcase"]) .morph-scrim{background:linear-gradient(to right,rgba(0,0,0,.62),rgba(0,0,0,.08) 49%,var(--morph-background,#000) 72%),linear-gradient(to bottom,var(--morph-background,#000) 0%,transparent 19%,transparent 31%,rgba(0,0,0,.78) 55%,var(--morph-background,#000) 67%)}
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-detail{position:static;display:contents;background:none;padding:0;--arrow-slot:2.7cqw;font-size:clamp(11px,1.02cqw,17px)}
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-gameinfo{position:absolute;left:var(--cover-start);right:35cqw;top:24vh;bottom:calc(8.5vh + var(--showcase-card-height) + var(--showcase-vertical) + 10px);display:flex;flex-direction:column;align-items:flex-start;justify-content:flex-end;min-height:0;text-shadow:0 1px 3px #000}
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-gameinfo h1{font-size:min(3.9cqw,6.1vh);margin-bottom:1vh}
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-owned{margin-bottom:1.5vh}
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-actions{margin-bottom:.4vh}
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-actions .morph-primary{border-radius:5px;min-width:12cqw}
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-description{max-width:95%;-webkit-line-clamp:3;margin-bottom:.8vh}
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-gameinfo>.morph-accent-button,.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-media>.morph-accent-button{position:static;flex:none}
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-metrics,.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-media{position:absolute;left:69cqw;right:3.3cqw;background:var(--morph-surface,#15191c);padding:1.8vh 1.4cqw;border-radius:4px;overflow:hidden}
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-metrics{top:12vh;height:44vh}
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-media{top:57vh;bottom:8vh}
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-times{grid-template-columns:1fr 1fr;gap:1.35vh .7cqw}
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-media-frame{height:20vh}
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-carousel-wrap{left:calc(var(--cover-start) - 6px);right:33cqw;top:auto;bottom:8.5vh;height:calc(var(--showcase-card-height) + 10px);align-items:center;gap:.7cqw}
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-carousel{flex:1 1 auto;gap:var(--showcase-gap);height:100%;padding:5px 6px;align-items:center}
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-cover,
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-cover.morph-selected{width:var(--showcase-card-width);height:var(--showcase-card-height);border-radius:var(--morph-card-radius,4px)}
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-seeall{position:static;transform:none;margin:0;font-size:clamp(11px,.88cqw,15px)}
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-cover.morph-selected{outline:var(--morph-card-outline-width,1px) solid var(--morph-card-outline,#fff)}
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-selected .morph-stats{justify-content:flex-start;padding-top:1.3vh}
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-transfer-controls{gap:.7cqw;bottom:1vh}
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-transfer-button{width:min(2.6cqw,4.6vh)}
/* Miniature uses the same dimensions, aspect ratio, spacing and theme tokens. */
.morph-home [data-preview-layout="showcase"] .morph-showcase-mini{display:grid;grid-template-columns:minmax(0,2.1fr) minmax(0,1fr);grid-template-rows:minmax(0,1fr) auto;gap:var(--showcase-vertical) 6px;overflow:hidden}
.morph-home [data-preview-layout="showcase"] .morph-showcase-mini-hero{position:relative;min-height:0;overflow:hidden;background:var(--morph-surface,#15191c);display:flex;align-items:flex-end}
.morph-home [data-preview-layout="showcase"] .morph-showcase-mini-hero>img,.morph-home [data-preview-layout="showcase"] .morph-showcase-mini-scrim{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.morph-home [data-preview-layout="showcase"] .morph-showcase-mini-scrim{background:linear-gradient(to bottom,transparent,#000b)}
.morph-home [data-preview-layout="showcase"] .morph-showcase-mini-hero .morph-appearance-preview-detail{position:relative;width:100%;background:transparent}
.morph-home [data-preview-layout="showcase"] .morph-showcase-mini-hero .morph-preview-play{border-radius:5px}
.morph-home [data-preview-layout="showcase"][data-preview-view="home"] .morph-showcase-mini .morph-appearance-preview-grid{min-height:calc(var(--showcase-card-height) + 6px);gap:var(--showcase-gap);grid-row:2;grid-column:1}
.morph-home [data-preview-layout="showcase"][data-preview-view="home"] .morph-showcase-mini .morph-appearance-preview-cover{width:var(--showcase-card-width);height:var(--showcase-card-height);border-radius:var(--morph-card-radius,4px);aspect-ratio:auto}
.morph-home [data-preview-layout="showcase"] .morph-showcase-mini-info{grid-row:1/3;grid-column:2;min-width:0;background:var(--morph-surface,#15191c);padding:6px;display:flex;flex-direction:column;gap:6px;overflow:hidden;font-size:clamp(8px,2.7cqw,12px)}
.morph-home [data-preview-layout="showcase"] .morph-showcase-mini-info small{color:var(--morph-text-secondary,#a8adb5)}
.morph-home [data-preview-layout="showcase"] .morph-showcase-mini-media{position:relative;flex:1;min-height:12px;border:1px solid #ffffff24;overflow:hidden}
.morph-home [data-preview-layout="showcase"] .morph-showcase-mini-media img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
`;
