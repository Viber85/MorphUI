export const BACKUP_CSS=`
.morph-home .morph-backup-page{padding:3.1vh 3vw 10vh;bottom:0;scrollbar-width:none;scroll-padding-bottom:10vh;touch-action:none;font-size:clamp(11px,1.3vw,20px)}
.morph-home .morph-backup-header{display:flex;align-items:center;justify-content:space-between;margin-bottom:1vh}
.morph-home .morph-backup-header h1{font-size:clamp(23px,2.7vw,43px);margin:0;display:flex;align-items:center;gap:.6em;font-weight:600}
.morph-home .morph-backup-header h1 svg{color:var(--morph-accent);width:1em;height:1em}
.morph-home .morph-backup-header>span,.morph-home .morph-backup-intro,.morph-home .morph-backup-details,.morph-home .morph-backup-control small,.morph-home .morph-backup-label small,.morph-home .morph-backup-text small{color:var(--morph-text-secondary,#adb9c7);font-size:clamp(10px,1.05vw,17px)}
.morph-home .morph-backup-intro{margin-bottom:1.9vh}
.morph-home .morph-backup-label{margin:1.4vh 0 .7vh;display:flex;align-items:baseline;gap:1vw;font-size:1.13em;font-weight:600}
.morph-home .morph-backup-label small{font-weight:400}
.morph-home .morph-backup-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.9vh 1vw;margin-bottom:1vh}
.morph-home .morph-backup-control{display:flex;align-items:center;justify-content:flex-start;gap:.8vw;min-height:max(40px,5.7vh);width:100%;padding:.55vh 1vw;background:color-mix(in srgb,var(--morph-surface,#253345) 78%,transparent);border-radius:5px;text-align:left}
.morph-home .morph-backup-control>svg{width:1.35em;height:1.35em;flex:none}
.morph-home .morph-backup-control:is(.morph-focused,:focus-visible){outline:2px solid var(--morph-button-outline,#fff);outline-offset:0}
.morph-home .morph-backup-control.unavailable{opacity:.42}
.morph-home .morph-backup-text{display:flex;flex-direction:column;min-width:0;flex:1;gap:.3vh}
.morph-home .morph-backup-text strong{font-size:1.06em;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.morph-home .morph-backup-text small{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.morph-home .morph-backup-check{border:1px solid var(--morph-text-secondary,#adb9c7);width:1.25em;height:1.25em;border-radius:4px;display:grid;place-items:center;flex:none}
.morph-home .morph-backup-check.checked{color:var(--morph-text-primary,#fff);border-color:var(--morph-accent);background:var(--morph-accent)}
.morph-home .morph-backup-check svg{width:1em;height:1em}
.morph-home .morph-backup-primary{background:var(--morph-accent);color:var(--morph-text-primary,#fff);font-weight:600;justify-content:center;min-height:max(40px,5.9vh)}
.morph-home .morph-backup-primary small{color:inherit;opacity:.85}
.morph-home .morph-backup-destination{min-height:max(42px,6.4vh)}
.morph-home .morph-backup-file{display:grid;grid-template-columns:4vw minmax(0,1fr) 4vw;align-items:center;gap:1vw;margin-bottom:1vh}
.morph-home .morph-backup-file .morph-backup-control{justify-content:center}
.morph-home .morph-backup-details{margin:.5vh 0;overflow-wrap:anywhere;line-height:1.32}
.morph-home .morph-backup-refresh{margin-top:1vh;justify-content:center}
`;
