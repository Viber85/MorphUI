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
.morph-home .morph-ribbon-wide .morph-ribbon-fill{filter:blur(.9cqw) brightness(.42);transform:scale(1.09)}
.morph-home .morph-ribbon-wide .morph-ribbon-capsule{height:80%;object-fit:contain;object-position:center}
.morph-home .morph-ribbon-wide:after{content:"";position:absolute;inset:50% 0 0;background:linear-gradient(transparent,#03060bc9)}
.morph-home .morph-ribbon-wide:has(.morph-ribbon-capsule):after{top:77%;background:linear-gradient(transparent,#06090ecc 33%)}
.morph-home .morph-ribbon-end{flex-direction:column;gap:1cqh;font-size:1.7cqw;font-weight:650}
.morph-home .morph-ribbon-end svg{font-size:2em}
.morph-home .morph-ribbon .morph-feature-copy{inset:9.6% auto auto 2.2%;height:58.7%;width:calc(var(--ribbon-wide) - 4cqw);pointer-events:none}
.morph-home .morph-ribbon .morph-feature-copy h1{position:absolute;bottom:12.4cqh;font-size:min(5.65cqw,8.65cqh);text-shadow:0 .2cqh 1cqw #0009}
.morph-home .morph-ribbon .morph-feature-copy h1[data-long]{font-size:min(3.2cqw,5.2cqh)}
.morph-home .morph-ribbon .morph-feature-actions{pointer-events:auto;bottom:2.55cqh;gap:.92cqw;height:7.05cqh}
.morph-home .morph-ribbon .morph-feature-actions .morph-primary{width:15.7cqw}
.morph-home .morph-ribbon .morph-feature-actions .morph-feature-option{width:5.1cqw;background:#080b1059;border-color:#ffffff69}
.morph-home .morph-ribbon .morph-feature-copy p{position:absolute;top:63cqh;width:45cqw;line-height:1.26;font-size:min(1.85cqw,2.85cqh);margin:0}
.morph-home .morph-ribbon:has(.morph-ribbon-capsule) .morph-feature-copy h1{width:45cqw;top:61.5cqh;bottom:auto;font-size:min(2.36cqw,3.55cqh);letter-spacing:-.02em;text-shadow:none}
.morph-home .morph-ribbon:has(.morph-ribbon-capsule) .morph-feature-copy p{top:66.4cqh;font-size:min(1.64cqw,2.5cqh)}
.morph-home .morph-ribbon .morph-feature-band{inset:69.6% .45% 7.5%;background:var(--morph-stats-background,var(--morph-detail-surface,transparent));box-shadow:inset 0 0 0 var(--morph-detail-outline-width,1px) var(--morph-detail-outline,transparent)}
.morph-home .morph-ribbon .morph-feature-times{inset:70.3% 1.5% auto 50%;height:21%;padding-left:3.65cqw;grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:4.15cqh 1fr 1fr}
.morph-home .morph-ribbon .morph-feature-times:before{content:"";position:absolute;inset:2% auto 1% 0;border-left:.12cqw solid #ffffff62}
.morph-home .morph-ribbon .morph-feature-caption{grid-column:span 2;gap:.8cqw;font-size:min(2cqw,3.2cqh)}
.morph-home .morph-ribbon .morph-feature-value{padding-left:1cqw}
.morph-home .morph-ribbon .morph-feature-value:nth-child(odd){position:relative;padding-left:4cqw}
.morph-home .morph-ribbon .morph-feature-value:nth-child(odd):before{content:"";position:absolute;inset:10% auto 10% 0;border-left:.12cqw solid #ffffff59}
.morph-home .morph-ribbon .morph-feature-value strong{font-size:min(2.6cqw,4cqh)}
.morph-home .morph-ribbon .morph-feature-value small{font-size:min(1.28cqw,2.05cqh)}
.morph-home .morph-ribbon .morph-transfer{inset:17% auto auto 3%;width:27%}
@media(prefers-reduced-motion:no-preference){
 .morph-home .morph-ribbon-card:not([data-offstage]){transition:left 175ms ease,width 175ms ease}
}
`;
