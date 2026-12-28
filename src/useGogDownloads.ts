import {useEffect,useState} from "react";
import {callable} from "@decky/api";
import type {LibraryGame} from "./steam";
import type {GameDownloadSnapshot} from "./useSteamDownloads";
type Row={limit_unavailable?:boolean;limit_mib?:number;storage?:string;gaming_pause?:boolean;provider?:"gog"|"epic";remaining_seconds?:number;id:string;status:string;percent?:number|null;speed_mib?:number|null;written_bytes?:number|null;total_bytes?:number|null};
const read=callable<[string],Row[]>("get_active_gog_downloads"),readEpic=callable<[string],Row[]>("get_active_epic_downloads");
export function useGogDownloads(account:string,games:LibraryGame[]){
 const [rows,setRows]=useState<Row[]>([]);
 useEffect(()=>{let live=true,busy=false;const refresh=()=>{if(!account||busy)return;busy=true;void Promise.allSettled([read(account),readEpic(account)]).then(values=>{if(live)setRows(values.flatMap((v,i)=>v.status==="fulfilled"&&Array.isArray(v.value)?v.value.map(row=>({...row,provider:(i===0?"gog":"epic") as "gog"|"epic"})):[]));}).catch(()=>{}).finally(()=>{busy=false;});};setRows([]);refresh();const t=setInterval(refresh,1000);return()=>{live=false;clearInterval(t);};},[account]);
 const map=new Map<number,GameDownloadSnapshot>();
 for(const row of rows){const game=games.find(g=>g.provider===row.provider&&g.providerId===row.id);if(!game)continue;
 const phase=row.status==="paused"?"paused":row.status==="starting"?"queued":"downloading";
 const done=typeof row.written_bytes==="number"&&row.written_bytes>=0?row.written_bytes:null;
 const total=typeof row.total_bytes==="number"&&row.total_bytes>0?row.total_bytes:null;
 const rate=typeof row.speed_mib==="number"&&row.speed_mib>=0?row.speed_mib*1024**2:null;
 const eta=phase==="downloading"&&done!==null&&total!==null&&rate!==null&&rate>0?Math.ceil(Math.max(0,total-done)/rate):null;
 map.set(game.id,{storage:row.storage,limitMiB:row.limit_mib,limitUnavailable:row.limit_unavailable,gamingPause:row.gaming_pause,appId:game.id,installed:false,displayStatus:null,transfer:{phase,percent:typeof row.percent==="number"?Math.round(row.percent):null},metrics:{downloadedBytes:done,totalBytes:total,remainingSeconds:phase==="downloading"&&!row.limit_mib&&typeof row.remaining_seconds==="number"?row.remaining_seconds:eta,networkBytesPerSecond:rate},downloadNature:"initial",queuePosition:null});
 }return map;
}
