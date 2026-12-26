import {useEffect,useMemo,useRef,useState,type RefObject} from "react";
import {toaster} from "@decky/api";
import {ConfirmModal,Focusable,showModal} from "@decky/ui";
import {CompletedEditor,collectCompletedBatch,collectMissingFirstDates,collectHltbPatch,hasMissingHltb,type useCompleted} from "../CompletedGames";
import {completedKey,limitForLetter,completionPickerResults,toggleCompletedSelection,sortCompleted,validateCompleted,appendCompletedBatch,completionSummary,type CompletedSort,type CompletedEntry} from "../completedCore";
import {alphabetLetters,letterAtRailPosition,nearestPopulatedLetter,firstGameByLetter} from "../libraryAlphabet";
import {getActiveUserId,type LibraryGame} from "../steam";
import {linkShortcut} from "../playtime";
import {SearchField} from "../components/SearchField";
import type {Point} from "../navigation";

type Props={account:string;completedStore:ReturnType<typeof useCompleted>;completedOpen:boolean;setCompletedOpen:(open:boolean)=>void;games:LibraryGame[];externalGames:LibraryGame[];bindings:{account:string;items:Record<string,[string,string]>}|undefined;root:RefObject<HTMLDivElement|null>;focus:Point;request:Point|null;setFocus:(point:Point)=>void;setRequest:(point:Point|null)=>void};

// Archive, multi-selection and backfill share the host's account and store.
export function useCompletedPage({account,completedStore,completedOpen,setCompletedOpen,games,externalGames,bindings,root,focus,request,setFocus,setRequest}:Props){
 const [completedPicker,setCompletedPicker]=useState(false);
 const [completedSort,setCompletedSort]=useState<CompletedSort>("year"),[completedQuery,setCompletedQuery]=useState(""),[completedLimit,setCompletedLimit]=useState(80);
 const [completedSelected,setCompletedSelected]=useState<string[]>([]),[completedOnlySelected,setCompletedOnlySelected]=useState(false);
 const [completedProgress,setCompletedProgress]=useState({done:0,total:0});
 useEffect(()=>{setCompletedSelected([]);setCompletedPicker(false);setCompletedQuery("");setCompletedOnlySelected(false);setCompletedLimit(80);},[account]);
 const addingCompleted=useRef(false),completedDialog=useRef(false);
 const [completedPending,setCompletedPending]=useState(false);
 const completedAlphabetAction=useRef<(y:number,finish:boolean)=>void>(()=>{});
 const [completedPreview,setCompletedPreview]=useState<string|null>(null);
 const completedView=useRef(false);completedView.current=completedOpen&&completedPicker;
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
 const openCompletedArchive=()=>{setCompletedPicker(false);setCompletedOpen(true);setRequest({zone:"completedTools",index:0});};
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
 return {completedStore,setCompletedPreview,completedPicker,completedSort,completedQuery,completedLimit,completedSelected,completedOnlySelected,completedProgress,completedPending,addingCompleted,completedDialog,completedAlphabetAction,completedEntries,completedGames,completedSelection,pickable,pickerRows,pickerHasMore,completedCount,completedLetterOrder,completedTargets,completedLetters,completedAlphabetEnabled,completedLetter,completedStats,jumpCompletedLetter,openCompletedArchive,closeCompleted,openCompletedPicker,searchCompleted,toggleCompletedGame,applyCompletedSelection,editCompleted,setCompletedSort,setCompletedLimit,setCompletedOnlySelected};
}
export type CompletedPageModel=ReturnType<typeof useCompletedPage>;
