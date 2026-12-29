import {BackupPage} from "./pages/BackupPage";
import {BACKUP_CSS} from "./styles/backup";
import {backupMove} from "./backupCore";
import {FiArchive} from "react-icons/fi";
import {DOWNLOAD_CSS} from "./styles/downloads";
import {downloadPrefs,savePrefs} from "./DownloadOptions";
import type {Prefs} from "./downloadManagerCore";
import {settingsMove} from "./downloadSettingsNavigation";
import {DownloadSettingsPage} from "./pages/DownloadSettingsPage";
import {DOWNLOAD_SETTINGS_CSS} from "./styles/downloadSettings";
import {windowsComponents} from "./DownloadSetup";
import {FooterButton,type FooterAction} from "./components/FooterButton";
import {ActivityPage,ActivityDates,useActivity,filterLabel,duration} from "./GameActivity";
import {activityMove,activityRange,periods,sources,sessionDuration,type Period,type SourceFilter,type ActivityIdentity,type ActivitySession} from "./activityCore";
import {useCompleted} from "./CompletedGames";
import {completedKey,completionAlphabetMove,sourceLabel,gameSource,isControlTap} from "./completedCore";
import {linkShortcut,trackShortcut,subscribePlaytime,yourPlaytime} from "./playtime";
import {carouselGames} from "./carousel";

import {sortRows,sortRowIndex,changeDirection} from "./homeSort";
import {letterForTitle as initial} from "./libraryAlphabet";
import {DEFAULT_LIBRARY_TABS,visibleLibraryTabs,visibleHomeTabs,gamesForLibraryTab,type LibraryTab} from "./libraryTabs";
import {TabManager} from "./TabManager";
import {useInstall} from "./DownloadCard";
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
import {bindMenuLine,bindTabLine,bindHomeFooter} from "./homeEffects";
import {QuickAccessTab,footerClasses,Focusable,ConfirmModal,showModal,GamepadButton,getGamepadNavigationTrees,Navigation,type GamepadEvent} from "@decky/ui";
import {MdClose,MdSort,MdCheck,MdSearch,MdWifi,MdWifiOff,MdChevronRight,MdChevronLeft} from "react-icons/md";
import {FiSettings,FiImage,FiShoppingBag,FiChevronRight} from "react-icons/fi";
import {LuLibrary} from "react-icons/lu";
import {getLibraryGames,heroCandidates,heroFallbackCandidates,posterCandidates,openDetails,type LibraryGame,getActiveUserId} from "./steam";
import {takeNativeGamepadFocus,type SteamFocusTree} from "./nativeGamepadFocusCore";
import {railStep,type Point,type Direction} from "./navigation";
import {HOME_CSS} from "./homeStyle";
import {CARD_SKEW} from "./styles/cardSkew";
import {WHAT_TO_PLAY_CSS} from "./styles/whatToPlay";
import {useWhatToPlay} from "./pages/useWhatToPlay";
import {WhatToPlayPage} from "./pages/WhatToPlayPage";
import {recommendationMove,WHAT_TO_PLAY_RAIL} from "./whatToPlayCore";
import {BUTTON_APPEARANCE} from "./styles/buttonAppearance";
import {AppearancePanel,useAppearance,appearanceStyle,type AppearanceInput} from "./appearance";
import {layoutIndex,sectionIndex} from "./appearanceEditorNavigation";
import {useMetadata,useInstallSpace} from "./metadata";
import {controllerSettingsRoute} from "./steamControllerEditorCore";
import {showNativeGameOptions,getNativeGameMenuDiagnostic} from "./nativeGameContextMenu";
import {readLiveSteamClockPreference} from "./steamClock";
import {BatteryIcon} from "./BatteryIcon";
import {Asset,CardArtwork} from "./components/GameArtwork";
import {SearchField} from "./components/SearchField";
import {NavigationRail} from "./components/NavigationRail";
import {StatusBar} from "./components/StatusBar";
import {useStatus,avatar} from "./core/deviceStatus";
import {activateHomeCover,activateHomePrimary} from "./core/homeLaunchActions";
import {classicLayout,DEFAULT_HOME_LAYOUT,resolveHomeLayout,HOME_LAYOUT_IDS,type HomeLayoutId} from "./layouts/homeLayoutRegistry";
import type {HomeLayoutNavigation,HomeNavigationMemory,HomeNavigationState} from "./layouts/homeLayoutNavigation";
import {downloadsMove,morphMove,libraryMove} from "./core/pageNavigation";
import {useLibraryPage} from "./pages/useLibraryPage";
import {LibraryPage} from "./pages/LibraryPage";
import {useCompletedPage} from "./pages/useCompletedPage";
import {CompletedGamesPage} from "./pages/CompletedGamesPage";
import {useDownloadsPage} from "./pages/useDownloadsPage";
import {DownloadsPage} from "./pages/DownloadsPage";
import {useHomeLayout} from "./layouts/useHomeLayout";
import {splitAppearance,libraryAppearanceFrom} from "./appearanceCore";
import {RibbonCropDialog} from "./layouts/RibbonCropDialog";
import {cropKey} from "./layouts/RibbonArtwork";
import {gameStep,shotStep,shotWindow} from "./layouts/featureNavigation";
import {dataSwipeIndex} from "./layouts/dataCarouselCore";
import {dataSwipeWidth} from "./layouts/dataGeometry";

let rememberedId:number|undefined;
let rememberedHomeTab="Installed";
const DIR:Partial<Record<number,Direction>>={[GamepadButton.DIR_LEFT]:"left",[GamepadButton.DIR_RIGHT]:"right",[GamepadButton.DIR_UP]:"up",[GamepadButton.DIR_DOWN]:"down"};
const code:Record<Direction,GamepadButton>={left:GamepadButton.DIR_LEFT,right:GamepadButton.DIR_RIGHT,up:GamepadButton.DIR_UP,down:GamepadButton.DIR_DOWN};
const sgdbStatus=callable<[],{has_key:boolean;enabled:boolean}>("get_steamgriddb_settings");
const epicStatus=callable<[string],{connected:boolean}>("get_epic_account");
const gogStatus=callable<[string],{connected:boolean;count?:number}>("get_gog_account");
const unavailable=()=>toaster.toast({title:"MorphUI",body:"This integration is not available in this version."});
const sameGames=(a:LibraryGame[],b:LibraryGame[])=>JSON.stringify(a)===JSON.stringify(b);

export function Home({onNativeHome}:{onNativeHome:()=>void}){
 const [screen,setScreen]=useState<"home"|"grid"|"detail">("home");
 const grid=screen==="grid",library=screen!=="home";
 // A new Home layout must not change the independent Library grid/detail view.
 const homeLayout=useHomeLayout();
 const activeHomeLayout=resolveHomeLayout(homeLayout.id);
 const layout=library?classicLayout:activeHomeLayout;
 const ActiveHomeLayout=layout.view;
 const navigation=layout.navigation,geometry=layout.geometry;
 const [morphOpen,setMorphOpen]=useState(false);
 const [backupOpen,setBackupOpen]=useState(false);
 const [appearanceRevision,setAppearanceRevision]=useState(0);
 const appearance=useAppearance(homeLayout.id,appearanceRevision);
 const libraryAppearance=useAppearance(homeLayout.id===DEFAULT_HOME_LAYOUT?null:DEFAULT_HOME_LAYOUT,appearanceRevision);
 const [appearanceOpen,setAppearanceOpen]=useState(false);
 const [editorLayout,setEditorLayout]=useState<HomeLayoutId>(DEFAULT_HOME_LAYOUT);
 const editorAppearance=useAppearance(appearanceOpen?editorLayout:null);
 const editorDefinition=resolveHomeLayout(editorLayout);
 const applyEditor=async(next:import("./appearanceCore").Appearance)=>{
  if(!homeLayout.ready||!editorAppearance.ready||homeLayout.busy)return false;
  if(!await editorAppearance.apply(next))return false;
  setAppearanceRevision(n=>n+1);
  return editorLayout===homeLayout.id||await homeLayout.select(editorLayout);
 };const appearancePicker=useRef(false);const appearanceInput=useRef<AppearanceInput|null>(null);
 const [downloadsOpen,setDownloadsOpen]=useState(false);
 const [completedOpen,setCompletedOpen]=useState(false);
 const [activityOpen,setActivityOpen]=useState(false);
 const [recommendOpen,setRecommendOpen]=useState(false);
 const sharedPageOpen=recommendOpen||activityOpen||completedOpen||downloadsOpen||morphOpen;
 const restoreNavigation=sharedPageOpen?classicLayout.navigation:navigation;
 const [sgdbConfigured,setSgdbConfigured]=useState(false),[gogConnected,setGogConnected]=useState(false),[epicConnected,setEpicConnected]=useState(false);
 const closeAppearance=()=>{editorAppearance.setPreview(null);appearancePicker.current=false;setAppearanceOpen(false);setRequest({zone:"integration",index:4});};
 const closeMorph=()=>{setBackupOpen(false);setAppearanceOpen(false);setTabManagerOpen(false);setMorphOpen(false);setRequest({zone:"rail",index:5});};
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
 const activityDialog=useRef(false);
 const completedTouchActions=useRef(new Map<string,()=>void>());
 completedTouchActions.current.clear();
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

 const [request,setRequest]=useState<Point|null>(null);
 const returnToEnd=useRef<HomeLayoutId|null>(null);
 const dataSwipeAction=useRef<(delta:number,width:number)=>void>(()=>{});
 const lastCoverMenu=useRef({index:-1,time:-Infinity});
 const root=useRef<HTMLDivElement>(null);
 const title=useRef<HTMLHeadingElement>(null);
 useEffect(()=>{
  if(root.current)return bindHomeFooter(root.current,footerClasses?.BasicFooter??"");
 },[]);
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
 const [viewer,setViewer]=useState<number|null>(null);
 const {device,time}=useStatus();
 const activity=useActivity(account,activityOpen,completedStore.entries,time);
 useEffect(()=>{const refresh=()=>{try{const next=getLibraryGames();setGames(old=>sameGames(old,next)?old:next);}catch(e){console.warn("[MorphUI] Steam library unavailable",e);}};refresh();const t=window.setInterval(refresh,5000);return()=>clearInterval(t);},[]);
 const filtered=useMemo(()=>carouselGames(homeTab,gamesForLibraryTab(homeTab,games).games),[games,homeTab]);
 const libraryPage=useLibraryPage({games,currentTab,library,grid,overlayOpen:sharedPageOpen,focus,request,setRequest});
 const {libraryId,setLibraryId,topRow,setTopRow,rowsInView,scroll,sort,alphabet,query,setQuery,setAvailability,list,sortOrigin,setSortOrigin,draft,setDraft,showSort,closeSort,chooseSort,cursor,starts,drag,setPreview,alphabetLetter,lastAlphabetLetter,scrub,jump,revealCard}=libraryPage;
 const visible=grid?list:library?list.slice(cursor,cursor+1):filtered;
 const selectedIndex=grid?cursor:Math.max(0,visible.findIndex(g=>g.id===id));const selected=visible[selectedIndex];
 useEffect(()=>geometry.observeSelection(root.current),[geometry,selectedIndex,selected?.id,screen,visible.length,homeTab.id]);
 useEffect(()=>geometry.observeTitle(title.current),[geometry,selected?.id,selected?.title,screen]);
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
 const openActivity=()=>{setRecommendOpen(false);setCompletedOpen(false);setDownloadsOpen(false);setMorphOpen(false);setSortOrigin(null);setActivityOpen(true);setRequest({zone:"activityPeriod",index:periods.indexOf(activity.pref.period)});};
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
 const completedPage=useCompletedPage({account,completedStore,completedOpen,setCompletedOpen,games,externalGames,bindings,root,focus,request,setFocus,setRequest});
 const {completedPicker,completedSort,completedLimit,completedOnlySelected,setCompletedPreview,addingCompleted,completedDialog,completedAlphabetAction,completedEntries,pickerRows,completedCount,completedLetterOrder,completedLetters,jumpCompletedLetter,openCompletedArchive,closeCompleted,openCompletedPicker}=completedPage;
 const openCompleted=()=>{setRecommendOpen(false);setActivityOpen(false);setMorphOpen(false);setDownloadsOpen(false);setSortOrigin(null);openCompletedArchive();};
 useEffect(()=>{
  const cleanups=Array.from(root.current!.querySelectorAll<HTMLElement>(".morph-rail"),bindMenuLine);
  cleanups.push(...Array.from(root.current!.querySelectorAll<HTMLElement>(".morph-filters,.morph-activity-periods,.morph-completed-segments"),bindTabLine));
  return ()=>cleanups.forEach(cleanup=>cleanup());
 },[library,morphOpen,downloadsOpen,completedOpen,completedPicker,activityOpen,tabDefs]);
 const binding=selected?.nonSteam&&!selected.provider&&bindings?.account===account?bindings.items[selected.id>>>0]:undefined;
 const linked=binding?externalGames.find(g=>g.provider===binding[0]&&g.providerId===binding[1]):undefined;
 const detailGame=linked??selected;
 useEffect(()=>{
   if(linked?.provider&&linked.providerId&&selected)linkShortcut(account,linked.provider,linked.providerId,selected.id);
 },[account,linked?.id,selected?.id]);
 const metadataGame=grid?undefined:detailGame;const meta=useMetadata(metadataGame);const space=useInstallSpace(metadataGame,meta.store?.estimated_gb);const images=meta.store?.screenshots??[];
 useEffect(()=>{setMedia(0);setViewer(null);},[selected?.id,homeLayout.id]);
 const setSelection=(g:LibraryGame)=>{
  if(g.id!==selected?.id)geometry.markSelectionMoving(root.current);
  if(library){setLibraryId(g.id);return;}
  setId(g.id);rememberedId=g.id;};
 const downloadsPage=useDownloadsPage({selected,externalGames,games,downloadsOpen});
 const {downloads,activeDownloads,trayDownload,trayPercent,trayGame,snapshot}=downloadsPage;
 const recommendations=useWhatToPlay({open:recommendOpen,account,games,completed:completedStore.entries,completedReady:completedStore.ready,downloads,bindings:bindings?.account===account?bindings.items:undefined});
 const openWhatToPlay=()=>{setActivityOpen(false);setCompletedOpen(false);setDownloadsOpen(false);setMorphOpen(false);setSortOrigin(null);setRecommendOpen(true);setRequest({zone:"recommendation",index:recommendations.filter});};
 const closeWhatToPlay=()=>{setRecommendOpen(false);setRequest({zone:"rail",index:WHAT_TO_PLAY_RAIL});};
 useEffect(()=>{if(!recommendOpen||focus.zone!=="recommendation")return;const count=recommendations.items.length;const valid=focus.index<=5||focus.index===11||focus.index===12||(count>0&&focus.index<=7)||(count>1&&focus.index>=8&&focus.index<7+count)||(!count&&recommendations.hiddenCount>0&&focus.index===6);if(!valid)setRequest({zone:"recommendation",index:recommendations.filter});},[recommendOpen,focus.zone,focus.index,recommendations.items.length,recommendations.hiddenCount,recommendations.filter]);

 const install=useInstall(selected,snapshot);
 const gogLaunch=useGogLaunch(selected,getActiveUserId()||"",!!snapshot?.transfer);
 const nativeId=selected?.provider?gogLaunch.shortcutId:selected?.id;
 const gogSpace=useGogSpace(getActiveUserId()||"",selected?.provider?selected.providerId:undefined,!grid&&!snapshot?.transfer&&gogLaunch.label==="Install",selected?.provider==="epic"?"epic":"gog");
 const navigationState:HomeNavigationState={
  shared:{sort:sortRows.length,tools:grid?2:0,letter:grid?alphabet.length:0,rail:9,filter:library?tabs.length:homeNames.length,status:trayDownload?6:5},
  visibleCount:visible.length,mediaCount:images.length,selectedIndex,activeFilter:library?tab:filter,library,hasSelection:!!selected,hasTransfer:!!snapshot?.transfer
 };
 const preferred=navigation.preferred(navigationState);
 const enterGrid=(index=0,keep=false)=>{
   setRecommendOpen(false);
   if(!library)returnToEnd.current=null;
   setActivityOpen(false);setCompletedOpen(false);
  if(!keep){setQuery("");setTab(index);setAvailability(0);setLibraryId(undefined);setTopRow(0);}
  setScreen("grid");setRequest({zone:"cover",index:keep?cursor:0});
 };
 const home=()=>{setRecommendOpen(false);setActivityOpen(false);setCompletedOpen(false);setQuery("");setScreen("home");setRequest({zone:"cover",index:returnToEnd.current===homeLayout.id?filtered.length:-1});returnToEnd.current=null;};
 const openCarouselLibrary=()=>{enterGrid(library?tab:homeLibraryIndex,library);if(!library&&["data","coverflow","immersive","ribbon"].includes(homeLayout.id))returnToEnd.current=homeLayout.id;};
 const featureActive=!library&&!sharedPageOpen&&!sortOrigin&&(homeLayout.id==="coverflow"||homeLayout.id==="immersive"||homeLayout.id==="ribbon");
 const ribbon=featureActive&&homeLayout.id==="ribbon";
 const adjustingCrop=useRef(false);
 const adjustCrop=(game:LibraryGame)=>{
  if(!ribbon||adjustingCrop.current)return;
  const done=()=>{adjustingCrop.current=false;};
  const dialog=showModal(<RibbonCropDialog game={game} storageKey={cropKey(game)} close={()=>{done();dialog.Close();}}/>);
  adjustingCrop.current=true;
  void dialog.ClosedPromise?.then(done,done);
 };
 if(ribbon)visible.forEach((g,i)=>completedTouchActions.current.set("crop:"+i,()=>adjustCrop(g)));
 const immersive=featureActive&&homeLayout.id==="immersive";
 const viewing=immersive&&viewer!==null&&!!images[viewer];
 useEffect(()=>{if(!viewing&&viewer!==null)setViewer(null);},[viewing,viewer]);
 const closeViewer=()=>{
  if(viewer===null)return;
  const start=shotWindow(Math.min(viewer,Math.max(media,viewer-1)),images.length);
  setMedia(start);setViewer(null);setRequest({zone:"media",index:viewer-start});
 };
 const stepViewer=(delta:number)=>setViewer(i=>i===null?null:Math.max(0,Math.min(i+delta,images.length-1)));
 if(viewing)completedTouchActions.current.set("viewer",closeViewer);
 if(featureActive)for(const step of [-1,1]){
  completedTouchActions.current.set("step:"+step,()=>{
   const from=focus.zone==="cover"&&focus.index===visible.length?focus.index:selectedIndex;
   const index=gameStep(from,step,visible.length);
   if(index===from)return;
   if(visible[index])setSelection(visible[index]);
   setRequest({zone:"cover",index});
  });
  completedTouchActions.current.set("shots:"+step,()=>{
   if(viewing){stepViewer(step);return;}
   const start=shotWindow(media+step,images.length);
   setMedia(start);
   if(images.length)setRequest({zone:"media",index:step>0&&images.length>1?1:0});
  });
 }
 dataSwipeAction.current=(delta,width)=>{
  if(library||homeLayout.id!=="data"||sharedPageOpen)return;
  const from=focus.zone==="cover"?focus.index:selectedIndex;
  const index=dataSwipeIndex(from,delta,width,visible.length);
  if(index===from)return;
  const g=visible[index];if(g)setSelection(g);
  else if(visible.length)setSelection(visible[visible.length-1]);
  setRequest({zone:"cover",index});
 };
 const changeTab=(i:number)=>enterGrid(i);
 useEffect(()=>{const el=root.current?.querySelector<HTMLElement>(".morph-filters .morph-active");el?.scrollIntoView({block:"nearest",inline:"nearest"});},[tabId,homeTabId,filter,library,tabDefs]);
 useEffect(()=>geometry.observeHeader(root.current,{library,grid}),[geometry,library,grid,!!trayDownload,morphOpen,downloadsOpen,completedOpen,activityOpen]);

 const activateFilter=(i:number)=>{const next=homeTabs[i];if(next){rememberedHomeTab=next.id;setHomeTabId(next.id);}};
 // Resolve the visible tab by geometry, not the event target: the native
 // Steam header can be the hit target even while MorphUI is drawn below it.
 const tabTapAction=useRef<(index:number)=>void>(()=>{});
 tabTapAction.current=(index)=>{
  if(sortOrigin||sharedPageOpen)return;
  if(library){if(index>=0&&index<tabs.length)changeTab(index);}
  else if(index>=0&&index<homeTabs.length)activateFilter(index);
 };
 useEffect(()=>{
  const el=root.current;if(!el)return;
  const doc=el.ownerDocument,win=doc.defaultView;if(!win)return;
  const inside=(r:DOMRect,x:number,y:number)=>x>=r.left&&x<r.right&&y>=r.top&&y<r.bottom;
  type Hit={key:string;index:number;viewport:HTMLElement;vertical:boolean;adjust?:DOMRect};
  const hit=(x:number,y:number):Hit|null=>{
   if(adjustingCrop.current||!el.isConnected||!inside(el.getBoundingClientRect(),x,y))return null;
   const downloads=el.querySelector<HTMLElement>(".morph-download-page");
   if(downloads){
    const top=doc.elementFromPoint(x,y);
    if(!el.contains(top)){
     // Steam's invisible status strip overlaps both download headers. Resolve
     // only visible button rectangles and leave native dialogs/menus alone.
     if(!top||top.closest('[role="dialog"],[aria-modal="true"],[role="menu"],.ModalPosition,.ModalOverlay,.ContextMenu')||
        !inside(downloads.getBoundingClientRect(),x,y))return null;
     for(const button of downloads.querySelectorAll<HTMLElement>('header [data-morph-zone="integration"]')){
      if(!inside(button.getBoundingClientRect(),x,y))continue;
      const index=Number(button.dataset.morphIndex);
      return {key:"integration:"+index,index,viewport:downloads,vertical:true};
     }
     return null;
    }
   }
   const full=el.querySelector<HTMLElement>(".morph-shot-viewer");
   if(full)return {key:"viewer",index:0,viewport:full,vertical:false};
   // Test the footer before the full-screen layout, which also owns blank space.
   if(!appearancePicker.current&&!activityDialog.current&&!completedDialog.current){
    for(const node of el.querySelectorAll<HTMLElement>("[data-morph-hint]")){
     if(inside(node.getBoundingClientRect(),x,y))return {key:"hint:"+node.dataset.morphHint,index:-1,viewport:node,vertical:false};
    }
   }
   if(el.querySelector(".morph-sort-layer"))return null;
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
    const workspace=ap.querySelector<HTMLElement>(".morph-appearance-workspace")??ap;
    const left=ap.querySelector<HTMLElement>(".morph-appearance-left");
    const viewport=left&&inside(left.getBoundingClientRect(),x,y)?left:workspace;
    for(const node of [...ap.querySelectorAll<HTMLElement>("[data-morph-zone]"),...(rail?.querySelectorAll<HTMLElement>("[data-morph-zone]")??[])]){
     const zone=node.dataset.morphZone,index=Number(node.dataset.morphIndex);
     if(zone==="appearance"&&left?.contains(node)&&!inside(left.getBoundingClientRect(),x,y))continue;
     if(zone==="appearance"&&workspace.contains(node)&&!inside(workspace.getBoundingClientRect(),x,y))continue;
     if(inside(node.getBoundingClientRect(),x,y)){
      const range=node.querySelector<HTMLInputElement>("input[type=range]");
      return {key:zone+":"+index,index,viewport,vertical:true,adjust:range&&!range.disabled?range.getBoundingClientRect():undefined};
     }
    }
    return {key:"blank",index:-1,viewport,vertical:true};
   }
   const picks=el.querySelector<HTMLElement>(".morph-what-to-play,.morph-download-page,.morph-backup-page,.morph-integration-page[aria-label=\"Morph integrations\"]");
   if(picks){
    const rail=el.querySelector<HTMLElement>(".morph-rail");
    if(!inside(picks.getBoundingClientRect(),x,y)&&(!rail||!inside(rail.getBoundingClientRect(),x,y)))return null;
    for(const node of [...picks.querySelectorAll<HTMLElement>("[data-morph-zone]"),...(rail?.querySelectorAll<HTMLElement>("[data-morph-zone]")??[])]){
      const zone=node.dataset.morphZone,index=Number(node.dataset.morphIndex);
      if(inside(node.getBoundingClientRect(),x,y))return {key:zone+":"+index,index,viewport:picks,vertical:true};
    }
    return {key:"blank",index:-1,viewport:picks,vertical:true};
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
   const feature=el.querySelector<HTMLElement>(".morph-main .morph-feature");
   if(feature&&feature.offsetWidth&&inside(feature.getBoundingClientRect(),x,y)&&y>=(el.querySelector(".morph-header")?.getBoundingClientRect().bottom??0)){
    for(const node of [...feature.querySelectorAll<HTMLElement>('[data-morph-zone="transfer"], [data-morph-zone="action"]'),...feature.querySelectorAll<HTMLElement>("[data-feature-step], [data-morph-zone]")]){
     if(node.closest("[data-offstage]")||!inside(node.getBoundingClientRect(),x,y))continue;
     const step=node.dataset.featureStep,index=Number(step??node.dataset.morphIndex);
     return {key:(step?"step":node.dataset.morphZone)+":"+index,index,viewport:feature,vertical:false};
    }
    const shots=feature.querySelector(".morph-feature-shots");
    return {key:shots&&inside(shots.getBoundingClientRect(),x,y)?"shots":"blank",index:-1,viewport:feature,vertical:false};
   }
   const data=el.querySelector<HTMLElement>(".morph-main .morph-data");
   if(data&&data.getBoundingClientRect().width>0&&inside(data.getBoundingClientRect(),x,y)){
    const row=data.querySelector<HTMLElement>(".morph-data-carousel");
    if(row&&inside(row.getBoundingClientRect(),x,y)){
     for(const node of row.querySelectorAll<HTMLElement>("[data-morph-zone]")){
      if(inside(node.getBoundingClientRect(),x,y)){
       const zone=node.dataset.morphZone,index=Number(node.dataset.morphIndex);
       return {key:zone+":"+index,index,viewport:row,vertical:false};
      }
     }
     return {key:"blank",index:-1,viewport:row,vertical:false};
    }
    for(const node of data.querySelectorAll<HTMLElement>(".morph-detail [data-morph-zone]")){
     if(inside(node.getBoundingClientRect(),x,y)){
      const zone=node.dataset.morphZone,index=Number(node.dataset.morphIndex);
      return {key:zone+":"+index,index,viewport:data,vertical:true};
     }
    }
    return {key:"blank",index:-1,viewport:data,vertical:true};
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
  let press:{started:number;id:number;x:number;y:number;scroll:number;hit:Hit;moved:boolean}|null=null;
  let last:{x:number;y:number;at:number}|null=null;
  const stop=(e:Event)=>{if(e.cancelable)e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();};
  const recent=(x:number,y:number)=>!appearanceInput.current?.nativeInput()&&!!last&&performance.now()-last.at<650&&Math.hypot(x-last.x,y-last.y)<32;
  const begin=(id:number,x:number,y:number)=>{
   const h=hit(x,y);if(!h)return false;
   press={started:performance.now(),id,x,y,scroll:h.vertical?h.viewport.scrollTop:h.viewport.scrollLeft,hit:h,moved:false};if(h.key==="completedAlphabet")completedAlphabetAction.current(y,false);else if(h.adjust){setRequest({zone:"appearance",index:h.index});adjust(h,x,y);}return true;
  };
  const move=(id:number,x:number,y:number)=>{
   if(!press||press.id!==id)return false;
   if(press.hit.key==="completedAlphabet"){completedAlphabetAction.current(y,false);return true;}
   if(press.hit.adjust){adjust(press.hit,x,y);return true;}
   if(Math.hypot(x-press.x,y-press.y)>10)press.moved=true;
   if(press.moved){const h=press.hit;if(h.key.startsWith("hint:")||h.viewport.matches(".morph-data-carousel,.morph-feature,.morph-shot-viewer"))return true;if(h.vertical)h.viewport.scrollTop=press.scroll+press.y-y;else h.viewport.scrollLeft=press.scroll+press.x-x;}
   return true;
  };
  const finish=(id:number,x:number,y:number)=>{
   if(!press||press.id!==id)return false;
   const state=press;press=null;last={x,y,at:performance.now()};
   if(!state.moved&&state.hit.key.startsWith("cover:")&&performance.now()-state.started>=500&&isControlTap({...state,key:state.hit.key},x,y,hit(x,y)?.key)){
    const crop=completedTouchActions.current.get("crop:"+state.hit.index);
    if(crop){crop();return true;}
   }
   if(state.hit.adjust)adjust(state.hit,x,y);
   else if(state.hit.key==="completedAlphabet")completedAlphabetAction.current(y,true);
   else if(state.moved&&state.hit.viewport.matches(".morph-feature,.morph-shot-viewer")){
    const dx=state.x-x;
    const shots=state.hit.key.startsWith("media:")||state.hit.key==="shots"||state.hit.key==="viewer";
    if(Math.abs(dx)>Math.max(28,Math.abs(state.y-y)))completedTouchActions.current.get((shots?"shots:":"step:")+Math.sign(dx))?.();
   }
   else if(state.moved&&state.hit.viewport.classList.contains("morph-data-carousel")){
    const dx=state.x-x;
    if(Math.abs(dx)>Math.abs(state.y-y)){
     const width=dataSwipeWidth(state.hit.viewport);
     dataSwipeAction.current(dx,width);
    }
   }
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
  const click=(e:MouseEvent)=>{
   if(e.detail===0&&e.target instanceof Element){
    const button=e.target.closest<HTMLElement>("[data-morph-hint]");
    if(button&&el.contains(button)&&!appearancePicker.current&&!adjustingCrop.current&&!activityDialog.current&&!completedDialog.current){
     stop(e);completedTouchActions.current.get("hint:"+button.dataset.morphHint)?.();return;
    }
   }
   if(recent(e.clientX,e.clientY)){stop(e);return;}const h=hit(e.clientX,e.clientY);if(h){stop(e);if(h.adjust)adjust(h,e.clientX,e.clientY);else if(h.key==="completedAlphabet")completedAlphabetAction.current(e.clientY,true);else action(h);}};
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
  try{const trees=getGamepadNavigationTrees() as unknown as SteamFocusTree[];if(Array.isArray(trees)&&takeNativeGamepadFocus(trees,node,b)){if(grid&&!sharedPageOpen&&p.zone==="cover")revealCard(p.index);else if(completedOpen){if(p.zone==="completedCard"){const g=node.closest<HTMLElement>(".morph-completed-grid");if(g){const a=node.getBoundingClientRect(),b=g.getBoundingClientRect();const top=b.top+(g.querySelector(".morph-completed-columns")?.getBoundingClientRect().height??0);g.scrollTop+=a.top<top?a.top-top:a.bottom>b.bottom?a.bottom-b.bottom:0;}}if(root.current)root.current.scrollLeft=0;}else if((downloadsOpen||backupOpen||morphOpen)&&p.zone==="integration")node.scrollIntoView({block:"nearest"});else (sharedPageOpen||library?classicLayout.geometry:geometry).revealFocus(node,p);return true;}}catch{}
  return false;
 }
 useEffect(()=>{
  if(recommendOpen||activityOpen||completedOpen||focus.zone!=="transfer"||snapshot?.transfer)return;
  const frame=requestAnimationFrame(()=>focusPoint(navigation.transferReturn(navigationState),GamepadButton.DIR_UP));
  return ()=>cancelAnimationFrame(frame);
 },[navigation,focus.zone,!!snapshot?.transfer,selectedIndex]);
 useEffect(()=>{
  if(!request)return;
  const target=restoreNavigation.restore(request,navigationState);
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
 },[restoreNavigation,request,screen,completedLimit,completedSort,appearanceOpen,recommendOpen]);
 useEffect(()=>{
  if(!library||sharedPageOpen)return;
  if(!grid&&(!selected||selected.id!==libraryId)){enterGrid(tab,true);return;}
  if(grid&&focus.zone==="cover"&&!request&&list.length&&focus.index!==cursor)jump(cursor);
  if(grid&&focus.zone==="cover"&&!request&&!list.length)setRequest({zone:"tools",index:0});
 },[list,screen]);
 useEffect(()=>{if(!trayDownload&&focus.zone==="status"&&focus.index===5)setRequest({zone:"status",index:4});},[!!trayDownload,focus.zone,focus.index]);
 const [downloadDraft,setDownloadDraft]=useState<Prefs|null>(null);
 const showSettings=downloadsOpen&&downloadDraft!==null;
 const openDownloadOptions=()=>{setDownloadDraft(downloadPrefs());setRequest({zone:"integration",index:0})};
 const exitDownloadOptions=()=>{setDownloadDraft(null);setRequest({zone:"integration",index:0})};
 const changeDownloadSpeed=(patch:Partial<Pick<Prefs,"limit"|"pause"|"background"|"gamingLimit">>)=>{
  if(!downloadDraft||!account||account!==getActiveUserId())return;
  try{
   // Keep unconfirmed sleep and installation changes in the draft.
   savePrefs({...downloadPrefs(),...patch});
   setDownloadDraft({...downloadDraft,...patch});
  }catch{toaster.toast({title:"Downloads",body:"Could not save speed settings."})}
 };
 const applyDownloads=()=>{
  if(!downloadDraft)return;
  try{
   savePrefs(downloadDraft);
   toaster.toast({title:"Downloads",body:"Changes applied."});
  }catch{toaster.toast({title:"Downloads",body:"Could not save settings."})}
 };
 useEffect(()=>{setDownloadDraft(null)},[account,downloadsOpen]);
 const openDownloads=()=>{setDownloadDraft(null);setRecommendOpen(false);setActivityOpen(false);setCompletedOpen(false);setMorphOpen(false);setSortOrigin(null);setDownloadsOpen(true);setRequest({zone:"integration",index:0});};
 const closeDownloads=()=>{setDownloadsOpen(false);setRequest({zone:"rail",index:4});};
 useEffect(()=>{
  if(!downloadsOpen||showSettings||focus.zone!=="integration")return;
  if(!downloadsPage.navigation.some(row=>row.includes(focus.index)))setRequest({zone:"integration",index:0});
 },[downloadsOpen,JSON.stringify(downloadsPage.navigation),focus.zone,focus.index]);
 const downloadOptions=()=>{
  if(showSettings)return applyDownloads();
  const index=focus.index;
  if(focus.zone==="integration"&&index>=10&&index<10+downloadsPage.rows.length*2){
   const menu=completedTouchActions.current.get("integration:"+(index%2?index:index+1));
   if(menu){menu();return}
  }
  openDownloadOptions();
 };
 const openTrayDownload=openDownloads;
 const enterTransfer=()=>focusPoint(navigation.transferEntry(navigationState),GamepadButton.DIR_DOWN);
 const navigationMemory=useRef(new Map<HomeLayoutNavigation,HomeNavigationMemory>());
 function move(p:Point,b:number){
  const d=DIR[b];if(!d)return false;
  if(recommendOpen){const target=recommendationMove(p,d,recommendations.items.length,recommendations.filter,recommendations.hiddenCount>0);if(target)focusPoint(target,code[d]);return true;}
  if(p.zone==="rail"&&(d==="up"||d==="down")&&!appearanceOpen){const target=railStep(p.index,d);if(target)focusPoint(target,code[d]);return true;}
  if(appearanceOpen){
   if(appearanceInput.current?.nativeInput())return false;
   if(appearancePicker.current){appearanceInput.current?.move(p.zone==="appearance"?p.index:-1,d);return true;}
   if(p.zone==="appearance"&&appearanceInput.current?.move(p.index,d))return true;
   const target=appearanceInput.current?.destination(p,d);if(target)focusPoint(target,code[d]);return true;
  }
  if(activityOpen){const target=activityMove(p,d,{...activity.counts,activePeriod:periods.indexOf(activity.pref.period)});if(target)focusPoint(target,code[d]);return true;}
  if(completedOpen){if(p.zone==="letter"&&d==="left"){jumpCompletedLetter(p.index);return true;}const row=completedPicker?pickerRows[p.index]:completedEntries[p.index];const letter=row?completedLetterOrder.indexOf(initial(row.title)):null;const target=completionAlphabetMove(p,d,completedCount,2,completedLetters,completedPicker,letter);if(target)focusPoint(target,code[d]);return true;}
  if(downloadsOpen){
   const target=showSettings?settingsMove(p,d):downloadsMove(p,d,downloadsPage.navigation);
   if(target)focusPoint(target,code[d]);return true;
  }
  if(morphOpen){
   if(tabManagerOpen&&p.zone==="rail"&&d==="right"){tabManagerFirst.current?.focus();return true;}
   const target=backupOpen?backupMove(p,d):morphMove(p,d);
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
   const dest=libraryMove(p,d,{count:list.length,cursor,tab,letters:[...starts.keys()],currentLetter:alphabet.indexOf(initial(selected?.title??"")),topRow,rowsInView});
   if(dest){
    if(dest.kind==="jump")jump(dest.index);
    else if(dest.kind==="focus")focusPoint(dest.point,code[d]);
    return true;
   }
  }
  if(viewing){
   if(d==="left"||d==="right")stepViewer(d==="left"?-1:1);
   return true;
  }
  if(immersive&&p.zone==="media"&&(d==="left"||d==="right")){
   const next=shotStep(media,p.index,d==="left"?-1:1,images.length);
   if(next){
    if(next.start!==media)setMedia(next.start);
    if(next.slot!==p.index)focusPoint({zone:"media",index:next.slot},code[d]);
    return true;
   }
  }
  const memory=navigationMemory.current.get(navigation)??null;
  const target=navigation.move(p,d,navigationState,root.current,memory);
  if(!target)return true;
  const moved=focusPoint(target,code[d]);
  if(moved)navigationMemory.current.set(navigation,navigation.afterMove(memory,p,target));
  return moved;
 }
 const tabStep=(b:number|undefined)=>b===GamepadButton.BUMPER_LEFT||b===GamepadButton.TRIGGER_LEFT?-1:b===GamepadButton.BUMPER_RIGHT||b===GamepadButton.TRIGGER_RIGHT?1:0;
 const changePeriod=(step:number)=>selectActivityPeriod(periods[(periods.indexOf(activity.pref.period)+step+periods.length)%periods.length]);
 const handleTabButton=(e:GamepadEvent,p:Point)=>{
  if(activityOpen&&tabStep(e.detail?.button)){
   e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
   if(e.detail?.is_repeat)return true;
   const b=e.detail?.button;
   if(b===GamepadButton.BUMPER_LEFT||b===GamepadButton.BUMPER_RIGHT)changePeriod(tabStep(b));
   else activity.step(tabStep(b));
   return true;
  }
  const step=tabStep(e.detail?.button);if(!step)return false;
  e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
  if(viewing||sortOrigin||sharedPageOpen||e.detail?.is_repeat)return true;
  if(library){if(tabs.length>1)changeTab((tab+step+tabs.length)%tabs.length);return true;}
  if(homeTabs.length<2)return true;
  const next=(filter+step+homeTabs.length)%homeTabs.length;
  const nextGame=carouselGames(homeTabs[next],gamesForLibraryTab(homeTabs[next],games).games)[0];
  activateFilter(next);
  const destination=navigation.tabChange(p,next,!!nextGame);
  if(destination){if(destination.selectFirst&&nextGame)setSelection(nextGame);setRequest(destination.point);}
  return true;
 };
 const activeRail=recommendOpen?8:activityOpen?3:completedOpen?2:downloadsOpen?4:morphOpen?5:library?1:0;
 const canOpenCoverMenu=(p:Point)=>p.zone==="cover"&&!!visible[p.index]&&!sortOrigin&&!sharedPageOpen;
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
 const back=(p:Point)=>{
  if(viewing)return closeViewer();
  if(appearanceOpen){
   if(editorAppearance.busy||homeLayout.busy||appearanceInput.current?.nativeInput())return;
   if(appearancePicker.current)appearanceInput.current?.cancel();
   else if(appearanceInput.current?.isExpanded())appearanceInput.current.togglePreview();
   else closeAppearance();
   return;
  }
  if(recommendOpen)return closeWhatToPlay();
  if(activityOpen)return closeActivity();
  if(completedOpen)return closeCompleted();
  if(showSettings)return exitDownloadOptions();
  if(downloadsOpen)return closeDownloads();
  if(morphOpen){
   if(backupOpen){setBackupOpen(false);setRequest({zone:"integration",index:5});}
   else if(tabManagerOpen){setTabManagerOpen(false);setRequest({zone:"integration",index:3});}
   else closeMorph();
   return;
  }
  if(library){
   if(sortOrigin)closeSort();
   else if(grid&&p.zone==="letter")setRequest({zone:"cover",index:cursor});
   else if(grid)home();
   else enterGrid(tab,true);
   return;
  }
  // Home has no parent Morph page. Step out of the action row or carousel first.
  if(p.zone==="rail")Navigation.NavigateBack();
  else if(p.zone==="cover"||p.zone===preferred.zone&&p.index===preferred.index)setRequest({zone:"rail",index:0});
  else setRequest(preferred);
 };
 const hint=(id:FooterAction,action:()=>void)=>completedTouchActions.current.set("hint:"+id,action);
 hint("back",()=>back(focus));
 if(downloadsOpen)hint("download-options",downloadOptions);
 if(recommendOpen)hint("refresh",recommendations.refresh);
 if(appearanceOpen)hint("preview",()=>appearanceInput.current?.togglePreview());
 if(activityOpen){
  hint("period-prev",()=>changePeriod(-1));hint("period-next",()=>changePeriod(1));
  hint("date-prev",()=>activity.step(-1));hint("date-next",()=>activity.step(1));
 }
 if(completedOpen&&!completedPicker)hint("add",openCompletedPicker);
 const cropGame=ribbon&&(focus.zone==="action"?selected:focus.zone==="cover"?visible[focus.index]:undefined);
 if(cropGame)hint("crop",()=>adjustCrop(cropGame));
 if(tabManagerOpen)hint("select",()=>root.current?.querySelector<HTMLElement>(".morph-tabs-page .morph-focused")?.click());
 const control=(p:Point,children:ReactNode,activate:()=>void,label:string,extra="",onFocus?:()=>void)=>{
  const pickerTab=p.zone==="completedTools"&&completedPicker&&(p.index===3||p.index===4);
  const isMenuTab=p.zone==="filter"||p.zone==="activityPeriod"||pickerTab;
  const secondaryAction=!isMenuTab&&((p.zone==="action"&&p.index!==0)||["status","timing","media","transfer","tools","activityTools"].includes(p.zone)||extra.includes("morph-completed-button")||extra.includes("morph-appearance-action")||p.zone==="integration"||p.zone==="sort"||extra.includes("morph-transfer-button")||extra.includes("morph-seeall")||extra.includes("morph-data-seeall")||extra.includes("morph-download-button")||extra.includes("morph-activity-more"));
  const isTabTarget=p.zone==="filter"?(focus.zone==="filter"?p.index===focus.index:extra==="morph-active"):
   p.zone==="activityPeriod"?p.index===(focus.zone==="activityPeriod"?focus.index:periods.indexOf(activity.pref.period)):
   pickerTab&&p.index===(focus.zone==="completedTools"&&(focus.index===3||focus.index===4)?focus.index:completedOnlySelected?4:3);
  if(appearanceOpen&&(p.zone==="appearance"||p.zone==="rail"))completedTouchActions.current.set(p.zone+":"+p.index,()=>{if((editorAppearance.busy||homeLayout.busy)||appearanceInput.current?.nativeInput()||appearancePicker.current!==(p.zone==="appearance"&&p.index>=80&&p.index<=103))return;setFocus(p);if(!focusPoint(p,GamepadButton.DIR_DOWN))onFocus?.();if(p.zone==="rail"){closeAppearance();setMorphOpen(false);setRequest(null);}activate();});
  if(downloadsOpen&&(p.zone==="integration"||p.zone==="rail"))completedTouchActions.current.set(p.zone+":"+p.index,()=>{
   setFocus(p);focusPoint(p,GamepadButton.DIR_DOWN);
   if(p.zone==="rail"&&p.index!==4)setDownloadsOpen(false);
   activate();
  });
  if(morphOpen&&!tabManagerOpen&&!appearanceOpen&&(p.zone==="integration"||p.zone==="rail"))completedTouchActions.current.set(p.zone+":"+p.index,()=>{setFocus(p);focusPoint(p,GamepadButton.DIR_DOWN);if(p.zone==="rail"){setBackupOpen(false);if(p.index!==5)setMorphOpen(false);}activate();});
  if(recommendOpen&&(p.zone==="recommendation"||p.zone==="rail"))completedTouchActions.current.set(p.zone+":"+p.index,()=>{setFocus(p);if(!focusPoint(p,GamepadButton.DIR_DOWN))onFocus?.();if(p.zone==="rail"&&p.index!==WHAT_TO_PLAY_RAIL)setRecommendOpen(false);activate();});
  if(activityOpen&&(p.zone.startsWith("activity")||p.zone==="rail"))completedTouchActions.current.set(p.zone+":"+p.index,()=>{if(activityDialog.current)return;if(p.zone==="rail"&&p.index!==3)setActivityOpen(false);setFocus(p);onFocus?.();activate();});
  if(completedOpen&&(p.zone==="completedCard"||p.zone==="completedTools"||p.zone==="letter"||p.zone==="rail"))completedTouchActions.current.set(p.zone+":"+p.index,()=>{if(addingCompleted.current)return;if(p.zone==="rail"&&p.index!==2)setCompletedOpen(false);setFocus(p);onFocus?.();activate();});
  const dataActive=!library&&homeLayout.id==="data"&&!sharedPageOpen&&!sortOrigin;
  const cropTarget=ribbon&&(p.zone==="cover"?visible[p.index]:p.zone==="action"?selected:undefined);
  const dataOptions=(featureActive||dataActive)&&!!selected&&(p.zone==="cover"&&p.index===selectedIndex||p.zone==="action"&&p.index===0);
  if((featureActive||dataActive)&&["cover","action","transfer","timing","media"].includes(p.zone))completedTouchActions.current.set(p.zone+":"+p.index,()=>{
   const selectOnly=p.zone==="cover"&&!!visible[p.index]&&p.index!==selectedIndex;
   setFocus(p);
   if(!focusPoint(p,GamepadButton.DIR_DOWN)){onFocus?.();setRequest(p);}
   if(selectOnly||immersive&&p.zone==="cover"&&!!visible[p.index]){onFocus?.();return;}
   activate();
  });
  const confirmPoint=()=>{
   if(viewing){closeViewer();return;}
   if(appearanceOpen){if((editorAppearance.busy||homeLayout.busy)||appearanceInput.current?.nativeInput()||appearancePicker.current!==(p.zone==="appearance"&&p.index>=80&&p.index<=103))return;if(p.zone==="appearance")activate();else if(p.zone==="rail"){closeAppearance();setMorphOpen(false);setRequest(null);activate();}return;}
   if(recommendOpen){if(p.zone==="recommendation")activate();else if(p.zone==="rail"){if(p.index!==WHAT_TO_PLAY_RAIL)setRecommendOpen(false);activate();}return;}
   if(activityOpen){if(p.zone.startsWith("activity"))activate();else if(p.zone==="rail"){if(p.index!==3)setActivityOpen(false);activate();}return;}
   if(completedOpen){if(addingCompleted.current)return;if(p.zone==="completedTools"||p.zone==="completedCard"||p.zone==="letter")activate();else if(p.zone==="rail"){if(p.index!==2)setCompletedOpen(false);activate();}return;}
   if(downloadsOpen){if(p.zone==="integration")activate();else if(p.zone==="rail"){if(p.index!==4)setDownloadsOpen(false);activate();}return;}
   if(morphOpen){if(p.zone==="integration")activate();else if(p.zone==="rail"){if(p.index===5){setRequest({zone:"integration",index:backupOpen?0:3});}else{setBackupOpen(false);setTabManagerOpen(false);setMorphOpen(false);activate();}}}else if(!sortOrigin||p.zone==="sort")activate();
  };
  if(p.zone===focus.zone&&p.index===focus.index&&(!tabManagerOpen||p.zone==="rail")){
   hint("select",confirmPoint);
  }
  return <Focusable key={p.zone+"-"+p.index} aria-current={p.zone==="rail"&&p.index===activeRail?"page":undefined} className={"morph-control "+extra+(secondaryAction?" morph-secondary-action":"")+(p.zone==="rail"&&p.index===activeRail?" morph-active":"")+(isTabTarget?" morph-tab-target":"")+(p.zone==="rail"&&(focus.zone==="rail"?p.index===focus.index:p.index===activeRail)?" morph-rail-target":"")} data-morph-zone={p.zone} data-morph-index={p.index} focusClassName="morph-focused" noFocusRing aria-label={label} onOKActionDescription={label}
  onClickCapture={p.zone==="filter"||p.zone==="status"?e=>{
   e.preventDefault();e.stopPropagation();
   if(!sortOrigin&&!sharedPageOpen)activate();
  }:undefined}
  onOKButton={p.zone==="filter"||p.zone==="status"?e=>{
   e.preventDefault();e.stopPropagation();
   if(!sortOrigin&&!sharedPageOpen&&!e.detail?.is_repeat)activate();
  }:undefined}
  preferredFocus={recommendOpen?p.zone==="recommendation"&&p.index===recommendations.filter:appearanceOpen?p.zone==="appearance"&&p.index===(appearancePicker.current?80:HOME_LAYOUT_IDS.length>1?sectionIndex("layout"):sectionIndex("colors")):activityOpen?p.zone==="activityPeriod"&&p.index===periods.indexOf(activity.pref.period):completedOpen?p.zone==="completedTools"&&p.index===(completedPicker?2:0):downloadsOpen?p.zone==="integration"&&p.index===0:morphOpen?p.zone==="integration"&&p.index===(backupOpen?0:3):sortOrigin?p.zone==="sort"&&p.index===sortRowIndex(sort):p.zone===preferred.zone&&p.index===preferred.index} onGamepadFocus={()=>{setFocus(p);onFocus?.();}} onActivate={p.zone==="filter"||p.zone==="status"?undefined:confirmPoint}
  onSecondaryButton={appearanceOpen&&!appearancePicker.current?e=>{
   if(appearanceInput.current?.nativeInput())return;
   e.preventDefault();e.stopPropagation();
   if(!e.detail?.is_repeat)appearanceInput.current?.applyChanges();
  }:downloadsOpen?e=>{e.preventDefault();e.stopPropagation();if(!e.detail?.is_repeat)downloadOptions()}:recommendOpen?e=>{e.preventDefault();e.stopPropagation();if(!e.detail?.is_repeat)recommendations.refresh();}:cropTarget?e=>{e.preventDefault();e.stopPropagation();if(!e.detail?.is_repeat)adjustCrop(cropTarget);}:completedOpen&&!completedPicker?e=>{e.preventDefault();e.stopPropagation();openCompletedPicker();}:undefined}
  onSecondaryActionDescription={showSettings?"Apply changes":downloadsOpen?"Options":appearanceOpen&&!appearancePicker.current?"Apply changes":recommendOpen?"Refresh picks":cropTarget?"Adjust crop":completedOpen&&!completedPicker?"Add game":undefined}
  onOptionsButton={appearanceOpen&&!appearancePicker.current?e=>{e.preventDefault();e.stopPropagation();if(!e.detail?.is_repeat&&!editorAppearance.busy&&!homeLayout.busy)appearanceInput.current?.togglePreview();}:appearanceOpen&&appearancePicker.current&&p.zone==="appearance"&&p.index>=90&&p.index<102?e=>{e.preventDefault();e.stopPropagation();if(!e.detail?.is_repeat)appearanceInput.current?.remove(p.index);}:dataOptions?e=>{e.preventDefault();e.stopPropagation();if(!e.detail?.is_repeat)gameOptions();}:grid&&!sharedPageOpen?e=>{e.preventDefault();e.stopPropagation();if(sortOrigin)closeSort();else showSort(p);}:undefined}
  onOptionsActionDescription={appearanceOpen&&!appearancePicker.current?"Expand / restore preview":appearanceOpen&&appearancePicker.current&&p.zone==="appearance"&&p.index>=90&&p.index<102?"Remove saved color":dataOptions?"Game options":grid&&!sharedPageOpen?"Sort games":undefined}
  onMenuButton={canOpenCoverMenu(p)?e=>openCoverMenu(p,e,e.detail?.is_repeat):undefined}
  onContextMenu={canOpenCoverMenu(p)?e=>openCoverMenu(p,e):undefined}
  onMenuActionDescription={canOpenCoverMenu(p)?"Game options":undefined}
  onCancelButton={viewing||appearanceOpen||sharedPageOpen||library?e=>{
   if(appearanceOpen&&appearanceInput.current?.nativeInput())return;
   e.preventDefault();e.stopPropagation();back(p);
  }:undefined}
  onButtonDown={(e:GamepadEvent)=>{const b=e.detail?.button;if(b===GamepadButton.START&&canOpenCoverMenu(p)){openCoverMenu(p,e,e.detail?.is_repeat);return;}if(handleTabButton(e,p))return;if(b!==undefined&&move(p,b)){e.preventDefault();e.stopPropagation();}}}>{children}{isMenuTab&&<span className="morph-tab-line" aria-hidden="true"/>}{p.zone==="rail"&&<span className="morph-label" aria-hidden="true">{["Home","Library","Completed","Activity","Downloads","Morph","Settings","Power","What to Play"][p.index]}</span>}</Focusable>;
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
  const compatibility=()=>{menu.Close();return windowsComponents(provider,account,product,title)};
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
 const openScreenshot=(slot:number)=>{
  if(viewing){closeViewer();return;}
  const index=shotWindow(media,images.length)+slot;
  if(immersive&&images[index])setViewer(index);
 };
 const mediaStep=(delta:number)=>{if(images.length)setMedia(n=>(n+delta+images.length)%images.length);};
 // Layout-independent actions, dispatched through the existing navigation and launch engine.
 const launchPorts={
  select:setSelection,track:trackLaunch,transfer:enterTransfer,
  launchSelectedExternal:()=>gogLaunch.activate(),launchSelectedSteam:()=>install.launch(),
  launchExternal:(g:LibraryGame)=>{void activateExternalGame(g,getActiveUserId()||"");},
  playSteam:play,
  installSteam:(g:LibraryGame)=>{if(!openSteamInstallWizard(g.id,g.nonSteam).opened)toaster.toast({title:"MorphUI",body:"Steam could not open the installation dialog."});},
  unavailable
 };
 const activateCover=(g:LibraryGame,i:number)=>activateHomeCover(g,downloads.get(g.id),i===selectedIndex,launchPorts);
 const activatePrimary=()=>activateHomePrimary(selected,!!snapshot?.transfer,launchPorts);
 const openControllerSettings=()=>{if(nativeId)nav(controllerSettingsRoute(nativeId));else toaster.toast({title:"MorphUI",body:"Set up Play first to enable Steam controller settings."});};
 const avatarUrl=avatar();
 const activeAppearance=appearanceOpen&&editorAppearance.preview?{...appearance.value,...splitAppearance(editorAppearance.preview).global}:appearance.value;
 const displayedAppearance=library?libraryAppearanceFrom(activeAppearance,homeLayout.id===DEFAULT_HOME_LAYOUT?activeAppearance:libraryAppearance.value):activeAppearance;
 return <div ref={root} data-home-layout={library?DEFAULT_HOME_LAYOUT:homeLayout.id} data-card-skew={displayedAppearance.cardSkew||undefined} data-menu-focus={displayedAppearance.menuFocus} style={appearanceStyle(displayedAppearance)} className={"morph-home"+(library?" morph-collection":"")+(grid?" morph-library":"")+(alphabetLetter?" morph-alphabet-active":"")+(sharedPageOpen?" morph-integrations-open":"")+(appearanceOpen?" morph-appearance-open":"")}>
  <style>{HOME_CSS+HOME_LAYOUT_IDS.map(id=>resolveHomeLayout(id).css).join("")+BUTTON_APPEARANCE+CARD_SKEW+WHAT_TO_PLAY_CSS+DOWNLOAD_CSS+DOWNLOAD_SETTINGS_CSS+BACKUP_CSS}</style>
  {!sharedPageOpen&&!ribbon&&selected&&<Asset key={"hero-"+selected.id+"-"+hero.join("|")} urls={hero} game={selected} kind="hero" alt="" className="morph-hero"/>}
  {!sharedPageOpen&&!ribbon&&<div className="morph-scrim"/>}
  {viewing&&<div className="morph-shot-viewer" role="dialog" aria-label="Screenshot viewer">
   <Asset key={images[viewer]} urls={[images[viewer]]} alt="Official screenshot" fallback={<span>Screenshot unavailable</span>}/>
   <span className="morph-shot-position">{viewer+1} / {images.length}</span>
  </div>}
  <NavigationRail control={control} expanded={focus.zone==="rail"}
   onHome={()=>{returnToEnd.current=null;activateFilter(0);home();}} onLibrary={()=>enterGrid()} onWhatToPlay={openWhatToPlay} onCompleted={openCompleted} onActivity={openActivity} onDownloads={openDownloads}
   onMorph={()=>{setBackupOpen(false);setRecommendOpen(false);setActivityOpen(false);setCompletedOpen(false);setDownloadsOpen(false);setMorphOpen(true);setRequest({zone:"integration",index:3});}}
   onSettings={()=>nav("/settings")} onPower={()=>{try{Navigation.OpenPowerMenu();}catch{toaster.toast({title:"MorphUI",body:"Steam power menu unavailable."});}}}/>
  <div className="morph-main" style={sharedPageOpen?{display:"none"}:undefined}>
  <header className="morph-header">
   <div className="morph-tab-shell"><span className="morph-bumper">L1</span><div className="morph-tab-viewport"><div className="morph-filters">{library?tabs.map((name,i)=>control({zone:"filter",index:i},name,()=>changeTab(i),name,!query&&i===tab?"morph-active":"")):homeNames.map((name,i)=>control({zone:"filter",index:i},name,()=>activateFilter(i),name,i===filter?"morph-active":""))}</div></div><span className="morph-bumper">R1</span></div>
   <StatusBar control={control} device={device} time={time} clock={clock}
    trayDownload={!!trayDownload} trayGame={trayGame} trayPercent={trayPercent} activeDownloadCount={activeDownloads.length} avatarUrl={avatarUrl}
    onOpenTray={openTrayDownload} onSearch={search} onNotifications={()=>Navigation.OpenQuickAccessMenu(QuickAccessTab.Notifications)}
    onNetwork={()=>nav("/settings/internet")} onPower={()=>nav("/settings/power")} onProfile={profile}/>
  </header>
  {grid?<LibraryPage model={libraryPage} cardShape={displayedAppearance.cardShape} currentTab={currentTab} downloads={downloads} control={control} openGame={g=>{if(g.nonSteam&&!g.provider){openDetails(g);return;}setLibraryId(g.id);setScreen("detail");setRequest({zone:"action",index:0});}}/>:<>
  <ActiveHomeLayout
   carousel={{visible,selectedIndex,downloads,control,transfer:install,library,activateGame:activateCover,selectGame:setSelection,openLibrary:openCarouselLibrary,cardShape:displayedAppearance.cardShape}}
   details={selected?{selected,detailGame,title,control,meta,externalLabel:gogLaunch.label,install,hasTransfer:!!snapshot?.transfer,gogSpace,space,primaryAction:activatePrimary,controllerAction:openControllerSettings,gameOptions,storePage,playtime:yourPlaytime(account,linked?{...linked,playtimeMinutes:selected.playtimeMinutes}:selected,nativeId),hltbAction,images,media,mediaStep,openScreenshot,mediaLibrary:()=>nav("/media")}:undefined}/>
  </>}
  </div>
  {grid&&!sharedPageOpen&&<div className={"morph-alphabet-overlay"+(alphabetLetter?" morph-alphabet-visible":"")} aria-hidden="true"><span>{alphabetLetter??lastAlphabetLetter}</span></div>}
  {grid&&starts.size>0&&!sharedPageOpen&&<div className="morph-alphabet-layer"><div className="morph-letters" aria-label="Library alphabet"
    onPointerDown={e=>{if(!e.isPrimary||e.button!==0)return;drag.current=e.pointerId;e.currentTarget.setPointerCapture(e.pointerId);scrub(e);}}
    onPointerMove={e=>scrub(e)} onPointerUp={e=>scrub(e,true)}
    onPointerCancel={()=>{drag.current=null;setPreview(null);}}
    onLostPointerCapture={()=>{drag.current=null;setPreview(null);}}>
    {alphabet.map((letter,i)=>starts.has(i)?
    control({zone:"letter",index:i},letter,()=>jump(starts.get(i)!),"Jump to "+letter,(alphabetLetter??initial(selected?.title??""))===letter?"morph-current":""):
    <span key={letter}>{letter}</span>)}</div></div>}
  {recommendOpen&&<WhatToPlayPage model={recommendations} control={control} onFocusFilter={index=>setRequest({zone:"recommendation",index:index??recommendations.filter})} activate={g=>{
   const live=games.find(game=>completedKey(game)===completedKey(g));if(!live)return;
   const transfer=downloads.get(live.id);
   if(transfer?.transfer){openDownloads();return;}
   if(live.provider){void activateExternalGame(live,account);return;}
   trackLaunch(live);
   if(transfer?.installed??live.installed)play({...live,installed:true});
   else if(!openSteamInstallWizard(live.id,live.nonSteam).opened)toaster.toast({title:"MorphUI",body:"Steam could not open the installation dialog."});
  }} status={<div className="morph-integration-status">{device.wifi?.enabled===false||device.wifi?.connected===false?<MdWifiOff/>:<MdWifi/>}{device.battery&&<small>{device.battery.percent}%</small>}<BatteryIcon battery={device.battery}/><time>{time.toLocaleTimeString([],clock===null?{hour:"2-digit",minute:"2-digit"}:{hour:"2-digit",minute:"2-digit",hour12:!clock})}</time></div>}/>}
  {activityOpen&&<ActivityPage a={activity} control={control} selectPeriod={selectActivityPeriod} customDates={customActivityDates} selectSource={selectActivitySource} sessionDetails={activitySessionDetails} art={activityArt} completedReady={completedStore.ready} status={<div className="morph-integration-status">{device.wifi?.enabled===false||device.wifi?.connected===false?<MdWifiOff/>:<MdWifi/>}{device.battery&&<small>{device.battery.percent}%</small>}<BatteryIcon battery={device.battery}/><time>{time.toLocaleTimeString([],clock===null?{hour:"2-digit",minute:"2-digit"}:{hour:"2-digit",minute:"2-digit",hour12:!clock})}</time></div>}/>}
  {completedOpen&&<CompletedGamesPage model={completedPage} control={control} setRequest={setRequest}/>}

  {showSettings&&<DownloadSettingsPage draft={downloadDraft} set={setDownloadDraft} speed={changeDownloadSpeed} close={exitDownloadOptions} apply={applyDownloads} control={control}/>}
  {downloadsOpen&&!showSettings&&<DownloadsPage model={downloadsPage} control={control} openDownloadOptions={openDownloadOptions}/>}
  {morphOpen&&tabManagerOpen&&<section className="morph-integration-page morph-tabs-page">{!tabsReady&&<p role="status">Tab settings are unavailable. Changes cannot be saved until the account loads.</p>}<TabManager tabs={tabDefs} games={games} firstRef={tabManagerFirst} onFocusRail={()=>focusPoint({zone:"rail",index:5},GamepadButton.DIR_LEFT)} onClose={()=>{setTabManagerOpen(false);setRequest({zone:"integration",index:3});}} onSave={saveTabs}/></section>}
  {morphOpen&&backupOpen&&<BackupPage key={account} account={account} control={control} close={()=>{setBackupOpen(false);setRequest({zone:"integration",index:5});}}/>}
  {morphOpen&&!tabManagerOpen&&!appearanceOpen&&!backupOpen&&<section className="morph-integration-page morph-options-page" aria-label="Morph integrations">
   <header className="morph-integration-header"><h1>Morph <small className="morph-ui-revision">0.2.61</small></h1><div className="morph-integration-status">{device.wifi?.enabled===false||device.wifi?.connected===false?<MdWifiOff/>:<MdWifi/>}{device.battery&&<small>{device.battery.percent}%</small>}<BatteryIcon battery={device.battery}/><time>{time.toLocaleTimeString([],clock===null?{hour:"2-digit",minute:"2-digit"}:{hour:"2-digit",minute:"2-digit",hour12:!clock})}</time></div></header>
   <h2 className="morph-library-heading">Library</h2>{control({zone:"integration",index:3},<><LuLibrary/><span className="morph-integration-name"><strong>Tab Manager</strong><small>Manage library tabs</small></span><FiChevronRight className="morph-integration-chevron"/></>,()=>setTabManagerOpen(true),"Tab Manager","morph-integration-row")}
   <h2 className="morph-section-heading">Interface</h2>
   {control({zone:"integration",index:4},<><FiSettings/><span className="morph-integration-name"><strong>Customize UI</strong><small>Home layouts, colors and surfaces</small></span><FiChevronRight className="morph-integration-chevron"/></>,()=>{setEditorLayout(homeLayout.id);setAppearanceOpen(true);setRequest({zone:"appearance",index:HOME_LAYOUT_IDS.length>1?layoutIndex(HOME_LAYOUT_IDS.indexOf(homeLayout.id)):sectionIndex("colors")});},"Customize UI","morph-integration-row")}
   <h2 className="morph-integrations-heading">Integrations</h2>
   <div className="morph-integration-list">
   {[{name:"SteamGridDB",description:"Game artwork",icon:<FiImage/>},{name:"GOG",description:"Game library",icon:<FiShoppingBag/>},{name:"Epic Games",description:"Game library",icon:<FiShoppingBag/>}].map((item,index)=>control({zone:"integration",index},<>{item.icon}<span className="morph-integration-name"><strong>{item.name}</strong><small>{item.description}</small></span><span className="morph-integration-state">{<>{(index===0?sgdbConfigured:index===1?gogConnected:epicConnected)?<MdCheck className="morph-provider-connected" aria-hidden="true"/>:<MdClose className="morph-provider-disconnected" aria-hidden="true"/>}{(index===0?sgdbConfigured:index===1?gogConnected:epicConnected)?"Connected":"Not connected"}</>}</span><FiChevronRight className="morph-integration-chevron"/></>,()=>openProvider(index),item.name,"morph-integration-row"))}
   </div>
   <h2 className="morph-section-heading">Maintenance</h2>
   {control({zone:"integration",index:5},<><FiArchive/><span className="morph-integration-name"><strong>Backup &amp; Restore</strong><small>Protect settings, history and game setup</small></span><FiChevronRight className="morph-integration-chevron"/></>,()=>{setBackupOpen(true);setRequest({zone:"integration",index:0});},"Backup & Restore","morph-integration-row")}
  </section>}
  {morphOpen&&appearanceOpen&&<AppearancePanel Preview={editorDefinition.preview} layoutChoice={HOME_LAYOUT_IDS.length>1?{active:homeLayout.id,selected:editorLayout,options:HOME_LAYOUT_IDS.map(id=>({id,label:resolveHomeLayout(id).label,description:resolveHomeLayout(id).description,preview:resolveHomeLayout(id).preview})),busy:!homeLayout.ready||homeLayout.busy,error:homeLayout.error,select:setEditorLayout}:undefined} store={editorAppearance} libraryAppearance={editorLayout===DEFAULT_HOME_LAYOUT?editorAppearance.value:homeLayout.id===DEFAULT_HOME_LAYOUT?appearance.value:libraryAppearance.value} onApply={applyEditor} mediaImages={homeLayout.id==="immersive"?images.slice(shotWindow(media,images.length)):images} mediaImage={images[media%Math.max(1,images.length)]} previewDetails={selected?{gameId:selected.id,actionLabel:selected.provider&&!snapshot?.transfer?gogLaunch.label:install.label,description:meta.store?.description,times:[meta.hltb?.data?.main,meta.hltb?.data?.extras,meta.hltb?.data?.completionist].map(n=>typeof n==="number"&&n>0?n.toFixed(1)+"h":"—").concat(yourPlaytime(account,linked?{...linked,playtimeMinutes:selected.playtimeMinutes}:selected,nativeId)),achievements:meta.ach?.status==="ok"?meta.ach:undefined}:undefined} games={selected?[selected,...games.filter(g=>g.id!==selected.id)]:games} homeGames={filtered} art={(g,shape)=><CardArtwork game={g} shape={shape} alt="" fallback={<FiImage/>}/>} control={control} onClose={closeAppearance} inputRef={appearanceInput} onPicker={open=>{appearancePicker.current=open;}} onFocus={index=>setRequest({zone:"appearance",index})}/>}
  {!sharedPageOpen&&sortOrigin&&<div className="morph-sort-layer" onClick={e=>{if(e.target===e.currentTarget)closeSort();}}>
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
  <div className="morph-hints" style={appearanceOpen?{display:"none"}:undefined}>
   {activityOpen&&<>
    <FooterButton action="period-prev" glyph="L1" label="Prev period"/>
    <FooterButton action="period-next" glyph="R1" label="Next period"/>
    <FooterButton action="date-prev" glyph="L2" label="Previous"/>
    <FooterButton action="date-next" glyph="R2" label="Next"/>
   </>}
   {downloadsOpen&&<FooterButton action="download-options" glyph="X" label={showSettings?"Apply":"Options"}/>}
   {recommendOpen&&<FooterButton action="refresh" glyph="X" label="Refresh"/>}
   {cropGame&&<FooterButton action="crop" glyph="X" label="Adjust crop"/>}
   <FooterButton action="select" glyph="A" label={sortOrigin?"Apply":"Select"}/>
   {completedOpen&&!completedPicker&&<FooterButton action="add" glyph="X" label="Add game"/>}
   <FooterButton action="back" glyph="B" label="Back"/>
  </div>
 </div>;
}
