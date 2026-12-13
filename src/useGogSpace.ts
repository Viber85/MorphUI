import {useEffect,useState} from "react";
import {callable} from "@decky/api";
const preflight=callable<[string,string],{ok:boolean;size_bytes?:number}>("preflight_gog_install");
const cache=new Map<string,number>();
export function useGogSpace(account:string,product:string|undefined,enabled:boolean,provider:"gog"|"epic"="gog"){
 const key=provider+":"+account+":"+product;const [result,setResult]=useState<{key:string;bytes?:number}|null>(null);
 useEffect(()=>{if(!enabled||!account||!product)return;let live=true;const cached=cache.get(key);if(cached){setResult({key,bytes:cached});return;}const timer=setTimeout(()=>{void (provider==="gog"?preflight:callable<[string,string],{ok:boolean;size_bytes?:number}>("preflight_epic_install"))(account,product).then(v=>{const bytes=v.ok&&typeof v.size_bytes==="number"&&v.size_bytes>0?v.size_bytes:undefined;if(bytes){if(cache.size>=128)cache.delete(cache.keys().next().value!);cache.set(key,bytes);}if(live)setResult({key,bytes});}).catch(()=>{if(live)setResult({key});});},700);return()=>{live=false;clearTimeout(timer);};},[key,enabled]);
 if(result?.key!==key)return "…";const n=result.bytes;return n?n<1024**3?Math.ceil(n/1024**2)+" MiB":(n/1024**3).toFixed(1)+" GiB":"Unavailable";
}
