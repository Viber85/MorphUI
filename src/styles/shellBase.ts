// Keep the default artwork fade and readability scrim shared by Home layouts.
export const HERO_MASK="linear-gradient(to bottom,transparent,#000 15%,#000 82%,transparent)";
export const HERO_SCRIM="radial-gradient(ellipse 52% 54% at 50% 46%,rgba(0,0,0,.60),rgba(0,0,0,.72) 48%,rgba(0,0,0,.92) 85%,var(--morph-background,#000) 100%)";
export const SHELL_BASE=`
.morph-home{position:relative;isolation:isolate;width:100%;height:100vh;min-height:0;box-sizing:border-box;overflow:hidden;background:var(--morph-background,#000);color:var(--morph-text-primary,white);display:block;--morph-accent:#e52561;--morph-line:3px}
.morph-home *{box-sizing:border-box}
.morph-home .morph-hero,.morph-home .morph-scrim{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:-1}
.morph-home .morph-hero{inset:auto;left:50%;top:50%;transform:translate(-50%,-50%);width:100%;height:auto;max-height:100%;object-fit:contain;mask-image:${HERO_MASK};-webkit-mask-image:${HERO_MASK}}
.morph-home .morph-scrim{background:${HERO_SCRIM}}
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
.morph-home .morph-rail{position:absolute;inset:0 auto 0 0;z-index:3;width:calc(5.1vw + var(--shift));padding:9.6vh .55vw 7.3vh;display:flex;flex-direction:column;gap:2.45vh;transition:width var(--rail-motion),background-color var(--rail-motion)}
.morph-home:not(.morph-integrations-open) .morph-rail[aria-expanded="true"]{background:var(--morph-rail-background,#0d131a)}
.morph-home .morph-rail .morph-control{position:relative;width:100%;height:4.7vh;font-size:clamp(16.8px,2.16vw,32.8px);justify-content:flex-start;outline:none;overflow:hidden;border-radius:0}
.morph-home .morph-rail svg{stroke-width:1.4;flex:none;width:4vw;height:1em}
.morph-home .morph-rail .morph-power{margin-top:auto}
`;
