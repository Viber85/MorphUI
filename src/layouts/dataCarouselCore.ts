// The selected card's start is the preferred anchor. Clamp to the real end of
// the strip (including See all) so the final viewport never runs out of cards.
export function dataScrollTarget(itemStart:number,inset:number,contentWidth:number,viewportWidth:number){
 return Math.max(0,Math.min(Math.max(0,contentWidth-viewportWidth),itemStart-inset));
}

// Touch swipes select logical items, including See all, without wrapping.
export function dataSwipeIndex(current:number,delta:number,cardWidth:number,count:number){
 if(Math.abs(delta)<24)return Math.max(0,Math.min(count,current));
 const steps=Math.max(1,Math.round(Math.abs(delta)/Math.max(1,cardWidth)));
 return Math.max(0,Math.min(count,current+(delta>0?steps:-steps)));
}
