/** Choose the screen center whenever the menu fits there. On a smaller
 * viewport move only as far as required to clear the left rail and tray. */
export function centeredTabPosition(screenCenter:number,left:number,right:number,menuWidth:number):number{
 const available=Math.max(0,right-left);
 const half=Math.min(Math.max(0,menuWidth),available)/2;
 return Math.min(right-half,Math.max(left+half,screenCenter));
}

/** Home keeps the physical screen midpoint when possible. A large tab
 * collection scrolls inside a symmetric width rather than shifting left. */
export function homeTabBounds(screenCenter:number,left:number,right:number):{center:number;maxWidth:number}{
 const available=Math.max(0,right-left);
 if(screenCenter<=left||screenCenter>=right)return {center:(left+right)/2,maxWidth:available};
 return {center:screenCenter,maxWidth:Math.min(available,2*Math.min(screenCenter-left,right-screenCenter))};
}
