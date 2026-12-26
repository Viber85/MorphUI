export const COMPLETED=`/* Completed Games owns its whole visible viewport and preserves a two-column focus grid. */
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

`;
