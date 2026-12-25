// The grid viewport is independent of card shape, card size and rail width.
// Count partially visible rows too, and keep a small buffer on both sides.
export function gridRowsInView(step:number,height:number):number{
 return step>0&&height>0?Math.max(1,Math.ceil(height/step)+1):1;
}
export function gridRenderRows(topRow:number,visibleRows:number,totalRows:number):number[]{
 if(totalRows<=0)return [];
 const top=Math.max(0,Math.min(totalRows-1,Math.floor(topRow)));
 const start=Math.max(0,top-2);
 const end=Math.min(totalRows,top+Math.max(1,visibleRows)+2);
 return Array.from({length:end-start},(_,i)=>start+i);
}
// Keep the entire focused tile above the small fade zone, even when 3+ rows
// fit or the scroll position is between row boundaries after a touch gesture.
export function gridRowScrollTarget(row:number,step:number,scrollTop:number,height:number,fade:number):number{
 if(step<=0||height<=0)return scrollTop;
 const top=Math.max(0,row)*step;
 const usableHeight=Math.max(1,height-Math.max(0,fade));
 if(top<scrollTop-.5)return top;
 const bottom=top+step;
 if(bottom>scrollTop+usableHeight+.5)return Math.max(0,Math.min(top,bottom-usableHeight));
 return scrollTop;
}
