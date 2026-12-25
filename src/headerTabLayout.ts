/** Choose the screen center whenever the menu fits there. On a smaller
 * viewport move only as far as required to clear the left rail and tray. */
export function centeredTabPosition(screenCenter:number,left:number,right:number,menuWidth:number):number{
 const available=Math.max(0,right-left);
 const half=Math.min(Math.max(0,menuWidth),available)/2;
 return Math.min(right-half,Math.max(left+half,screenCenter));
}
