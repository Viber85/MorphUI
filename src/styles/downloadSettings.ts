const p=".morph-home .morph-download-page.ds-page";
export const DOWNLOAD_SETTINGS_CSS=`
${p}{padding-top:2.9vh;--ds-fill:color-mix(in srgb,var(--dm-panel) 92%,white);font-size:1.2vw}
${p} header,${p} .ds-sub,${p} .ds-group{display:flex;align-items:center;gap:.75vw}
${p} h1{width:auto;margin-right:auto;font-size:2.55vw}
${p} .ds-control{gap:.65vw;border-radius:.56vw;min-height:4.7vh;background:var(--ds-fill);padding:0 1vw;font-size:1.13vw}
${p} header .ds-control{min-height:5.4vh;font-size:1.28vw}
${p} .ds-back{width:3.3vw}
${p} .ds-sub{height:7vh;margin:1vh 0 2.2vh;border-bottom:1px solid var(--dm-line);color:var(--dm-muted);gap:1.6vw}
${p} .ds-sub strong{padding:.9vh 1vw;color:var(--morph-accent);border-bottom:3px solid currentColor}
${p} .ds-link{background:none;margin-left:auto}
${p} .ds-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:2.1vh 1.5vw}
${p} article{background:var(--dm-panel);border:1px solid var(--dm-line);border-radius:1vw;padding:2vh 1.3vw}
${p} article h2{margin-bottom:1.2vh;font-size:1.58vw}
${p} p,${p} small{display:block;color:var(--dm-muted);font-size:1.07vw;line-height:1.36}
${p} .ds-group{gap:.48vw;margin:.9vh 0}
${p} .ds-group .ds-control{padding:0 .8vw;flex:1 1 auto;white-space:nowrap;font-size:1.07vw}
${p} .ds-control.ds-selected{background:var(--morph-accent);font-weight:700;color:var(--morph-text-primary,#fff)}
${p} .ds-row{background:none;min-height:8.6vh;justify-content:space-between;text-align:left;padding:.8vh .4vw;gap:1vw}
${p} .ds-row+.ds-row{border-top:1px solid var(--dm-line)}
${p} .ds-row strong{display:block;font-size:1.28vw;padding-bottom:.3vh}
${p} .ds-row b{padding:1vh .8vw;border:1px solid var(--dm-line);border-radius:.46vw;white-space:nowrap}
${p} .ds-row i{width:3.5vw;height:1.95vw;flex:none;background:var(--dm-muted);padding:.25vw;border-radius:2vw;opacity:.65}
${p} .ds-row i:after{display:block;content:"";width:1.45vw;height:1.45vw;border-radius:50%;background:var(--morph-background,#101419)}
${p} .ds-row i.ds-on{background:var(--morph-accent);opacity:1}
${p} .ds-on:after{margin-left:auto}
${p} .ds-explain{margin:1.6vh 0 .7vh;border-left:3px solid var(--morph-accent);background:color-mix(in srgb,var(--morph-accent) 7%,transparent);padding:1.2vh 1vw;min-height:8vh}
`;
