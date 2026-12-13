import {DownloadCard,DownloadButtons,useInstall} from "./DownloadCard";
import {useSteamDownloads} from "./useSteamDownloads";
import {ProtonDBBadge} from "./ProtonDBBadge";
import { useEffect,useMemo,useRef,useState,type ReactNode } from "react";
import {callable,toaster} from "@decky/api";
import {bindMenuLine,trackSelection,animateTitle,bindHomeFooter} from "./homeEffects";
import {footerClasses,Focusable,GamepadButton,getGamepadNavigationTrees,Navigation,type GamepadEvent} from "@decky/ui";
import {MdSettings,MdPlayArrow,MdDownload,MdSearch,MdNotificationsNone,MdWifi,MdWifiOff,MdBatteryFull,MdBatteryChargingFull,MdBatteryUnknown,MdAccountCircle,MdChevronRight,MdChevronLeft,MdTimer,MdEmojiEvents,MdMovie,MdSportsEsports} from "react-icons/md";
import {FiHome,FiDownload,FiSettings,FiPower,FiExternalLink,FiStar} from "react-icons/fi";
import {LuLibrary} from "react-icons/lu";
import {getLibraryGames,heroCandidates,heroFallbackCandidates,posterCandidates,openDetails,type LibraryGame,getActiveUserId} from "./steam";
import {takeNativeGamepadFocus,type SteamFocusTree} from "./nativeGamepadFocusCore";
import {statusAbove,nextPoint,type Point,type Direction,type Counts} from "./navigation";
import {HOME_CSS} from "./homeStyle";
import {useMetadata,useInstallSpace} from "./metadata";
import {controllerSettingsRoute} from "./steamControllerEditorCore";
import {showNativeGameOptions} from "./nativeGameContextMenu";
import {readLiveSteamClockPreference} from "./steamClock";
const FILTERS=["Installed","Steam","GOG","Epic"];
let rememberedId:number|undefined;
let rememberedFilter=0;
const DIR:Partial<Record<number,Direction>>={[GamepadButton.DIR_LEFT]:"left",[GamepadButton.DIR_RIGHT]:"right",[GamepadButton.DIR_UP]:"up",[GamepadButton.DIR_DOWN]:"down"};
const code:Record<Direction,GamepadButton>={left:GamepadButton.DIR_LEFT,right:GamepadButton.DIR_RIGHT,up:GamepadButton.DIR_UP,down:GamepadButton.DIR_DOWN};
type Device={battery?:{percent:number,charging:boolean}|null,wifi?:{connected:boolean,enabled:boolean}|null};
const readStatus=callable<[],Device>("get_system_status");
function Asset({urls,alt,className,fallback}:{urls:string[],alt:string,className?:string,fallback?:ReactNode}){
 const [i,setI]=useState(0);const src=urls[i];
 return src?<img className={className} src={src} alt={alt} draggable={false} onError={()=>setI(n=>n+1)}/>:<>{fallback}</>;
}
function useStatus(){
 const [device,setDevice]=useState<Device>({});const [time,setTime]=useState(new Date());
 useEffect(()=>{let live=true,pending=false;const refresh=()=>{if(pending)return;pending=true;void readStatus().then(d=>{if(live)setDevice(d);}).catch(()=>{}).finally(()=>{pending=false;});};refresh();const t=window.setInterval(refresh,15000),clock=window.setInterval(()=>setTime(new Date()),15000);return()=>{live=false;clearInterval(t);clearInterval(clock);};},[]);
 return {device,time};
}
function avatar(){
 const g=window as any;
 for(const o of [g.App?.m_CurrentUser,g.friendStore?.m_FriendsUIFriendStore?.m_self?.m_persona,g.FriendStore?.self?.m_persona]){
   const hash=o?.strAvatarHash??o?.m_strAvatarHash??o?.avatarhash;
   if(typeof hash==="string"&&/^[a-f0-9]{40}$/i.test(hash)&&!/^0+$/.test(hash))return "https://avatars.steamstatic.com/"+hash+"_medium.jpg";
 }return "";
}
const fmt=(n:number|null|undefined)=>typeof n==="number"&&n>0?n.toFixed(1)+" hours":"—";
const unavailable=()=>toaster.toast({title:"MorphUI",body:"This integration is not available in this version."});
const sameGames=(a:LibraryGame[],b:LibraryGame[])=>JSON.stringify(a)===JSON.stringify(b);
export function Home({onNativeHome}:{onNativeHome:()=>void}){
 const root=useRef<HTMLDivElement>(null);
 const title=useRef<HTMLHeadingElement>(null);
 useEffect(()=>{
  if(root.current)return bindHomeFooter(root.current,footerClasses?.BasicFooter??"");
 },[]);
 useEffect(()=>{
  const cleanups=Array.from(root.current!.querySelectorAll<HTMLElement>(".morph-rail,.morph-filters"),bindMenuLine);
  return ()=>cleanups.forEach(cleanup=>cleanup());
 },[]);
 const [games,setGames]=useState(()=>getLibraryGames().filter(g=>!g.nonSteam));
 const [filter,setFilter]=useState(rememberedFilter);
 const [favorite,setFavorite]=useState(false);
 const [id,setId]=useState(rememberedId);
 const [limit,setLimit]=useState(36);
 const [focus,setFocus]=useState<Point>({zone:"cover",index:0});
 const [media,setMedia]=useState(0);
 const {device,time}=useStatus();
 useEffect(()=>{const refresh=()=>{try{const next=getLibraryGames().filter(g=>!g.nonSteam);setGames(old=>sameGames(old,next)?old:next);}catch(e){console.warn("[MorphUI] Steam library unavailable",e);}};refresh();const t=window.setInterval(refresh,5000);return()=>clearInterval(t);},[]);
 const filtered=useMemo(()=>games.filter(g=>(filter!==0||g.installed)&&(!favorite||g.favorite)),[games,filter,favorite]);
 const visible=filtered.slice(0,limit);
 const selectedIndex=Math.max(0,visible.findIndex(g=>g.id===id));const selected=visible[selectedIndex];
 useEffect(()=>{
  const tile=root.current?.querySelector<HTMLElement>(".morph-selected");
  const row=tile?.parentElement;
  if(!tile||!row)return;
  return trackSelection(row,tile);
 },[selectedIndex,selected?.id]);
 useEffect(()=>{
  if(title.current)return animateTitle(title.current);
 },[selected?.id,selected?.title]);
 const meta=useMetadata(selected);const space=useInstallSpace(selected,meta.store?.estimated_gb);const images=meta.store?.screenshots??[];
 useEffect(()=>setMedia(0),[selected?.id]);
 const setSelection=(g:LibraryGame)=>{
  if(g.id!==selected?.id)root.current?.querySelector(".morph-carousel")?.classList.add("morph-moving");
  setId(g.id);rememberedId=g.id;};
 const downloads=useSteamDownloads(selected?.id??0);
 const snapshot=selected?downloads.get(selected.id):undefined;
 const install=useInstall(selected,snapshot);
 const counts:Counts={transfer:snapshot?.transfer?2:0,rail:6,filter:FILTERS.length,status:5,cover:visible.length+1,action:selected?4:0,timing:selected?1:0,media:selected?3:0};
 const activateFilter=(i:number)=>{if(i>1){unavailable();return;}rememberedFilter=i;setFilter(i);setFavorite(false);setLimit(36);};
 function focusPoint(p:Point,b:GamepadButton){
  const node=root.current?.querySelector<HTMLElement>('[data-morph-zone="'+p.zone+'"][data-morph-index="'+p.index+'"]');
  if(!node)return false;
  try{const trees=getGamepadNavigationTrees() as unknown as SteamFocusTree[];if(Array.isArray(trees)&&takeNativeGamepadFocus(trees,node,b)){if(p.zone!=="cover"&&p.zone!=="transfer")node.scrollIntoView({block:"nearest",inline:"nearest"});return true;}}catch{}
  return false;
 }
 useEffect(()=>{
  if(focus.zone!=="transfer"||snapshot?.transfer)return;
  const frame=requestAnimationFrame(()=>focusPoint({zone:"cover",index:selectedIndex},GamepadButton.DIR_UP));
  return ()=>cancelAnimationFrame(frame);
 },[focus.zone,!!snapshot?.transfer,selectedIndex]);
 const enterTransfer=()=>focusPoint({zone:"transfer",index:0},GamepadButton.DIR_DOWN);
 const statusOrigin=useRef<Point|null>(null);
 function aboveCover(index:number){
  const home=root.current;
  const tile=home?.querySelector<HTMLElement>('[data-morph-zone="cover"][data-morph-index="'+index+'"]');
  if(!tile||!home)return;
  const card=tile.closest(".morph-cover")??tile;
  const bounds=card.getBoundingClientRect();
  const next=card.nextElementSibling;
  const last=index===visible.length||!next||next.getBoundingClientRect().right>card.parentElement!.getBoundingClientRect().right+1;
  const centers=Array.from(home.querySelectorAll('[data-morph-zone="status"]'),el=>{
   const rect=el.getBoundingClientRect();
   return rect.left+rect.width/2;
  });
  return statusAbove(bounds.left+bounds.width/2,last,centers);
 }
 function move(p:Point,b:number){
  const d=DIR[b];if(!d)return false;
  const above=p.zone==="cover"&&d==="up"?aboveCover(p.index):undefined;
  const target=p.zone==="status"&&d==="down"&&statusOrigin.current?.index===visible.length
    ?statusOrigin.current:nextPoint(p,d,counts,selectedIndex,filter,above);
  if(!target)return true;
  const moved=focusPoint(target,code[d]);
  if(moved&&target.zone==="status"&&p.zone!=="status")statusOrigin.current=p.zone==="cover"?p:null;
  return moved;
 }
 const control=(p:Point,children:ReactNode,activate:()=>void,label:string,extra="",onFocus?:()=>void)=>(
  <Focusable key={p.zone+"-"+p.index} className={"morph-control "+extra} data-morph-zone={p.zone} data-morph-index={p.index} focusClassName="morph-focused" noFocusRing aria-label={label} onOKActionDescription={label}
  preferredFocus={p.zone==="cover"&&p.index===selectedIndex} onGamepadFocus={()=>{setFocus(p);onFocus?.();}} onActivate={activate}
  onButtonDown={(e:GamepadEvent)=>{const b=e.detail?.button;if(b===GamepadButton.BUMPER_LEFT||b===GamepadButton.BUMPER_RIGHT){e.preventDefault();e.stopPropagation();const next=1-filter;activateFilter(next);if(p.zone==="filter")focusPoint({zone:"filter",index:next},b);return;}if(b!==undefined&&move(p,b)){e.preventDefault();e.stopPropagation();}}}>{children}{p.zone==="rail"&&<span className="morph-label" aria-hidden="true">{["Home","Library","Downloads","Favorites","Settings","Power"][p.index]}</span>}</Focusable>);
 useEffect(()=>{
  const el=root.current;if(!el)return;
  const handler=(event:Event)=>{
   const e=event as unknown as GamepadEvent;const b=e.detail?.button;
   if(b===undefined||!DIR[b]||!(event.target instanceof Element))return;
   const source=event.target.closest<HTMLElement>("[data-morph-zone][data-morph-index]");if(!source||!el.contains(source))return;
   if(move({zone:source.dataset.morphZone as Point["zone"],index:Number(source.dataset.morphIndex)},b)){event.preventDefault();event.stopPropagation();event.stopImmediatePropagation();}
  };
  el.addEventListener("vgp_ondirection",handler,true);return()=>el.removeEventListener("vgp_ondirection",handler,true);
 });
 useEffect(()=>{if(focus.zone==="cover"&&selectedIndex>=limit-8&&filtered.length>limit)setLimit(n=>Math.min(n+36,filtered.length));},[selectedIndex,focus.zone,limit,filtered.length]);
 const hero=useMemo(()=>selected?[...new Set([...heroCandidates(selected),...heroFallbackCandidates(selected),...posterCandidates(selected)])]:[],[selected]);
 const nav=(route:string)=>Navigation.Navigate(route);
 const profile=()=>{const account=getActiveUserId();if(/^\d{1,10}$/.test(account))Navigation.NavigateToSteamWeb("https://steamcommunity.com/profiles/"+(76561197960265728n+BigInt(account)).toString());else Navigation.OpenMainMenu();};
 const clock=readLiveSteamClockPreference(globalThis);
 const url=meta.hltb?.data?.url;
 const hltbAction=()=>{if(url&&/^https:\/\/howlongtobeat\.com\/game\/\d+$/.test(url))Navigation.NavigateToExternalWeb(url);else unavailable();};
 const storePage=()=>{if(selected)Navigation.NavigateToSteamWeb("https://store.steampowered.com/app/"+selected.id);};
 const mediaStep=(delta:number)=>{if(images.length)setMedia(n=>(n+delta+images.length)%images.length);};
 const ach=meta.ach;const avatarUrl=avatar();
 return <div ref={root} className="morph-home">
  <style>{HOME_CSS}</style>
  {selected&&<Asset key={"hero-"+selected.id+"-"+hero.join("|")} urls={hero} alt="" className="morph-hero"/>}
  <div className="morph-scrim"/>
  <nav className="morph-rail" aria-label="Navigation" aria-expanded={focus.zone==="rail"}>
   {control({zone:"rail",index:0},<FiHome/>,()=>{setFavorite(false);activateFilter(0);focusPoint({zone:"cover",index:selectedIndex},GamepadButton.DIR_RIGHT);},"Home")}
   {control({zone:"rail",index:1},<LuLibrary/>,()=>nav("/library"),"Steam Library")}
   {control({zone:"rail",index:2},<FiDownload/>,()=>nav("/downloads"),"Downloads")}
   {control({zone:"rail",index:3},<FiStar/>,()=>{setFilter(1);setFavorite(true);setLimit(36);},"Favorites")}
   {control({zone:"rail",index:4},<FiSettings/>,()=>nav("/settings"),"Steam Settings")}
   {control({zone:"rail",index:5},<FiPower/>,()=>Navigation.OpenMainMenu(),"Open Steam menu for power options","morph-power")}
   <span className="morph-indicator" aria-hidden="true" hidden/>
  </nav>
  <div className="morph-main">
  <header className="morph-header">
   <div className="morph-filters"><span className="morph-bumper">L1</span>{FILTERS.map((name,i)=>control({zone:"filter",index:i},name,()=>activateFilter(i),i>1?name+" (not available)":name,i===filter&&!favorite?"morph-active":i>1?"morph-disabled":""))}<span className="morph-bumper">R1</span><span className="morph-indicator" aria-hidden="true" hidden/></div>
   <div className="morph-status">
    {control({zone:"status",index:0},<MdSearch/>,()=>nav("/library"),"Open Steam Library for search")}
    {control({zone:"status",index:1},<MdNotificationsNone/>,()=>nav("/notifications"),"Notifications")}
    {control({zone:"status",index:2},device.wifi?.enabled===false||device.wifi?.connected===false?<MdWifiOff/>:<MdWifi/>,()=>nav("/settings"),device.wifi?"Network settings":"Network status unavailable")}
    {device.battery&&<small>{device.battery.percent}%</small>}
    {control({zone:"status",index:3},<>{!device.battery?<MdBatteryUnknown/>:device.battery.charging?<MdBatteryChargingFull/>:<MdBatteryFull/>}</>,()=>nav("/settings"),"Battery settings")}
    <time>{time.toLocaleTimeString([],clock===null?{hour:"2-digit",minute:"2-digit"}:{hour:"2-digit",minute:"2-digit",hour12:!clock})}</time>
    {control({zone:"status",index:4},avatarUrl?<Asset key={avatarUrl} urls={[avatarUrl]} alt="" fallback={<MdAccountCircle/>}/>:<MdAccountCircle/>,profile,"Steam profile")}
   </div>
  </header>
  <div className="morph-carousel-wrap">
   <section className="morph-carousel" aria-label="Games">
    {visible.map((g,i)=>{
     const data=downloads.get(g.id);
     const active=i===selectedIndex;
     return <div key={g.id} className={"morph-cover"+(active?" morph-selected":"")}>
      {control({zone:"cover",index:i},
        <Asset key={g.id+":"+(g.poster||"")} urls={posterCandidates(g)} alt={g.title}
          fallback={<span className="morph-cover-name">{g.title}</span>}/>,
        ()=>{setSelection(g);if(data?.transfer){if(active)enterTransfer();return;}openDetails(g);},
        data?.transfer?"Download controls":g.title,"morph-poster",()=>setSelection(g))}
      {data?.transfer&&<DownloadCard snapshot={data} selected={active}
        controls={active&&<DownloadButtons resume={install.resumable} toggle={install.toggle} cancel={install.cancel}
          button={(index,icon,action,label)=>control({zone:"transfer",index},icon,action,label,"morph-transfer-button")}/>}/>}
     </div>;
    })}
    {!visible.length&&<p>No Steam games available.</p>}
   </section>
   {control({zone:"cover",index:visible.length},<>See all <MdChevronRight/></>,()=>nav("/library"),"See all games","morph-seeall")}
  </div>
  {selected&&<section className="morph-detail">
   <div className="morph-gameinfo">
    <h1 key={selected.id} ref={title}><span>{selected.title}</span></h1>
    <div className="morph-owned"><span>Owned on Steam</span><ProtonDBBadge rating={meta.proton} appId={selected.id}/></div>
    <div className="morph-actions">
     {control({zone:"action",index:0},<>{install.mode==="play"?<MdPlayArrow/>:<MdDownload/>}{install.label}</>,
       snapshot?.transfer?enterTransfer:install.launch,snapshot?.transfer?"Download controls":install.label,
       "morph-primary"+(snapshot?.transfer?" morph-downloading":""))}
     {install.mode==="install"&&<span className="morph-space">Space required:<br/>{space==="Unavailable"&&!meta.store?"…":space}</span>}
     {control({zone:"action",index:1},<MdSportsEsports/>,()=>nav(controllerSettingsRoute(selected.id)),"Controller settings","morph-soft-focus")}
     {control({zone:"action",index:2},<MdSettings/>,()=>{const anchor=root.current?.querySelector('[data-morph-zone="action"][data-morph-index="2"]')??null;if(!showNativeGameOptions(selected.id,anchor))openDetails(selected);},"Game options","morph-soft-focus")}
    </div>
    <p>Description:</p><p className="morph-description">{!meta.store?"Loading…":meta.store.description||meta.store.error||"No Steam description."}</p>
    {control({zone:"action",index:3},<>Steam page <FiExternalLink/></>,storePage,"Steam store page","morph-accent-button")}
   </div>
   <div className="morph-metrics">
    <h2><MdTimer/>How long to Beat</h2>
    <div className="morph-times">{[[fmt(meta.hltb?.data?.main),"MAIN STORY"],[fmt(meta.hltb?.data?.extras),"MAIN + EXTRAS"],[fmt(meta.hltb?.data?.completionist),"COMPLETIONIST"],[selected.playtimeKnown?(selected.playtimeMinutes/60).toFixed(1)+" h":"—","YOUR PLAYTIME"]].map(([value,label])=><div key={label}><strong>{value}</strong><small>{label}</small></div>)}</div>
    {control({zone:"timing",index:0},<>HLTB Details <FiExternalLink/></>,hltbAction,"HowLongToBeat details","morph-accent-button")}
    <div className="morph-achievements"><h2><MdEmojiEvents/>Achievements</h2><span>{ach?.status==="ok"?ach.achieved+"/"+ach.total:ach?.status==="none"?"No achievements":"—"}</span>{ach?.status==="ok"&&<progress value={ach.achieved} max={ach.total}/>}
     {ach?.latest?.map((item,i)=><div className="morph-latest" key={item.time+":"+item.name+":"+i}>
      {item.image&&<Asset key={item.image} urls={[item.image]} alt=""/>}
      <strong title={item.name}>{item.name}</strong>
      <time>{new Date(item.time*1000).toLocaleDateString()}</time>
     </div>)}
    </div>
   </div>
   <div className="morph-media">
    <h2><MdMovie/>Media &amp; Screenshots</h2>
    <div className="morph-media-row">
     {control({zone:"media",index:0},<MdChevronLeft/>,()=>mediaStep(-1),"Previous screenshot","morph-media-arrow morph-soft-focus morph-prev")}
     <div className="morph-media-frame">{images.length?<Asset key={selected.id+":"+media} urls={[images[media%images.length]]} alt="Official Steam screenshot" fallback={<p>Screenshot unavailable.</p>}/>:<p>{meta.store?(meta.store.error||"No Steam screenshots."):"Loading…"}</p>}</div>
     {control({zone:"media",index:1},<MdChevronRight/>,()=>mediaStep(1),"Next screenshot","morph-media-arrow morph-soft-focus morph-next")}
    </div>
    {control({zone:"media",index:2},"Steam media gallery",()=>openDetails(selected),"Open Steam game media","morph-accent-button")}

   </div>
  </section>}
  </div>
  <div className="morph-hints" aria-hidden="true"><span><b>A</b> Select</span><span><b>B</b> Back</span></div>
 </div>;
}
