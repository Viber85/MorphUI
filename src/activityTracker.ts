import {callable} from "@decky/api";
import {getLibraryGames,getActiveUserId,posterCandidates,type LibraryGame} from "./steam";
import {SessionCapture,type ActivityIdentity,type ActivitySession,type LifetimeGame} from "./activityCore";
import {yourPlaytimeMinutes,type ActivityObserver} from "./playtime";
import {externalLibrary} from "./externalLibrary";
type Reply={ok:boolean;reason?:string;sessions?:ActivitySession[];lifetime?:LifetimeGame[];history?:string};
export type ActivityData={rows:ActivitySession[];lifetime:LifetimeGame[];history:string};
const importHistory=callable<[string,unknown[]],Reply>("import_activity_history");
const write=callable<[string,ActivitySession[]],Reply>("save_activity_sessions");
const read=callable<[string,number,number],Reply>("get_game_activity");
const getBindings=callable<[string],Record<string,[string,string]>>("get_shortcut_products");
const pending=new Map<string,Map<string,ActivitySession>>();
const bindings=new Map<string,{at:number;rows:Record<string,[string,string]>}>();
const inflight=new Set<string>();
const identities=new Map<string,ActivityIdentity>();
const outbox=(a:string)=>"morph.activity.outbox."+a;
function queue(a:string){
 let list=pending.get(a);
 if(!list){list=new Map();try{const saved=JSON.parse(localStorage.getItem(outbox(a))||"[]");if(Array.isArray(saved))for(const r of saved)if(r?.id)list.set(r.id,r);}catch{}pending.set(a,list);}
 return list;
}
function persist(a:string){try{localStorage.setItem(outbox(a),JSON.stringify([...queue(a).values()]))}catch{}}
function mapping(a:string,id:number,identity:ActivityIdentity){
 const b=bindings.get(a)?.rows[String(id)];
 return b&&(b[0]==="gog"||b[0]==="epic")?{...identity,source:b[0] as "gog"|"epic",key:b[0]+":"+b[1]}:identity;
}
function refreshBindings(a:string){
 const old=bindings.get(a);if(old&&Date.now()-old.at<60000)return;
 bindings.set(a,{at:Date.now(),rows:old?.rows??{}});
 void getBindings(a).then(rows=>{
  bindings.set(a,{at:Date.now(),rows:rows||{}});
  for(const [id,r] of queue(a)){const next=mapping(a,r.appId,r);if(next.key!==r.key)queue(a).set(id,{...r,...next});}
  persist(a);
 }).catch(()=>{});
}
function identity(a:string,id:number,game?:LibraryGame):ActivityIdentity|undefined{
 const k=a+":"+id,old=identities.get(k);if(old)return mapping(a,id,old);
 try{
  const w=window as any,store=w.appStore;
  const overview=store?.GetAppOverviewByAppID?.(id)??store?.GetAppOverviewByAppID?.(id|0)??store?.m_mapApps?.get?.(id);
  const type=Number(overview?.app_type);
  const nonSteam=id>=0x80000000||type===1073741824||overview?.is_shortcut===true;
  // Do not attribute Steam tools, DLC or other known non-game app types.
  if(!nonSteam&&Number.isFinite(type)&&type!==1)return;
  const g=game??getLibraryGames().find(g=>g.id===id);
  const title=g?.title??overview?.display_name??overview?.name;
  if(typeof title!=="string"||!title.trim())return;
  const source=nonSteam||g?.nonSteam?"nonsteam":"steam";
  const poster=g?posterCandidates(g).find(u=>/^https?:\/\//i.test(u)):undefined;
  const result:ActivityIdentity={appId:id,key:source+":"+id,source,title:title.trim().slice(0,500)};
  if(poster&&poster.length<=4096)result.poster=poster;
  identities.set(k,result);return mapping(a,id,result);
 }catch{return;}
}
let serial=0;
const capture=new SessionCapture(()=>Date.now().toString(36)+"-"+(++serial).toString(36)+"-"+Math.random().toString(36).slice(2), (account,row)=>{
 queue(account).set(row.id,row);persist(account);
});
async function flush(a:string){
 if(!a||inflight.has(a))return;const list=queue(a),batch=[...list.values()].slice(0,100);if(!batch.length)return;
 inflight.add(a);
 try{const r=await write(a,batch);if(r.ok){for(const row of batch)if(list.get(row.id)===row)list.delete(row.id);persist(a);}}
 catch(e){console.warn("[MorphUI] Activity storage pending",e);}
 finally{inflight.delete(a);}
}
export function activityObserver(account:()=>string):{observer:ActivityObserver;dispose:()=>void}{
 const work=()=>{for(const a of pending.keys())void flush(a);const a=account();if(a)void syncHistory(a);};
 const timer=setInterval(work,10000);work();
 const observer:ActivityObserver={
  running(a,id,mono,wall){refreshBindings(a);const g=identity(a,id);if(g)capture.running(a,g,mono,wall);},
  stopped(a,id,mono,wall){if(capture.has(a,id)){capture.stopped(a,id,mono,wall);void flush(a);}},
  reset(a){if(a){capture.reset(a);void flush(a);for(const k of identities.keys())if(k.startsWith(a+":"))identities.delete(k);}}
 };
 return {observer,dispose(){clearInterval(timer);for(const a of pending.keys())void flush(a);}};
}
const historySync=new Map<string,{at:number;task:Promise<void>}>();
function gameCatalog(a:string,games:LibraryGame[]){
 return games.flatMap< ActivityIdentity & {minutes:number;native:boolean;firstPlayed?:number;lastPlayed?:number} >(g=>{
  if(g.provider&&g.providerId){
   const b=Object.entries(bindings.get(a)?.rows??{}).find(([,v])=>v[0]===g.provider&&v[1]===g.providerId);
   const id=b?Number(b[0]):0,minutes=yourPlaytimeMinutes(a,g,id);
   if(minutes===null||minutes<=0)return [];
   return [{appId:id,key:g.provider+":"+g.providerId,title:g.title,source:g.provider,poster:g.poster?.startsWith("http")?g.poster:undefined,minutes,native:false,firstPlayed:g.firstPlayed,lastPlayed:g.lastPlayed}];
  }
  const i=identity(a,g.id,g);if(!i)return [];
  return [{...i,minutes:yourPlaytimeMinutes(a,g)??0,native:true,firstPlayed:g.firstPlayed,lastPlayed:g.lastPlayed}];
 });
}
function syncHistory(a:string):Promise<void>{
 const old=historySync.get(a);if(old&&Date.now()-old.at<300000)return old.task;
 const task=(async()=>{
  try{
   if(getActiveUserId()!==a)return;
   await flush(a);
   // Do not import over unsaved live activity.
   if(queue(a).size){historySync.delete(a);return;}
   const rows=await getBindings(a).catch(()=>bindings.get(a)?.rows??{});
   if(getActiveUserId()!==a)return;
   bindings.set(a,{at:Date.now(),rows:rows||{}});
   const native=getLibraryGames();if(!native.length){historySync.delete(a);return;}
   const catalog=gameCatalog(a,native);
   const r=await importHistory(a,catalog);
   if(!r.ok)throw Error(r.reason||"Import unavailable");
   // Provider totals are already in MorphUI's ledger; fetch metadata without
   // blocking the native import or requiring store logins.
   void externalLibrary(a).then(async games=>{
    if(getActiveUserId()!==a)return;
    const external=gameCatalog(a,games);if(external.length){const result=await importHistory(a,[...catalog,...external]);if(!result.ok)throw Error(result.reason);}
   }).catch(e=>console.warn("[MorphUI] Provider history pending",e));
  }catch(e){console.warn("[MorphUI] History import pending",e);}
 })();
 historySync.set(a,{at:Date.now(),task});return task;
}
export async function readActivity(account:string,start:number,end:number,waitForHistory=false):Promise<ActivityData>{
 if(waitForHistory)await syncHistory(account);else void syncHistory(account);
 const r=await read(account,Math.round(start),Math.round(end));if(!r.ok)throw Error(r.reason||"Activity unavailable");
 const rows=new Map((r.sessions??[]).map(s=>[s.id,s]));
 for(const s of queue(account).values())if(s.start<end&&s.end>start){const old=rows.get(s.id);if(!old||s.end>=old.end)rows.set(s.id,s);}
 return {rows:[...rows.values()].map(s=>({...s,...mapping(account,s.appId,s)})),lifetime:(r.lifetime??[]).map(g=>({...g,...(g.appId?mapping(account,g.appId,g):g)})),history:r.history??"Waiting for history import"};
}
