import {useEffect,useRef,useState,Component,type RefObject} from "react";
import type {AppearancePreviewProps} from "./layouts/appearancePreviewTypes";
import {useMotion} from "./motion";
import type {Motion} from "./motionCore";

type Props=Pick<AppearancePreviewProps,"view"|"setView"|"games"|"art"|"button"|"draft">&{
 m:Motion;auto:boolean;replay:number;transition:number
};
export function MotionPreview({view,setView,games,art,button,draft,m,auto,replay,transition}:Props){
 const ref=useRef<HTMLDivElement>(null);
 const [step,setStep]=useState(0);
 const vertical=view==="library";
 const count=Math.min(games.length,vertical?14:7);
 const index=step%Math.max(1,count),current=games[index];
 useEffect(()=>{
  if(!m.enabled||!auto||count<2||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  const timer=setInterval(()=>setStep(n=>n+1),Math.max(1400,m.duration+500));
  return ()=>clearInterval(timer);
 },[auto,count,m.duration,m.enabled]);
 useMotion(ref,m,vertical?"grid":"home",index,current?.id,count,replay,transition);
 return <section className="morph-appearance-preview-section">
  <h2>Animations · {m.enabled?"Live preview":"Custom motion off"}</h2>
  <div className="morph-appearance-preview">
   <div className="morph-appearance-preview-nav">{button(50,"Home",()=>setView("home"),"Preview Home",vertical?"":"chosen")}{button(51,"Library",()=>setView("library"),"Preview Library",vertical?"chosen":"")}</div>
   <div className="motion-stage" ref={ref}>
    {current&&<div className="motion-bg" key={current.id}>{art(current,"wide")}</div>}
    <div className={"motion-row"+(vertical?" vertical":"")}>
     {games.slice(0,count).map((g,i)=><div key={g.id} className={"motion-art"+(i===index?" current":"")} style={vertical?undefined:{transform:"translateX("+(-Math.max(index-1,0)*115)+"%)"}}>{art(g,"poster")}</div>)}
    </div>
    <strong className="motion-name">{current?.title??"No games available"}</strong>
   </div>
  </div>
 </section>;
}

// Capture only artwork before React removes the outgoing screen. Never clone controls or focus targets.
type ExitProps={host:RefObject<HTMLElement|null>;page:string;m?:Motion};
export class MotionExit extends Component<ExitProps>{
 render(){return null;}
 getSnapshotBeforeUpdate(old:ExitProps){
  const host=old.host.current,m=old.m;
  if(!host||old.page===this.props.page||!old.page||!this.props.page||!m?.enabled||!m.fadeOut||matchMedia("(prefers-reduced-motion: reduce)").matches)return null;
  const root=host.getBoundingClientRect();
  const layer=document.createElement("div");
  layer.style.cssText="position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:3";
  layer.setAttribute("aria-hidden","true");
  const nodes=host.querySelectorAll<HTMLImageElement>(".morph-main [data-motion-card] img");
  for(const node of nodes){
   const r=node.getBoundingClientRect();
   if(!node.complete||!r.width||r.right<root.left||r.left>root.right||r.bottom<root.top||r.top>root.bottom)continue;
   const img=new Image();img.src=node.currentSrc||node.src;img.alt="";
   img.style.cssText="position:absolute;object-fit:cover;left:"+(r.left-root.left)+"px;top:"+(r.top-root.top)+"px;width:"+r.width+"px;height:"+r.height+"px";
   layer.append(img);
   if(layer.childElementCount>=24)break;
  }
  return layer;
 }
 componentDidUpdate(old:ExitProps,_state:unknown,layer?:HTMLDivElement|null){
  if(!layer||!old.m)return;
  old.host.current?.append(layer);
  const a=layer.animate([{opacity:1},{opacity:0}],{duration:old.m.fadeDuration});
  a.onfinish=a.oncancel=()=>layer.remove();
 }
}
