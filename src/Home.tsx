import {ActivityPage,ActivityDates,useActivity,filterLabel,duration} from "./GameActivity";
import {activityMove,activityRange,periods,sources,sessionDuration,type Period,type SourceFilter,type ActivityIdentity,type ActivitySession} from "./activityCore";
import {CompletedData,CompletedEditor,collectCompletedBatch,collectMissingFirstDates,collectHltbPatch,hasMissingHltb,completedHours,savedGame,useCompleted} from "./CompletedGames";
import {completedKey,completionAlphabetMove,limitForLetter,completionPickerResults,toggleCompletedSelection,sortCompleted,sourceLabel,gameSource,validateCompleted,appendCompletedBatch,completionSummary,isControlTap,type CompletedSort,type CompletedEntry} from "./completedCore";
import {linkShortcut,trackShortcut,subscribePlaytime,yourPlaytime} from "./playtime";
import {openDownloadOptions} from "./DownloadOptions";
import {carouselGames} from "./carousel";

import {sortRows,sortRowIndex,sortDraft,changeDirection,sortLabel,sortForTab,type HomeSort} from "./homeSort";
import {GridInfo,useGridInfo} from "./GridInfo";
import {alphabetLetters,letterForTitle as initial,letterAtRailPosition,nearestPopulatedLetter,firstGameByLetter,alphabetPreviewLetter} from "./libraryAlphabet";
import type {PointerEvent as RailEvent} from "react";
import {gridRowsInView,gridRowScrollTarget,gridRenderRows} from "./libraryViewport";
import {availability,gridMove} from "./libraryGrid";
import {DEFAULT_LIBRARY_TABS,visibleLibraryTabs,visibleHomeTabs,gamesForLibraryTab,libraryTabCount,type LibraryTab} from "./libraryTabs";
import {TabManager} from "./TabManager";
import {MdCheckCircle,MdClose,MdFilterList,MdSort,MdCheckBox,MdCheckBoxOutlineBlank,MdDone} from "react-icons/md";
import {DownloadCard,DownloadButtons,useInstall} from "./DownloadCard";
import {useSteamDownloads} from "./useSteamDownloads";
import {useGogDownloads} from "./useGogDownloads";
import {ProtonDBBadge} from "./ProtonDBBadge";
import { useEffect,useMemo,useRef,useState,type ReactNode } from "react";
import {callable,toaster} from "@decky/api";
import {SteamGridDBPanel} from "./SteamGridDBPanel";
import {GogIntegrationPanel} from "./GogIntegrationPanel";
import {EpicIntegrationPanel} from "./EpicIntegrationPanel";
import {externalLibrary} from "./externalLibrary";
import {useGogLaunch,activateExternalGame} from "./GogLaunchSetup";
import {openSteamInstallWizard} from "./steamInstallWizard";
import {play} from "./steam";

import {useGogSpace} from "./useGogSpace";
import {getMissingSteamArt,subscribeArtworkSettingsChanged} from "./steamGridArtwork";
import {bindMenuLine,bindTabLine,trackSelection,animateTitle,bindHomeFooter} from "./homeEffects";
import {QuickAccessTab,footerClasses,Focusable,TextField,ConfirmModal,showModal,GamepadButton,getGamepadNavigationTrees,Navigation,type GamepadEvent} from "@decky/ui";
import {MdCheck,MdSettings,MdPlayArrow,MdDownload,MdSearch,MdNotificationsNone,MdWifi,MdWifiOff,MdAccountCircle,MdChevronRight,MdChevronLeft,MdTimer,MdEmojiEvents,MdMovie,MdSportsEsports} from "react-icons/md";
import {FiHome,FiMoreHorizontal,FiDownload,FiSettings,FiPower,FiExternalLink,FiImage,FiShoppingBag,FiChevronRight} from "react-icons/fi";
import {LuLibrary} from "react-icons/lu";
import {SiSteam,SiGogdotcom,SiEpicgames} from "react-icons/si";
import {formatDownloadSpeed,formatDownloadTime,formatDownloadBytes} from "./steamDownloadMetrics";
import {transferLabel} from "./steamDownloadProgressCore";
import type {GameDownloadSnapshot} from "./useSteamDownloads";
import {getLibraryGames,heroCandidates,heroFallbackCandidates,posterCandidates,openDetails,type LibraryGame,getActiveUserId} from "./steam";
import {takeNativeGamepadFocus,type SteamFocusTree} from "./nativeGamepadFocusCore";
import {statusAbove,nextPoint,integrationMove,type Point,type Direction,type Counts} from "./navigation";
import {HOME_CSS} from "./homeStyle";
import {AppearancePanel,useAppearance,appearanceStyle,type AppearanceInput} from "./appearance";
import {appearanceMove} from "./appearanceNavigation";
import {centeredTabPosition,homeTabBounds} from "./headerTabLayout";
import {useMetadata,useInstallSpace} from "./metadata";
import {controllerSettingsRoute} from "./steamControllerEditorCore";
import {showNativeGameOptions,getNativeGameMenuDiagnostic} from "./nativeGameContextMenu";
import {readLiveSteamClockPreference} from "./steamClock";
import {BatteryIcon} from "./BatteryIcon";

let rememberedId:number|undefined;
let rememberedHomeTab="Installed";
const DIR:Partial<Record<number,Direction>>={[GamepadButton.DIR_LEFT]:"left",[GamepadButton.DIR_RIGHT]:"right",[GamepadButton.DIR_UP]:"up",[GamepadButton.DIR_DOWN]:"down"};
const code:Record<Direction,GamepadButton>={left:GamepadButton.DIR_LEFT,right:GamepadButton.DIR_RIGHT,up:GamepadButton.DIR_UP,down:GamepadButton.DIR_DOWN};
type Device={battery?:{percent:number,charging:boolean|null,plugged?:boolean|null}|null,wifi?:{connected:boolean,enabled:boolean}|null};
const readStatus=callable<[],Device>("get_system_status");
const sgdbStatus=callable<[],{has_key:boolean;enabled:boolean}>("get_steamgriddb_settings");
const epicStatus=callable<[string],{connected:boolean}>("get_epic_account");
const gogStatus=callable<[string],{connected:boolean;count?:number}>("get_gog_account");
function Asset({urls,alt,className,fallback,game,kind="cover",lazy=false}:{urls:string[],alt:string,className?:string,fallback?:ReactNode,game?:LibraryGame,kind?:"cover"|"hero",lazy?:boolean}){
 const [i,setI]=useState(0),[external,setExternal]=useState<string|null>(null),[revision,setRevision]=useState(0);
 useEffect(()=>subscribeArtworkSettingsChanged(()=>{setExternal(null);setRevision(n=>n+1);}),[]);
 useEffect(()=>{let active=true;if(game&&!lazy&&i>=urls.length)void getMissingSteamArt(game).then(a=>{if(active)setExternal(a[kind]);});return()=>{active=false;};},[game?.id,game?.title,i,urls.length,kind,revision]);
 const src=urls[i]??external;
 return src?<img className={className} src={src} alt={alt} loading={lazy?"lazy":undefined} draggable={false} onError={()=>{if(i<urls.length)setI(n=>n+1);else setExternal(null);}}/>:<>{fallback}</>;
}
function StoreMark({game}:{game:LibraryGame}){
 const name=game.provider==="gog"?"GOG":game.provider==="epic"?"Epic Games":game.nonSteam?"Non-Steam":"Steam";
 return <span className="morph-store-mark" title={name} aria-label={name}>{game.provider==="gog"?<SiGogdotcom/>:game.provider==="epic"?<SiEpicgames/>:game.nonSteam?<FiShoppingBag/>:<SiSteam/>}</span>;
}
const readDisks=callable<[number[]],Record<string,string>>("download_disks");
function DownloadRow({game,snapshot,button,offset,disk}:{disk?:string;game:LibraryGame;snapshot:GameDownloadSnapshot;button:(index:number,icon:ReactNode,action:()=>void,label:string)=>ReactNode;offset:number}){
 const install=useInstall(game,snapshot);
 const t=snapshot.transfer;if(!t)return null;
 const m=snapshot.metrics;
 const rate=formatDownloadSpeed(m.networkBytesPerSecond),eta=formatDownloadTime(m.remainingSeconds);
 return <div className="morph-download-row"><div className="morph-download-art"><Asset game={game} urls={[...posterCandidates(game),...heroCandidates(game)]} alt={game.title} fallback={<FiDownload/>}/></div><div className="morph-download-data"><div className="morph-download-title"><strong>{game.title}</strong><StoreMark game={game}/>{(snapshot.storage||disk)&&<small>{snapshot.storage||disk}</small>}</div><div className="morph-download-meta"><span>{snapshot.gamingPause?"Paused · Gaming":transferLabel(t)}{t.percent!==null?" · "+t.percent+"%":""}</span><span>{m.totalBytes!==null?formatDownloadBytes(m.downloadedBytes)+" / "+formatDownloadBytes(m.totalBytes):""}</span></div><div className="morph-download-progress"><span style={{width:(t.percent??0)+"%"}}/></div><div className="morph-download-meta"><span>{!snapshot.gamingPause&&rate!=="—"?rate:""}</span><span>{!snapshot.gamingPause&&(t.phase==="downloading"||t.phase==="updating")?eta==="Estimating"?"Estimating…":eta+" left":""}</span></div></div><div className="morph-download-buttons"><DownloadButtons resume={install.resumable} toggle={install.toggle} cancel={install.cancel} button={(i,icon,action,label)=>button(offset+i,icon,action,label)}/>{button(offset+2,<FiMoreHorizontal/>,()=>openDownloadOptions(game.provider==="gog"?"gog":game.provider==="epic"?"epic":"steam"),"Download options")}</div></div>;
}
function useStatus(){
 const [device,setDevice]=useState<Device>({});const [time,setTime]=useState(new Date());
 useEffect(()=>{let live=true,pending=false;const refresh=()=>{if(pending)return;pending=true;void readStatus().then(d=>{if(live)setDevice(d);}).catch(()=>{}).finally(()=>{pending=false;});};refresh();const t=window.setInterval(refresh,5000),clock=window.setInterval(()=>setTime(new Date()),15000);return()=>{live=false;clearInterval(t);clearInterval(clock);};},[]);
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
function SearchField({initial,change}:{initial:string;change:(v:string)=>void}){
 const [value,setValue]=useState(initial);
 return <TextField autoFocus aria-label="Search games" placeholder="Search all games" value={value}
  onChange={e=>{setValue(e.target.value);change(e.target.value);}}/>;
}

export function Home({onNativeHome}:{onNativeHome:()=>void}){
 const [screen,setScreen]=useState<"home"|"grid"|"detail">("home");
 const grid=screen==="grid",library=screen!=="home";
 const [morphOpen,setMorphOpen]=useState(false);
 const appearance=useAppearance();
 const [appearanceOpen,setAppearanceOpen]=useState(false);const appearancePicker=useRef(false);const appearanceInput=useRef<AppearanceInput|null>(null);
 const [downloadsOpen,setDownloadsOpen]=useState(false);
 const [completedOpen,setCompletedOpen]=useState(false),[completedPicker,setCompletedPicker]=useState(false);
 const [activityOpen,setActivityOpen]=useState(false);
 const [completedSort,setCompletedSort]=useState<CompletedSort>("year"),[completedQuery,setCompletedQuery]=useState(""),[completedLimit,setCompletedLimit]=useState(80);
 const [completedSelected,setCompletedSelected]=useState<string[]>([]),[completedOnlySelected,setCompletedOnlySelected]=useState(false);
 const [completedProgress,setCompletedProgress]=useState({done:0,total:0});
 const [sgdbConfigured,setSgdbConfigured]=useState(false),[gogConnected,setGogConnected]=useState(false),[epicConnected,setEpicConnected]=useState(false);
 const closeAppearance=()=>{appearance.setPreview(null);appearancePicker.current=false;setAppearanceOpen(false);setRequest({zone:"integration",index:4});};
 const closeMorph=()=>{setAppearanceOpen(false);setTabManagerOpen(false);setMorphOpen(false);setRequest({zone:"rail",index:5});};
 const refreshProviders=()=>{void sgdbStatus().then(s=>setSgdbConfigured(s.has_key)).catch(()=>{});const id=getActiveUserId();if(id){void gogStatus(id).then(s=>setGogConnected(s.connected)).catch(()=>{});void epicStatus(id).then(s=>setEpicConnected(s.connected)).catch(()=>{});}};
 useEffect(()=>{if(morphOpen)refreshProviders();},[morphOpen]);
 const openProvider=(index:number)=>{
  const close=()=>{modal.Close();refreshProviders();setRequest({zone:"integration",index});};
  const modal=showModal(<ConfirmModal strTitle={index===0?"SteamGridDB":index===1?"GOG":"Epic Games"} strOKButtonText="Done" onOK={close} onCancel={close}>{index===0?<SteamGridDBPanel/>:index===1?<GogIntegrationPanel/>:<EpicIntegrationPanel/>}</ConfirmModal>);
 };
 const [tabId,setTabId]=useState("AllGames");
 const [tabDefs,setTabDefs]=useState<LibraryTab[]>(DEFAULT_LIBRARY_TABS);
 const [tabManagerOpen,setTabManagerOpen]=useState(false);
 const tabManagerFirst=useRef<HTMLDivElement|null>(null);
 const account=getActiveUserId()||"";
 const completedStore=useCompleted(account);
 useEffect(()=>{setCompletedSelected([]);setCompletedPicker(false);setCompletedQuery("");setCompletedOnlySelected(false);setCompletedLimit(80);},[account]);
 const addingCompleted=useRef(false),completedDialog=useRef(false),activityDialog=useRef(false);
 const [completedPending,setCompletedPending]=useState(false);
 const completedTouchActions=useRef(new Map<string,()=>void>());
 const completedAlphabetAction=useRef<(y:number,finish:boolean)=>void>(()=>{});
 const [completedPreview,setCompletedPreview]=useState<string|null>(null);
 completedTouchActions.current.clear();
 const completedView=useRef(false);completedView.current=completedOpen&&completedPicker;
 const [tabsReady,setTabsReady]=useState(false);
 useEffect(()=>{let live=true;setTabsReady(false);setTabDefs(DEFAULT_LIBRARY_TABS);if(account)void callable<[string],{ok:boolean;tabs?:LibraryTab[]}>("get_library_tabs")(account).then(v=>{if(live&&v.ok&&v.tabs?.length){setTabDefs(v.tabs);setTabsReady(true);}}).catch(()=>{});return()=>{live=false;};},[account]);
 const saveTabs=async(next:LibraryTab[])=>{if(!tabsReady||!account)throw Error("Tab settings unavailable");const v=await callable<[string,LibraryTab[]],{ok:boolean;tabs?:LibraryTab[];reason?:string}>("save_library_tabs")(account,next);if(!v.ok||!v.tabs)throw Error(v.reason||"Unable to save tabs");setTabDefs(v.tabs);};
 const visibleTabs=useMemo(()=>visibleLibraryTabs(tabDefs),[tabDefs]);
 const homeTabs=useMemo(()=>visibleHomeTabs(tabDefs),[tabDefs]);
 const tabs=visibleTabs.map(t=>t.title);
 const homeNames=homeTabs.map(t=>t.title);
 const tab=Math.max(0,visibleTabs.findIndex(t=>t.id===tabId));
 const currentTab=visibleTabs[tab]||DEFAULT_LIBRARY_TABS[0];
 const setTab=(i:number)=>setTabId((visibleTabs[i]||visibleTabs[0]).id);

 const [orders,setOrders]=useState<Record<string,HomeSort>>({}),[availabilityIndex,setAvailability]=useState(0);
 const [libraryId,setLibraryId]=useState<number>();
 const [topRow,setTopRow]=useState(0);
 const [rowsInView,setRowsInView]=useState(5);
 const scroll=useRef<HTMLDivElement>(null);
 const [request,setRequest]=useState<Point|null>(null);
 const lastCoverMenu=useRef({index:-1,time:-Infinity});
 const root=useRef<HTMLDivElement>(null);
 const title=useRef<HTMLHeadingElement>(null);
 useEffect(()=>{
  if(root.current)return bindHomeFooter(root.current,footerClasses?.BasicFooter??"");
 },[]);
 useEffect(()=>{
  const cleanups=Array.from(root.current!.querySelectorAll<HTMLElement>(".morph-rail"),bindMenuLine);
  cleanups.push(...Array.from(root.current!.querySelectorAll<HTMLElement>(".morph-filters,.morph-activity-periods,.morph-completed-segments"),bindTabLine));
  return ()=>cleanups.forEach(cleanup=>cleanup());
 },[library,morphOpen,downloadsOpen,completedOpen,completedPicker,activityOpen,tabDefs]);
 const [steamGames,setGames]=useState(()=>getLibraryGames());
 const [externalGames,setExternalGames]=useState<LibraryGame[]>([]);
 useEffect(()=>{let live=true;let pending=false;const read=()=>{if(pending)return;pending=true;void externalLibrary(getActiveUserId()||"").then(v=>{if(live)setExternalGames(old=>sameGames(old,v)?old:v);}).finally(()=>{pending=false;});};read();const t=setInterval(read,10000);return()=>{live=false;clearInterval(t);};},[morphOpen]);
 const games=useMemo(()=>[...steamGames,...externalGames],[steamGames,externalGames]);
 const [homeTabId,setHomeTabId]=useState(rememberedHomeTab);
 const filter=Math.max(0,homeTabs.findIndex(t=>t.id===homeTabId));
 const homeTab=homeTabs[filter]||visibleTabs[0]||DEFAULT_LIBRARY_TABS[0];
 const homeLibraryIndex=Math.max(0,visibleTabs.findIndex(t=>t.id===homeTab.id));
 useEffect(()=>{if(!homeTabs.some(t=>t.id===homeTabId)){setHomeTabId(homeTab.id);rememberedHomeTab=homeTab.id;}if(!visibleTabs.some(t=>t.id===tabId))setTabId(currentTab.id);},[visibleTabs,homeTabs,homeTabId,tabId,homeTab.id,currentTab.id]);

 const [id,setId]=useState(rememberedId);

 const [focus,setFocus]=useState<Point>({zone:"cover",index:0});
 const [media,setMedia]=useState(0);
 const {device,time}=useStatus();
 const activity=useActivity(account,activityOpen,completedStore.entries,time);
 useEffect(()=>{const refresh=()=>{try{const next=getLibraryGames();setGames(old=>sameGames(old,next)?old:next);}catch(e){console.warn("[MorphUI] Steam library unavailable",e);}};refresh();const t=window.setInterval(refresh,5000);return()=>clearInterval(t);},[]);
 const filtered=useMemo(()=>carouselGames(homeTab,gamesForLibraryTab(homeTab,games).games),[games,homeTab]);
 const sort=sortForTab({id:currentTab.id,title:currentTab.title},orders);
 const alphabet=alphabetLetters(sort==="alphabetical-desc");
 const [query,setQuery]=useState("");
 const matches=useMemo(()=>library?(query?games.filter(g=>g.title.toLocaleLowerCase().includes(query.toLocaleLowerCase())):gamesForLibraryTab(currentTab,games).games).filter(g=>availabilityIndex===0||(availabilityIndex===1?g.installed:!g.installed)):[],[games,library,currentTab,availabilityIndex,query]);
 const {ordered:list,notice}=useGridInfo(matches,sort,grid,topRow,rowsInView);
 const [sortOrigin,setSortOrigin]=useState<Point|null>(null);
 const [draft,setDraft]=useState(()=>sortDraft(sort));
 const showSort=(origin:Point={zone:"tools",index:1})=>{
  setDraft(sortDraft(sort));
  setSortOrigin(origin);
  setRequest({zone:"sort",index:sortRowIndex(sort)});
 };
 const closeSort=()=>{
  setSortOrigin(null);
  setRequest(sortOrigin??{zone:"tools",index:1});
 };
 const chooseSort=(id:HomeSort)=>{
  if(id===sort){closeSort();return;}
  setSortOrigin(null);
  setOrders(old=>({...old,[currentTab.id]:id}));
  setLibraryId(undefined);setTopRow(0);
  if(scroll.current)scroll.current.scrollTop=0;
  setRequest({zone:"cover",index:0});
 };
 const cursor=Math.max(0,list.findIndex(g=>g.id===libraryId));
 const visible=grid?list:library?list.slice(cursor,cursor+1):filtered;
 const targets=useMemo(()=>firstGameByLetter(list),[list]);
 const starts=useMemo(()=>{
  const map=new Map<number,number>();
  if(sort.startsWith("alphabetical"))alphabet.forEach((letter,i)=>{
   const index=targets.get(letter);if(index!==undefined)map.set(i,index);
  });
  return map;
 },[targets,sort]);
 const drag=useRef<number|null>(null);
 const [preview,setPreview]=useState<string|null>(null);
 const alphabetEnabled=grid&&starts.size>0&&!activityOpen&&!completedOpen&&!morphOpen&&!downloadsOpen&&!sortOrigin;
 const alphabetLetter=alphabetPreviewLetter(alphabetEnabled,preview,focus.zone==="letter"?focus.index:null,alphabet,starts,request?.zone==="cover");
 const [lastAlphabetLetter,setLastAlphabetLetter]=useState("");
 useEffect(()=>{if(alphabetLetter!==null)setLastAlphabetLetter(alphabetLetter);},[alphabetLetter]);
 useEffect(()=>{if(!alphabetEnabled){drag.current=null;setPreview(null);}},[alphabetEnabled]);
 function scrub(e:RailEvent<HTMLDivElement>,finish=false){
  if(e.pointerId!==drag.current)return;
  e.preventDefault();e.stopPropagation();
  const box=e.currentTarget.getBoundingClientRect();
  const letter=letterAtRailPosition(e.clientY,box.top,box.height,alphabet);
  const target=letter&&nearestPopulatedLetter(letter,alphabet,targets);
  if(!finish){setPreview(target);return;}
  drag.current=null;setPreview(null);
  if(target)jump(targets.get(target)!);
 }
 const selectedIndex=grid?cursor:Math.max(0,visible.findIndex(g=>g.id===id));const selected=visible[selectedIndex];
 useEffect(()=>{
  const tile=root.current?.querySelector<HTMLElement>(".morph-selected");
  const row=tile?.parentElement;
  if(!tile||!row)return;
  return trackSelection(row,tile);
 },[selectedIndex,selected?.id,screen]);
 useEffect(()=>{
  if(title.current)return animateTitle(title.current);
 },[selected?.id,selected?.title,screen]);
 const [bindings,setBindings]=useState<{account:string;items:Record<string,[string,string]>}>();
 useEffect(()=>{
   if(!account)return;
   let live=true;
   const refresh=()=>void callable<[string],Record<string,[string,string]>>("get_shortcut_products")(account).then(items=>{
    if(live)setBindings({account,items});
   }).catch(()=>{});
   refresh();const timer=setInterval(refresh,15000);
   return()=>{live=false;clearInterval(timer)};
 },[account]);
 const [,refreshPlaytime]=useState(0);
 useEffect(()=>subscribePlaytime(()=>refreshPlaytime(n=>n+1)),[]);
 const trackLaunch=(game:LibraryGame)=>{
   if(!game.nonSteam)return;
   const pair=bindings?.account===account?bindings.items[game.id>>>0]:undefined;
   if(pair)linkShortcut(account,pair[0],pair[1],game.id);
   else trackShortcut(account,game.id);
 };
 const openActivity=()=>{setCompletedOpen(false);setDownloadsOpen(false);setMorphOpen(false);setSortOrigin(null);setActivityOpen(true);setRequest({zone:"activityPeriod",index:periods.indexOf(activity.pref.period)});};
 const closeActivity=()=>{setActivityOpen(false);setRequest({zone:"rail",index:3});};
 const customActivityDates=()=>{
  activityDialog.current=true;
  let dates=activity.pref.custom;
  const close=()=>{activityDialog.current=false;modal.Close();setRequest({zone:"activityPeriod",index:periods.indexOf(activity.pref.period)});};
  const modal=showModal(<ConfirmModal strTitle="Activity date range" strOKButtonText="Apply" onOK={()=>{if(!activityRange("custom",0,time,dates)){toaster.toast({title:"Game Activity",body:"Enter valid dates, from before to, no future dates."});return;}activity.change({period:"custom",offset:0,custom:dates});activityDialog.current=false;modal.Close();setRequest({zone:"activityPeriod",index:periods.indexOf("custom")});}} onCancel={close}><ActivityDates initial={dates} change={v=>{dates=v;}}/></ConfirmModal>);
 };
 const selectActivityPeriod=(p:Period)=>{if(p==="custom"){customActivityDates();return;}activity.change({period:p,offset:0});setRequest({zone:"activityPeriod",index:periods.indexOf(p)});};
 const selectActivitySource=()=>{
  activityDialog.current=true;
  const values:SourceFilter[]=["all",...sources];
  const close=()=>{activityDialog.current=false;modal.Close();setRequest({zone:"activityTools",index:2});};
  const modal=showModal(<ConfirmModal strTitle="Game source" strOKButtonText="Close" onOK={close} onCancel={close}>{values.map(v=><Focusable key={v} preferredFocus={v===activity.pref.source} style={{padding:12}} onActivate={()=>{activity.change({source:v});close();}}>{v===activity.pref.source?"✓ ":""}{filterLabel(v)}</Focusable>)}</ConfirmModal>);
 };
 const activitySessionDetails=(s:ActivitySession)=>{
  activityDialog.current=true;
  const origin=focus;const close=()=>{activityDialog.current=false;modal.Close();setRequest(origin);};
  const modal=showModal(<ConfirmModal strTitle={s.title} strOKButtonText="Close" onOK={close} onCancel={close}><p>{sourceLabel(s.source)}</p><p>{s.origin?"Logged launch":"First observed"}: {new Date(s.start).toLocaleString()}</p><p>{s.origin?"Logged exit":"Last observed"}: {new Date(s.end).toLocaleString()}</p><p>{s.origin?"Imported elapsed time (may include suspend)":"Confirmed playtime"}: {duration(sessionDuration(s))}</p></ConfirmModal>);
 };
 const activityArt=(g:ActivityIdentity)=>{
  const game=games.find(x=>completedKey(x)===g.key)??games.find(x=>x.id===g.appId&&gameSource(x)===g.source);
  return <span className="morph-activity-art"><Asset key={g.key} game={game} urls={[...new Set([...(game?[...heroCandidates(game),...heroFallbackCandidates(game),...posterCandidates(game)]:[]),...(g.poster?[g.poster]:[])])]} kind="hero" lazy alt="" fallback={<FiImage/>}/></span>;
 };
 useEffect(()=>{if(!activityOpen)return;const n=focus.zone==="activityBar"?activity.counts.bars:focus.zone==="activityTop"?activity.counts.top:focus.zone==="activitySession"?activity.counts.sessions:undefined;if(n!==undefined&&focus.index>=n)setRequest({zone:"activityPeriod",index:periods.indexOf(activity.pref.period)});},[activityOpen,focus.zone,focus.index,activity.counts.bars,activity.counts.top,activity.counts.sessions]);
 const completedEntries=useMemo(()=>sortCompleted(completedStore.entries,completedSort),[completedStore.entries,completedSort]);
 const completedGames=useMemo(()=>{
  const map=new Map<string,LibraryGame>();
  for(const g of games){
   const b=g.nonSteam&&!g.provider&&bindings?.account===account?bindings.items[g.id>>>0]:undefined;
   const linked=b?externalGames.find(x=>x.provider===b[0]&&x.providerId===b[1]):undefined;
   const resolved:LibraryGame=linked?{...linked,playtimeMinutes:g.playtimeMinutes,playtimeKnown:g.playtimeKnown,firstPlayed:g.firstPlayed,lastPlayed:g.lastPlayed,poster:g.poster||linked.poster}:b&&(b[0]==="gog"||b[0]==="epic")?{...g,provider:b[0],providerId:b[1]}:g;
   const key=completedKey(resolved);
   if(!map.has(key)||linked)map.set(key,resolved);
  }
  return map;
 },[games,bindings,account,externalGames]);
 const completedSelection=new Set(completedSelected);
 const pickable=useMemo(()=>completionPickerResults(completedGames.values(),completedEntries.map(e=>e.key),completedSelected,completedQuery,completedOnlySelected),[completedGames,completedEntries,completedSelected,completedQuery,completedOnlySelected]);
 const pickerRows=pickable.slice(0,completedLimit);
 const pickerHasMore=pickable.length>completedLimit;
 const completedCount=completedPicker?pickerRows.length+(pickerHasMore?1:0):completedEntries.length;
 const completedLetterOrder=alphabetLetters(false);
 const alphabeticalCompleted=useMemo(()=>sortCompleted(completedEntries,"title"),[completedEntries]);
 const completedTargets=useMemo(()=>firstGameByLetter(completedPicker?pickable:alphabeticalCompleted),[completedPicker,pickable,alphabeticalCompleted]);
 const completedLetters=completedLetterOrder.flatMap((l,i)=>completedTargets.has(l)?[i]:[]);
 const completedAlphabetEnabled=completedOpen&&completedTargets.size>0;
 const completedLetter=completedAlphabetEnabled?(completedPreview??(focus.zone==="letter"&&request?.zone!=="completedCard"?completedLetterOrder[focus.index]??null:null)):null;
 const jumpCompletedLetter=(i:number)=>{
  if(addingCompleted.current)return;
  const index=completedTargets.get(completedLetterOrder[i]);if(index===undefined)return;
  if(completedPicker)setCompletedLimit(n=>limitForLetter(n,index));else if(completedSort!=="title")setCompletedSort("title");
  setCompletedPreview(null);setFocus({zone:"completedCard",index});setRequest({zone:"completedCard",index});
 };
 completedAlphabetAction.current=(y,finish)=>{
  if(!completedAlphabetEnabled||addingCompleted.current){setCompletedPreview(null);return;}
  const rail=root.current?.querySelector<HTMLElement>(".morph-completed-letters");
  if(!rail){setCompletedPreview(null);return;}
  const box=rail.getBoundingClientRect(),letter=letterAtRailPosition(y,box.top,box.height,completedLetterOrder);
  const target=letter?nearestPopulatedLetter(letter,completedLetterOrder,completedTargets):null;
  if(finish){setCompletedPreview(null);if(target)jumpCompletedLetter(completedLetterOrder.indexOf(target));}
  else setCompletedPreview(target);
 };
 useEffect(()=>{if(!completedAlphabetEnabled)setCompletedPreview(null);},[completedAlphabetEnabled]);
 const dateBackfill=useRef(new Map<string,number>());
 useEffect(()=>{
  if(!completedOpen||!completedStore.ready||!completedEntries.some(e=>!e.firstPlayed||e.firstPlayedSource))return;
  const last=dateBackfill.current.get(account)??0;if(Date.now()-last<60000)return;
  dateBackfill.current.set(account,Date.now());
  let live=true;
  const timer=setTimeout(()=>{void collectMissingFirstDates(completedEntries,completedGames,account).then(rows=>{
   if(live&&!addingCompleted.current&&!completedDialog.current)return completedStore.fillDates(rows);
  }).catch(e=>console.warn("[MorphUI] Completed first-date backfill pending",e));},800);
  return()=>{live=false;clearTimeout(timer);};
 },[completedOpen,account,completedStore.ready,completedEntries.length]);
 const hltbBackfill=useRef(new Map<string,number>());
 useEffect(()=>{
  if(!completedOpen||completedPicker||!completedStore.ready)return;
  let live=true;
  const timer=setTimeout(async()=>{
   const jobs=completedEntries.filter(hasMissingHltb);
   for(let i=0;i<jobs.length&&live;i+=2){
    if(getActiveUserId()!==account||addingCompleted.current||completedDialog.current)break;
    const batch=jobs.slice(i,i+2).filter(e=>Date.now()-(hltbBackfill.current.get(account+":"+e.key)??0)>60000);
    if(!batch.length)continue;
    const rows=(await Promise.all(batch.map(collectHltbPatch))).filter((r):r is NonNullable<typeof r>=>r!==null);
    if(!live||getActiveUserId()!==account)break;
    if(addingCompleted.current||completedDialog.current)break;
    try{
     let done=!rows.length;
     for(let attempt=0;!done&&attempt<3&&live&&!addingCompleted.current&&!completedDialog.current;attempt++){
      done=await completedStore.fillHltb(rows);
      if(!done)await new Promise(resolve=>setTimeout(resolve,300));
     }
     if(done)for(const e of batch)hltbBackfill.current.set(account+":"+e.key,Date.now());
    }catch(e){console.warn("[MorphUI] Completed HLTB backfill pending",e);}
   }
  },1200);
  return()=>{live=false;clearTimeout(timer);};
 },[completedOpen,completedPicker,account,completedStore.ready,completedEntries.length]);
 const completedStats=completionSummary(completedEntries);
 useEffect(()=>{if(completedOpen&&focus.zone==="completedCard"&&focus.index>=completedCount)setRequest({zone:"completedTools",index:0});},[completedOpen,completedCount,focus.zone,focus.index]);
 const openCompleted=()=>{setActivityOpen(false);setMorphOpen(false);setDownloadsOpen(false);setSortOrigin(null);setCompletedPicker(false);setCompletedOpen(true);setRequest({zone:"completedTools",index:0});};
 const closeCompleted=()=>{if(addingCompleted.current)return;if(completedPicker){setCompletedSelected([]);setCompletedPicker(false);setRequest({zone:"completedTools",index:0});}else{setCompletedOpen(false);setRequest({zone:"rail",index:2});}};
 const openCompletedPicker=()=>{if(addingCompleted.current)return;if(!completedStore.ready){toaster.toast({title:"MorphUI",body:completedStore.error||"Completed games storage is not ready."});return;}setCompletedQuery("");setCompletedSelected([]);setCompletedOnlySelected(false);setCompletedLimit(80);setCompletedPicker(true);setRequest({zone:"completedTools",index:2});};
 const searchCompleted=()=>{if(addingCompleted.current)return;completedDialog.current=true;let term=completedQuery;const close=()=>{completedDialog.current=false;modal.Close();setRequest({zone:"completedTools",index:2});};const modal=showModal(<ConfirmModal strTitle="Find a completed game" strOKButtonText="Search" onOK={()=>{setCompletedQuery(term.trim());setCompletedLimit(80);close();}} onCancel={close}><SearchField initial={completedQuery} change={v=>{term=v;}}/></ConfirmModal>);};
 const toggleCompletedGame=(key:string)=>{
  if(!addingCompleted.current)setCompletedSelected(previous=>toggleCompletedSelection(previous,key));
 };
 const applyCompletedSelection=async()=>{
  if(!completedStore.ready||addingCompleted.current||!completedSelected.length)return;
  const done=new Set(completedStore.entries.map(e=>e.key));
  const keys=completedSelected.filter(key=>!done.has(key));
  if(!keys.length){closeCompleted();return;}
  if(keys.some(key=>!completedGames.has(key))){toaster.toast({title:"Completed games",body:"Some selected games are no longer available. Review your selection."});return;}
  addingCompleted.current=true;setCompletedPending(true);setCompletedProgress({done:0,total:keys.length});
  try{
   const picked=keys.map(key=>{
    const game=completedGames.get(key)!;
    const shortcut=game.provider&&bindings?.account===account?Object.entries(bindings.items).find(([,v])=>v[0]===game.provider&&v[1]===game.providerId)?.[0]:undefined;
    if(shortcut&&game.provider&&game.providerId)linkShortcut(account,game.provider,game.providerId,Number(shortcut));
    return {game,shortcut:shortcut?Number(shortcut):undefined};
   });
   const entries=await collectCompletedBatch(picked,account,n=>setCompletedProgress({done:n,total:keys.length}));
   await completedStore.persist(appendCompletedBatch(completedStore.entries,entries));
   toaster.toast({title:"Completed games",body:entries.length+" game"+(entries.length===1?"":"s")+" added to Completed Games"});
   setCompletedSelected([]);
   if(completedView.current){setCompletedPicker(false);setRequest({zone:"completedTools",index:0});}
  }catch(e){toaster.toast({title:"Completed games",body:String(e)});}
  finally{addingCompleted.current=false;setCompletedPending(false);}
 };
 const editCompleted=(game:LibraryGame,existing:CompletedEntry,origin:Point={zone:"completedTools",index:0})=>{
  if(!completedStore.ready||addingCompleted.current)return;
  completedDialog.current=true;
  let current=existing;
  let pending=false;
  const close=()=>{completedDialog.current=false;modal.Close();setRequest(origin);};
  const save=async()=>{
   if(pending)return;
   const error=validateCompleted(current);if(error){toaster.toast({title:"Completed games",body:error});return;}
   pending=true;
   try{await completedStore.persist([...completedStore.entries.filter(e=>e.key!==current.key),current]);completedDialog.current=false;modal.Close();setCompletedPicker(false);setRequest({zone:"completedTools",index:0});}
   catch(e){toaster.toast({title:"Completed games",body:String(e)});}finally{pending=false;}
  };
  const remove=async()=>{if(pending||!existing)return;pending=true;try{await completedStore.persist(completedStore.entries.filter(e=>e.key!==existing.key));completedDialog.current=false;modal.Close();setRequest({zone:"completedTools",index:0});}catch(e){toaster.toast({title:"Completed games",body:String(e)});}finally{pending=false;}};
  const modal=showModal(<ConfirmModal strTitle="Edit details" strOKButtonText="Save" onOK={()=>void save()} onCancel={close}>
   <CompletedEditor initial={current} game={game} change={e=>{current=e;}} fetchMetadata={false}/>
   {existing&&<Focusable style={{padding:10,color:"#f88"}} onActivate={()=>{const confirm=showModal(<ConfirmModal strTitle="Remove from completed games?" strOKButtonText="Remove" onOK={()=>{confirm.Close();void remove();}} onCancel={()=>confirm.Close()}>The game itself will not be deleted.</ConfirmModal>);}}>Remove entry</Focusable>}
  </ConfirmModal>);
 };
 const binding=selected?.nonSteam&&!selected.provider&&bindings?.account===account?bindings.items[selected.id>>>0]:undefined;
 const linked=binding?externalGames.find(g=>g.provider===binding[0]&&g.providerId===binding[1]):undefined;
 const detailGame=linked??selected;
 useEffect(()=>{
   if(linked?.provider&&linked.providerId&&selected)linkShortcut(account,linked.provider,linked.providerId,selected.id);
 },[account,linked?.id,selected?.id]);
 const metadataGame=grid?undefined:detailGame;const meta=useMetadata(metadataGame);const space=useInstallSpace(metadataGame,meta.store?.estimated_gb);const images=meta.store?.screenshots??[];
 useEffect(()=>setMedia(0),[selected?.id]);
 const setSelection=(g:LibraryGame)=>{
  if(g.id!==selected?.id)root.current?.querySelector(".morph-carousel")?.classList.add("morph-moving");
  if(library){setLibraryId(g.id);return;}
  setId(g.id);rememberedId=g.id;};
 const steamDownloads=useSteamDownloads(selected?.provider?0:selected?.id??0);
 const gogDownloads=useGogDownloads(getActiveUserId()||"",externalGames);
 const downloads=new Map([...steamDownloads,...gogDownloads]);
 const downloadRows=[...downloads.values()].filter(d=>d.transfer).map(snapshot=>({snapshot,game:games.find(g=>g.id===snapshot.appId)})).filter((row):row is {snapshot:GameDownloadSnapshot;game:LibraryGame}=>!!row.game);
 const activeDownloads=[...downloads.values()].filter(d=>d.transfer&&d.transfer.phase!=="queued"&&d.transfer.phase!=="paused");
 const trayDownload=activeDownloads[0];
 const trayPercent=trayDownload?.transfer?.percent;
 const trayGame=trayDownload?games.find(g=>g.id===trayDownload.appId):undefined;
 const snapshot=selected?downloads.get(selected.id):undefined;
 const install=useInstall(selected,snapshot);
 const gogLaunch=useGogLaunch(selected,getActiveUserId()||"",!!snapshot?.transfer);
 const nativeId=selected?.provider?gogLaunch.shortcutId:selected?.id;
 const gogSpace=useGogSpace(getActiveUserId()||"",selected?.provider?selected.providerId:undefined,!grid&&!snapshot?.transfer&&gogLaunch.label==="Install",selected?.provider==="epic"?"epic":"gog");
 const counts:Counts={sort:sortRows.length,tools:grid?2:0,letter:grid?alphabet.length:0,transfer:snapshot?.transfer?2:0,rail:8,filter:library?tabs.length:homeNames.length,status:trayDownload?6:5,cover:visible.length+1,action:selected?4:0,timing:selected?1:0,media:selected?3:0};
 const enterGrid=(index=0,keep=false)=>{
   setActivityOpen(false);setCompletedOpen(false);
  if(!keep){setQuery("");setTab(index);setAvailability(0);setLibraryId(undefined);setTopRow(0);}
  setScreen("grid");setRequest({zone:"cover",index:keep?cursor:0});
 };
 const home=()=>{setActivityOpen(false);setCompletedOpen(false);setQuery("");setScreen("home");setRequest({zone:"cover",index:-1});};
 const jump=(index:number)=>{
  setLibraryId(list[index]?.id);setTopRow(Math.floor(index/7));setRequest({zone:"cover",index});
 };
 const rowHeight=(el:HTMLElement)=>el.querySelector(".morph-grid-row")?.getBoundingClientRect().height||0;
 const fadeHeight=(el:HTMLElement)=>parseFloat(getComputedStyle(el).scrollPaddingBottom)||0;
 function revealCard(index:number){
  const el=scroll.current;if(!el)return;
  const step=rowHeight(el);
  if(step>0)el.scrollTop=gridRowScrollTarget(Math.floor(index/7),step,el.scrollTop,el.clientHeight,fadeHeight(el));
 }
 useEffect(()=>{
  if(!grid||!scroll.current)return;
  const el=scroll.current;
  const measure=()=>{
   const step=rowHeight(el);if(step<=0||el.clientHeight<=0)return;
   setRowsInView(gridRowsInView(step,el.clientHeight));
   setTopRow(Math.max(0,Math.floor((el.scrollTop+.5)/step)));
  };
  const observer=new ResizeObserver(measure);
  observer.observe(el);
  const spacer=el.querySelector(".morph-grid-spacer");if(spacer)observer.observe(spacer);
  measure();return()=>observer.disconnect();
 },[grid,list.length]);
 const changeTab=(i:number)=>enterGrid(i);
 useEffect(()=>{const el=root.current?.querySelector<HTMLElement>(".morph-filters .morph-active");el?.scrollIntoView({block:"nearest",inline:"nearest"});},[tabId,homeTabId,filter,library,tabDefs]);
 useEffect(()=>{
  const home=root.current;
  const header=home?.querySelector<HTMLElement>(".morph-header");
  const tray=header?.querySelector<HTMLElement>(".morph-status");
  const shell=header?.querySelector<HTMLElement>(".morph-tab-shell");
  if(!home||!header||!tray||!shell)return;
  const measure=()=>{
   const a=header.getBoundingClientRect(),b=tray.getBoundingClientRect(),screen=home.getBoundingClientRect();
   const cssWidth=parseFloat(getComputedStyle(header).width);
   if(a.width<=0||b.width<=0||cssWidth<=0)return;
   const scale=a.width/cssWidth;
   const left=cssWidth*(grid?.0685:.098);
   const gap=Math.max(12,cssWidth*.018);
   const right=Math.max(left,(b.left-a.left)/scale-gap);
   const screenCenter=(screen.left+screen.width/2-a.left)/scale;
   if(!library){
    const bounds=homeTabBounds(screenCenter,left,right);
    header.style.setProperty("--morph-tab-max",bounds.maxWidth+"px");
    header.style.setProperty("--morph-tab-center",bounds.center+"px");
   }else{
    header.style.setProperty("--morph-tab-max",Math.max(0,right-left)+"px");
    const menuWidth=shell.getBoundingClientRect().width/scale;
    header.style.setProperty("--morph-tab-center",centeredTabPosition(screenCenter,left,right,menuWidth)+"px");
   }
  };
  const ro=new ResizeObserver(measure);
  for(const node of [home,header,tray,shell])ro.observe(node);
  measure();return()=>ro.disconnect();
 },[library,grid,!!trayDownload,morphOpen,downloadsOpen,completedOpen,activityOpen]);

 const activateFilter=(i:number)=>{const next=homeTabs[i];if(next){rememberedHomeTab=next.id;setHomeTabId(next.id);}};
 // Resolve the visible tab by geometry, not the event target: the native
 // Steam header can be the hit target even while MorphUI is drawn below it.
 const tabTapAction=useRef<(index:number)=>void>(()=>{});
 tabTapAction.current=(index)=>{
  if(sortOrigin||activityOpen||completedOpen||downloadsOpen||morphOpen)return;
  if(library){if(index>=0&&index<tabs.length)changeTab(index);}
  else if(index>=0&&index<homeTabs.length)activateFilter(index);
 };
 useEffect(()=>{
  const el=root.current;if(!el)return;
  const doc=el.ownerDocument,win=doc.defaultView;if(!win)return;
  const inside=(r:DOMRect,x:number,y:number)=>x>=r.left&&x<r.right&&y>=r.top&&y<r.bottom;
  type Hit={key:string;index:number;viewport:HTMLElement;vertical:boolean;adjust?:DOMRect};
  const hit=(x:number,y:number):Hit|null=>{
   if(!el.isConnected||!inside(el.getBoundingClientRect(),x,y)||el.querySelector(".morph-sort-layer"))return null;
   const ap=el.querySelector<HTMLElement>(".morph-appearance-page");
   if(ap){
    if(appearancePicker.current){
     if(appearanceInput.current?.nativeInput())return null;
     const layer=ap.querySelector<HTMLElement>(".morph-color-picker-layer");
     if(!layer)return null;
     const dialog=layer.querySelector<HTMLElement>(".morph-color-picker")??layer;
     for(const node of layer.querySelectorAll<HTMLElement>("[data-morph-zone]")){
      const index=Number(node.dataset.morphIndex),r=node.getBoundingClientRect();
      if(inside(r,x,y)&&inside(dialog.getBoundingClientRect(),x,y))return {key:"appearance:"+index,index,viewport:dialog,vertical:true,adjust:index===80||index===81?node.firstElementChild?.getBoundingClientRect()??r:undefined};
     }
     return {key:"blank",index:-1,viewport:dialog,vertical:true};
    }
    const rail=el.querySelector<HTMLElement>(".morph-rail");
    const viewport=ap.querySelector<HTMLElement>(".morph-appearance-workspace")??ap;
    for(const node of [...ap.querySelectorAll<HTMLElement>("[data-morph-zone]"),...(rail?.querySelectorAll<HTMLElement>("[data-morph-zone]")??[])]){
     const zone=node.dataset.morphZone,index=Number(node.dataset.morphIndex);
     if(zone==="appearance"&&viewport.contains(node)&&!inside(viewport.getBoundingClientRect(),x,y))continue;
     if(inside(node.getBoundingClientRect(),x,y)){
      const range=node.querySelector<HTMLInputElement>("input[type=range]");
      return {key:zone+":"+index,index,viewport,vertical:true,adjust:range&&!range.disabled?range.getBoundingClientRect():undefined};
     }
    }
    return {key:"blank",index:-1,viewport,vertical:true};
   }
   const page=el.querySelector<HTMLElement>(".morph-completed-page");
   if(page){
    if(completedDialog.current)return null;
    const grid=page.querySelector<HTMLElement>(".morph-completed-grid");
    const rail=el.querySelector<HTMLElement>(".morph-rail");
    const columns=grid?.querySelector<HTMLElement>(".morph-completed-columns");
    if(grid&&columns&&inside(columns.getBoundingClientRect(),x,y))return {key:"blank",index:-1,viewport:grid,vertical:true};
    const alphabetRail=page.querySelector<HTMLElement>(".morph-completed-letters");
    if(alphabetRail&&inside(alphabetRail.getBoundingClientRect(),x,y))return {key:"completedAlphabet",index:-1,viewport:alphabetRail,vertical:true};
    if(!inside(page.getBoundingClientRect(),x,y)&&(!rail||!inside(rail.getBoundingClientRect(),x,y)))return null;
    for(const node of [...page.querySelectorAll<HTMLElement>("[data-morph-zone]"),...(rail?.querySelectorAll<HTMLElement>("[data-morph-zone]")??[])]){
     const zone=node.dataset.morphZone,index=Number(node.dataset.morphIndex);
     if(zone==="completedCard"&&(!grid||!inside(grid.getBoundingClientRect(),x,y)))continue;
     if(inside(node.getBoundingClientRect(),x,y))return {key:zone+":"+index,index,viewport:zone==="completedCard"&&grid?grid:page,vertical:true};
    }
    // Consume empty space too; Steam must not receive taps beneath this page.
    return {key:"blank",index:-1,viewport:grid&&inside(grid.getBoundingClientRect(),x,y)?grid:page,vertical:true};
   }
   const activityPage=el.querySelector<HTMLElement>(".morph-activity-page");
   if(activityPage){
    if(activityDialog.current)return null;
    const rail=el.querySelector<HTMLElement>(".morph-rail"),bars=activityPage.querySelector<HTMLElement>(".morph-activity-bars"),sessions=activityPage.querySelector<HTMLElement>(".morph-activity-sessions");
    if(!inside(activityPage.getBoundingClientRect(),x,y)&&(!rail||!inside(rail.getBoundingClientRect(),x,y)))return null;
    for(const node of [...activityPage.querySelectorAll<HTMLElement>("[data-morph-zone]"),...(rail?.querySelectorAll<HTMLElement>("[data-morph-zone]")??[])]){
     const zone=node.dataset.morphZone,index=Number(node.dataset.morphIndex),viewport=zone==="activityBar"?bars:zone==="activitySession"?sessions:activityPage;
     if(!viewport||!inside(viewport.getBoundingClientRect(),x,y)&&zone!=="rail")continue;
     if(inside(node.getBoundingClientRect(),x,y))return {key:zone+":"+index,index,viewport,vertical:zone!=="activityBar"};
    }
    const inBars=bars&&inside(bars.getBoundingClientRect(),x,y);
    return {key:"blank",index:-1,viewport:inBars?bars:sessions&&inside(sessions.getBoundingClientRect(),x,y)?sessions:activityPage,vertical:!inBars};
   }
   const viewport=el.querySelector<HTMLElement>(".morph-tab-viewport");
   if(!viewport||!inside(viewport.getBoundingClientRect(),x,y))return null;
   for(const node of viewport.querySelectorAll<HTMLElement>('[data-morph-zone="filter"]')){
    if(inside(node.getBoundingClientRect(),x,y))return {key:"tab:"+node.dataset.morphIndex,index:Number(node.dataset.morphIndex),viewport,vertical:false};
   }
   return null;
  };
  const action=(h:Hit)=>{if(h.key.startsWith("tab:"))tabTapAction.current(h.index);else completedTouchActions.current.get(h.key)?.();};
  const adjust=(h:Hit,x:number,y:number)=>{
   const r=h.adjust;if(r)appearanceInput.current?.pointer(h.index,(x-r.left)/Math.max(1,r.width),(y-r.top)/Math.max(1,r.height));
  };
  let press:{id:number;x:number;y:number;scroll:number;hit:Hit;moved:boolean}|null=null;
  let last:{x:number;y:number;at:number}|null=null;
  const stop=(e:Event)=>{if(e.cancelable)e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();};
  const recent=(x:number,y:number)=>!appearanceInput.current?.nativeInput()&&!!last&&performance.now()-last.at<650&&Math.hypot(x-last.x,y-last.y)<32;
  const begin=(id:number,x:number,y:number)=>{
   const h=hit(x,y);if(!h)return false;
   press={id,x,y,scroll:h.vertical?h.viewport.scrollTop:h.viewport.scrollLeft,hit:h,moved:false};if(h.key==="completedAlphabet")completedAlphabetAction.current(y,false);else if(h.adjust){setRequest({zone:"appearance",index:h.index});adjust(h,x,y);}return true;
  };
  const move=(id:number,x:number,y:number)=>{
   if(!press||press.id!==id)return false;
   if(press.hit.key==="completedAlphabet"){completedAlphabetAction.current(y,false);return true;}
   if(press.hit.adjust){adjust(press.hit,x,y);return true;}
   if(Math.hypot(x-press.x,y-press.y)>10)press.moved=true;
   if(press.moved){const h=press.hit;if(h.vertical)h.viewport.scrollTop=press.scroll+press.y-y;else h.viewport.scrollLeft=press.scroll+press.x-x;}
   return true;
  };
  const finish=(id:number,x:number,y:number)=>{
   if(!press||press.id!==id)return false;
   const state=press;press=null;last={x,y,at:performance.now()};
   if(state.hit.adjust)adjust(state.hit,x,y);
   else if(state.hit.key==="completedAlphabet")completedAlphabetAction.current(y,true);
   else if(isControlTap({...state,key:state.hit.key},x,y,hit(x,y)?.key))action(state.hit);
   return true;
  };
  const touchStart=(e:TouchEvent)=>{const t=e.changedTouches[0];if(!t)return;if(e.touches.length===1&&begin(t.identifier,t.clientX,t.clientY))stop(e);};
  const touchMove=(e:TouchEvent)=>{for(const t of Array.from(e.changedTouches))if(move(t.identifier,t.clientX,t.clientY)){stop(e);break;}};
  const touchEnd=(e:TouchEvent)=>{for(const t of Array.from(e.changedTouches))if(finish(t.identifier,t.clientX,t.clientY)||recent(t.clientX,t.clientY)){stop(e);break;}};
  const touchCancel=(e:TouchEvent)=>{if(press){press=null;setCompletedPreview(null);stop(e);}};
  const down=(e:PointerEvent)=>{if(!e.isPrimary||e.button!==0)return;if(begin(-1,e.clientX,e.clientY))stop(e);};
  const motion=(e:PointerEvent)=>{if(move(-1,e.clientX,e.clientY))stop(e);};
  const up=(e:PointerEvent)=>{if(finish(-1,e.clientX,e.clientY)||recent(e.clientX,e.clientY)||press&&!!hit(e.clientX,e.clientY))stop(e);};
  const mouse=(e:MouseEvent)=>{if(hit(e.clientX,e.clientY)||recent(e.clientX,e.clientY))stop(e);};
  const click=(e:MouseEvent)=>{if(recent(e.clientX,e.clientY)){stop(e);return;}const h=hit(e.clientX,e.clientY);if(h){stop(e);if(h.adjust)adjust(h,e.clientX,e.clientY);else if(h.key==="completedAlphabet")completedAlphabetAction.current(e.clientY,true);else action(h);}};
  const cancel=()=>{if(press?.id===-1){press=null;setCompletedPreview(null);}};
  const listeners:[string,EventListener][]=[
   ["touchstart",touchStart as EventListener],["touchmove",touchMove as EventListener],["touchend",touchEnd as EventListener],["touchcancel",touchCancel as EventListener],
   ["pointerdown",down as EventListener],["pointermove",motion as EventListener],["pointerup",up as EventListener],["pointercancel",cancel],
   ["mousedown",mouse as EventListener],["mouseup",mouse as EventListener],["click",click as EventListener]
  ];
  for(const [name,fn] of listeners)win.addEventListener(name,fn,{capture:true,passive:false});
  return()=>{for(const [name,fn] of listeners)win.removeEventListener(name,fn,true);};
 },[]);
 function focusPoint(p:Point,b:GamepadButton){
  const node=root.current?.querySelector<HTMLElement>('[data-morph-zone="'+p.zone+'"][data-morph-index="'+p.index+'"]');
  if(!node)return false;
  try{const trees=getGamepadNavigationTrees() as unknown as SteamFocusTree[];if(Array.isArray(trees)&&takeNativeGamepadFocus(trees,node,b)){if(grid&&p.zone==="cover")revealCard(p.index);else if(completedOpen){if(p.zone==="completedCard"){const g=node.closest<HTMLElement>(".morph-completed-grid");if(g){const a=node.getBoundingClientRect(),b=g.getBoundingClientRect();const top=b.top+(g.querySelector(".morph-completed-columns")?.getBoundingClientRect().height??0);g.scrollTop+=a.top<top?a.top-top:a.bottom>b.bottom?a.bottom-b.bottom:0;}}if(root.current)root.current.scrollLeft=0;}else if(p.zone!=="cover"&&p.zone!=="transfer")node.scrollIntoView({block:"nearest",inline:"nearest"});return true;}}catch{}
  return false;
 }
 useEffect(()=>{
  if(activityOpen||completedOpen||focus.zone!=="transfer"||snapshot?.transfer)return;
  const frame=requestAnimationFrame(()=>focusPoint({zone:"cover",index:selectedIndex},GamepadButton.DIR_UP));
  return ()=>cancelAnimationFrame(frame);
 },[focus.zone,!!snapshot?.transfer,selectedIndex]);
 useEffect(()=>{
  if(!request)return;
  const target=request.zone==="cover"&&!visible.length?{zone:"filter" as const,index:library?tab:filter}:
    request.index===-1?{zone:"cover" as const,index:selectedIndex}:request;
  if(grid&&scroll.current&&target.zone==="cover"){
   revealCard(target.index);
  }
  let frame=0,attempt=0;
  const restore=()=>{
   if(!focusPoint(target,GamepadButton.DIR_DOWN)&&++attempt<5)frame=requestAnimationFrame(restore);
   else setRequest(null);
  };
  frame=requestAnimationFrame(restore);
  return ()=>cancelAnimationFrame(frame);
 },[request,screen,completedLimit,completedSort,appearanceOpen]);
 useEffect(()=>{
  if(!library||activityOpen||completedOpen||downloadsOpen||morphOpen)return;
  if(!grid&&(!selected||selected.id!==libraryId)){enterGrid(tab,true);return;}
  if(grid&&focus.zone==="cover"&&!request&&list.length&&focus.index!==cursor)jump(cursor);
  if(grid&&focus.zone==="cover"&&!request&&!list.length)setRequest({zone:"tools",index:0});
 },[list,screen]);
 useEffect(()=>{if(!trayDownload&&focus.zone==="status"&&focus.index===5)setRequest({zone:"status",index:4});},[!!trayDownload,focus.zone,focus.index]);
 const [disks,setDisks]=useState<Record<string,string>>({});
 const diskIds=downloadsOpen?downloadRows.filter(r=>!r.game.provider).map(r=>r.game.id).join(","):"";
 useEffect(()=>{
   if(!diskIds)return;
   let live=true;
   const refresh=()=>void readDisks(diskIds.split(",").map(Number)).then(v=>{if(live)setDisks(v)}).catch(()=>{});
   refresh();const timer=setInterval(refresh,15000);
   return()=>{live=false;clearInterval(timer)};
 },[diskIds]);
 const openDownloads=()=>{setActivityOpen(false);setCompletedOpen(false);setMorphOpen(false);setSortOrigin(null);setDownloadsOpen(true);setRequest(downloadRows.length?{zone:"integration",index:0}:{zone:"rail",index:4});};
 const closeDownloads=()=>{setDownloadsOpen(false);setRequest({zone:"rail",index:4});};
 useEffect(()=>{if(downloadsOpen&&focus.zone==="integration"&&focus.index>=downloadRows.length*3)setRequest(downloadRows.length?{zone:"integration",index:downloadRows.length*3-1}:{zone:"rail",index:4});},[downloadsOpen,downloadRows.length,focus.zone,focus.index]);
 const openTrayDownload=openDownloads;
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
  if(appearanceOpen){
   if(appearanceInput.current?.nativeInput())return false;
   if(appearancePicker.current){appearanceInput.current?.move(p.zone==="appearance"?p.index:-1,d);return true;}
   if(p.zone==="appearance"&&appearanceInput.current?.move(p.index,d))return true;
   const target=appearanceMove(p,d);if(target)focusPoint(target,code[d]);return true;
  }
  if(activityOpen){const target=activityMove(p,d,{...activity.counts,activePeriod:periods.indexOf(activity.pref.period)});if(target)focusPoint(target,code[d]);return true;}
  if(completedOpen){if(p.zone==="letter"&&d==="left"){jumpCompletedLetter(p.index);return true;}const row=completedPicker?pickerRows[p.index]:completedEntries[p.index];const letter=row?completedLetterOrder.indexOf(initial(row.title)):null;const target=completionAlphabetMove(p,d,completedCount,2,completedLetters,completedPicker,letter);if(target)focusPoint(target,code[d]);return true;}
  if(downloadsOpen){
   let target:Point|null=null;const last=downloadRows.length*3-1;
   if(p.zone==="rail"){if(d==="right"&&last>=0)target={zone:"integration",index:0};else if(d==="up"&&p.index>0||d==="down"&&p.index<7)target={zone:"rail",index:p.index+(d==="up"?-1:1)};}
   else if(p.zone==="integration"){if(d==="left"&&p.index%3===0)target={zone:"rail",index:4};else if(d==="right"&&p.index%3<2)target={zone:"integration",index:Math.min(last,p.index+1)};else if(d==="left"&&p.index>0)target={zone:"integration",index:p.index-1};else if(d==="up"||d==="down")target={zone:"integration",index:d==="up"?(p.index>=3?p.index-3:p.index):(p.index+3<=last?p.index+3:p.index)};}
   if(target)focusPoint(target,code[d]);return true;
  }
  if(morphOpen){
   if(tabManagerOpen&&p.zone==="rail"&&d==="right"){tabManagerFirst.current?.focus();return true;}
   const order=[3,4,0,1,2];
   const pos=order.indexOf(p.index);
   const target=p.zone==="rail"&&d==="right"?{zone:"integration" as const,index:3}:p.zone==="integration"&&(d==="up"||d==="down")&&pos>=0?{zone:"integration" as const,index:order[Math.max(0,Math.min(order.length-1,pos+(d==="up"?-1:1)))]}:integrationMove(p,d);
   if(target)focusPoint(target,code[d]);
   return true;
  }
  if(sortOrigin){
   const current=p.zone==="sort"?p.index:sortRowIndex(sort);
   if(d==="left"||d==="right"){
    setDraft(old=>changeDirection(old,current,d==="left"?-1:1));
    return true;
   }
   const index=Math.max(0,Math.min(sortRows.length-1,current+(d==="up"?-1:1)));
   focusPoint({zone:"sort",index},code[d]);
   return true;
  }
  if(grid){
   const dest=gridMove(p,d,list.length,cursor,tab,[...starts.keys()],alphabet.indexOf(initial(selected?.title??"")));
   if(dest){
    if(dest.zone==="cover"&&!gridRenderRows(topRow,rowsInView,Math.ceil(list.length/7)).includes(Math.floor(dest.index/7)))jump(dest.index);
    else if(dest.zone!==p.zone||dest.index!==p.index)focusPoint(dest,code[d]);
    return true;
   }
  }
  const above=p.zone==="cover"&&d==="up"?aboveCover(p.index):undefined;
  const target=p.zone==="status"&&d==="down"&&!library&&statusOrigin.current?.index===visible.length
    ?statusOrigin.current:nextPoint(p,d,counts,selectedIndex,library?tab:filter,above);
  if(!target)return true;
  const moved=focusPoint(target,code[d]);
  if(moved&&target.zone==="status"&&p.zone!=="status")statusOrigin.current=p.zone==="cover"?p:null;
  return moved;
 }
 const tabStep=(b:number|undefined)=>b===GamepadButton.BUMPER_LEFT||b===GamepadButton.TRIGGER_LEFT?-1:b===GamepadButton.BUMPER_RIGHT||b===GamepadButton.TRIGGER_RIGHT?1:0;
 const handleTabButton=(e:GamepadEvent,p:Point)=>{
  if(activityOpen&&tabStep(e.detail?.button)){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();if(e.detail?.is_repeat)return true;const b=e.detail?.button;if(b===GamepadButton.BUMPER_LEFT||b===GamepadButton.BUMPER_RIGHT){const next=(periods.indexOf(activity.pref.period)+(b===GamepadButton.BUMPER_LEFT?-1:1)+periods.length)%periods.length;selectActivityPeriod(periods[next]);}else activity.step(b===GamepadButton.TRIGGER_LEFT?-1:1);return true;}
  const step=tabStep(e.detail?.button);if(!step)return false;
  e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
  if(sortOrigin||activityOpen||completedOpen||morphOpen||downloadsOpen||e.detail?.is_repeat)return true;
  if(library){if(tabs.length>1)changeTab((tab+step+tabs.length)%tabs.length);return true;}
  if(homeTabs.length<2)return true;
  const next=(filter+step+homeTabs.length)%homeTabs.length;
  const nextGame=carouselGames(homeTabs[next],gamesForLibraryTab(homeTabs[next],games).games)[0];
  activateFilter(next);
  if(p.zone==="filter"||!nextGame)setRequest({zone:"filter",index:next});
  else if(p.zone==="cover"||p.zone==="transfer"||p.zone==="action"||p.zone==="timing"||p.zone==="media"){
   setSelection(nextGame);setRequest({zone:"cover",index:0});
  }
  return true;
 };
 const activeRail=activityOpen?3:completedOpen?2:downloadsOpen?4:morphOpen?5:library?1:0;
 const canOpenCoverMenu=(p:Point)=>p.zone==="cover"&&!!visible[p.index]&&!sortOrigin&&!activityOpen&&!completedOpen&&!downloadsOpen&&!morphOpen;
 function openCoverMenu(p:Point,e:{preventDefault():void;stopPropagation():void;currentTarget:EventTarget|null},repeat=false){
  if(!canOpenCoverMenu(p))return;
  e.preventDefault();e.stopPropagation();
  // Steam can deliver both START and the higher-level Menu event for one press.
  const time=performance.now();
  if(repeat||(lastCoverMenu.current.index===p.index&&time-lastCoverMenu.current.time<200))return;
  lastCoverMenu.current={index:p.index,time};
  const game=visible[p.index];
  const appId=game.provider?(game.id===selected?.id?nativeId:undefined):game.id;
  if(!appId){toaster.toast({title:"MorphUI",body:"Set up Play first to enable Steam game options."});return;}
  if(!showNativeGameOptions(appId>>>0,e.currentTarget))toaster.toast({title:"MorphUI",body:getNativeGameMenuDiagnostic()});
 }
 const control=(p:Point,children:ReactNode,activate:()=>void,label:string,extra="",onFocus?:()=>void)=>{
  const pickerTab=p.zone==="completedTools"&&completedPicker&&(p.index===3||p.index===4);
  const isMenuTab=p.zone==="filter"||p.zone==="activityPeriod"||pickerTab;
  const isTabTarget=p.zone==="filter"?(focus.zone==="filter"?p.index===focus.index:extra==="morph-active"):
   p.zone==="activityPeriod"?p.index===(focus.zone==="activityPeriod"?focus.index:periods.indexOf(activity.pref.period)):
   pickerTab&&p.index===(focus.zone==="completedTools"&&(focus.index===3||focus.index===4)?focus.index:completedOnlySelected?4:3);
  if(appearanceOpen&&(p.zone==="appearance"||p.zone==="rail"))completedTouchActions.current.set(p.zone+":"+p.index,()=>{if(appearance.busy||appearanceInput.current?.nativeInput()||appearancePicker.current!==(p.zone==="appearance"&&p.index>=80))return;setFocus(p);focusPoint(p,GamepadButton.DIR_DOWN);if(p.zone==="rail"){closeAppearance();setMorphOpen(false);setRequest(null);}activate();});
  if(activityOpen&&(p.zone.startsWith("activity")||p.zone==="rail"))completedTouchActions.current.set(p.zone+":"+p.index,()=>{if(activityDialog.current)return;if(p.zone==="rail"&&p.index!==3)setActivityOpen(false);setFocus(p);onFocus?.();activate();});
  if(completedOpen&&(p.zone==="completedCard"||p.zone==="completedTools"||p.zone==="letter"||p.zone==="rail"))completedTouchActions.current.set(p.zone+":"+p.index,()=>{if(addingCompleted.current)return;if(p.zone==="rail"&&p.index!==2)setCompletedOpen(false);setFocus(p);onFocus?.();activate();});
  return <Focusable key={p.zone+"-"+p.index} aria-current={p.zone==="rail"&&p.index===activeRail?"page":undefined} className={"morph-control "+extra+(p.zone==="rail"&&p.index===activeRail?" morph-active":"")+(isTabTarget?" morph-tab-target":"")+(p.zone==="rail"&&(focus.zone==="rail"?p.index===focus.index:p.index===activeRail)?" morph-rail-target":"")} data-morph-zone={p.zone} data-morph-index={p.index} focusClassName="morph-focused" noFocusRing aria-label={label} onOKActionDescription={label}
  onClickCapture={p.zone==="filter"||p.zone==="status"?e=>{
   e.preventDefault();e.stopPropagation();
   if(!sortOrigin&&!activityOpen&&!completedOpen&&!downloadsOpen&&!morphOpen)activate();
  }:undefined}
  onOKButton={p.zone==="filter"||p.zone==="status"?e=>{
   e.preventDefault();e.stopPropagation();
   if(!sortOrigin&&!activityOpen&&!completedOpen&&!downloadsOpen&&!morphOpen&&!e.detail?.is_repeat)activate();
  }:undefined}
  preferredFocus={appearanceOpen?p.zone==="appearance"&&p.index===(appearancePicker.current?80:0):activityOpen?p.zone==="activityPeriod"&&p.index===periods.indexOf(activity.pref.period):completedOpen?p.zone==="completedTools"&&p.index===(completedPicker?2:0):downloadsOpen?(downloadRows.length?p.zone==="integration"&&p.index===0:p.zone==="rail"&&p.index===4):morphOpen?p.zone==="integration"&&p.index===0:sortOrigin?p.zone==="sort"&&p.index===sortRowIndex(sort):p.zone==="cover"&&p.index===selectedIndex} onGamepadFocus={()=>{setFocus(p);onFocus?.();}} onActivate={p.zone==="filter"||p.zone==="status"?undefined:()=>{if(appearanceOpen){if(appearance.busy||appearanceInput.current?.nativeInput()||appearancePicker.current!==(p.zone==="appearance"&&p.index>=80))return;if(p.zone==="appearance")activate();else if(p.zone==="rail"){closeAppearance();setMorphOpen(false);setRequest(null);activate();}return;}if(activityOpen){if(p.zone.startsWith("activity"))activate();else if(p.zone==="rail"){if(p.index!==3)setActivityOpen(false);activate();}return;}if(completedOpen){if(addingCompleted.current)return;if(p.zone==="completedTools"||p.zone==="completedCard"||p.zone==="letter")activate();else if(p.zone==="rail"){if(p.index!==2)setCompletedOpen(false);activate();}return;}if(downloadsOpen){if(p.zone==="integration")activate();else if(p.zone==="rail"){if(p.index!==4)setDownloadsOpen(false);activate();}return;}if(morphOpen){if(p.zone==="integration")activate();else if(p.zone==="rail"){if(p.index===5){setRequest({zone:"integration",index:0});}else{setTabManagerOpen(false);setMorphOpen(false);activate();}}}else if(!sortOrigin||p.zone==="sort")activate();}}
  onSecondaryButton={completedOpen&&!completedPicker?e=>{e.preventDefault();e.stopPropagation();openCompletedPicker();}:undefined}
  onSecondaryActionDescription={completedOpen&&!completedPicker?"Add game":undefined}
  onOptionsButton={appearanceOpen&&appearancePicker.current&&p.zone==="appearance"&&p.index>=90&&p.index<102?e=>{e.preventDefault();e.stopPropagation();if(!e.detail?.is_repeat)appearanceInput.current?.remove(p.index);}:grid&&!activityOpen&&!completedOpen&&!downloadsOpen&&!morphOpen?e=>{e.preventDefault();e.stopPropagation();if(sortOrigin)closeSort();else showSort(p);}:undefined}
  onOptionsActionDescription={appearanceOpen&&appearancePicker.current&&p.zone==="appearance"&&p.index>=90&&p.index<102?"Remove saved color":grid&&!activityOpen&&!completedOpen&&!downloadsOpen&&!morphOpen?"Sort games":undefined}
  onMenuButton={canOpenCoverMenu(p)?e=>openCoverMenu(p,e,e.detail?.is_repeat):undefined}
  onContextMenu={canOpenCoverMenu(p)?e=>openCoverMenu(p,e):undefined}
  onMenuActionDescription={canOpenCoverMenu(p)?"Game options":undefined}
  onCancelButton={appearanceOpen?e=>{if(appearanceInput.current?.nativeInput())return;e.preventDefault();e.stopPropagation();if(!appearance.busy){if(appearancePicker.current)appearanceInput.current?.cancel();else closeAppearance();}}:activityOpen?e=>{e.preventDefault();e.stopPropagation();closeActivity();}:completedOpen?e=>{e.preventDefault();e.stopPropagation();closeCompleted();}:downloadsOpen?e=>{e.preventDefault();e.stopPropagation();closeDownloads();}:morphOpen?e=>{e.preventDefault();e.stopPropagation();if(tabManagerOpen){setTabManagerOpen(false);setRequest({zone:"integration",index:3});}else closeMorph();}:library?e=>{e.preventDefault();e.stopPropagation();if(sortOrigin)closeSort();else if(grid&&p.zone==="letter")setRequest({zone:"cover",index:cursor});else if(grid)home();else enterGrid(tab,true);}:undefined}
  onButtonDown={(e:GamepadEvent)=>{const b=e.detail?.button;if(b===GamepadButton.START&&canOpenCoverMenu(p)){openCoverMenu(p,e,e.detail?.is_repeat);return;}if(handleTabButton(e,p))return;if(b!==undefined&&move(p,b)){e.preventDefault();e.stopPropagation();}}}>{children}{isMenuTab&&<span className="morph-tab-line" aria-hidden="true"/>}{p.zone==="rail"&&<span className="morph-label" aria-hidden="true">{["Home","Library","Completed","Activity","Downloads","Morph","Settings","Power"][p.index]}</span>}</Focusable>;
 };
 useEffect(()=>{
  const el=root.current;if(!el)return;
  const handler=(event:Event)=>{
   const e=event as unknown as GamepadEvent;const b=e.detail?.button;
   if(b===undefined||!DIR[b]||!(event.target instanceof Element))return;
   const source=event.target.closest<HTMLElement>("[data-morph-zone][data-morph-index]");if(!source||!el.contains(source))return;
   if(move({zone:source.dataset.morphZone as Point["zone"],index:Number(source.dataset.morphIndex)},b)){event.preventDefault();event.stopPropagation();event.stopImmediatePropagation();}
  };
  const shoulderHandler=(event:Event)=>{
   const e=event as GamepadEvent;if(!tabStep(e.detail?.button)||!(event.target instanceof Element))return;
   const source=event.target.closest<HTMLElement>("[data-morph-zone][data-morph-index]");
   if(!source||!el.contains(source))return;
   handleTabButton(e,{zone:source.dataset.morphZone as Point["zone"],index:Number(source.dataset.morphIndex)});
  };
  el.addEventListener("vgp_onbuttondown",shoulderHandler,true);
  el.addEventListener("vgp_ondirection",handler,true);
  return()=>{el.removeEventListener("vgp_onbuttondown",shoulderHandler,true);el.removeEventListener("vgp_ondirection",handler,true);};
 });
 const hero=useMemo(()=>selected?[...new Set([...heroCandidates(selected),...heroFallbackCandidates(selected),...posterCandidates(selected)])]:[],[selected]);
 const search=()=>{
  let term=query;
  const submit=()=>{
   modal.Close();
   enterGrid(Math.max(0,visibleTabs.findIndex(t=>t.kind==="all")));
   setQuery(term.trim());
   if(scroll.current)scroll.current.scrollTop=0;
  };
  const modal=showModal(<ConfirmModal strTitle="Search games" strOKButtonText="Search" onOK={submit} onCancel={()=>modal.Close()}>
   <SearchField initial={query} change={v=>{term=v;}}/>
  </ConfirmModal>);
 };
 const gameOptions=()=>{
  const steamOptions=()=>{
   if(!nativeId){toaster.toast({title:"MorphUI",body:"Set up Play first to enable Steam game options."});return;}
   const anchor=root.current?.querySelector('[data-morph-zone="action"][data-morph-index="2"]')??null;
   if(!showNativeGameOptions(nativeId>>>0,anchor)){toaster.toast({title:"Steam game options",body:getNativeGameMenuDiagnostic()});nav("/library/app/"+nativeId);}
  };
  const path=gogLaunch.installDir,provider=selected?.provider,product=selected?.providerId;
  if(!provider||!product||!path||snapshot?.transfer){steamOptions();return;}
  const title=selected.title;
  let pending=false;
  type Removal={ok:boolean;reason?:string;size:number;token:string;saves:boolean;shortcut?:number;backup?:string};
  const remove=callable<[string,string,string,string,string],Removal>("remove_external_game");
  const confirm=async()=>{
   menu.Close();
   try{
    const plan=await remove(provider,account,product,path,"");
    if(!plan.ok||!plan.token)throw Error(plan.reason||"Unable to verify installation.");
    const size=plan.size>=1073741824?(plan.size/1073741824).toFixed(2)+" GiB":Math.ceil(plan.size/1048576)+" MiB";
    const dialog=showModal(<ConfirmModal strTitle={"Uninstall "+title+"?"} strOKButtonText="Delete permanently"
     onCancel={()=>dialog.Close()} onOK={async()=>{
      if(pending)return;
      pending=true;dialog.Close();
      try{
       if(getActiveUserId()!==account)throw Error("Steam account changed.");
       toaster.toast({title:"MorphUI",body:"Uninstalling "+title+"…"});
       const reply=await remove(provider,account,product,path,plan.token);
       if(!reply.ok)throw Error(reply.reason||"Uninstall failed.");
       gogLaunch.removed();
       let note="";
       if(reply.shortcut){
        note=" Steam shortcut retained.";
        try{
         const id=reply.shortcut;
         const w=window as any;
         const details=w.appDetailsStore?.GetAppDetails?.(id)??w.appDetailsStore?.GetAppDetails?.(id|0);
         const exe=String(details?.strShortcutExe??"").replace(/^"|"$/g,"");
         if(id===nativeId&&id===plan.shortcut&&exe.startsWith(path+"/")&&!exe.split("/").includes("..")&&
            typeof w.SteamClient?.Apps?.RemoveShortcut==="function"){
          await w.SteamClient.Apps.RemoveShortcut(id);
          note="";
         }
        }catch{}
       }
       toaster.toast({title:"MorphUI",body:title+" uninstalled."+note+(reply.backup?" Proton backup saved.":"")});
      }catch(e){toaster.toast({title:"MorphUI",body:String(e)});}
     }}>
     <p>Delete {size} of game files permanently? This skips Trash and cannot be undone.</p>
     <p style={{overflowWrap:"anywhere"}}>{path}</p>
     <p>{plan.saves?"Possible save files detected. ":""}Back up any saves or mods in this folder first. Close the game before continuing.</p>
     {plan.shortcut&&<p>The verified Steam shortcut will be removed. Detected Proton prefixes will be backed up in ~/.local/share/morphui/prefix-backups/.</p>}
    </ConfirmModal>);
   }catch(e){toaster.toast({title:"MorphUI",body:String(e)});}
  };
  const compatibility=async()=>{
   menu.Close();
   const request=callable<[string,string,string,string],{ok:boolean;mode:string;log:string}>("game_compatibility");
   try{
    const current=await request(provider,account,product,"");
    if(!current.ok)throw Error("Game installation unavailable.");
    const modes=[["auto","Automatic · DirectX for 20XX"],["dx","DirectX June 2010 · D3DX9 + D3DCompiler 43"],["wined3d","WineD3D · OpenGL test"],["off","Disable extra fixes"],["d3dcompiler_47","D3DCompiler 47"],["vcrun2022","Visual C++ 2022"],["xact","XACT"],["xinput","XInput"]];
    const select=async(mode:string)=>{
     try{
      if(!(await request(provider,account,product,mode)).ok)throw Error("Could not save setting.");
      panel.Close();toaster.toast({title,body:"Applies on next launch."});
     }catch(e){toaster.toast({title:"MorphUI",body:String(e)});}
    };
    const panel=showModal(<ConfirmModal strTitle="Windows components" strOKButtonText="Close" onOK={()=>panel.Close()} onCancel={()=>panel.Close()}>
     <div style={{overflowY:"auto",maxHeight:"54vh"}}>
     <div>One profile per game. DirectX downloads from Microsoft on first use.</div>
     {modes.map(([mode,label],i)=><div key={mode}>
      {i===4&&<small>Requires Winetricks and cabextract</small>}
      <Focusable preferredFocus={mode===current.mode} style={{padding:10}} onActivate={()=>void select(mode)}>{mode===current.mode?"✓ ":""}{label}</Focusable>
     </div>)}
     <Focusable style={{padding:10,whiteSpace:"pre-wrap",fontSize:14}}>Last diagnostics{"\\n"}{current.log||"No results yet."}</Focusable>
     </div>
    </ConfirmModal>);
   }catch(e){toaster.toast({title:"MorphUI",body:String(e)});}
  };
  const menu=showModal(<ConfirmModal strTitle={title} strOKButtonText="Close" onOK={()=>menu.Close()} onCancel={()=>menu.Close()}>
   <Focusable style={{padding:14}} onActivate={()=>void compatibility()}>Windows components</Focusable>
   <Focusable style={{padding:14}} onActivate={()=>{menu.Close();gogLaunch.edit();}}>Change executable</Focusable>
   {!!nativeId&&<Focusable style={{padding:14}} onActivate={()=>{menu.Close();steamOptions();}}>Steam game options</Focusable>}
   <Focusable style={{padding:14}} onActivate={confirm}>Uninstall game</Focusable>
  </ConfirmModal>);
 };
 const nav=(route:string)=>Navigation.Navigate(route);
 const profile=()=>{const account=getActiveUserId();if(/^\d{1,10}$/.test(account))Navigation.NavigateToSteamWeb("https://steamcommunity.com/profiles/"+(76561197960265728n+BigInt(account)).toString());else Navigation.NavigateToSteamWeb("https://steamcommunity.com/my/");};
 const clock=readLiveSteamClockPreference(globalThis);
 const url=meta.hltb?.data?.url;
 const hltbAction=()=>{if(url&&/^https:\/\/howlongtobeat\.com\/game\/\d+$/.test(url))Navigation.NavigateToExternalWeb(url);else unavailable();};
 const storePage=()=>{if(detailGame?.provider){if(meta.externalUrl)Navigation.NavigateToExternalWeb(meta.externalUrl);else unavailable();}else if(selected)Navigation.NavigateToSteamWeb("https://store.steampowered.com/app/"+selected.id);};
 const mediaStep=(delta:number)=>{if(images.length)setMedia(n=>(n+delta+images.length)%images.length);};
 const ach=meta.ach;const avatarUrl=avatar();
 return <div ref={root} data-menu-focus={(appearance.preview??appearance.value).menuFocus} style={appearanceStyle(appearance.preview??appearance.value)} className={"morph-home"+(library?" morph-collection":"")+(grid?" morph-library":"")+(alphabetLetter?" morph-alphabet-active":"")+(activityOpen||completedOpen||morphOpen||downloadsOpen?" morph-integrations-open":"")+(appearanceOpen?" morph-appearance-open":"")}>
  <style>{HOME_CSS}</style>
  {!activityOpen&&!completedOpen&&!morphOpen&&!downloadsOpen&&selected&&<Asset key={"hero-"+selected.id+"-"+hero.join("|")} urls={hero} game={selected} kind="hero" alt="" className="morph-hero"/>}
  {!activityOpen&&!completedOpen&&!morphOpen&&!downloadsOpen&&<div className="morph-scrim"/>}
  <nav className="morph-rail" aria-label="Navigation" aria-expanded={focus.zone==="rail"}>
   {control({zone:"rail",index:0},<FiHome/>,()=>{activateFilter(0);home();},"Home")}
   {control({zone:"rail",index:1},<LuLibrary/>,()=>enterGrid(),"Library")}
   {control({zone:"rail",index:2},<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="9" r="6"/><path d="m9.5 9 1.7 1.7 3.3-3.4M8 14l-2 7 6-2.7 6 2.7-2-7"/></svg>,openCompleted,"Completed games")}
   {control({zone:"rail",index:3},<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 21h18M5 17v-6h3v6m3 0V4h3v13m3 0V8h3v9"/></svg>,openActivity,"Game Activity")}
   {control({zone:"rail",index:4},<FiDownload/>,openDownloads,"Downloads")}

   {control({zone:"rail",index:5},<svg viewBox="0 0 120 100" aria-hidden="true"><path fill="currentColor" d="M12 80V34Q12 17 29 17H34Q43 17 50 30L60 48L70 30Q77 17 86 17H91Q108 17 108 34V80L89 69V38Q89 33 85 39L68 66Q60 78 52 66L35 39Q31 33 31 38V69Z"/></svg>,()=>{setActivityOpen(false);setCompletedOpen(false);setDownloadsOpen(false);setMorphOpen(true);setRequest({zone:"integration",index:3});},"Morph")}
   {control({zone:"rail",index:6},<FiSettings/>,()=>nav("/settings"),"Steam Settings")}
   {control({zone:"rail",index:7},<FiPower/>,()=>{try{Navigation.OpenPowerMenu();}catch{toaster.toast({title:"MorphUI",body:"Steam power menu unavailable."});}},"Power","morph-power")}
   <span className="morph-indicator" aria-hidden="true" hidden/>
  </nav>
  <div className="morph-main" style={activityOpen||completedOpen||morphOpen||downloadsOpen?{display:"none"}:undefined}>
  <header className="morph-header">
   <div className="morph-tab-shell"><span className="morph-bumper">L1</span><div className="morph-tab-viewport"><div className="morph-filters">{library?tabs.map((name,i)=>control({zone:"filter",index:i},name,()=>changeTab(i),name,!query&&i===tab?"morph-active":"")):homeNames.map((name,i)=>control({zone:"filter",index:i},name,()=>activateFilter(i),name,i===filter?"morph-active":""))}</div></div><span className="morph-bumper">R1</span></div>
   <div className="morph-status">
    {trayDownload&&control({zone:"status",index:0},<span className="morph-tray-download"><span className="morph-tray-art">{trayGame?<Asset key={trayGame.id+":"+(trayGame.poster||"")} game={trayGame} urls={[...posterCandidates(trayGame),...heroCandidates(trayGame)]} alt={trayGame.title} fallback={<FiDownload/>}/>:<FiDownload/>}</span><span className="morph-tray-track"><span style={{width:typeof trayPercent==="number"&&Number.isFinite(trayPercent)?Math.max(0,Math.min(100,trayPercent))+"%":"0%"}}/></span></span>,openTrayDownload,(trayGame?.title||"Downloads")+(typeof trayPercent==="number"?" · "+trayPercent+"%":"")+(activeDownloads.length>1?" · "+activeDownloads.length+" active":""),"morph-tray-control")}
    {control({zone:"status",index:0+(trayDownload?1:0)},<MdSearch/>,search,"Search games")}
    {control({zone:"status",index:1+(trayDownload?1:0)},<MdNotificationsNone/>,()=>Navigation.OpenQuickAccessMenu(QuickAccessTab.Notifications),"Notifications")}
    {control({zone:"status",index:2+(trayDownload?1:0)},device.wifi?.enabled===false||device.wifi?.connected===false?<MdWifiOff/>:<MdWifi/>,()=>nav("/settings/internet"),device.wifi?"Network settings":"Network status unavailable")}
    {device.battery&&<small>{device.battery.percent}%</small>}
    {control({zone:"status",index:3+(trayDownload?1:0)},<BatteryIcon battery={device.battery}/>,()=>nav("/settings/power"),"Power settings","morph-battery-control")}
    <time>{time.toLocaleTimeString([],clock===null?{hour:"2-digit",minute:"2-digit"}:{hour:"2-digit",minute:"2-digit",hour12:!clock})}</time>
    {control({zone:"status",index:4+(trayDownload?1:0)},avatarUrl?<Asset key={avatarUrl} urls={[avatarUrl]} alt="" fallback={<MdAccountCircle/>}/>:<MdAccountCircle/>,profile,"Steam profile")}

   </div>
  </header>
  {grid?<section aria-label="Library">
   <div className="morph-toolbar"><strong>{query?"Search":"Library"}</strong><small>{query?list.length+(list.length===1?" game":" games")+" · "+query.slice(0,28):libraryTabCount(list.length,currentTab)}</small>
    {control({zone:"tools",index:0},<><MdFilterList/>{availabilityIndex?availability[availabilityIndex]:"Filter"}</>,()=>{
     setAvailability((availabilityIndex+1)%3);setLibraryId(undefined);setTopRow(0);if(scroll.current)scroll.current.scrollTop=0;
    },"Cycle installation filter")}
    {notice&&<span>{notice}</span>}
    {control({zone:"tools",index:1},<><MdSort/>{sortLabel(sort)}</>,showSort,"Sort games")}
   </div>
   <div className="morph-grid" ref={scroll} onScroll={e=>{const el=e.currentTarget;const step=rowHeight(el);if(step>0)setTopRow(Math.max(0,Math.floor((el.scrollTop+.5)/step)));}}>
    {!list.length&&<p>No games match this filter.</p>}
    <div className="morph-grid-spacer" style={{height:"calc("+Math.ceil(list.length/7)+" * var(--grid-step) + var(--grid-fade))"}}>
    {gridRenderRows(topRow,rowsInView,Math.ceil(list.length/7)).map(row=>
     <div key={row} className="morph-grid-row" style={{position:"absolute",left:0,right:0,top:"calc("+row+" * var(--grid-step))"}}>
     {list.slice(row*7,row*7+7).map((g,j)=>{
      const data=downloads.get(g.id);
      return control({zone:"cover",index:row*7+j},<><span className="morph-tile-art">
       <Asset key={g.id+":"+(g.poster||"")} urls={posterCandidates(g)} game={g} alt={g.title} fallback={<span>{g.title}</span>}/>
       {data?.transfer?<DownloadCard snapshot={data} selected={false}/>:g.installed&&<MdCheckCircle className="morph-check" aria-label="Installed"/>}
       {(currentTab.kind==="all"||currentTab.kind==="installed")&&<StoreMark game={g}/>}
      <GridInfo game={g}/></span></>,()=>{if(g.nonSteam&&!g.provider){openDetails(g);return;}setLibraryId(g.id);setScreen("detail");setRequest({zone:"action",index:0});},g.title,"morph-tile",()=>{setLibraryId(g.id);revealCard(row*7+j);});
     })}</div>)}
    </div>
   </div>

  </section>:<>
  <div className="morph-carousel-wrap">
   <section className="morph-carousel" aria-label="Games">
    {visible.map((g,i)=>{
     const data=downloads.get(g.id);
     const active=i===selectedIndex;
     return <div key={g.id} className={"morph-cover"+(active?" morph-selected":"")}>
      {control({zone:"cover",index:i},
        <Asset key={g.id+":"+(g.poster||"")} urls={posterCandidates(g)} game={g} alt={g.title}
          fallback={<span className="morph-cover-name">{g.title}</span>}/>,
        ()=>{setSelection(g);if(!g.provider&&!data?.transfer)trackLaunch(g);if(data?.transfer){if(active)enterTransfer();return;}if(active){if(g.provider)gogLaunch.activate();else install.launch();return;}if(g.provider){void activateExternalGame(g,getActiveUserId()||"");return;}if(data?.installed??g.installed){play({...g,installed:true});return;}if(!openSteamInstallWizard(g.id,g.nonSteam).opened)toaster.toast({title:"MorphUI",body:"Steam could not open the installation dialog."});},
        data?.transfer?"Download controls":g.title,"morph-poster",()=>setSelection(g))}
      {data?.transfer&&<DownloadCard snapshot={data} selected={active}
        controls={active&&<DownloadButtons resume={install.resumable} toggle={install.toggle} cancel={install.cancel}
          button={(index,icon,action,label)=>control({zone:"transfer",index},icon,action,label,"morph-transfer-button")}/>}/>}
     </div>;
    })}
    {!visible.length&&<p>No games available. Sync the connected store in Morph settings.</p>}
   </section>
   {control({zone:"cover",index:visible.length},<>{library?"Library":"See all"} <MdChevronRight/></>,()=>enterGrid(library?tab:homeLibraryIndex,library),"Open library","morph-seeall")}
  </div>

   {selected&&<section className="morph-detail">
   <div className="morph-gameinfo">
    <h1 key={selected.id} ref={title}><span>{selected.title}</span></h1>
    <div className="morph-owned"><span>Owned on {detailGame?.provider==="gog"?"GOG":detailGame?.provider==="epic"?"Epic Games":"Steam"}</span>{!detailGame?.provider&&<ProtonDBBadge rating={meta.proton} appId={selected.id}/>}</div>
    <div className="morph-actions">
     {selected.provider?control({zone:"action",index:0},<>{gogLaunch.label==="Play"&&!snapshot?.transfer?<MdPlayArrow/>:<MdDownload/>}{snapshot?.transfer?install.label:gogLaunch.label}</>,()=>{if(snapshot?.transfer){enterTransfer();return;}if(!selected.providerId){unavailable();return;}gogLaunch.activate();},"Install","morph-primary"):control({zone:"action",index:0},<>{install.mode==="play"?<MdPlayArrow/>:<MdDownload/>}{install.label}</>,
       snapshot?.transfer?enterTransfer:()=>{trackLaunch(selected);install.launch()},snapshot?.transfer?"Download controls":install.label,
       "morph-primary"+(snapshot?.transfer?" morph-downloading":""))}
     {(!selected.provider&&install.mode==="install"||selected.provider&&gogLaunch.label==="Install"&&!snapshot?.transfer)&&<span className="morph-space">Space required:<br/>{selected.provider?gogSpace:space==="Unavailable"&&!meta.store?"…":space}</span>}
     {control({zone:"action",index:1},<MdSportsEsports/>,()=>{if(nativeId)nav(controllerSettingsRoute(nativeId));else toaster.toast({title:"MorphUI",body:"Set up Play first to enable Steam controller settings."});},"Controller settings","morph-soft-focus")}
     {control({zone:"action",index:2},<MdSettings/>,gameOptions,"Game options","morph-soft-focus")}
    </div>
    <p>Description:</p><p className="morph-description">{!meta.store?"Loading…":meta.store.description||meta.store.error||"Description unavailable."}</p>
    {control({zone:"action",index:3},<>{detailGame?.provider==="gog"?"GOG":detailGame?.provider==="epic"?"Epic":"Steam"} page <FiExternalLink/></>,storePage,"Store page","morph-accent-button")}
   </div>
   <div className="morph-metrics">
    <h2><MdTimer/>How long to Beat</h2>
    <div className="morph-times">{[[fmt(meta.hltb?.data?.main),"MAIN STORY"],[fmt(meta.hltb?.data?.extras),"MAIN + EXTRAS"],[fmt(meta.hltb?.data?.completionist),"COMPLETIONIST"],[yourPlaytime(account,linked?{...linked,playtimeMinutes:selected.playtimeMinutes}:selected,nativeId),"YOUR PLAYTIME"]].map(([value,label])=><div key={label}><strong>{value}</strong><small>{label}</small></div>)}</div>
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
     <div className="morph-media-frame">{images.length?<Asset key={selected.id+":"+media+":"+images[media%images.length]} urls={[...images.slice(media%images.length),...images.slice(0,media%images.length)]} alt="Official screenshot" fallback={<p>Screenshot unavailable.</p>}/>:<p>{meta.store?(meta.store.error||"Screenshots unavailable."):"Loading…"}</p>}</div>
     {control({zone:"media",index:1},<MdChevronRight/>,()=>mediaStep(1),"Next screenshot","morph-media-arrow morph-soft-focus morph-next")}
    </div>
    {control({zone:"media",index:2},"Steam media library",()=>nav("/media"),"Open local Steam media library","morph-accent-button")}

   </div>
  </section>}
  </>}
  </div>
  {grid&&!activityOpen&&!completedOpen&&<div className={"morph-alphabet-overlay"+(alphabetLetter?" morph-alphabet-visible":"")} aria-hidden="true"><span>{alphabetLetter??lastAlphabetLetter}</span></div>}
  {grid&&starts.size>0&&!activityOpen&&!completedOpen&&!morphOpen&&!downloadsOpen&&<div className="morph-alphabet-layer"><div className="morph-letters" aria-label="Library alphabet"
    onPointerDown={e=>{if(!e.isPrimary||e.button!==0)return;drag.current=e.pointerId;e.currentTarget.setPointerCapture(e.pointerId);scrub(e);}}
    onPointerMove={e=>scrub(e)} onPointerUp={e=>scrub(e,true)}
    onPointerCancel={()=>{drag.current=null;setPreview(null);}}
    onLostPointerCapture={()=>{drag.current=null;setPreview(null);}}>
    {alphabet.map((letter,i)=>starts.has(i)?
    control({zone:"letter",index:i},letter,()=>jump(starts.get(i)!),"Jump to "+letter,(alphabetLetter??initial(selected?.title??""))===letter?"morph-current":""):
    <span key={letter}>{letter}</span>)}</div></div>}
  {activityOpen&&<ActivityPage a={activity} control={control} selectPeriod={selectActivityPeriod} customDates={customActivityDates} selectSource={selectActivitySource} sessionDetails={activitySessionDetails} art={activityArt} completedReady={completedStore.ready} status={<div className="morph-integration-status">{device.wifi?.enabled===false||device.wifi?.connected===false?<MdWifiOff/>:<MdWifi/>}{device.battery&&<small>{device.battery.percent}%</small>}<BatteryIcon battery={device.battery}/><time>{time.toLocaleTimeString([],clock===null?{hour:"2-digit",minute:"2-digit"}:{hour:"2-digit",minute:"2-digit",hour12:!clock})}</time></div>}/>}
  {completedOpen&&<section className={"morph-integration-page morph-completed-page"+(completedPicker?" morph-completed-select-page":"")} aria-label={completedPicker?"Add games":"Completed games"}>
    <header className="morph-completed-header">{completedPicker?<div className="morph-completed-heading"><small>Completed games</small><h1>Add games</h1></div>:<h1>Completed games</h1>}
     <div className="morph-completed-tools">
      {completedPicker?<>
       {control({zone:"completedTools",index:0},<><MdClose/> Cancel</>,closeCompleted,"Cancel selection","morph-completed-button")}
       {control({zone:"completedTools",index:1},<><MdDone/> {completedPending?"Saving…":"Save selection · "+completedSelected.length}</>,()=>void applyCompletedSelection(),"Save selection","morph-completed-button morph-completed-add"+(!completedSelected.length||completedPending?" morph-completed-disabled":""))}
      </>:<>
       {control({zone:"completedTools",index:0},<>+ Add games</>,openCompletedPicker,"Add completed games","morph-completed-button morph-completed-add")}
       {control({zone:"completedTools",index:1},<><MdSort/> Sort: {completedSort==="year"?"Year":completedSort==="title"?"Name":"Playtime"}</>,()=>{setCompletedSort(s=>s==="year"?"title":s==="title"?"duration":"year");setRequest({zone:"completedTools",index:1});},"Change sorting","morph-completed-button")}
      </>}
     </div>
    </header>
    {completedPicker&&<div className="morph-completed-picker-toolbar">
      {control({zone:"completedTools",index:2},<><MdSearch/><span>{completedQuery||"Search all games…"}</span></>,searchCompleted,"Search games","morph-completed-button morph-completed-search")}
      <div className="morph-completed-segments">
       {control({zone:"completedTools",index:3},"All games",()=>{setCompletedOnlySelected(false);setCompletedLimit(80);},"All games","morph-completed-button morph-completed-segment")}
       {control({zone:"completedTools",index:4},"Selected only ("+completedSelected.length+")",()=>{setCompletedOnlySelected(true);setCompletedLimit(80);},"Selected games","morph-completed-button morph-completed-segment")}
      </div>
      <small>{pickable.length} games</small>
    </div>}
    {!completedPicker&&completedStore.ready&&<div className="morph-completed-summary"><span><strong>{completedStats.games.toLocaleString("en-US")}</strong> games</span><span aria-hidden="true">·</span><span><strong>{completedStats.known?(completedStats.minutes/60).toLocaleString("en-US",{minimumFractionDigits:1,maximumFractionDigits:1})+" h":"—"}</strong> played</span><span aria-hidden="true">·</span><span><strong>{completedStats.achievementKnown?completedStats.unlocked.toLocaleString("en-US"):"—"}</strong> achievements</span></div>}
    {completedPending&&<div role="status" className="morph-completed-batch-progress"><span>Retrieving game statistics · {completedProgress.done}/{completedProgress.total}</span><progress max={Math.max(1,completedProgress.total)} value={completedProgress.done}/></div>}
    {!completedStore.ready?<p role="status">{completedStore.error||"Loading completed games…"}</p>:completedCount===0?<p>{completedPicker?(completedOnlySelected?"No selected games match this search.":"No matching games."):"No completed games. Add a game you have finished."}</p>:<div className="morph-completed-body"><div className={"morph-completed-grid"+(completedPicker?" morph-completed-picker morph-completed-picker-list":" morph-completed-archive")} key={completedPicker?"completed-picker":"completed"+completedSort}>
      {completedPicker?<><div className="morph-completed-columns morph-completed-picker-columns" aria-hidden="true"><span>Game</span><span>Source</span><span>Status</span><span>Select</span></div>{pickerRows.map((g,i)=>{
       const key=completedKey(g),checked=completedSelection.has(key);
       return control({zone:"completedCard",index:i},<><span className="morph-completed-art"><Asset key={key} game={g} urls={[...heroCandidates(g),...heroFallbackCandidates(g),...posterCandidates(g)]} kind="hero" lazy alt="" fallback={<FiImage/>}/></span><span className="morph-completed-title"><strong>{g.title}</strong></span><span className="morph-completed-value morph-completed-picker-source">{sourceLabel(gameSource(g))}</span><span className="morph-completed-value morph-completed-picker-status">{g.installed?"Installed":"Not installed"}</span>{checked?<MdCheckBox className="morph-completed-checkbox"/>:<MdCheckBoxOutlineBlank className="morph-completed-checkbox"/>}</>,()=>toggleCompletedGame(key),(checked?"Deselect ":"Select ")+g.title+" · "+sourceLabel(gameSource(g))+" · "+(g.installed?"Installed":"Not installed"),"morph-completed-card morph-completed-list-row"+(checked?" morph-completed-checked":""));
      })}{pickerHasMore&&control({zone:"completedCard",index:pickerRows.length},"Show more games ("+(pickable.length-pickerRows.length)+" remaining)",()=>{setCompletedLimit(n=>n+80);},"Show more games","morph-completed-card morph-completed-list-more")}</>:
      <><div className="morph-completed-columns" aria-hidden="true"><span>Game</span><span>Your playtime</span><span>HLTB</span><span>Achievements</span><span>First played</span><span>Completed</span></div>{completedEntries.map((e,i)=>{const g=completedGames.get(e.key)??savedGame(e);return control({zone:"completedCard",index:i},<><span className="morph-completed-art"><Asset key={e.key} game={g} urls={[...heroCandidates(g),...heroFallbackCandidates(g),...posterCandidates(g)]} kind="hero" lazy alt="" fallback={<FiImage/>}/></span><CompletedData entry={e}/></>,()=>editCompleted(g,e,{zone:"completedCard",index:i}),e.title+" · "+sourceLabel(e.source),"morph-completed-card morph-completed-archive-row");})}</>}
     </div>{completedAlphabetEnabled&&<div className="morph-completed-letters" aria-label="Completed games alphabet">
      {completedLetterOrder.map((letter,i)=>completedTargets.has(letter)?control({zone:"letter",index:i},letter,()=>jumpCompletedLetter(i),"Jump to "+letter,(completedLetter===letter?"morph-completed-letter-active":"")):<span key={letter}>{letter}</span>)}
     </div>}</div>}
   </section>}
  {completedOpen&&<div className={"morph-alphabet-overlay"+(completedLetter?" morph-alphabet-visible":"")} aria-hidden="true"><span>{completedLetter??""}</span></div>}

  {downloadsOpen&&<section className="morph-integration-page morph-download-page" aria-label="Downloads"><header className="morph-integration-header"><h1>Downloads</h1></header>{!downloadRows.length?<p>No active downloads.</p>:<div className="morph-download-list">{downloadRows.map(({game,snapshot},i)=><DownloadRow key={game.id} game={game} snapshot={snapshot} disk={disks[game.id]} offset={i*3} button={(index,icon,action,label)=>control({zone:"integration",index},icon,action,label,"morph-transfer-button")}/>)}</div>}</section>}
  {morphOpen&&tabManagerOpen&&<section className="morph-integration-page morph-tabs-page">{!tabsReady&&<p role="status">Tab settings are unavailable. Changes cannot be saved until the account loads.</p>}<TabManager tabs={tabDefs} games={games} firstRef={tabManagerFirst} onFocusRail={()=>focusPoint({zone:"rail",index:5},GamepadButton.DIR_LEFT)} onClose={()=>{setTabManagerOpen(false);setRequest({zone:"integration",index:3});}} onSave={saveTabs}/></section>}
  {morphOpen&&!tabManagerOpen&&!appearanceOpen&&<section className="morph-integration-page" aria-label="Morph integrations">
   <header className="morph-integration-header"><h1>Morph <small className="morph-ui-revision">0.2.29</small></h1><div className="morph-integration-status">{device.wifi?.enabled===false||device.wifi?.connected===false?<MdWifiOff/>:<MdWifi/>}{device.battery&&<small>{device.battery.percent}%</small>}<BatteryIcon battery={device.battery}/><time>{time.toLocaleTimeString([],clock===null?{hour:"2-digit",minute:"2-digit"}:{hour:"2-digit",minute:"2-digit",hour12:!clock})}</time></div></header>
   <h2 className="morph-library-heading">Library</h2>{control({zone:"integration",index:3},<><LuLibrary/><span className="morph-integration-name"><strong>Tab Manager</strong><small>Manage library tabs</small></span><FiChevronRight className="morph-integration-chevron"/></>,()=>setTabManagerOpen(true),"Tab Manager","morph-integration-row")}
   {control({zone:"integration",index:4},<><FiSettings/><span className="morph-integration-name"><strong>Appearance</strong><small>Global colors and surfaces</small></span><FiChevronRight className="morph-integration-chevron"/></>,()=>{setAppearanceOpen(true);setRequest({zone:"appearance",index:0});},"Appearance","morph-integration-row")}
   <h2 className="morph-integrations-heading">Integrations</h2>
   <div className="morph-integration-list">
   {[{name:"SteamGridDB",description:"Game artwork",icon:<FiImage/>},{name:"GOG",description:"Game library",icon:<FiShoppingBag/>},{name:"Epic Games",description:"Game library",icon:<FiShoppingBag/>}].map((item,index)=>control({zone:"integration",index},<>{item.icon}<span className="morph-integration-name"><strong>{item.name}</strong><small>{item.description}</small></span><span className="morph-integration-state">{<>{(index===0?sgdbConfigured:index===1?gogConnected:epicConnected)?<MdCheck className="morph-provider-connected" aria-hidden="true"/>:<MdClose className="morph-provider-disconnected" aria-hidden="true"/>}{(index===0?sgdbConfigured:index===1?gogConnected:epicConnected)?"Connected":"Not connected"}</>}</span><FiChevronRight className="morph-integration-chevron"/></>,()=>openProvider(index),item.name,"morph-integration-row"))}
   </div>

  </section>}
  {morphOpen&&appearanceOpen&&<AppearancePanel store={appearance} games={games} art={g=><Asset key={g.id+":"+(g.poster||"")} game={g} urls={posterCandidates(g)} alt="" fallback={<FiImage/>}/>} control={control} onClose={closeAppearance} inputRef={appearanceInput} onPicker={open=>{appearancePicker.current=open;}} onFocus={index=>setRequest({zone:"appearance",index})}/>}
  {!activityOpen&&!completedOpen&&!morphOpen&&sortOrigin&&<div className="morph-sort-layer" onClick={e=>{if(e.target===e.currentTarget)closeSort();}}>
   <section role="dialog" aria-modal="true" aria-label="Sort games" className="morph-sort-panel">
    <h2><MdSort/> Sort games</h2>
    {sortRows.map((row,index)=>{
     const [id,text]=row.choices[draft[index]];
     const focused=focus.zone==="sort"&&focus.index===index;
     const arrow=(step:number)=><button type="button" tabIndex={-1}
      aria-label={step<0?"Previous direction":"Next direction"}
      onPointerDown={e=>e.preventDefault()} onClick={e=>{
       e.stopPropagation();
       setDraft(old=>changeDirection(old,index,step));
       focusPoint({zone:"sort",index},GamepadButton.DIR_RIGHT);
      }}>{step<0?<MdChevronLeft/>:<MdChevronRight/>}</button>;
     return <div key={row.title} className="morph-sort-row">
      {control({zone:"sort",index},row.title,()=>chooseSort(id),
       row.title+" "+text+(id===sort?" (selected)":""),"morph-sort-choice")}
      <div className="morph-direction">
       {focused&&text&&arrow(-1)}{text}{focused&&text&&arrow(1)}
       {id===sort&&<MdCheck className="morph-applied" aria-label="Applied"/>}
      </div>
     </div>;
    })}
   </section>
  </div>}
  <div className="morph-hints" aria-hidden="true" style={appearanceOpen?{display:"none"}:undefined}>{activityOpen&&<><span><b>L1/R1</b> Period</span><span><b>L2/R2</b> Previous / Next</span></>}<span><b>A</b> {sortOrigin?"Apply":"Select"}</span>{completedOpen&&!completedPicker&&<span><b>X</b> Add game</span>}<span><b>B</b> Back</span></div>
 </div>;
}
