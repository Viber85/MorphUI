import {integrationMove,railStep,type Point,type Direction} from "../navigation.ts";
import {gridMove} from "../libraryGrid.ts";
import {gridRenderRows} from "../libraryViewport.ts";

// These transitions belong to shared pages, not to a selectable Home layout.
export function downloadsMove(p:Point,d:Direction,rows:number[][]):Point|null{
 if(p.zone==="rail")return d==="right"?{zone:"integration",index:0}:railStep(p.index,d);
 if(p.zone!=="integration")return null;
 const y=rows.findIndex(row=>row.includes(p.index));
 if(y<0)return {zone:"integration",index:0};
 const x=rows[y].indexOf(p.index);
 if(d==="left"&&!x)return {zone:"rail",index:4};
 const row=rows[y+(d==="up"?-1:d==="down"?1:0)];
 if(!row)return p;
 const col=d==="left"?x-1:d==="right"?x+1:x;
 return {zone:"integration",index:row[Math.min(col,row.length-1)]};
}

export function morphMove(p:Point,d:Direction):Point|null{
 const order=[3,4,0,1,2,5];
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
