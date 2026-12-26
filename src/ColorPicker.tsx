import type {ReactNode} from "react";
import {FiCopy,FiPlus,FiTrash2,FiCheck,FiClipboard,FiEdit2} from "react-icons/fi";
import {hsvToHex,MAX_SAVED_COLORS,savedColorIndex,type HSV} from "./colorPickerCore";
type Button=(index:number,children:ReactNode,action:()=>void,label:string,extra?:string)=>ReactNode;
type Props={state:HSV;editing:boolean;title:string;button:Button;onToggle:()=>void;onClose:()=>void;onCancel:()=>void;
 colors:string[];ready:boolean;busy:boolean;status:string;onSave:()=>void;onCopy:()=>void;onPaste:()=>void;onEdit:()=>void;onSelect:(color:string)=>void;
 onRemove:()=>void;confirmColor:string|null;onConfirmRemove:()=>void;onKeep:()=>void};
// Uses the same registered focus controls and directional dispatch as Appearance.
export function ColorPicker({state,editing,title,button,onToggle,onClose,onCancel,colors,ready,busy,status,onSave,onCopy,onPaste,onEdit,onSelect,onRemove,confirmColor,onConfirmRemove,onKeep}:Props){
 const hex=hsvToHex(state),exists=colors.includes(hex);
 return <div className="morph-color-picker-layer" role="dialog" aria-modal="true" aria-label={title}>
  <div className="morph-color-picker">
   {confirmColor?<><h2>Remove saved color?</h2><div className="morph-color-picker-value"><span style={{background:confirmColor}}/>{confirmColor.toUpperCase()}</div><p>This removes the color from your saved palette, not from your current theme.</p>
    <div className="morph-color-picker-actions">{button(87,"Remove",onConfirmRemove,"Confirm removal","morph-appearance-action")}{button(88,"Keep",onKeep,"Keep color","morph-appearance-action primary")}</div></>:<>
   <h2>{title}</h2>
   <div className="morph-color-picker-label">Saturation / brightness <small>{editing?"D-pad / stick: adjust · A: finish":"A: adjust · ↓: hue"}</small></div>
   {button(80,<div className="morph-color-picker-sv" style={{background:"linear-gradient(to top,#000,transparent),linear-gradient(to right,#fff,hsl("+state.h+",100%,50%))"}}><span style={{left:state.s*100+"%",top:(1-state.v)*100+"%"}}/></div>,onToggle,"Saturation and brightness", "morph-color-picker-field"+(editing?" editing":""))}
   <div className="morph-color-picker-label">Hue <small>← / → Adjust</small></div>
   {button(81,<div className="morph-color-picker-hue"><span style={{left:state.h/360*100+"%"}}/></div>,()=>{},"Hue","morph-color-picker-field")}
   <div className="morph-color-picker-hex-row">
    {button(89,<><span style={{background:hex}}/>{hex.toUpperCase()}<FiEdit2/></>,onEdit,"Edit HEX value","morph-color-picker-hex-field")}
    {button(84,<><FiCopy/> Copy</>,onCopy,"Copy HEX value","morph-appearance-action")}
    {button(103,<><FiClipboard/> Paste</>,onPaste,"Paste HEX value","morph-appearance-action")}
   </div>
   <div className="morph-color-picker-tools">
    {button(85,<><FiPlus/> Save color</>,onSave,"Save custom color","morph-appearance-action"+(!ready||busy||exists||colors.length>=MAX_SAVED_COLORS?" unavailable":""))}
    {button(86,<><FiTrash2/> Remove</>,onRemove,"Remove current saved color","morph-appearance-action"+(!ready||busy||!exists?" unavailable":""))}
   </div>
   <div className="morph-color-picker-label">Saved colors <small>{colors.length}/{MAX_SAVED_COLORS}{colors.length?" · Y: Remove":""}</small></div>
   <div className="morph-color-picker-saved">
    {colors.map((color,i)=>button(savedColorIndex(i),<span style={{background:color}}>{color===hex&&<FiCheck/>}</span>,()=>onSelect(color),"Saved color "+color.toUpperCase(),"morph-color-picker-swatch"+(color===hex?" chosen":"")))}
    {!colors.length&&<small>{ready?"No saved colors yet.":"Loading saved colors…"}</small>}
   </div>
   <div className="morph-color-picker-status" role="status">{status||"Saved colors are shared across all color settings."}</div>
   <div className="morph-color-picker-actions">{button(82,"Done",onClose,"Done","morph-appearance-action primary")}{button(83,"Cancel",onCancel,"Cancel","morph-appearance-action")}</div>
   </>}
  </div>
 </div>;
}
