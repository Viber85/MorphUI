export const ACTIVITY=`/* Activity archive — flat, full-width chart, stable handheld focus regions. */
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
`;
