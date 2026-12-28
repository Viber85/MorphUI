import {FiArrowUp,FiDownload,FiMoreHorizontal,FiSettings,FiPause,FiPlay} from "react-icons/fi";
import {ButtonItem,ConfirmModal,showModal} from "@decky/ui";
import {toaster} from "@decky/api";
import {Asset} from "./GameArtwork";
import {useInstall} from "../DownloadCard";

import {formatDownloadSpeed,formatDownloadTime,formatDownloadBytes} from "../steamDownloadMetrics";
import {transferLabel} from "../steamDownloadProgressCore";
import type {GameDownloadSnapshot} from "../useSteamDownloads";
import {wideCapsuleCandidates,posterCandidates,heroCandidates,type LibraryGame} from "../steam";
import type {LayoutControl} from "../layouts/homeLayoutTypes";
export function DownloadRow({game,snapshot,control,offset,disk,position,settings}:{settings:()=>void;disk?:string;game:LibraryGame;snapshot:GameDownloadSnapshot;control:LayoutControl;offset:number;position?:number}){
 const install=useInstall(game,snapshot);
 const t=snapshot.transfer;if(!t)return null;
 const active=position===undefined,m=snapshot.metrics;
 const {gamingPause}=snapshot;
 const storage=snapshot.storage||disk;
 const queue=!game.provider&&t.phase==="queued";
 const promote=async()=>{
  try{
   const client=(window as any).SteamClient.Downloads;
   if(!client.SetQueueIndex)return install.toggle();
   await client.SetQueueIndex(game.id,0);
  }catch{toaster.toast({title:game.title,body:"Steam could not move this download."})}
 };

 const primary=gamingPause?settings:queue?()=>void promote():install.toggle;
 const options=()=>{
  const modal=showModal(<ConfirmModal strTitle={game.title} strOKButtonText="Done" onOK={()=>modal.Close()} onCancel={()=>modal.Close()}>
   <ButtonItem layout="below" onClick={()=>{modal.Close();settings()}}>Download settings</ButtonItem>
   <ButtonItem layout="below" onClick={()=>{modal.Close();install.cancel()}}>Cancel download…</ButtonItem>
  </ConfirmModal>);
 };
 const percent=t.percent===null?"—":t.percent+"%";
 const provider=game.provider?.toUpperCase()||"Steam";
 const eta=formatDownloadTime(m.remainingSeconds);
 const label=gamingPause?"Paused while gaming":transferLabel(t);
 const title=gamingPause?"Gaming settings":queue?"Download first":install.resumable?"Resume":"Pause";
 return <div className={"dm-job "+(active?"dm-active":"dm-queued")} data-dm-row>
  {!active&&<span>{position}</span>}
  <div className="dm-art"><Asset game={game} kind="hero" urls={[...wideCapsuleCandidates(game),...heroCandidates(game),...posterCandidates(game)]} alt="" fallback={<FiDownload/>}/></div>
  <div className="dm-info">
   <div className="dm-line"><strong>{game.title}</strong>{active&&<b>{percent}</b>}</div>
   <div className="dm-meta">{active?<><small>{provider}</small>{storage&&<small>{storage}</small>}{snapshot.downloadNature==="initial"?"New installation":t.phase==="updating"?"Update":label}{snapshot.limitUnavailable?<small>Limit unavailable</small>:snapshot.limitMiB?<small style={{textTransform:"none"}}>Limit · {snapshot.limitMiB} MiB/s</small>:!game.provider?<small>Steam settings</small>:null}</>:<>{provider} · {label}{t.percent!==null&&" · "+percent}</>}</div>
   {active&&<>
    <div className="dm-track"><div style={{width:(t.percent??0)+"%"}}/></div>
    <div className="dm-line"><span>{m.totalBytes!==null?<><strong>{formatDownloadBytes(m.downloadedBytes)}</strong> / {formatDownloadBytes(m.totalBytes)}</>:formatDownloadSpeed(m.networkBytesPerSecond)}</span><span>{eta==="Estimating"||gamingPause?label:eta+" left"}</span></div>
   </>}
  </div>
  {!active&&<><span>{formatDownloadBytes(m.totalBytes)}</span><span className="dm-drive">{storage||"—"}</span></>}
  {control({zone:"integration",index:offset},gamingPause?<FiSettings/>:queue?<FiArrowUp/>:install.resumable?<FiPlay/>:<FiPause/>,primary,title+" · "+game.title,"dm-button dm-square")}
  {control({zone:"integration",index:offset+1},<FiMoreHorizontal/>,options,"Options · "+game.title,"dm-button dm-square dm-more")}
 </div>;
}
