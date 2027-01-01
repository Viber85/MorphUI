import {profiles,type Profiles} from "./motionCore.ts";
import type {CSSProperties} from "react";

export type Colors={accent:string;background:string;surface:string;primary:string;secondary:string;cardOutline:string;playOutline:string;statsColor:string;screenshotOutline:string;detailOutline:string;buttonOutline:string};
export type GlobalAppearance=Colors&{motion?:Profiles;menuFocus:"line"|"full";statsOpacity:number;screenshotOutlineWidth:number;detailOutlineWidth:number;buttonOutlineWidth:number};
export type LayoutAppearance={cardSize:number;cardShape:"default"|"poster"|"square"|"wide";cardRadius:number;cardOutlineWidth:number;playOutlineWidth:number;cardGap:number;cardGapX:number;cardGapY:number;cardSkew:number;cardSkewHomeOnly:boolean};
export type Appearance=GlobalAppearance&LayoutAppearance;
export const defaults:Appearance={accent:"",background:"",surface:"",primary:"",secondary:"",cardOutline:"",playOutline:"",statsColor:"",screenshotOutline:"",detailOutline:"",buttonOutline:"",detailOutlineWidth:1,buttonOutlineWidth:2,statsOpacity:-1,screenshotOutlineWidth:1,cardSize:100,cardShape:"default",cardRadius:-1,cardOutlineWidth:1,playOutlineWidth:1,cardGap:100,cardGapX:100,cardGapY:100,cardSkew:0,cardSkewHomeOnly:true,menuFocus:"line"};
export const keys: (keyof Colors)[]=["accent","background","surface","primary","secondary","cardOutline","playOutline","statsColor","screenshotOutline","detailOutline","buttonOutline"];
const valid=(v:unknown):v is string=>typeof v==="string"&&(v===""||/^#[0-9a-f]{6}$/i.test(v));
export function normalizeAppearance(raw:unknown):Appearance{
 const result={...defaults};
 if(raw&&typeof raw==="object"){
 const r=raw as Record<string,unknown>;
 if(r.motion&&typeof r.motion==="object")result.motion=profiles(r.motion);
 for(const key of keys){if(valid(r[key]))result[key]=r[key];}
 for(const [key,min,max] of [["cardSkew",-15,15],["cardSize",80,120],["cardRadius",-1,20],["cardOutlineWidth",0,6],["playOutlineWidth",0,6],["statsOpacity",-1,100],["screenshotOutlineWidth",0,6],["detailOutlineWidth",0,6],["buttonOutlineWidth",0,6],["cardGap",50,150]] as const){const v=r[key];if(typeof v==="number"&&Number.isFinite(v))result[key]=Math.max(min,Math.min(max,Math.round(v)));}
 for(const key of ["cardGapX","cardGapY"] as const){const v=r[key];result[key]=typeof v==="number"&&Number.isFinite(v)?Math.max(0,Math.min(150,Math.round(v))):result.cardGap;}
 if(r.cardShape==="poster"||r.cardShape==="square"||r.cardShape==="wide")result.cardShape=r.cardShape;
 if(typeof r.cardSkewHomeOnly==="boolean")result.cardSkewHomeOnly=r.cardSkewHomeOnly;
 if(r.menuFocus==="full")result.menuFocus="full";
 }
 return result;
}
export function globalAppearanceStyle(a:GlobalAppearance):Record<string,string>{
 const css:Record<string,string>={};
 if(a.accent)css["--morph-accent"]=a.accent;
 if(a.background){css["--morph-background"]=a.background;css["--morph-rail-background"]=a.background;css["--morph-library-scrim"]=a.background+"d6";}
 if(a.surface){css["--morph-surface"]=a.surface;css["--morph-detail-surface"]=a.surface+"b0";}
 if(a.primary)css["--morph-text-primary"]=a.primary;
 if(a.secondary)css["--morph-text-secondary"]=a.secondary;
 if(a.cardOutline)css["--morph-card-outline"]=a.cardOutline;
 if(a.playOutline)css["--morph-play-outline"]=a.playOutline;
 if(a.statsColor||a.statsOpacity>=0){
  const alpha=Math.round((a.statsOpacity<0?100:a.statsOpacity)*255/100).toString(16).padStart(2,"0");
  css["--morph-stats-background"]=(a.statsColor||a.surface||"#20252c")+alpha;
 }
 if(a.screenshotOutline)css["--morph-screenshot-outline"]=a.screenshotOutline;
 if(a.detailOutline)css["--morph-detail-outline"]=a.detailOutline;
 if(a.buttonOutline)css["--morph-button-outline"]=a.buttonOutline;
 css["--morph-detail-outline-width"]=a.detailOutlineWidth+"px";
 css["--morph-button-outline-width"]=a.buttonOutlineWidth+"px";
 css["--morph-screenshot-outline-width"]=a.screenshotOutlineWidth+"px";
 return css;
}
export function layoutAppearanceStyle(a:LayoutAppearance):Record<string,string>{
 const css:Record<string,string>={};
 css["--morph-card-outline-width"]=a.cardOutlineWidth+"px";
 css["--morph-play-outline-width"]=a.playOutlineWidth+"px";
 css["--morph-card-scale"]=String(a.cardSize/100);
 css["--morph-card-gap-scale"]=String(a.cardGapX/100);
 css["--morph-card-gap-x"]=String(a.cardGapX/100);
 css["--morph-card-gap-y"]=String(a.cardGapY/100);
 if(a.cardSkew){
  const factor=Math.abs(Math.tan(a.cardSkew*Math.PI/180));
  css["--morph-card-skew"]=a.cardSkew+"deg";
  css["--morph-card-unskew"]=-a.cardSkew+"deg";
  css["--morph-skew-factor"]=String(factor);
  css["--morph-skew-zoom"]=String(1+1.6*factor);
 }
 if(a.cardRadius>=0)css["--morph-card-radius"]=a.cardRadius+"px";
 if(a.cardShape!=="default"){css["--morph-card-aspect"]=a.cardShape==="poster"?"0.6667":a.cardShape==="square"?"1":"1.7778";}
 return css;
}
export function appearanceStyle(a:Appearance):CSSProperties{
 const {global,geometry}=splitAppearance(a);
 return {...globalAppearanceStyle(global),...layoutAppearanceStyle(geometry)} as CSSProperties;
}
export function previewAppearanceStyle(a:Appearance):CSSProperties{
 return {"--morph-stats-background":"initial","--morph-detail-outline":"initial","--morph-button-outline":"initial",...appearanceStyle(a)} as CSSProperties;
}
// Only the new tilt setting follows the active Home layout into Library;
// Library retains Classic's independent size, spacing and shape.
export function libraryAppearanceFrom(home:Appearance,classic:Appearance):Appearance{
 return {...splitAppearance(home).global,...splitAppearance(classic).geometry,cardSkew:home.cardSkewHomeOnly?0:home.cardSkew,cardSkewHomeOnly:home.cardSkewHomeOnly};
}
export function splitAppearance(a:Appearance):{global:GlobalAppearance;geometry:LayoutAppearance}{
 const {accent,background,surface,primary,secondary,cardOutline,playOutline,statsColor,screenshotOutline,statsOpacity,screenshotOutlineWidth,detailOutline,buttonOutline,detailOutlineWidth,buttonOutlineWidth,menuFocus,motion,...geometry}=a;
 return {global:{...(motion?{motion}:{}),accent,background,surface,primary,secondary,cardOutline,playOutline,statsColor,screenshotOutline,statsOpacity,screenshotOutlineWidth,detailOutline,buttonOutline,detailOutlineWidth,buttonOutlineWidth,menuFocus},geometry};
}
