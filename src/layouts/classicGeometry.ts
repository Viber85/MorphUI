import {trackSelection,animateTitle} from "../homeEffects.ts";
import {centeredTabPosition,homeTabBounds} from "../headerTabLayout.ts";
import type {HomeLayoutGeometry} from "./homeLayoutNavigation";

// Classic observer implementation for the original horizontal carousel and shared header.
export const classicGeometry:HomeLayoutGeometry={
 markSelectionMoving:root=>{root?.querySelector(".morph-carousel")?.classList.add("morph-moving");},
 observeSelection:root=>{
  const tile=root?.querySelector<HTMLElement>(".morph-selected");
  const row=tile?.parentElement;
  if(!tile||!row)return;
  return trackSelection(row,tile);
 },
 observeTitle:title=>{if(title)return animateTitle(title);},
 observeHeader:(home,{library,grid,fitTabs})=>{
  const header=home?.querySelector<HTMLElement>(".morph-header");
  const tray=header?.querySelector<HTMLElement>(".morph-status");
  const shell=header?.querySelector<HTMLElement>(".morph-tab-shell");
  if(!home||!header||!tray||!shell)return;
  const measure=()=>{
   const a=header.getBoundingClientRect(),b=tray.getBoundingClientRect(),screen=home.getBoundingClientRect();
   const cssWidth=parseFloat(getComputedStyle(header).width);
   if(a.width<=0||b.width<=0||cssWidth<=0)return;
   const scale=a.width/cssWidth;
   const left=cssWidth*(grid?.0685:.098);
   const gap=Math.max(12,cssWidth*.018);
   const right=Math.max(left,(b.left-a.left)/scale-gap);
   const screenCenter=(screen.left+screen.width/2-a.left)/scale;
   if(!library&&!fitTabs){
    const bounds=homeTabBounds(screenCenter,left,right);
    header.style.setProperty("--morph-tab-max",bounds.maxWidth+"px");
    header.style.setProperty("--morph-tab-center",bounds.center+"px");
   }else{
    header.style.setProperty("--morph-tab-max",Math.max(0,right-left)+"px");
    const menuWidth=shell.getBoundingClientRect().width/scale;
    header.style.setProperty("--morph-tab-center",centeredTabPosition(screenCenter,left,right,menuWidth)+"px");
   }
  };
  const ro=new ResizeObserver(measure);
  for(const node of [home,header,tray,shell])ro.observe(node);
  measure();return()=>ro.disconnect();
 },
 revealFocus:(node,point)=>{if(point.zone!=="cover"&&point.zone!=="transfer")node.scrollIntoView({block:"nearest",inline:"nearest"});}
};
