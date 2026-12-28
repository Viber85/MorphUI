const root=".morph-home .morph-download-page";
export const DOWNLOAD_CSS=`
${root}.morph-integration-page{--dm-muted:var(--morph-text-secondary,#adb9c7);--dm-line:color-mix(in srgb,currentColor 15%,transparent);--dm-panel:var(--morph-surface,#1e2936);--dm-disk:color-mix(in srgb,var(--dm-muted) 50%,#68d1eb);padding:3.1vh 2.8vw 2vh 3.2vw;bottom:7.3vh;scrollbar-width:none;scroll-padding:2vh;touch-action:none;font-size:1.16vw;line-height:1.25;font-variant-numeric:tabular-nums}
${root} :is(.dm-header,.dm-heading,.dm-job,.dm-metrics,.dm-meta,.dm-line,.dm-storage strong){display:flex;align-items:center;gap:.85vw}
${root} :is(h1,h2,p){margin:0}
${root} h1{width:auto;font-size:2.55vw;letter-spacing:-.03em}
${root} h2{font-size:1.65vw;color:var(--morph-text-primary,#fff);font-weight:650;text-transform:none;letter-spacing:normal}
${root} .dm-header>span{white-space:nowrap;border:1px solid var(--dm-line);border-radius:.32vw;padding:.32vw .65vw}
${root} :is(.dm-header>span,.dm-heading>span,.dm-meta,.dm-line,.dm-metrics,.dm-storage,.dm-queued,.dm-empty,.dm-completed,.dm-result){color:var(--dm-muted);font-size:1.08vw}
${root} :is(.dm-header,.dm-heading)>span{margin-right:auto}
${root} .dm-button{padding:0 1.15vw;gap:.6vw;font-size:1.24vw;background:color-mix(in srgb,var(--dm-panel) 86%,white);height:5.45vh;border-radius:.68vw}
${root} .dm-button svg{font-size:1.45vw}
${root} .dm-accent{background:var(--morph-accent);color:var(--morph-text-primary,white);font-weight:700}
${root} .dm-overview{display:grid;grid-template-columns:64.6% 1fr;gap:1.8vw;padding:2.5vh 0;border-bottom:1px solid var(--dm-line)}
${root} .dm-metrics{gap:2.5vw}
${root} .dm-metrics b{display:block;font-size:2.25vw;line-height:1.3}
${root} :is(.dm-metrics b,.dm-storage strong,.dm-job strong,.dm-completed strong,.dm-result strong){color:var(--morph-text-primary,#fff)}
${root} .dm-metrics small{font-weight:400;font-size:1.02vw;color:var(--dm-muted)}
${root} .dm-metrics>div:nth-child(-n+2) span:before,${root} .dm-heading .dm-current:before,.morph-home .dm-footer span:before{content:"";display:inline-block;width:.58vw;height:.58vw;margin-right:.5vw;border-radius:25%;background:var(--morph-accent)}
${root} .dm-metrics>div:nth-child(2) span:before{background:var(--dm-disk)}
${root} .dm-plot{display:flex;height:12.3vh;gap:.7vw;margin:1vh 0 .7vh;color:var(--dm-muted);font-size:.92vw}
${root} .dm-plot svg{width:93%;overflow:visible}
${root} .dm-plot>div{display:flex;flex-direction:column;justify-content:space-between;margin:-.6em 0}
${root} .dm-line{justify-content:space-between}
${root} .dm-overview>div:first-child>.dm-line{font-size:.95vw;padding-right:7%}
${root} .dm-storage{border-left:1px solid var(--dm-line);padding:.5vh 0 .5vh 1.9vw;display:flex;flex-direction:column;gap:1.65vh;font-size:1vw;max-height:23.6vh;overflow:auto}
${root} .dm-storage strong{font-size:1.24vw;gap:.6vw}
${root} .dm-storage .dm-line{font-size:1vw}
${root} .dm-track{border-radius:1vw;height:1vh;overflow:hidden;background:color-mix(in srgb,var(--dm-muted) 32%,transparent);margin:.95vh 0}
${root} .dm-track>div{height:100%;border-radius:inherit;background:var(--dm-muted)}
${root} .dm-active .dm-track>div{background:var(--morph-accent)}
${root} .dm-heading{height:6.7vh;margin-top:.5vh}
${root} .dm-heading .dm-current{margin-left:auto;margin-right:0}
${root} .dm-job{gap:.85vw}
${root} .dm-active{background:var(--dm-panel);padding:1.65vh 1.1vw;border:1px solid var(--dm-line);border-radius:.85vw;margin-bottom:.65vh}
${root} .dm-art{flex:none;display:grid;place-items:center;overflow:hidden;width:18.5vw;height:14.6vh;border-radius:.52vw}
${root} .dm-art img{width:100%;height:100%;min-height:0;object-fit:cover}
${root} .dm-info{min-width:0;flex:1;margin:0 .6vw}
${root} .dm-info .dm-line:first-child{font-size:1.8vw;letter-spacing:-.015em}
${root} .dm-line b{color:var(--morph-accent);font-size:1.95vw}
${root} .dm-info strong{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
${root} .dm-meta{gap:.65vw;margin:.65vh 0 1.45vh}
${root} :is(.dm-meta small,.dm-drive){background:color-mix(in srgb,var(--dm-muted) 15%,transparent);padding:.14vw .45vw;font-size:.95vw;font-weight:600;border-radius:.25vw;text-transform:uppercase}
${root} .dm-square{width:3.25vw;height:3.25vw;padding:0}
${root} .dm-filter{height:3.9vh;padding:0 .95vw;font-size:1.07vw;color:var(--dm-muted)}
${root} .dm-current-filter{color:var(--morph-text-primary,white);background:color-mix(in srgb,var(--dm-panel) 85%,white)}
${root} .dm-queued{height:8.2vh;border-bottom:1px solid var(--dm-line);padding:0 .35vw;gap:1.15vw}
${root} .dm-queued .dm-art{height:6.4vh;width:8.5vw;border-radius:.25vw}
${root} .dm-queued .dm-meta{margin:.5vh 0 0;font-size:1vw}
${root} .dm-queued .dm-line:first-child{font-size:1.25vw}
${root} .dm-queued .dm-square{width:2.9vw;height:2.9vw}
${root} .dm-drive{margin:0 .7vw;width:5.8vw;text-align:center;text-transform:none}
${root} :is(.dm-completed,.dm-result){height:6.3vh;justify-content:flex-start;gap:.8vw;padding:0 .55vw}
${root} .dm-setup{color:var(--morph-accent);font-weight:650;white-space:nowrap}
${root} .dm-result strong{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
${root} .dm-completed svg:last-child,${root} .dm-result strong{margin-right:auto}
${root} .dm-completed svg{font-size:1.35vw}
${root} .dm-completed strong{font-size:1.22vw}
${root} .dm-empty{padding:2vh 0;border-bottom:1px solid var(--dm-line)}
.morph-home .dm-footer{position:absolute;left:8.3vw;right:2.8vw;bottom:0;height:7.3vh;border-top:1px solid #ffffff20;display:flex;gap:1.4vw;align-items:center;color:var(--morph-text-secondary,#adb9c7);font-size:1.02vw;pointer-events:none}
.morph-home .dm-footer span:before{border-radius:50%;background:currentColor;opacity:.38}
.morph-home .dm-footer span[data-enabled="true"]:before{background:var(--morph-accent);opacity:1}
`;
