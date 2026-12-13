import {useEffect,useState} from "react";
import {callable} from "@decky/api";
type Provider="gog"|"epic";
type Plan={ok:boolean;size_bytes?:number};
const gog=callable<[string,string],Plan>("preflight_gog_install"),epic=callable<[string,string],Plan>("preflight_epic_install");
const cache=new Map<string,{bytes?:number;until:number}>();
const pending=new Map<string,Promise<number|undefined>>();
let tail:Promise<unknown>=Promise.resolve();
const keyOf=(account:string,product:string,provider:Provider)=>provider+":"+account+":"+product;
export function readExternalSize(account:string,product:string,provider:Provider){
 const entry=cache.get(keyOf(account,product,provider));
 return entry&&entry.until>Date.now()?entry.bytes:undefined;
}
export function requestExternalSize(account:string,product:string,provider:Provider):Promise<number|undefined>{
 if(!account||!product)return Promise.resolve(undefined);
 const key=keyOf(account,product,provider),cached=cache.get(key);
 if(cached&&cached.until>Date.now())return Promise.resolve(cached.bytes);
 const existing=pending.get(key);if(existing)return existing;
 // Serialize background manifest requests across both stores and deduplicate
 // card/detail requests. No native Steam calls for external game IDs.
 const job=tail.then(async()=>{
  let bytes:number|undefined;
  try{const v=await (provider==="gog"?gog:epic)(account,product);if(v.ok&&typeof v.size_bytes==="number"&&Number.isFinite(v.size_bytes)&&v.size_bytes>0)bytes=v.size_bytes;}catch{}
  if(cache.size>=512)cache.delete(cache.keys().next().value!);
  cache.set(key,{bytes,until:Date.now()+(bytes?3600000:120000)});
  return bytes;
 }).finally(()=>pending.delete(key));
 pending.set(key,job);tail=job.catch(()=>{});return job;
}
export function useGogSpace(account:string,product:string|undefined,enabled:boolean,provider:Provider="gog"){
 const key=keyOf(account,product||"",provider);const [result,setResult]=useState<{key:string;bytes?:number}|null>(null);
 useEffect(()=>{if(!enabled||!account||!product)return;let live=true;const cached=readExternalSize(account,product,provider);if(cached){setResult({key,bytes:cached});return;}const timer=setTimeout(()=>{void requestExternalSize(account,product,provider).then(bytes=>{if(live)setResult({key,bytes});});},700);return()=>{live=false;clearTimeout(timer);};},[key,enabled]);
 if(result?.key!==key)return "…";const n=result.bytes;return n?n<1024**3?Math.ceil(n/1024**2)+" MiB":(n/1024**3).toFixed(1)+" GiB":"Unavailable";
}
