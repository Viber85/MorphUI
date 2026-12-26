import type {ReactNode} from "react";
import {hsvToHex,type HSV} from "./colorPickerCore";
type Button=(index:number,children:ReactNode,action:()=>void,label:string,extra?:string)=>ReactNode;
// Uses the same registered focus controls and directional dispatch as Appearance.
export function ColorPicker({state,editing,title,button,onToggle,onClose,onCancel}:{state:HSV;editing:boolean;title:string;button:Button;onToggle:()=>void;onClose:()=>void;onCancel:()=>void}){
 return <div className="morph-color-picker-layer" role="dialog" aria-modal="true" aria-label={title}>
  <div className="morph-color-picker">
   <h2>{title}</h2>
   <div className="morph-color-picker-label">Saturation / brightness <small>{editing?"D-pad / stick: adjust · A: finish":"A: adjust · ↓: hue"}</small></div>
   {button(80,<div className="morph-color-picker-sv" style={{background:"linear-gradient(to top,#000,transparent),linear-gradient(to right,#fff,hsl("+state.h+",100%,50%))"}}><span style={{left:state.s*100+"%",top:(1-state.v)*100+"%"}}/></div>,onToggle,"Saturation and brightness", "morph-color-picker-field"+(editing?" editing":""))}
   <div className="morph-color-picker-label">Hue <small>← / → Adjust</small></div>
   {button(81,<div className="morph-color-picker-hue"><span style={{left:state.h/360*100+"%"}}/></div>,()=>{},"Hue","morph-color-picker-field")}
   <div className="morph-color-picker-value"><span style={{background:hsvToHex(state)}}/>{hsvToHex(state).toUpperCase()}</div>
   <div className="morph-color-picker-actions">{button(82,"Done",onClose,"Done","morph-appearance-action primary")}{button(83,"Cancel",onCancel,"Cancel","morph-appearance-action")}</div>
  </div>
 </div>;
}
