export const WHAT_TO_PLAY_CSS=`
/* Nine existing rail targets with stable original indices; reserve height even
   on the larger feature-layout rail. No modification of native Steam CSS. */
.morph-home .morph-rail{gap:2.45vh}
.morph-home:not(.morph-integrations-open):is([data-home-layout="coverflow"],[data-home-layout="immersive"],[data-home-layout="ribbon"]) .morph-rail{gap:2.7vh}
.morph-home .morph-what-to-play{inset:0 0 0 5.1vw;padding:2.7vh 3vw 8vh 2.3vw;display:flex;flex-direction:column;gap:2.1vh;overflow:auto;scrollbar-width:none;min-height:0;background:var(--morph-background,#0b0c0f);font-family:"Motiva Sans",Arial,sans-serif}
.morph-home .morph-wtp-header{display:flex;align-items:flex-start;justify-content:space-between;gap:1vw;flex:none}
.morph-home .morph-wtp-header h1{font-size:clamp(23px,3vw,48px);font-weight:700;letter-spacing:-.03em;margin:0;line-height:1.13}
.morph-home .morph-wtp-header p{margin:.65vh 0 0;font-size:clamp(11px,1.35vw,22px);color:var(--morph-text-secondary,#adb0ba)}
.morph-home .morph-wtp-filters{display:flex;align-items:center;gap:.7vw;flex:none}
.morph-home :is(.morph-wtp-filter,.morph-wtp-refresh,.morph-wtp-dismiss,.morph-wtp-play){height:5.1vh;min-height:29px;font-size:clamp(11px,1.2vw,20px);padding:0 1.15vw;border:1px solid #ffffff30;border-radius:7px;gap:.55vw;white-space:nowrap;font-weight:600;background:var(--morph-surface,#17191e);color:var(--morph-text-primary,#fff)}
.morph-home .morph-wtp-filter.chosen,.morph-home .morph-wtp-play{background:var(--morph-accent);color:#fff;border-color:transparent}
.morph-home .morph-wtp-mode{margin-left:auto}.morph-home .morph-wtp-source{margin-left:0;max-width:16vw}
.morph-home .morph-wtp-refresh{margin-left:0;background:transparent}
.morph-home .morph-wtp-catalog{display:inline-block;margin-left:.75em;color:var(--morph-text-secondary,#adb0ba);font-size:.87em}
.morph-home .morph-wtp-pick-copy>small.morph-wtp-explanation{color:var(--morph-text-secondary,#b4b8c2);font-size:clamp(9px,.98vw,16px)}
.morph-home .morph-wtp-detail p.morph-wtp-explanation{color:var(--morph-text-secondary,#d3d5de);white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
@media(max-width:900px){.morph-home :is(.morph-wtp-filter,.morph-wtp-refresh){padding-inline:.55vw;gap:.2vw;font-size:clamp(10px,1.14vw,17px)}.morph-home .morph-wtp-catalog{display:block;margin-left:0;margin-top:.3em}}

.morph-home .morph-wtp-feature{height:34.5vh;flex:none;display:grid;grid-template-columns:55% minmax(0,1fr);border-radius:11px;overflow:hidden;border:1px solid #ffffff19;background:var(--morph-surface,#17191e)}
.morph-home .morph-wtp-hero{position:relative;overflow:hidden;display:grid;place-items:center;min-width:0;background:#11141a}
.morph-home .morph-wtp-hero img,.morph-home .morph-wtp-thumb img{width:100%;height:100%;object-fit:cover;position:absolute;inset:0}
.morph-home .morph-wtp-hero:after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,transparent 58%,var(--morph-surface,#17191e));pointer-events:none}
.morph-home .morph-wtp-hero>svg{font-size:4vw;color:#ffffff30}
.morph-home .morph-wtp-badge{position:absolute;z-index:1;left:1.3vw;top:2vh;background:var(--morph-accent);color:#fff;border-radius:5px;font-weight:700;letter-spacing:.04em;font-size:clamp(10px,1vw,17px);padding:.8vh .9vw}
.morph-home .morph-wtp-detail{padding:1.6vh 1.7vw 1.6vh 1.05vw;display:flex;flex-direction:column;justify-content:center;gap:1.65vh;min-width:0;min-height:0;overflow:hidden}
.morph-home .morph-wtp-reason{font-size:clamp(11px,1.2vw,21px);font-weight:600;color:var(--morph-accent);overflow:hidden;white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.morph-home .morph-wtp-detail h2{color:inherit;text-transform:none;font-weight:700;letter-spacing:-.025em;font-size:clamp(17px,2.4vw,39px);line-height:1.12;margin:0;white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.morph-home .morph-wtp-detail p{font-size:clamp(10px,1.15vw,19px);color:var(--morph-text-secondary,#b4b8c2);margin:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.morph-home .morph-wtp-facts{display:flex;align-items:center;gap:1vw;min-width:0;font-size:clamp(10px,1.1vw,20px);white-space:nowrap;color:var(--morph-text-secondary,#d3d5de)}
.morph-home .morph-wtp-facts span{display:flex;align-items:center;gap:.45em}
.morph-home .morph-wtp-facts strong{font-size:.92em;overflow:hidden;text-overflow:ellipsis}
.morph-home .morph-wtp-facts .installed{color:#83d7a1}
.morph-home .morph-wtp-actions{display:flex;gap:.8vw;align-items:center}
.morph-home .morph-wtp-play{min-width:10vw;background:var(--morph-accent)}
.morph-home .morph-wtp-play:is(.morph-focused,.gpfocus,:focus-visible){outline:var(--morph-play-outline-width,1px) solid var(--morph-play-outline,#fff);outline-offset:2px}
.morph-home .morph-wtp-subhead{display:flex;justify-content:space-between;align-items:center;gap:1vw;flex:none}
.morph-home .morph-wtp-subhead h2{font-size:clamp(15px,1.75vw,29px);font-weight:700;color:inherit;text-transform:none;letter-spacing:-.02em;margin:0}
.morph-home .morph-wtp-subhead small{font-size:clamp(9px,1.05vw,16px);color:var(--morph-text-secondary,#a8adb5);text-align:right}
.morph-home .morph-wtp-picks{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1.15vw;min-height:0;flex:1}
.morph-home .morph-wtp-pick{background:var(--morph-surface,#15171c);border:1px solid #ffffff16;border-radius:9px;overflow:hidden;display:flex;align-items:stretch;flex-direction:column;justify-content:flex-start;min-width:0;min-height:0;text-align:left;color:var(--morph-text-primary,#fff);padding:0}
.morph-home .morph-wtp-pick:is(.morph-focused,.gpfocus,:focus-visible){outline:var(--morph-card-outline-width,1px) solid var(--morph-card-outline,#fff);outline-offset:2px}
.morph-home .morph-wtp-thumb{position:relative;min-height:0;flex:1;width:100%;display:grid;place-items:center;background:#11141a;overflow:hidden}
.morph-home .morph-wtp-thumb>svg{font-size:3vw;color:#ffffff30}
.morph-home .morph-wtp-pick-copy{padding:1.15vh .85vw;display:flex;flex-direction:column;gap:.7vh;width:100%;min-width:0;flex:none}
.morph-home .morph-wtp-pick-copy>strong,.morph-home .morph-wtp-pick-copy>small{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.morph-home .morph-wtp-pick-copy>strong{font-size:clamp(12px,1.55vw,25px);font-weight:700}
.morph-home .morph-wtp-pick-copy>small{white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;font-size:clamp(10px,1.12vw,18px);color:var(--morph-accent)}
.morph-home .morph-wtp-pick-copy>div{display:flex;justify-content:space-between;align-items:center;font-size:clamp(10px,1.05vw,18px);color:var(--morph-text-secondary,#b9bdc6)}
.morph-home .morph-wtp-pick-copy>div span{display:flex;align-items:center;gap:.45em}
.morph-home .morph-wtp-pick-copy>div>svg{font-size:1.35em;padding:.1em;background:#ffffff16;border-radius:4px}
.morph-home .morph-wtp-empty{height:34.5vh;flex:none;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1.6vh;background:var(--morph-surface,#15171c);border-radius:11px;text-align:center;padding:1vw}
.morph-home .morph-wtp-empty>svg{font-size:3vw;color:var(--morph-accent)}
.morph-home .morph-wtp-empty h2{font-size:clamp(14px,1.85vw,30px);color:inherit;text-transform:none;display:block;margin:0}
.morph-home .morph-wtp-empty p{color:var(--morph-text-secondary,#a8adb5);font-size:clamp(11px,1.2vw,20px);margin:0}
`;
