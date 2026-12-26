export const BUTTON_APPEARANCE=`
.morph-home .morph-control.morph-secondary-action.morph-secondary-action:is(.morph-focused,.gpfocus,.gpfocuswithin,:focus-visible),.morph-home .morph-preview-secondary-focus{
 outline:var(--morph-button-outline-width,2px) solid var(--morph-button-outline,var(--morph-accent))!important;
 outline-offset:calc(-1 * var(--morph-button-outline-width,2px))!important;
 box-shadow:none!important;border-color:transparent!important;
}
.morph-home .morph-control.morph-secondary-action.morph-secondary-action:not(.primary):is(.morph-focused,.gpfocus,.gpfocuswithin,:focus-visible),.morph-home .morph-preview-secondary-focus{
 background-color:color-mix(in srgb,var(--morph-surface,#181d24) 78%,white 22%)!important;
 color:var(--morph-text-primary,#fff)!important;
}
.morph-home .morph-preview-secondary,.morph-home [data-preview-layout="showcase"] .morph-showcase-mini-actions .morph-preview-secondary{display:inline-grid;place-items:center;aspect-ratio:1;border:1px solid #ffffff50;border-radius:4px;padding:3px;background:var(--morph-surface,#181d24);color:var(--morph-text-primary,#fff)}
.morph-home .morph-classic-mini-panel{background:var(--morph-stats-background,var(--morph-detail-surface,#181d24c0));box-shadow:inset 0 0 0 var(--morph-detail-outline-width,1px) var(--morph-detail-outline,#ffffff26);border-radius:4px;display:flex;flex-direction:column;flex:0 0 54%;min-height:0;gap:3px;padding:4px;overflow:hidden}
.morph-home .morph-classic-mini-panel .morph-appearance-preview-detail{background:transparent;padding:3px}
.morph-home .morph-classic-mini-panel .morph-classic-mini-extras{flex:1 1 0}
.morph-home .morph-classic-mini-panel .morph-classic-mini-stats{background:transparent}
.morph-home .morph-preview-actions{grid-row:1/3;grid-column:2;display:flex;align-items:center;gap:3px}
.morph-home .morph-preview-actions .morph-preview-secondary{padding:3px;background:var(--morph-surface,#181d24)}
.morph-home .morph-preview-actions .morph-preview-play{padding:4px 8px}
`;
