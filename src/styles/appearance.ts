export const APPEARANCE=`/* Appearance editor: neutral chrome remains readable even when the preview uses custom colors. */
.morph-home.morph-appearance-open .morph-rail{background:#08090a;color:#f7f8f8;border-right:1px solid #ffffff17}
.morph-home .morph-appearance-page{--editor-text:#f7f8f8;--editor-muted:#a8adb5;--editor-border:#ffffff24;--editor-surface:#161719;inset:0 0 0 5.1vw;padding:2vh 1.8vw 1.5vh;display:flex;flex-direction:column;gap:1.2vh;overflow:hidden;background:#08090a;color:var(--editor-text);font-size:clamp(12px,1.18vw,17px);z-index:2;touch-action:none}
.morph-home .morph-appearance-page .morph-control{font:inherit;color:inherit;background:transparent;outline:2px solid transparent;outline-offset:-2px;border-radius:6px;min-height:32px}
.morph-home .morph-appearance-page .morph-control:is(.morph-focused,.gpfocus,:focus-visible){outline-color:#fff!important;box-shadow:none!important}
.morph-home .morph-appearance-header{display:flex;align-items:center;justify-content:space-between;gap:12px;border-bottom:1px solid var(--editor-border);padding-bottom:1vh;flex:none}
.morph-home .morph-appearance-header h1{font-size:clamp(23px,2.4vw,36px);line-height:1.15;margin:0;width:auto;color:var(--editor-text)}
.morph-home .morph-appearance-header span{color:var(--editor-muted);font-size:.9em;text-align:right}
.morph-home .morph-appearance-workspace{display:grid;grid-template-columns:minmax(0,1.12fr) minmax(0,1fr);flex:1;min-height:0;gap:1.4vw;overflow:auto;scrollbar-width:none;align-items:start}
.morph-home .morph-appearance-left,.morph-home .morph-appearance-right{min-width:0;display:flex;flex-direction:column;gap:1.5vh}
.morph-home .morph-appearance-right{border-left:1px solid var(--editor-border);padding-left:1.4vw}
.morph-home .morph-appearance-page h2{color:var(--editor-text);font-size:clamp(17px,1.65vw,24px);text-transform:none;letter-spacing:-.02em;font-weight:650;margin:0 0 1vh;line-height:1.2}
.morph-home .morph-appearance-page h2 small{font-size:.78em;color:var(--editor-muted);font-weight:400}
.morph-home .morph-appearance-color-row,.morph-home .morph-appearance-step-row,.morph-home .morph-appearance-shape-row{display:flex;align-items:center;justify-content:space-between;min-width:0;gap:8px;border-block-start:1px solid var(--editor-border);min-height:6.5vh;padding:4px 0}
.morph-home .morph-layout-choices{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.morph-home .morph-appearance-page .morph-layout-choice{border:1px solid var(--editor-border);padding:6px;gap:6px;flex-direction:column;align-items:stretch}
.morph-home .morph-appearance-page .morph-layout-choice.chosen{border:2px solid var(--morph-accent);background:var(--editor-surface)}
.morph-home .morph-layout-choice>span:last-child{display:flex;align-items:center;justify-content:space-between;font-size:.9em}
.morph-home .morph-layout-choice>span:last-child svg{color:var(--morph-accent)}
.morph-home .morph-appearance-colors{border-bottom:1px solid var(--editor-border)}
.morph-home .morph-appearance-color-row>span,.morph-home .morph-appearance-shape-row>span,.morph-home .morph-appearance-step-row>span{font-weight:500;min-width:0}
.morph-home .morph-appearance-swatches{display:flex;gap:4px;align-items:center;flex:none;justify-content:flex-end}
.morph-home .morph-appearance-swatches>div{min-width:0}
.morph-home .morph-appearance-page .morph-appearance-swatch{background:var(--swatch);color:var(--swatch-ink);width:clamp(23px,2.3vw,34px);height:clamp(28px,4.2vh,38px);min-height:0;border:1px solid #ffffff36;font-size:clamp(12px,1.35vw,19px);font-weight:600}
.morph-home .morph-appearance-page .chosen{border-color:var(--morph-accent)}
.morph-home .morph-appearance-page .morph-appearance-swatch.chosen{border:2px solid var(--morph-accent);outline:1px solid #ffffff80;outline-offset:-3px}
.morph-home .morph-appearance-page .morph-appearance-custom{border:1px solid var(--editor-border);gap:4px;padding:4px 6px;font-size:.81em;white-space:nowrap;min-width:66px}
.morph-home .morph-appearance-color-word{margin-left:-3px}
.morph-home .morph-appearance-custom-sample{width:12px;height:12px;border:1px solid #ffffff66;border-radius:2px;flex:none}
.morph-home .morph-appearance-shape-row>div{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;flex:0 0 72%}
.morph-home .morph-appearance-page .morph-appearance-shape{border:1px solid var(--editor-border);flex-direction:column;gap:6px;position:relative;min-height:12vh;padding:6px 2px;font-size:.86em}
.morph-home .morph-appearance-page .morph-appearance-shape.chosen,.morph-home .morph-appearance-page .morph-appearance-menu-option.chosen{border:2px solid var(--morph-accent);background:var(--editor-surface)}
.morph-home .morph-appearance-shape-icon{display:block;width:25px;height:32px;border:2px solid currentColor;border-radius:3px}
.morph-home .morph-appearance-shape-icon.poster{width:22px;height:34px}
.morph-home .morph-appearance-shape-icon.square{width:29px;height:29px}
.morph-home .morph-appearance-shape-icon.wide{width:38px;height:22px}
.morph-home .morph-appearance-shape-check{position:absolute;top:3px;right:4px;color:var(--morph-accent)}
.morph-home .morph-appearance-step-row{min-height:6vh}
.morph-home .morph-appearance-slider-row{border-block-start:1px solid var(--editor-border);padding:4px 0;min-height:6vh;display:flex;flex-direction:column;gap:2px}
.morph-home .morph-appearance-slider-row>div:first-child{display:flex;justify-content:space-between;font-weight:500}
.morph-home .morph-appearance-slider-control{width:100%;min-height:24px;padding:2px 6px;display:flex;align-items:center}
.morph-home .morph-appearance-range{appearance:none;-webkit-appearance:none;width:100%;height:5px;border-radius:4px;background:linear-gradient(to right,var(--morph-accent) 0 var(--range-fill),var(--editor-border) var(--range-fill) 100%);margin:8px 0;touch-action:none}
.morph-home .morph-appearance-range::-webkit-slider-thumb{appearance:none;-webkit-appearance:none;width:16px;height:16px;border-radius:50%;background:var(--morph-accent);border:1px solid #ffffff55}
.morph-home .morph-appearance-slider-control.morph-focused{outline:1px solid var(--morph-accent);outline-offset:1px}
.morph-home .morph-appearance-stepper{display:grid;grid-template-columns:minmax(32px,1fr) 2.4fr minmax(32px,1fr);align-items:center;flex:0 0 62%;border:1px solid var(--editor-border);border-radius:6px;text-align:center;overflow:hidden;font-variant-numeric:tabular-nums}
.morph-home .morph-appearance-stepper strong{font-weight:600;font-size:.94em}
.morph-home .morph-appearance-stepper .morph-control:first-child{border-right:1px solid var(--editor-border)}
.morph-home .morph-appearance-stepper .morph-control:last-child{border-left:1px solid var(--editor-border)}
.morph-home .morph-appearance-preview{height:46vh;min-height:220px;border:1px solid var(--editor-border);border-radius:8px;background:var(--morph-background,#000);color:var(--morph-text-primary,#fff);overflow:hidden;display:flex;flex-direction:column}
.morph-home .morph-appearance-preview-nav{display:flex;align-items:center;justify-content:center;gap:12px;padding:4px 8px;border-bottom:1px solid #ffffff24;flex:none}
.morph-home .morph-appearance-preview-nav .morph-control{gap:6px;padding:3px 12px;color:var(--morph-text-secondary,#a8adb5);font-size:.9em;border-bottom:2px solid transparent;border-radius:0}
.morph-home .morph-appearance-preview-nav .morph-control.chosen{color:var(--morph-accent);border-color:var(--morph-accent)}
.morph-home .morph-appearance-preview[data-preview-focus="full"] .morph-appearance-preview-nav .morph-control.chosen{border-bottom-color:transparent}
.morph-home .morph-appearance-preview[data-preview-focus="full"] .morph-appearance-preview-nav .morph-control.chosen:is(.morph-focused,.gpfocus,:focus-visible){outline:2px solid #fff!important;outline-offset:-3px}
.morph-home .morph-appearance-preview-body{display:flex;flex:1;min-height:0;gap:6px;padding:6px}
.morph-home .morph-appearance-mini-rail{display:flex;flex-direction:column;gap:10px;padding:4px;border-right:1px solid #ffffff17;color:var(--morph-text-secondary,#a8adb5);flex:none}
.morph-home .morph-appearance-mini-rail svg{width:16px;height:16px;stroke-width:1.4}
.morph-home .morph-appearance-mini-rail>span{display:grid;place-items:center;position:relative;width:24px;height:24px;margin:-4px;flex:none}
.morph-home .morph-appearance-preview[data-preview-focus="line"] .morph-appearance-mini-rail .chosen:before{content:"";position:absolute;left:0;top:3px;bottom:3px;width:2px;background:var(--morph-accent)}
.morph-home .morph-appearance-mini-rail .chosen{color:var(--morph-accent)}
.morph-home .morph-appearance-preview-content{container-type:inline-size;--layout-height:62.5cqw;display:flex;flex-direction:column;flex:1;min-width:0;min-height:0;gap:6px}
.morph-home .morph-appearance-preview-caption{display:flex;align-items:baseline;gap:6px;font-size:.88em;font-weight:600;flex:none}
.morph-home .morph-appearance-preview-caption small{font-weight:400;color:var(--morph-text-secondary,#a8adb5)}
.morph-home .morph-appearance-preview-grid{flex:1;min-height:0;display:grid;grid-template-columns:repeat(7,minmax(0,var(--grid-tile-width)));grid-auto-rows:var(--grid-card-height);gap:var(--grid-gap-y) var(--grid-gap);align-content:start;justify-content:start;overflow:hidden;padding:3px}
.morph-home .morph-appearance-preview-cover{position:relative;width:100%;height:var(--grid-card-height);border-radius:var(--morph-card-radius,.85cqw);background:var(--morph-surface,#161719);overflow:hidden;display:grid;place-items:center;outline:1px solid #ffffff20;outline-offset:-1px}
.morph-home .morph-appearance-preview[data-preview-view="home"] .morph-appearance-preview-grid{display:flex;gap:var(--home-gap);align-items:flex-start}
.morph-home .morph-appearance-preview[data-preview-view="home"] .morph-appearance-preview-cover{flex:0 0 auto;width:var(--home-card-width);height:var(--home-card-height);border-radius:var(--morph-card-radius,1.3cqw)}
.morph-home .morph-appearance-preview[data-preview-view="home"] .morph-appearance-preview-cover.chosen{width:var(--home-selected-width);height:var(--home-selected-height)}
.morph-home .morph-appearance-preview[data-preview-view="home"]:not([data-preview-shape="default"]) .morph-appearance-preview-cover{width:auto;aspect-ratio:var(--morph-card-aspect)}
.morph-home .morph-appearance-preview-cover.chosen{outline:var(--morph-card-outline-width,1px) solid var(--morph-card-outline,#fff);outline-offset:min(2px,calc(3px - var(--morph-card-outline-width,1px)));z-index:1}
.morph-home .morph-appearance-preview-cover img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.morph-home .morph-appearance-preview-cover span{position:absolute;bottom:0;left:0;right:0;background:#000a;color:#fff;padding:3px;font-size:clamp(9px,.8vw,12px);overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.morph-home .morph-appearance-preview-detail{background:var(--morph-surface,#161719);border-radius:4px;padding:8px;display:grid;grid-template-columns:1fr auto;align-items:center;gap:2px 6px;flex:none}
.morph-home .morph-appearance-preview-detail strong{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.morph-home .morph-appearance-preview-detail small{color:var(--morph-text-secondary,#a8adb5);grid-row:2}
.morph-home .morph-appearance-preview-detail span{grid-row:1/3;grid-column:2;background:var(--morph-accent);color:var(--morph-text-primary,#fff);padding:6px 12px;border-radius:2.64vh;font-weight:700}
.morph-home .morph-appearance-menus{border-top:1px solid var(--editor-border);padding-top:1.4vh}
.morph-home .morph-appearance-menus p{margin:0 0 1.2vh;font-size:.9em;color:var(--editor-muted)}
.morph-home .morph-appearance-menu-options{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.morph-home .morph-appearance-page .morph-appearance-menu-option{border:1px solid var(--editor-border);flex-direction:column;align-items:stretch;gap:6px;padding:8px;min-height:15vh}
.morph-home .morph-appearance-menu-option>span{display:flex;justify-content:center;gap:5px;align-items:center;font-size:.9em}
.morph-home .morph-appearance-menu-sample{background:#0f1011;border-radius:4px;padding:4px;font-size:.83em;display:flex;flex-direction:column;gap:4px}
.morph-home .morph-appearance-menu-sample>div{display:flex;align-items:center;gap:6px;padding:4px 6px;border-left:2px solid transparent}
.morph-home .morph-appearance-menu-sample.line>div:first-child{border-color:var(--morph-accent);color:var(--morph-accent)}
.morph-home .morph-appearance-menu-sample.full>div:first-child{border-left-color:transparent}
.morph-home .morph-appearance-menu-sample .morph-appearance-menu-tabs{border-top:1px solid #ffffff20;display:flex;justify-content:space-between;gap:4px;border-left:0;padding:4px 2px 0;font-size:.9em}
.morph-home .morph-appearance-menu-sample.line .morph-appearance-menu-tabs span:first-child{color:var(--morph-accent);border-bottom:2px solid var(--morph-accent)}
.morph-home .morph-appearance-menu-sample.full .morph-appearance-menu-tabs span:first-child{padding-inline:3px}
.morph-home .morph-appearance-footer{display:flex;align-items:center;gap:8px;flex:none;border-top:1px solid var(--editor-border);padding-top:1vh}
.morph-home .morph-appearance-footer>div:not(.morph-control){flex:1}
.morph-home .morph-appearance-page .morph-appearance-action{padding:6px 12px;border:1px solid var(--editor-border);min-height:5vh;font-weight:600;white-space:nowrap}
.morph-home .morph-appearance-page .morph-appearance-action.primary{background:var(--morph-accent);color:var(--editor-accent-ink,#fff);border:1px solid #ffffff33}
.morph-home .morph-appearance-page .morph-appearance-action.unavailable{opacity:.5}
.morph-home .morph-appearance-hints{display:flex;gap:6px;align-items:center;color:var(--editor-muted);padding-left:8px;white-space:nowrap;font-size:.85em}
.morph-home .morph-appearance-hints b{border:1px solid var(--editor-muted);border-radius:50%;width:1.5em;height:1.5em;display:grid;place-items:center;color:var(--editor-text)}
@media(max-width:1100px){.morph-home .morph-appearance-color-word{display:none}.morph-home .morph-appearance-swatches{gap:3px}.morph-home .morph-appearance-page .morph-appearance-custom{min-width:0}.morph-home .morph-appearance-custom-sample{display:none}.morph-home .morph-appearance-color-row>span{font-size:.9em}.morph-home .morph-appearance-shape-row>div{flex-basis:75%}}
@media(max-height:650px){.morph-home .morph-appearance-page{gap:6px}.morph-home .morph-appearance-page h2{margin-bottom:4px}.morph-home .morph-appearance-shape-icon{transform:scale(.8)}.morph-home .morph-appearance-page .morph-appearance-shape{gap:2px}.morph-home .morph-appearance-color-row,.morph-home .morph-appearance-step-row{padding:2px 0}.morph-home .morph-appearance-preview{min-height:180px}}

/* Same theme variables for actual focused cards / Play and the preview samples. */
.morph-home .morph-actions .morph-primary:is(.morph-focused,.gpfocus,:focus-visible),
.morph-home .morph-appearance-preview-detail .morph-preview-play{outline:var(--morph-play-outline-width,1px) solid var(--morph-play-outline,#fff);outline-offset:min(2px,calc(3px - var(--morph-play-outline-width,1px)))}
.morph-home .morph-appearance-preview-detail .morph-preview-play{background:var(--morph-accent);color:var(--morph-text-primary,#fff)}
.morph-home .morph-appearance-right{position:sticky;top:0}
.morph-home .morph-color-picker-layer{position:absolute;inset:0;z-index:10;background:#000a;display:grid;place-items:center;touch-action:none}
.morph-home .morph-color-picker{width:min(560px,90%);max-height:96%;overflow:auto;display:flex;flex-direction:column;gap:8px;padding:18px;background:var(--editor-surface);border:1px solid var(--editor-border);border-radius:8px}
.morph-home .morph-color-picker-label{display:flex;justify-content:space-between;align-items:center;font-weight:600;gap:8px}
.morph-home .morph-color-picker-label small{color:var(--editor-muted);font-weight:400}
.morph-home .morph-color-picker-field{padding:3px;width:100%;touch-action:none}
.morph-home .morph-appearance-page .morph-color-picker-field.editing{outline:2px solid var(--morph-accent)!important}
.morph-home .morph-color-picker-sv,.morph-home .morph-color-picker-hue{position:relative;width:100%;border-radius:3px}
.morph-home .morph-color-picker-sv{height:clamp(75px,18vh,136px)}
.morph-home .morph-color-picker-hue{height:24px;background:linear-gradient(to right,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)}
.morph-home .morph-color-picker-sv span,.morph-home .morph-color-picker-hue span{position:absolute;border:2px solid white;box-shadow:0 0 0 1px #000;pointer-events:none}
.morph-home .morph-color-picker-sv span{width:15px;height:15px;border-radius:50%;transform:translate(-50%,-50%)}
.morph-home .morph-color-picker-hue span{top:0;height:100%;width:7px;transform:translateX(-50%);border-radius:2px}
.morph-home .morph-color-picker-value{display:flex;align-items:center;gap:8px;font-variant-numeric:tabular-nums}
.morph-home .morph-color-picker-value span{width:30px;height:24px;border:1px solid #ffffff55;border-radius:3px}
.morph-home .morph-color-picker-actions{display:grid;grid-template-columns:1fr 1fr;gap:10px}

.morph-home .morph-color-picker{width:min(610px,94%);gap:clamp(4px,1vh,8px);padding:clamp(10px,2vh,18px)}
.morph-home .morph-color-picker h2{margin:0}
.morph-home .morph-color-picker-tools{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}
.morph-home .morph-color-picker-tools .morph-control{gap:5px;font-size:.9em;padding:4px 6px}
.morph-home .morph-color-picker-saved{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:5px;min-height:32px;align-items:center}
.morph-home .morph-color-picker-saved>small{grid-column:1/-1;color:var(--editor-muted)}
.morph-home .morph-appearance-page .morph-color-picker-swatch{aspect-ratio:1;min-height:0;border:1px solid #ffffff36;overflow:visible;padding:2px}
.morph-home .morph-color-picker-swatch>span{display:grid;width:100%;height:100%;place-items:center;aspect-ratio:1;border-radius:4px;color:#fff;text-shadow:0 0 2px #000}
.morph-home .morph-color-picker-swatch svg{filter:drop-shadow(0 1px 1px #000)}
.morph-home .morph-color-picker-status{color:var(--editor-muted);font-size:.82em;min-height:1.2em;line-height:1.2;overflow-wrap:anywhere}
.morph-home .morph-color-picker p{margin:4px 0 10px;color:var(--editor-muted)}
@media(max-height:650px){.morph-home .morph-color-picker-saved{gap:4px}.morph-home .morph-color-picker-tools .morph-control{min-height:30px}}

.morph-home .morph-color-picker-hex-row{display:grid;grid-template-columns:1.55fr 1fr 1fr;gap:7px;align-items:stretch}
.morph-home .morph-color-picker-hex-row .morph-control{gap:6px;min-height:32px;font-size:.9em;padding:4px 6px}
.morph-home .morph-appearance-page .morph-color-picker-hex-field{border:1px solid var(--editor-border);font-variant-numeric:tabular-nums;justify-content:flex-start;font-weight:600}
.morph-home .morph-color-picker-hex-field>span{width:24px;height:24px;border:1px solid #ffffff55;border-radius:3px;flex:none}
.morph-home .morph-color-picker-hex-field>svg{margin-left:auto}
.morph-home .morph-color-picker-tools{grid-template-columns:repeat(2,minmax(0,1fr))}

.morph-home .morph-classic-mini-extras{display:grid;grid-template-columns:1fr 1fr;gap:6px;min-height:0;flex:0 0 35%;font-size:clamp(7px,2.4cqw,11px);overflow:hidden}
.morph-home .morph-classic-mini-stats{background:var(--morph-stats-background,transparent);display:flex;flex-direction:column;justify-content:center;gap:3px;padding:4px;overflow:hidden}
.morph-home .morph-classic-mini-stats>div{display:grid;grid-template-columns:1fr 1fr;gap:2px;color:var(--morph-text-secondary,#a8adb5)}
.morph-home .morph-classic-mini-stats b{color:var(--morph-text-primary,#fff)}
.morph-home .morph-classic-mini-media{min-height:0;display:flex;flex-direction:column;gap:3px}
.morph-home .morph-classic-mini-media figure{margin:0;flex:1;min-height:0;display:grid;place-items:center;overflow:hidden;background:var(--morph-surface,#15191c);border:var(--morph-screenshot-outline-width,1px) solid var(--morph-screenshot-outline,#ffffff55)}
.morph-home .morph-classic-mini-media img{width:100%;height:100%;min-height:0;object-fit:cover}

/* Accordion editor: one open category, independently scrolling settings, persistent preview. */
.morph-home .morph-appearance-workspace{grid-template-columns:minmax(0,1fr) minmax(0,1.3fr);overflow:hidden;align-items:stretch}
.morph-home .morph-appearance-left{overflow-y:auto;overflow-x:hidden;scrollbar-width:none;gap:8px;min-height:0;padding:2px 3px 4px 1px}
.morph-home .morph-appearance-right{position:relative;top:auto;min-height:0;gap:8px;overflow:hidden}
.morph-home .morph-editor-group{border:1px solid var(--editor-border);border-radius:7px;flex:none;min-width:0;background:var(--editor-surface)}
.morph-home .morph-appearance-page .morph-editor-group-header{width:100%;display:flex;justify-content:flex-start;align-items:center;padding:9px 12px;gap:10px;min-height:42px}
.morph-home .morph-editor-group-header strong{flex:1;text-align:left;font-size:1.04em}
.morph-home .morph-editor-group-header small{color:var(--editor-muted);font-size:.84em}
.morph-home .morph-editor-group-header>svg{flex:none;font-size:1.15em}
.morph-home .morph-editor-group.open>.morph-editor-group-header{color:var(--morph-accent)}
.morph-home .morph-editor-group-content{padding:0 10px 10px;min-width:0}
.morph-home .morph-layout-choices{display:flex;flex-direction:column;gap:6px}
.morph-home .morph-appearance-page .morph-layout-choice{display:grid;grid-template-columns:minmax(0,44%) minmax(0,1fr);align-items:center;gap:10px;padding:6px;min-height:0;outline-offset:-2px;border:1px solid var(--editor-border);background:#101113}
.morph-home .morph-appearance-page .morph-layout-choice.chosen{border:1px solid var(--morph-accent);background:#202124}
.morph-home .morph-appearance-page .morph-layout-choice:is(.morph-focused,.gpfocus,:focus-visible){outline:2px solid var(--morph-accent)!important;outline-offset:-2px;box-shadow:none!important}
.morph-home .morph-layout-choice .morph-layout-copy{display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:4px;text-align:left;min-width:0}
.morph-home .morph-layout-copy strong{font-size:1.12em;display:flex;align-items:center;gap:6px}
.morph-home .morph-layout-copy small{color:var(--editor-muted);line-height:1.24;font-size:.89em}
.morph-home .morph-layout-copy .morph-layout-active{color:var(--morph-accent);font-weight:600}
.morph-home .morph-layout-real-thumbnail{position:relative;display:block;width:100%;aspect-ratio:16/9;overflow:hidden;border-radius:4px;background:#08090a;pointer-events:none}
.morph-home .morph-layout-thumbnail-render{position:absolute;inset:0 auto auto 0;width:560px;height:315px;transform-origin:top left;pointer-events:none}
.morph-home .morph-layout-thumbnail-render .morph-appearance-preview-section{width:100%;height:100%;margin:0}
.morph-home .morph-layout-thumbnail-render .morph-appearance-preview-section>h2{display:none}
.morph-home .morph-layout-thumbnail-render .morph-appearance-preview{height:315px;min-height:0;width:560px;border-radius:0}
.morph-home .morph-layout-thumbnail-render .morph-appearance-preview-nav .morph-control{min-height:24px}
.morph-home .morph-appearance-left .morph-appearance-color-row{flex-direction:column;align-items:stretch;gap:5px;padding:8px 0}
.morph-home .morph-appearance-left .morph-appearance-swatches{justify-content:flex-start;flex-wrap:wrap}
.morph-home .morph-appearance-left .morph-appearance-shape-row{flex-direction:column;align-items:stretch}
.morph-home .morph-appearance-left .morph-appearance-shape-row>div{flex:auto}
.morph-home .morph-appearance-left .morph-appearance-shape{min-height:9vh}
.morph-home .morph-appearance-left .morph-appearance-colors{border-bottom:0}
.morph-home .morph-appearance-right>.morph-appearance-preview-section{min-height:0;display:flex;flex-direction:column;flex:none}
.morph-home .morph-appearance-right>.morph-appearance-preview-section .morph-appearance-preview{height:clamp(180px,49vh,540px);min-height:0}
.morph-home .morph-preview-expand{align-self:flex-end;gap:8px;flex:none}
.morph-home .morph-appearance-help{padding:12px 0;border-top:1px solid var(--editor-border);min-height:0;overflow:auto}
.morph-home .morph-appearance-help h2{margin-bottom:5px;font-size:1.13em}
.morph-home .morph-appearance-help p{margin:0;color:var(--editor-muted);line-height:1.45}
.morph-home:has(.morph-appearance-expanded) .morph-rail{display:none}
.morph-home .morph-appearance-page.morph-appearance-expanded{inset:0}
.morph-home .morph-appearance-expanded .morph-appearance-workspace{display:flex;justify-content:center}
.morph-home .morph-appearance-expanded .morph-appearance-right{width:min(100%,150vh);border:0;padding:0;gap:8px}
.morph-home .morph-appearance-expanded .morph-appearance-right>.morph-appearance-preview-section{flex:1;min-height:0}
.morph-home .morph-appearance-expanded .morph-appearance-right>.morph-appearance-preview-section .morph-appearance-preview{height:auto;flex:1;min-height:0}
.morph-home .morph-appearance-expanded .morph-appearance-preview-content{--layout-height:56.25cqw}
@media(max-height:650px){.morph-home .morph-editor-group-header{min-height:34px;padding:6px 9px}.morph-home .morph-appearance-help{padding:6px 0}.morph-home .morph-appearance-left{gap:5px}}
`;
