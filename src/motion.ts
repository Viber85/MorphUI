import {useLayoutEffect,useRef,type RefObject} from "react";
import {easing,mask,type Motion} from "./motionCore";

const reduced=()=>window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const rowSelector=".morph-carousel,.morph-grid,.morph-feature-selector,.morph-ribbon-row,.motion-row";
const cardSelector=".morph-carousel-card,.morph-tile,.motion-art";
export const motionCSS=`
.morph-home .morph-motion-controls>div{display:flex;gap:6px;margin:6px 0}
.morph-home .morph-motion-controls>div>*{flex:1;min-width:0;font-size:.88em}
.morph-home .morph-motion-controls>section{margin:8px 0}
.morph-home .morph-motion-controls section .morph-card-skew-toggle{justify-content:space-between;gap:12px;width:100%;margin-top:5px}
.morph-home .morph-motion-controls section .morph-card-skew-toggle strong{color:var(--morph-accent)}
.morph-home .motion-stage{position:relative;flex:1;overflow:hidden;isolation:isolate;display:flex;flex-direction:column;justify-content:center;gap:6%;text-align:center}
.morph-home .motion-stage .motion-bg{position:absolute;inset:0;opacity:.25;z-index:-1;overflow:hidden}
.morph-home .motion-bg img{width:100%;height:100%;object-fit:cover!important;filter:blur(8px)}
.morph-home .motion-row{display:flex;align-items:center;height:60%;gap:3%;padding-inline:3%}
.morph-home .motion-row.vertical{display:grid;grid-template-rows:repeat(2,minmax(0,1fr));grid-template-columns:repeat(7,1fr);height:75%;gap:6% 2%}
.morph-home .motion-art{height:90%;aspect-ratio:2/3;min-height:0;overflow:hidden;border-radius:4px;flex-shrink:0}
.morph-home .vertical .motion-art{width:100%;height:auto;max-height:100%}
.morph-home .motion-art img{width:100%;height:100%;object-fit:cover!important}
.morph-home .motion-art.current{outline:2px solid var(--morph-accent,#e52561)}
.morph-home [data-motion-row]{mask-image:var(--motion-mask)!important;-webkit-mask-image:var(--motion-mask)!important}
.morph-home .morph-carousel[data-motion-row] .morph-cover{transform-origin:50% 12%}
.morph-home .morph-grid[data-motion-row] .morph-tile[data-motion-card="active"]{z-index:2}
.morph-home [data-motion-row],.morph-home [data-motion-row] :is(.morph-carousel-card,.morph-tile,.motion-art){
 transition-duration:var(--motion-duration)!important;transition-timing-function:var(--motion-ease)!important}
.morph-home [data-motion-row] [data-motion-card]{scale:var(--motion-scale);rotate:var(--motion-rotate);translate:var(--motion-offset);opacity:var(--motion-opacity);filter:var(--motion-filter);
 transition-property:transform,width,height,left,top,opacity,scale,rotate,translate,filter!important;
 transition-duration:var(--motion-duration),var(--motion-duration),var(--motion-duration),var(--motion-duration),var(--motion-duration),var(--motion-fade),var(--motion-duration),var(--motion-duration),var(--motion-duration),var(--motion-duration)!important}
.morph-home [data-motion-card="parallax"] img:first-of-type{scale:1.16;translate:var(--motion-pan);transition:translate var(--motion-duration) var(--motion-ease)}
.morph-home [data-motion-card="active"] img:first-of-type{translate:0;transition:translate var(--motion-duration) var(--motion-ease),scale var(--motion-duration)}
`;
function animate(el:HTMLElement,frames:Keyframe[],duration:number,id:string,delay=0,curve="ease-out"){
 el.getAnimations().filter(a=>a.id===id).forEach(a=>a.cancel());
 if(!duration||reduced())return;
 const a=el.animate(frames,{duration,delay,easing:curve,fill:"backwards",id});
 return a;
}
export function transition(el:HTMLElement,m:Motion,back=false){
 const p=m.screenIntensity/100;
 const f:Keyframe[]=[{opacity:0},{translate:(back?-1:1)*p*75+"% 0",opacity:0},{scale:1+p*.3},{filter:"blur("+p*20+"px)",opacity:0},{clipPath:"inset(0 100% 0 0)"},{opacity:0,scale:1+p*.2}];
 return animate(el,[f[m.screen],{opacity:1,translate:"0 0",scale:1,filter:"none",clipPath:"inset(0)"}],m.screenDuration,"morph-screen");
}
export function useMotion(root:RefObject<HTMLElement|null>,m:Motion|undefined,page:string,index:number,identity:unknown,rows=0,replay=0,test=0){
 const last=useRef({page:"",index:-1,identity:null as unknown,replay:0,test:0});
 const hero=useRef<HTMLImageElement|null>(null);
 const active=!!m?.enabled&&!!page;
 useLayoutEffect(()=>{
  const host=root.current;
  if(!host||!active||!m||reduced())return;
  const prev=last.current,entry=page!==prev.page,changed=identity!==prev.identity||index!==prev.index;
  const vertical=page==="grid",preview=host.classList.contains("motion-stage");
  const content=preview?host:host.querySelector<HTMLElement>(".morph-main");
  if(!content)return;
  const row=content.querySelector<HTMLElement>(rowSelector);
  if((entry&&prev.page)||test!==prev.test)transition(content,m,page==="home"||prev.page==="detail");
  if(row){
   row.dataset.motionRow="";
   const css=row.style;
   css.setProperty("--motion-duration",m.duration+"ms");
   css.setProperty("--motion-ease",easing(m));
   css.setProperty("--motion-mask",mask(m,vertical));
   css.setProperty("--motion-fade",m.fadeDuration+"ms");
   const p=m.intensity/100,mode=m.mode;
   const targets=Array.from(row.querySelectorAll<HTMLElement>(cardSelector));
   const previous=row.querySelectorAll<HTMLElement>("[data-motion-card]");
   for(const node of previous)if(!vertical&&!preview&&Math.abs(Number(node.dataset.motionIndex)-index)>12)node.removeAttribute("data-motion-card");
   targets.forEach((card,j)=>{
    if(!vertical&&!preview&&Math.abs(j-index)>12&&targets.length>30)return;
    if(card.hasAttribute("data-offstage")){card.removeAttribute("data-motion-card");return;}
    const i=Number(card.dataset.morphIndex??card.querySelector<HTMLElement>('[data-morph-zone="cover"]')?.dataset.morphIndex??j);
    card.dataset.motionIndex=String(i);
    const n=i-index,a=Math.abs(n),sign=Math.sign(n),selected=n===0;
    if(!vertical&&!preview&&a>12&&!card.hasAttribute("data-motion-card"))return;
    if(!vertical&&a>14){card.removeAttribute("data-motion-card");return;}
    const axis=vertical?Math.floor(i/7)-Math.floor(index/7):n;
    const distance=Math.min(3,Math.abs(axis));
    const dim=m.focus&&!selected?m.opacity/100:1;
    const value=selected?m.scale/100+(mode===6?.08*p:0):1-(mode===6?.23:mode===7?.18:mode===2?.12:0)*p;
    const offset=mode===5?-Math.sign(axis)*distance*27*p:0;
    const set=(key:string,v:string)=>card.style.setProperty("--motion-"+key,v);
    card.dataset.motionCard=selected?"active":mode===4?"parallax":"side";
    set("scale",String(value));
    set("rotate",mode===2?(vertical?"x ":"y ")+(-Math.sign(axis)*45*p)+"deg":mode===5?sign*4*p+"deg":"0deg");
    set("offset",vertical?"0 "+offset+"%":offset+"% 0");
    set("opacity",String(dim*(mode===7&&!selected?1-.24*p:1)));
    set("filter",mode===7&&!selected?"blur("+2*p+"px)":"none");
    set("pan",vertical?"0 "+(-sign*6*p)+"%":(-sign*6*p)+"% 0");
    if(a>10&&!vertical)return;
    const delay=m.stagger?Math.min(a,6)*m.staggerDelay:0;
    if(replay!==prev.replay){
     const keyframes=[{opacity:dim},{opacity:m.fadeOut?0:dim,offset:.45},{opacity:m.fadeIn?0:dim,offset:.55},{opacity:dim}];
     animate(card,keyframes,m.fadeDuration*2,"morph-enter",delay);
    }else if(entry&&m.fadeIn)animate(card,[{opacity:0},{opacity:dim}],m.fadeDuration,"morph-enter",delay);
    else if(changed){
     card.getAnimations().filter(a=>a.id==="morph-enter").forEach(a=>a.cancel());
     if(mode===3)animate(card,[{translate:"0 0"},{translate:vertical?(-12*p)+"% 0":"0 "+(-12*p)+"%"},{translate:"0 0"}],m.duration,"morph-wave",Math.min(a,4)*m.duration*.09);
     if(m.cross&&(selected||i===prev.index))animate(card,[{opacity:selected?.12:1},{opacity:dim}],m.fadeDuration,"morph-focus");
    }
   });
  }
  if(changed||entry){
   if(m.textFade)content.querySelectorAll<HTMLElement>("h1,.morph-data-name,.morph-toolbar strong,.motion-name,.morph-grid-row .morph-focused .morph-tile-info").forEach(el=>animate(el,[{opacity:0},{opacity:1}],m.textDuration,"morph-title"));
   const image=host.querySelector<HTMLImageElement>(preview?".motion-bg img:not([data-motion-old])":"img.morph-hero:not([data-motion-old])");
   const old=hero.current;
   hero.current=image;
   if(m.bgFade&&image&&old&&old!==image&&old.complete&&m.bgDuration){
    const ghost=old.cloneNode(false) as HTMLImageElement;
    ghost.alt="";ghost.style.pointerEvents="none";ghost.dataset.motionOld="";
    image.after(ghost);
    const fade=()=>{const a=animate(ghost,[{opacity:1},{opacity:0}],m.bgDuration,"morph-bg");if(a)a.onfinish=()=>ghost.remove();else ghost.remove();};
    if(image.complete)fade();else image.addEventListener("load",fade,{once:true});
    const timer=window.setTimeout(()=>ghost.remove(),m.bgDuration+1500);
    last.current={page,index,identity,replay,test};
    return ()=>{clearTimeout(timer);image.removeEventListener("load",fade);ghost.remove();};
   }
  }
  last.current={page,index,identity,replay,test};
 },[root,m,page,index,identity,rows,replay,test,active]);
 useLayoutEffect(()=>{
  const host=root.current;
  return ()=>{
   host?.querySelectorAll("[data-motion-card]").forEach(el=>el.removeAttribute("data-motion-card"));
   host?.querySelectorAll<HTMLElement>("[data-motion-row]").forEach(el=>{
    el.removeAttribute("data-motion-row");
    for(const k of ["duration","ease","mask","fade"])el.style.removeProperty("--motion-"+k);
   });
   if(!active)last.current.page="";
  };
 },[active,page,root]);
}
