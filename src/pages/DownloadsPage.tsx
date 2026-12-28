import {useEffect,useState} from "react";
import {callable,toaster} from "@decky/api";
import {FiSettings,FiPause,FiPlay,FiCheck,FiChevronDown,FiChevronUp} from "react-icons/fi";
import {DownloadRow} from "../components/DownloadRow";
import {DownloadMonitor} from "../components/DownloadMonitor";
import {downloadPrefs,steamStatus} from "../DownloadOptions";
import {offerSetup} from "../DownloadSetup";
import {openDetails} from "../steam";
import {transferLabel} from "../steamDownloadProgressCore";
import {formatDownloadBytes} from "../steamDownloadMetrics";
import type {LayoutControl} from "../layouts/homeLayoutTypes";
import type {DownloadsPageModel} from "./useDownloadsPage";

export function DownloadsPage({model,control,openDownloadOptions}:{openDownloadOptions:()=>void;model:DownloadsPageModel;control:LayoutControl}){
 const {downloadRows,disks,account,active,featured,queue,filtered,store,setStore,done,expanded,setExpanded}=model;
 const [prefs,setPrefs]=useState(downloadPrefs),[busy,setBusy]=useState(false);
 useEffect(()=>{
  const changed=()=>setPrefs(downloadPrefs());
  window.addEventListener("morph-download-settings",changed);
  return ()=>window.removeEventListener("morph-download-settings",changed);
 },[]);
 const steam=steamStatus();
 const native=downloadRows.some(r=>!r.game.provider);
 const paused=downloadRows.filter(r=>r.snapshot.gamingPause||r.snapshot.transfer?.phase==="paused").length;
 const resume=!active.length&&(native&&steam.overview?.paused||downloadRows.some(r=>r.snapshot.transfer?.phase==="paused"&&!r.snapshot.gamingPause));
 const held=downloadRows.length>0&&downloadRows.every(r=>r.snapshot.gamingPause);
 const all=async()=>{
  if(busy)return;
  setBusy(true);
  try{
   const tasks=downloadRows.filter(r=>r.game.provider&&!r.snapshot.gamingPause&&(resume?r.snapshot.transfer?.phase==="paused":r.snapshot.transfer?.phase==="downloading")).map(async({game})=>{
    const action=callable<[string,string],{ok:boolean}>((resume?"resume_":"pause_")+game.provider+"_install");
    if(!(await action(account,game.providerId!)).ok)throw Error();
   });
   if(native)tasks.push(Promise.resolve().then(async()=>{
    const api=(window as any).SteamClient.Downloads;
    await api.EnableAllDownloads(!!resume);
    // A manually paused Steam app can remain paused after re-enabling the queue.
    if(resume&&!steam.overview?.paused){
     for(const row of downloadRows){
      if(!row.game.provider&&row.snapshot.transfer?.phase==="paused")await api.ResumeAppUpdate(row.game.id,"0");
     }
    }
   }));
   if(!tasks.length)openDownloadOptions();
   if((await Promise.allSettled(tasks)).some(v=>v.status==="rejected"))toaster.toast({title:"Downloads",body:"Some transfers could not be changed. Check individual controls."});
  }finally{setBusy(false)}
 };
 const row=({game,snapshot}:typeof downloadRows[number],i:number,pos?:number)=><DownloadRow settings={openDownloadOptions} key={game.id} game={game} snapshot={snapshot} disk={disks[game.id]} offset={10+i*2} position={pos} control={control}/>;
 const known=filtered.length&&filtered.every(r=>r.snapshot.metrics.totalBytes!==null);
 const total=filtered.reduce((n,r)=>n+(r.snapshot.metrics.totalBytes??0),0);

 return <>
 <section className="morph-integration-page morph-download-page" aria-label="Downloads">
  <header className="dm-header">
   <h1>Downloads</h1><span>{active.length} active · {downloadRows.length-active.length-paused} queued{paused?" · "+paused+" paused":""}</span>
   {control({zone:"integration",index:0},<><FiSettings/>Settings</>,openDownloadOptions,"Download settings","dm-button")}
   {!!downloadRows.length&&control({zone:"integration",index:1},held?"Gaming settings":resume?<><FiPlay/>Resume all</>:<><FiPause/>Pause all</>,()=>void all(),held?"Gaming settings":resume?"Resume all":"Pause all","dm-button dm-accent")}
  </header>
  <DownloadMonitor model={model}/>
  {!!featured.length&&<>
   <div className="dm-heading"><h2>{active.length?"Active":"Paused"} download{featured.length===1?"":"s"}</h2><span className="dm-current">{featured[0].snapshot.gamingPause?"Paused while gaming":transferLabel(featured[0].snapshot.transfer!)}</span></div>
   {featured.map((item,i)=>row(item,i))}
  </>}
  <div className="dm-heading"><h2>Queue</h2><span>{filtered.length} game{filtered.length===1?"":"s"}{known?" · "+formatDownloadBytes(total):""}</span>
   {["All stores","Steam","GOG","Epic"].map((name,i)=>control({zone:"integration",index:i+2},name,()=>setStore(name),name,"dm-filter"+(store===name?" dm-current-filter":"")))}
  </div>
  {filtered.map((item,i)=>row(item,i+featured.length,i+1))}
  {!filtered.length&&<p className="dm-empty">{queue.length?"No queued games for this store.":featured.length?"No other games queued.":"No downloads in the queue."}</p>}
  {control({zone:"integration",index:6},<><FiCheck/><strong>Completed</strong>{done.length} today{expanded?<FiChevronUp/>:<FiChevronDown/>}</>,()=>setExpanded(!expanded),"Completed downloads","dm-completed")}
  {expanded&&!done.length&&<p className="dm-empty">No completed downloads today.</p>}
  {expanded&&done.map((game,i)=>control({zone:"integration",index:10+model.rows.length*2+i},<><strong>{game.title}</strong>{game.provider?<span className="dm-setup">Set up Proton &amp; components ›</span>:"Steam game details"}</>,()=>game.provider&&game.providerId?offerSetup(game.provider,account,game.providerId,game.title):openDetails(game),game.title,"dm-result"))}
 </section>
 <div className="dm-footer">
  <span data-enabled={prefs.prevent}>Keep awake</span>
  {prefs.pause&&<span data-enabled>Pause while gaming</span>}
  {prefs.background&&<span data-enabled>Low impact</span>}
  <span data-enabled={prefs.sleep}>Sleep when finished · {prefs.sleep?"On":"Off"}</span>
 </div>
 </>;
}
