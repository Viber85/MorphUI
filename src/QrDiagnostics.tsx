import {useState} from "react";
import {callable} from "@decky/api";
import {ButtonItem,PanelSectionRow} from "@decky/ui";
type Sample={label:string;url:string;qr:string};
const read=callable<[],{ok:boolean;samples:Sample[];local:boolean}>("get_qr_diagnostics");
export function QrDiagnostics(){
 const [samples,setSamples]=useState<Sample[]>([]),[index,setIndex]=useState(0),[busy,setBusy]=useState(false),[message,setMessage]=useState("");
 const start=()=>{setBusy(true);setMessage("");void read().then(v=>{if(!v.ok)throw Error();setSamples(v.samples);setIndex(0);if(!v.local)setMessage("No private LAN address found.");}).catch(()=>setMessage("QR diagnostics unavailable")).finally(()=>setBusy(false));};
 const sample=samples[index];
 return <><PanelSectionRow><ButtonItem layout="below" disabled={busy} onClick={()=>sample?setSamples([]):start()}>{sample?"Close QR diagnostics":busy?"Preparing…":"QR diagnostics (temporary)"}</ButtonItem></PanelSectionRow>
 {sample&&<><PanelSectionRow><div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:8,textAlign:"center"}}><strong>{index+1}/{samples.length} · {sample.label}</strong><img src={"data:image/svg+xml;base64,"+sample.qr} alt={sample.label} style={{width:224,height:224,maxWidth:"100%",background:"white",imageRendering:"pixelated"}}/><div style={{overflowWrap:"anywhere",fontSize:12}}>{sample.url}</div><div style={{fontSize:12}}>Check whether the camera offers a browser link or only Copy. Local test pages need not load.</div></div></PanelSectionRow><PanelSectionRow><ButtonItem layout="below" onClick={()=>setIndex((index+1)%samples.length)}>Next QR code</ButtonItem></PanelSectionRow></>}
 {message&&<PanelSectionRow><div>{message}</div></PanelSectionRow>}</>;
}
