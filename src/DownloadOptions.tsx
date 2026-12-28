import {useState} from "react";
import {ConfirmModal,showModal,TextField} from "@decky/ui";
import {callable,toaster} from "@decky/api";
import {getActiveUserId} from "./steam";
import {runningAppIds} from "./playtimeCore";
import {localDownloadRows} from "./steamDownloadProgressCore";
import {normalizePrefs,pending,speedValue,SleepGate,steamActivity,type Activity,type Prefs} from "./downloadManagerCore";

const key=()=> "morph.downloads."+getActiveUserId();
export function downloadPrefs():Prefs{
 try{return normalizePrefs(JSON.parse(localStorage.getItem(key())||"null"))}
 catch{return normalizePrefs(null)}
}
const send=callable<[string,boolean,boolean,boolean,Record<"epic"|"gog",Pick<Prefs,"limit"|"pause"|"background"|"gamingLimit">>],boolean>("download_policy");
export const readJobs=callable<[string,boolean],Activity[]>("download_activity");
let refresh=()=>{};
let steamItems:Activity[]|null=null;
let overview:any=null;
export const steamStatus=()=>({items:steamItems,overview});
export function gameState(){
 const apps=runningAppIds((window as any).SteamUIStore?.RunningApps);
 return instances.size?true:apps?apps.size>0:null;
}
const instances=new Set<number>();
const notice=(body:string)=>toaster.toast({title:"MorphUI · Downloads",body});
export const pendingSetup=new Set<string>();
const gate=new SleepGate();
let countdown:{Close:()=>void}|undefined;
function dismiss(){const dialog=countdown;countdown=undefined;dialog?.Close()}
function stopCountdown(){gate.reset();dismiss()}
export function savePrefs(value:Prefs){
 localStorage.setItem(key(),JSON.stringify(value));
 if(!value.sleep)stopCountdown();
 window.dispatchEvent(new Event("morph-download-settings"));refresh();
}
export function startDownloadPolicy(){
 const sc=(window as any).SteamClient;
 let enabled=false,warned=false,busy=false,again=false,closed=false,user="",version=0;
 const tick=async()=>{
  const id=getActiveUserId();
  if(!id){stopCountdown();return}
  if(closed)return;
  if(busy){again=true;return}
  if(user!==id){if(user){steamItems=null;overview=null;instances.clear()}user=id;stopCountdown()}
  const {prevent,pause,background,limit,gamingLimit,sleep}=downloadPrefs();
  const rule={pause,background,limit,gamingLimit};
  const next=!!(prevent||pause||background||limit);
  if(!enabled&&!next&&!sleep)return;
  busy=true;
  const warn=()=>{if(!warned)notice("Could not apply download settings.");warned=true};
  try{
   if(next||enabled){
    const active=overview?.update_appid>0&&!overview.paused&&overview.update_state!=="None";
    const ok=await send(id,gameState()===true,active,prevent,{epic:rule,gog:rule});
    enabled=next;if(!ok)warn();else warned=false;
   }
   if(!sleep||closed||!steamItems||!overview)return;
   const before=version;
   const jobs=await readJobs(id,false);
   if(closed||getActiveUserId()!==id||!downloadPrefs().sleep||before!==version)return;
   if(pendingSetup.size&&![...steamItems,...jobs].some(pending)){if(countdown)stopCountdown();return}
   const safe=gameState()===false&&!(overview.update_appid>0&&overview.update_state!=="None")
    &&!steamItems.some(item=>item.status==="error");
   const action=gate.check([...steamItems,...jobs],performance.now(),safe);
   if(action==="warn"){
    countdown=showModal(<ConfirmModal strTitle="Downloads complete" strOKButtonText="Stay awake"
      strCancelButtonText="Cancel sleep" onOK={stopCountdown} onCancel={stopCountdown}>
      Sleep in 30 seconds. Press A or B to stay awake.
    </ConfirmModal>);
   }else if(action==="sleep"){
    dismiss();
    if(typeof sc?.System?.SuspendPC!=="function")notice("Steam sleep control unavailable.");
    else await sc.System.SuspendPC();
   }else if(!gate.counting)dismiss();
  }catch{stopCountdown();warn()}finally{busy=false;if(again&&!closed){again=false;void tick()}}
 };
 refresh=()=>{version++;void tick()};
 const sessions=sc?.GameSessions?.RegisterForAppLifetimeNotifications?.((v:any)=>{
  if(v.bRunning){instances.add(v.nInstanceID);if(countdown)stopCountdown()}else instances.delete(v.nInstanceID);
  refresh();
 });
 const list=sc?.Downloads?.RegisterForDownloadItems?.((a:any,b:any)=>{
  const raw=Array.isArray(b)?b:a;
  if(Array.isArray(raw))steamItems=steamActivity(localDownloadRows(raw));
 });
 const status=sc?.Downloads?.RegisterForDownloadOverview?.((v:any)=>{
  if(!v||String(v.remote_client_id??0)!=="0")return;
  const changed=overview?.update_appid!==v.update_appid||overview?.paused!==v.paused;
  overview=v;if(changed)refresh();
 });
 void tick();const timer=setInterval(tick,4000);
 return ()=>{closed=true;clearInterval(timer);refresh=()=>{};sessions?.unregister?.();status?.unregister?.();list?.unregister?.();stopCountdown();instances.clear();steamItems=overview=null};
}

function Custom({limit,save,close}:{limit:number;save:(limit:number)=>void;close:()=>void}){
 const [value,setValue]=useState(limit?String(limit):"");
 const n=speedValue(value);
 return <ConfirmModal strTitle="Custom speed" strOKButtonText="Apply" bOKDisabled={n===null} onCancel={close} onOK={()=>{if(n!==null){save(n);close()}}}>
  <TextField label="MiB/s per download" focusOnMount value={value} onChange={e=>setValue(e.target.value)} description="0.1 – 1000 MiB/s · up to two decimals"/>
 </ConfirmModal>;
}
export function customLimit(limit:number,save:(n:number)=>void){
 const dialog=showModal(<Custom limit={limit} save={save} close={()=>dialog.Close()}/>);
}
