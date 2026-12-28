// A sheared frame has the native outline and hit target; its contents are
// counter-sheared so the art, labels and buttons are not distorted. 0° keeps
// the existing layout/stacking and focus geometry exactly as before.
const scope='.morph-home[data-card-skew]:not(.morph-integrations-open)';
const preview='.morph-home .morph-appearance-preview[data-card-skew]';
const enabled=`:is(${scope},${preview})`;
export const CARD_SKEW=`
${enabled} :is(.morph-carousel-card,.morph-tile-art){transform:skewX(var(--morph-card-skew))}
${enabled} .morph-feature-cover{transform:translate(-50%,-50%) skewX(var(--morph-card-skew))}
${enabled} :is(.morph-cover,.morph-feature-cover) .morph-carousel-card-hit>img,
${enabled} .morph-appearance-preview-cover>img,
${enabled} .morph-tile-art>img,
${enabled} .morph-data-art>img{transform:skewX(var(--morph-card-unskew)) scale(var(--morph-skew-zoom));transform-origin:center}
${enabled} :is(.morph-cover-name,.morph-feature-end,.morph-ribbon-end,.morph-appearance-preview-cover>span,.morph-data-name,.morph-data-active,.morph-tile-info,.morph-tile-art>.morph-check,.morph-tile-art>.morph-store-mark,.morph-cover>.morph-transfer,.morph-tile-art>.morph-transfer){transform:skewX(var(--morph-card-unskew))}
${enabled} .morph-data-name{padding-inline:calc(var(--data-pad) + 2.5cqw * var(--morph-skew-factor))}
${enabled} .morph-data-active{padding-inline:calc(var(--data-pad) + 4cqw * var(--morph-skew-factor))}
${enabled} .morph-strip-art img{transform:skewX(var(--morph-card-unskew)) scale(calc(1 + 3.2 * var(--morph-skew-factor)))}
${enabled} .morph-strip-art>span{transform:skewX(var(--morph-card-unskew))}
${enabled} .morph-ribbon-wide{transform:skewX(var(--morph-card-unskew));overflow:visible}
${enabled} .morph-ribbon-fill{transform:scale(calc(1.04 + var(--morph-skew-factor)))}
/* Equal-height skewed Ribbon cards remain parallel. Allocate the lateral
   projection of half their height at each end, without scaling the content. */
${enabled} .morph-ribbon{--skew-edge:calc(29.35cqh * var(--morph-skew-factor));--ribbon-wide:calc(99.1cqw - 2 * var(--skew-edge) - var(--remaining) * var(--ribbon-step))}
${enabled} .morph-ribbon-row{left:calc(.45% + var(--skew-edge));right:calc(.45% + var(--skew-edge))}
${enabled} .morph-ribbon .morph-feature-copy{left:calc(2.2% + var(--skew-edge))}
${scope} .morph-carousel-wrap .morph-carousel{padding-inline:calc(var(--cover-inset,6px) + 18vh * var(--morph-skew-factor));scroll-padding-inline:calc(var(--cover-inset,6px) + 18vh * var(--morph-skew-factor))}
${scope} .morph-data{--data-inset:calc(6px + 22vh * var(--morph-skew-factor))}
${preview} .morph-data-preview{--data-inset:calc(3px + 17cqw * var(--morph-skew-factor))}
${preview} .morph-appearance-preview-grid{padding-inline:calc(3px + 12cqw * var(--morph-skew-factor))}
${scope}.morph-library .morph-main{--grid-card-width:calc((88cqw - 6 * var(--grid-gap) - 32vh * var(--morph-skew-factor)) / 7)}
${preview}[data-preview-view="library"] .morph-appearance-preview-content{--grid-card-width:calc((88cqw - 6 * var(--grid-gap) - 24cqw * var(--morph-skew-factor)) / 7)}
${scope}.morph-library .morph-grid-row{padding-inline:calc(.45cqw + 16vh * var(--morph-skew-factor))}
.morph-home .morph-card-skew-toggle{display:flex;justify-content:space-between;width:100%;margin-top:.5em;gap:1em}
`;
