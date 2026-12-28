// One coordinate system for the handheld, the live preview and the layout picker.
const home='.morph-home:is([data-home-layout="coverflow"],[data-home-layout="immersive"],[data-home-layout="ribbon"]):not(.morph-integrations-open)';
export const FEATURE_CSS=`
${home},.morph-home .morph-appearance-preview:is([data-preview-layout="coverflow"],[data-preview-layout="immersive"],[data-preview-layout="ribbon"]){--morph-accent:#ff801c;--morph-card-outline:var(--morph-accent);--morph-line:clamp(2px,.3vw,5px);background:var(--morph-background,#0b1017)}
${home} .morph-rail{width:calc(7.3vw + var(--shift));padding:9.55vh .8vw 8.4vh;gap:3.9vh;background:var(--morph-rail-background,#080c12)}
${home} .morph-rail svg{width:5.7vw;font-size:2.55vw}
${home} .morph-rail .morph-indicator{left:.8vw;height:4.7vh;border-radius:4px}
${home} .morph-header{height:7.8vh;font-weight:700}
${home} .morph-tab-viewport .morph-filters{font-size:1.49cqw;gap:2.06cqw}
${home} .morph-tab-shell{gap:1.4cqw}
${home} .morph-tab-shell>.morph-bumper{font-size:1.22cqw;padding:.13em .48em;border-radius:.32em}
${home} .morph-header .morph-status{right:1.1cqw;gap:.96cqw;transform:translateY(-50%);border-left:2px solid #ffffff36;padding-left:1.7cqw}
${home} .morph-status .morph-control{font-size:1.86cqw}
${home} .morph-status img{width:2.7cqw;height:2.7cqw}
${home} .morph-status small,${home} .morph-status time{font-size:1.45cqw}
${home} .morph-hints{right:2.6vw;gap:3.2vw;font-size:1.3vw;font-weight:600;height:6.5vh}
${home} .morph-hero,${home} .morph-scrim,.morph-home .morph-feature-art,.morph-home .morph-feature-shade{
 position:absolute;inset:0 0 auto 7.3%;width:92.7%;height:80.1%;object-fit:cover;transform:none;mask-image:none;-webkit-mask-image:none;pointer-events:none}
${home} .morph-scrim,.morph-home .morph-feature-shade{background:linear-gradient(180deg,#07101af5,transparent 23%),linear-gradient(90deg,#05090feb,rgba(5,9,15,.53) 29%,transparent 59%)}
${home}[data-home-layout="coverflow"] :is(.morph-hero,.morph-scrim),.morph-home [data-preview-layout="coverflow"] :is(.morph-feature-art,.morph-feature-shade){height:58.85%}
${home}[data-home-layout="coverflow"] .morph-hero,.morph-home [data-preview-layout="coverflow"] .morph-feature-art{filter:blur(.36vw)}
${home}[data-home-layout="coverflow"] .morph-scrim,.morph-home [data-preview-layout="coverflow"] .morph-feature-shade{background:linear-gradient(#060b14cb,#070b153d 40%,#070b1570)}
.morph-home .morph-feature-preview{position:relative;flex:1;min-height:0;container-type:size;overflow:hidden}
.morph-home .morph-feature-preview .morph-appearance-mini-rail{position:absolute;inset:0 auto 0 0;width:7.3%;background:var(--morph-rail-background,#080c12);align-items:center;padding-top:5cqh;gap:4cqh}
.morph-home .morph-feature-preview .morph-appearance-mini-rail>span{width:7cqw;height:6cqh;margin:0}
.morph-home .morph-feature-preview .morph-appearance-mini-rail svg{width:3cqw;height:3cqw}
.morph-home .morph-feature{position:absolute;inset:0 0 0 7.3%;container-type:size;overflow:clip;touch-action:none;line-height:1.15;color:var(--morph-text-primary,#fff);font-weight:400}
.morph-home .morph-feature-selector{position:absolute;inset:0 0 auto;height:58.85%;display:grid;place-items:center}
.morph-home .morph-feature-empty{position:absolute;top:39cqh}
.morph-home .morph-feature-library-link{position:absolute;top:11.4cqh;left:53.7%;transform:translateY(-50%)}
.morph-home .morph-feature .morph-feature-end{display:flex;align-items:center;justify-content:center;gap:.55em;font-weight:650}
.morph-home .morph-feature-cover .morph-feature-end{flex-direction:column;font-size:1.75cqw}
.morph-home .morph-feature-cover .morph-feature-end svg{font-size:1.85em}
.morph-home :is(.morph-feature-empty,.morph-feature-library-link) .morph-feature-end{font-size:1.5cqw;line-height:1.2;padding:.4em .72em;background:var(--morph-surface,#0b1118d9);border-radius:.5em;white-space:nowrap}
.morph-home :is(.morph-feature-empty,.morph-feature-library-link) .morph-feature-end:is(.morph-focused,.gpfocus,:focus-visible){outline:var(--morph-button-outline-width,2px) solid var(--morph-button-outline,var(--morph-accent))}
.morph-home .morph-feature [data-feature-step]{position:absolute;display:grid;place-items:center;cursor:pointer;z-index:2;transform:translate(-50%,-50%);top:34.65cqh;left:34.55%;height:10cqh;width:2.55cqw;font-size:3.1cqw}
.morph-home .morph-feature [data-feature-step="1"]{left:63.35%}
.morph-home .morph-feature-cover{position:absolute;overflow:hidden;transform:translate(-50%,-50%);border-radius:var(--morph-card-radius,1cqw);background:var(--morph-surface,#181d24);box-shadow:0 .7cqh 1.65cqw #0009;top:calc(33.2cqh + 1.8cqh * var(--morph-card-gap-y,1));--w:13.6cqw;--h:25.7cqh;left:49%;
 --scale:min(1.055,var(--morph-card-scale,1));--gap:calc((var(--morph-card-gap-x,1) - 1) * 1.25cqw);
 width:calc(min(var(--w),var(--h) * var(--morph-card-aspect,10)) * var(--scale));
 height:calc(min(var(--h),var(--w) / var(--morph-card-aspect,.01)) * var(--scale))}
.morph-home .morph-feature-cover[data-slot="0"]{left:49%;top:33.2cqh;--w:26cqw;--h:47.2cqh;--scale:min(1.025,var(--morph-card-scale,1))}
.morph-home .morph-feature-cover:is([data-slot="-1"],[data-slot="1"]){--w:15.5cqw;--h:30.6cqh;top:calc(33.2cqh + 1.7cqh * var(--morph-card-gap-y,1))}
.morph-home .morph-feature-cover[data-slot="-1"]{left:calc(25.8% - var(--gap))}
.morph-home .morph-feature-cover[data-slot="1"]{left:calc(72.4% + var(--gap))}
.morph-home .morph-feature-cover[data-slot="-2"]{left:calc(9.9% - 2 * var(--gap))}
.morph-home .morph-feature-cover[data-slot="2"]{left:calc(89.35% + 2 * var(--gap))}
.morph-home .morph-feature [data-offstage]{opacity:0;pointer-events:none}
.morph-home .morph-feature-cover[data-offstage]{left:110%}
.morph-home .morph-feature-cover[data-offstage][data-slot^="-"]{left:-10%}
.morph-home .morph-feature .morph-carousel-card-hit{display:flex;align-items:center;justify-content:center;width:100%;height:100%;outline:none;border-radius:inherit;overflow:hidden;font-size:2cqw;text-align:center}
.morph-home .morph-feature-cover img,.morph-home .morph-feature-shot img{display:block;width:100%;height:100%;object-fit:cover}
.morph-home .morph-feature-cover:not([data-slot="0"]) img{opacity:.9}
.morph-home .morph-feature-cover[data-slot="0"] img{object-position:center 40%}
@media(prefers-reduced-motion:no-preference){
 .morph-home .morph-coverflow .morph-feature-selector{transition:transform 180ms ease}
 .morph-home .morph-feature-cover:not([data-offstage]){transition:left 180ms ease,top 180ms ease,width 180ms ease,height 180ms ease,opacity 145ms ease}
}
.morph-home .morph-immersive .morph-feature-selector{height:14cqh}
.morph-home .morph-immersive [data-feature-step]{top:11.4cqh;left:43.6%;font-size:2.1cqw;height:4.7cqh;width:2.8cqw}
.morph-home .morph-immersive [data-feature-step="1"]{left:54.6%}
.morph-home .morph-feature-page{position:absolute;top:11.4cqh;transform:translate(-87.5%,-50%)}
.morph-home .morph-feature-page .morph-feature-dot{display:grid;place-items:center;width:2.4cqw;height:4.5cqh;border-radius:50%;outline:none}
.morph-home .morph-feature-dot i{display:block;width:.85cqw;height:.85cqw;border-radius:50%;background:#b4bdc4}
.morph-home .current .morph-feature-dot i{background:var(--morph-accent)}
.morph-home .morph-feature-dot:is(.morph-focused,.gpfocus,:focus-visible) i{outline:.14cqw solid currentColor;outline-offset:.25cqw}
.morph-home .morph-feature-band{position:absolute;inset:58.85% 0 0;background:var(--morph-stats-background,var(--morph-surface,#0b1118));box-shadow:inset 0 0 0 var(--morph-detail-outline-width,1px) var(--morph-detail-outline,#ffffff0a)}
.morph-home .morph-immersive .morph-feature-band{top:80.1%;background:var(--morph-stats-background,var(--morph-surface,#070b10))}
.morph-home .morph-feature-copy{position:absolute;inset:60.5% auto auto 3.55%;width:44.5%;height:27.8%;display:flex;flex-direction:column;align-items:flex-start}
.morph-home .morph-feature-copy h1{width:100%;margin:0;padding:0;line-height:1.14;font-size:min(3.7cqw,5.55cqh);font-weight:800;letter-spacing:-.036em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:inherit}
.morph-home .morph-feature-copy h1[data-long]{font-size:min(2.95cqw,4.55cqh)}
.morph-home .morph-feature-copy p{display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden;margin:.85cqh 0 0;font-size:min(1.6cqw,2.4cqh);line-height:1.2;color:var(--morph-text-secondary,inherit);overflow-wrap:anywhere}
.morph-home .morph-feature-actions{display:flex;gap:1.47cqw;align-items:center;position:absolute;left:0;bottom:0;height:7.05cqh}
.morph-home .morph-feature-actions>*{display:flex;align-items:center;justify-content:center;height:100%;width:5.5cqw;border-radius:.94cqw;background:#080e1673;border:.12cqw solid #ffffff40;font-size:2.95cqw;color:inherit}
.morph-home .morph-feature-actions .morph-primary{width:16.65cqw;font-size:min(2.4cqw,3.8cqh);font-weight:700;border:0;background:var(--morph-accent);gap:.6cqw;white-space:nowrap}
.morph-home .morph-feature-actions .morph-primary:is(.morph-focused,.gpfocus,.morph-feature-focused,:focus-visible){outline:var(--morph-play-outline-width,1px) solid var(--morph-play-outline,#fff);outline-offset:0}
.morph-home .morph-feature-actions .morph-primary.morph-downloading{font-size:min(1.4cqw,2.3cqh)}
.morph-home .morph-immersive .morph-feature-copy{inset:30.5% auto auto 1.95%;width:40%;height:34.3%;text-shadow:0 .12em .65em #0007}
.morph-home .morph-immersive h1{font-size:min(6.6cqw,9.95cqh);width:135%}
.morph-home .morph-immersive h1[data-long]{font-size:min(4.1cqw,6.3cqh);width:136%}
.morph-home .morph-immersive .morph-feature-copy p{font-size:min(1.75cqw,2.6cqh);margin-top:1.2cqh}
.morph-home .morph-immersive .morph-feature-actions{gap:1.25cqw;height:7.2cqh;text-shadow:none}
.morph-home .morph-immersive .morph-feature-actions>*{width:5.85cqw;border-color:#ffffff78}
.morph-home .morph-immersive .morph-feature-actions .morph-primary:not(.morph-downloading){width:17.65cqw;font-size:min(2.64cqw,4cqh)}
.morph-home .morph-feature .morph-feature-times{position:absolute;display:grid;align-items:center;justify-content:stretch;white-space:nowrap;border-radius:.5cqw}
.morph-home .morph-coverflow .morph-feature-times{inset:60% 1.2% auto 51%;height:29%;grid-template-columns:1fr 1fr;grid-template-rows:5.7cqh 1fr 1fr;padding-left:4cqw}
.morph-home .morph-coverflow .morph-feature-times:before{content:"";position:absolute;inset:5% auto 2% 0;border-left:.12cqw solid #ffffff42}
.morph-home .morph-feature-caption{display:flex;align-items:center;gap:1.2cqw;font-size:min(1.82cqw,2.84cqh);font-weight:700}
.morph-home .morph-feature-caption svg{font-size:1.32em}
.morph-home .morph-coverflow .morph-feature-caption{grid-column:span 2}
.morph-home .morph-feature-value{display:flex;flex-direction:column;align-items:flex-start;gap:.2cqh;padding-left:2.4cqw}
.morph-home .morph-feature-value strong{font-size:min(2.84cqw,4.3cqh);font-weight:800;letter-spacing:-.03em}
.morph-home .morph-feature-value small{font-size:min(1.31cqw,2.05cqh);font-weight:700;text-transform:uppercase;color:var(--morph-text-secondary,#adb3bf)}
.morph-home .morph-immersive .morph-feature-times{inset:80.1% 1.5% auto 2.4%;height:11%;grid-template-columns:27% 17.3% 18.4% 18.7% 18.6%}
.morph-home .morph-immersive .morph-feature-value{align-items:center;justify-content:center;gap:.5cqh;height:5.2cqh;padding:0;border-left:.13cqw solid #ffffff75}
.morph-home .morph-immersive .morph-feature-value strong{font-size:min(2.55cqw,3.9cqh)}
.morph-home .morph-immersive .morph-feature-value small{font-size:min(1.19cqw,1.85cqh)}
.morph-home .morph-feature-shots{position:absolute;inset:auto 2.2% 23.1% auto;display:flex;gap:1cqw}
.morph-home .morph-feature-shots .morph-feature-shot{overflow:hidden;display:flex;align-items:center;justify-content:center;width:19.3cqw;height:15.6cqh;border-radius:.65cqw;position:relative;background:#0a0c11;font-size:1.2cqw}
.morph-home .morph-feature-shot:after{position:absolute;content:"";inset:0;border-radius:inherit;box-shadow:inset 0 0 0 var(--morph-screenshot-outline-width,1px) var(--morph-screenshot-outline,#ffffff85);pointer-events:none}
.morph-home .morph-shot-position{position:absolute;right:0;top:calc(100% + .35cqh);font-size:min(1.05cqw,1.75cqh);font-variant-numeric:tabular-nums;line-height:1.2;text-shadow:0 1px 3px #000;pointer-events:none}
.morph-home .morph-shot-viewer{position:absolute;inset:0;z-index:10;display:flex;align-items:center;justify-content:center;background:#050609;touch-action:none;cursor:pointer}
.morph-home .morph-shot-viewer img{width:100%;height:100%;object-fit:contain}
.morph-home .morph-shot-viewer .morph-shot-position{inset:auto 2vw 2vh auto;font-size:1.35vw;background:#000b;padding:.25em .6em;border-radius:.32em}
.morph-home .morph-feature .morph-transfer{position:absolute;right:4%;top:20%;width:25%;background:#070c12ed;overflow:hidden;border-radius:1cqw;padding:1.5cqh;z-index:3}
.morph-home .morph-coverflow .morph-transfer{right:39%;top:26%;width:24%}
.morph-home .morph-feature .morph-fill{height:.5cqh;background:var(--morph-accent)}
.morph-home .morph-feature .morph-stats,.morph-home .morph-feature .morph-transfer-controls{display:flex;align-items:center;justify-content:center;gap:1cqw;font-size:1.25cqw;margin-top:1cqh}
.morph-home .morph-feature .morph-stats{flex-direction:column;gap:.4cqh}
.morph-home .morph-feature .morph-transfer-button{width:4cqw;height:5.5cqh;font-size:2.4cqw;border:1px solid #ffffff70}
`;
