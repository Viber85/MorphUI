import {classicGeometry} from "./classicGeometry";
import {dataScrollTarget} from "./dataCarouselCore.ts";
import type {HomeLayoutGeometry} from "./homeLayoutNavigation";

export function dataSwipeWidth(row:HTMLElement){
 return row.querySelector<HTMLElement>(".morph-data-card:not(.morph-selected)")?.getBoundingClientRect().width??row.getBoundingClientRect().width/5;
}

const focusedEnd=(row:HTMLElement)=>row.querySelector<HTMLElement>(".morph-data-seeall:is(.morph-focused,.gpfocus,:focus-visible)");
const target=(row:HTMLElement,item:HTMLElement)=>dataScrollTarget(item.offsetLeft,
 parseFloat(getComputedStyle(row).paddingLeft)||0,row.scrollWidth,row.clientWidth);

// Follow the actual animated tile widths, including custom card sizes and gap,
// and retarget on every new selection. Native focus can also scroll the strip;
// settle against the same clamped anchor after it has moved.
function observeDataSelection(root:HTMLElement|null){
 const row=root?.querySelector<HTMLElement>(".morph-data-carousel");
 if(!row)return;
 const selected=row.querySelector<HTMLElement>(".morph-data-card.morph-selected");
 const anchor=()=>focusedEnd(row)??selected;
 if(!anchor())return;
 const reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 const start=performance.now(),from=row.scrollLeft,duration=reduce?0:parseFloat(row.style.getPropertyValue("--motion-duration"))||220;
 let frame=0,animating=duration>0;
 const settle=()=>{
  const item=anchor();
  if(!item||!row.clientWidth||animating)return;
  const to=target(row,item);
  if(Math.abs(to-row.scrollLeft)>1)row.scrollLeft=to;
 };
 const tick=(now:number)=>{
  const item=anchor();
  if(!item||!row.clientWidth){animating=false;return;}
  const t=duration?Math.min(1,Math.max(0,(now-start)/duration)):1;
  row.scrollLeft=from+(target(row,item)-from)*(1-Math.pow(1-t,3));
  if(t<1)frame=requestAnimationFrame(tick);
  else{animating=false;settle();}
 };
 if(animating)frame=requestAnimationFrame(tick);else settle();
 const observer=new ResizeObserver(settle);
 observer.observe(row);
 for(const child of row.children)observer.observe(child);
 row.addEventListener("scrollend",settle);
 return ()=>{cancelAnimationFrame(frame);observer.disconnect();row.removeEventListener("scrollend",settle);};
}

export const dataGeometry:HomeLayoutGeometry={
 ...classicGeometry,
 markSelectionMoving:()=>{},
 observeSelection:observeDataSelection,
 revealFocus:(node,point)=>{
  if(point.zone==="cover"){
   const row=node.closest<HTMLElement>(".morph-data-carousel");
   // See all has no selected-game change, so explicitly reveal the end.
   if(row&&node.classList.contains("morph-data-seeall"))row.scrollLeft=target(row,node);
   return;
  }
  if(node.closest(".morph-data-card"))return;
  classicGeometry.revealFocus(node,point);
 }
};
