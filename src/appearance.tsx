import {useEffect,useState,useRef,type CSSProperties} from "react";
import {callable} from "@decky/api";
import {Focusable} from "@decky/ui";

export type Appearance={accent:string;background:string;surface:string;primary:string;secondary:string};
export const defaults:Appearance={accent:"",background:"",surface:"",primary:"",secondary:""};
const keys=Object.keys(defaults) as (keyof Appearance)[];
const valid=(v:unknown):v is string=>typeof v==="string"&&(v===""||/^#[0-9a-f]{6}$/i.test(v));
export function normalizeAppearance(raw:unknown):Appearance{
 const result={...defaults};
 if(raw&&typeof raw==="object")for(const key of keys){const v=(raw as Record<string,unknown>)[key];if(valid(v))result[key]=v;}
 return result;
}
export function appearanceStyle(a:Appearance):CSSProperties{
 const css:Record<string,string>={};
 if(a.accent)css["--morph-accent"]=a.accent;
 if(a.background){css["--morph-background"]=a.background;css["--morph-rail-background"]=a.background;css["--morph-library-scrim"]=a.background+"d6";}
 if(a.surface){css["--morph-surface"]=a.surface;css["--morph-detail-surface"]=a.surface+"b0";}
 if(a.primary)css["--morph-text-primary"]=a.primary;
 if(a.secondary)css["--morph-text-secondary"]=a.secondary;
 return css as CSSProperties;
}
const load=callable<[],{ok:boolean;appearance?:Appearance;reason?:string}>("get_appearance");
const save=callable<[Appearance],{ok:boolean;appearance?:Appearance;reason?:string}>("save_appearance");
export function useAppearance(){
 const [value,setValue]=useState(defaults),[ready,setReady]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState("");
 const lock=useRef(false);
 useEffect(()=>{let live=true;void load().then(r=>{if(!live)return;if(!r.ok)throw Error(r.reason||"Appearance unavailable");setValue(normalizeAppearance(r.appearance));setReady(true);}).catch(e=>{if(live)setError(String(e));});return()=>{live=false;};},[]);
 const apply=async(next:Appearance)=>{
  if(!ready||lock.current)return false;
  lock.current=true;setBusy(true);setError("");
  try{const r=await save(normalizeAppearance(next));if(!r.ok)throw Error(r.reason||"Unable to save appearance");setValue(normalizeAppearance(r.appearance));return true;}catch(e){setError(String(e));return false;}finally{lock.current=false;setBusy(false);}
 };
 return {value,ready,busy,error,apply};
}
const palettes:Record<keyof Appearance,string[]>={
 accent:["#e52561","#649cff","#53c99a","#e9ae43","#a58aff","#eeeeee"],
 background:["#000000","#101116","#182536","#292929","#262035"],
 surface:["#15191c","#20252c","#29384a","#353535","#39304c"],
 primary:["#ffffff","#dedede","#b7c8e0","#e7d8b8","#a8adb5"],
 secondary:["#a8adb5","#c3c6cb","#93a9c5","#c2b69b","#dddddd"]
};
const labels:Record<keyof Appearance,string>={accent:"Accent color",background:"Background",surface:"Panels and surfaces",primary:"Primary text",secondary:"Secondary text"};
export function AppearancePanel({store}:{store:ReturnType<typeof useAppearance>}){
 const [draft,setDraft]=useState(store.value);
 const [message,setMessage]=useState("");
 const [pending,setPending]=useState(false);
 const [applied,setApplied]=useState(store.value);
 const submit=async(next:Appearance)=>{setPending(true);setMessage("");const ok=await store.apply(next);if(ok){setApplied(next);setMessage("Appearance saved");}else setMessage("Unable to save appearance");setPending(false);};
 return <div style={{display:"flex",flexDirection:"column",gap:12,maxHeight:"65vh",overflowY:"auto",padding:4,...appearanceStyle(draft)}}>
 <div style={{background:draft.background||"#101419",color:draft.primary||"#fff",padding:14,borderRadius:6}}>
 <strong>Classic</strong><div style={{height:3,width:60,background:draft.accent||"#e52561",margin:"8px 0"}}/><div style={{padding:12,background:draft.surface||"#20252c",borderRadius:4}}>Game title <small style={{display:"block",color:draft.secondary||"#a8adb5"}}>Global appearance preview</small></div>
 </div>
 {keys.map(key=><div key={key}><div style={{marginBottom:6}}>{labels[key]}</div><div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
 {["",...palettes[key]].map(c=><Focusable key={c||"default"} onActivate={()=>setDraft(old=>({...old,[key]:c}))} style={{width:36,height:32,display:"grid",placeItems:"center",background:c||"#333",color:"#fff",textShadow:"0 1px 3px #000",border:draft[key]===c?"2px solid white":"1px solid #777",borderRadius:4}} aria-label={labels[key]+": "+(c||"Classic default")}>{draft[key]===c?"✓":c?"":"D"}</Focusable>)}
 </div></div>)}
 <div style={{display:"flex",gap:10}}><Focusable style={{padding:12,background:"#333",borderRadius:4}} onActivate={()=>setDraft({...defaults})}>Reset</Focusable><Focusable style={{padding:12,background:draft.accent||"#e52561",borderRadius:4}} onActivate={()=>{if(!pending&&store.ready)void submit(draft);}}>{pending?"Saving…":"Apply"}</Focusable></div>
 <small>{!store.ready?store.error||"Appearance unavailable":message|| (JSON.stringify(applied)!==JSON.stringify(draft)?"Unsaved changes":"Changes apply to all MorphUI pages")}</small>
 </div>;
}
