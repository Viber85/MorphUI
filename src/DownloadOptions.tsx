import {useState} from "react";
import {ConfirmModal,showModal,ToggleField,DropdownItem,Navigation,ButtonItem,TextField} from "@decky/ui";
import {callable,toaster} from "@decky/api";
import {getActiveUserId} from "./steam";
import {runningAppIds} from "./playtimeCore";
import {localDownloadRows} from "./steamDownloadProgressCore";
import {normalizePrefs,presets,speedValue,SleepGate,steamActivity,type Activity,type Prefs,type Rule} from "./downloadManagerCore";

const key=()=> "morph.downloads."+getActiveUserId();
export function downloadPrefs():Prefs{
 try{return normalizePrefs(JSON.parse(localStorage.getItem(key())||"null"))}
 catch{return normalizePrefs(null)}
}
const send=callable<[string,boolean,boolean,boolean,Pick<Prefs,"epic"|"gog">],boolean>("download_policy");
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
const gate=new SleepGate();
let countdown:{Close:()=>void}|undefined;
function dismiss(){const dialog=countdown;countdown=undefined;dialog?.Close()}
function stopCountdown(){gate.reset();dismiss()}
function savePrefs(value:Prefs){
 localStorage.setItem(key(),JSON.stringify(value));
 if(!value.sleep)stopCountdown();
 window.dispatchEvent(new Event("morph-download-settings"));refresh();
}
export function startDownloadPolicy(){
 const sc=(window as any).SteamClient;
 let enabled=false,warned=false,busy=false,closed=false,user="",version=0;
 const tick=async()=>{
  const id=getActiveUserId();
  if(!id){stopCountdown();return}
  if(closed||busy)return;
  if(user!==id){if(user){steamItems=null;overview=null;instances.clear()}user=id;stopCountdown()}
  const {prevent,epic,gog,sleep}=downloadPrefs();
  const next=!!(prevent||epic.pause||gog.pause||epic.limit||gog.limit||epic.background||gog.background);
  if(!enabled&&!next&&!sleep)return;
  busy=true;
  const warn=()=>{if(!warned)notice("Could not apply download settings.");warned=true};
  try{
   if(next||enabled){
    const active=overview?.update_appid>0&&!overview.paused&&overview.update_state!=="None";
    const ok=await send(id,gameState()===true,active,prevent,{epic,gog});
    enabled=next;if(!ok)warn();else warned=false;
   }
   if(!sleep||closed||!steamItems||!overview)return;
   const before=version;
   const jobs=await readJobs(id,false);
   if(closed||getActiveUserId()!==id||!downloadPrefs().sleep||before!==version)return;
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
  }catch{stopCountdown();warn()}finally{busy=false}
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
function Options({close,initial}:{close:()=>void;initial:"epic"|"gog"}){
 const [prefs,setPrefs]=useState(downloadPrefs);
 const [store,setStore]=useState<"epic"|"gog">(initial);
 const save=(value:Prefs)=>{savePrefs(value);setPrefs(value)};
 const rule=prefs[store];
 const update=(patch:Partial<Rule>)=>save({...prefs,[store]:{...rule,...patch}});
 const custom=()=>{const dialog=showModal(<Custom limit={rule.limit} save={limit=>update({limit})} close={()=>dialog.Close()}/>)};
 return <div style={{maxHeight:"58vh",overflowY:"auto",padding:"0 6px"}}>
  <ToggleField label="Prevent sleep during downloads" description="Keep the device awake during active transfers." checked={prefs.prevent} onChange={prevent=>save({...prefs,prevent})}/>
  <ToggleField label="Sleep when finished" description="All stores · 30-second warning. Never while a game is running." checked={prefs.sleep} onChange={sleep=>save({...prefs,sleep})}/>
  <DropdownItem label="Store" selectedOption={store} rgOptions={[{data:"epic",label:"Epic Games"},{data:"gog",label:"GOG"}]} onChange={v=>setStore(v.data)}/>
  <DropdownItem label="Download speed limit" description="Approximate, per download" selectedOption={rule.limit}
   rgOptions={[...new Set([...presets,rule.limit])].map(data=>({data,label:data?data+" MiB/s":"Unlimited"})).concat([{data:-1,label:"Custom…"}])}
   onChange={v=>v.data===-1?custom():update({limit:v.data})}/>
  <ToggleField label="Pause while gaming" description="Resume automatically when the game closes." checked={rule.pause} onChange={pause=>update({pause,background:false})}/>
  <ToggleField label="Low-impact background downloads" description="While playing, cap at 2 MiB/s or your lower limit. Lower CPU priority lasts until this download exits." checked={rule.background} onChange={background=>update({background,pause:false})}/>
  <ButtonItem layout="below" description="Use Steam’s own speed limit and Allow downloads during gameplay for Steam titles." onClick={()=>{close();Navigation.Navigate("/settings/downloads")}}>Steam download settings</ButtonItem>
 </div>;
}
export function openDownloadOptions(initial:"epic"|"gog"="epic"){
 const close=()=>modal.Close();
 const modal=showModal(<ConfirmModal strTitle="Download settings" strOKButtonText="Done" onOK={close} onCancel={close}><Options initial={initial} close={close}/></ConfirmModal>);
}
