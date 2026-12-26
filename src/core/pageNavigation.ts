import {integrationMove,type Point,type Direction} from "../navigation.ts";
import {gridMove} from "../libraryGrid.ts";
import {gridRenderRows} from "../libraryViewport.ts";

// These transitions belong to shared pages, not to a selectable Home layout.
export function downloadsMove(p:Point,d:Direction,rowCount:number):Point|null{
 let target:Point|null=null;const last=rowCount*3-1;
 if(p.zone==="rail"){if(d==="right"&&last>=0)target={zone:"integration",index:0};else if(d==="up"&&p.index>0||d==="down"&&p.index<7)target={zone:"rail",index:p.index+(d==="up"?-1:1)};}
 else if(p.zone==="integration"){if(d==="left"&&p.index%3===0)target={zone:"rail",index:4};else if(d==="right"&&p.index%3<2)target={zone:"integration",index:Math.min(last,p.index+1)};else if(d==="left"&&p.index>0)target={zone:"integration",index:p.index-1};else if(d==="up"||d==="down")target={zone:"integration",index:d==="up"?(p.index>=3?p.index-3:p.index):(p.index+3<=last?p.index+3:p.index)};}
 return target;
}

export function morphMove(p:Point,d:Direction):Point|null{
 const order=[3,4,0,1,2];
 const pos=order.indexOf(p.index);
 return p.zone==="rail"&&d==="right"?{zone:"integration",index:3}:p.zone==="integration"&&(d==="up"||d==="down")&&pos>=0?{zone:"integration",index:order[Math.max(0,Math.min(order.length-1,pos+(d==="up"?-1:1)))]}:integrationMove(p,d);
}

type GridNavigationState={count:number;cursor:number;tab:number;letters:number[];currentLetter:number;topRow:number;rowsInView:number};
export type GridMoveResult={kind:"jump";index:number}|{kind:"focus";point:Point}|{kind:"stay"};

// An unmounted (virtualized) card is selected first, then the host restores native focus.
export function libraryMove(p:Point,d:Direction,state:GridNavigationState):GridMoveResult|null{
 const dest=gridMove(p,d,state.count,state.cursor,state.tab,state.letters,state.currentLetter);
 if(!dest)return null;
 if(dest.zone==="cover"&&!gridRenderRows(state.topRow,state.rowsInView,Math.ceil(state.count/7)).includes(Math.floor(dest.index/7)))return {kind:"jump",index:dest.index};
 if(dest.zone!==p.zone||dest.index!==p.index)return {kind:"focus",point:dest};
 return {kind:"stay"};
}
