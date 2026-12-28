import {startAutomaticBackups} from "./backupService";
import {activityObserver} from "./activityTracker";
import {watchPlaytime} from "./playtime";
import {getActiveUserId as playAccount} from "./steam";
import {startDownloadPolicy} from "./DownloadOptions";
import {stopInstallWatchers} from "./installCompletion";
import {callable,definePlugin,routerHook} from "@decky/api";
import {ButtonItem,Navigation,PanelSection,PanelSectionRow,ToggleField} from "@decky/ui";
import {Component,useEffect,useState,type ReactNode} from "react";
import {MdHome} from "react-icons/md";
import {Home} from "./Home";
import {restoreHome,type HomeSettings} from "./homeSettings";
import {withRequestTimeout} from "./requestDeadline";
import {UpdatesPanel} from "./UpdatesPanel";
import {getNativeGameMenuDiagnostic,subscribeNativeGameMenuDiagnostic} from "./nativeGameContextMenu";
const HOME="/library/home", PREVIEW="/morphui/home";
const getSettings=callable<[],HomeSettings>("get_settings");
const setEnabled=callable<[boolean],boolean>("set_enabled");
type Patch=Parameters<typeof routerHook.addPatch>[1];
let patch:Patch|undefined;
let enabled=false,loaded=false,disposed=false,failed=false,generation=0;
const snapshot=()=>({enabled,loaded,failed});
const listeners=new Set<()=>void>();
const notify=()=>listeners.forEach(fn=>fn());
class Fallback extends Component<{native:ReactNode,children:ReactNode},{failed:boolean}>{
  state={failed:false};
  static getDerivedStateFromError(){return {failed:true};}
  componentDidCatch(e:unknown){console.error("[MorphUI] Home failed, restoring native Home",e);}
  render(){return this.state.failed?this.props.native:this.props.children;}
}
function apply(){
  if(patch){routerHook.removePatch(HOME,patch);patch=undefined;}
  if(enabled&&!disposed){
    patch=routerHook.addPatch(HOME,(props)=>({...props,children:<Fallback native={props.children}><Home key="morphui-0.2.58" onNativeHome={()=>void change(false).then(()=>Navigation.Navigate(HOME))}/></Fallback>,component:undefined,render:undefined}));
  }
}
async function loadHome(){
  const ticket=++generation;
  const active=()=>!disposed&&generation===ticket;
  loaded=false;failed=false;notify();
  try{
    const saved=await restoreHome(()=>withRequestTimeout(getSettings(),2500),active);
    if(!active()||saved===undefined)return;
    enabled=saved;apply();loaded=true;
  }catch(error){
    if(!active())return;
    failed=true;
    console.error("[MorphUI] Home settings unavailable",error);
  }
  notify();
}
async function change(next:boolean){
  const ticket=++generation;
  if(!await setEnabled(next))throw new Error("Cannot save setting");
  if(disposed||ticket!==generation)return;
  enabled=next;apply();notify();
}
function Panel(){
  const [state,setState]=useState(snapshot);
  const [busy,setBusy]=useState(false);
  const [status,setStatus]=useState("");
  const [menuDiagnostic,setMenuDiagnostic]=useState(getNativeGameMenuDiagnostic);
  useEffect(()=>{const refresh=()=>setMenuDiagnostic(getNativeGameMenuDiagnostic());refresh();return subscribeNativeGameMenuDiagnostic(refresh);},[]);
  useEffect(()=>{const refresh=()=>setState(snapshot());listeners.add(refresh);refresh();return()=>{listeners.delete(refresh);};},[]);
  return <>
    <PanelSection title="MorphUI Home">
      <PanelSectionRow>{state.failed?
        <ButtonItem layout="below" onClick={()=>void loadHome()}>Retry loading Home settings</ButtonItem>:
        !state.loaded?<div role="status">Loading settings…</div>:
        <ToggleField label="Replace Steam Home" description="Disable other Home replacements before enabling." checked={state.enabled} disabled={!state.loaded||busy} onChange={v=>{setBusy(true);setStatus("");void change(v).then(()=>{setStatus(v?"Enabled. Open Steam Home again.":"Native Home restored on next navigation.");}).catch(e=>setStatus(String(e))).finally(()=>setBusy(false));}}/>}</PanelSectionRow>
      <PanelSectionRow><ButtonItem layout="below" onClick={()=>{Navigation.Navigate(PREVIEW);Navigation.CloseSideMenus();}}>Open MorphUI preview</ButtonItem></PanelSectionRow>
      <PanelSectionRow><ButtonItem layout="below" onClick={()=>{Navigation.Navigate(HOME);Navigation.CloseSideMenus();}}>Open Steam Home</ButtonItem></PanelSectionRow>
      {!!status&&<PanelSectionRow><div>{status}</div></PanelSectionRow>}
    </PanelSection>
    <PanelSection title="Steam game menu diagnostics"><PanelSectionRow><div role="status">{menuDiagnostic}</div></PanelSectionRow></PanelSection>
    <UpdatesPanel/>
  </>;
}
export default definePlugin(()=>{
  const activity=activityObserver(()=>playAccount()||"");
  const stopTime=watchPlaytime(()=>playAccount()||"",activity.observer);
  const stopPolicy=startDownloadPolicy();
  const stopBackups=startAutomaticBackups();
  disposed=false;
  routerHook.addRoute(PREVIEW,()=> <Home key="morphui-preview-0.2.58" onNativeHome={()=>Navigation.Navigate(HOME)}/>,{exact:true});
  void loadHome();
  return {name:"MorphUI",titleView:<div>MorphUI</div>,content:<Panel/>,icon:<MdHome/>,onDismount(){stopTime();activity.dispose();stopPolicy();stopBackups();stopInstallWatchers();disposed=true;generation++;apply();routerHook.removeRoute(PREVIEW);listeners.clear();}};
});
