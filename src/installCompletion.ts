import {callable,toaster} from "@decky/api";
import {getActiveUserId} from "./steam";
import {inspectGogLaunch} from "./gogLaunchRequests";
import {offerSetup,setupVisible} from "./DownloadSetup";
import {configureGogPlay} from "./gogSteamShortcut";
import {automaticTarget} from "./downloadManagerCore";
import {gameState,downloadPrefs,pendingSetup} from "./DownloadOptions";

type Store="gog"|"epic";
type Status={status:string;reason?:string;finished_at?:number};
const jobs=new Map<string,()=>void>();
const delivered=new Map<string,number>();
export function stopInstallWatchers(){
 for(const stop of [...jobs.values()])stop();
 delivered.clear();
}

// The install wizard and the active transfer list can observe the same job.
export function watchInstall(account:string,product:string,title:string,provider:Store){
 const key=JSON.stringify([provider,account,product]);
 if(jobs.has(key))return;
 pendingSetup.add(key);
 const read=callable<[string,string],Status>("get_"+provider+"_install_status");
 let timer=0,stopped=false,failures=0,prepared=false,ready=false,notified=false;
 const stop=()=>{stopped=true;window.clearTimeout(timer);jobs.delete(key);pendingSetup.delete(key)};
 const active=()=>!stopped&&getActiveUserId()===account;
 const notify=(message:string)=>toaster.toast({title,body:message});
 const later=()=>{timer=window.setTimeout(tick,2500)};
 const tick=async()=>{
  timer=0;
  if(stopped)return;
  try{
   if(!getActiveUserId()){later();return}
   if(!active())return;
   const state=await read(account,product);
   if(!active())return;
   if(["starting","downloading","paused"].includes(state.status)){
    failures=0;later();return;
   }
   if(state.status!=="downloaded"){
    if(state.status==="error")notify(state.reason||"Installation failed.");
    return;
   }
   if(state.finished_at&&delivered.get(key)===state.finished_at)return;
   const prefs=downloadPrefs();
   if(!prepared){
    // A failed component write must not swallow the manual setup action.
    try{
     const info=await inspectGogLaunch(account,product,provider);
     if(!active())return;
     if(!info.ok||!info.install_dir)throw Error(info.reason||"Could not verify installation.");
     ready=!!info.shortcut?.ready;
     const configure=callable<[string,string,string,string],{ok:boolean}>("game_compatibility");
     const result=await configure(provider,account,product,prefs.autoComponents?"bundled-on":"bundled-off");
     if(!active())return;
     if(!result.ok)throw Error("Could not save Windows component preferences.");
     if(!ready&&prefs.autoProton){
      const target=automaticTarget(info);
      if(target)ready=(await configureGogPlay(account,product,title,target,provider)).status==="ready";
     }
    }catch{
     if(!active())return;
     if(++failures<3){later();return}
     notify("Automatic setup incomplete. Review Proton and Windows components.");
    }
    prepared=true;
   }
   if(!active())return;
   if(!notified&&prefs.notify){
    notify((ready?"Proton configured. ":"Installation complete. ")+"Setup is available in Downloads → Completed.");
    notified=true;
   }
   // Unknown Steam telemetry must not suppress setup. Actual gameplay defers
   // the prompt. Sleep remains opt-in and does not wait on an unattended modal.
   if(gameState()===true||setupVisible()){later();return}
   await offerSetup(provider,account,product,title,ready,prefs.sleep);
   if(state.finished_at&&active())delivered.set(key,state.finished_at);
  }catch(error){
   if(active()&&++failures<3){later();return}
   if(active())notify("Check installation in Downloads → Completed. "+String(error));
  }finally{
   if(!timer&&!stopped)stop();
  }
 };
 jobs.set(key,stop);
 timer=window.setTimeout(tick,1500);
}
