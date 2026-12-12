export const HOME_CSS=`
.morph-home{position:relative;isolation:isolate;width:100%;height:100vh;min-height:0;box-sizing:border-box;overflow:hidden;background:#101316;color:white;display:block;--morph-accent:#e52561}
.morph-home *{box-sizing:border-box}
.morph-home .morph-hero,.morph-home .morph-scrim{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:-1}
.morph-home .morph-hero{object-fit:cover;object-position:center center}
.morph-home .morph-scrim{background:radial-gradient(ellipse 52% 54% at 50% 46%,rgba(0,0,0,.60),rgba(0,0,0,.72) 48%,rgba(0,0,0,.92) 85%,#000 100%)}
.morph-home .morph-control{cursor:pointer;outline:2px solid transparent;outline-offset:2px;border-radius:4px;display:flex;align-items:center;justify-content:center;min-width:0;flex-shrink:0}
.morph-home .morph-control.morph-focused,.morph-home .morph-control:focus-visible{outline-color:#fff}
.morph-home .morph-header{position:relative;height:9vh;display:flex;align-items:center;justify-content:center}
.morph-home .morph-filters{display:flex;gap:1.1vw;align-items:center;font-size:1.17vw;white-space:nowrap;text-transform:uppercase}
.morph-home .morph-filters .morph-control{padding:.5vh .18vw;color:#eee;border-bottom:2px solid transparent}
.morph-home .morph-filters .morph-active{border-color:var(--morph-accent)}
.morph-home .morph-filters .morph-disabled{opacity:.42}
.morph-home .morph-bumper{font-size:.86em;font-weight:700;color:#101316;background:#fff;border-radius:6px 6px 0 0;padding:0 6px}
.morph-home .morph-status{position:absolute;right:3.3vw;top:50%;transform:translateY(-50%);display:flex;align-items:center;gap:.75vw;font-size:clamp(10px,.87vw,14px)}
.morph-home .morph-status .morph-control{gap:3px;padding:3px;font-size:clamp(14px,1.4vw,22px)}
.morph-home .morph-status small{font-size:.72em}
.morph-home .morph-status img{width:1.9vw;height:1.9vw;border-radius:50%}
.morph-home .morph-rail{position:absolute;left:0;top:9.6vh;bottom:7.3vh;z-index:3;width:5.1vw;display:flex;flex-direction:column;align-items:center;gap:5.85vh}
.morph-home .morph-rail .morph-control{position:relative;width:4vw;height:4.7vh;font-size:clamp(21px,2.7vw,41px)}
.morph-home .morph-rail .morph-power{margin-top:auto}
.morph-home .morph-carousel-wrap{position:absolute;top:calc(11.3vh - 4px);left:calc(9.8vw - 4px);right:2.5vw;height:37vh;display:flex;gap:1vw}
.morph-home .morph-carousel{position:relative;display:flex;gap:.8vw;min-width:0;flex:0 0 calc(82.25vw + 8px);height:100%;align-items:flex-start;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;padding:4px;overflow-anchor:none}
.morph-home .morph-carousel::-webkit-scrollbar{display:none}
.morph-home .morph-cover{position:relative;width:12.3vw;height:25.6vh;flex:0 0 auto;overflow:hidden;background:#292d34;align-items:center;border-radius:1.3vw}
.morph-home .morph-cover.morph-selected{width:16.75vw;height:34.85vh}
.morph-home .morph-cover img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.morph-home .morph-cover-name{font-size:clamp(11px,1.1vw,17px);padding:10px;text-align:center}
.morph-home .morph-seeall{position:absolute;right:-.45vw;margin-top:calc(12.8vh + 4px);transform:translateY(-50%);font-size:.82vw;gap:0;white-space:nowrap}
.morph-home .morph-seeall svg{font-size:1.8em}
.morph-home .morph-detail{position:absolute;left:13.75vw;right:9.15vw;top:48.83vh;bottom:0;max-height:43.9vh;border-radius:1.25vw;background:rgba(118,115,116,.43);display:grid;grid-template-columns:24vw 18.2vw 23vw;column-gap:3.2vw;padding:3.55vh 0 0 2vw;align-items:start;font-size:min(.88vw,1.52vh);line-height:1.2}
.morph-home .morph-gameinfo,.morph-home .morph-metrics,.morph-home .morph-media{min-width:0}
.morph-home h1{display:block;width:100%;min-width:0;scroll-behavior:auto;font-size:min(2.78vw,4.6vh);line-height:1;margin:0 0 1.65vh;font-weight:700;overflow:hidden;white-space:nowrap;letter-spacing:-.03em}
.morph-home h2{font-size:min(1.68vw,2.8vh);line-height:1.15;margin:0 0 1.9vh;display:flex;gap:.32vw;align-items:center;white-space:nowrap;letter-spacing:-.025em}
.morph-home p{font-size:inherit;line-height:1.22;margin:.8vh 0 1.35vh;color:#eee}
.morph-home .morph-owned{display:flex;align-items:center;gap:.9vw;font-size:.97em;white-space:nowrap;margin-bottom:1.65vh}
.morph-home .morph-proton{font-weight:600}
.morph-home .morph-actions{display:flex;gap:.65vw;align-items:center;margin-bottom:2.2vh}
.morph-home .morph-actions .morph-control{padding:.7vh .25vw;font-size:1.8vw}
.morph-home .morph-actions .morph-primary{background:var(--morph-accent);color:#fff;font-size:1.55vw;font-weight:700;padding:.85vh 1.1vw;gap:.7vw;border-radius:2.2vh;min-width:10vw;height:5vh}
.morph-home .morph-space{font-size:.91em;line-height:1.2;color:#ddd;min-width:0}
.morph-home .morph-description{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:5;overflow:hidden;max-width:83%;margin:0}
.morph-home .morph-accent-button{border:1px solid #eee;font-size:.99em;gap:.35vw;padding:0 .72vw;font-weight:600;border-radius:1.6vh;width:max-content;height:3.1vh}
.morph-home .morph-times{display:grid;grid-template-columns:8.6vw auto;row-gap:2.35vh;margin-bottom:1.9vh;line-height:1.15}
.morph-home .morph-times strong{display:block;font-size:1.4em;font-weight:700;white-space:nowrap}
.morph-home .morph-times small{font-size:.91em;white-space:nowrap;color:#ddd}
.morph-home .morph-achievements{margin-top:4.15vh}
.morph-home .morph-achievements progress{display:inline-block;width:58%;height:.72vh;accent-color:var(--morph-accent);margin-left:.5vw;vertical-align:middle}
.morph-home .morph-media-frame{position:relative;width:100%;height:24.1vh;background:#15191c;overflow:hidden;display:flex;align-items:center;justify-content:center}
.morph-home .morph-media-frame img{width:100%;height:100%;object-fit:cover}
.morph-home .morph-media-frame p{padding:10px;text-align:center}
.morph-home .morph-media-row{display:flex;align-items:center;position:relative;margin-bottom:1.2vh}
.morph-home .morph-media-arrow{position:absolute;top:50%;transform:translateY(-50%);font-size:clamp(20px,2.3vw,34px);z-index:1}
.morph-home .morph-prev{left:-2.7vw}.morph-home .morph-next{right:-2.7vw}
.morph-home .morph-gameinfo>.morph-accent-button,.morph-home .morph-media>.morph-accent-button{position:absolute;top:34.7vh}
.morph-home .morph-proton b[data-tier="gold"]{color:#181407;background:#edba44;padding:0 .35vw;border-radius:.35vw}
.morph-home .morph-achievements h2{margin-bottom:.8vh}
.morph-home .morph-latest{display:flex;gap:.6vw;align-items:center;margin-top:1.2vh}
.morph-home .morph-latest img{height:3.5vh;width:3.5vh}
.morph-home .morph-latest div{min-width:0}
.morph-home .morph-latest strong{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.morph-home .morph-latest time{font-size:.85em}
.morph-home .morph-status time{font-weight:700}
.morph-home .morph-status [data-morph-index="3"] svg{transform:rotate(90deg)}
.morph-home h1 span{display:inline-block;width:max-content;max-width:none;white-space:nowrap}
.morph-home .morph-label{position:absolute;left:calc(100% + .65vw);pointer-events:none;opacity:0;transform:translateX(-.65vw);transition:opacity 130ms ease,transform 150ms ease;background:#16181c;padding:.65vh .9vw;border-radius:.45vw;white-space:nowrap;font-size:clamp(14px,1.35vw,28px);font-weight:600}
.morph-home .morph-rail :is(.morph-focused,:focus-visible) .morph-label{opacity:1;transform:none}
.morph-home .morph-hints{display:none;position:absolute;right:9.15vw;bottom:0;height:7.25vh;align-items:center;gap:3.8vw;font-size:clamp(11px,.95vw,21px);pointer-events:none}
.morph-home.morph-active-home .morph-hints,.morph-home .morph-hints span{display:flex;align-items:center;gap:.45vw}
.morph-home.morph-active-home .morph-hints{gap:3.8vw}
.morph-home .morph-hints b{background:#fff;color:#111;display:grid;place-items:center;width:1.65em;height:1.65em;border-radius:50%}
@media(prefers-reduced-motion:reduce){.morph-home .morph-label{transition:none}}
@media(max-height:740px){
 .morph-home .morph-detail{padding-top:2.8vh}
 .morph-home .morph-achievements{margin-top:3vh}
 .morph-home .morph-description{-webkit-line-clamp:4}
}
@media(max-width:1100px){
 .morph-home .morph-status{gap:2px;right:1vw}
 .morph-home .morph-seeall{font-size:.9vw;gap:0}
}
`;
