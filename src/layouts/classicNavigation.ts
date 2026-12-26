import {nextPoint,statusAbove,type Counts,type Point} from "../navigation.ts";
import type {HomeLayoutNavigation,HomeNavigationState} from "./homeLayoutNavigation";

export function classicCounts(state:HomeNavigationState):Counts{
 return {...state.shared,transfer:state.hasTransfer?2:0,cover:state.visibleCount+1,
  action:state.hasSelection?4:0,timing:state.hasSelection?1:0,media:state.hasSelection?3:0};
}

// Actual viewport bounds include animated card widths, scrolling and the See all control.
export function statusAboveClassicCover(root:HTMLElement|null,index:number,visibleCount:number):number|undefined{
 const tile=root?.querySelector<HTMLElement>('[data-morph-zone="cover"][data-morph-index="'+index+'"]');
 if(!tile||!root)return;
 const card=tile.closest(".morph-cover")??tile;
 const bounds=card.getBoundingClientRect();
 const next=card.nextElementSibling;
 const last=index===visibleCount||!next||next.getBoundingClientRect().right>card.parentElement!.getBoundingClientRect().right+1;
 const centers=Array.from(root.querySelectorAll('[data-morph-zone="status"]'),el=>{
  const rect=el.getBoundingClientRect();
  return rect.left+rect.width/2;
 });
 return statusAbove(bounds.left+bounds.width/2,last,centers);
}

const selectedCover=(state:HomeNavigationState):Point=>({zone:"cover",index:state.selectedIndex});

export const classicNavigation:HomeLayoutNavigation={
 move:(point,direction,state,root,memory)=>{
  const above=point.zone==="cover"&&direction==="up"?statusAboveClassicCover(root,point.index,state.visibleCount):undefined;
  return point.zone==="status"&&direction==="down"&&!state.library&&memory?.index===state.visibleCount
   ?memory:nextPoint(point,direction,classicCounts(state),state.selectedIndex,state.activeFilter,above);
 },
 afterMove:(memory,from,to)=>to.zone==="status"&&from.zone!=="status"?(from.zone==="cover"?from:null):memory,
 preferred:selectedCover,
 restore:(requested,state)=>requested.zone==="cover"&&!state.visibleCount?{zone:"filter",index:state.activeFilter}:
  requested.index===-1?selectedCover(state):requested,
 transferEntry:()=>({zone:"transfer",index:0}),
 transferReturn:selectedCover,
 tabChange:(from,tab,hasGame)=>{
  if(from.zone==="filter"||!hasGame)return {point:{zone:"filter",index:tab},selectFirst:false};
  if(from.zone==="cover"||from.zone==="transfer"||from.zone==="action"||from.zone==="timing"||from.zone==="media"){
   return {point:{zone:"cover",index:0},selectFirst:true};
  }
  return null;
 }
};
