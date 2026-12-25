import {useEffect,useRef,useState} from "react";
import {callable} from "@decky/api";
import {TextField} from "@decky/ui";
import {SiSteam,SiEpicgames,SiGogdotcom} from "react-icons/si";
import {FiMonitor} from "react-icons/fi";
import {getActiveUserId,type LibraryGame} from "./steam";
import {useMetadata} from "./metadata";
import {readActivity} from "./activityTracker";
import {loadAchievements} from "./achievements";
import {withRequestTimeout} from "./requestDeadline";
import {yourPlaytimeMinutes} from "./playtime";
import {completedKey,gameSource,sourceLabel,completionDates,firstPlayedEvidence,collectInBatches,validateCompleted,type CompletedEntry} from "./completedCore";
type Reply={ok:boolean;entries?:CompletedEntry[];reason?:string};
const load=callable<[string],Reply>("get_completed_games");
const save=callable<[string,CompletedEntry[]],Reply>("save_completed_games");
type HltbPatch=Pick<CompletedEntry,"key"|"hltb"|"hltbExtras"|"hltbCompletionist">;
const backfillHltb=callable<[string,HltbPatch[]],Reply>("backfill_completed_hltb");
const backfill=callable<[string,Pick<CompletedEntry,"key"|"firstPlayed"|"firstPlayedSource">[]],Reply>("backfill_completed_dates");
export function useCompleted(account:string){
 const [state,setState]=useState<{account:string;entries:CompletedEntry[];ready:boolean;error?:string}>({account:"",entries:[],ready:false});
 const lock=useRef(false);
 useEffect(()=>{let live=true;setState({account,entries:[],ready:false});if(account)void load(account).then(r=>{if(live)setState({account,entries:r.ok?r.entries??[]:[],ready:r.ok,error:r.ok?undefined:r.reason||"Unable to read games"});}).catch(()=>{if(live)setState({account,entries:[],ready:false,error:"Unable to read games"});});return()=>{live=false};},[account]);
 const ready=state.account===account&&state.ready,entries=ready?state.entries:[];
 async function persist(rows:CompletedEntry[]){
  if(!ready||lock.current||getActiveUserId()!==account)throw Error("Completed games storage is not ready.");
  lock.current=true;
  try{const r=await save(account,rows);if(!r.ok||!r.entries)throw Error(r.reason||"Unable to save completed games.");if(getActiveUserId()===account)setState({account,entries:r.entries,ready:true});}finally{lock.current=false;}
 }
 async function fillDates(rows:Pick<CompletedEntry,"key"|"firstPlayed"|"firstPlayedSource">[]){
  if(!rows.length||!ready||lock.current||getActiveUserId()!==account)return;
  lock.current=true;
  try{const r=await backfill(account,rows);if(r.ok&&r.entries&&getActiveUserId()===account)setState({account,entries:r.entries,ready:true});}
  finally{lock.current=false;}
 }
 async function fillHltb(rows:HltbPatch[]){
  if(!rows.length||!ready||lock.current||getActiveUserId()!==account)return false;
  lock.current=true;
  try{const r=await backfillHltb(account,rows);if(r.ok&&r.entries&&getActiveUserId()===account){setState({account,entries:r.entries,ready:true});return true;}return false;}
  finally{lock.current=false;}
 }
 return {ready,entries,error:state.account===account?state.error:undefined,persist,fillDates,fillHltb};
}
export function makeCompleted(g:LibraryGame,account:string,shortcut?:number):CompletedEntry{
 const e:CompletedEntry={key:completedKey(g),source:gameSource(g),gameId:g.id,title:g.title,playtime:yourPlaytimeMinutes(account,g,shortcut),hltb:null,unlocked:g.achievementsUnlocked??null,total:g.achievementsTotal??null,...completionDates([g.firstPlayed],[g.lastPlayed])};
 if(g.providerId)e.providerId=g.providerId;
 if(g.poster&&/^https?:\/\//i.test(g.poster))e.poster=g.poster;
 return e;
}
type HltbReply={status:string;data?:{main:number|null;extras:number|null;completionist:number|null}};
const requestHltb=callable<[number,string],HltbReply>("get_hltb");
const requestExternal=callable<[string,string,string],{ach?:{status:string;unlocked?:number;total?:number}}>("get_external_details");
const completionHistory=(account:string)=>withRequestTimeout(readActivity(account,0,Date.now()+1,true),5500).catch(()=>undefined);
export async function collectCompleted(g:LibraryGame,account:string,shortcut?:number,sharedHistory?:ReturnType<typeof completionHistory>):Promise<CompletedEntry>{
 const entry=makeCompleted(g,account,shortcut);
 const native=window as any;
 const safe=<T,>(p:Promise<T>)=>withRequestTimeout(p,5500).catch(()=>undefined);
 const [history,hltb,ach]=await Promise.all([
  sharedHistory??completionHistory(account),
  withRequestTimeout(requestHltb(g.id,g.title),18000).catch(()=>undefined),
  g.provider?safe(requestExternal(g.provider,account,g.providerId||"").then(r=>{
   const a=r.ach;return a?.status==="available"?{status:"ok",achieved:a.unlocked,total:a.total}:a?.status==="none"?{status:"none",achieved:0,total:0}:undefined;
  })):safe(loadAchievements(g.id,native.SteamClient,native.appDetailsStore))
 ]);
 if(getActiveUserId()!==account)throw Error("Steam account changed");
 const lives=history?.lifetime.filter(x=>x.key===entry.key)??[];
 const sessions=history?.rows.filter(x=>x.key===entry.key)??[];
 Object.assign(entry,completionDates([g.firstPlayed,...lives.map(x=>x.firstPlayed)],[g.lastPlayed,...lives.map(x=>x.lastPlayed),...sessions.map(x=>x.start)]));
 Object.assign(entry,firstPlayedEvidence(entry.completed,[g.firstPlayed,...lives.map(x=>x.firstPlayed)],sessions.map(x=>x.start),ach&&"firstUnlocked" in ach?ach.firstUnlocked:undefined));
 const mins=Math.max(entry.playtime??-1,...lives.map(x=>x.ms/60000),sessions.length?sessions.reduce((sum,s)=>sum+s.spans.reduce((n,[a,b])=>n+b-a,0),0)/60000:-1);
 entry.playtime=mins>=0?mins:null;
 const hours=(x:unknown)=>typeof x==="number"&&Number.isFinite(x)&&x>=0?x*60:null;
 entry.hltb=hours(hltb?.data?.main);entry.hltbExtras=hours(hltb?.data?.extras);entry.hltbCompletionist=hours(hltb?.data?.completionist);
 if(ach&&(ach.status==="ok"||ach.status==="none")&&typeof ach.achieved==="number"&&typeof ach.total==="number"&&Number.isInteger(ach.achieved)&&Number.isInteger(ach.total)&&ach.achieved>=0&&ach.total>=ach.achieved){entry.unlocked=ach.achieved;entry.total=ach.total;}
 if(entry.unlocked!==null&&entry.total!==null&&entry.unlocked>entry.total){entry.unlocked=null;entry.total=null;}
 return entry;
}
export async function collectCompletedBatch(games:{game:LibraryGame;shortcut?:number}[],account:string,onProgress:(count:number)=>void){
 const history=completionHistory(account);
 return collectInBatches(games,async ({game,shortcut})=>{
  if(getActiveUserId()!==account)throw Error("Steam account changed");
  const entry=await collectCompleted(game,account,shortcut,history);
  const error=validateCompleted(entry);if(error)throw Error(game.title+": "+error);
  return entry;
 },onProgress);
}
/** Backfill only missing dates (or upgrade a labelled fallback to an exact one).
 * One account-scoped history read, then bounded native achievement requests. */
export async function collectMissingFirstDates(entries:CompletedEntry[],games:Map<string,LibraryGame>,account:string){
 const history=await completionHistory(account);
 const native=window as any;
 const todo=entries.filter(e=>!e.firstPlayed||e.firstPlayedSource);
 const result=await collectInBatches(todo,async e=>{
  if(getActiveUserId()!==account)throw Error("Steam account changed");
  const lives=history?.lifetime.filter(x=>x.key===e.key)??[];
  const sessions=history?.rows.filter(x=>x.key===e.key)??[];
  const exact=[games.get(e.key)?.firstPlayed,...lives.map(x=>x.firstPlayed)];
  const initial=firstPlayedEvidence(e.completed,exact,sessions.map(x=>x.start),undefined);
  if(e.firstPlayed&&initial.firstPlayedSource)return null;
  let achievement:number|undefined;
  if((!initial.firstPlayed||initial.firstPlayedSource)&&!e.firstPlayed&&e.source==="steam"){
   const a=await withRequestTimeout(loadAchievements(e.gameId,native.SteamClient,native.appDetailsStore),5500).catch(()=>undefined);
   achievement=a?.firstUnlocked;
  }
  const found=firstPlayedEvidence(e.completed,exact,sessions.map(x=>x.start),achievement);
  return found.firstPlayed?{key:e.key,...found}:null;
 },()=>{});
 return result.filter((r):r is NonNullable<typeof r>=>r!==null);
}
export function savedGame(e:CompletedEntry):LibraryGame{
 return {id:e.gameId,title:e.title,provider:e.source==="gog"||e.source==="epic"?e.source:undefined,providerId:e.providerId,nonSteam:e.source!=="steam",installed:false,favorite:false,lastPlayed:0,playtimeMinutes:e.playtime??0,playtimeKnown:e.playtime!==null,poster:e.poster};
}
export const completedHours=(minutes:number|null)=>minutes===null?"—":(minutes/60).toFixed(1)+" h";
export function hasMissingHltb(e:CompletedEntry){
 return e.hltb==null||e.hltbExtras==null||e.hltbCompletionist==null;
}
export async function collectHltbPatch(e:CompletedEntry):Promise<HltbPatch|null>{
 const reply=await withRequestTimeout(requestHltb(e.gameId,e.title),38000).catch(()=>undefined);
 if(reply?.status!=="ok"||!reply.data)return null;
 const minutes=(v:unknown)=>typeof v==="number"&&Number.isFinite(v)&&v>0?v*60:null;
 const patch={key:e.key,hltb:e.hltb==null?minutes(reply.data.main):null,hltbExtras:e.hltbExtras==null?minutes(reply.data.extras):null,hltbCompletionist:e.hltbCompletionist==null?minutes(reply.data.completionist):null};
 return patch.hltb!==null||patch.hltbExtras!==null||patch.hltbCompletionist!==null?patch:null;
}
const archiveDateFormat=new Intl.DateTimeFormat("en-GB",{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"});
const archiveDate=(v:string)=>v?archiveDateFormat.format(new Date(v+"T00:00:00Z")):"—";
export function CompletedData({entry:e}:{entry:CompletedEntry}){
 const Mark=e.source==="steam"?SiSteam:e.source==="epic"?SiEpicgames:e.source==="gog"?SiGogdotcom:FiMonitor;
 const evidence=e.firstPlayedSource==="achievement"?"First achievement":e.firstPlayedSource==="recorded"?"First recorded":"";
 return <><span className="morph-completed-title"><strong title={e.title}>{e.title}</strong><small><Mark/>{sourceLabel(e.source)}</small></span><span className="morph-completed-value morph-completed-playtime">{completedHours(e.playtime)}</span><span className="morph-completed-value">{completedHours(e.hltb)}</span><span className="morph-completed-value" aria-label={e.unlocked==null||e.total==null?"Achievements unavailable":e.unlocked+" of "+e.total+" achievements"}>{e.unlocked==null||e.total==null||e.total===0?"—":e.unlocked+" / "+e.total}</span><span className="morph-completed-value morph-completed-date">{archiveDate(e.firstPlayed)}{e.firstPlayed&&evidence&&<small>{evidence}</small>}</span><span className="morph-completed-value morph-completed-date">{archiveDate(e.completed)}</span></>;
}
export function CompletedEditor({initial,game,change,fetchMetadata}:{initial:CompletedEntry;game?:LibraryGame;change:(e:CompletedEntry)=>void;fetchMetadata:boolean}){
 const meta=useMetadata(fetchMetadata?game:undefined);
 const [entry,setEntry]=useState(initial);
 const touched=useRef(new Set<keyof CompletedEntry>());
 const [raw,setRaw]=useState<Partial<Record<"playtime"|"hltb"|"hltbExtras"|"hltbCompletionist"|"unlocked"|"total",string>>>({});
 useEffect(()=>{change(entry)},[entry]);
 useEffect(()=>{
  if(!fetchMetadata)return;
  setEntry(old=>{
   let next=old;
   const fill=(k:"hltb"|"hltbExtras"|"hltbCompletionist"|"unlocked"|"total",n:number|null|undefined)=>{if(!touched.current.has(k)&&old[k]==null&&typeof n==="number"&&Number.isFinite(n)&&n>=0)next={...next,[k]:n};};
   fill("hltb",typeof meta.hltb?.data?.main==="number"?meta.hltb.data.main*60:null);
   fill("hltbExtras",typeof meta.hltb?.data?.extras==="number"?meta.hltb.data.extras*60:null);
   fill("hltbCompletionist",typeof meta.hltb?.data?.completionist==="number"?meta.hltb.data.completionist*60:null);
   if(meta.ach?.status==="ok"||meta.ach?.status==="none"){fill("unlocked",meta.ach.achieved);fill("total",meta.ach.total);}
   return next;
  });
 },[meta.hltb,meta.ach,fetchMetadata]);
 const update=(k:keyof CompletedEntry,v:string|number|null)=>{touched.current.add(k);setEntry(old=>({...old,[k]:v,...(k==="firstPlayed"?{firstPlayedSource:undefined}:{})}));};
 const num=(k:"playtime"|"hltb"|"hltbExtras"|"hltbCompletionist"|"unlocked"|"total",v:string,scale=1)=>{setRaw(old=>({...old,[k]:v}));update(k,v.trim()===""?null:Number(v)*scale);};
 return <div style={{display:"flex",flexDirection:"column",gap:8,maxHeight:"56vh",overflowY:"auto",padding:"4px"}}>
   <div>{initial.title} · {sourceLabel(initial.source)}</div>
   <TextField label="First played (YYYY-MM-DD, optional)" value={entry.firstPlayed} onChange={e=>update("firstPlayed",e.target.value)}/>
   <TextField label="Completed (YYYY-MM-DD, optional)" value={entry.completed} onChange={e=>update("completed",e.target.value)}/>
   <TextField label="Your playtime (hours)" value={raw.playtime??(entry.playtime===null?"":(entry.playtime/60).toFixed(1))} onChange={e=>num("playtime",e.target.value,60)}/>
   <TextField label="HLTB Main Story (hours)" value={raw.hltb??(entry.hltb===null?"":(entry.hltb/60).toFixed(1))} onChange={e=>num("hltb",e.target.value,60)}/>
   <TextField label="HLTB Main + Extras (hours)" value={raw.hltbExtras??(entry.hltbExtras==null?"":(entry.hltbExtras/60).toFixed(1))} onChange={e=>num("hltbExtras",e.target.value,60)}/>
   <TextField label="HLTB Completionist (hours)" value={raw.hltbCompletionist??(entry.hltbCompletionist==null?"":(entry.hltbCompletionist/60).toFixed(1))} onChange={e=>num("hltbCompletionist",e.target.value,60)}/>
   <TextField label="Achievements unlocked" value={raw.unlocked??(entry.unlocked===null?"":String(entry.unlocked))} onChange={e=>num("unlocked",e.target.value,1)}/>
   <TextField label="Achievements total" value={raw.total??(entry.total===null?"":String(entry.total))} onChange={e=>num("total",e.target.value,1)}/>
   <small>Leave unknown values blank. Playtime and achievements are saved as a completion snapshot.</small>
 </div>;
}
