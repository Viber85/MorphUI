import { useEffect,useMemo,useRef,useState, type ReactNode } from "react";
import { Focusable,GamepadButton,getGamepadNavigationTrees,Navigation,type GamepadEvent } from "@decky/ui";
import { MdHome,MdLibraryBooks,MdSettings,MdPlayArrow,MdInfoOutline } from "react-icons/md";
import {getLibraryGames,heroCandidates,heroFallbackCandidates,posterCandidates,play,openDetails,type LibraryGame} from "./steam";
import {takeNativeGamepadFocus,type SteamFocusTree} from "./nativeGamepadFocusCore";
import {nextPoint,type Point,type Direction,type Counts} from "./navigation";
import {HOME_CSS} from "./homeStyle";

const FILTERS=["All Games","Installed","Steam"] as const;
let rememberedId:number|undefined;
let rememberedFilter=0;
const DIR:Partial<Record<number,Direction>>={
  [GamepadButton.DIR_LEFT]:"left",[GamepadButton.DIR_RIGHT]:"right",
  [GamepadButton.DIR_UP]:"up",[GamepadButton.DIR_DOWN]:"down"
};
const code:Record<Direction,GamepadButton>={left:GamepadButton.DIR_LEFT,right:GamepadButton.DIR_RIGHT,up:GamepadButton.DIR_UP,down:GamepadButton.DIR_DOWN};
function Asset({urls,alt,className}:{urls:string[],alt:string,className?:string}){
  const [i,setI]=useState(0);
  const src=urls[i];
  return src?<img className={className} src={src} alt={alt} draggable={false} onError={()=>setI(n=>n+1)}/>:null;
}
function sameGames(a:LibraryGame[],b:LibraryGame[]){
  return a.length===b.length&&a.every((g,i)=>g.id===b[i].id&&g.title===b[i].title&&g.installed===b[i].installed&&g.playtimeMinutes===b[i].playtimeMinutes&&g.poster===b[i].poster&&g.hero===b[i].hero&&g.achievementsTotal===b[i].achievementsTotal&&g.achievementsUnlocked===b[i].achievementsUnlocked);
}
export function Home({onNativeHome}:{onNativeHome:()=>void}){
  const root=useRef<HTMLDivElement>(null);
  const [games,setGames]=useState(()=>getLibraryGames().filter(g=>!g.nonSteam));
  const [filter,setFilter]=useState(rememberedFilter);
  const [id,setId]=useState(rememberedId);
  const [limit,setLimit]=useState(36);
  const [focus,setFocus]=useState<Point>({zone:"cover",index:0});
  useEffect(()=>{
    const refresh=()=>{try{const next=getLibraryGames().filter(g=>!g.nonSteam);setGames(old=>sameGames(old,next)?old:next);}catch(e){console.warn("[MorphUI] Steam library unavailable",e);}};
    refresh();const timer=window.setInterval(refresh,5000);
    return ()=>window.clearInterval(timer);
  },[]);
  const filtered=useMemo(()=>filter===1?games.filter(g=>g.installed):games,[games,filter]);
  const visible=filtered.slice(0,limit);
  const selectedIndex=Math.max(0,visible.findIndex(g=>g.id===id));
  const selected=visible[selectedIndex];
  const setSelection=(g:LibraryGame)=>{setId(g.id);rememberedId=g.id;};
  const counts:Counts={rail:3,filter:FILTERS.length,cover:visible.length,action:selected?2:0};
  const activateFilter=(i:number)=>{rememberedFilter=i;setFilter(i);setLimit(36);};
  function move(p:Point,b:number){
    const d=DIR[b];if(!d)return false;
    const target=nextPoint(p,d,counts,selectedIndex,filter);
    if(!target)return true;
    const node=root.current?.querySelector<HTMLElement>('[data-morph-zone="'+target.zone+'"][data-morph-index="'+target.index+'"]');
    if(!node)return false;
    try{
      const trees=getGamepadNavigationTrees() as unknown as SteamFocusTree[];
      if(Array.isArray(trees)&&takeNativeGamepadFocus(trees,node,code[d])){
        node.scrollIntoView({block:"nearest",inline:"nearest"});return true;
      }
    }catch(e){console.debug("[MorphUI] native focus not ready",e);}
    // Let Steam's native navigation handle movement if the focus tree is unavailable.
    return false;
  }
  const control=(p:Point,children:ReactNode,activate:()=>void,label:string,extra="",onFocus?:()=>void)=>(
    <Focusable key={p.zone+"-"+p.index} className={"morph-control "+extra} data-morph-zone={p.zone} data-morph-index={p.index}
      focusClassName="morph-focused" noFocusRing aria-label={label} onOKActionDescription={label}
      preferredFocus={p.zone==="cover"&&p.index===selectedIndex}
      onGamepadFocus={()=>{setFocus(p);onFocus?.();}}
      onActivate={activate}
      onButtonDown={(e:GamepadEvent)=>{
        const b=e.detail?.button;
        if(b===GamepadButton.BUMPER_LEFT||b===GamepadButton.BUMPER_RIGHT){
          e.preventDefault();e.stopPropagation();activateFilter((filter+(b===GamepadButton.BUMPER_LEFT?FILTERS.length-1:1))%FILTERS.length);return;
        }
        if(b!==undefined&&move(p,b)){e.preventDefault();e.stopPropagation();}
      }}>{children}</Focusable>
  );
  useEffect(()=>{
    if(focus.zone==="cover"&&selectedIndex>=limit-8&&filtered.length>limit)setLimit(n=>Math.min(n+36,filtered.length));
  },[selectedIndex,focus.zone,limit,filtered.length]);
  const hero=useMemo(()=>selected?[...new Set([...heroCandidates(selected),...heroFallbackCandidates(selected),...posterCandidates(selected)])]:[],[selected]);
  return <div ref={root} className="morph-home">
    <style>{HOME_CSS}</style>
    {selected&&<Asset key={"hero-"+selected.id+"-"+hero.join("|")} urls={hero} alt="" className="morph-hero"/>}
    <div className="morph-scrim"/>
    <nav className="morph-rail" aria-label="Navigation">
      {control({zone:"rail",index:0},<MdHome/>,()=>{const el=root.current?.querySelector<HTMLElement>('[data-morph-zone="cover"][data-morph-index="'+selectedIndex+'"]');el?.focus();},"Home","morph-current")}
      {control({zone:"rail",index:1},<MdLibraryBooks/>,()=>Navigation.Navigate("/library"),"Steam Library")}
      {control({zone:"rail",index:2},<MdSettings/>,onNativeHome,"Restore Steam Home")}
    </nav>
    <main className="morph-main">
      <div className="morph-filters">{FILTERS.map((name,i)=>control({zone:"filter",index:i},name,()=>activateFilter(i),name,i===filter?"morph-active":""))}</div>
      <section className="morph-carousel" aria-label="Games">
        {visible.map((g,i)=>control({zone:"cover",index:i},<><Asset key={g.id+":"+(g.poster||"")} urls={posterCandidates(g)} alt=""/><span className="morph-cover-name">{g.title}</span></>,()=>{setSelection(g);openDetails(g);},g.title,"morph-cover "+(i===selectedIndex?"morph-selected":""),()=>setSelection(g)))}
        {!visible.length&&<p>No Steam games available. Steam may still be loading.</p>}
      </section>
      {selected&&<section className="morph-detail">
        <div className="morph-gameinfo">
          <h1>{selected.title}</h1>
          <p>Steam · {selected.installed?"Installed":"Not installed"}</p>
          <div className="morph-actions">
            {control({zone:"action",index:0},<><MdPlayArrow/>{selected.installed?"Play":"Install"}</>,()=>play(selected),selected.installed?"Play":"Install","morph-primary")}
            {control({zone:"action",index:1},<><MdInfoOutline/> Details</>,()=>openDetails(selected),"Details")}
          </div>
        </div>
        <div className="morph-stats"><span>PLAY TIME</span><strong>{selected.playtimeKnown?(selected.playtimeMinutes/60).toFixed(1)+" h":"Unavailable"}</strong>
        <span>LAST PLAYED</span><strong>{selected.lastPlayed?new Date(selected.lastPlayed*1000).toLocaleDateString(): "Unavailable"}</strong></div>
        <div className="morph-stats"><span>ACHIEVEMENTS</span><strong>{typeof selected.achievementsTotal==="number"&&typeof selected.achievementsUnlocked==="number"?selected.achievementsUnlocked+" / "+selected.achievementsTotal:"Unavailable"}</strong>
        {selected.achievementsTotal!==undefined&&selected.achievementsTotal>0&&selected.achievementsUnlocked!==undefined&&<progress value={selected.achievementsUnlocked} max={selected.achievementsTotal}/>}</div>
      </section>}
    </main>
  </div>;
}
