// Home's custom gesture router must never consume events from Steam's native
// menus, Decky dialogs, or any other UI layered above the patched Home route.
// Use the actual DOM event path and paint hit, not a rectangle under a modal.
const FOREIGN_LAYER='[role="dialog"],[aria-modal="true"],[role="menu"],[class*="ModalPosition"],[class*="ModalOverlay"],[class*="ContextMenu"],[class*="QuickAccess"]';
const OWN_LAYER='.morph-shot-viewer,.morph-color-picker-layer,.morph-sort-panel';

export function ownsHomeTarget(home:HTMLElement,target:EventTarget|null):boolean {
 const node=target as Node|null;
 if(!home.isConnected||!node||typeof node.nodeType!=="number"||!home.contains(node))return false;
 const element=node.nodeType===1?node as Element:node.parentElement;
 if(!element)return false;
 // Only Morph's own three in-tree dialogs are eligible; a foreign portal
 // mounted inside Home still belongs to Steam/Decky.
 for(let layer=element.closest(FOREIGN_LAYER);layer&&home.contains(layer);layer=layer.parentElement?.closest(FOREIGN_LAYER)??null){
  if(!layer.matches(OWN_LAYER))return false;
 }
 return true;
}

export function ownsHomePoint(home:HTMLElement,x:number,y:number):boolean {
 return ownsHomeTarget(home,home.ownerDocument.elementFromPoint(x,y));
}

export function bindHomeTouchListeners(home:HTMLElement,listeners:readonly (readonly [string,EventListener])[],abandon:()=>void):()=>void {
 const guarded=listeners.map(([name,listener])=>{
  const handle:EventListener=(event)=>{
   // The custom router is bound to Home, never to window/document. A
   // pointer captured by a Home child may nevertheless end over a newly
   // opened native layer, so also check the actual topmost pixel.
   if(!ownsHomeTarget(home,event.target)){abandon();return;}
   if(name!=="pointercancel"&&name!=="touchcancel"){
    const touch=(event as TouchEvent).changedTouches;
    const mouse=event as MouseEvent;
    const points=touch?Array.from(touch):name==="click"&&mouse.detail===0?[]:[mouse];
    if(points.some(p=>!ownsHomePoint(home,p.clientX,p.clientY))){abandon();return;}
   }
   listener(event);
  };
  home.addEventListener(name,handle,{capture:true,passive:false});
  return [name,handle] as const;
 });
 return ()=>{for(const [name,handle] of guarded)home.removeEventListener(name,handle,true);};
}
