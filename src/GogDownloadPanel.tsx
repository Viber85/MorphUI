import {watchInstall} from "./installCompletion";
import {useEffect,useState} from "react";
import {callable,toaster} from "@decky/api";
import {ConfirmModal,Focusable,showModal} from "@decky/ui";
import {MdStorage,MdCheck} from "react-icons/md";
type Location={key:string;label:string;free_bytes:number;existing?:string};
type Plan={ok:boolean;reason?:string;size_bytes?:number;locations?:Location[]};
type State={status:string;percent?:number;speed_mib?:number;reason?:string};
type Reply={ok:boolean;reason?:string};
const preflight=callable<[string,string],Plan>("preflight_gog_install");
const start=callable<[string,string,string,string],Reply>("start_gog_install");
const status=callable<[string,string],State>("get_gog_install_status");
const pause=callable<[string,string],Reply>("pause_gog_install"),resume=callable<[string,string],Reply>("resume_gog_install"),cancel=callable<[string,string],Reply>("cancel_gog_install");
const size=(n?:number)=>typeof n==="number"? (n/1024**3).toFixed(2)+" GB":"Unknown";
type Props={account:string;product:string;title:string;close:()=>void;provider?:"gog"|"epic"};
function Wizard({account,product,title,close,provider="gog"}:Props){
 const preflight=callable<[string,string],Plan>("preflight_"+provider+"_install"),start=callable<[string,string,string,string],Reply>("start_"+provider+"_install"),status=callable<[string,string],State>("get_"+provider+"_install_status"),pause=callable<[string,string],Reply>("pause_"+provider+"_install"),resume=callable<[string,string],Reply>("resume_"+provider+"_install"),cancel=callable<[string,string],Reply>("cancel_"+provider+"_install");
 const [plan,setPlan]=useState<Plan|null>(null),[state,setState]=useState<State>({status:"idle"}),[busy,setBusy]=useState(true),[error,setError]=useState(""),[location,setLocation]=useState(""),[mode,setMode]=useState("new");
 useEffect(()=>{let live=true;const refresh=()=>status(account,product).then(v=>{if(live)setState(v);}).catch(()=>{});void refresh();void preflight(account,product).then(v=>{if(!live)return;if(!v.ok)throw Error(v.reason||"Unable to calculate installation size.");setPlan(v);const first=v.locations?.[0];setLocation(first?.key||"");setMode(first?.existing==="empty"?"new":first?.existing==="resumable"?"resume":"fresh");}).catch(e=>{if(live)setError(String(e));}).finally(()=>{if(live)setBusy(false);});const t=setInterval(()=>void refresh(),1500);return()=>{live=false;clearInterval(t);};},[account,product]);
 const choice=plan?.locations?.find(l=>l.key===location);
 const active=["starting","downloading","paused"].includes(state.status);
 const enough=!!choice&&(mode==="resume"?choice.free_bytes>=128*1024**2:!plan?.size_bytes||choice.free_bytes>=plan.size_bytes+512*1024**2);
 const run=(action:()=>Promise<Reply>,dismiss=false)=>{if(busy)return;setBusy(true);setError("");void action().then(v=>{if(!v.ok)throw Error(v.reason||"Request failed");if(dismiss){watchInstall(account,product,title,provider);toaster.toast({title:"MorphUI",body:"Download requested for "+title});close();}else return status(account,product).then(setState);}).catch(e=>setError(String(e))).finally(()=>setBusy(false));};
 const row=(label:string,action:()=>void,selected=false,preferred=false)=> <Focusable preferredFocus={preferred} onActivate={action} className="morph-install-choice" style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"12px 16px",background:selected?"#394957":"#24313d",marginBottom:6}}>{label}{selected&&<MdCheck/>}</Focusable>;
 return <ConfirmModal strTitle={active?"Downloading "+title:"Install "+title} strOKButtonText={active?"Close":"Install"} strCancelButtonText="Cancel" bOKDisabled={!active&&(busy||!choice||!enough)} onCancel={close} onOK={()=>{if(active){close();return;}if(!busy&&choice&&enough)run(()=>start(account,product,choice.key,mode),true);}}>
 <div style={{padding:"8px 0",fontSize:14}}>
 {active?<><div>{state.status==="paused"?"Paused":"Downloading"} {typeof state.percent==="number"?state.percent.toFixed(1)+"%":""}</div>{typeof state.percent==="number"&&<progress style={{width:"100%"}} max={100} value={state.percent}/>}
 {typeof state.speed_mib==="number"&&<div>{state.speed_mib.toFixed(1)} MiB/s</div>}
 {row(state.status==="paused"?"Resume":"Pause",()=>{if(state.status!=="starting")run(()=>state.status==="paused"?resume(account,product):pause(account,product));})}
 {row("Cancel download (keep files)",()=>run(()=>cancel(account,product)))}</>:<>
 <div style={{display:"flex",justifyContent:"space-between",marginBottom:16}}><span>Space required</span><strong>{size(plan?.size_bytes)}</strong></div>
 <div style={{marginBottom:8}}>Install to:</div>
 {busy&&!plan&&<div>Calculating required space…</div>}
 {plan?.locations?.map((l,i)=><Focusable key={l.key} preferredFocus={i===0} onActivate={()=>{setLocation(l.key);setMode(l.existing==="empty"?"new":l.existing==="resumable"?"resume":"fresh");}} style={{display:"flex",gap:12,alignItems:"center",padding:"12px 16px",background:location===l.key?"#394957":"#24313d",marginBottom:6}}><MdStorage size={24}/><div style={{flex:1}}><strong>{l.label}</strong><div style={{fontSize:12,opacity:.8}}>{size(l.free_bytes)} available</div></div>{location===l.key&&<MdCheck/>}</Focusable>)}
 {choice&&choice.existing!=="empty"&&<div style={{marginTop:12}}><div>Previous files detected</div>{choice.existing==="resumable"&&row("Continue existing download",()=>setMode("resume"),mode==="resume")}{provider==="gog"&&row("Start fresh — keep previous files",()=>setMode("fresh"),mode==="fresh")}</div>}
 {choice&&!enough&&<div>Not enough free storage.</div>}
 {state.status==="downloaded"&&<div>Download verified. Check Game Details for launch status.</div>}
 </>}
 {error&&<div role="alert" style={{color:"#ffb4b4",marginTop:12}}>{error}</div>}
 </div></ConfirmModal>;
}
export function openGogInstallWizard(account:string,product:string,title:string,provider:"gog"|"epic"="gog"){
 const modal=showModal(<Wizard provider={provider} account={account} product={product} title={title} close={()=>modal.Close()}/>);
}
