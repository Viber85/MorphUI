import {useEffect,useState} from "react";
import {callable} from "@decky/api";
import type {LibraryGame} from "./steam";
import type {GameDownloadSnapshot} from "./useSteamDownloads";
type Row={id:string;status:string;percent?:number|null;speed_mib?:number|null;written_bytes?:number|null;total_bytes?:number|null};
const read=callable<[string],Row[]>("get_active_gog_downloads");
export function useGogDownloads(account:string,games:LibraryGame[]){
 const [rows,setRows]=useState<Row[]>([]);
 useEffect(()=>{let live=true,busy=false;const refresh=()=>{if(!account||busy)return;busy=true;void read(account).then(v=>{if(live)setRows(Array.isArray(v)?v:[]);}).catch(()=>{}).finally(()=>{busy=false;});};setRows([]);refresh();const t=setInterval(refresh,1000);return()=>{live=false;clearInterval(t);};},[account]);
 const map=new Map<number,GameDownloadSnapshot>();
 for(const row of rows){const game=games.find(g=>g.provider==="gog"&&g.providerId===row.id);if(!game)continue;
 const phase=row.status==="paused"?"paused":row.status==="starting"?"queued":"downloading";
 const done=typeof row.written_bytes==="number"&&row.written_bytes>=0?row.written_bytes:null;
 const total=typeof row.total_bytes==="number"&&row.total_bytes>0?row.total_bytes:null;
 const rate=typeof row.speed_mib==="number"&&row.speed_mib>0?row.speed_mib*1024**2:null;
 const eta=phase==="downloading"&&done!==null&&total!==null&&rate!==null?Math.ceil(Math.max(0,total-done)/rate):null;
 map.set(game.id,{appId:game.id,installed:false,displayStatus:null,transfer:{phase,percent:typeof row.percent==="number"?Math.round(row.percent):null},metrics:{downloadedBytes:done,totalBytes:total,remainingSeconds:eta,networkBytesPerSecond:rate},downloadNature:"initial",queuePosition:null});
 }return map;
}
