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
 const text=box.firstElementChild as HTMLElement|null;
 if(!text)return;
 let animation:Animation|undefined;
 const draw=()=>{
  animation?.cancel();
  const distance=text.offsetWidth-box.clientWidth;
  if(distance<=0)return;
  const travel=1000*distance/Math.max(30,box.clientWidth*.14);
  const duration=travel+2200;
  animation=text.animate([
   {transform:"translateX(0)",offset:0},
   {transform:"translateX(0)",offset:1300/duration},
   {transform:"translateX(-"+distance+"px)",offset:1-900/duration},
   {transform:"translateX(-"+distance+"px)",offset:1}
  ],{duration,iterations:Infinity,direction:"alternate"});
 };
 const observer=new ResizeObserver(draw);
 observer.observe(box);
 observer.observe(text);
 return ()=>{observer.disconnect();animation?.cancel();};
}
