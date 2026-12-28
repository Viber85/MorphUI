import {useEffect,useMemo,useRef,useState} from "react";
import {callable} from "@decky/api";
import {readActivity} from "../activityTracker";
import type {LifetimeGame} from "../activityCore";
import type {CompletedEntry} from "../completedCore";
import {completedKey,gameSource} from "../completedCore";
import {yourPlaytimeMinutes} from "../playtime";
import {withRequestTimeout} from "../requestDeadline";
import type {LibraryGame} from "../steam";
import type {GameDownloadSnapshot} from "../useSteamDownloads";
import {historySeeds,historyMinutes,metadataKey,rankRecommendations,pickRecommendations,advanceRecommendationCycle,interleaveSources,recommendationSources,titleKey,type RecommendationMetadata,type RecommendationFilter,type RecommendationSource,type RecommendationMode} from "../whatToPlayCore";
const getMetadata=callable<[number,string,string,string,string],RecommendationMetadata>("get_recommendation_metadata");
const getHltb=callable<[number,string],{status:string;data?:{main?:number|null};expires_in?:number}>("get_hltb");
const getCachedTimes=callable<[Array<{id:number;title:string}>],{entries?:Array<{id:number;title:string;main:number|null;fresh:boolean;expires_in:number}>}>("recommendation_hltb_cached");
const META_KEY="morphui.recommendation.metadata.v3";
type MetaEntry={until:number;value:RecommendationMetadata};
function readJSON<T>(key:string,fallback:T):T{try{return JSON.parse(localStorage.getItem(key)??"null")??fallback;}catch{return fallback;}}
function writeJSON(key:string,value:unknown){try{localStorage.setItem(key,JSON.stringify(value));}catch{/* optional cache */}}
const metadataCache=new Map<string,MetaEntry>();
// Keep the cached public metadata usable while progressively enriching
// it with Store tags. Old v2 values without tags are due for refresh.
const priorCache=readJSON<Record<string,MetaEntry>>("morphui.recommendation.metadata.v2",{});
const currentCache=readJSON<Record<string,MetaEntry>>(META_KEY,{});
for(const [k,v] of Object.entries({...priorCache,...currentCache})){
 if(v&&typeof v.until==="number"&&v.value&&typeof v.value==="object")metadataCache.set(k,{...v,until:Object.prototype.hasOwnProperty.call(currentCache,k)||v.value.storeTags?.length?v.until:0});
}
const publicStrings=(v:unknown)=>Array.isArray(v)?v.filter((x):x is string=>typeof x==="string"&&x.length>0&&x.length<80).slice(0,30):[];
function cleanMeta(value:RecommendationMetadata):RecommendationMetadata{return {genres:publicStrings(value?.genres),tags:publicStrings(value?.tags),storeTags:publicStrings(value?.storeTags),kind:typeof value?.kind==="string"?value.kind:undefined,error:typeof value?.error==="string"?value.error:undefined};}
const loadCache=()=>new Map([...metadataCache].map(([k,v])=>[k,cleanMeta(v.value)]));
const wait=(ms:number)=>new Promise(resolve=>setTimeout(resolve,ms));
const inflight=new Map<string,Promise<RecommendationMetadata>>();
function metadataFor(g:LibraryGame,account:string){
 const key=metadataKey(g),existing=metadataCache.get(key);
 if(existing&&existing.until>Date.now())return Promise.resolve(cleanMeta(existing.value));
 const pending=inflight.get(key);if(pending)return pending;
 const request=withRequestTimeout(getMetadata(g.nonSteam?0:g.id,g.title,g.provider??"",g.provider?account:"",g.providerId??""),30000).then(cleanMeta).catch(()=>({error:"unavailable"} as RecommendationMetadata)).then(value=>{
  const successful=!!(value.genres?.length||value.tags?.length||value.storeTags?.length||value.kind);
  // A transient failure must never erase the verified public data already saved.
  const prior=existing?.value;
  const merged:RecommendationMetadata={genres:[...new Set([...(prior?.genres??[]),...(value.genres??[])])],tags:[...new Set([...(prior?.tags??[]),...(value.tags??[])])],storeTags:[...new Set([...(prior?.storeTags??[]),...(value.storeTags??[])])],kind:value.kind??prior?.kind,error:value.error};
  metadataCache.set(key,{until:Date.now()+(successful?(merged.storeTags?.length?30*86400_000:86400_000):20*60_000),value:merged});
  if(metadataCache.size>1800)metadataCache.delete(metadataCache.keys().next().value!);
  return merged;
 }).finally(()=>inflight.delete(key));inflight.set(key,request);return request;
}
const timingsCache=new Map<string,{hours:number|null;until:number}>();
function hours(v:unknown){return typeof v==="number"&&Number.isFinite(v)&&v>0?v:null;}
type Props={open:boolean;account:string;games:LibraryGame[];completed:CompletedEntry[];completedReady:boolean;downloads:ReadonlyMap<number,GameDownloadSnapshot>;bindings?:Record<string,[string,string]>};
export function useWhatToPlay({open,account,games,completed,completedReady,downloads,bindings}:Props){
 const [filter,setFilter]=useState<RecommendationFilter>(0),[source,setSource]=useState<RecommendationSource>("all"),[mode,setMode]=useState<Exclude<RecommendationMode,"all">>("related"),[revision,setRevision]=useState(0),[shuffle,setShuffle]=useState(0);
 const [page,setPage]=useState<{context:string;keys:string[]}>({context:"",keys:[]});
 const [cycle,setCycle]=useState<{scope:string;seen:Set<string>;cycled:boolean}>({scope:"",seen:new Set(),cycled:false});
 const shown=useRef<{scope:string;keys:Set<string>}>({scope:"",keys:new Set()});
 const [history,setHistory]=useState<{account:string;rows:LifetimeGame[]}>({account:"",rows:[]});
 const [metadata,setMetadata]=useState(loadCache);
 const [times,setTimes]=useState<Map<string,number|null>>(()=>new Map([...timingsCache].map(([k,v])=>[k,v.hours])));
 const [hidden,setHidden]=useState<{account:string;keys:string[]}>({account:"",keys:[]});
 const [scan,setScan]=useState({active:false,done:0,total:0,rateLimited:false}),[timing,setTiming]=useState(false);
 const hiddenKeys=hidden.account===account?hidden.keys:[];
 const owned=useMemo(()=>{
  if(!open)return [];
  const actual=new Set(games.filter(g=>g.provider).map(g=>g.provider+":"+g.providerId));
  const linked=new Set(Object.entries(bindings??{}).filter(([,v])=>actual.has(v[0]+":"+v[1])).map(([k])=>k));
  return games.filter(g=>!(g.nonSteam&&!g.provider&&linked.has(String(g.id>>>0)))).map(g=>{
   const live=downloads.get(g.id);const shortcut=g.provider&&Object.entries(bindings??{}).find(([,v])=>v[0]===g.provider&&v[1]===g.providerId)?.[0];
   const native=shortcut?games.find(x=>x.id>>>0===Number(shortcut)):undefined;
   return {...g,installed:live?.installed??(g.installed||!!native?.installed)};
  });
 },[open,games,downloads,bindings]);
 const tracked=new Map<string,number|null>();
 for(const g of owned){const shortcut=g.provider&&Object.entries(bindings??{}).find(([,v])=>v[0]===g.provider&&v[1]===g.providerId)?.[0];tracked.set(completedKey(g),yourPlaytimeMinutes(account,g,shortcut?Number(shortcut):undefined));}
 const lifetime=history.account===account?history.rows:[];
 const seeds=open?historySeeds(owned,completed,tracked,lifetime):[];
 const finished=new Set(completed.map(e=>titleKey(e.title)));
 const candidates=owned.filter(g=>!finished.has(titleKey(g.title))&&!hiddenKeys.includes(titleKey(g.title))&&(g.appType===undefined||g.appType===1||g.nonSteam)&&(historyMinutes(g,tracked,lifetime)??0)<=60);
 const rank=rankRecommendations(owned,seeds,completed,tracked,lifetime,metadata,times,new Set(hiddenKeys),filter,source,mode);
 const unfiltered=rankRecommendations(owned,seeds,completed,tracked,lifetime,metadata,times,new Set(hiddenKeys),0,source,mode);
 const scope=account+":"+filter+":"+source+":"+mode;
 const seen=cycle.scope===scope?cycle.seen:new Set<string>();
 const catalogKey=owned.map(g=>metadataKey(g)).sort().join("|");
 const context=scope+"|"+shuffle+"|"+catalogKey;
 const retained=page.context===context?page.keys.flatMap(key=>{const r=rank.find(candidate=>candidate.key===key);return r&&!seen.has(titleKey(r.game.title))?[r]:[];}):[];
 const retainedTitles=new Set([...seen,...retained.map(r=>titleKey(r.game.title))]);
 const items=completedReady&&hidden.account===account?[...retained,...pickRecommendations(rank,retainedTitles,shuffle).slice(0,4-retained.length)]:[];
 const displayedKeys=items.map(r=>r.key).join("|");
 useEffect(()=>{if(open&&completedReady&&(page.context!==context||page.keys.join("|")!==displayedKeys))setPage({context,keys:items.map(r=>r.key)});},[open,completedReady,context,displayedKeys]);
 useEffect(()=>{if(!open)return;if(shown.current.scope!==scope)shown.current={scope,keys:new Set()};for(const item of items)shown.current.keys.add(titleKey(item.game.title));},[open,scope,items.map(r=>r.key).join("|")]);
 const storeCounts={steam:0,gog:0,epic:0,nonsteam:0};
 for(const g of owned)if(g.appType===undefined||g.appType===1||g.nonSteam)storeCounts[gameSource(g)]++;

 const modelRef=useRef({owned,seeds,candidates,unfiltered,filter,source,items});modelRef.current={owned,seeds,candidates,unfiltered,filter,source,items};
 const seedKey=seeds.slice(0,10).map(s=>metadataKey(s.game)).join("|");
 useEffect(()=>{
  const stored=readJSON<unknown>("morphui.recommendation.hidden."+account,[]);setHidden({account,keys:account&&Array.isArray(stored)?stored.filter((v):v is string=>typeof v==="string").slice(0,1000):[]});setHistory({account,rows:[]});setRevision(0);setShuffle(0);setFilter(0);setSource("all");setMode("related");setCycle({scope:"",seen:new Set(),cycled:false});shown.current={scope:"",keys:new Set()};

 },[account]); // keep dismissal and preferences when switching pages
 useEffect(()=>{if(!open||!account)return;let live=true;void readActivity(account,0,Date.now()+1).then(h=>{if(live)setHistory({account,rows:h.lifetime});}).catch(()=>{});return()=>{live=false;};},[open,account]);
 useEffect(()=>{
  if(!open||!account||!completedReady||hidden.account!==account)return;
  let live=true;let done=0,rateLimited=false;
  // A bounded batch, seeded by historical playtime and completed games. More
  // titles are indexed on Refresh; all cached titles participate in ranking.
  const snapshot=modelRef.current;
  const sorted=[...snapshot.candidates].sort((a,b)=>Number(b.installed)-Number(a.installed)||Number(b.favorite)-Number(a.favorite)||a.title.localeCompare(b.title));
  const fair=interleaveSources(sorted,g=>g);
  const preferred=snapshot.source==="all"?[]:fair.filter(g=>gameSource(g)===snapshot.source);
  const prioritized=[...interleaveSources(snapshot.seeds.slice(0,20).map(s=>s.game),g=>g).slice(0,16),...snapshot.items.map(r=>r.game),...preferred.slice(0,8),...fair];
  const queue=[...new Map(prioritized.map(g=>[metadataKey(g),g])).values()].filter(g=>(!g.nonSteam||g.provider)&&!(metadataCache.get(metadataKey(g))?.until!>Date.now())).slice(0,64);
  setScan({active:!!queue.length,done:0,total:queue.length,rateLimited:false});
  const run=async()=>{let index=0;const worker=async()=>{while(live&&!rateLimited&&index<queue.length&&(done<24||modelRef.current.unfiltered.filter(r=>r.related).length<8)){const g=queue[index++];const value=await metadataFor(g,account);done++;if(value.error==="HTTP 429")rateLimited=true;if(live){setScan({active:true,done,total:queue.length,rateLimited});setMetadata(loadCache());}await wait(450);}};await Promise.all([worker(),worker()]);writeJSON(META_KEY,Object.fromEntries(metadataCache));if(live){setMetadata(loadCache());setScan({active:false,done,total:queue.length,rateLimited});}};
  void run();return()=>{live=false;};
 },[open,account,completedReady,hidden.account,catalogKey,seedKey,revision,source]);
 useEffect(()=>{
  if(!open||!account||!completedReady||hidden.account!==account)return;
  let live=true;
  const load=async()=>{for(let i=0;i<modelRef.current.owned.length&&live;i+=400){const batch=modelRef.current.owned.slice(i,i+400);const result=await withRequestTimeout(getCachedTimes(batch.map(g=>({id:g.id,title:g.title}))),5000).catch(()=>undefined);for(const r of result?.entries??[]){const g=batch.find(g=>g.id===r.id&&g.title.trim()===r.title);if(g)timingsCache.set(metadataKey(g),{hours:hours(r.main),until:Date.now()+Math.max(1000,r.expires_in*1000)});}if(live)setTimes(new Map([...timingsCache].map(([k,v])=>[k,v.hours])));}};
  void load();return()=>{live=false;};
 },[open,account,completedReady,hidden.account,catalogKey]);
 useEffect(()=>{
  if(!open||!account||!completedReady||hidden.account!==account||scan.active)return;
  let live=true;const snapshot=modelRef.current;
  // Never query HLTB for the entire library. Use persisted cache and fetch
  // the most relevant unknown times serially (more when a time filter is used).
  const queue=[...new Map([...snapshot.items,...interleaveSources(snapshot.unfiltered,r=>r.game)].map(r=>[r.key,r])).values()].filter(r=>snapshot.filter!==1||r.game.installed).filter(r=>!(timingsCache.get(metadataKey(r.game))?.until!>Date.now())).slice(0,filter>=2?16:8);
  setTiming(!!queue.length);
  const run=async()=>{for(const r of queue){if(!live)break;const result=await withRequestTimeout(getHltb(r.game.id,r.game.title),20000).catch(()=>undefined);const value=hours(result?.data?.main);timingsCache.set(metadataKey(r.game),{hours:value,until:Date.now()+Math.max(300000,(result?.expires_in??300)*1000)});if(live)setTimes(new Map([...timingsCache].map(([k,v])=>[k,v.hours])));if(filter>=2&&queue.filter(x=>{const h=timingsCache.get(metadataKey(x.game))?.hours;return h!=null&&(filter===2?h<5:filter===3?h>=5&&h<=15:h>15);}).length>=4)break;await wait(400);}if(live)setTiming(false);};
  void run();return()=>{live=false;};
 },[open,account,completedReady,hidden.account,filter,source,mode,revision,scan.active,displayedKeys]);
 const dismiss=(game:LibraryGame)=>{if(!account||hidden.account!==account)return;const keys=[...new Set([...hidden.keys,titleKey(game.title)])].slice(-1000);setHidden({account,keys});writeJSON("morphui.recommendation.hidden."+account,keys);};
 const reset=()=>{setHidden({account,keys:[]});writeJSON("morphui.recommendation.hidden."+account,[]);};
 const refresh=()=>{
  const retired=shown.current.scope===scope?shown.current.keys:new Set<string>();
  const next=advanceRecommendationCycle(rank,seen,retired,items);
  shown.current={scope,keys:new Set()};
  setCycle({scope,...next});setShuffle(v=>v+1);if(!scan.active)setRevision(v=>v+1);
 };
 const toggleMode=()=>{setMode(m=>m==="related"?"discover":"related");setCycle({scope:"",seen:new Set(),cycled:false});};
 const cycleSource=()=>{setSource(recommendationSources[(recommendationSources.indexOf(source)+1)%recommendationSources.length]);setCycle({scope:"",seen:new Set(),cycled:false});};
 return {filter,setFilter,source,cycleSource,mode,toggleMode,storeCounts,eligibleCount:rank.length,historyIndexed:seeds.filter(s=>{const m=metadata.get(metadataKey(s.game));return !!(m?.genres?.length||m?.tags?.length||m?.storeTags?.length);}).length,cycleRestarted:cycle.scope===scope&&cycle.cycled,items,scan,timing,hiddenCount:hiddenKeys.length,dismiss,reset,refresh,ready:completedReady&&hidden.account===account,candidateCount:candidates.length,historyCount:seeds.length,indexedCount:candidates.filter(g=>metadata.has(metadataKey(g))).length};
}
export type WhatToPlayModel=ReturnType<typeof useWhatToPlay>;
