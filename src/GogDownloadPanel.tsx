import {useEffect,useState} from "react";
import {callable} from "@decky/api";
import {ButtonItem,PanelSectionRow,ConfirmModal,showModal} from "@decky/ui";
type Location={key:string;label:string;free_bytes:number;existing?:string};
type Plan={ok:boolean;reason?:string;size_bytes?:number;locations?:Location[]};
type State={status:string;percent?:number;speed_mib?:number;reason?:string};
type Reply={ok:boolean;reason?:string};
const preflight=callable<[string,string],Plan>("preflight_gog_install");
const start=callable<[string,string,string,string],Reply>("start_gog_install");
const status=callable<[string,string],State>("get_gog_install_status");
const pause=callable<[string,string],Reply>("pause_gog_install"),resume=callable<[string,string],Reply>("resume_gog_install"),cancel=callable<[string,string],Reply>("cancel_gog_install");
const size=(n?:number)=>typeof n==="number"? (n/1024**3).toFixed(1)+" GiB":"Unknown";
export function GogDownloadPanel({account,product,title}:{account:string;product:string;title:string}){
 const [plan,setPlan]=useState<Plan|null>(null),[state,setState]=useState<State>({status:"idle"}),[busy,setBusy]=useState(false),[error,setError]=useState("");
 const refresh=()=>status(account,product).then(setState).catch(()=>{});
 useEffect(()=>{prepare();void refresh();const t=setInterval(()=>void refresh(),1500);return()=>clearInterval(t);},[account,product]);
 const run=(action:()=>Promise<Reply>)=>{if(busy)return;setBusy(true);setError("");void action().then(v=>{if(!v.ok)throw Error(v.reason||"Request failed");setPlan(null);return refresh();}).catch(e=>setError(String(e))).finally(()=>setBusy(false));};
 const prepare=()=>{setBusy(true);setError("");void preflight(account,product).then(v=>{if(!v.ok)throw Error(v.reason||"Preflight failed");setPlan(v);}).catch(e=>setError(String(e))).finally(()=>setBusy(false));};
 const active=["starting","downloading","paused"].includes(state.status);
 const confirm=(location:Location,mode:string)=>{const modal=showModal(<ConfirmModal strTitle={"Install "+title} strOKButtonText="Install" onCancel={()=>modal.Close()} onOK={()=>{modal.Close();run(()=>start(account,product,location.key,mode));}}>Windows build · {location.label} · {size(plan?.size_bytes)} required. Existing files are kept.</ConfirmModal>);};
 return <><PanelSectionRow><div>{title} · {state.status}{typeof state.percent==="number"?" · "+state.percent.toFixed(1)+"%":""}{typeof state.speed_mib==="number"?" · "+state.speed_mib.toFixed(1)+" MiB/s":""}</div></PanelSectionRow>
 {state.reason&&<PanelSectionRow><div>{state.reason}</div></PanelSectionRow>}
 {active?<><PanelSectionRow><ButtonItem disabled={busy||state.status==="starting"} onClick={()=>run(()=>state.status==="paused"?resume(account,product):pause(account,product))}>{state.status==="paused"?"Resume":"Pause"}</ButtonItem></PanelSectionRow><PanelSectionRow><ButtonItem disabled={busy} onClick={()=>run(()=>cancel(account,product))}>Cancel download (keep files)</ButtonItem></PanelSectionRow></>:<PanelSectionRow><ButtonItem disabled={busy} onClick={prepare}>{busy?"Preparing…":"Choose storage"}</ButtonItem></PanelSectionRow>}
 {plan&&<><PanelSectionRow><div>Required space: {size(plan.size_bytes)}</div></PanelSectionRow>{plan.locations?.map(l=><div key={l.key}><PanelSectionRow><ButtonItem disabled={busy||l.existing!=="empty"} onClick={()=>confirm(l,"new")}>{l.label} · {size(l.free_bytes)} free</ButtonItem></PanelSectionRow>{l.existing==="resumable"&&<PanelSectionRow><ButtonItem disabled={busy} onClick={()=>confirm(l,"resume")}>Continue existing download</ButtonItem></PanelSectionRow>}{l.existing&&l.existing!=="empty"&&<PanelSectionRow><ButtonItem disabled={busy} onClick={()=>confirm(l,"fresh")}>Start fresh — keep previous files</ButtonItem></PanelSectionRow>}</div>)}</>}
 {error&&<PanelSectionRow><div role="alert">{error}</div></PanelSectionRow>}</>;
}
