import {useEffect,useState,useRef,type CSSProperties,type ReactNode} from "react";
import {callable} from "@decky/api";
import {ConfirmModal,showModal} from "@decky/ui";
import {FiHome,FiSettings,FiDownload,FiCheck} from "react-icons/fi";
import {LuLibrary} from "react-icons/lu";
import type {Point} from "./navigation";
import type {LibraryGame} from "./steam";
import {ColorPicker} from "./ColorPicker";

export type Colors={accent:string;background:string;surface:string;primary:string;secondary:string};
export type Appearance=Colors&{cardSize:number;cardShape:"default"|"poster"|"square"|"wide";cardRadius:number;cardGap:number;cardGapX:number;cardGapY:number;menuFocus:"line"|"full"};
export const defaults:Appearance={accent:"",background:"",surface:"",primary:"",secondary:"",cardSize:100,cardShape:"default",cardRadius:-1,cardGap:100,cardGapX:100,cardGapY:100,menuFocus:"line"};
const keys: (keyof Colors)[]=["accent","background","surface","primary","secondary"];
const valid=(v:unknown):v is string=>typeof v==="string"&&(v===""||/^#[0-9a-f]{6}$/i.test(v));
export function normalizeAppearance(raw:unknown):Appearance{
 const result={...defaults};
 if(raw&&typeof raw==="object"){
 const r=raw as Record<string,unknown>;
 for(const key of keys){if(valid(r[key]))result[key]=r[key];}
 for(const [key,min,max] of [["cardSize",80,120],["cardRadius",-1,20],["cardGap",50,150]] as const){const v=r[key];if(typeof v==="number"&&Number.isFinite(v))result[key]=Math.max(min,Math.min(max,Math.round(v)));}
 for(const key of ["cardGapX","cardGapY"] as const){const v=r[key];result[key]=typeof v==="number"&&Number.isFinite(v)?Math.max(0,Math.min(150,Math.round(v))):result.cardGap;}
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
 css["--morph-card-gap-scale"]=String(a.cardGapX/100);
 css["--morph-card-gap-x"]=String(a.cardGapX/100);
 css["--morph-card-gap-y"]=String(a.cardGapY/100);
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
type Control=(p:Point,children:ReactNode,activate:()=>void,label:string,extra?:string)=>ReactNode;
const shapeOptions=["default","poster","square","wide"] as const;
const ink=(hex:string)=>{const [r,g,b]=[1,3,5].map(i=>{const c=parseInt(hex.slice(i,i+2),16)/255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4;});return .2126*r+.7152*g+.0722*b>.179?"#000":"#fff";};
const fallbackColors:Colors={accent:"#e52561",background:"#000000",surface:"#15191c",primary:"#ffffff",secondary:"#a8adb5"};
export function AppearancePanel({store,games,art,control,onClose,onPicker,onFocus}:{store:ReturnType<typeof useAppearance>;games:LibraryGame[];art:(g:LibraryGame)=>ReactNode;control:Control;onClose:()=>void;onPicker:(open:boolean)=>void;onFocus:(index:number)=>void}){
 const [draft,setDraft]=useState(store.value);
 const [message,setMessage]=useState("");
 const [pending,setPending]=useState(false);
 const [view,setView]=useState<"home"|"library">("library");
 const saving=useRef(false);
 useEffect(()=>{if(store.ready)setDraft(store.value);},[store.ready]);
 useEffect(()=>{store.setPreview(draft);},[draft]);
 useEffect(()=>()=>store.setPreview(null),[]);
 const edit=(change:(a:Appearance)=>Appearance)=>{if(store.ready&&!saving.current){setDraft(change);setMessage("");}};
 const submit=async()=>{if(!store.ready||saving.current)return;saving.current=true;setPending(true);setMessage("");const ok=await store.apply(draft);saving.current=false;setPending(false);if(ok)setMessage("Changes saved");else setMessage("Unable to save appearance. Please try again.");};
 const button=(index:number,children:ReactNode,action:()=>void,label:string,extra="")=>control({zone:"appearance",index},children,()=>{if(!saving.current)action();},label,extra);
 const sliderValue=(key:"cardSize"|"cardRadius"|"cardGapX"|"cardGapY",value:number)=>edit(old=>normalizeAppearance({...old,[key]:value}));
 const picker=(key:keyof Colors,index:number)=>{
  if(!store.ready)return;
  const previous=draft[key];onPicker(true);
  let closed=false;
  const close=(cancel=false)=>{if(closed)return;closed=true;if(cancel)setDraft(old=>({...old,[key]:previous}));onPicker(false);modal.Close();onFocus(index);};
  const modal=showModal(<ConfirmModal strTitle={labels[key]} strOKButtonText="Done" onOK={()=>close()} onCancel={()=>close(true)}><ColorPicker value={previous||fallbackColors[key]} onChange={c=>setDraft(old=>({...old,[key]:c}))} onClose={()=>close()} onCancel={()=>close(true)}/></ConfirmModal>);
 };
 const aspect=draft.cardShape==="square"?1:draft.cardShape==="wide"?16/9:2/3;
 const previewGames=games.slice(0,view==="library"?14:7);
 const previewStyle={...appearanceStyle(draft),"--preview-aspect":String(aspect),"--preview-scale":String(draft.cardSize/100),"--preview-gap-x":String(draft.cardGapX/100),"--preview-gap-y":String(draft.cardGapY/100),"--preview-radius":(draft.cardRadius<0?5:draft.cardRadius)+"px"} as CSSProperties;
 const modeSample=(mode:"line"|"full")=><div className={"morph-appearance-menu-sample "+mode}><div><FiHome/> Home</div><div><LuLibrary/> Library</div><div className="morph-appearance-menu-tabs"><span>All games</span><span>Installed</span></div></div>;
 return <section className="morph-integration-page morph-appearance-page" aria-label="Appearance" style={{"--editor-accent-ink":ink(draft.accent||fallbackColors.accent)} as CSSProperties}>
  <header className="morph-appearance-header"><h1>Appearance</h1>{(!store.ready||message||pending)&&<span role="status">{pending?"Saving…":message||store.error||"Loading appearance…"}</span>}</header>
  <div className="morph-appearance-workspace">
   <div className="morph-appearance-left">
    <section className="morph-appearance-colors"><h2>Colors</h2>{keys.map((key,row)=><div className="morph-appearance-color-row" key={key}><span>{labels[key]}</span><div className="morph-appearance-swatches">
      {["",...palettes[key]].map((c,i)=>button(row*8+i,<>{draft[key]===c?<FiCheck/>:!c?"D":null}</>,()=>edit(old=>({...old,[key]:c})),labels[key]+": "+(c||"Classic default")+(draft[key]===c?" (selected)":""),"morph-appearance-swatch"+(draft[key]===c?" chosen":"")+" "+(c?"":"default-swatch"))).map((node,i)=><div key={i} style={{"--swatch":(["",...palettes[key]][i]||fallbackColors[key]),"--swatch-ink":ink(["",...palettes[key]][i]||fallbackColors[key])} as CSSProperties}>{node}</div>)}
      {button(row*8+palettes[key].length+1,<><span className="morph-appearance-custom-sample" style={{background:draft[key]||fallbackColors[key]}}/>Customize</>,()=>picker(key,row*8+palettes[key].length+1),labels[key]+": Customize","morph-appearance-custom"+(draft[key]&&!palettes[key].includes(draft[key])?" chosen":""))}
    </div></div>)}</section>
    <section className="morph-appearance-cards"><h2>Game cards</h2><div className="morph-appearance-shape-row"><span>Card shape</span><div>{shapeOptions.map((s,i)=>button(40+i,<><span className={"morph-appearance-shape-icon "+s}/><span>{s[0].toUpperCase()+s.slice(1)}</span>{draft.cardShape===s&&<FiCheck className="morph-appearance-shape-check"/>}</>,()=>edit(old=>({...old,cardShape:s})),"Card shape: "+s+(draft.cardShape===s?" (selected)":""),"morph-appearance-shape"+(draft.cardShape===s?" chosen":"")))}</div></div>
    {([["cardSize","Card size",80,120,5,44],["cardRadius","Corner radius",-1,20,1,46],["cardGapX","Horizontal spacing",0,150,5,48],["cardGapY","Vertical spacing",0,150,5,57]] as const).map(([key,label,min,max,delta,index])=><div className="morph-appearance-slider-row" key={key}><div><span>{label}</span><strong>{draft[key]<0?"Default":draft[key]+(key==="cardRadius"?" px":"%")}</strong></div>{button(index,<input className="morph-appearance-range" type="range" min={min} max={max} step={delta} value={draft[key]} tabIndex={-1} aria-label={label} disabled={!store.ready||pending} style={{"--range-fill":((draft[key]-min)/(max-min)*100)+"%"} as CSSProperties} onChange={e=>sliderValue(key,Number(e.currentTarget.value))} onPointerDown={e=>e.stopPropagation()} onClick={e=>e.stopPropagation()}/>,()=>{},label,"morph-appearance-slider-control")}</div>)}</section>
   </div>
   <div className="morph-appearance-right">
    <section className="morph-appearance-preview-section"><h2>Classic <small>· Live preview</small></h2>
     <div className="morph-appearance-preview" style={previewStyle} data-preview-focus={draft.menuFocus} data-preview-view={view} data-preview-shape={draft.cardShape}>
      <div className="morph-appearance-preview-nav">{button(50,<><FiHome/> Home</>,()=>setView("home"),"Preview Home",view==="home"?"chosen":"")}{button(51,<><LuLibrary/> Library</>,()=>setView("library"),"Preview Library",view==="library"?"chosen":"")}</div>
      <div className="morph-appearance-preview-body"><div className="morph-appearance-mini-rail"><span className={view==="home"?"chosen":""}><FiHome/></span><span className={view==="library"?"chosen":""}><LuLibrary/></span><span><FiDownload/></span><span><FiSettings/></span></div>
       <div className="morph-appearance-preview-content">{view==="library"&&<div className="morph-appearance-preview-caption">Library <small>{games.length} games</small></div>}<div className="morph-appearance-preview-grid">{previewGames.map((g,i)=><div key={g.id+":"+i} className={"morph-appearance-preview-cover"+(i===0?" chosen":"")}>{art(g)}<span>{g.title}</span></div>)}{!previewGames.length&&<p>No games available for preview.</p>}</div>
       {view==="home"&&previewGames[0]&&<div className="morph-appearance-preview-detail"><strong>{previewGames[0].title}</strong><small>{previewGames[0].provider==="gog"?"GOG":previewGames[0].provider==="epic"?"Epic":previewGames[0].nonSteam?"Non-Steam":"Steam"}</small><span>Play</span></div>}</div>
      </div>
     </div>
    </section>
    <section className="morph-appearance-menus"><h2>Menus</h2><p>Menu focus style for top tabs and left navigation.</p><div className="morph-appearance-menu-options">{(["line","full"] as const).map((mode,i)=>button(52+i,<>{modeSample(mode)}<span>{draft.menuFocus===mode?<FiCheck/>:null}{mode==="line"?"Animated line":"Full focus"}</span></>,()=>edit(old=>({...old,menuFocus:mode})),mode==="line"?"Animated line":"Full focus","morph-appearance-menu-option"+(draft.menuFocus===mode?" chosen":"")))}</div></section>
   </div>
  </div>
  <footer className="morph-appearance-footer">{button(54,"Reset to defaults",()=>edit(()=>({...defaults})),"Reset to defaults","morph-appearance-action")}<div/>{button(55,"Cancel",onClose,"Cancel","morph-appearance-action")}{button(56,pending?"Saving…":"Apply changes",()=>void submit(),"Apply changes","morph-appearance-action primary"+(!store.ready?" unavailable":""))}<span className="morph-appearance-hints"><b>A</b> Select <b>B</b> Back</span></footer>
 </section>;
}
