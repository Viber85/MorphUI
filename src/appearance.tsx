import {MotionPreview} from "./MotionPreview";
import {profiles,fields,initial,choices,presets,start,type Motion} from "./motionCore";
import {useEffect,useState,useRef,type CSSProperties,type ReactNode,type MutableRefObject} from "react";
import {callable} from "@decky/api";
import {showModal} from "@decky/ui";
import {HexInputDialog} from "./HexInputDialog";
import {FiHome,FiCheck,FiChevronDown,FiChevronRight,FiMaximize2,FiMinimize2,FiLayout,FiSliders,FiImage,FiMenu,FiDroplet} from "react-icons/fi";
import {LuLibrary} from "react-icons/lu";
import type {Point,Direction} from "./navigation";
import type {LibraryGame} from "./steam";
import {ColorPicker} from "./ColorPicker";
import {hexToHSV,hsvToHex,pickerStep,pickerPointer,pickerMove,normalizeSavedColors,MAX_SAVED_COLORS,savedColorOffset,type HSV} from "./colorPickerCore";
import {copyPickerHex,pastePickerHex} from "./clipboard";
import {colorRows,geometrySliders,sliderStep,sliderAt} from "./appearanceNavigation";
import {appearanceEditorMove,sectionIndex,layoutIndex,expandPreviewIndex,type EditorSection} from "./appearanceEditorNavigation";
import {FooterButton} from "./components/FooterButton";
import {LayoutThumbnail} from "./layouts/LayoutThumbnail";

import {createProfileRequests} from "./layouts/profileRequestCore";
import {defaults,keys,normalizeAppearance,splitAppearance,libraryAppearanceFrom,type Appearance,type Colors,type GlobalAppearance} from "./appearanceCore";
export {appearanceStyle,normalizeAppearance,defaults} from "./appearanceCore";
export type {Appearance,Colors} from "./appearanceCore";
import type {AppearancePreviewProps,PreviewGameDetails} from "./layouts/appearancePreviewTypes";
import type {ComponentType} from "react";
import type {HomeLayoutId} from "./layouts/homeLayoutRegistry";

const layoutDefaults=(id?:string|null)=>({...defaults,...(id==="ribbon"?{cardOutlineWidth:3,playOutlineWidth:2}:id==="coverflow"?{cardOutlineWidth:4}:id==="immersive"?{playOutlineWidth:3}:{})});
const load=callable<[string],{ok:boolean;appearance?:Appearance;reason?:string}>("get_appearance");
const save=callable<[Appearance,string],{ok:boolean;appearance?:Appearance;reason?:string}>("save_appearance");
export function useAppearance(layoutId:string|null="classic",revision=0){
 const [stored,setStored]=useState<{id:string;value:Appearance}|null>(null);
 const [pendingPreview,setPendingPreview]=useState<{id:string;value:Appearance}|null>(null);
 const [busy,setBusy]=useState(false),[error,setError]=useState("");
 const requests=useRef(createProfileRequests()),generation=useRef(0),lock=useRef(false);
 const ready=!!layoutId&&stored?.id===layoutId;
 const value=ready?stored!.value:defaults;
 const preview=ready&&pendingPreview?.id===layoutId?pendingPreview.value:null;
 const setPreview=(next:Appearance|null)=>setPendingPreview(next&&layoutId?{id:layoutId,value:next}:null);
 useEffect(()=>{
  const token=requests.current.begin();generation.current=token;
  setStored(null);setPendingPreview(null);setError("");setBusy(false);lock.current=false;
  if(layoutId)void load(layoutId).then(r=>{if(!requests.current.current(token))return;if(!r.ok)throw Error(r.reason||"Appearance unavailable");setStored({id:layoutId,value:normalizeAppearance(r.appearance)});}).catch(e=>{if(requests.current.current(token))setError(String(e));});
  return()=>requests.current.cancel(token);
 },[layoutId,revision]);
 const apply=async(next:Appearance)=>{
  if(!layoutId||!ready||lock.current)return false;
  const token=generation.current;
  if(!requests.current.current(token))return false;
  lock.current=true;setBusy(true);setError("");
  try{const r=await save(normalizeAppearance(next),layoutId);if(!requests.current.current(token))return false;if(!r.ok)throw Error(r.reason||"Unable to save appearance");setStored({id:layoutId,value:normalizeAppearance(r.appearance)});return true;}catch(e){if(requests.current.current(token))setError(String(e));return false;}finally{if(requests.current.current(token)){lock.current=false;setBusy(false);}}
 };
 return {layoutId,value,preview,setPreview,ready,busy,error,apply};
}
const palettes:Record<keyof Colors,string[]>={
 accent:["#e52561","#649cff","#53c99a","#e9ae43","#a58aff","#eeeeee"],
 background:["#000000","#101116","#182536","#292929","#262035"],
 surface:["#15191c","#20252c","#29384a","#353535","#39304c"],
 primary:["#ffffff","#dedede","#b7c8e0","#e7d8b8","#a8adb5"],
 secondary:["#a8adb5","#c3c6cb","#93a9c5","#c2b69b","#dddddd"],
 cardOutline:["#e52561","#649cff","#53c99a","#e9ae43","#a58aff"],
 playOutline:["#e52561","#649cff","#53c99a","#e9ae43","#a58aff"],
 statsColor:["#000000","#20252c","#29384a","#353535","#39304c"],
 screenshotOutline:["#ffffff","#e52561","#649cff","#53c99a","#e9ae43"],
 detailOutline:["#ffffff","#e52561","#649cff","#53c99a","#e9ae43"],
 buttonOutline:["#ffffff","#e52561","#649cff","#53c99a","#e9ae43"]
};
const labels:Record<keyof Colors,string>={accent:"Accent color",background:"Background",surface:"Panels and surfaces",primary:"Primary text",secondary:"Secondary text",cardOutline:"Card outline",playOutline:"Play outline",statsColor:"Details panel color",screenshotOutline:"Screenshot outline",detailOutline:"Details outline",buttonOutline:"Button focus outline"};
type Control=(p:Point,children:ReactNode,activate:()=>void,label:string,extra?:string,onFocus?:()=>void)=>ReactNode;
const shapeOptions=["default","poster","square","wide"] as const;
const ink=(hex:string)=>{const [r,g,b]=[1,3,5].map(i=>{const c=parseInt(hex.slice(i,i+2),16)/255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4;});return .2126*r+.7152*g+.0722*b>.179?"#000":"#fff";};
const fallbackColors:Colors={accent:"#e52561",background:"#000000",surface:"#15191c",primary:"#ffffff",secondary:"#a8adb5",cardOutline:"#ffffff",playOutline:"#ffffff",statsColor:"#20252c",screenshotOutline:"#ffffff",detailOutline:"#6a7078",buttonOutline:"#e52561"};
const sectionHelp:Record<EditorSection,string>={motion:"Switch Home or Library to edit independent animation settings. Left and right adjust values. X saves both profiles.",layout:"Browse real previews of the available Home layouts.",colors:"Customize accent, background, surfaces, text and outlines across layouts.",cards:"Adjust the shape, size, corners, outlines and spacing of this layout.",panels:"Customize the details panel background, outer border and screenshot frames globally.",menus:"Choose the top and sidebar menu focus style and the global secondary button focus border."};
const editorSectionsByIndex:Record<number,EditorSection>={140:"layout",141:"colors",142:"cards",143:"panels",144:"menus",145:"motion"};
const colorHelp:Record<keyof Colors,string>={accent:"Highlights selected menus, actions and progress indicators.",background:"Changes the main screen background.",surface:"Changes the color of cards and panel surfaces.",primary:"Changes main titles, labels and Play button text.",secondary:"Changes descriptions, subtitles and secondary labels.",cardOutline:"Changes the outline color of the focused game card.",playOutline:"Changes the outline color of the Play or Install action.",statsColor:"Changes the shared background of the details panel in every Home layout.",screenshotOutline:"Changes the border color around screenshot previews.",detailOutline:"Changes the outer details panel border in all Home layouts.",buttonOutline:"Changes the focus outline of secondary buttons globally. Menus, cards and Play keep their own styles."};
const sliderHelp:Record<typeof geometrySliders[number][0],string>={cardSize:"Scales the game cards in this Home layout.",cardRadius:"Changes the roundness of the card corners.",cardOutlineWidth:"Changes the thickness of the focused card outline. Zero disables it.",playOutlineWidth:"Changes the thickness of the Play / Install outline.",cardGapX:"Changes the horizontal gap between game cards.",cardGapY:"Changes the vertical spacing between content rows.",cardSkew:"Skews the card frame from −15° to +15°. Focus follows the frame; artwork and buttons remain upright.",statsOpacity:"Changes the entire details panel background transparency, not its text.",screenshotOutlineWidth:"Changes the thickness of the screenshot border. Zero disables it.",detailOutlineWidth:"Changes the outer details panel border across all Home layouts. Zero hides it.",buttonOutlineWidth:"Changes the secondary button focus border. Zero hides the border but keeps a focus highlight."};
type SavedColorResponse={ok:boolean;colors?:string[];reason?:string};
const loadColors=callable<[],SavedColorResponse>("get_saved_colors");
const changeColor=callable<["add"|"remove",string],SavedColorResponse>("update_saved_color");
export type AppearanceInput={applyChanges:()=>void;destination:(p:Point,d:Direction)=>Point|null;togglePreview:()=>void;isExpanded:()=>boolean;nativeInput:()=>boolean;remove:(index:number)=>void;move:(index:number,d:Direction)=>boolean;pointer:(index:number,x:number,y:number)=>void;cancel:()=>void};
export function AppearancePanel({store,games,homeGames,art,control,onClose,onPicker,onFocus,inputRef,Preview,layoutChoice,libraryAppearance,onApply,mediaImage,mediaImages,previewDetails}:{homeGames?:readonly LibraryGame[];mediaImage?:string;mediaImages?:readonly string[];previewDetails?:PreviewGameDetails;layoutChoice?:{active:HomeLayoutId;selected:HomeLayoutId;options:{id:HomeLayoutId;label:string;description:string;preview:ComponentType<AppearancePreviewProps>}[];busy:boolean;error:string;select:(id:HomeLayoutId)=>void};libraryAppearance:Appearance;onApply:(next:Appearance)=>Promise<boolean>;Preview:ComponentType<AppearancePreviewProps>;store:ReturnType<typeof useAppearance>;games:LibraryGame[];art:(g:LibraryGame,shape:Appearance["cardShape"])=>ReactNode;control:Control;onClose:()=>void;onPicker:(open:boolean)=>void;onFocus:(index:number)=>void;inputRef:MutableRefObject<AppearanceInput|null>}){
 const panelRef=useRef<HTMLElement|null>(null);
 const [draft,setDraft]=useState(store.value);
 const draftRef=useRef(draft);draftRef.current=draft;
 const draftOwner=useRef(store.layoutId);
 const drafts=useRef(new Map<string,Appearance>());
 const globalDraft=useRef<GlobalAppearance|null>(null);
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
 const [view,setView]=useState<"home"|"library">("home");
 const [section,setSection]=useState<EditorSection|null>(layoutChoice?"layout":"colors");
 const [expanded,setExpanded]=useState(false);
 const [help,setHelp]=useState({title:"Home layout",description:"Browse the layouts to preview them. Apply changes makes your choice permanent."});
 const saving=useRef(false);
 useEffect(()=>{if(store.ready&&store.layoutId){const restored=drafts.current.get(store.layoutId)??store.value;const next={...restored,...(globalDraft.current??splitAppearance(store.value).global)};draftOwner.current=store.layoutId;draftRef.current=next;setDraft(next);}},[store.ready,store.layoutId]);
 useEffect(()=>{if(store.ready&&store.layoutId){store.setPreview(draftRef.current);}},[draft,store.ready,store.layoutId]);
 useEffect(()=>()=>store.setPreview(null),[]);
 const edit=(change:(a:Appearance)=>Appearance)=>{if(store.ready&&draftOwner.current===store.layoutId&&!saving.current){const next=change(draftRef.current);draftRef.current=next;setDraft(next);if(store.layoutId)drafts.current.set(store.layoutId,next);globalDraft.current=splitAppearance(next).global;setMessage("");}};
 const motion=draft.motion?.[view]??initial;
 const [autoMotion,setAutoMotion]=useState(true);
 const [replay,setReplay]=useState(0);
 const [transition,setTransition]=useState(0);
 const [preset,setPreset]=useState({home:5,library:0});
 const presetNames=Object.keys(presets);
 const setMotion=(patch:Partial<Motion>)=>edit(old=>{
  const pair=profiles(old.motion);
  pair[view]={...pair[view],...patch};
  return {...old,motion:pair};
 });
 const adjustMotion=(i:number,dir:number,ratio?:number)=>{
  const field=fields[i-start];if(!field)return false;
  const [k,,lo,hi,step]=field,v=draftRef.current.motion?.[view]?.[k]??initial[k],list=choices(k,view);
  const next=typeof v==="boolean"?!v:list?(v+dir+list.length)%list.length:
   ratio===undefined?Math.min(hi!,Math.max(lo!,v+dir*step!)):sliderAt(ratio,lo!,hi!,step!);
  setMotion({enabled:true,[k]:next});
  return true;
 };
 const submit=async()=>{
  if(pickerState||nativeHexOpen.current||!store.ready||store.busy||draftOwner.current!==store.layoutId||saving.current||layoutChoice?.busy)return;
  saving.current=true;setPending(true);setMessage("");
  try{
   const ok=await onApply(draft);
   if(ok)setMessage("Changes saved");
   else setMessage("Unable to apply all changes. Please try again.");
  }catch{setMessage("Unable to apply all changes. Please try again.");}
  finally{saving.current=false;setPending(false);}
 };
 const chooseLayout=(id:HomeLayoutId)=>{
  if(!layoutChoice||layoutChoice.busy||saving.current||id===layoutChoice.selected)return;
  if(store.ready&&store.layoutId&&draftOwner.current===store.layoutId){drafts.current.set(store.layoutId,draftRef.current);globalDraft.current=splitAppearance(draftRef.current).global;}
  const next={...(drafts.current.get(id)??layoutDefaults(id)),...(globalDraft.current??splitAppearance(draftRef.current).global)};
  draftOwner.current=id;draftRef.current=next;setDraft(next);setView("home");setMessage("");layoutChoice.select(id);
 };
 const optionHelp=(index:number,label:string)=>{
  if(index>=3090)return {title:label,description:"Editing "+(view==="home"?"Home":"Library")+" only. Use left / right to adjust. X saves both profiles."};
  const color=keys.find((_,row)=>colorRows[row].includes(index));
  if(color)return {title:labels[color],description:colorHelp[color]};
  const slider=geometrySliders.find(row=>row[5]===index);
  if(slider)return {title:slider[1],description:sliderHelp[slider[0]]};
  const layout=layoutChoice?.options.find((_,i)=>layoutIndex(i)===index);
  if(layout)return {title:layout.label,description:layout.description+" Apply changes to activate this layout."};
  return {title:label,description:index===2031?"When enabled, card skew applies only to Home. Turn off to also tilt Library cards.":index>=40&&index<=43?"Changes the cover aspect ratio for this Home layout.":index===52?"Highlights the active menu item with an animated accent line.":index===53?"Highlights the active menu item with a complete accent outline.":index===50?"Preview the Home screen with the selected layout and appearance.":index===51?"Preview Library using its Classic card geometry.":index===expandPreviewIndex?"Expand or restore the live preview.":index===54?"Restore the default appearance for this layout and global colors.":index===55?"Discard changes that have not been applied.":index===56?"Save the selected layout and its appearance without closing the editor.":sectionHelp[editorSectionsByIndex[index]]??""};
 };
 const button=(index:number,children:ReactNode,action:()=>void,label:string,extra="",focusAction?:()=>void)=>control({zone:"appearance",index},children,()=>{if(!saving.current)action();},label,extra,()=>{if(!pickerState){setHelp(optionHelp(index,label));focusAction?.();}});
 const togglePreview=()=>{if(pickerState||nativeHexOpen.current||saving.current)return;setExpanded(v=>!v);onFocus(expandPreviewIndex);};
 const sliderValue=(key:typeof geometrySliders[number][0],value:number)=>{edit(old=>normalizeAppearance({...old,[key]:value}));if(key==="cardSkew"||key==="playOutlineWidth"||key==="statsOpacity"||key==="screenshotOutlineWidth"||key==="detailOutlineWidth"||key==="buttonOutlineWidth")setView("home");};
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
  if(cancel){const next={...draftRef.current,[pickerState.key]:pickerState.previous};draftRef.current=next;setDraft(next);if(store.layoutId)drafts.current.set(store.layoutId,next);globalDraft.current=splitAppearance(next).global;}
  pickerRevision.current++;setPickerState(null);editingRef.current=false;setEditing(false);onPicker(false);onFocus(pickerState.index);
 };
 const picker=(key:keyof Colors,index:number)=>{
  if(!store.ready||draftOwner.current!==store.layoutId||saving.current)return;
  if(paletteReady)setPaletteMessage("");
  pickerRevision.current++;
  const previous=draft[key],next=hexToHSV(previous||defaultColor(key));
  hsvRef.current=next;setHSV(next);editingRef.current=true;setEditing(true);
  setPickerState({key,index,previous});onPicker(true);onFocus(80);
  if(key==="playOutline"||key==="statsColor"||key==="screenshotOutline"||key==="detailOutline"||key==="buttonOutline")setView("home");
 };
 inputRef.current={
  applyChanges:submit,
  destination:(p,d)=>appearanceEditorMove(p,d,section,layoutChoice?.options.length??0,expanded,store.layoutId==="immersive",store.layoutId==="ribbon"),
  togglePreview,isExpanded:()=>expanded,
  nativeInput:()=>nativeHexOpen.current,
  remove:index=>{if(pickerState&&!confirmColor){const color=savedColors[savedColorOffset(index)];if(color)requestRemove(color,index);}},
  move:(index,d)=>{
   if(pickerState){
    if(confirmColor){const target=pickerMove(index,d,false,savedColors.length,true);if(target!==null)onFocus(target);return true;}
    if((index===80&&editingRef.current)||(index===81&&(d==="left"||d==="right")))updateHSV(pickerStep(hsvRef.current,index,d));
    else {const target=pickerMove(index,d,editingRef.current,savedColors.length);if(target!==null)onFocus(target);}
    return true;
   }
   if((d==="left"||d==="right")&&adjustMotion(index,d==="left"?-1:1))return true;
   const slider=geometrySliders.find(row=>row[5]===index);
   if(slider&&(d==="left"||d==="right")){const [key,,min,max,step]=slider;edit(old=>({...old,[key]:sliderStep(old[key],min,max,step,d)}));if(key==="cardSkew"||key==="playOutlineWidth"||key==="statsOpacity"||key==="screenshotOutlineWidth"||key==="detailOutlineWidth"||key==="buttonOutlineWidth")setView("home");return true;}
   return false;
  },
  pointer:(index,x,y)=>{
   if(!pickerState&&adjustMotion(index,0,x))return;
   if(pickerState&&!confirmColor&&(index===80||index===81)){updateHSV(pickerPointer(hsvRef.current,index,x,y));return;}
   const slider=geometrySliders.find(row=>row[5]===index);
   if(slider){const [key,label,min,max,step]=slider;setHelp({title:label,description:sliderHelp[key]});sliderValue(key,sliderAt(x,min,max,step));}
  },
  cancel:()=>closePicker(true)
 };
 useEffect(()=>()=>{pickerRevision.current++;inputRef.current=null;onPicker(false);},[]);
 const modeSample=(mode:"line"|"full")=><div className={"morph-appearance-menu-sample "+mode}><div><FiHome/> Home</div><div><LuLibrary/> Library</div><div className="morph-appearance-menu-tabs"><span>All games</span><span>Installed</span></div></div>;
 const defaultColor=(key:keyof Colors)=>{
  const accent=store.layoutId==="coverflow"||store.layoutId==="immersive"||store.layoutId==="ribbon"?"#ff801c":fallbackColors.accent;
  if(key==="accent")return accent;
  if(key==="buttonOutline"||key==="cardOutline"&&(store.layoutId==="coverflow"||store.layoutId==="ribbon"))return draft.accent||accent;
  return fallbackColors[key];
 };
 const colorGroup=(rows:number[])=><div className="morph-appearance-colors">{keys.map((key,row)=>rows.includes(row)?<div className="morph-appearance-color-row" key={key}><span>{labels[key]}</span><div className="morph-appearance-swatches">
      {["",...palettes[key]].map((c,i)=>button(colorRows[row][i],<>{draft[key]===c?<FiCheck/>:!c?"D":null}</>,()=>{edit(old=>({...old,[key]:c}));if(key==="playOutline"||key==="statsColor"||key==="screenshotOutline"||key==="detailOutline"||key==="buttonOutline")setView("home");},labels[key]+": "+(c||"Default")+(draft[key]===c?" (selected)":""),"morph-appearance-swatch"+(draft[key]===c?" chosen":"")+" "+(c?"":"default-swatch"))).map((node,i)=><div key={i} style={{"--swatch":(["",...palettes[key]][i]||defaultColor(key)),"--swatch-ink":ink(["",...palettes[key]][i]||defaultColor(key))} as CSSProperties}>{node}</div>)}
      {button(colorRows[row][palettes[key].length+1],<><span className="morph-appearance-custom-sample" style={{background:draft[key]||defaultColor(key)}}/>Customize</>,()=>picker(key,colorRows[row][palettes[key].length+1]),labels[key]+": Customize","morph-appearance-custom"+(draft[key]&&!palettes[key].includes(draft[key])?" chosen":""))}
    </div></div>:null)}</div>;
 const sliders=(indices:number[])=><>{geometrySliders.map(([key,label,min,max,delta,index],i)=>indices.includes(i)?<div key={key}><div className="morph-appearance-slider-row"><div><span>{label}</span><strong>{key==="cardSkew"?draft[key]+"°":draft[key]<0?"Default":key.endsWith("Width")&&draft[key]===0?"Off":draft[key]+(key==="cardRadius"||key.endsWith("Width")?" px":"%")}</strong></div>{button(index,<input className="morph-appearance-range" type="range" min={min} max={max} step={delta} value={draft[key]} tabIndex={-1} aria-label={label} disabled={!store.ready||pending} style={{"--range-fill":((draft[key]-min)/(max-min)*100)+"%"} as CSSProperties} onChange={e=>sliderValue(key,Number(e.currentTarget.value))} onPointerDown={e=>e.stopPropagation()} onClick={e=>e.stopPropagation()}/>,()=>{},label,"morph-appearance-slider-control")}</div></div>:null)}</>;
 const skewControls=()=> <>{sliders([10])}{button(2031,<><span>Home only</span><strong>{draft.cardSkewHomeOnly?"On":"Off"}</strong></>,()=>{edit(old=>({...old,cardSkewHomeOnly:!old.cardSkewHomeOnly}));setView("library");},"Home only","morph-appearance-action morph-card-skew-toggle")}</>;
 const motionControls=()=>{
  const action=(id:number,label:string,fn:()=>void,active=false)=>button(id,label,fn,label,"morph-appearance-action"+(active?" primary":""));
  return <div className="morph-motion-controls">
   <div>{action(3090,"Home",()=>setView("home"),view==="home")}{action(3091,"Library",()=>setView("library"),view==="library")}</div>
   <div>{action(3092,"Preset · "+presetNames[preset[view]],()=>setPreset({...preset,[view]:(preset[view]+1)%presetNames.length}))}{action(3093,"Use preset",()=>setMotion({...initial,enabled:true,...presets[presetNames[preset[view]]]}))}</div>
   <div>{action(3094,autoMotion?"Pause preview":"Auto scroll",()=>setAutoMotion(!autoMotion))}{action(3095,"Replay fades",()=>setReplay(x=>x+1))}</div>
   <div>{action(3096,"Test transition",()=>setTransition(x=>x+1))}{action(3097,"Reset "+(view==="home"?"Home":"Library"),()=>setMotion(initial))}</div>
   {fields.map(([k,label,min,max,step,unit],j)=>{
    const i=start+j,v=motion[k],list=choices(k,view);
    return <section key={k}>{min!==undefined&&typeof v==="number"?
     <div className="morph-appearance-slider-row"><div><span>{label}</span><strong>{v} {unit}</strong></div>
      {button(i,<input type="range" className="morph-appearance-range" tabIndex={-1} aria-label={label} min={min} max={max} step={step} value={v} style={{"--range-fill":((v-min)/(max!-min)*100)+"%"} as CSSProperties} onChange={e=>setMotion({enabled:true,[k]:+e.currentTarget.value})} onPointerDown={e=>e.stopPropagation()} onClick={e=>e.stopPropagation()}/>,()=>{},label,"morph-appearance-slider-control")}
     </div>:button(i,<><span>{label}</span><strong>{list?list[Number(v)]:v?"On":"Off"}</strong></>,()=>adjustMotion(i,1),label,"morph-appearance-action morph-card-skew-toggle")}</section>;
   })}
  </div>;
 };
 const group=(id:EditorSection,label:string,Icon:typeof FiHome,content:()=>ReactNode)=><section className={"morph-editor-group"+(section===id?" open":"")} key={id}>
  {button(sectionIndex(id),<><Icon/><strong>{label}</strong>{id==="layout"&&<small>{layoutChoice?.options.find(o=>o.id===layoutChoice.selected)?.label}</small>}{section===id?<FiChevronDown/>:<FiChevronRight/>}</>,()=>setSection(s=>s===id?null:id),label,"morph-editor-group-header")}
  {section===id&&<div className="morph-editor-group-content">{content()}</div>}
 </section>;
 return <section ref={panelRef} className={"morph-integration-page morph-appearance-page"+(expanded?" morph-appearance-expanded":"")} aria-label="Customize UI" style={{"--editor-accent-ink":ink(draft.accent||fallbackColors.accent)} as CSSProperties}>
  <header className="morph-appearance-header"><h1>Customize UI</h1>{(!store.ready||message||pending)&&<span role="status">{pending?"Saving…":message||store.error||"Loading appearance…"}</span>}</header>
  <div className="morph-appearance-workspace">
   {!expanded&&<div className="morph-appearance-left">
    {layoutChoice&&group("layout","Home layout",FiLayout,()=> <><div className="morph-layout-choices">{layoutChoice.options.map((option,i)=>button(layoutIndex(i),<><LayoutThumbnail Preview={option.preview} props={{draft:{...layoutDefaults(option.id),...splitAppearance(draft).global},games,homeGames,art,mediaImage,mediaImages,previewDetails}}/><span className="morph-layout-copy"><strong>{option.label}{layoutChoice.active===option.id&&<FiCheck aria-label="Active"/>}</strong><small>{option.description}</small>{layoutChoice.active===option.id&&<small className="morph-layout-active">Active</small>}</span></>,()=>chooseLayout(option.id),option.label+(layoutChoice.active===option.id?" (active)":""),"morph-layout-choice"+(layoutChoice.selected===option.id?" chosen":""),()=>chooseLayout(option.id)))}</div>{layoutChoice.error&&<p role="status">{layoutChoice.error}</p>}</>)}
    {group("colors","Colors",FiDroplet,()=>colorGroup([0,1,2,3,4,5,6]))}
    {group("cards",store.layoutId==="immersive"?"Play button":"Game cards",FiSliders,()=>store.layoutId==="immersive"?sliders([3]):store.layoutId==="ribbon"?<>{sliders([1,2,3,4])}{skewControls()}</>:<><div className="morph-appearance-shape-row"><span>Card shape</span><div>{shapeOptions.map((s,i)=>button(40+i,<><span className={"morph-appearance-shape-icon "+s}/><span>{s[0].toUpperCase()+s.slice(1)}</span>{draft.cardShape===s&&<FiCheck className="morph-appearance-shape-check"/>}</>,()=>edit(old=>({...old,cardShape:s})),"Card shape: "+s+(draft.cardShape===s?" (selected)":""),"morph-appearance-shape"+(draft.cardShape===s?" chosen":"")))}</div></div>{sliders([0,1,2,3,4,5])}{skewControls()}</>)}
    {group("panels","Panels & media",FiImage,()=> <>{colorGroup([7])}{sliders([6])}{colorGroup([9])}{sliders([8])}{colorGroup([8])}{sliders([7])}</>)}
    {group("menus","Menus & buttons",FiMenu,()=><><div className="morph-appearance-menu-options">{(["line","full"] as const).map((mode,i)=>button(52+i,<>{modeSample(mode)}<span>{draft.menuFocus===mode?<FiCheck/>:null}{mode==="line"?"Animated line":"Full focus"}</span></>,()=>edit(old=>({...old,menuFocus:mode})),mode==="line"?"Animated line":"Full focus","morph-appearance-menu-option"+(draft.menuFocus===mode?" chosen":"")))}</div>{colorGroup([10])}{sliders([9])}</>)}
    {group("motion","Animations",FiSliders,motionControls)}
   </div>}
   <div className="morph-appearance-right">
    {section==="motion"?<MotionPreview key={view} {...{view,setView,games,art,button,draft,replay,transition}} auto={autoMotion} m={motion}/>:<Preview homeGames={homeGames} playFocus={help.title===labels.playOutline||help.title==="Play outline width"} secondaryFocus={help.title===labels.buttonOutline||help.title==="Button focus outline width"} draft={view==="library"?libraryAppearanceFrom(draft,layoutChoice?.selected==="classic"?draft:libraryAppearance):draft} games={games} mediaImage={mediaImage} mediaImages={mediaImages} previewDetails={previewDetails} art={art} view={view} setView={setView} button={button}/> }
    {button(expandPreviewIndex,<>{expanded?<FiMinimize2/>:<FiMaximize2/>}{expanded?"Restore preview":"Expand preview"}</>,togglePreview,expanded?"Restore preview":"Expand preview","morph-appearance-action morph-preview-expand")}
    {!expanded&&<section className="morph-appearance-help"><h2>{help.title}</h2><p>{help.description}</p></section>}
   </div>
  </div>
  {!expanded&&<footer className="morph-appearance-footer">{button(54,"Reset to defaults",()=>section==="motion"?setMotion(initial):edit(old=>({...layoutDefaults(store.layoutId),motion:old.motion})),"Reset to defaults","morph-appearance-action")}<div/>{button(55,"Cancel",onClose,"Cancel","morph-appearance-action")}{button(56,<><b aria-hidden="true" className="morph-apply-key">X</b>{pending?"Saving…":"Apply changes"}</>,submit,"Apply changes","morph-appearance-action primary"+(!store.ready?" unavailable":""))}<span className="morph-appearance-hints"><FooterButton action="select" glyph="A" label="Select"/><FooterButton action="preview" glyph="Y" label="Preview"/><FooterButton action="back" glyph="B" label="Back"/></span></footer>}
  {pickerState&&<ColorPicker state={hsv} editing={editing} title={labels[pickerState.key]} button={button} onToggle={toggleEditing} onClose={()=>closePicker()} onCancel={()=>closePicker(true)} colors={savedColors} ready={paletteReady} busy={paletteBusy} status={paletteMessage} onSave={saveCurrentColor} onCopy={copyCurrentColor} onPaste={pasteCurrentColor} onEdit={editHex} onSelect={color=>updateHSV(hexToHSV(color))} onRemove={()=>requestRemove(hsvToHex(hsvRef.current),86)} confirmColor={confirmColor?.color??null} onConfirmRemove={removeColor} onKeep={keepColor}/>}
 </section>;
}
