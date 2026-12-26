import type {Direction} from "./navigation";
export type HSV={h:number;s:number;v:number};
export const clamp=(v:number,max=1)=>Math.max(0,Math.min(max,v));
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
export function pickerStep(value:HSV,index:number,d:Direction):HSV{
 const dx=d==="left"?-1:d==="right"?1:0,dy=d==="up"?1:d==="down"?-1:0;
 if(index===80)return {...value,s:clamp(value.s+dx*.02),v:clamp(value.v+dy*.02)};
 if(index===81)return {...value,h:(value.h+dx*3+360)%360};
 return value;
}
export function pickerPointer(value:HSV,index:number,x:number,y:number):HSV{
 return index===80?{...value,s:clamp(x),v:1-clamp(y)}:{...value,h:Math.min(359.99,clamp(x)*360)};
}
export function pickerMove(index:number,d:Direction,editing:boolean):number|null{
 if(index===80)return !editing&&d==="down"?81:null;
 if(index===81)return d==="up"?80:d==="down"?82:null;
 if(index===82)return d==="up"?81:d==="right"?83:null;
 if(index===83)return d==="up"?81:d==="left"?82:null;
 return 80;
}
