import {CLASSIC_CONTENT} from "./classicContent.ts";
import {HERO_MASK,HERO_SCRIM} from "./shellBase.ts";

// Reuse detail/transfer styles in the Data scope. Shared theme CSS still owns
// the panel and screenshot tokens; only Data geometry and placement are here.
const base=CLASSIC_CONTENT.split("\n").filter(line=>line.includes('.morph-home:where([data-home-layout="classic"])')&&!line.includes('@media')&&!line.includes('transition:')).join("\n").split('[data-home-layout="classic"]').join('[data-home-layout="data"]');

export const DATA_CSS=base+`
/* Full-viewport artwork behind navigation, cards and details. The preview
   uses an isolated miniature of the same background and Classic's fade. */
.morph-home [data-preview-layout="data"]{position:relative;isolation:isolate}
.morph-home:where([data-home-layout="data"])>.morph-hero,
.morph-home [data-preview-layout="data"]>.morph-data-preview-hero{position:absolute;inset:0;width:100%;height:100%;max-height:none;transform:none;object-fit:cover;object-position:center;mask-image:${HERO_MASK};-webkit-mask-image:${HERO_MASK};pointer-events:none;z-index:-1}
.morph-home:where([data-home-layout="data"])>.morph-scrim,
.morph-home [data-preview-layout="data"]>.morph-data-preview-scrim{position:absolute;inset:0;width:100%;height:100%;background:${HERO_SCRIM};pointer-events:none;z-index:-1}

/* The same card sizes, surface, outline and media rules apply to the live row
   and its miniature. At default scale one expanded and four compact cards
   fit the viewport. The trailing See all is an actual item inside the strip. */
.morph-home :is(.morph-data,.morph-data-preview){
 --data-inset:6px;
 --data-gap:calc(.8cqw * var(--morph-card-gap-x,1));
 --data-compact:calc((100cqw - 2 * var(--data-inset) - 4 * var(--data-gap)) / 5.3 * var(--morph-card-scale,1));
 --data-expanded:calc(1.3 * var(--data-compact));
 --data-radius:var(--morph-card-radius,1.3cqw);
 --data-font:clamp(11px,1.25cqw,18px);
 --data-small:clamp(10px,1.02cqw,15px);
 --data-title:clamp(13px,1.52cqw,23px);
 --data-pad:clamp(5px,.8cqw,12px);
 --data-action-height:clamp(24px,4.4vh,40px);
 --data-detail-pad:clamp(10px,1.35cqw,20px);
 --data-detail-gap:clamp(5px,.8cqw,12px);
 --data-detail-font:clamp(11px,1.2cqw,17px);
 --data-detail-heading:clamp(13px,1.65cqw,24px);
 --data-row-height:56%;
 display:grid;grid-template-rows:var(--data-row-height) minmax(0,1fr);
 row-gap:calc(2% * var(--morph-card-gap-y,1));min-width:0;min-height:0;
 container-type:inline-size;
}
.morph-home:where([data-home-layout="data"]) .morph-data{position:absolute;inset:9.6vh 1.8cqw 7.6vh 8.6cqw}
.morph-home :is(.morph-data,.morph-data-preview) .morph-data-carousel{position:relative;display:flex;align-items:center;gap:var(--data-gap);padding:var(--data-inset);height:100%;width:100%;min-width:0;min-height:0;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;scroll-padding-inline:var(--data-inset);overflow-anchor:none;touch-action:none}
.morph-home :is(.morph-data,.morph-data-preview) .morph-data-carousel::-webkit-scrollbar{display:none}
.morph-home :is(.morph-data,.morph-data-preview) .morph-data-card{position:relative;flex:0 0 auto;width:var(--data-compact);height:min(84%,calc(var(--data-compact) / var(--morph-card-aspect,.73)));display:flex;flex-direction:column;min-width:0;overflow:hidden;border-radius:var(--data-radius);background:var(--morph-surface,#181d24);border:1px solid #ffffff20;color:var(--morph-text-primary,#fff);font-size:var(--data-font)}
.morph-home :is(.morph-data,.morph-data-preview) .morph-data-card.morph-selected{width:var(--data-expanded);height:min(100%,calc(100% * var(--morph-card-scale,1)));outline:var(--morph-card-outline-width,1px) solid var(--morph-card-outline,#fff);outline-offset:min(2px,calc(3px - var(--morph-card-outline-width,1px)));z-index:1}
.morph-home :is(.morph-data,.morph-data-preview) .morph-data-cover{border-radius:0;outline:none!important;display:flex;flex-direction:column;justify-content:stretch;align-items:stretch;width:100%;min-height:0;flex:1 1 0;overflow:hidden}
.morph-home :is(.morph-data,.morph-data-preview) .morph-data-art{flex:1 1 0;min-height:0;position:relative;display:grid;place-items:center;overflow:hidden;background:var(--morph-surface,#222830)}
.morph-home :is(.morph-data,.morph-data-preview) .morph-data-art img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center 25%}
/* A short readability scrim blends the poster into the title surface,
   without moving the title or changing card geometry. */
.morph-home :is(.morph-data,.morph-data-preview) .morph-data-art:has(img)::after{content:"";position:absolute;inset:auto 0 0;height:clamp(8px,18%,56px);background:linear-gradient(to bottom,transparent,var(--morph-surface,#181d24));pointer-events:none}
.morph-home :is(.morph-data,.morph-data-preview) .morph-data-art>svg{width:25%;height:25%;color:var(--morph-text-secondary,#aaa)}
.morph-home :is(.morph-data,.morph-data-preview) .morph-data-name{font-size:var(--data-title);line-height:1.15;display:block;padding:var(--data-pad);overflow:hidden;white-space:nowrap;text-overflow:ellipsis;flex:none}
.morph-home :is(.morph-data,.morph-data-preview) .morph-data-active{display:flex;flex-direction:column;gap:calc(.64 * var(--data-pad));padding:0 var(--data-pad) var(--data-pad);flex:none;min-height:0;min-width:0}
.morph-home :is(.morph-data,.morph-data-preview) .morph-data-stats{display:grid;gap:calc(.42 * var(--data-pad));font-size:var(--data-small);line-height:1.12;color:var(--morph-text-secondary,#a8adb5)}
.morph-home :is(.morph-data,.morph-data-preview) .morph-data-stats small{font-size:inherit;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.morph-home :is(.morph-data,.morph-data-preview) .morph-data-stats span{display:flex;gap:.45em;align-items:center;white-space:nowrap}
.morph-home :is(.morph-data,.morph-data-preview) .morph-data-stats progress{width:100%;height:clamp(3px,.54vh,6px);accent-color:var(--morph-accent)}
.morph-home :is(.morph-data,.morph-data-preview) .morph-data-actions{display:flex;gap:calc(.65 * var(--data-pad));width:100%;margin:0;align-items:center}
.morph-home :is(.morph-data,.morph-data-preview) .morph-data-actions .morph-primary{display:flex;align-items:center;justify-content:center;flex:1 1 0;min-width:0;height:var(--data-action-height);padding:0 .3em;border-radius:var(--data-radius);gap:.35em;font-size:var(--data-font);font-weight:700;white-space:nowrap;overflow:hidden;background:var(--morph-accent);color:var(--morph-text-primary,#fff);outline:var(--morph-play-outline-width,1px) solid var(--morph-play-outline,#fff);outline-offset:min(1px,calc(2px - var(--morph-play-outline-width,1px)))}
.morph-home :is(.morph-data,.morph-data-preview) .morph-data-actions .morph-primary svg{flex:none}
.morph-home :is(.morph-data,.morph-data-preview) .morph-data-actions .morph-primary.morph-downloading{font-size:var(--data-small)}
.morph-home :is(.morph-data,.morph-data-preview) .morph-data-actions .morph-data-options{display:grid;place-items:center;flex:none;box-sizing:border-box;height:var(--data-action-height);aspect-ratio:1;border:1px solid #ffffff50;border-radius:min(var(--data-radius),8px);font-size:1.4em;padding:0;color:var(--morph-text-primary,#fff);background:var(--morph-surface,#181d24)}
.morph-home:where([data-home-layout="data"]) .morph-data-actions .morph-primary:is(.morph-focused,.gpfocus,:focus-visible){box-shadow:inset 0 0 0 2px var(--morph-text-primary,#fff)}
/* Both secondary actions use one accent border instead of a native
   outline stacked on the regular border and inset white shadow. */

.morph-home :is(.morph-data,.morph-data-preview) .morph-data-seeall{flex:0 0 auto;width:var(--data-compact);height:min(84%,calc(var(--data-compact) / var(--morph-card-aspect,.73)));display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.5em;border:1px solid #ffffff20;border-radius:var(--data-radius);background:var(--morph-surface,#181d24);font-size:var(--data-font);outline-offset:1px;white-space:nowrap}
.morph-home:where([data-home-layout="data"]) .morph-data-seeall:is(.morph-focused,.gpfocus,:focus-visible){outline:var(--morph-card-outline-width,1px) solid var(--morph-card-outline,#fff);background:var(--morph-surface,#181d24);color:var(--morph-accent)}
.morph-home :is(.morph-data,.morph-data-preview) .morph-data-seeall>svg:first-child{width:22%;height:auto}
.morph-home :is(.morph-data,.morph-data-preview) .morph-data-seeall>svg:last-child{width:1.3em;height:1.3em}
@media(prefers-reduced-motion:no-preference){
 .morph-home:where([data-home-layout="data"]) .morph-data-card{transition:width 220ms cubic-bezier(.22,1,.36,1),height 220ms cubic-bezier(.22,1,.36,1)}
 .morph-home:where([data-home-layout="data"]) .morph-data-active{animation:morph-data-appear 180ms ease-out}
}
@keyframes morph-data-appear{from{opacity:0}to{opacity:1}}

/* Transfers keep their native controls beneath Play/Controller/Options, replacing the
   active card's achievement stats only while the download is in progress. */
.morph-home:where([data-home-layout="data"]) .morph-data-active:has(.morph-transfer) .morph-data-stats{display:none}
.morph-home:where([data-home-layout="data"]) .morph-data-active .morph-transfer{order:1;position:relative;inset:auto;min-height:calc(var(--data-action-height) * 2.4);overflow:hidden;border-radius:4px;background:#0005}
.morph-home:where([data-home-layout="data"]) .morph-data-active .morph-stats{position:relative;inset:auto;padding:3px 4px;gap:1px;font-size:var(--data-small);line-height:1.12}
.morph-home:where([data-home-layout="data"]) .morph-data-active .morph-stats strong{margin:0;font-size:1.1em}
.morph-home:where([data-home-layout="data"]) .morph-data-active .morph-transfer-controls{position:relative;inset:auto;gap:8px;padding:4px}
.morph-home:where([data-home-layout="data"]) .morph-data-active .morph-transfer-button{width:calc(.8 * var(--data-action-height));font-size:var(--data-font)}

/* Real details remain in their three columns; the lower row never moves while
   cards scroll. Metrics and media use the existing global appearance tokens. */
.morph-home :is(.morph-data,.morph-data-preview) .morph-detail{position:relative;inset:auto;height:100%;max-height:none;min-height:0;display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr) minmax(0,1.28fr);gap:0;align-items:stretch;padding:0;border-radius:var(--data-radius);background:var(--morph-stats-background,var(--morph-detail-surface,#181d24c0));box-shadow:inset 0 0 0 var(--morph-detail-outline-width,1px) var(--morph-detail-outline,#ffffff26);--arrow-slot:3.1cqw;font-size:var(--data-detail-font);line-height:1.25}
.morph-home :is(.morph-data,.morph-data-preview) .morph-detail>div{position:relative;min-width:0;min-height:0;padding:var(--data-detail-pad);overflow:hidden;display:flex;flex-direction:column;align-items:flex-start;gap:var(--data-detail-gap)}
.morph-home :is(.morph-data,.morph-data-preview) .morph-detail>div+div::before{content:"";position:absolute;left:0;top:10%;bottom:10%;width:1px;background:#ffffff30;pointer-events:none}
.morph-home :is(.morph-data,.morph-data-preview) .morph-gameinfo h1{font-size:clamp(15px,2.4cqw,32px);line-height:1.05;margin:0;flex:none}
.morph-home :is(.morph-data,.morph-data-preview) .morph-owned{min-width:0;display:flex;align-items:center;flex-wrap:wrap;gap:6px;margin:0;line-height:1.2;white-space:normal}
.morph-home :is(.morph-data,.morph-data-preview) .morph-gameinfo .morph-actions{margin:0;display:flex;gap:4px;align-items:center}
.morph-home:where([data-home-layout="data"]) .morph-gameinfo .morph-actions .morph-soft-focus{height:var(--data-action-height);width:var(--data-action-height);font-size:1.45em;border-radius:6px;border:1px solid #ffffff55}
.morph-home :is(.morph-data,.morph-data-preview) .morph-description{margin:0;max-width:100%;min-height:0;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:6;overflow:hidden;line-height:1.4;flex:0 1 auto}
.morph-home :is(.morph-data,.morph-data-preview) .morph-gameinfo>p:not(.morph-description){margin:calc(.4 * var(--data-detail-gap)) 0 0;flex:none;font-weight:600}
.morph-home :is(.morph-data,.morph-data-preview) .morph-gameinfo>.morph-accent-button{margin-top:auto}
.morph-home :is(.morph-data,.morph-data-preview) .morph-detail h2{flex:none;margin:0;font-size:var(--data-detail-heading);line-height:1.15}
.morph-home :is(.morph-data,.morph-data-preview) .morph-accent-button{position:static;flex:none;height:auto;min-height:calc(.74 * var(--data-action-height));padding:.18em .75em;max-width:100%;width:max-content;border:1px solid #ffffff90;border-radius:5px;font-size:var(--data-detail-font);gap:.35em;white-space:nowrap}
.morph-home :is(.morph-data,.morph-data-preview) .morph-metrics{background:transparent;justify-content:flex-start}
.morph-home :is(.morph-data,.morph-data-preview) .morph-times{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--data-detail-gap) calc(1.2 * var(--data-detail-gap));width:100%;margin:0;flex:none}
.morph-home :is(.morph-data,.morph-data-preview) .morph-times strong{display:block;font-size:var(--data-detail-heading);line-height:1.15;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.morph-home :is(.morph-data,.morph-data-preview) .morph-times small{font-size:.9em;color:var(--morph-text-secondary,#a8adb5);white-space:normal}
.morph-home :is(.morph-data,.morph-data-preview) .morph-achievements{width:100%;min-height:0;margin:calc(.5 * var(--data-detail-gap)) 0 0;padding-top:var(--data-detail-gap);overflow:hidden;display:flex;flex-wrap:wrap;align-content:flex-start;align-items:center;gap:calc(.5 * var(--data-detail-gap)) 6px;flex:1 1 auto}
.morph-home :is(.morph-data,.morph-data-preview) .morph-achievements h2{font-size:var(--data-detail-heading);margin:0;width:100%}
.morph-home :is(.morph-data,.morph-data-preview) .morph-achievements progress{flex:1;min-width:12px;width:auto;height:4px;accent-color:var(--morph-accent);margin:0}
.morph-home :is(.morph-data,.morph-data-preview) .morph-latest{width:100%;height:auto;margin:0;font-size:.85em}
.morph-home :is(.morph-data,.morph-data-preview) .morph-media-row{position:relative;flex:1 1 0;width:100%;min-height:0;margin:0;display:flex;align-items:center}
.morph-home :is(.morph-data,.morph-data-preview) .morph-media-frame{position:relative;height:100%;width:100%;min-height:0;border-radius:var(--data-radius);background:var(--morph-surface,#15191c);display:grid;place-items:center;overflow:hidden}
.morph-home :is(.morph-data,.morph-data-preview) .morph-media-frame img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.morph-home :is(.morph-data,.morph-data-preview) .morph-media-arrow{position:absolute;top:50%;transform:translateY(-50%);z-index:1;width:var(--arrow-slot);height:var(--arrow-slot);display:grid;place-items:center;background:#0009;border:1px solid #ffffff80;border-radius:50%;font-size:1.4em}
.morph-home :is(.morph-data,.morph-data-preview) .morph-media-row .morph-prev{left:.45cqw}
.morph-home :is(.morph-data,.morph-data-preview) .morph-media-row .morph-next{right:.45cqw}
/* Preview is a scaled version of the same view. Keep the text legible in the
   settings panel and use the exact same appearance tokens for each surface. */
.morph-home [data-preview-layout="data"] .morph-data-preview{--data-inset:3px;--data-font:clamp(7px,2.6cqw,12px);--data-small:clamp(6.5px,2.12cqw,10px);--data-title:clamp(8px,2.85cqw,14px);--data-pad:clamp(3px,1cqw,6px);--data-action-height:clamp(16px,5cqw,25px);--data-row-height:56%;--data-radius:var(--morph-card-radius,4px);--data-detail-pad:clamp(4px,1.4cqw,9px);--data-detail-gap:clamp(2px,.85cqw,5px);--data-detail-font:clamp(6px,2.1cqw,10px);--data-detail-heading:clamp(7px,2.8cqw,13px);flex:1;overflow:hidden}
.morph-home [data-preview-layout="data"] .morph-data-preview .morph-data-carousel{overflow:hidden}
.morph-home [data-preview-layout="data"] .morph-data-preview .morph-data-name{font-size:var(--data-title)}
.morph-home [data-preview-layout="data"] .morph-data-preview .morph-detail h1{font-size:clamp(10px,3.8cqw,18px)}
.morph-home [data-preview-layout="data"] .morph-data-preview .morph-description{-webkit-line-clamp:2}
.morph-home [data-preview-layout="data"] .morph-data-preview .morph-data-stats progress{height:3px}
.morph-home [data-preview-layout="data"] .morph-data-preview .morph-media-arrow{width:12px;height:12px}
`;
