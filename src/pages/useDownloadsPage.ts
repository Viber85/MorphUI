import {watchInstall} from "../installCompletion";
import {readJobs,steamStatus} from "../DownloadOptions";
import type {Activity} from "../downloadManagerCore";
import {useEffect,useState} from "react";
import {callable} from "@decky/api";
import {useSteamDownloads} from "../useSteamDownloads";
import {useGogDownloads} from "../useGogDownloads";
import {getActiveUserId,type LibraryGame} from "../steam";
import {deriveDownloadsPage} from "./downloadsPageModel";

const readDisks=callable<[number[]],Record<string,string>>("download_disks");
type Props={selected:LibraryGame|undefined;externalGames:LibraryGame[];games:LibraryGame[];downloadsOpen:boolean};

// One shared transfer model for the Home tray, Library cards and Downloads page.
export function useDownloadsPage({selected,externalGames,games,downloadsOpen}:Props){
 const steamDownloads=useSteamDownloads(selected?.provider?0:selected?.id??0);
 const gogDownloads=useGogDownloads(getActiveUserId()||"",externalGames);
 const model=deriveDownloadsPage(steamDownloads,gogDownloads,games,selected);
 const {downloadRows}=model;
 const [disks,setDisks]=useState<Record<string,string>>({});
 const diskIds=downloadsOpen?downloadRows.filter(r=>!r.game.provider).map(r=>r.game.id).join(","):"";
 useEffect(()=>{
   if(!diskIds)return;
   let live=true;
   const refresh=()=>void readDisks(diskIds.split(",").map(Number)).then(v=>{if(live)setDisks(v)}).catch(()=>{});
   refresh();const timer=setInterval(refresh,15000);
   return()=>{live=false;clearInterval(timer)};
 },[diskIds]);
 const account=getActiveUserId();
 const [store,setStore]=useState("All stores"),[expanded,setExpanded]=useState(false);
 const [completed,setCompleted]=useState<Activity[]>([]);
 // Reattach to transfers already in progress when Home mounts again.
 const observed=downloadRows.flatMap(({game})=>game.provider&&game.providerId?
  [{store:game.provider,product:game.providerId,title:game.title}]:[]);
 useEffect(()=>{
  if(account)for(const job of observed)watchInstall(account,job.product,job.title,job.store);
 },[account,JSON.stringify(observed)]);
 const recent=completed.filter(a=>a.store!=="steam").map(a=>[a.store,a.id,a.time]);
 useEffect(()=>{if(recent.length)setExpanded(true)},[JSON.stringify(recent)]);
 useEffect(()=>{
  if(!downloadsOpen||!account)return;
  let live=true,busy=false;
  setCompleted([]);setExpanded(false);
  const update=async()=>{
   if(busy)return;
   busy=true;
   try{
    const rows=[...await readJobs(account,false),...(steamStatus().items??[])];
    const today=new Date().setHours(0,0,0,0);
    const list=rows.filter(r=>r.status==="downloaded"&&r.time*1000>=today).sort((a,b)=>b.time-a.time);
    if(live)setCompleted(old=>JSON.stringify(list)===JSON.stringify(old)?old:list);
   }catch{}finally{busy=false}
  };
  void update();const timer=setInterval(update,4000);
  return ()=>{live=false;clearInterval(timer)};
 },[account,downloadsOpen]);
 const done=completed.flatMap(item=>{
  const game=games.find(g=>item.store==="steam"?!g.provider&&g.id===Number(item.id):item.store===g.provider&&g.providerId===item.id);
  return game?[game]:[];
 });
 const active=downloadRows.filter(({snapshot:s})=>!s.gamingPause&&s.transfer?.phase!=="paused"&&s.transfer?.phase!=="queued");
 const featured=active.length?active:downloadRows.filter(r=>r.snapshot.transfer?.phase==="paused"||r.snapshot.gamingPause).slice(0,1);
 const queue=downloadRows.filter(row=>!featured.includes(row)).sort((a,b)=>(a.snapshot.queuePosition??Infinity)-(b.snapshot.queuePosition??Infinity));
 const filtered=queue.filter(({game})=>store==="All stores"||(game.provider||"steam")===store.toLowerCase());
 const rows=[...featured,...filtered];
 const rowKeys=rows.map((_,i)=>[10+i*2,11+i*2]);
 const navigation=[downloadRows.length?[0,1]:[0],...rowKeys.slice(0,featured.length),[2,3,4,5],...rowKeys.slice(featured.length),[6],
  ...(expanded?done.map((_,i)=>[10+rows.length*2+i]):[])];
 return {...model,disks,account,store,setStore,expanded,setExpanded,active,featured,queue,filtered,rows,done,navigation};
}
export type DownloadsPageModel=ReturnType<typeof useDownloadsPage>;
