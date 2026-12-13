import {useCallback,useEffect,useState} from "react";
import {callable} from "@decky/api";
import {ButtonItem,Navigation,PanelSection,PanelSectionRow,TextField} from "@decky/ui";
import {getActiveUserId} from "./steam";
import {EpicMobilePairingPanel} from "./EpicMobilePairingPanel";


export type EpicAccount={
  ok:boolean;connected:boolean;available?:boolean;username?:string;count?:number;
  synced_at?:number;login_url?:string;reason?:string;
};
type Reply={ok:boolean;reason?:string;warning?:string;count?:number};
const readAccount=callable<[string],EpicAccount>("get_epic_account");
const connect=callable<[string,string],Reply>("connect_epic_account");
const synchronize=callable<[string],Reply>("sync_epic_library");
const disconnect=callable<[string],Reply>("disconnect_epic_account");
const cancelMobile=callable<[string],{ok:boolean}>("cancel_epic_phone_pairing");

export function EpicIntegrationPanel(){
  const [account,setAccount]=useState<EpicAccount|null>(null);
  const [draft,setDraft]=useState("");
  const [manual,setManual]=useState(false);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [notice,setNotice]=useState("");
  const steamId=getActiveUserId()||"";

  const reload=useCallback(async()=>{
    if(!steamId)return;
    const current=await readAccount(steamId);
    setAccount(current);
    if(!current.ok)throw new Error(current.reason||"Unable to load account.");
  },[steamId]);

  useEffect(()=>{
    let active=true;
    if(!steamId){
      setError("Sign in to Steam before connecting Epic Games.");return;
    }
    void readAccount(steamId).then(value=>{
      if(active){setAccount(value);if(!value.ok)setError(value.reason||"Epic Games account is unavailable.");}
    }).catch(()=>{if(active)setError("Could not read Epic Games account settings.");});
    return ()=>{active=false;};
  },[steamId]);

  const onMobileConnected=useCallback(()=>{
    void reload().catch(()=>setError("Epic Games connected, but account status could not refresh."));
  },[reload]);

  const manualConnect=()=>{
    if(busy||!steamId||draft.trim().length<12)return;
    const value=draft.trim();
    setDraft("");setBusy(true);setError("");setNotice("");
    void connect(steamId,value).then(async reply=>{
      if(!reply.ok)throw new Error(reply.reason||"Epic Games authorization failed.");
      await reload();
      setManual(false);
      setNotice(reply.warning||"Epic Games account connected.");
    }).catch(e=>setError(e instanceof Error?e.message:"Epic Games connection failed."))
      .finally(()=>setBusy(false));
  };
  const sync=()=>{
    if(busy||!steamId)return;
    setBusy(true);setError("");setNotice("");
    void synchronize(steamId).then(async reply=>{
      if(!reply.ok)throw new Error(reply.reason||"Epic Games library sync failed.");
      await reload();
      setNotice("Synced "+(reply.count??0)+" owned Epic Games games.");
    }).catch(e=>setError(e instanceof Error?e.message:"Epic Games library sync failed."))
      .finally(()=>setBusy(false));
  };
  const signOut=()=>{
    if(busy||!steamId)return;
    setBusy(true);setError("");setNotice("");
    void cancelMobile(steamId).then(()=>disconnect(steamId)).then(async reply=>{
      if(!reply.ok)throw new Error(reply.reason||"Epic Games disconnect failed.");
      await reload();
      setNotice("Disconnected. Our saved Epic Games credentials and library cache were deleted.");
    }).catch(e=>setError(e instanceof Error?e.message:"Epic Games disconnect failed."))
      .finally(()=>setBusy(false));
  };

  return <PanelSection title="MorphUI · Epic Games Account">
    <PanelSectionRow><div style={{fontSize:13,lineHeight:1.55}}>
      {account?.connected?
        <><strong>Connected{account.username?" as "+account.username:""}</strong>
          <div>{account.count??0} owned games
            {account.synced_at?" · Last sync "+new Date(account.synced_at*1000).toLocaleString():
              " · Not synced yet"}</div></>:
        <><strong>Not connected</strong>
          <div>Sign in directly to Epic Games and synchronize your purchased games.</div></>}
    </div></PanelSectionRow>
    {account?.available===false&&<PanelSectionRow><div>Legendary backend unavailable on this device.</div></PanelSectionRow>}
    {!account?.connected&&account?.available!==false&&<>
      <EpicMobilePairingPanel accountId={steamId} onConnected={onMobileConnected}/>
      <PanelSectionRow>
        <ButtonItem layout="below" disabled={busy} onClick={()=>setManual(value=>!value)}>
          {manual?"Hide manual authorization":"Manual authorization (advanced)"}
        </ButtonItem>
      </PanelSectionRow>
      {manual&&<>
        <PanelSectionRow><div style={{fontSize:12,opacity:.85,lineHeight:1.5}}>
          Alternative for desktop browsers only. Use a regular browser where
          you can copy the full Epic Games authorization JSON containing <code>authorizationCode</code>.
          The Steam Game Mode browser may prevent typing and copying.
          Do not enter your Epic Games password into this plugin.
        </div></PanelSectionRow>
        <PanelSectionRow><ButtonItem layout="below" disabled={busy||!account?.login_url}
          onClick={()=>{
            if(account?.login_url)Navigation.NavigateToExternalWeb(account.login_url);
          }}>Open Epic Games login in Steam browser (advanced)</ButtonItem></PanelSectionRow>
        <PanelSectionRow><TextField label="One-time Epic Games authorization code or JSON" bIsPassword
          value={draft} disabled={busy} onChange={event=>setDraft(event.target.value)}/>
        </PanelSectionRow>
        <PanelSectionRow><ButtonItem layout="below"
          disabled={busy||!steamId||draft.trim().length<12} onClick={manualConnect}>
          {busy?"Connecting…":"Connect with code"}</ButtonItem></PanelSectionRow>
      </>}
    </>}
    {account?.connected&&<>
      <PanelSectionRow><ButtonItem layout="below" disabled={busy} onClick={sync}>
        {busy?"Synchronizing…":"Refresh Epic Games library"}</ButtonItem></PanelSectionRow>
      <PanelSectionRow><ButtonItem layout="below" disabled={busy} onClick={signOut}>
        Disconnect Epic Games and delete local credentials</ButtonItem></PanelSectionRow>
    </>}
    <PanelSectionRow><div style={{fontSize:12,opacity:.78,lineHeight:1.5}}>
      Independent Epic Games connection. The phone-pairing page runs briefly on your
      handheld's private Wi-Fi address. Authentication is performed by Epic Games in
      your phone browser; the one-use authorization code is sent over that
      local network. MorphUI never asks for or receives your password.
      Epic Games library synchronization is supported; installation and launch are not available yet.
    </div></PanelSectionRow>

    {notice&&<PanelSectionRow><div style={{color:"#b9ebd2",fontSize:12}}>{notice}</div></PanelSectionRow>}
    {error&&<PanelSectionRow><div role="alert" style={{color:"#ffafb8",fontSize:12}}>{error}</div></PanelSectionRow>}
  </PanelSection>;
}
