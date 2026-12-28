export const SHELL_SUPPLEMENT=`.morph-home .morph-status time{font-weight:700;font-size:clamp(10px,1.008cqw,15.84px);white-space:nowrap}
.morph-home .morph-status .morph-tray-control{border-radius:4px}
.morph-home .morph-tray-download{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;width:100%;height:100%}
.morph-home .morph-tray-art{display:flex;align-items:center;justify-content:center;width:75%;aspect-ratio:1;min-height:0;overflow:hidden;border-radius:2px}
.morph-home .morph-status .morph-tray-art img{width:100%;height:100%;object-fit:cover;border-radius:0}
.morph-home .morph-tray-track{display:block;width:75%;height:2px;background:rgba(255,255,255,.25);overflow:hidden}
.morph-home .morph-tray-track>span{display:block;height:100%;background:var(--morph-accent)}
.morph-home:has(.morph-tray-control) .morph-filters{margin-right:4cqw}
.morph-home.morph-collection:has(.morph-tray-control) .morph-filters{margin-right:9cqw}
.morph-home .morph-status .morph-battery-control svg{transform:rotate(90deg)}
.morph-home h1 span{display:inline-block;width:max-content;max-width:none;white-space:nowrap}
.morph-home .morph-label{pointer-events:none;opacity:0;transform:translateX(-6px);transition:opacity 140ms ease,transform var(--rail-motion);white-space:nowrap;font-size:clamp(14px,1.35vw,25px);font-weight:400}
.morph-home:not(.morph-integrations-open) .morph-rail[aria-expanded="true"] .morph-label{opacity:1;transform:none;transition:opacity 150ms ease 50ms,transform var(--rail-motion)}
.morph-home .morph-hints{display:none;position:absolute;right:9.15vw;bottom:0;height:7.25vh;align-items:center;gap:3.8vw;font-size:clamp(11px,.95vw,21px);pointer-events:none}
.morph-home.morph-active-home .morph-hints{display:flex}
.morph-home .morph-footer-button{appearance:none;display:inline-flex;align-items:center;justify-content:center;gap:.45vw;padding:0 .72vw;margin:0;border:0;background:transparent;color:inherit;font:inherit;white-space:nowrap;cursor:pointer;pointer-events:auto;touch-action:manipulation;min-height:5vh}
.morph-home .morph-hints .morph-footer-button{height:100%;margin-inline:-.72vw}
.morph-home .morph-footer-button:active{opacity:.72}
.morph-home .morph-appearance-hints .morph-footer-button{padding-inline:.32vw}
.morph-home.morph-active-home .morph-hints{gap:3.8vw}
.morph-home .morph-hints b{background:#fff;color:#111;display:grid;place-items:center;width:1.65em;height:1.65em;border-radius:50%}
@media(prefers-reduced-motion:reduce){.morph-home .morph-main,.morph-home .morph-rail,.morph-home .morph-rail .morph-label{transition:none!important}}
@media(min-width:1600px){.morph-home{--morph-line:4px}}
@media(max-height:740px){
 .morph-home:where([data-home-layout="classic"]) .morph-detail{padding-top:2.8vh}
 .morph-home:where([data-home-layout="classic"]) .morph-achievements{margin-top:2vh}
 .morph-home:where([data-home-layout="classic"]) .morph-description{-webkit-line-clamp:4}
}
@media(max-width:1100px){
 .morph-home .morph-status{gap:4px;right:1cqw}
 .morph-home:where([data-home-layout="classic"]) .morph-seeall{font-size:.9cqw;gap:0}
}
.morph-home.morph-collection .morph-filters{font-size:1.04cqw;gap:.88cqw;margin-right:6cqw}
`;
