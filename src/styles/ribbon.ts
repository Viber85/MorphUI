export const RIBBON_CSS=`
.morph-home .morph-ribbon{
 --ribbon-step:11cqw;
 --ribbon-gap:calc(.94cqw * var(--morph-card-gap-x,1));
 --ribbon-wide:calc(99.1cqw - var(--remaining) * var(--ribbon-step));
}
.morph-home .morph-ribbon-row{isolation:isolate;position:absolute;inset:9.6% .45% auto;height:58.7%}
.morph-home .morph-ribbon-card{
 position:absolute;top:0;left:calc(var(--ribbon-wide) + var(--ribbon-gap) + (var(--slot) - 1) * var(--ribbon-step));
 width:calc(var(--ribbon-step) - var(--ribbon-gap));height:100%;overflow:hidden;
 background:var(--morph-surface,#171d26);border-radius:var(--morph-card-radius,.22cqw)}
.morph-home .morph-ribbon-card:last-child,.morph-home .morph-ribbon-card:has(+[data-offstage]){
 border-end-end-radius:var(--morph-card-radius,.86cqw);border-start-end-radius:var(--morph-card-radius,.86cqw)}
.morph-home .morph-ribbon-card[data-slot="0"]{left:0;width:var(--ribbon-wide);border-radius:var(--morph-card-radius,1.05cqw)}
.morph-home .morph-ribbon-card[data-offstage]{left:0}
.morph-home .morph-ribbon .morph-carousel-card-hit,.morph-home .morph-ribbon-wide,.morph-home .morph-strip-art{
 display:flex;align-items:center;justify-content:center;position:relative;width:100%;height:100%;overflow:hidden;
 border-radius:inherit;outline:none}
.morph-home .morph-strip-art img,.morph-home .morph-ribbon-wide img{position:absolute;inset:0;width:100%;height:100%;display:block;object-fit:cover}
.morph-home .morph-strip-art>span{font-size:1.35cqw;line-height:1.2;font-weight:600;overflow-wrap:anywhere;text-align:center;padding:.5cqw}
/* Fit the original width, then fade only the lower edge into a dark, extended backdrop.
   At the end of the carousel the wider card can crop vertically instead of adding side bars. */
.morph-home .morph-ribbon-wide .morph-ribbon-fill{object-fit:fill;filter:blur(1.45cqw);transform:scale(1.04)}
.morph-home .morph-ribbon-wide .morph-ribbon-capsule{height:auto;max-height:100%;bottom:auto;object-position:center 42%;mask-image:linear-gradient(#000 74%,#000b 86%,transparent);-webkit-mask-image:linear-gradient(#000 74%,#000b 86%,transparent)}
.morph-home .morph-ribbon-wide:after{content:"";position:absolute;inset:49% 0 0;background:linear-gradient(transparent,#03060b8a 52%,#03060bc9)}
.morph-home .morph-ribbon-end{flex-direction:column;gap:1cqh;font-size:1.7cqw;font-weight:650}
.morph-home .morph-ribbon-end svg{font-size:2em}
.morph-home .morph-ribbon .morph-feature-copy{inset:9.6% auto auto 2.2%;height:58.7%;width:calc(var(--ribbon-wide) - 4cqw);pointer-events:none}
.morph-home .morph-ribbon .morph-feature-actions{pointer-events:auto;bottom:2.55cqh;gap:.92cqw;height:7.05cqh}
.morph-home .morph-ribbon .morph-feature-actions .morph-primary{width:15.7cqw}
.morph-home .morph-ribbon .morph-feature-actions .morph-feature-option{width:5.1cqw;background:#080b1059;border-color:#ffffff69}
.morph-home .morph-ribbon .morph-feature-band{
 inset:69.6% .45% 7.5%;display:grid;grid-template-columns:39fr 24fr 31fr;gap:2.55cqw;
 padding:1.55cqh 1.65cqw;box-sizing:border-box;align-items:stretch;
 background:var(--morph-stats-background,var(--morph-detail-surface,transparent));
 box-shadow:inset 0 0 0 var(--morph-detail-outline-width,1px) var(--morph-detail-outline,transparent)}
.morph-home .morph-ribbon .morph-feature-band>*{min-width:0;min-height:0}
.morph-home .morph-ribbon .morph-feature-caption,.morph-home .morph-ribbon-summary h1{
 margin:0;padding:0;line-height:3.4cqh;height:3.4cqh;gap:.58cqw;font-size:min(1.73cqw,2.65cqh);font-weight:700;color:inherit}
.morph-home .morph-ribbon-summary h1{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;letter-spacing:-.02em}
.morph-home .morph-ribbon-summary p{margin:1cqh 0 0;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:5;overflow:hidden;
 color:var(--morph-text-secondary,inherit);overflow-wrap:anywhere;line-height:1.3;font-size:min(1.42cqw,2.19cqh)}
.morph-home .morph-ribbon .morph-feature-times{position:relative;padding:0;grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:3.4cqh 1fr 1fr;column-gap:1.35cqw}
.morph-home .morph-ribbon .morph-feature-caption{grid-column:span 2}
.morph-home .morph-ribbon .morph-feature-value{padding:0;gap:.28cqh}
.morph-home .morph-ribbon .morph-feature-value strong,.morph-home .morph-ribbon-count strong{font-size:min(2.07cqw,3.18cqh);font-weight:700;letter-spacing:-.025em}
.morph-home .morph-ribbon .morph-feature-value small{font-size:min(1.09cqw,1.66cqh);font-weight:600}
.morph-home .morph-ribbon-count{display:flex;justify-content:space-between;align-items:baseline;margin:.65cqh 0 .58cqh;line-height:1.1}
.morph-home .morph-ribbon-count small,.morph-home .morph-ribbon-unavailable{font-size:min(1.35cqw,2.1cqh);color:var(--morph-text-secondary,inherit)}
.morph-home .morph-ribbon-unavailable{display:block;margin-top:2.1cqh}
.morph-home .morph-ribbon-achievements progress{display:block;appearance:none;width:100%;height:.62cqh;margin:0 0 .67cqh;overflow:hidden;border:0;border-radius:.41cqh}
.morph-home .morph-ribbon-achievements progress::-webkit-progress-bar{background:#ffffff30}
.morph-home .morph-ribbon-achievements progress::-webkit-progress-value{background:var(--morph-accent)}
.morph-home .morph-ribbon-achievements:has(.morph-latest) .morph-ribbon-count strong{font-size:min(1.7cqw,2.52cqh)}
.morph-home .morph-ribbon-achievements:not(:has(.morph-latest)) .morph-ribbon-count{margin:2.1cqh 0 1.4cqh}
.morph-home .morph-ribbon-achievements .morph-latest{
 display:flex;align-items:center;gap:.48cqw;height:3.35cqh;min-width:0;font-size:min(1.18cqw,1.88cqh);line-height:1.12}
.morph-home .morph-ribbon-achievements .morph-latest img{flex:none;width:2.72cqh;height:2.72cqh;border-radius:.22cqw}
.morph-home .morph-ribbon-achievements:has(img) .morph-latest:not(:has(img)){padding-left:calc(2.72cqh + .48cqw)}
.morph-home .morph-ribbon-achievements .morph-latest strong{min-width:0;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.morph-home .morph-ribbon-achievements .morph-latest time{margin-left:auto;white-space:nowrap;flex:none;color:var(--morph-text-secondary,#adb3bf);font-size:.92em}
.morph-home .morph-ribbon .morph-transfer{inset:17% auto auto 3%;width:27%}
@media(prefers-reduced-motion:no-preference){
 .morph-home .morph-ribbon-card:not([data-offstage]){transition:left 175ms ease,width 175ms ease}
}
`;
