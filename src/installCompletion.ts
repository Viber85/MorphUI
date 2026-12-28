import {callable,toaster} from "@decky/api";
import {getActiveUserId} from "./steam";
import {inspectGogLaunch} from "./gogLaunchRequests";
import {offerSetup} from "./DownloadSetup";
import {configureGogPlay} from "./gogSteamShortcut";
import {automaticTarget} from "./downloadManagerCore";
import {gameState,downloadPrefs,pendingSetup} from "./DownloadOptions";

type Store="gog"|"epic";
type Status={status:string;reason?:string};
const jobs=new Map<string,()=>void>();
export function stopInstallWatchers(){
 for(const stop of [...jobs.values()])stop();
}

// Only downloads explicitly requested by this MorphUI session can trigger setup.
export function watchInstall(account:string,product:string,title:string,provider:Store){
 const key=JSON.stringify([provider,account,product]);
 jobs.get(key)?.();
 pendingSetup.add(key);
 const read=callable<[string,string],Status>("get_"+provider+"_install_status");
 let timer=0,stopped=false,failures=0;
 const stop=()=>{stopped=true;window.clearTimeout(timer);jobs.delete(key);pendingSetup.delete(key);};
 const active=()=>!stopped&&getActiveUserId()===account;
 const notify=(message:string)=>toaster.toast({title,body:message});
 const tick=async()=>{
  timer=0;
  if(!active()){stop();return;}
  try{
   const state=await read(account,product);
   if(!active())return;
   if(["starting","downloading","paused"].includes(state.status)){
    failures=0;timer=window.setTimeout(tick,4000);return;
   }
   if(state.status!=="downloaded"){
    if(state.status==="error")notify(state.reason||"Installation failed.");
    return;
   }
   const info=await inspectGogLaunch(account,product,provider);
   if(!active())return;
   if(!info.ok||!info.install_dir)throw Error(info.reason||"Installation could not be verified.");
   const prefs=downloadPrefs();
   const configure=callable<[string,string,string,string],{ok:boolean}>("game_compatibility");
   const result=await configure(provider,account,product,prefs.autoComponents?"bundled-on":"bundled-off");
   if(!active())return;
   if(!result.ok)throw Error("Could not save Windows component preferences.");
   let ready=!!info.shortcut?.ready;
   if(!ready&&prefs.autoProton){
    const target=automaticTarget(info);
    if(target){
     try{ready=(await configureGogPlay(account,product,title,target,provider)).status==="ready"}
     catch{ready=false}
    }
   }
   if(!active())return;
   if(!ready&&gameState()===false&&!prefs.sleep){
    offerSetup(provider,account,product,title);
   }else if(!ready){
    if(prefs.notify||prefs.autoProton)notify("Choose Proton and an executable in Downloads → Completed.");
   }else if(prefs.notify){
    notify(prefs.autoComponents?"Proton configured. Supported components will be checked on first launch.":"Installation complete. Proton configured.");
   }
  }catch(error){
   if(active()&&++failures<3){timer=window.setTimeout(tick,4000);return;}
   if(active())notify("Check installation in Game Details. "+String(error));
  }finally{
   if(!timer&&!stopped)stop();
  }
 };
 jobs.set(key,stop);
 timer=window.setTimeout(tick,1500);
}
