export const HOME_CSS=`
.morph-home{position:relative;isolation:isolate;width:100%;height:calc(100vh - 100px);min-height:0;box-sizing:border-box;overflow:hidden;background:#15171a;color:#fff;display:flex;--morph-accent:#e52561}
.morph-home *{box-sizing:border-box}
.morph-home .morph-hero,.morph-home .morph-scrim{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:-1}
.morph-home .morph-hero{object-fit:cover;object-position:center 35%}
.morph-home .morph-scrim{background:linear-gradient(180deg,rgba(13,15,19,.65),rgba(13,15,19,.1) 43%,rgba(13,15,19,.94) 100%)}
.morph-home .morph-rail{width:clamp(48px,5.6vw,72px);flex-shrink:0;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:12px;background:rgba(13,15,19,.65)}
.morph-home .morph-control{cursor:pointer;outline:2px solid transparent;outline-offset:2px;border-radius:4px;display:flex;align-items:center;justify-content:center;min-width:0}
.morph-home .morph-control.morph-focused,.morph-home .morph-control:focus-visible{outline-color:#fff;outline-offset:2px}
.morph-home .morph-rail .morph-control{width:36px;height:40px;font-size:23px}
.morph-home .morph-current{color:var(--morph-accent)}
.morph-home .morph-main{min-width:0;flex:1;display:grid;grid-template-rows:auto minmax(0,1fr) auto;gap:12px;padding:12px 24px 16px}
.morph-home .morph-filters{display:flex;gap:18px;align-items:center;font-size:15px}
.morph-home .morph-filters .morph-control{padding:7px 4px;color:#ddd}
.morph-home .morph-filters .morph-active{color:#fff;border-bottom:2px solid var(--morph-accent)}
.morph-home .morph-carousel{display:flex;gap:12px;min-height:0;align-items:center;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;padding:7px 5px}
.morph-home .morph-carousel::-webkit-scrollbar{display:none}
.morph-home .morph-cover{position:relative;aspect-ratio:2/3;height:min(83%, 27vw);flex:0 0 auto;overflow:hidden;background:#292d34;align-items:end;transition:height 100ms ease}
.morph-home .morph-cover.morph-selected{height:min(98%,32vw)}
.morph-home .morph-cover img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.morph-home .morph-cover-name{position:relative;text-align:center;padding:18px 5px 5px;width:100%;font-size:11px;background:linear-gradient(transparent,rgba(0,0,0,.84));overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.morph-home .morph-detail{background:rgba(13,15,19,.79);display:grid;grid-template-columns:1.55fr .85fr 1fr;gap:20px;padding:14px 18px;min-height:126px}
.morph-home .morph-gameinfo{min-width:0}
.morph-home h1{font-size:clamp(19px,2.4vw,32px);line-height:1.12;margin:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.morph-home p{font-size:13px;margin:6px 0;color:#ccc}
.morph-home .morph-actions{display:flex;gap:10px;margin-top:12px}
.morph-home .morph-actions .morph-control{padding:8px 13px;background:#30343b;font-size:14px;gap:5px}
.morph-home .morph-actions .morph-primary{background:var(--morph-accent);color:#fff;font-weight:600}
.morph-home .morph-stats{display:flex;flex-direction:column;justify-content:center;gap:6px;font-size:12px;min-width:0}
.morph-home .morph-stats span{font-size:10px;color:#c1c3c8;letter-spacing:.04em}
.morph-home .morph-stats strong{font-weight:500;overflow:hidden;text-overflow:ellipsis}
.morph-home progress{accent-color:var(--morph-accent);max-width:100%;height:5px}
@media (prefers-reduced-motion:reduce){.morph-home .morph-cover{transition:none}}
`;
