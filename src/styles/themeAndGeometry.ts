export const THEME_AND_GEOMETRY=`/* Shared carousel focus: selected is not necessarily focused. Action buttons
   and download controls inside a card keep their independent focus style. */
.morph-home .morph-carousel-card{border:0;outline:none}
.morph-home .morph-carousel-card:has(>.morph-carousel-card-hit:is(.morph-focused,.gpfocus,.gpfocuswithin,:focus-visible)),
.morph-home .morph-carousel-card.morph-preview-card-focus{outline:var(--morph-card-outline-width,1px) solid var(--morph-card-outline,#fff);outline-offset:min(2px,calc(3px - var(--morph-card-outline-width,1px)));z-index:1}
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

.morph-home .morph-main,.morph-home .morph-appearance-preview-content{--layout-height:100vh}
.morph-home:where([data-home-layout="classic"]) .morph-main,.morph-home :where([data-preview-layout="classic"]) .morph-appearance-preview-content{
 --home-gap:calc(.8cqw * var(--morph-card-gap-x,1));
 --home-card-width:calc(12.3cqw * var(--morph-card-scale,1));
 --home-selected-width:calc(16.75cqw * var(--morph-card-scale,1));
 --home-card-height:min(calc(.32 * var(--layout-height)),calc(.256 * var(--layout-height) * var(--morph-card-scale,1)));
 --home-selected-height:min(calc(.355 * var(--layout-height)),calc(.3485 * var(--layout-height) * var(--morph-card-scale,1)));
}
.morph-home:where([data-home-layout="classic"]) .morph-carousel{gap:var(--home-gap)}
.morph-home:where([data-home-layout="classic"]) .morph-cover{width:var(--home-card-width);height:var(--home-card-height);border-radius:var(--morph-card-radius,1.3cqw)}
.morph-home:where([data-home-layout="classic"]) .morph-cover.morph-selected{width:var(--home-selected-width);height:var(--home-selected-height)}
.morph-home:where([data-home-layout="classic"])[style*="--morph-card-aspect"] .morph-cover{width:auto;aspect-ratio:var(--morph-card-aspect)}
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


/* Shared game detail appearance: reused by all Home layout definitions. */
.morph-home .morph-metrics{background:transparent}
.morph-home .morph-media-frame{box-sizing:border-box;border:var(--morph-screenshot-outline-width,1px) solid var(--morph-screenshot-outline,#ffffff55)}
`;
