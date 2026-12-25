import {useRef,useState,type PointerEvent as ReactPointerEvent} from "react";
import {Focusable,GamepadButton,type GamepadEvent} from "@decky/ui";
type HSV={h:number;s:number;v:number};
const clamp=(v:number,max=1)=>Math.max(0,Math.min(max,v));
export function hexToHSV(hex:string):HSV{
 const n=parseInt(hex.slice(1),16),r=((n>>16)&255)/255,g=((n>>8)&255)/255,b=(n&255)/255;
 const max=Math.max(r,g,b),min=Math.min(r,g,b),d=max-min;
 let h=0;if(d){h=max===r?((g-b)/d+6)%6:max===g?(b-r)/d+2:(r-g)/d+4;h*=60;}
 return {h,s:max?d/max:0,v:max};
}
export function hsvToHex({h,s,v}:HSV):string{
 const c=v*s,x=c*(1-Math.abs((h/60)%2-1)),m=v-c;
 const rgb=h<60?[c,x,0]:h<120?[x,c,0]:h<180?[0,c,x]:h<240?[0,x,c]:h<300?[x,0,c]:[c,0,x];
 return "#"+rgb.map(n=>Math.round((n+m)*255).toString(16).padStart(2,"0")).join("");
}
export function ColorPicker({value,onChange,onClose,onCancel=onClose}:{value:string;onChange:(v:string)=>void;onClose:()=>void;onCancel?:()=>void}){
 const [state,setState]=useState(()=>hexToHSV(value));
 const current=useRef(state);
 const update=(patch:Partial<HSV>)=>{const next={...current.current,...patch};current.current=next;setState(next);onChange(hsvToHex(next));};
 const drag=(kind:"sv"|"h",e:ReactPointerEvent<HTMLDivElement>)=>{
  const r=e.currentTarget.getBoundingClientRect();
  const x=clamp((e.clientX-r.left)/Math.max(1,r.width)),y=clamp((e.clientY-r.top)/Math.max(1,r.height));
  if(kind==="h")update({h:Math.min(359.99,x*360)});else update({s:x,v:1-y});
 };
 const pointer=(kind:"sv"|"h")=>({
  onPointerDown:(e:ReactPointerEvent<HTMLDivElement>)=>{if(!e.isPrimary||e.button!==0)return;e.preventDefault();e.stopPropagation();e.currentTarget.setPointerCapture(e.pointerId);drag(kind,e);},
  onPointerMove:(e:ReactPointerEvent<HTMLDivElement>)=>{if(e.currentTarget.hasPointerCapture(e.pointerId)){e.preventDefault();e.stopPropagation();drag(kind,e);}},
  onPointerUp:(e:ReactPointerEvent<HTMLDivElement>)=>{if(e.currentTarget.hasPointerCapture(e.pointerId)){e.preventDefault();e.stopPropagation();drag(kind,e);e.currentTarget.releasePointerCapture(e.pointerId);}}
 });
 const pad=(kind:"sv"|"h",e:GamepadEvent)=>{
  const b=e.detail?.button;
  const dx=b===GamepadButton.DIR_LEFT?-1:b===GamepadButton.DIR_RIGHT?1:0;
  const dy=b===GamepadButton.DIR_UP?1:b===GamepadButton.DIR_DOWN?-1:0;
  if(!dx&&(!dy||kind==="h"))return;
  e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
  const v=current.current;
  if(kind==="h")update({h:(v.h+dx*3+360)%360});
  else update({s:clamp(v.s+dx*.02),v:clamp(v.v+dy*.02)});
 };
 return <div style={{display:"flex",flexDirection:"column",gap:10,padding:10,background:"var(--morph-surface,#20252c)",borderRadius:6}}>
 <Focusable onButtonDown={e=>pad("sv",e)} onCancelButton={onCancel} aria-label="Saturation and brightness; use directional buttons to adjust" style={{padding:0}}>
  <div {...pointer("sv")} style={{height:136,position:"relative",touchAction:"none",borderRadius:4,background:"linear-gradient(to top,#000,transparent),linear-gradient(to right,#fff,hsl("+state.h+",100%,50%))"}}>
   <span style={{position:"absolute",left:state.s*100+"%",top:(1-state.v)*100+"%",transform:"translate(-50%,-50%)",width:15,height:15,border:"2px solid white",boxShadow:"0 0 0 1px #000",borderRadius:"50%",pointerEvents:"none"}}/>
  </div>
 </Focusable>
 <Focusable onButtonDown={e=>pad("h",e)} onCancelButton={onCancel} aria-label="Hue; use left and right to adjust" style={{padding:0}}>
  <div {...pointer("h")} style={{position:"relative",height:24,touchAction:"none",borderRadius:4,background:"linear-gradient(to right,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)"}}>
   <span style={{position:"absolute",left:state.h/360*100+"%",top:0,height:"100%",width:5,transform:"translateX(-50%)",border:"2px solid white",boxShadow:"0 0 0 1px #000",pointerEvents:"none"}}/>
  </div>
 </Focusable>
 <div style={{display:"flex",alignItems:"center",gap:10}}><span style={{width:36,height:30,border:"1px solid #888",borderRadius:3,background:hsvToHex(state)}}/><span>{hsvToHex(state).toUpperCase()}</span><Focusable style={{marginLeft:"auto",padding:"8px 14px",borderRadius:4,background:"#ffffff18"}} onActivate={onClose}>Done</Focusable></div>
 </div>;
}
