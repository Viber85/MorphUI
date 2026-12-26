import {CLASSIC_CONTENT} from "./classicContent.ts";
// Reuse the established control and media styles without changing Classic.
// The Showcase grid below overrides placement, never global Steam styles.
const base=CLASSIC_CONTENT.split("\n").filter(line=>line.includes('.morph-home:where([data-home-layout="classic"])')&&!line.includes('@media')&&!line.includes('transition:')).join("\n").split('[data-home-layout="classic"]').join('[data-home-layout="showcase"]');
export const SHOWCASE_CSS=base+`
/* Reference: hero and media on top, one stats band, full-width covers below.
   The same grid and proportions govern the actual layout and its miniature.
   Percent rows reserve space for larger covers without overlapping statistics. */
.morph-home:where([data-home-layout="showcase"]) .morph-showcase,
.morph-home [data-preview-layout="showcase"] .morph-showcase-mini{
 display:grid;
 grid-template-columns:minmax(0,56%) minmax(0,1fr);
 grid-template-areas:"hero media" "stats stats" "covers covers";
 grid-template-rows:minmax(0,1fr) 16% calc(32.4% * var(--morph-card-scale,1));
 column-gap:2%;
 row-gap:calc(2% * var(--morph-card-gap-y,1));
 --showcase-card-aspect:var(--morph-card-aspect,.73);
 --showcase-selected-aspect:var(--morph-card-aspect,.84);
 --showcase-gap:calc(.8cqw * var(--morph-card-gap-x,1));
}
.morph-home:where([data-home-layout="showcase"]) .morph-hero{inset:0 auto auto 5.1vw;width:60%;height:56vh;max-height:none;transform:none;object-fit:cover;object-position:center;mask-image:none;-webkit-mask-image:none}
.morph-home:where([data-home-layout="showcase"]) .morph-scrim{background:linear-gradient(to right,rgba(0,0,0,.68),rgba(0,0,0,.12) 49%,var(--morph-background,#000) 65%),linear-gradient(to bottom,var(--morph-background,#000),transparent 16%,transparent 29%,var(--morph-background,#000) 58%)}
.morph-home:where([data-home-layout="showcase"]) .morph-showcase{position:absolute;inset:10.1vh 1.8cqw 7.6vh 8.6cqw;min-height:0}
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-detail{position:static;display:contents;background:none;padding:0;--arrow-slot:3.1cqw;font-size:clamp(11px,1.08cqw,17px)}
/* Top-left game information: top-aligned like the reference. */
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-gameinfo{grid-area:hero;position:relative;display:flex;flex-direction:column;justify-content:flex-start;align-items:flex-start;min-width:0;min-height:0;padding:0 1.1cqw;text-shadow:0 1px 3px #000;overflow:hidden}
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-gameinfo h1{font-size:min(3.9cqw,6.1vh);margin:0 0 1.25vh;flex:none}
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-owned{margin-bottom:2vh;flex:none;font-size:1.04em}
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-actions{margin-bottom:.75vh;flex:none;gap:1cqw}
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-actions .morph-primary{border-radius:1.35vh;min-width:13.8cqw;height:6.3vh;font-size:min(2.15cqw,3.55vh);text-shadow:none}
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-actions .morph-primary.morph-downloading{font-size:min(1.48cqw,2.4vh)}
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-actions .morph-soft-focus{width:4.15cqw;height:5.8vh;border:1px solid #ffffff70;border-radius:1.3vh;font-size:min(2.1cqw,3.4vh)}
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-actions .morph-soft-focus:is(.morph-focused,.gpfocus,:focus-visible){border-color:var(--morph-accent);background:#ffffff20}
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-gameinfo>p:not(.morph-description){margin:.5vh 0 .45vh;flex:none}
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-description{max-width:76%;min-height:0;-webkit-line-clamp:4;line-height:1.3;margin:0 0 1.35vh;flex:0 1 auto}
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-gameinfo>.morph-accent-button,.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-media>.morph-accent-button{position:static;flex:none;height:3.85vh;padding:0 1.1cqw;border-radius:2vh}
/* Top-right screenshot is a large standalone viewer, not a stats sidebar. */
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-media{grid-area:media;position:relative;display:flex;flex-direction:column;align-items:flex-start;min-width:0;min-height:0;overflow:hidden;background:none;padding:0 1cqw 0 0}
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-media h2{flex:none;margin:0 0 1.35vh;font-size:min(1.55cqw,2.7vh)}
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-media-row{width:100%;flex:1;min-height:0;display:flex;margin-bottom:1vh}
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-media-frame{height:100%;min-height:0;border-radius:1.5vh}
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-media-frame img{object-fit:cover}
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-media-arrow{aspect-ratio:1;background:#0009;border:1px solid #ffffff80}
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-media-arrow:is(.morph-focused,.gpfocus,:focus-visible){border-color:var(--morph-accent);background:#000d}
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-media-row .morph-prev{left:.75cqw}
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-media-row .morph-next{right:.75cqw}
/* One full-width statistics band. HLTB times are a single horizontal row;
   existing achievement values and recent unlocks remain available. */
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-metrics{grid-area:stats;position:relative;min-width:0;min-height:0;display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,34%);grid-template-rows:auto minmax(0,1fr);column-gap:1.25cqw;row-gap:.65vh;align-items:center;background:var(--morph-stats-background,var(--morph-surface,#20252c));box-shadow:inset 0 0 0 var(--morph-detail-outline-width,1px) var(--morph-detail-outline,#ffffff26);border-radius:2vh;padding:1.25vh 2cqw;overflow:hidden}
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-metrics>h2{grid-row:1;grid-column:1/3;margin:0;align-self:start;font-size:min(1.65cqw,2.75vh)}
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-times{grid-row:2;grid-column:1;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:0;align-self:start;margin:0;line-height:1.16;min-width:0}
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-times>div{padding:0 .8cqw;border-right:1px solid #ffffff38;min-width:0}
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-times>div:first-child{padding-left:0}
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-times>div:last-child{padding-right:0;border-right:none}
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-times strong{font-size:min(1.39cqw,2.35vh);overflow:hidden;text-overflow:ellipsis}
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-times small{font-size:min(.92cqw,1.5vh);white-space:normal;display:block}
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-metrics>.morph-accent-button{grid-row:2;grid-column:2;align-self:start;height:3.85vh;padding:0 .85cqw;border-radius:2vh}
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-achievements{grid-column:3;grid-row:1/3;align-self:stretch;border-left:1px solid #ffffff38;padding-left:1.7cqw;margin:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));grid-template-rows:auto auto minmax(0,1fr);align-content:start;align-items:center;gap:.45vh .5cqw;min-width:0;min-height:0}
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-achievements h2{grid-column:1/-1;margin:0 0 .25vh;font-size:min(1.65cqw,2.75vh)}
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-achievements>span{font-size:min(1.39cqw,2.35vh);font-weight:700;grid-column:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-achievements>span:last-child{grid-column:1/-1}
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-achievements progress{grid-column:2/-1;width:100%;height:.75vh;margin:0}
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-latest{align-self:start;margin:0;min-width:0;height:2.8vh;display:grid;grid-template-columns:auto minmax(0,1fr);grid-template-rows:auto auto;font-size:min(.76cqw,1.35vh);line-height:1;column-gap:.3cqw;row-gap:0;overflow:hidden}
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-latest img{grid-row:1/3;grid-column:1;width:2.3vh;height:2.3vh}
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-latest strong{grid-row:1;grid-column:2;min-width:0}
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-latest time{grid-row:2;grid-column:2;margin:0;font-size:.86em;overflow:hidden;text-overflow:ellipsis}
/* Full-width cover strip, with a visibly enlarged selected cover. */
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-carousel-wrap{grid-area:covers;position:relative;inset:auto;min-width:0;min-height:0;height:100%;align-items:center;gap:.9cqw;--cover-inset:6px}
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-carousel{flex:1 1 auto;min-height:0;gap:var(--showcase-gap);height:100%;padding:5px 6px;align-items:center}
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-cover{width:auto;height:92%;aspect-ratio:var(--showcase-card-aspect);border-radius:var(--morph-card-radius,1.5vh)}
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-cover.morph-selected{width:auto;height:100%;aspect-ratio:var(--showcase-selected-aspect)}
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-seeall{position:static;transform:none;margin:0;font-size:clamp(11px,1.02cqw,16px);font-weight:600;white-space:nowrap}
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-cover.morph-selected{outline:var(--morph-card-outline-width,1px) solid var(--morph-card-outline,#fff)}
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-selected .morph-stats{justify-content:flex-start;padding-top:1.3vh}
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-transfer-controls{gap:.7cqw;bottom:1vh}
.morph-home:where([data-home-layout="showcase"]) .morph-showcase .morph-transfer-button{width:min(2.6cqw,4.6vh)}
/* Appearance preview: same grid areas, card scale, shape and color tokens.
   Text is reduced for the miniature, not substituted with invented stats. */
.morph-home [data-preview-layout="showcase"] .morph-showcase-mini{overflow:hidden}
.morph-home [data-preview-layout="showcase"] .morph-showcase-mini-hero{grid-area:hero;position:relative;min-width:0;min-height:0;overflow:hidden;display:flex;align-items:flex-start}
.morph-home [data-preview-layout="showcase"] .morph-showcase-mini-hero>img,.morph-home [data-preview-layout="showcase"] .morph-showcase-mini-scrim{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.morph-home [data-preview-layout="showcase"] .morph-showcase-mini-scrim{background:linear-gradient(to right,#000a,transparent),linear-gradient(to bottom,transparent,#000b)}
.morph-home [data-preview-layout="showcase"] .morph-showcase-mini-detail{position:relative;display:flex;flex-direction:column;align-items:flex-start;gap:3px;padding:4px;width:100%;height:100%;background:transparent;overflow:hidden;font-size:clamp(8px,2.4cqw,12px)}
.morph-home [data-preview-layout="showcase"] .morph-showcase-mini-detail strong{font-size:clamp(11px,4cqw,19px);max-width:100%;line-height:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.morph-home [data-preview-layout="showcase"] .morph-showcase-mini-detail .morph-preview-play{background:var(--morph-accent);color:var(--morph-text-primary,#fff);padding:3px 7px;border-radius:4px;font-weight:700;display:inline-flex;align-items:center;gap:3px;outline:var(--morph-play-outline-width,1px) solid var(--morph-play-outline,#fff);outline-offset:min(2px,calc(3px - var(--morph-play-outline-width,1px)))}
.morph-home [data-preview-layout="showcase"] .morph-showcase-mini-actions{display:flex;align-items:center;gap:5px;flex:none}
.morph-home [data-preview-layout="showcase"] .morph-showcase-mini-store{border:1px solid #ffffff60;border-radius:6px;padding:1px 5px}
.morph-home [data-preview-layout="showcase"] .morph-showcase-mini-description{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;color:var(--morph-text-secondary,#ddd);line-height:1.1}
.morph-home [data-preview-layout="showcase"] .morph-showcase-mini-media{grid-area:media;min-width:0;min-height:0;display:flex;flex-direction:column;gap:3px;overflow:hidden;font-size:clamp(7px,2.35cqw,11px)}
.morph-home [data-preview-layout="showcase"] .morph-showcase-mini-media figure{position:relative;flex:1;min-height:0;margin:0;border-radius:4px;border:var(--morph-screenshot-outline-width,1px) solid var(--morph-screenshot-outline,#ffffff55);overflow:hidden;background:var(--morph-surface,#15191c)}
.morph-home [data-preview-layout="showcase"] .morph-showcase-mini-media img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.morph-home [data-preview-layout="showcase"] .morph-showcase-mini-prev,.morph-home [data-preview-layout="showcase"] .morph-showcase-mini-next{position:absolute;top:50%;transform:translateY(-50%);background:#0009;border-radius:50%;width:13px;height:13px}
.morph-home [data-preview-layout="showcase"] .morph-showcase-mini-prev{left:3px}
.morph-home [data-preview-layout="showcase"] .morph-showcase-mini-next{right:3px}
.morph-home [data-preview-layout="showcase"] .morph-showcase-mini-info{grid-area:stats;min-width:0;min-height:0;background:var(--morph-stats-background,var(--morph-surface,#20252c));box-shadow:inset 0 0 0 var(--morph-detail-outline-width,1px) var(--morph-detail-outline,#ffffff26);border-radius:5px;padding:3px 5px;display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr);gap:5px;align-items:center;overflow:hidden;font-size:clamp(7px,2.3cqw,11px)}
.morph-home [data-preview-layout="showcase"] .morph-showcase-mini-info>div{min-width:0;display:grid;gap:2px;white-space:nowrap}
.morph-home [data-preview-layout="showcase"] .morph-showcase-mini-info>div:last-child{border-left:1px solid #ffffff38;padding-left:5px}
.morph-home [data-preview-layout="showcase"] .morph-showcase-mini-info small{color:var(--morph-text-secondary,#a8adb5);overflow:hidden;text-overflow:ellipsis}
.morph-home [data-preview-layout="showcase"] .morph-showcase-mini-times{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:2px;line-height:1}
.morph-home [data-preview-layout="showcase"] .morph-showcase-mini-times>div{display:grid;min-width:0;gap:1px;overflow:hidden}
.morph-home [data-preview-layout="showcase"] .morph-showcase-mini-times b{overflow:hidden;text-overflow:ellipsis}
.morph-home [data-preview-layout="showcase"] .morph-showcase-mini-ach{display:flex;align-items:center;gap:4px;min-width:0}
.morph-home [data-preview-layout="showcase"] .morph-showcase-mini-info progress{width:100%;height:4px;accent-color:var(--morph-accent)}
.morph-home [data-preview-layout="showcase"][data-preview-view="home"] .morph-showcase-mini .morph-appearance-preview-grid{grid-area:covers;min-height:0;height:100%;gap:var(--showcase-gap);align-items:center}
.morph-home [data-preview-layout="showcase"][data-preview-view="home"] .morph-showcase-mini .morph-appearance-preview-cover{width:auto;height:92%;aspect-ratio:var(--showcase-card-aspect);border-radius:var(--morph-card-radius,4px)}
.morph-home [data-preview-layout="showcase"][data-preview-view="home"] .morph-showcase-mini .morph-appearance-preview-cover.chosen{height:100%;aspect-ratio:var(--showcase-selected-aspect)}
`;
