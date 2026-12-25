export type HorizontalBounds={left:number;width:number};
/** Convert rendered bounds into the local transform of the new tab line. */
export function tabLineStart(from:HorizontalBounds,to:HorizontalBounds,localWidth:number):string|undefined{
 if(![from.left,from.width,to.left,to.width,localWidth].every(Number.isFinite)||from.width<=0||to.width<=0||localWidth<=0)return;
 const scale=to.width/localWidth;
 const x=(from.left-to.left)/scale;
 const sx=from.width/to.width;
 if(Math.abs(x)<.1&&Math.abs(sx-1)<.001)return;
 return "translateX("+x+"px) scaleX("+sx+")";
}
