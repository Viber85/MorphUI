import {useEffect,useMemo,useRef,useState} from "react";
import {callable} from "@decky/api";
import {readActivity} from "../activityTracker";
import type {LifetimeGame} from "../activityCore";
import type {CompletedEntry} from "../completedCore";
import {completedKey} from "../completedCore";
import {yourPlaytimeMinutes} from "../playtime";
import {withRequestTimeout} from "../requestDeadline";
import type {LibraryGame} from "../steam";
import type {GameDownloadSnapshot} from "../useSteamDownloads";
import {historySeeds,historyMinutes,metadataKey,rankRecommendations,pickRecommendations,titleKey,type RecommendationMetadata,type RecommendationFilter} from "../whatToPlayCore";
const getMetadata=callable<[number,string],RecommendationMetadata>("get_recommendation_metadata");
const getHltb=callable<[number,string],{status:string;data?:{main?:number|null};expires_in?:number}>("get_hltb");
const getCachedTimes=callable<[Array<{id:number;title:string}>],{entries?:Array<{id:number;title:string;main:number|null;fresh:boolean;expires_in:number}>}>("recommendation_hltb_cached");
const META_KEY="morphui.recommendation.metadata.v1";
type MetaEntry={until:number;value:RecommendationMetadata};
function readJSON<T>(key:string,fallback:T):T{try{return JSON.parse(localStorage.getItem(key)??"null")??fallback;}catch{return fallback;}}
function writeJSON(key:string,value:unknown){try{localStorage.setItem(key,JSON.stringify(value));}catch{/* optional cache */}}
const metadataCache=new Map<string,MetaEntry>();
for(const [k,v] of Object.entries(readJSON<Record<string,MetaEntry>>(META_KEY,{}))){if(v&&typeof v.until==="number"&&v.until>Date.now()&&v.value&&typeof v.value==="object")metadataCache.set(k,v);}
const publicStrings=(v:unknown)=>Array.isArray(v)?v.filter((x):x is string=>typeof x==="string"&&x.length>0&&x.length<80).slice(0,30):[];
function cleanMeta(value:RecommendationMetadata):RecommendationMetadata{return {genres:publicStrings(value?.genres),tags:publicStrings(value?.tags),kind:typeof value?.kind==="string"?value.kind:undefined,error:typeof value?.error==="string"?value.error:undefined};}
const loadCache=()=>new Map([...metadataCache].map(([k,v])=>[k,cleanMeta(v.value)]));
const wait=(ms:number)=>new Promise(resolve=>setTimeout(resolve,ms));
const inflight=new Map<string,Promise<RecommendationMetadata>>();
function metadataFor(g:LibraryGame){
 const key=metadataKey(g),existing=metadataCache.get(key);
 if(existing&&existing.until>Date.now())return Promise.resolve(cleanMeta(existing.value));
 const pending=inflight.get(key);if(pending)return pending;
 const request=withRequestTimeout(getMetadata(g.nonSteam?0:g.id,g.title),15000).then(cleanMeta).catch(()=>({error:"unavailable"} as RecommendationMetadata)).then(value=>{
  const successful=!!(value.genres?.length||value.tags?.length||value.kind);
  metadataCache.set(key,{until:Date.now()+(successful?30*86400_000:20*60_000),value});
  if(metadataCache.size>1800)metadataCache.delete(metadataCache.keys().next().value!);
  return value;
 }).finally(()=>inflight.delete(key));inflight.set(key,request);return request;
}
const timingsCache=new Map<string,{hours:number|null;until:number}>();
function hours(v:unknown){return typeof v==="number"&&Number.isFinite(v)&&v>0?v:null;}
type Props={open:boolean;account:string;games:LibraryGame[];completed:CompletedEntry[];completedReady:boolean;downloads:ReadonlyMap<number,GameDownloadSnapshot>;bindings?:Record<string,[string,string]>};
export function useWhatToPlay({open,account,games,completed,completedReady,downloads,bindings}:Props){
 const [filter,setFilter]=useState<RecommendationFilter>(0),[revision,setRevision]=useState(0),[shuffle,setShuffle]=useState(0);
 const [history,setHistory]=useState<{account:string;rows:LifetimeGame[]}>({account:"",rows:[]});
 const [metadata,setMetadata]=useState(loadCache);
 const [times,setTimes]=useState<Map<string,number|null>>(()=>new Map([...timingsCache].map(([k,v])=>[k,v.hours])));
 const [hidden,setHidden]=useState<{account:string;keys:string[]}>({account:"",keys:[]});
 const [scan,setScan]=useState({active:false,done:0,total:0,rateLimited:false}),[timing,setTiming]=useState(false);
 const hiddenKeys=hidden.account===account?hidden.keys:[];
 const owned=useMemo(()=>{
  if(!open)return [];
  const linked=new Set(Object.keys(bindings??{}));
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
 const rank=rankRecommendations(owned,seeds,completed,tracked,lifetime,metadata,times,new Set(hiddenKeys),filter);
 const unfiltered=rankRecommendations(owned,seeds,completed,tracked,lifetime,metadata,times,new Set(hiddenKeys),0);
 const items=completedReady&&hidden.account===account?pickRecommendations(rank,shuffle):[];
 const modelRef=useRef({owned,seeds,candidates,unfiltered,filter});modelRef.current={owned,seeds,candidates,unfiltered,filter};
 const catalogKey=owned.map(g=>metadataKey(g)).sort().join("|");
 const seedKey=seeds.slice(0,10).map(s=>metadataKey(s.game)).join("|");
 useEffect(()=>{
  const stored=readJSON<unknown>("morphui.recommendation.hidden."+account,[]);setHidden({account,keys:account&&Array.isArray(stored)?stored.filter((v):v is string=>typeof v==="string").slice(0,1000):[]});setHistory({account,rows:[]});setRevision(0);setShuffle(0);setFilter(0);

 },[account]); // keep dismissal and preferences when switching pages
 useEffect(()=>{if(!open||!account)return;let live=true;void readActivity(account,0,Date.now()+1).then(h=>{if(live)setHistory({account,rows:h.lifetime});}).catch(()=>{});return()=>{live=false;};},[open,account]);
 useEffect(()=>{
  if(!open||!account||!completedReady||hidden.account!==account)return;
  let live=true;let done=0,rateLimited=false;
  // A bounded batch, seeded by historical playtime and completed games. More
  // titles are indexed on Refresh; all cached titles participate in ranking.
  const snapshot=modelRef.current;
  const sorted=[...snapshot.candidates].sort((a,b)=>Number(b.installed)-Number(a.installed)||Number(b.favorite)-Number(a.favorite)||a.title.localeCompare(b.title));
  const queue=[...new Map([...snapshot.seeds.slice(0,10).map(s=>s.game),...sorted].map(g=>[metadataKey(g),g])).values()].filter(g=>(!g.nonSteam||g.provider)&&!(metadataCache.get(metadataKey(g))?.until!>Date.now())).slice(0,32);
  setScan({active:!!queue.length,done:0,total:queue.length,rateLimited:false});
  const run=async()=>{let index=0;const worker=async()=>{while(live&&!rateLimited&&index<queue.length){const g=queue[index++];const value=await metadataFor(g);done++;if(value.error==="HTTP 429")rateLimited=true;if(live)setScan({active:true,done,total:queue.length,rateLimited});await wait(450);}};await Promise.all([worker(),worker()]);writeJSON(META_KEY,Object.fromEntries(metadataCache));if(live){setMetadata(loadCache());setScan({active:false,done,total:queue.length,rateLimited});}};
  void run();return()=>{live=false;};
 },[open,account,completedReady,hidden.account,catalogKey,seedKey,revision]);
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
  const queue=snapshot.unfiltered.filter(r=>snapshot.filter!==1||r.game.installed).filter(r=>!(timingsCache.get(metadataKey(r.game))?.until!>Date.now())).slice(0,filter>=2?16:6);
  setTiming(!!queue.length);
  const run=async()=>{for(const r of queue){if(!live)break;const result=await withRequestTimeout(getHltb(r.game.id,r.game.title),20000).catch(()=>undefined);const value=hours(result?.data?.main);timingsCache.set(metadataKey(r.game),{hours:value,until:Date.now()+Math.max(300000,(result?.expires_in??300)*1000)});if(live)setTimes(new Map([...timingsCache].map(([k,v])=>[k,v.hours])));if(filter>=2&&queue.filter(x=>{const h=timingsCache.get(metadataKey(x.game))?.hours;return h!=null&&(filter===2?h<5:filter===3?h>=5&&h<=15:h>15);}).length>=4)break;await wait(400);}if(live)setTiming(false);};
  void run();return()=>{live=false;};
 },[open,account,completedReady,hidden.account,filter,revision,scan.active]);
 const dismiss=(game:LibraryGame)=>{if(!account||hidden.account!==account)return;const keys=[...new Set([...hidden.keys,titleKey(game.title)])].slice(-1000);setHidden({account,keys});writeJSON("morphui.recommendation.hidden."+account,keys);};
 const reset=()=>{setHidden({account,keys:[]});writeJSON("morphui.recommendation.hidden."+account,[]);};
 return {filter,setFilter,items,scan,timing,hiddenCount:hiddenKeys.length,dismiss,reset,refresh:()=>{setShuffle(v=>v+1);if(!scan.active)setRevision(v=>v+1);},ready:completedReady&&hidden.account===account,candidateCount:candidates.length,historyCount:seeds.length,indexedCount:candidates.filter(g=>metadata.has(metadataKey(g))).length};
}
export type WhatToPlayModel=ReturnType<typeof useWhatToPlay>;
