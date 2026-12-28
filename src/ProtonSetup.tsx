import {useState} from "react";
import {ConfirmModal,Focusable} from "@decky/ui";
import type {GogLaunchInfo} from "./gogLaunchRequests";
import {configureGogPlay} from "./gogSteamShortcut";

export function Setup({account,product,title,info,close,changed,provider}:{provider:"gog"|"epic";account:string;product:string;title:string;info:GogLaunchInfo;close:()=>void;changed:()=>void}){
 const [exe,setExe]=useState(info.shortcut?.relative||info.candidates.find(c=>c.relative===info.automatic)?.relative||info.candidates.find(c=>c.recommended)?.relative||info.candidates[0]?.relative||"");
 const [busy,setBusy]=useState(false),[error,setError]=useState("");
 const confirm=()=>{if(busy||!exe)return;setBusy(true);setError("");void configureGogPlay(account,product,title,exe,provider).then(v=>{if(v.status!=="ready")throw Error(v.reason||"Proton setup incomplete.");changed();close();}).catch(e=>setError(String(e))).finally(()=>setBusy(false));};
 return <ConfirmModal strTitle={(info.shortcut?"Change executable · ":"Set up Play · ")+title} strOKButtonText={info.shortcut?.ready?"Save executable":"Configure with Proton"} bOKDisabled={busy||!exe} onOK={confirm} onCancel={()=>{if(!busy)close();}}><div>{info.shortcut?"Close the game first. The same Steam shortcut and Proton settings will be used.":"Select the game executable for Proton."}</div><style>{".morph-exe-focus{outline:2px solid white;outline-offset:-2px}"}</style><div style={{maxHeight:280,overflowY:"auto"}}>{info.candidates.map(c=><Focusable key={c.relative} preferredFocus={exe===c.relative} focusClassName="morph-exe-focus" onActivate={()=>setExe(c.relative)} style={{padding:12,overflowWrap:"anywhere",borderLeft:exe===c.relative?"3px solid #e52561":"3px solid transparent"}}>{c.relative}{info.shortcut?.relative===c.relative?" · Current":""}{exe===c.relative?" ✓":""}</Focusable>)}</div>{!info.candidates.length&&<div>No verified Windows executable found.</div>}{error&&<div role="alert">{error}</div>}</ConfirmModal>;
}
