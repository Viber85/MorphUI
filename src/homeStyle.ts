export const HOME_CSS=`
.morph-home{position:relative;isolation:isolate;width:100%;height:calc(100vh - 60px);min-height:0;box-sizing:border-box;overflow:hidden;background:#101316;color:white;display:block;--morph-accent:#e52561}
.morph-home *{box-sizing:border-box}
.morph-home .morph-hero,.morph-home .morph-scrim{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:-1}
.morph-home .morph-hero{object-fit:cover;object-position:center center}
.morph-home .morph-scrim{background:linear-gradient(180deg,rgba(8,12,16,.48),rgba(8,12,16,.26) 31%,rgba(8,12,16,.69) 56%,rgba(8,12,16,.95) 100%)}
.morph-home .morph-control{cursor:pointer;outline:2px solid transparent;outline-offset:2px;border-radius:4px;display:flex;align-items:center;justify-content:center;min-width:0;flex-shrink:0}
.morph-home .morph-control.morph-focused,.morph-home .morph-control:focus-visible{outline-color:#fff}
.morph-home .morph-header{position:relative;height:11%;display:flex;align-items:center;justify-content:center;padding-left:5.1vw}
.morph-home .morph-filters{display:flex;gap:.9vw;align-items:center;font-size:clamp(11px,1.14vw,18px);white-space:nowrap;text-transform:uppercase}
.morph-home .morph-filters .morph-control{padding:.5vh .18vw;color:#eee;border-bottom:2px solid transparent}
.morph-home .morph-filters .morph-active{border-color:var(--morph-accent)}
.morph-home .morph-filters .morph-disabled{opacity:.42}
.morph-home .morph-bumper{font-size:.86em;font-weight:700;color:#101316;background:#fff;border-radius:6px 6px 0 0;padding:0 6px}
.morph-home .morph-status{position:absolute;right:3.3vw;top:50%;transform:translateY(-50%);display:flex;align-items:center;gap:.75vw;font-size:clamp(10px,.87vw,14px)}
.morph-home .morph-status .morph-control{gap:3px;padding:3px;font-size:clamp(14px,1.4vw,22px)}
.morph-home .morph-status small{font-size:.72em}
.morph-home .morph-status img{width:1.9vw;height:1.9vw;border-radius:50%}
.morph-home .morph-rail{position:absolute;left:0;top:10%;bottom:3%;width:5.1vw;display:flex;flex-direction:column;align-items:center;gap:clamp(12px,5.2vh,50px)}
.morph-home .morph-rail .morph-control{width:4vw;height:4.7vh;font-size:clamp(21px,2.7vw,41px)}
.morph-home .morph-rail .morph-power{margin-top:auto}
.morph-home .morph-carousel-wrap{position:relative;margin-left:9.75vw;margin-right:2.6vw;height:43%;display:flex;align-items:flex-start;gap:1.1vw}
.morph-home .morph-carousel{display:flex;gap:.85vw;min-width:0;flex:1;height:100%;align-items:flex-start;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;padding:4px}
.morph-home .morph-carousel::-webkit-scrollbar{display:none}
.morph-home .morph-cover{position:relative;width:12.3vw;height:min(25.6vh,70%);flex:0 0 auto;overflow:hidden;background:#292d34;align-items:center;border-radius:clamp(9px,1.1vw,17px)}
.morph-home .morph-cover.morph-selected{width:16.7vw;height:min(34.8vh,94%)}
.morph-home .morph-cover img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.morph-home .morph-cover-name{font-size:clamp(11px,1.1vw,17px);padding:10px;text-align:center}
.morph-home .morph-seeall{align-self:flex-start;margin-top:12.8vh;font-size:clamp(10px,.88vw,14px);gap:4px;white-space:nowrap}
.morph-home .morph-seeall svg{font-size:1.8em}
.morph-home .morph-detail{position:relative;margin:0 9.5vw 0 15.7vw;display:grid;grid-template-columns:1.18fr .9fr 1.15fr;column-gap:3.2vw;align-items:start;height:46%;min-height:0}
.morph-home .morph-gameinfo,.morph-home .morph-metrics,.morph-home .morph-media{min-width:0}
.morph-home h1{font-size:clamp(23px,2.8vw,43px);line-height:1.08;margin:0 0 1.5vh;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.morph-home h2{font-size:clamp(15px,1.75vw,27px);line-height:1.15;margin:0 0 1.6vh;display:flex;gap:5px;align-items:center;white-space:nowrap}
.morph-home p{font-size:clamp(10px,.88vw,14px);line-height:1.32;margin:.8vh 0;color:#ddd}
.morph-home .morph-owned{display:flex;align-items:center;gap:.9vw;font-size:clamp(10px,.84vw,13px);white-space:nowrap;margin-bottom:1.65vh}
.morph-home .morph-proton{font-weight:600}
.morph-home .morph-actions{display:flex;gap:.65vw;align-items:center;margin-bottom:2.2vh}
.morph-home .morph-actions .morph-control{padding:.7vh .25vw;font-size:clamp(18px,1.8vw,28px)}
.morph-home .morph-actions .morph-primary{background:var(--morph-accent);color:#fff;font-size:clamp(14px,1.5vw,23px);font-weight:700;padding:.85vh 1.1vw;gap:.7vw;border-radius:10px}
.morph-home .morph-space{font-size:clamp(9px,.8vw,12px);line-height:1.2;color:#ddd;min-width:0}
.morph-home .morph-description{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:6;overflow:hidden;margin-bottom:1.2vh;max-width:95%}
.morph-home .morph-accent-button{background:var(--morph-accent);font-size:clamp(10px,.9vw,14px);padding:.7vh .95vw;font-weight:600;border-radius:10px;width:max-content}
.morph-home .morph-times{display:grid;grid-template-columns:1fr 1fr;gap:2.15vh .9vw;margin-bottom:1.6vh}
.morph-home .morph-times strong{display:block;font-size:clamp(13px,1.22vw,19px);font-weight:700;white-space:nowrap}
.morph-home .morph-times small{font-size:clamp(9px,.8vw,12px);white-space:nowrap;color:#ddd}
.morph-home .morph-achievements{margin-top:3.5vh}
.morph-home .morph-achievements progress{display:inline-block;width:58%;height:6px;accent-color:var(--morph-accent);margin-left:.5vw;vertical-align:middle}
.morph-home .morph-media-frame{position:relative;width:100%;aspect-ratio:16/10;background:#15191c;overflow:hidden;display:flex;align-items:center;justify-content:center}
.morph-home .morph-media-frame img{width:100%;height:100%;object-fit:cover}
.morph-home .morph-media-frame p{padding:10px;text-align:center}
.morph-home .morph-media-row{display:flex;align-items:center;position:relative;margin-bottom:1.2vh}
.morph-home .morph-media-arrow{position:absolute;top:50%;transform:translateY(-50%);font-size:clamp(20px,2.3vw,34px);z-index:1}
.morph-home .morph-prev{left:-2vw}.morph-home .morph-next{right:-2vw}
.morph-home .morph-media-note{font-size:clamp(9px,.78vw,12px);margin-top:.7vh}
@media (max-aspect-ratio: 3/2){.morph-home .morph-status{gap:4px;right:1vw}.morph-home .morph-filters{gap:5px}.morph-home .morph-header{justify-content:flex-start;padding-left:20vw}}
`;
