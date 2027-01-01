import {tabLineStart} from "./tabLineMotion.ts";

// The animation belongs only to this Home instance. Cancelling restores
// Steam's own visibility, including any changes made while Home was active.
export function bindHomeFooter(home:HTMLElement, basicFooter:string){
 const doc=home.ownerDocument;
 let hidden:Animation[]=[];
 let active=false;
 const restore=()=>{
  hidden.forEach(a=>a.cancel());
  hidden=[];
 };
 const sync=()=>{
  restore();
  if(!active||!basicFooter)return;
  for(const el of Array.from(doc.getElementsByClassName(basicFooter))){
   if(el.contains(home)||!el.animate)continue;
   hidden.push(el.animate([{visibility:"hidden"},{visibility:"hidden"}],{duration:1,fill:"both"}));
  }
 };
 const footerObserver=new MutationObserver(records=>{
  if(records.some(r=>Array.from(r.addedNodes).some(n=>n instanceof Element&&
    (n.classList.contains(basicFooter)||n.getElementsByClassName(basicFooter).length))))sync();
 });
 const focus=()=>{
  const next=!!home.querySelector(".morph-focused, :focus-within");
  if(next===active)return;
  active=next;
  footerObserver.disconnect();
  if(active&&basicFooter)footerObserver.observe(doc.body,{childList:true,subtree:true});
  home.classList.toggle("morph-active-home",active);
  sync();
 };
 const observer=new MutationObserver(focus);
 observer.observe(home,{attributes:true,attributeFilter:["class"],subtree:true,childList:true});
 home.addEventListener("focusin",focus);
 home.addEventListener("focusout",focus);
 focus();
 return ()=>{
  observer.disconnect();
  footerObserver.disconnect();
  home.removeEventListener("focusin",focus);
  home.removeEventListener("focusout",focus);
  restore();
  home.classList.remove("morph-active-home");
 };
}

export function animateTitle(box:HTMLElement){
 const text=box.firstElementChild;
 if(!text)return;
 let frame=0, timer=0, disposed=false;
 const cancel=()=>{
  cancelAnimationFrame(frame);
  window.clearTimeout(timer);
 };
 const measure=()=>{
  if(disposed)return;
  cancel();
  box.scrollLeft=0;
  const width=box.clientWidth;
  const distance=box.scrollWidth-width;
  if(!width||distance<=1)return;
  const duration=1000*distance/Math.max(32,width*.15);
  const move=(forward:boolean)=>{
   const start=performance.now();
   const step=(now:number)=>{
    if(disposed)return;
    const t=Math.max(0,Math.min(1,(now-start)/duration));
    box.scrollLeft=distance*(forward?t:1-t);
    if(t<1)frame=requestAnimationFrame(step);
    else timer=window.setTimeout(()=>move(!forward),1100);
   };
   frame=requestAnimationFrame(step);
  };
  timer=window.setTimeout(()=>move(true),850);
 };
 const observer=new ResizeObserver(measure);
 observer.observe(box);
 observer.observe(text);
 measure();
 return ()=>{disposed=true;observer.disconnect();cancel();box.scrollLeft=0;};
}

// Both posters change width during a selection. Follow the actual tile bounds,
// including when the sidebar changes width or a held direction interrupts a move.
export function trackSelection(row:HTMLElement,tile:HTMLElement){
 const inset=parseFloat(getComputedStyle(row).paddingLeft);
 const duration=parseFloat(row.style.getPropertyValue("--motion-duration"))||0;
 const start=performance.now();
 let frame=0;
 const reveal=()=>{
  // Measure the animated bounds together, without rounding each offset.
  const viewport=row.getBoundingClientRect();
  const cover=tile.getBoundingClientRect();
  const dx=Math.max(cover.right-viewport.right+inset,
                    Math.min(0,cover.left-viewport.left-inset));
  if(Math.abs(dx)<=.75)return;
  const remaining=duration-(performance.now()-start);
  if(remaining>16){
   if(!frame)frame=requestAnimationFrame(()=>{
    frame=0;
    row.scrollLeft+=dx*Math.min(1,48/remaining);
    reveal();
   });
  }else row.scrollLeft+=dx;
 };
 const observer=new ResizeObserver(reveal);
 observer.observe(tile);
 observer.observe(row);
 reveal();
 const finish=()=>{
  row.classList.remove("morph-moving");
  reveal();
 };
 // Steam can scroll the focused tile flush against the edge after resizing.
 const settleUntil=performance.now()+Math.max(550,duration+100);
 const settle=()=>{if(performance.now()<settleUntil&&tile.querySelector(".morph-focused,:focus-visible"))reveal();};
 row.addEventListener("scrollend",settle);
 const timer=window.setTimeout(finish,duration?duration+45:210);
 return ()=>{
  observer.disconnect();
  cancelAnimationFrame(frame);
  row.removeEventListener("scrollend",settle);
  window.clearTimeout(timer);
 };
}

// One persistent line per menu lets CSS retarget the current transition
// even when the user holds the D-pad or skips directly to Power.
export function bindMenuLine(menu:HTMLElement){
 const line=menu.querySelector<HTMLElement>(".morph-indicator")!;
 const vertical=menu.classList.contains("morph-rail");
 let pressed:HTMLElement|null=null;
 let colorTarget:HTMLElement|null=null;
 let releaseTimer=0;
 const update=()=>{
  const item=pressed??menu.querySelector<HTMLElement>(".morph-control.morph-focused, .morph-control:focus-visible")
    ??menu.querySelector<HTMLElement>(".morph-active");
  line.hidden=!item;
  if(vertical&&colorTarget!==item){
   colorTarget?.removeAttribute("data-morph-line-target");
   colorTarget=item;
   colorTarget?.setAttribute("data-morph-line-target","");
  }
  if(!item)return;
  if(vertical){
   line.style.transform="translateY("+(item.offsetTop+item.offsetHeight/2)+"px) translateY(-50%)";
  }else{
   line.style.transform="translateX("+item.offsetLeft+"px)";
   line.style.width=item.offsetWidth+"px";
  }
 };
 const reset=()=>{
  window.clearTimeout(releaseTimer);
  pressed=null;
  line.style.removeProperty("transition");
  update();
 };
 const press=(e:PointerEvent)=>{
  if(!e.isPrimary||e.button!==0||!(e.target instanceof Element))return;
  const item=e.target.closest<HTMLElement>(".morph-control");
  if(!item||!menu.contains(item))return;
  window.clearTimeout(releaseTimer);
  pressed=item;
  line.style.transition="none";
  update();
 };
 const release=()=>{if(pressed)releaseTimer=window.setTimeout(reset,180);};
 if(vertical){
  menu.addEventListener("pointerdown",press,true);
  window.addEventListener("pointerup",release,true);
  window.addEventListener("pointercancel",reset,true);
  window.addEventListener("blur",reset);
 }
 const resize=new ResizeObserver(update);
 resize.observe(menu);
 const mutation=new MutationObserver(update);
 for(const item of menu.querySelectorAll(".morph-control")){
  mutation.observe(item,{attributes:true,attributeFilter:["class"]});
  resize.observe(item);
 }
 menu.addEventListener("focusin",update);
 menu.addEventListener("focusout",update);
 update();
 return ()=>{
  window.clearTimeout(releaseTimer);
  menu.removeEventListener("pointerdown",press,true);
  window.removeEventListener("pointerup",release,true);
  window.removeEventListener("pointercancel",reset,true);
  window.removeEventListener("blur",reset);
  line.style.removeProperty("transition");
  colorTarget?.removeAttribute("data-morph-line-target");
  mutation.disconnect();
  resize.disconnect();
  menu.removeEventListener("focusin",update);
  menu.removeEventListener("focusout",update);
 };
}

// The underline belongs to the actual tab. Animate from the previous visible
// position to the new tab, including rapid changes during an active animation.
// Once the animation ends no absolute coordinates remain to drift on resize.
export function bindTabLine(menu:HTMLElement){
 let current:HTMLElement|null=null;
 let running:Animation|undefined;
 let bounds:{left:number;width:number}|undefined;
 const cancel=()=>{running?.cancel();running=undefined;};
 const anchor=()=>current?.parentElement?.getBoundingClientRect();
 const onResize=()=>{
  const next=anchor();
  if(next&&bounds&&(Math.abs(next.left-bounds.left)>.25||Math.abs(next.width-bounds.width)>.25))cancel();
  bounds=next;
 };
 const resize=new ResizeObserver(onResize);
 resize.observe(menu);
 if(menu.parentElement)resize.observe(menu.parentElement);
 const update=()=>{
  const next=menu.querySelector<HTMLElement>(".morph-tab-target>.morph-tab-line");
  if(next===current)return;
  // Visibility does not affect the old line's rect; if a slide was in progress
  // this reads the interpolated position, avoiding a jump on repeated presses.
  const from=current?.isConnected?current.getBoundingClientRect():undefined;
  if(current?.parentElement)resize.unobserve(current.parentElement);
  cancel();current=next;bounds=anchor();
  if(!current)return;
  if(current.parentElement)resize.observe(current.parentElement);
  if(!from||window.matchMedia("(prefers-reduced-motion: reduce)").matches||!current.animate)return;
  const to=current.getBoundingClientRect();
  const start=tabLineStart(from,to,parseFloat(getComputedStyle(current).width));
  if(start)running=current.animate([{transform:start},{transform:"translateX(0px) scaleX(1)"}],{
   duration:155,easing:"cubic-bezier(.22,1,.36,1)"
  });
 };
 const mutation=new MutationObserver(update);
 mutation.observe(menu,{subtree:true,childList:true,attributes:true,attributeFilter:["class"]});
 update();
 return ()=>{mutation.disconnect();resize.disconnect();cancel();};
}
