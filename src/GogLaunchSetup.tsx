import {Setup} from "./ProtonSetup";
import {linkShortcut} from "./playtime";
import {useEffect,useState} from "react";
import {showModal} from "@decky/ui";
import {toaster} from "@decky/api";
import {inspectGogLaunch,type GogLaunchInfo} from "./gogLaunchRequests";
import {playGogShortcut} from "./gogSteamShortcut";
import {openGogInstallWizard} from "./GogDownloadPanel";
import type {LibraryGame} from "./steam";
function startConfigured(info:GogLaunchInfo,provider:"epic"|"gog"){
 const id=info.shortcut?.app_id;
 if(!id)return false;
 if(provider==="gog"&&info.launch_options){
  const w=window as any;
  try{
   const details=w.appDetailsStore?.GetAppDetails?.(id)??w.appDetailsStore?.GetAppDetails?.(id|0);
   if(details?.strShortcutLaunchOptions==="")w.SteamClient?.Apps?.SetShortcutLaunchOptions?.(id,info.launch_options);
  }catch{ /* Keep custom options and allow the existing shortcut to start. */ }
 }
 return playGogShortcut(id);
}
export async function activateExternalGame(game:LibraryGame,account:string){
 if(!game.provider||!game.providerId||!account)return;
 const provider=game.provider,product=game.providerId;
 try{const info=await inspectGogLaunch(account,product,provider);
 if(!info.ok)throw Error(info.reason||"Cannot inspect game files.");
 if(info.status==="not-installed"){openGogInstallWizard(account,product,game.title,provider);return;}
 if(info.status==="ready"&&info.shortcut?.ready){linkShortcut(account,provider,product,info.shortcut.app_id);if(!startConfigured(info,provider))throw Error("Steam could not start the shortcut.");return;}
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
 useEffect(()=>{if(product&&info?.shortcut?.app_id)linkShortcut(account,provider,product,info.shortcut.app_id)},[key,info?.shortcut?.app_id]);
 const activate=(edit=false)=>{if(!game||!product)return;if(!info?.ok&&info){toaster.toast({title:"MorphUI",body:info.reason||"Cannot inspect game files."});return;}if(!info){toaster.toast({title:"MorphUI",body:"Checking installation…"});return;}if(info.status==="not-installed"){openGogInstallWizard(account,product,game.title,provider);return;}if(!edit&&info.status==="ready"&&info.shortcut?.ready){linkShortcut(account,provider,product,info.shortcut.app_id);if(!startConfigured(info,provider))toaster.toast({title:"MorphUI",body:"Steam could not start the shortcut."});return;}const modal=showModal(<Setup provider={provider} account={account} product={product} title={game.title} info={info} close={()=>modal.Close()} changed={()=>refresh(n=>n+1)}/>);};
 return {edit:()=>activate(true),installDir:info?.install_dir,removed:()=>{setResult(null);refresh(n=>n+1);},shortcutId:info?.shortcut?.app_id,label:info?.status==="ready"?"Play":info?.status==="downloaded"||info?.status==="registered"?"Set up Play":"Install",activate:()=>activate()};
}
