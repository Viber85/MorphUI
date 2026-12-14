import {callable,toaster} from "@decky/api";
import {getActiveUserId} from "./steam";
import {inspectGogLaunch} from "./gogLaunchRequests";
import {configureGogPlay} from "./gogSteamShortcut";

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
 const read=callable<[string,string],Status>("get_"+provider+"_install_status");
 let timer=0,stopped=false,failures=0;
 const stop=()=>{stopped=true;window.clearTimeout(timer);jobs.delete(key);};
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
   if(info.shortcut?.ready)return;
   const choices=info.candidates.filter(c=>c.recommended);
   const target=info.shortcut?.relative||info.automatic||
    (choices.length===1?choices[0].relative:undefined);
   if(!target||!info.candidates.some(c=>c.relative===target)){
    notify("Choose the executable in Set up Play.");return;
   }
   try{
    const result=await configureGogPlay(account,product,title,target,provider);
    if(active())notify(result.status==="ready"?"Ready to play.":"Finish setup in Set up Play.");
   }catch(error){
    if(active())notify("Open Set up Play. "+String(error));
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
