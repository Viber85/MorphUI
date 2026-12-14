import {useState} from "react";
import {ConfirmModal,showModal,ToggleField,DropdownItem,Navigation,ButtonItem} from "@decky/ui";
import {callable,toaster} from "@decky/api";
import {getActiveUserId} from "./steam";

type Store="steam"|"epic"|"gog";
type Rule={pause:boolean;limit:number};
type Prefs={prevent:boolean;epic:Rule;gog:Rule};
const key=()=> "morph.downloads."+getActiveUserId();
function read():Prefs{
 try{
  const v=JSON.parse(localStorage.getItem(key())||"null");
  if(v?.epic&&v?.gog)return v;
 }catch{}
 return {prevent:false,epic:{pause:false,limit:0},gog:{pause:false,limit:0}};
}
const send=callable<[string,boolean,boolean,boolean,Pick<Prefs,"epic"|"gog">],boolean>("download_policy");
let refresh=()=>{};
export function startDownloadPolicy(){
 const sc=(window as any).SteamClient;
 const running=new Set<number>();
 let steam=false,enabled=false,warned=false,busy=false;
 const tick=()=>{
  const id=getActiveUserId();
  if(!id||busy)return;
  const {prevent,epic,gog}=read();
  const next=!!(prevent||epic.pause||gog.pause||epic.limit||gog.limit);
  if(!enabled&&!next)return;
  busy=true;
  const warn=()=>{if(!warned)toaster.toast({title:"MorphUI",body:"Could not apply download settings."});warned=true};
  void send(id,running.size>0,steam,prevent,{epic,gog}).then(ok=>{
   enabled=next;if(!ok)warn();else warned=false;
  }).catch(warn).finally(()=>{busy=false});
 };
 refresh=tick;
 const sessions=sc?.GameSessions?.RegisterForAppLifetimeNotifications?.((v:any)=>{
  if(v.bRunning)running.add(v.nInstanceID);else running.delete(v.nInstanceID);
  tick();
 });
 const overview=sc?.Downloads?.RegisterForDownloadOverview?.((v:any)=>{
  const next=v.update_appid>0&&!v.paused;
  if(steam!==next){steam=next;tick()}
 });
 tick();const timer=setInterval(tick,4000);
 return ()=>{clearInterval(timer);refresh=()=>{};sessions?.unregister?.();overview?.unregister?.()};
}

function Options({store,close}:{store:Store;close:()=>void}){
 const [prefs,setPrefs]=useState(read);
 const save=(value:Prefs)=>{localStorage.setItem(key(),JSON.stringify(value));setPrefs(value);refresh()};
 const native=()=>{close();Navigation.Navigate("/settings/downloads")};
 return <>
 <ToggleField label="Prevent sleep during downloads" description="All stores" checked={prefs.prevent} onChange={prevent=>save({...prefs,prevent})}/>
 {store==="steam"?<ButtonItem layout="below" description="Pause while gaming and download speed limit are managed by Steam." onClick={native}>Steam download settings</ButtonItem>:<>
 <ToggleField label="Pause while gaming" checked={prefs[store].pause} onChange={pause=>save({...prefs,[store]:{...prefs[store],pause}})}/>
 <DropdownItem label="Download speed limit" description="Approximate limit per download" selectedOption={prefs[store].limit}
 rgOptions={[0,1,2,5,10,20,50].map(data=>({data,label:data?data+" MiB/s":"Unlimited"}))}
 onChange={v=>save({...prefs,[store]:{...prefs[store],limit:v.data}})}/>
 </>}
 </>;
}
export function openDownloadOptions(store:Store){
 const close=()=>modal.Close();
 const modal=showModal(<ConfirmModal strTitle={(store==="steam"?"Steam":store==="gog"?"GOG":"Epic Games")+" · Downloads"} strOKButtonText="Done" onOK={close} onCancel={close}><Options store={store} close={close}/></ConfirmModal>);
}
