import {useEffect,useState} from "react";
import {ConfirmModal,Focusable,showModal} from "@decky/ui";
import {toaster} from "@decky/api";
import {inspectGogLaunch,type GogLaunchInfo} from "./gogLaunchRequests";
import {configureGogPlay,playGogShortcut} from "./gogSteamShortcut";
import {openGogInstallWizard} from "./GogDownloadPanel";
import type {LibraryGame} from "./steam";
function Setup({account,product,title,info,close,changed,provider}:{provider:"gog"|"epic";account:string;product:string;title:string;info:GogLaunchInfo;close:()=>void;changed:()=>void}){
 const [exe,setExe]=useState(info.shortcut?.relative||info.candidates.find(c=>c.recommended)?.relative||info.candidates[0]?.relative||"");
 const [busy,setBusy]=useState(false),[error,setError]=useState("");
 const confirm=()=>{if(busy||!exe)return;setBusy(true);setError("");void configureGogPlay(account,product,title,exe,provider).then(v=>{if(v.status!=="ready")throw Error(v.reason||"Proton setup incomplete.");changed();close();}).catch(e=>setError(String(e))).finally(()=>setBusy(false));};
 return <ConfirmModal strTitle={"Set up Play · "+title} strOKButtonText="Configure with Proton" bOKDisabled={busy||!exe} onOK={confirm} onCancel={()=>{if(!busy)close();}}><div>Select the game executable. Steam will create a shortcut and configure an installed Proton tool.</div><div style={{maxHeight:280,overflowY:"auto"}}>{info.candidates.map(c=><Focusable key={c.relative} onActivate={()=>setExe(c.relative)} style={{padding:12,background:exe===c.relative?"#394957":"transparent"}}>{c.relative}{exe===c.relative?" ✓":""}</Focusable>)}</div>{!info.candidates.length&&<div>No verified Windows executable found.</div>}{error&&<div role="alert">{error}</div>}</ConfirmModal>;
}
export async function activateExternalGame(game:LibraryGame,account:string){
 if(!game.provider||!game.providerId||!account)return;
 const provider=game.provider,product=game.providerId;
 try{const info=await inspectGogLaunch(account,product,provider);
 if(!info.ok)throw Error(info.reason||"Cannot inspect game files.");
 if(info.status==="not-installed"){openGogInstallWizard(account,product,game.title,provider);return;}
 if(info.status==="ready"&&info.shortcut?.ready){if(!playGogShortcut(info.shortcut.app_id))throw Error("Steam could not start the shortcut.");return;}
 const modal=showModal(<Setup provider={provider} account={account} product={product} title={game.title} info={info} close={()=>modal.Close()} changed={()=>{}}/>);
 }catch(e){toaster.toast({title:"MorphUI",body:String(e)});}
}
export function useGogLaunch(game:LibraryGame|undefined,account:string,downloading:boolean){
 const provider=game?.provider==="epic"?"epic":"gog";
 const product=game?.provider?game.providerId:undefined;
 const [result,setResult]=useState<{key:string;info:GogLaunchInfo}|null>(null),[revision,refresh]=useState(0);
 const key=provider+":"+account+":"+product;
 useEffect(()=>{if(!product||!account||downloading)return;let live=true,busy=false;const read=()=>{if(busy)return;busy=true;void inspectGogLaunch(account,product,provider).then(info=>{if(live)setResult({key,info});}).catch(()=>{}).finally(()=>{busy=false;});};read();const t=setInterval(read,5000);return()=>{live=false;clearInterval(t);};},[key,downloading,revision]);
 const info=result?.key===key?result.info:undefined;
 const activate=()=>{if(!game||!product)return;if(!info?.ok&&info){toaster.toast({title:"MorphUI",body:info.reason||"Cannot inspect game files."});return;}if(!info){toaster.toast({title:"MorphUI",body:"Checking installation…"});return;}if(info.status==="not-installed"){openGogInstallWizard(account,product,game.title,provider);return;}if(info.status==="ready"&&info.shortcut?.ready){if(!playGogShortcut(info.shortcut.app_id))toaster.toast({title:"MorphUI",body:"Steam could not start the shortcut."});return;}const modal=showModal(<Setup provider={provider} account={account} product={product} title={game.title} info={info} close={()=>modal.Close()} changed={()=>refresh(n=>n+1)}/>);};
 return {installDir:info?.install_dir,removed:()=>{setResult(null);refresh(n=>n+1);},shortcutId:info?.shortcut?.app_id,label:info?.status==="ready"?"Play":info?.status==="downloaded"||info?.status==="registered"?"Set up Play":"Install",activate};
}
