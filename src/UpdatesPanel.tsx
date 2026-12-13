import { useEffect, useState } from "react";
import { callable } from "@decky/api";
import {
  ButtonItem, ConfirmModal, Field, Navigation,
  PanelSection, PanelSectionRow, showModal,
} from "@decky/ui";
import { MdSystemUpdate } from "react-icons/md";
import {withRequestTimeout as limited} from "./requestDeadline";

const ACTIVE_UI="0.1.48";
const PENDING="morphui.restartOffer";
function pendingVersion(){
 try{
  const request=JSON.parse(sessionStorage.getItem(PENDING)||"null");
  if(request?.until>Date.now())return request.version as string;
 }catch{}
 return "";
}
function rememberOffer(version:string){
 try{
  if(version)sessionStorage.setItem(PENDING,JSON.stringify({version,until:Date.now()+300000}));
  else sessionStorage.removeItem(PENDING);
 }catch{}
}
const RELEASES_API = "https://api.github.com/repos/Viber85/MorphUI/releases?per_page=30";
const RELEASES_URL = "https://github.com/Viber85/MorphUI/releases";
type GithubRelease = {
  version:string; tag:string; notes:string; asset_url:string;
  sha256:string; release_url:string;
};
type UpdateInfo = {
  ok:boolean; current?:string; available:boolean; latest:GithubRelease|null;
  error?:string;
};
type Loader = { callable?: (route:string)=>(...args:any[])=>Promise<any> };
const loader = ():Loader|null => (window as Window & {DeckyBackend?:Loader}).DeckyBackend ?? null;
const checkUpdates = callable<[], UpdateInfo>("check_updates");
const validateReleases = callable<[string], UpdateInfo>("validate_github_releases");
const getVersion = callable<[],{version:string;error?:string}>("get_installed_version");
export function UpdatesPanel({standalone=false}:{standalone?:boolean}={}) {
  const [installed,setInstalled] = useState("Loading…");
  const [checking,setChecking] = useState(false);
  const [message,setMessage] = useState("Check GitHub for updates.");
  const [manual,setManual] = useState("");
  const [pending,setPending]=useState(pendingVersion);
  const [busy,setBusy]=useState(false);
  const [offer,setOffer]=useState(false);
  useEffect(()=>{
    let active=true,timer=0,failures=0;
    const poll=async()=>{
      try{
        const v=await limited(getVersion(),3000);
        failures=0;
        if(!active)return;
        setInstalled(v.version||"Unknown");
        if(pending&&v.version===pending){
          rememberOffer("");
          setPending("");
          setOffer(true);
          setMessage("Installed "+v.version+". Reload MorphUI to apply the update.");
          const modal=showModal(<ConfirmModal strTitle="Update installed" strOKButtonText="Reload MorphUI" onCancel={()=>modal.Close()} onOK={()=>{modal.Close();const host=loader();if(host?.callable)void host.callable("loader/reload_plugin")("MorphUI").catch(()=>setMessage("Reload failed. Use Reload MorphUI below."));}}>The update is installed. Reload only MorphUI, not Decky.</ConfirmModal>);
          return;
        }
      }catch{
        if(!active)return;
        setInstalled("Backend unavailable");
        if(!pending){
          if(++failures<4)timer=window.setTimeout(poll,1500);
          return;
        }
      }
      if(active&&pending){
        if(pendingVersion()===pending)timer=window.setTimeout(poll,2500);
        else setPending("");
      }
    };
    void poll();
    return ()=>{active=false;window.clearTimeout(timer);};
  },[pending]);

  const refresh=(all:boolean)=>{
    if(busy)return;
    const modal=showModal(<ConfirmModal strTitle={all?"Restart Decky?":"Reload MorphUI?"}
      strOKButtonText={all?"Restart Decky":"Reload MorphUI"} onCancel={()=>modal.Close()}
      onOK={()=>{
        modal.Close();
        const host=loader();
        if(!host?.callable){setMessage("Decky service unavailable.");return;}
        setBusy(true);
        setMessage(all?"Requesting Decky restart…":"Requesting MorphUI reload…");
        void limited(Promise.resolve().then(()=>all
          ?host.callable!("updater/do_restart")()
          :host.callable!("loader/reload_plugin")("MorphUI")))
          .then(()=>{setOffer(false);setMessage("Request sent. Reopen Home and check the active UI version.");})
          .catch(()=>setMessage("Could not confirm the request. Reopen Decky and check the active UI version."))
          .finally(()=>setBusy(false));
      }}>
      {all?"All Decky plugins will briefly stop. Wait for any installations to finish before restarting.":"Reload only MorphUI. Wait for installation to finish first."}
    </ConfirmModal>);
  };

  const requestInstall = (release:GithubRelease) => {
    if(!release.sha256) {
      setManual(release.asset_url);
      setMessage("GitHub has not published a SHA-256 digest. Use manual Decky ZIP install.");
      return;
    }
    const host=loader();
    if(typeof host?.callable !== "function"){
      setManual(release.asset_url);
      setMessage("Decky installation service unavailable. Use Decky Developer → Install from ZIP/URL.");
      return;
    }
    try {
      const install=host.callable("utilities/install_plugin");
      if(typeof install !== "function") throw new Error("Missing install route");
      setMessage("Update request sent to Decky. Confirm installation in its dialog.");
      rememberOffer(release.version);
      setPending(release.version);
      setOffer(false);
      void install(release.asset_url,"MorphUI",release.version,release.sha256,2)
        .catch((e:unknown)=>{
          rememberOffer("");setPending("");setManual(release.asset_url);
          setMessage("Decky could not install update: "+String(e));
        });
    } catch(e) {
      setManual(release.asset_url);
      rememberOffer("");setPending("");setMessage("Installer unavailable: "+String(e));
    }
  };

  const confirm = (release:GithubRelease) => {
    const modal=showModal(
      <ConfirmModal strTitle={"MorphUI "+release.tag}
        strOKButtonText="Install" onCancel={()=>modal.Close()}
        onOK={()=>{modal.Close();requestInstall(release);}}>
        <div style={{padding:10}}>
          <div style={{fontSize:13,marginBottom:8}}>
            New development version available. Decky will download and validate the ZIP before updating.
          </div>
          <div style={{fontSize:12,whiteSpace:"pre-wrap",maxHeight:210,overflowY:"auto"}}>
            {release.notes}
          </div>

        </div>
      </ConfirmModal>
    );
  };

  const check = async () => {
    if(checking)return;
    setChecking(true);setManual("");setMessage("Checking GitHub…");
    let upstreamError="";
    try {
      let result:UpdateInfo|null=null;
      const host=loader();
      if(typeof host?.callable==="function"){
        try {
          const http=await limited(host.callable("utilities/http_request")(
            "GET",RELEASES_API,{
              headers:{"Accept":"application/vnd.github+json",
                "X-GitHub-Api-Version":"2022-11-28"}
            },8)) as {status:number;body:string};
          if(http.status!==200) throw new Error("GitHub HTTP "+http.status);
          result=await limited(validateReleases(http.body));
          if(!result.ok) throw new Error(result.error||"Invalid GitHub response.");
        } catch(e) {upstreamError=String(e);result=null;}
      }
      if(!result){
        const fallback=await limited(checkUpdates());
        if(!fallback.ok)throw new Error((fallback.error||"GitHub unavailable")+
          (upstreamError?" · Decky: "+upstreamError:""));
        result=fallback;
      }
      if(result.available && result.latest){
        setMessage("New version: "+result.latest.tag+" · Installed: "+(result.current||installed));
        confirm(result.latest);
      } else {
        setMessage("Installed "+(result.current||installed)+" — no newer release.");
      }
    }catch(e){
      setMessage("Update check failed: "+String(e).slice(0,320));
    }finally{setChecking(false);}
  };

  if(standalone)return <section className="gl-update-panel" aria-label="MorphUI updates">
    <h3>MorphUI updates</h3>
    <div className="gl-update-info"><span>Installed version</span><strong>{installed}</strong></div>
    <div className="gl-update-action gl-update-primary">
      <ButtonItem layout="below" disabled={checking} onClick={()=>{void check();}}>
        <MdSystemUpdate style={{marginRight:8}} />{checking?"Checking GitHub…":"Check for updates"}
      </ButtonItem>
    </div>
    <div className="gl-update-action"><ButtonItem layout="below" disabled={busy} onClick={()=>refresh(false)}>{offer?"Reload MorphUI to apply update":"Reload MorphUI"}</ButtonItem></div>
    <div className="gl-update-info" role="status"><span>Update status</span><p>{message}</p></div>
    {manual&&<div className="gl-update-info"><span>Manual ZIP install</span><p>{manual}</p></div>}
    <div className="gl-update-action">
      <ButtonItem layout="below" onClick={()=>Navigation.NavigateToExternalWeb(RELEASES_URL)}>
        Open GitHub Releases
      </ButtonItem>
    </div>
    <div className="gl-update-info gl-update-source"><span>Update source</span>
      <p>Public Viber85/MorphUI Releases. Updates require the official ZIP asset and published SHA-256 checksum.</p>
    </div>
  </section>;
  return <PanelSection title="MorphUI Updates">
    <PanelSectionRow><Field label="Installed / active UI" description={installed+" / "+ACTIVE_UI}/></PanelSectionRow>
    <PanelSectionRow>
      <ButtonItem layout="below" disabled={checking} onClick={()=>{void check();}}>
        <MdSystemUpdate style={{marginRight:8}} />{checking?"Checking GitHub…":"Check for updates"}
      </ButtonItem>
    </PanelSectionRow>
    <PanelSectionRow><Field label="Update status" description={message}/></PanelSectionRow>
    <PanelSectionRow><ButtonItem layout="below" disabled={busy} onClick={()=>refresh(false)}>{offer?"Reload MorphUI to apply update":"Reload MorphUI"}</ButtonItem></PanelSectionRow>
    <PanelSectionRow><ButtonItem layout="below" disabled={busy} onClick={()=>refresh(true)}>{offer?"Restart Decky to apply update":"Restart Decky"}</ButtonItem></PanelSectionRow>
    {manual && <PanelSectionRow><Field label="Manual ZIP install" description={manual}/></PanelSectionRow>}
    <PanelSectionRow><ButtonItem layout="below"
      onClick={()=>Navigation.NavigateToExternalWeb(RELEASES_URL)}>
      Open GitHub Releases
    </ButtonItem></PanelSectionRow>
    <PanelSectionRow><Field label="Update source"
      description="Public Viber85/MorphUI Releases. Updates require the official ZIP asset and published SHA-256 checksum."/>
    </PanelSectionRow>
  </PanelSection>;
}
