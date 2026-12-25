import {useEffect,useState,useRef,type CSSProperties} from "react";
import {callable} from "@decky/api";
import {Focusable} from "@decky/ui";
import {ColorPicker} from "./ColorPicker";

export type Colors={accent:string;background:string;surface:string;primary:string;secondary:string};
export type Appearance=Colors&{cardSize:number;cardShape:"default"|"poster"|"square"|"wide";cardRadius:number;cardGap:number;menuFocus:"line"|"full"};
export const defaults:Appearance={accent:"",background:"",surface:"",primary:"",secondary:"",cardSize:100,cardShape:"default",cardRadius:-1,cardGap:100,menuFocus:"line"};
const keys: (keyof Colors)[]=["accent","background","surface","primary","secondary"];
const valid=(v:unknown):v is string=>typeof v==="string"&&(v===""||/^#[0-9a-f]{6}$/i.test(v));
export function normalizeAppearance(raw:unknown):Appearance{
 const result={...defaults};
 if(raw&&typeof raw==="object"){
 const r=raw as Record<string,unknown>;
 for(const key of keys){if(valid(r[key]))result[key]=r[key];}
 for(const [key,min,max] of [["cardSize",80,120],["cardRadius",-1,20],["cardGap",50,150]] as const){const v=r[key];if(typeof v==="number"&&Number.isFinite(v))result[key]=Math.max(min,Math.min(max,Math.round(v)));}
 if(r.cardShape==="poster"||r.cardShape==="square"||r.cardShape==="wide")result.cardShape=r.cardShape;
 if(r.menuFocus==="full")result.menuFocus="full";
 }
 return result;
}
export function appearanceStyle(a:Appearance):CSSProperties{
 const css:Record<string,string>={};
 if(a.accent)css["--morph-accent"]=a.accent;
 if(a.background){css["--morph-background"]=a.background;css["--morph-rail-background"]=a.background;css["--morph-library-scrim"]=a.background+"d6";}
 if(a.surface){css["--morph-surface"]=a.surface;css["--morph-detail-surface"]=a.surface+"b0";}
 if(a.primary)css["--morph-text-primary"]=a.primary;
 if(a.secondary)css["--morph-text-secondary"]=a.secondary;
 css["--morph-card-scale"]=String(a.cardSize/100);
 css["--morph-card-gap-scale"]=String(a.cardGap/100);
 if(a.cardRadius>=0)css["--morph-card-radius"]=a.cardRadius+"px";
 if(a.cardShape!=="default"){css["--morph-card-aspect"]=a.cardShape==="poster"?"0.6667":a.cardShape==="square"?"1":"1.7778";}
 return css as CSSProperties;
}
const load=callable<[],{ok:boolean;appearance?:Appearance;reason?:string}>("get_appearance");
const save=callable<[Appearance],{ok:boolean;appearance?:Appearance;reason?:string}>("save_appearance");
export function useAppearance(){
 const [preview,setPreview]=useState<Appearance|null>(null);
 const [value,setValue]=useState(defaults),[ready,setReady]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState("");
 const lock=useRef(false);
 useEffect(()=>{let live=true;void load().then(r=>{if(!live)return;if(!r.ok)throw Error(r.reason||"Appearance unavailable");setValue(normalizeAppearance(r.appearance));setReady(true);}).catch(e=>{if(live)setError(String(e));});return()=>{live=false;};},[]);
 const apply=async(next:Appearance)=>{
  if(!ready||lock.current)return false;
  lock.current=true;setBusy(true);setError("");
  try{const r=await save(normalizeAppearance(next));if(!r.ok)throw Error(r.reason||"Unable to save appearance");setValue(normalizeAppearance(r.appearance));return true;}catch(e){setError(String(e));return false;}finally{lock.current=false;setBusy(false);}
 };
 return {value,preview,setPreview,ready,busy,error,apply};
}
const palettes:Record<keyof Colors,string[]>={
 accent:["#e52561","#649cff","#53c99a","#e9ae43","#a58aff","#eeeeee"],
 background:["#000000","#101116","#182536","#292929","#262035"],
 surface:["#15191c","#20252c","#29384a","#353535","#39304c"],
 primary:["#ffffff","#dedede","#b7c8e0","#e7d8b8","#a8adb5"],
 secondary:["#a8adb5","#c3c6cb","#93a9c5","#c2b69b","#dddddd"]
};
const labels:Record<keyof Colors,string>={accent:"Accent color",background:"Background",surface:"Panels and surfaces",primary:"Primary text",secondary:"Secondary text"};
export function AppearancePanel({store}:{store:ReturnType<typeof useAppearance>}){
 const [draft,setDraft]=useState(store.value);
 const [message,setMessage]=useState("");
 const [pending,setPending]=useState(false);
 const [applied,setApplied]=useState(store.value);
 const [colorKey,setColorKey]=useState<keyof Colors|null>(null);
 const [section,setSection]=useState<"colors"|"cards"|"menus">("colors");
 useEffect(()=>{store.setPreview(draft);},[draft]);
 useEffect(()=>()=>store.setPreview(null),[]);
 const submit=async(next:Appearance)=>{setPending(true);setMessage("");const ok=await store.apply(next);if(ok){setApplied(next);setMessage("Appearance saved");}else setMessage("Unable to save appearance");setPending(false);};
 const btn={padding:"8px 12px",background:"var(--morph-surface,#333)",borderRadius:4,color:"var(--morph-text-primary,#fff)",minHeight:32};
 const step=(key:"cardSize"|"cardRadius"|"cardGap",delta:number)=>setDraft(old=>normalizeAppearance({...old,[key]:old[key]+delta}));
 const aspect=draft.cardShape==="square"?1:draft.cardShape==="wide"?16/9:2/3;
 return <div style={{display:"flex",flexDirection:"column",gap:12,maxHeight:"65vh",overflowY:"auto",padding:4,...appearanceStyle(draft),background:draft.background||"#101419",color:draft.primary||"#fff"}}>
 <div style={{background:draft.background||"#101419",color:draft.primary||"#fff",padding:10,borderRadius:6}}>
 <strong>Classic · Live preview</strong><div style={{display:"flex",gap:10,alignItems:"center",margin:"8px 0"}}><span style={{padding:"4px 8px",color:draft.menuFocus==="line"?(draft.accent||"#e52561"):(draft.primary||"#fff"),borderRadius:draft.menuFocus==="full"?6:0,borderBottom:draft.menuFocus==="line"?"3px solid "+(draft.accent||"#e52561"):"3px solid transparent",boxShadow:draft.menuFocus==="full"?"inset 0 0 0 1px "+(draft.accent||"#e52561"):"none",background:draft.menuFocus==="full"?"rgba(255,255,255,.16)":"transparent"}}>Home</span><span>Library</span></div>
 <div style={{display:"flex",alignItems:"center",gap:8*draft.cardGap/100,overflow:"hidden",height:92}}>{[0,1,2,3,4].map(i=><div key={i} style={{flex:"none",height:60*draft.cardSize/100,width:60*aspect*draft.cardSize/100,borderRadius:draft.cardRadius<0?5:draft.cardRadius,background:draft.surface||"#394350",border:i===0?"2px solid "+(draft.accent||"#e52561"):"1px solid #777"}}/>)}</div>
 <div style={{padding:8,background:draft.surface||"#20252c",borderRadius:4}}>Game title <small style={{display:"block",color:draft.secondary||"#a8adb5"}}>Global appearance preview</small></div>
 </div>
 <div style={{display:"flex",gap:8}}>{(["colors","cards","menus"] as const).map(s=><Focusable key={s} style={{...btn,borderBottom:section===s?"2px solid "+(draft.accent||"#e52561"):"2px solid transparent"}} onActivate={()=>{setSection(s);setColorKey(null);}}>{s==="colors"?"Colors":s==="cards"?"Game cards":"Menus"}</Focusable>)}</div>
 {section==="colors"?keys.map(key=><div key={key}><div style={{marginBottom:6}}>{labels[key]}</div><div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
 {["",...palettes[key]].map(c=><Focusable key={c||"default"} onActivate={()=>{setDraft(old=>({...old,[key]:c}));}} style={{width:36,height:32,display:"grid",placeItems:"center",background:c||"#333",color:"#fff",textShadow:"0 1px 3px #000",border:draft[key]===c?"2px solid white":"1px solid #777",borderRadius:4}} aria-label={labels[key]+": "+(c||"Classic default")}>{draft[key]===c?"✓":c?"":"D"}</Focusable>)}
 <Focusable style={{...btn,display:"flex",alignItems:"center",gap:8}} onActivate={()=>setColorKey(old=>old===key?null:key)}><span style={{width:20,height:20,borderRadius:3,background:draft[key]||palettes[key][0],border:"1px solid #888"}}/>Custom color</Focusable></div>{colorKey===key&&<ColorPicker value={draft[key]||palettes[key][0]} onChange={c=>setDraft(old=>({...old,[key]:c}))} onClose={()=>setColorKey(null)}/>}</div>):section==="cards"?<>
 <div>Card shape</div><div style={{display:"flex",flexWrap:"wrap",gap:8}}>{(["default","poster","square","wide"] as const).map(s=><Focusable key={s} style={{...btn,borderBottom:draft.cardShape===s?"2px solid "+(draft.accent||"#e52561"):"2px solid transparent"}} onActivate={()=>setDraft(old=>({...old,cardShape:s}))}>{s}</Focusable>)}</div>
 {([["cardSize","Card size",5],["cardRadius","Corner radius",1],["cardGap","Card spacing",10]] as const).map(([key,label,delta])=><div key={key} style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:8}}><span>{label}</span><div style={{display:"flex",alignItems:"center",gap:8}}><Focusable style={btn} onActivate={()=>step(key,-delta)} aria-label={"Decrease "+label}>−</Focusable><span>{draft[key]<0?"Default":draft[key]+(key==="cardRadius"?" px":"%")}</span><Focusable style={btn} onActivate={()=>step(key,delta)} aria-label={"Increase "+label}>+</Focusable></div></div>)}
 </>:<>
 <div>Menu focus style</div><div style={{display:"flex",gap:8}}>{(["line","full"] as const).map(mode=><Focusable key={mode} style={{...btn,flex:1,border:"1px solid "+(draft.menuFocus===mode?(draft.accent||"#e52561"):"#777")}} onActivate={()=>setDraft(old=>({...old,menuFocus:mode}))}>{draft.menuFocus===mode?"✓ ":""}{mode==="line"?"Animated line":"Full focus"}</Focusable>)}</div>
 <small>Applies to the top tabs and left navigation on Home and Library.</small>
 </>}
 <div style={{display:"flex",gap:10}}><Focusable style={btn} onActivate={()=>{setDraft({...defaults});setColorKey(null);}}>Reset</Focusable><Focusable style={{...btn,background:draft.accent||"#e52561"}} onActivate={()=>{if(!pending&&store.ready)void submit(draft);}}>{pending?"Saving…":"Apply"}</Focusable></div>
 <small>{!store.ready?store.error||"Appearance unavailable":message||(JSON.stringify(applied)!==JSON.stringify(draft)?"Live preview · Apply to save":"Changes apply to all MorphUI pages")}</small>
 </div>;
}
