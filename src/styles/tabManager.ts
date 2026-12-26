export const TAB_MANAGER=`/* Tab Manager — flat MorphUI controls, independent scroll areas. */
.morph-home .morph-tabs-page{background:var(--morph-background,#101116);padding:3.2vh 3vw 8vh;overflow:hidden;font-size:clamp(12px,1.35vw,22px)}
.morph-home .morph-tab-manager,.morph-home .morph-tab-manager-shell{height:100%;min-height:0;display:flex;flex-direction:column}
.morph-home .morph-tab-manager-header,.morph-home .morph-tab-smart-heading{flex:none;gap:1.6vw;margin:0 0 3vh}
.morph-home .morph-tab-manager-header h2,.morph-home .morph-tab-smart-heading h3{font-size:clamp(23px,2.7vw,40px);font-weight:600;letter-spacing:-.02em;text-transform:none;color:var(--morph-text-primary,#fff);line-height:1.1;margin:0}
.morph-home .morph-tab-manager-header p,.morph-home .morph-tab-smart-heading p{margin:.5vh 0 0;color:var(--morph-text-secondary,#a8adb5);font-size:.95em}
.morph-home .morph-tab-manager-layout{flex:1;min-height:0;grid-template-columns:24% minmax(0,1fr);gap:3vw}
.morph-home .morph-tab-manager-list,.morph-home .morph-tab-manager-editor{min-height:0;overflow:auto;scrollbar-width:none;padding:2px 3px;gap:1.1vh}
.morph-home .morph-tab-manager-list{border-right:1px solid #2b2d33;padding-right:2vw}
.morph-home .morph-tab-list-item{display:flex;flex-direction:column;gap:1vh}
.morph-home .morph-tab-list-item>.morph-tab-manager-caption{padding:.8vh .8vw;color:var(--morph-text-secondary,#a8adb5);font-size:.78em;letter-spacing:.06em}
.morph-home .morph-tab-manager-row{background:transparent!important;padding:1.2vh .8vw;border-radius:2px;border-left:3px solid transparent;min-height:5.5vh;justify-content:center;gap:.45vh;box-shadow:none!important}
.morph-home .morph-tab-manager-selected{border-left-color:var(--morph-accent)}
.morph-home .morph-tab-manager-row strong{font-weight:550;font-size:1em}
.morph-home .morph-tab-manager-row span{font-size:.83em}
.morph-home .morph-tab-manager-editor h3{font-size:clamp(24px,2.5vw,36px);line-height:1.15;margin:.3vh 0;font-weight:600}
.morph-home .morph-tab-manager-editor>p{margin:0 0 1.4vh;color:var(--morph-text-secondary,#a8adb5)}
.morph-home .morph-tab-manager-caption{font-size:.8em;letter-spacing:.06em}
.morph-home .morph-tab-manager-actions{gap:.7vw .7vw;align-content:flex-start}
.morph-home .morph-tabs-page .morph-tab-manager-action,.morph-home .morph-tabs-page .morph-tab-smart-choice,.morph-home .morph-tabs-page .morph-tab-smart-rule-picker,.morph-home .morph-tabs-page .morph-tab-smart-option{background:var(--morph-surface,#1b1d23)!important;color:var(--morph-text-secondary,#eee);border:0;border-radius:3px;box-shadow:none!important;min-height:5.2vh;padding:.9vh 1vw;font-size:.92em;font-weight:500;justify-content:center;outline:1px solid transparent;outline-offset:-1px}
.morph-home .morph-tabs-page .morph-tab-manager-primary{color:var(--morph-accent);background:var(--morph-surface,#201820)!important}
.morph-home .morph-tabs-page .morph-focused,.morph-home .morph-tabs-page :focus-visible{outline:1px solid white!important;outline-offset:-1px;box-shadow:none!important}
.morph-home .morph-tab-manager-create{border-top:1px solid #2b2d33;margin-top:2vh;padding-top:2.4vh;gap:1.5vh}
.morph-home .morph-tab-manager-create input,.morph-home .morph-tab-search-input input{width:100%;min-width:0;background:var(--morph-surface,#17191e)!important;border:1px solid #373941!important;border-radius:3px;color:var(--morph-text-primary,#fff);font-size:1em;padding:1vh .9vw;box-shadow:none!important}
.morph-home .morph-tab-type-row,.morph-home .morph-tab-smart-join{display:flex;align-items:center;gap:1.2vw}
.morph-home .morph-tab-segments{display:flex;min-width:0;gap:2px;align-items:stretch}
.morph-home .morph-tab-type-row .morph-tab-segments{flex:1}
.morph-home .morph-tab-type-row .morph-tab-segment{flex:1}
.morph-home .morph-tabs-page .morph-tab-segment-active,.morph-home .morph-tabs-page .morph-tab-smart-choice-active{background:var(--morph-accent)!important;color:var(--morph-text-primary,white)}
.morph-home .morph-tab-manager-create>.morph-tab-manager-primary{align-self:flex-start;background:transparent!important}
.morph-home .morph-tab-manager-note{font-size:.82em;line-height:1.4}
.morph-home .morph-tab-game-picker{flex:1;min-height:0;display:flex;flex-direction:column;gap:1.5vh}
.morph-home .morph-tab-picker-toolbar{flex:none;justify-content:flex-end;gap:1vw}
.morph-home .morph-tab-picker-toolbar .morph-tab-manager-primary,.morph-home .morph-tab-smart-heading .morph-tab-manager-primary{background:var(--morph-accent)!important;color:var(--morph-text-primary,white)}
.morph-home .morph-tab-picker-search{flex:none;display:flex;flex-wrap:nowrap;gap:.8vw;align-items:center}
.morph-home .morph-tab-search-input{flex:1;min-width:0}
.morph-home .morph-tab-search-input>div{width:100%;min-width:0}
.morph-home .morph-tab-picker-count{margin-left:auto;white-space:nowrap;color:var(--morph-text-secondary,#a8adb5);font-size:.83em}
.morph-home .morph-tab-picker-list{flex:1;min-height:0;overflow:auto;scrollbar-width:none;gap:0;padding:2px}
.morph-home .morph-tab-picker-game{flex:none;min-height:8.8vh;flex-direction:row;align-items:center;gap:1.4vw;padding:.7vh .5vw;border-bottom:1px solid #262830;border-radius:2px;background:transparent!important}
.morph-home .morph-tab-picker-game img,.morph-home .morph-tab-picker-no-cover{width:10vw;height:7.3vh;object-fit:cover;border-radius:3px;flex:none}
.morph-home .morph-tab-picker-game-text{min-width:0;gap:.5vh}
.morph-home .morph-tab-picker-game-text strong{font-weight:550;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.morph-home .morph-tab-game-meta{display:flex;align-items:center;gap:.45em;font-size:.82em!important;color:var(--morph-text-secondary,#a8adb5)}
.morph-home .morph-tab-game-meta svg{font-size:1.15em}
.morph-home .morph-tab-picker-check{font-size:1.5em;flex:none;margin-right:.5vw}
.morph-home .morph-tab-picker-checked .morph-tab-picker-check{color:var(--morph-accent)}
.morph-home .morph-tab-picker-footer{flex:none;font-size:.85em;color:var(--morph-text-secondary,#a8adb5);text-align:right}
.morph-home .morph-tab-smart-editor{display:flex;flex-direction:column;min-height:0;height:100%}
.morph-home .morph-tab-smart-heading .morph-tab-manager-primary{margin-left:auto}
.morph-home .morph-tab-smart-body{flex:1;min-height:0;overflow:auto;display:flex;flex-direction:column;gap:2vh;padding:2px;scrollbar-width:none}
.morph-home .morph-tab-smart-summary{font-size:.95em;color:var(--morph-text-secondary,#a8adb5)}
.morph-home .morph-tab-smart-summary strong{font-size:1.35em;color:var(--morph-text-primary,white);font-weight:600}
.morph-home .morph-tab-smart-join{flex-wrap:wrap}
.morph-home .morph-tab-smart-join .morph-tab-segments{flex:1}
.morph-home .morph-tab-smart-choice{flex:1}
.morph-home .morph-tab-smart-rule{display:grid;grid-template-columns:2vw minmax(0,1fr) auto;gap:1vw;align-items:center;margin:0;padding:1vh 0;border-bottom:1px solid #262830}
.morph-home .morph-tab-smart-rule-number{color:var(--morph-text-secondary,#a8adb5);text-align:center}
.morph-home .morph-tabs-page .morph-tab-smart-rule-picker{justify-content:space-between}
.morph-home .morph-tab-smart-options{grid-column:2/-1;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.6vw}
.morph-home .morph-tab-smart-option-current{color:var(--morph-accent)!important}
.morph-home .morph-tab-smart-body>.morph-tab-manager-action{align-self:flex-start}
.morph-home .morph-tab-smart-empty{color:var(--morph-text-secondary,#a8adb5);padding:2vh 0}

`;
