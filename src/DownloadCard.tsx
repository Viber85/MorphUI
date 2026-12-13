import {useEffect,useRef,useState,type ReactNode} from "react";
import {toaster,callable} from "@decky/api";
import {ConfirmModal,showModal} from "@decky/ui";
import {MdPause,MdPlayArrow,MdClose} from "react-icons/md";
import {nativeDownloadAction} from "./steamDownloadActionsCore";
import {formatDownloadBytes,formatDownloadSpeed,formatDownloadTime} from "./steamDownloadMetrics";
import {resolveInstallMode,transferLabel} from "./steamDownloadProgressCore";
import {openSteamInstallWizard} from "./steamInstallWizard";
import {play,getActiveUserId,type LibraryGame} from "./steam";
const gogPause=callable<[string,string],{ok:boolean;reason?:string}>("pause_gog_install"),gogResume=callable<[string,string],{ok:boolean;reason?:string}>("resume_gog_install"),gogCancel=callable<[string,string],{ok:boolean;reason?:string}>("cancel_gog_install");
import type {GameDownloadSnapshot} from "./useSteamDownloads";

const notice=(body:string)=>toaster.toast({title:"MorphUI",body});
export function useInstall(game:LibraryGame|undefined,snapshot:GameDownloadSnapshot|undefined){
 const [pending,setPending]=useState<number|null>(null);
 const lock=useRef<number|null>(null);
 const current=useRef(snapshot);
 current.current=snapshot;
 useEffect(()=>()=>{current.current=undefined;},[]);
 const busy=useRef(false);
 const transfer=snapshot?.transfer;
 useEffect(()=>{
  if(!pending)return;
  const clear=()=>{lock.current=null;setPending(null);};
  if(game?.id!==pending||transfer){clear();return;}
  // Closing Steam's wizard without confirming must not leave a stuck button.
  const timer=window.setTimeout(clear,4500);
  return ()=>window.clearTimeout(timer);
 },[pending,game?.id,!!transfer]);
 const mode=resolveInstallMode(snapshot?.installed??game?.installed??false,
   snapshot?.displayStatus??null,transfer??null,!!game&&pending===game.id);
 const label=transfer?transferLabel(transfer):mode==="preparing"?"Preparing…":mode==="play"?"Play":"Install";
 const resumable=transfer?.phase==="paused"||transfer?.phase==="queued";
 const launch=()=>{
  if(!game||transfer||lock.current===game.id)return;
  if(game.provider){notice("Installation for this store is not available yet.");return;}
  if(mode==="play"){play({...game,installed:true});return;}
  const result=openSteamInstallWizard(game.id,game.nonSteam);
  if(!result.opened){notice("Steam could not open the installation dialog.");return;}
  lock.current=game.id;
  setPending(game.id);
 };
 const dispatch=async(cancel:boolean,confirmedUninstall=false)=>{
  if(!game||!snapshot||!snapshot.transfer||busy.current)return;
  const live=current.current;
  if(!live?.transfer||live.appId!==game.id||(confirmedUninstall&&(live.downloadNature==="update"||(snapshot.installed!==true&&live.installed===true)))){
    notice("Download changed. Check its current state.");return;
  }
  const action=cancel?"cancel":resumable?"resume":"pause";
  const client=(window as any).SteamClient;
  busy.current=true;
  try{
   if(game.provider&&game.providerId){const fn=game.provider==="epic"?callable<[string,string],{ok:boolean;reason?:string}>((cancel?"cancel":resumable?"resume":"pause")+"_epic_install"):cancel?gogCancel:resumable?gogResume:gogPause;const result=await fn(getActiveUserId()||"",game.providerId);if(!result.ok)notice(result.reason||"GOG download action failed.");return;}
   const result=await nativeDownloadAction(action,game.id,game.nonSteam,cancel?(confirmedUninstall?"initial":"update"):live.downloadNature,
      client?.Downloads,client?.Installs);
   if(!result.ok)notice("Steam could not "+action+" this download. Check Steam Downloads.");
  }finally{busy.current=false;}
 };
 const cancel=()=>{
  if(!game||!snapshot?.transfer||busy.current)return;
  // Unknown Steam transfer classification must not silently uninstall content.
  // Offer the exact native uninstall action, with explicit confirmation of
  // its effects, rather than routing through the entire context menu.
  const uninstall=!game.provider&&snapshot.downloadNature!=="update";
  const uncertain=uninstall&&(snapshot.downloadNature!=="initial"||snapshot.installed!==false);
  const modal=showModal(<ConfirmModal strTitle={uncertain?"Uninstall game?":"Cancel download?"}
    strOKButtonText={uncertain?"Uninstall":"Cancel download"} strCancelButtonText="Keep downloading"
    onCancel={()=>modal.Close()} onOK={()=>{void dispatch(true,uninstall);modal.Close();}}>
    {game.provider?"Cancel download? Partial files will be kept.":uncertain?
      "Steam has not confirmed whether "+game.title+" is a new installation. Uninstall will cancel the download and remove installed game files. Continue only if you want to uninstall this game.":
      uninstall?"Cancel the installation of "+game.title+"? Steam will remove the partial installation.":
      "Remove "+game.title+" from the Steam download queue? Installed files will be kept."}
  </ConfirmModal>);
 };
 return {launch,mode,label,resumable,cancel,toggle:()=>void dispatch(false)};
}

type Props={snapshot:GameDownloadSnapshot;selected:boolean;controls?:ReactNode};
export function DownloadCard({snapshot,selected,controls}:Props){
 const {transfer,metrics,queuePosition}=snapshot;
 if(!transfer)return null;
 const {phase,percent}=transfer;
 const paused=phase==="paused",queued=phase==="queued";
 const rate=formatDownloadSpeed(metrics.networkBytesPerSecond);
 const eta=formatDownloadTime(metrics.remainingSeconds);
 const bytes=formatDownloadBytes;
 const phaseText=queued&&queuePosition!==null?"Queued #"+queuePosition:transferLabel(transfer);
 return <div className="morph-transfer">
  <div className="morph-fill" style={{width:(percent??0)+"%"}}/>
  <div className="morph-stats">
   <strong>{percent===null?phaseText:percent+"%"}</strong>
   {selected&&<>
    {phase==="downloading"||phase==="updating"?<>
     {rate!=="—"&&<span>{rate}</span>}
     <span>{eta==="Estimating"?"Estimating…":eta+" left"}</span>
    </>:percent!==null&&<span>{phaseText}</span>}
    {!paused&&!queued&&phase==="installing"&&metrics.remainingSeconds!==null&&<span>{eta} left</span>}
    {metrics.totalBytes!==null&&<span>{bytes(metrics.downloadedBytes)} / {bytes(metrics.totalBytes)}</span>}
   </>}
  </div>
  {selected&&<div className="morph-transfer-controls">{controls}</div>}
 </div>;
}
export function DownloadButtons({resume,button,toggle,cancel}:{
 resume:boolean;button:(index:number,icon:ReactNode,action:()=>void,label:string)=>ReactNode;
 toggle:()=>void;cancel:()=>void;
}){
 return <>{button(0,resume?<MdPlayArrow/>:<MdPause/>,toggle,resume?"Resume download":"Pause download")}
 {button(1,<MdClose/>,cancel,"Cancel download")}</>;
}
