import {callable,definePlugin,routerHook} from "@decky/api";
import {ButtonItem,Navigation,PanelSection,PanelSectionRow,ToggleField} from "@decky/ui";
import {Component,useEffect,useState,type ReactNode} from "react";
import {MdHome} from "react-icons/md";
import {Home} from "./Home";
import {UpdatesPanel} from "./UpdatesPanel";
const HOME="/library/home", PREVIEW="/morphui/home";
const getSettings=callable<[],{enabled:boolean}>("get_settings");
const setEnabled=callable<[boolean],boolean>("set_enabled");
type Patch=Parameters<typeof routerHook.addPatch>[1];
let patch:Patch|undefined;
let enabled=false,loaded=false,disposed=false;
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
    patch=routerHook.addPatch(HOME,(props)=>({...props,children:<Fallback native={props.children}><Home onNativeHome={()=>void change(false).then(()=>Navigation.Navigate(HOME))}/></Fallback>,component:undefined,render:undefined}));
  }
}
async function change(next:boolean){
  if(!await setEnabled(next))throw new Error("Cannot save setting");
  enabled=next;apply();notify();
}
function Panel(){
  const [state,setState]=useState({enabled,loaded});
  const [busy,setBusy]=useState(false);
  const [status,setStatus]=useState("");
  useEffect(()=>{const refresh=()=>setState({enabled,loaded});listeners.add(refresh);refresh();return()=>{listeners.delete(refresh);};},[]);
  return <>
    <PanelSection title="MorphUI Home">
      <PanelSectionRow><ToggleField label="Replace Steam Home" description="Disable other Home replacements before enabling." checked={state.enabled} disabled={!state.loaded||busy} onChange={v=>{setBusy(true);setStatus("");void change(v).then(()=>{setStatus(v?"Enabled. Open Steam Home again.":"Native Home restored on next navigation.");}).catch(e=>setStatus(String(e))).finally(()=>setBusy(false));}}/></PanelSectionRow>
      <PanelSectionRow><ButtonItem layout="below" onClick={()=>{Navigation.Navigate(PREVIEW);Navigation.CloseSideMenus();}}>Open MorphUI preview</ButtonItem></PanelSectionRow>
      <PanelSectionRow><ButtonItem layout="below" onClick={()=>{Navigation.Navigate(HOME);Navigation.CloseSideMenus();}}>Open Steam Home</ButtonItem></PanelSectionRow>
      {!!status&&<PanelSectionRow><div>{status}</div></PanelSectionRow>}
    </PanelSection>
    <UpdatesPanel/>
  </>;
}
export default definePlugin(()=>{
  disposed=false;
  routerHook.addRoute(PREVIEW,()=> <Home onNativeHome={()=>Navigation.Navigate(HOME)}/>,{exact:true});
  void getSettings().then(s=>{if(disposed)return;enabled=s.enabled;loaded=true;apply();notify();}).catch(e=>console.error("[MorphUI] Settings unavailable; native Home retained",e));
  return {name:"MorphUI",titleView:<div>MorphUI</div>,content:<Panel/>,icon:<MdHome/>,onDismount(){disposed=true;enabled=false;apply();routerHook.removeRoute(PREVIEW);listeners.clear();}};
});
