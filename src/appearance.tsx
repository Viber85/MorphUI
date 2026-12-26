import {useEffect,useState,useRef,type CSSProperties,type ReactNode,type MutableRefObject} from "react";
import {callable} from "@decky/api";
import {showModal} from "@decky/ui";
import {HexInputDialog} from "./HexInputDialog";
import {FiHome,FiSettings,FiDownload,FiCheck} from "react-icons/fi";
import {LuLibrary} from "react-icons/lu";
import type {Point,Direction} from "./navigation";
import type {LibraryGame} from "./steam";
import {ColorPicker} from "./ColorPicker";
import {hexToHSV,hsvToHex,pickerStep,pickerPointer,pickerMove,normalizeSavedColors,MAX_SAVED_COLORS,savedColorOffset,type HSV} from "./colorPickerCore";
import {copyPickerHex,pastePickerHex} from "./clipboard";
import {geometrySliders,sliderStep,sliderAt} from "./appearanceNavigation";

export type Colors={accent:string;background:string;surface:string;primary:string;secondary:string;cardOutline:string;playOutline:string};
export type Appearance=Colors&{cardSize:number;cardShape:"default"|"poster"|"square"|"wide";cardRadius:number;cardOutlineWidth:number;playOutlineWidth:number;cardGap:number;cardGapX:number;cardGapY:number;menuFocus:"line"|"full"};
export const defaults:Appearance={accent:"",background:"",surface:"",primary:"",secondary:"",cardOutline:"",playOutline:"",cardSize:100,cardShape:"default",cardRadius:-1,cardOutlineWidth:1,playOutlineWidth:1,cardGap:100,cardGapX:100,cardGapY:100,menuFocus:"line"};
const keys: (keyof Colors)[]=["accent","background","surface","primary","secondary","cardOutline","playOutline"];
const valid=(v:unknown):v is string=>typeof v==="string"&&(v===""||/^#[0-9a-f]{6}$/i.test(v));
export function normalizeAppearance(raw:unknown):Appearance{
 const result={...defaults};
 if(raw&&typeof raw==="object"){
 const r=raw as Record<string,unknown>;
 for(const key of keys){if(valid(r[key]))result[key]=r[key];}
 for(const [key,min,max] of [["cardSize",80,120],["cardRadius",-1,20],["cardOutlineWidth",0,6],["playOutlineWidth",0,6],["cardGap",50,150]] as const){const v=r[key];if(typeof v==="number"&&Number.isFinite(v))result[key]=Math.max(min,Math.min(max,Math.round(v)));}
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
 if(a.cardOutline)css["--morph-card-outline"]=a.cardOutline;
 if(a.playOutline)css["--morph-play-outline"]=a.playOutline;
 css["--morph-card-outline-width"]=a.cardOutlineWidth+"px";
 css["--morph-play-outline-width"]=a.playOutlineWidth+"px";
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
 secondary:["#a8adb5","#c3c6cb","#93a9c5","#c2b69b","#dddddd"],
 cardOutline:["#e52561","#649cff","#53c99a","#e9ae43","#a58aff"],
 playOutline:["#e52561","#649cff","#53c99a","#e9ae43","#a58aff"]
};
const labels:Record<keyof Colors,string>={accent:"Accent color",background:"Background",surface:"Panels and surfaces",primary:"Primary text",secondary:"Secondary text",cardOutline:"Card outline",playOutline:"Play outline"};
type Control=(p:Point,children:ReactNode,activate:()=>void,label:string,extra?:string)=>ReactNode;
const shapeOptions=["default","poster","square","wide"] as const;
const ink=(hex:string)=>{const [r,g,b]=[1,3,5].map(i=>{const c=parseInt(hex.slice(i,i+2),16)/255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4;});return .2126*r+.7152*g+.0722*b>.179?"#000":"#fff";};
const fallbackColors:Colors={accent:"#e52561",background:"#000000",surface:"#15191c",primary:"#ffffff",secondary:"#a8adb5",cardOutline:"#ffffff",playOutline:"#ffffff"};
type SavedColorResponse={ok:boolean;colors?:string[];reason?:string};
const loadColors=callable<[],SavedColorResponse>("get_saved_colors");
const changeColor=callable<["add"|"remove",string],SavedColorResponse>("update_saved_color");
export type AppearanceInput={nativeInput:()=>boolean;remove:(index:number)=>void;move:(index:number,d:Direction)=>boolean;pointer:(index:number,x:number,y:number)=>void;cancel:()=>void};
export function AppearancePanel({store,games,art,control,onClose,onPicker,onFocus,inputRef}:{store:ReturnType<typeof useAppearance>;games:LibraryGame[];art:(g:LibraryGame)=>ReactNode;control:Control;onClose:()=>void;onPicker:(open:boolean)=>void;onFocus:(index:number)=>void;inputRef:MutableRefObject<AppearanceInput|null>}){
 const panelRef=useRef<HTMLElement|null>(null);
 const [draft,setDraft]=useState(store.value);
 const [message,setMessage]=useState("");
 const [pending,setPending]=useState(false);
 const [pickerState,setPickerState]=useState<{key:keyof Colors;index:number;previous:string}|null>(null);
 const [savedColors,setSavedColors]=useState<string[]>([]);
 const [paletteReady,setPaletteReady]=useState(false),[paletteBusy,setPaletteBusy]=useState(false);
 const [paletteMessage,setPaletteMessage]=useState("");
 const paletteLock=useRef(false);
 const [confirmColor,setConfirmColor]=useState<{color:string;origin:number}|null>(null);
 useEffect(()=>{let active=true;void loadColors().then(r=>{if(!active)return;if(!r.ok)throw Error(r.reason||"Unable to load saved colors");setSavedColors(normalizeSavedColors(r.colors));setPaletteReady(true);}).catch(()=>{if(active)setPaletteMessage("Unable to load saved colors. Reopen Appearance to retry.");});return()=>{active=false;};},[]);
 const [hsv,setHSV]=useState<HSV>({h:0,s:0,v:0});
 const hsvRef=useRef(hsv);
 const pickerRevision=useRef(0);
 const nativeHexOpen=useRef(false);
 const [editing,setEditing]=useState(false);const editingRef=useRef(false);
 const [view,setView]=useState<"home"|"library">("library");
 const saving=useRef(false);
 useEffect(()=>{if(store.ready)setDraft(store.value);},[store.ready]);
 useEffect(()=>{store.setPreview(draft);},[draft]);
 useEffect(()=>()=>store.setPreview(null),[]);
 const edit=(change:(a:Appearance)=>Appearance)=>{if(store.ready&&!saving.current){setDraft(change);setMessage("");}};
 const submit=async()=>{if(!store.ready||saving.current)return;saving.current=true;setPending(true);setMessage("");const ok=await store.apply(draft);saving.current=false;setPending(false);if(ok)setMessage("Changes saved");else setMessage("Unable to save appearance. Please try again.");};
 const button=(index:number,children:ReactNode,action:()=>void,label:string,extra="")=>control({zone:"appearance",index},children,()=>{if(!saving.current)action();},label,extra);
 const sliderValue=(key:typeof geometrySliders[number][0],value:number)=>{edit(old=>normalizeAppearance({...old,[key]:value}));if(key==="playOutlineWidth")setView("home");};
 const updateHSV=(next:HSV)=>{pickerRevision.current++;if(paletteReady)setPaletteMessage("");hsvRef.current=next;setHSV(next);if(pickerState)edit(old=>({...old,[pickerState.key]:hsvToHex(next)}));};
 const toggleEditing=()=>{editingRef.current=!editingRef.current;setEditing(editingRef.current);};
 const updatePalette=async(action:"add"|"remove",color:string)=>{
  if(!paletteReady||paletteLock.current)return;
  paletteLock.current=true;setPaletteBusy(true);setPaletteMessage("Saving…");
  try{
   const result=await changeColor(action,color);
   if(!result.ok)throw Error(result.reason||"Unable to save palette");
   setSavedColors(normalizeSavedColors(result.colors));setPaletteMessage(action==="add"?"Color saved":"Color removed");
  }catch(e){setPaletteMessage(String(e));}
  finally{paletteLock.current=false;setPaletteBusy(false);}
 };
 const saveCurrentColor=()=>{
  const color=hsvToHex(hsvRef.current);
  if(!paletteReady||paletteLock.current)return;
  if(savedColors.includes(color)){setPaletteMessage("Color already saved");return;}
  if(savedColors.length>=MAX_SAVED_COLORS){setPaletteMessage("Palette is full. Remove a color first.");return;}
  void updatePalette("add",color);
 };
 const copyCurrentColor=()=>{
  const color=hsvToHex(hsvRef.current),revision=pickerRevision.current;
  void copyPickerHex(color,panelRef.current?.ownerDocument).then(result=>{
   if(revision!==pickerRevision.current)return;
   setPaletteMessage(result==="system"?"Copied "+color.toUpperCase():result==="internal"?"Copied within MorphUI (system clipboard unavailable)":"Invalid HEX");
  });
 };
 const pasteCurrentColor=()=>{
  const revision=++pickerRevision.current;
  void pastePickerHex(panelRef.current?.ownerDocument).then(result=>{
   if(revision!==pickerRevision.current)return;
   if(result.color){updateHSV(hexToHSV(result.color));setPaletteMessage("Pasted "+result.color.toUpperCase()+(result.source==="internal"?" from MorphUI clipboard":""));}
   else setPaletteMessage(result.source==="invalid"?"Clipboard does not contain a valid HEX color.":"Clipboard unavailable. Select the HEX field to enter it manually.");
  });
 };
 const editHex=()=>{
  if(nativeHexOpen.current||!pickerState)return;
  ++pickerRevision.current;
  nativeHexOpen.current=true;
  let closed=false;
  const restore=()=>{if(closed)return;closed=true;nativeHexOpen.current=false;onFocus(89);};
  try{
   const modal=showModal(<HexInputDialog initial={hsvToHex(hsvRef.current)} onApply={value=>{updateHSV(hexToHSV(value));setPaletteMessage("HEX color updated");modal.Close();restore();}} onCancel={()=>{modal.Close();restore();}}/>);
   void modal.ClosedPromise?.then(restore,restore);
  }catch{restore();setPaletteMessage("Unable to open the Steam keyboard. Use Paste or the color picker.");}
 };
 const requestRemove=(color:string,origin:number)=>{
  if(!paletteReady||paletteLock.current||!savedColors.includes(color))return;
  setConfirmColor({color,origin});onFocus(88);
 };
 const keepColor=()=>{if(!confirmColor)return;const origin=confirmColor.origin;setConfirmColor(null);onFocus(origin);};
 const removeColor=()=>{if(!confirmColor)return;const color=confirmColor.color;setConfirmColor(null);onFocus(85);void updatePalette("remove",color);};
 const closePicker=(cancel=false)=>{
  if(!pickerState||nativeHexOpen.current)return;
  if(confirmColor){keepColor();return;}
  if(cancel)setDraft(old=>({...old,[pickerState.key]:pickerState.previous}));
  pickerRevision.current++;setPickerState(null);editingRef.current=false;setEditing(false);onPicker(false);onFocus(pickerState.index);
 };
 const picker=(key:keyof Colors,index:number)=>{
  if(!store.ready||saving.current)return;
  if(paletteReady)setPaletteMessage("");
  pickerRevision.current++;
  const previous=draft[key],next=hexToHSV(previous||fallbackColors[key]);
  hsvRef.current=next;setHSV(next);editingRef.current=true;setEditing(true);
  setPickerState({key,index,previous});onPicker(true);onFocus(80);
  if(key==="playOutline")setView("home");
 };
 inputRef.current={
  nativeInput:()=>nativeHexOpen.current,
  remove:index=>{if(pickerState&&!confirmColor){const color=savedColors[savedColorOffset(index)];if(color)requestRemove(color,index);}},
  move:(index,d)=>{
   if(pickerState){
    if(confirmColor){const target=pickerMove(index,d,false,savedColors.length,true);if(target!==null)onFocus(target);return true;}
    if((index===80&&editingRef.current)||(index===81&&(d==="left"||d==="right")))updateHSV(pickerStep(hsvRef.current,index,d));
    else {const target=pickerMove(index,d,editingRef.current,savedColors.length);if(target!==null)onFocus(target);}
    return true;
   }
   const slider=geometrySliders.find(row=>row[5]===index);
   if(slider&&(d==="left"||d==="right")){const [key,,min,max,step]=slider;edit(old=>({...old,[key]:sliderStep(old[key],min,max,step,d)}));if(key==="playOutlineWidth")setView("home");return true;}
   return false;
  },
  pointer:(index,x,y)=>{
   if(pickerState&&!confirmColor&&(index===80||index===81)){updateHSV(pickerPointer(hsvRef.current,index,x,y));return;}
   const slider=geometrySliders.find(row=>row[5]===index);
   if(slider){const [key,,min,max,step]=slider;sliderValue(key,sliderAt(x,min,max,step));}
  },
  cancel:()=>closePicker(true)
 };
 useEffect(()=>()=>{pickerRevision.current++;inputRef.current=null;onPicker(false);},[]);
 const aspect=draft.cardShape==="square"?1:draft.cardShape==="wide"?16/9:2/3;
 const previewGames=games.slice(0,view==="library"?14:7);
 const previewStyle={...appearanceStyle(draft),"--preview-aspect":String(aspect),"--preview-scale":String(draft.cardSize/100),"--preview-gap-x":String(draft.cardGapX/100),"--preview-gap-y":String(draft.cardGapY/100),"--preview-radius":(draft.cardRadius<0?5:draft.cardRadius)+"px"} as CSSProperties;
 const modeSample=(mode:"line"|"full")=><div className={"morph-appearance-menu-sample "+mode}><div><FiHome/> Home</div><div><LuLibrary/> Library</div><div className="morph-appearance-menu-tabs"><span>All games</span><span>Installed</span></div></div>;
 return <section ref={panelRef} className="morph-integration-page morph-appearance-page" aria-label="Appearance" style={{"--editor-accent-ink":ink(draft.accent||fallbackColors.accent)} as CSSProperties}>
  <header className="morph-appearance-header"><h1>Appearance</h1>{(!store.ready||message||pending)&&<span role="status">{pending?"Saving…":message||store.error||"Loading appearance…"}</span>}</header>
  <div className="morph-appearance-workspace">
   <div className="morph-appearance-left">
    <section className="morph-appearance-colors"><h2>Colors</h2>{keys.map((key,row)=><div className="morph-appearance-color-row" key={key}><span>{labels[key]}</span><div className="morph-appearance-swatches">
      {["",...palettes[key]].map((c,i)=>button((row<5?row*8:64+(row-5)*8)+i,<>{draft[key]===c?<FiCheck/>:!c?"D":null}</>,()=>{edit(old=>({...old,[key]:c}));if(key==="playOutline")setView("home");},labels[key]+": "+(c||"Classic default")+(draft[key]===c?" (selected)":""),"morph-appearance-swatch"+(draft[key]===c?" chosen":"")+" "+(c?"":"default-swatch"))).map((node,i)=><div key={i} style={{"--swatch":(["",...palettes[key]][i]||fallbackColors[key]),"--swatch-ink":ink(["",...palettes[key]][i]||fallbackColors[key])} as CSSProperties}>{node}</div>)}
      {button((row<5?row*8:64+(row-5)*8)+palettes[key].length+1,<><span className="morph-appearance-custom-sample" style={{background:draft[key]||fallbackColors[key]}}/>Customize</>,()=>picker(key,(row<5?row*8:64+(row-5)*8)+palettes[key].length+1),labels[key]+": Customize","morph-appearance-custom"+(draft[key]&&!palettes[key].includes(draft[key])?" chosen":""))}
    </div></div>)}</section>
    <section className="morph-appearance-cards"><h2>Game cards</h2><div className="morph-appearance-shape-row"><span>Card shape</span><div>{shapeOptions.map((s,i)=>button(40+i,<><span className={"morph-appearance-shape-icon "+s}/><span>{s[0].toUpperCase()+s.slice(1)}</span>{draft.cardShape===s&&<FiCheck className="morph-appearance-shape-check"/>}</>,()=>edit(old=>({...old,cardShape:s})),"Card shape: "+s+(draft.cardShape===s?" (selected)":""),"morph-appearance-shape"+(draft.cardShape===s?" chosen":"")))}</div></div>
    {geometrySliders.map(([key,label,min,max,delta,index])=><div className="morph-appearance-slider-row" key={key}><div><span>{label}</span><strong>{draft[key]<0?"Default":(key==="cardOutlineWidth"||key==="playOutlineWidth")&&draft[key]===0?"Off":draft[key]+(key==="cardRadius"||key.endsWith("Width")?" px":"%")}</strong></div>{button(index,<input className="morph-appearance-range" type="range" min={min} max={max} step={delta} value={draft[key]} tabIndex={-1} aria-label={label} disabled={!store.ready||pending} style={{"--range-fill":((draft[key]-min)/(max-min)*100)+"%"} as CSSProperties} onChange={e=>sliderValue(key,Number(e.currentTarget.value))} onPointerDown={e=>e.stopPropagation()} onClick={e=>e.stopPropagation()}/>,()=>{},label,"morph-appearance-slider-control")}</div>)}</section>
   </div>
   <div className="morph-appearance-right">
    <section className="morph-appearance-preview-section"><h2>Classic <small>· Live preview</small></h2>
     <div className="morph-appearance-preview" style={previewStyle} data-preview-focus={draft.menuFocus} data-preview-view={view} data-preview-shape={draft.cardShape}>
      <div className="morph-appearance-preview-nav">{button(50,<><FiHome/> Home</>,()=>setView("home"),"Preview Home",view==="home"?"chosen":"")}{button(51,<><LuLibrary/> Library</>,()=>setView("library"),"Preview Library",view==="library"?"chosen":"")}</div>
      <div className="morph-appearance-preview-body"><div className="morph-appearance-mini-rail"><span className={view==="home"?"chosen":""}><FiHome/></span><span className={view==="library"?"chosen":""}><LuLibrary/></span><span><FiDownload/></span><span><FiSettings/></span></div>
       <div className="morph-appearance-preview-content">{view==="library"&&<div className="morph-appearance-preview-caption">Library <small>{games.length} games</small></div>}<div className="morph-appearance-preview-grid">{previewGames.map((g,i)=><div key={g.id+":"+i} className={"morph-appearance-preview-cover"+(i===0?" chosen":"")}>{art(g)}<span>{g.title}</span></div>)}{!previewGames.length&&<p>No games available for preview.</p>}</div>
       {view==="home"&&previewGames[0]&&<div className="morph-appearance-preview-detail"><strong>{previewGames[0].title}</strong><small>{previewGames[0].provider==="gog"?"GOG":previewGames[0].provider==="epic"?"Epic":previewGames[0].nonSteam?"Non-Steam":"Steam"}</small><span className="morph-preview-play">Play</span></div>}</div>
      </div>
     </div>
    </section>
    <section className="morph-appearance-menus"><h2>Menus</h2><p>Menu focus style for top tabs and left navigation.</p><div className="morph-appearance-menu-options">{(["line","full"] as const).map((mode,i)=>button(52+i,<>{modeSample(mode)}<span>{draft.menuFocus===mode?<FiCheck/>:null}{mode==="line"?"Animated line":"Full focus"}</span></>,()=>edit(old=>({...old,menuFocus:mode})),mode==="line"?"Animated line":"Full focus","morph-appearance-menu-option"+(draft.menuFocus===mode?" chosen":"")))}</div></section>
   </div>
  </div>
  <footer className="morph-appearance-footer">{button(54,"Reset to defaults",()=>edit(()=>({...defaults})),"Reset to defaults","morph-appearance-action")}<div/>{button(55,"Cancel",onClose,"Cancel","morph-appearance-action")}{button(56,pending?"Saving…":"Apply changes",()=>void submit(),"Apply changes","morph-appearance-action primary"+(!store.ready?" unavailable":""))}<span className="morph-appearance-hints"><b>A</b> Select <b>B</b> Back</span></footer>
  {pickerState&&<ColorPicker state={hsv} editing={editing} title={labels[pickerState.key]} button={button} onToggle={toggleEditing} onClose={()=>closePicker()} onCancel={()=>closePicker(true)} colors={savedColors} ready={paletteReady} busy={paletteBusy} status={paletteMessage} onSave={saveCurrentColor} onCopy={copyCurrentColor} onPaste={pasteCurrentColor} onEdit={editHex} onSelect={color=>updateHSV(hexToHSV(color))} onRemove={()=>requestRemove(hsvToHex(hsvRef.current),86)} confirmColor={confirmColor?.color??null} onConfirmRemove={removeColor} onKeep={keepColor}/>}
 </section>;
}
