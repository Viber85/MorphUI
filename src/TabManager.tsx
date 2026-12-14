import {carouselOrder,carouselOrders} from "./carousel";
import {useEffect,useMemo,useRef,useState} from "react";
import {Focusable,GamepadButton,TextField,type GamepadEvent} from "@decky/ui";
import {MdAdd,MdArrowBack,MdArrowDownward,MdArrowUpward,MdCheckBox,
  MdCheckBoxOutlineBlank,MdDeleteOutline,MdEdit,MdVisibility,MdVisibilityOff,
  MdTune,MdSearch,MdDone,MdClose,MdListAlt} from "react-icons/md";
import type {LibraryGame} from "./steam";
import {posterCandidates,heroCandidates} from "./steam";
import {SiSteam,SiGogdotcom,SiEpicgames} from "react-icons/si";
import {FiShoppingBag} from "react-icons/fi";
const normalizeSearchText=(s:string)=>s.normalize("NFKD").toLowerCase().trim();
import type {LibraryTab,TabFilter,TabMode,SmartJoin,SmartRule} from "./libraryTabs";
import {SmartTabEditor} from "./SmartTabEditor";
import {OWN_FILTERS,changeLibraryTab,moveLibraryTab,newLibraryTab,
  normalizeLibraryTabs,assignManualGames,assignSmartExceptions,
  gamesForLibraryTab,smartRulesForTab,visibleHomeTabs} from "./libraryTabs";
import {gameKey} from "./libraryTabs";
import {focusSpatially,type FocusDirection} from "./tabSpatialFocus";

type Props={
  tabs:LibraryTab[];
  games:LibraryGame[];
  firstRef:{current:HTMLDivElement|null};
  onFocusRail:()=>void;
  onClose:()=>void;
  onSave:(tabs:LibraryTab[])=>Promise<void>;
};
const stop=(e:GamepadEvent)=>{e.preventDefault();e.stopPropagation();};
const label=(tab:LibraryTab)=>tab.kind==="custom"?
  tab.mode==="manual"?"Manual · "+(tab.members?.length??0)+" games":
  "Smart · "+smartRulesForTab(tab).length+" rules · "+
    (tab.ruleJoin==="any"?"OR":"AND"):
  tab.kind==="all"?"All games":tab.kind==="gog"?"GOG · Owned library":tab.kind;
export function TabManager({tabs,games,firstRef,onFocusRail,onClose,onSave}:Props){
  const [items,setItems]=useState(()=>normalizeLibraryTabs(tabs));
  const [selectedId,setSelectedId]=useState(tabs[0]?.id??"AllGames");
  const [draft,setDraft]=useState("");
  const [filter,setFilter]=useState<TabFilter>("all");
  const [createMode,setCreateMode]=useState<TabMode>("manual");
  const [editing,setEditing]=useState(false);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [picker,setPicker]=useState(false);
  const [pickerTarget,setPickerTarget]=useState<"manual"|"include"|"exclude">("manual");
  const [smartEditor,setSmartEditor]=useState(false);
  const [pickerQuery,setPickerQuery]=useState("");
  const [pickerSelected,setPickerSelected]=useState<string[]>([]);
  const [pickerShowSelected,setPickerShowSelected]=useState(false);
  const [pickerLimit,setPickerLimit]=useState(80);
  const rowRefs=useRef<Array<HTMLDivElement|null>>([]);
  const editorRef=useRef<HTMLDivElement>(null);
  const editorRegionRef=useRef<HTMLDivElement>(null);
  const pickerRegionRef=useRef<HTMLDivElement>(null);
  const backRef=useRef<HTMLDivElement>(null);
  const inputRef=useRef<HTMLDivElement>(null);
  const pickerBackRef=useRef<HTMLDivElement>(null);
  const pickerSearchRef=useRef<HTMLDivElement>(null);
  const pickerRows=useRef<Array<HTMLDivElement|null>>([]);
  const pickerMore=useRef<HTMLDivElement>(null);
  const displayItems=useMemo(()=>[...items.filter(t=>t.visible),...items.filter(t=>!t.visible)],[items]);
  const selected=items.find(t=>t.id===selectedId)??displayItems[0];

  useEffect(()=>{setItems(normalizeLibraryTabs(tabs));},[tabs]);
  useEffect(()=>{
    const frame=window.requestAnimationFrame(()=>backRef.current?.focus());
    return ()=>{window.cancelAnimationFrame(frame);firstRef.current=null;};
  },[]);
  // The parent sidebar's Right/B action targets the currently visible page.
  useEffect(()=>{
    if(!smartEditor)firstRef.current=picker?pickerBackRef.current:backRef.current;
  },[picker,smartEditor]);

  const focusRow=(index:number)=>{
    const row=rowRefs.current[Math.max(0,Math.min(displayItems.length-1,index))];
    row?.focus();row?.scrollIntoView({block:"nearest"});
  };
  const commit=async(next:LibraryTab[]):Promise<boolean>=>{
    if(busy)return false;
    if(next.filter(t=>t.visible).length===0){
      setError("At least one tab must remain visible");
      return false;
    }
    if(!visibleHomeTabs(next).length){setError("At least one tab must remain visible on Home");return false;}
    setBusy(true);setError("");
    try{
      await onSave(next);
      setItems(normalizeLibraryTabs(next));
      return true;
    }catch(e){
      setError(e instanceof Error?e.message:"Unable to save tabs");
      return false;
    }finally{setBusy(false);}
  };
  const selectedPosition=items.findIndex(t=>t.id===selected?.id);
  const displayPosition=displayItems.findIndex(t=>t.id===selected?.id);
  useEffect(()=>{
    if(!picker&&!smartEditor&&displayPosition>=0)
      rowRefs.current[displayPosition]?.scrollIntoView({block:"nearest"});
  },[displayPosition,selected?.id,picker,smartEditor]);
  const selectRow=(id:string)=>{
    if(id===selected?.id)return;
    setSelectedId(id);setEditing(false);setDraft("");
  };
  const reorder=async(direction:number)=>{
    if(busy||!selected)return;
    const neighbor=displayItems[displayPosition+direction];
    if(!neighbor||neighbor.visible!==selected.visible)return;
    const target=items.findIndex(t=>t.id===neighbor.id);
    if(target<0)return;
    const next=moveLibraryTab(items,selected.id,target-selectedPosition);
    setItems(next);
    if(!await commit(next))setItems(items);
  };
  const orderIndex=selected?carouselOrders.findIndex(([id])=>id===carouselOrder(selected)):0;
  const cycleOrder=()=>{
    if(!selected)return;
    const carouselSort=carouselOrders[(orderIndex+1)%carouselOrders.length][0];
    void commit(changeLibraryTab(items,selected.id,{carouselSort}));
  };
  const changeName=()=>{
    const title=draft.trim();
    if(!title||title.length>45){
      setError("Name must be between 1 and 45 characters");
      return;
    }
    if(editing&&selected){
      void commit(changeLibraryTab(items,selected.id,{title}));
      setEditing(false);setDraft("");
    }else{
      const id="custom-"+Date.now().toString(36)+Math.random().toString(36).slice(2,9);
      void commit(newLibraryTab(items,title,filter,id,createMode));
      setSelectedId(id);setDraft("");
    }
  };
  const cycleFilter=()=>{
    const current=OWN_FILTERS.findIndex(f=>f.id===filter);
    setFilter(OWN_FILTERS[(current+1)%OWN_FILTERS.length].id);
  };
  const rename=()=>{
    if(!selected)return;
    setDraft(selected.title);setEditing(true);setError("");
    window.requestAnimationFrame(()=>inputRef.current?.querySelector("input")?.focus());
  };
  const remove=()=>{
    if(!selected||selected.kind!=="custom")return;
    setSelectedId(items.find(t=>t.id!==selected.id)?.id??"AllGames");
    void commit(items.filter(t=>t.id!==selected.id).map((t,i)=>({...t,position:i})));
  };
  // Steam Gamepad focus does not reliably infer horizontal neighbors when
  // actions are laid out using flex-wrap; explicitly resolve all four axes.
  const moveEditor=(current:HTMLElement,direction:FocusDirection)=>{
    const moved=focusSpatially(editorRegionRef.current,current,direction,
      ".morph-tab-manager-action, input");
    if(moved)return;
    if(direction==="left")
      focusRow(Math.max(0,displayPosition));
    else if(direction==="up")backRef.current?.focus();
  };
  const editorDpad=(e:GamepadEvent)=>{
    const b=e.detail?.button;
    const direction:FocusDirection|undefined=
      b===GamepadButton.DIR_LEFT?"left":
      b===GamepadButton.DIR_RIGHT?"right":
      b===GamepadButton.DIR_UP?"up":
      b===GamepadButton.DIR_DOWN?"down":undefined;
    if(!direction)return;
    stop(e);
    moveEditor(e.currentTarget as HTMLElement,direction);
  };
  const editorTextKeyDown=(event:React.KeyboardEvent<HTMLDivElement>)=>{
    // Preserve left/right caret movement while typing the tab name.
    if(event.key!=="ArrowUp"&&event.key!=="ArrowDown")return;
    if(!(event.target instanceof HTMLInputElement))return;
    event.preventDefault();event.stopPropagation();
    moveEditor(event.target,event.key==="ArrowDown"?"down":"up");
  };
  const pickerDpad=(e:GamepadEvent)=>{
    const b=e.detail?.button;
    const direction:FocusDirection|undefined=
      b===GamepadButton.DIR_LEFT?"left":
      b===GamepadButton.DIR_RIGHT?"right":
      b===GamepadButton.DIR_UP?"up":
      b===GamepadButton.DIR_DOWN?"down":undefined;
    if(!direction)return;
    stop(e);
    const moved=focusSpatially(pickerRegionRef.current,
      e.currentTarget as HTMLElement,direction,
      ".morph-tab-manager-action, .morph-tab-picker-game, input");
    if(!moved&&direction==="left")onFocusRail();
    else if(!moved&&direction==="up")pickerBackRef.current?.focus();
  };
  const pickerInputKeys=(event:React.KeyboardEvent<HTMLDivElement>)=>{
    if(event.key!=="ArrowUp"&&event.key!=="ArrowDown")return;
    if(!(event.target instanceof HTMLInputElement))return;
    event.preventDefault();event.stopPropagation();
    const direction:FocusDirection=event.key==="ArrowDown"?"down":"up";
    const moved=focusSpatially(pickerRegionRef.current,event.target,direction,
      ".morph-tab-manager-action, .morph-tab-picker-game, input");
    if(!moved&&direction==="up")pickerBackRef.current?.focus();
  };
  const rowButton=(e:GamepadEvent,index:number)=>{
    const b=e.detail?.button;
    if(b===GamepadButton.DIR_UP){stop(e);index===0?backRef.current?.focus():focusRow(index-1);}
    else if(b===GamepadButton.DIR_DOWN){stop(e);focusRow(Math.min(displayItems.length-1,index+1));}
    else if(b===GamepadButton.DIR_LEFT){stop(e);onFocusRail();}
    else if(b===GamepadButton.DIR_RIGHT){stop(e);selectRow(displayItems[index].id);editorRef.current?.focus();}
  };
  const openPicker=(target:"manual"|"include"|"exclude")=>{
    if(!selected||(selected.kind!=="custom"&&target!=="exclude"))return;
    if(target==="manual"&&selected.mode!=="manual")return;
    if(target!=="manual"&&selected.mode==="manual")return;
    setPickerTarget(target);
    setPickerQuery("");
    setPickerSelected(target==="manual"?selected.members??[]:
      target==="include"?selected.forceInclude??[]:selected.forceExclude??[]);
    setPickerShowSelected(false);setPickerLimit(80);setPicker(true);setError("");
    window.requestAnimationFrame(()=>pickerBackRef.current?.focus());
  };
  const leavePicker=()=>{
    setPicker(false);setPickerQuery("");setPickerShowSelected(false);
    window.requestAnimationFrame(()=>editorRef.current?.focus());
  };
  const applyPicker=async()=>{
    if(!selected||(selected.kind!=="custom"&&pickerTarget!=="exclude"))return;
    const next=pickerTarget==="manual"?
      assignManualGames(items,selected.id,pickerSelected):
      assignSmartExceptions(items,selected.id,pickerTarget,pickerSelected);
    const saved=await commit(next);
    if(saved)leavePicker();
  };
  const openSmartEditor=()=>{
    if(!selected||selected.kind!=="custom"||selected.mode==="manual")return;
    setError("");setSmartEditor(true);
  };
  const closeSmartEditor=()=>{
    setSmartEditor(false);
    window.requestAnimationFrame(()=>editorRef.current?.focus());
  };
  const saveSmartRules=(rules:SmartRule[],ruleJoin:SmartJoin):Promise<boolean>=>{
    if(!selected||selected.kind!=="custom")return Promise.resolve(false);
    return commit(changeLibraryTab(items,selected.id,{rules,ruleJoin}));
  };
  const builtinPicker=!!selected&&selected.kind!=="custom"&&pickerTarget==="exclude";
  const selectedSet=useMemo(()=>new Set(pickerSelected),[pickerSelected]);
  const results=useMemo(()=>{
    const q=normalizeSearchText(pickerQuery);
    const candidates=builtinPicker&&selected?gamesForLibraryTab({...selected,forceExclude:[]},games).games:games;
    const pool=builtinPicker?games.filter(game=>candidates.includes(game)||selectedSet.has(gameKey(game))):candidates;
    return pool.filter(game=>(!pickerShowSelected||selectedSet.has(gameKey(game)))&&
      (!q||normalizeSearchText(game.title).startsWith(q)))
      .sort((a,b)=>a.title.localeCompare(b.title,undefined,{numeric:true,sensitivity:"base"}));
  },[games,pickerQuery,pickerShowSelected,selectedSet,builtinPicker,selected]);
  const shown=results.slice(0,pickerLimit);
  const toggleGame=(id:string)=>{
    setPickerSelected(previous=>previous.includes(id)?
      previous.filter(item=>item!==id):[...previous,id]);
  };
  const pickerDirection=(e:GamepadEvent,index:number)=>{
    const b=e.detail?.button;
    if(b===GamepadButton.DIR_UP){stop(e);
      index===0?pickerSearchRef.current?.querySelector("input")?.focus():
      pickerRows.current[index-1]?.focus();
    }else if(b===GamepadButton.DIR_DOWN){stop(e);
      if(index===shown.length-1&&results.length>pickerLimit)pickerMore.current?.focus();else pickerRows.current[Math.min(index+1,shown.length-1)]?.focus();
    }else if(b===GamepadButton.DIR_LEFT){stop(e);onFocusRail();}
    else if(b===GamepadButton.DIR_RIGHT){pickerDpad(e);}
  };

  return <div className="morph-tab-manager morph-tab-manager-page" aria-label="Manage Library tabs">
    <div className={"morph-tab-manager-shell"+(picker?" morph-tab-picker-shell":"")}>
      {smartEditor&&selected?.kind==="custom"?
        <SmartTabEditor tab={selected} games={games} onSave={saveSmartRules}
          onClose={closeSmartEditor} onFocusRail={onFocusRail} firstRef={firstRef}/>:
      <>
      <header className="morph-tab-manager-header">
        <Focusable ref={el=>{backRef.current=el;if(!picker)firstRef.current=el;}}
          className="morph-tab-manager-action" focusClassName="morph-focused" noFocusRing
          onActivate={picker?leavePicker:onClose} onCancelButton={picker?leavePicker:onClose}
          onButtonDown={(e:GamepadEvent)=>{
            if(e.detail?.button===GamepadButton.DIR_LEFT){stop(e);onFocusRail();}
            else if(e.detail?.button===GamepadButton.DIR_DOWN){stop(e);
              picker?pickerBackRef.current?.focus():focusRow(0);}
            else if(e.detail?.button===GamepadButton.DIR_RIGHT){stop(e);focusRow(0);}
          }}
          onOKActionDescription="Return to Morph"><MdArrowBack/> Back</Focusable>
        <div><h2>{picker?"Select Games":"Manage Tabs"}</h2>
          <p>{picker?pickerTarget==="manual"?"Manual membership":
            pickerTarget==="include"?"Smart · Always include":builtinPicker?"Uncheck to hide from "+selected?.title:"Smart · Always exclude":
            "Library tabs"}</p></div>
      </header>
      {picker?
        <div className="morph-tab-game-picker" ref={pickerRegionRef}
          onKeyDownCapture={pickerInputKeys}>
          <div className="morph-tab-picker-toolbar">
            <Focusable ref={pickerBackRef} className="morph-tab-manager-action"
              focusClassName="morph-focused" noFocusRing onActivate={leavePicker}
              onCancelButton={leavePicker} onButtonDown={pickerDpad}><MdClose/> Cancel</Focusable>
            <Focusable className="morph-tab-manager-action morph-tab-manager-primary"
              focusClassName="morph-focused" noFocusRing onActivate={()=>void applyPicker()}
              onCancelButton={leavePicker} onButtonDown={pickerDpad}><MdDone/> Save selection · {pickerSelected.length}{builtinPicker?" hidden":""}</Focusable>
            
          </div>
          <div className="morph-tab-picker-search">
            <MdSearch/>
            <div ref={pickerSearchRef} className="morph-tab-search-input">
              <TextField aria-label="Find games for manual tab" value={pickerQuery}
                placeholder="Search all games…" style={{width:"100%"}}
                onChange={e=>{setPickerQuery(e.target.value);setPickerLimit(80);}}/>
            </div>
            <div className="morph-tab-segments">{[false,true].map(only=><Focusable key={String(only)} className={"morph-tab-manager-action morph-tab-segment"+(pickerShowSelected===only?" morph-tab-segment-active":"")} focusClassName="morph-focused" noFocusRing onActivate={()=>{setPickerShowSelected(only);setPickerLimit(80);}} onCancelButton={leavePicker} onButtonDown={pickerDpad}>{only?(builtinPicker?"Hidden only (":"Selected only (")+pickerSelected.length+")":builtinPicker?"Tab games":"All games"}</Focusable>)}</div>
            <span className="morph-tab-picker-count">{results.length} games</span>
          </div>
          <div className="morph-tab-picker-list">
            {shown.map((game,index)=>{
              const checked=builtinPicker?!selectedSet.has(gameKey(game)):selectedSet.has(gameKey(game));
              const covers=[...heroCandidates(game),...posterCandidates(game)];
              const cover=covers[0];
              return <Focusable key={game.id}
                ref={el=>{pickerRows.current[index]=el;}}
                className={"morph-tab-picker-game"+(checked?" morph-tab-picker-checked":"")}
                focusClassName="morph-focused" noFocusRing
                onActivate={()=>toggleGame(gameKey(game))}
                onCancelButton={leavePicker}
                onButtonDown={(e:GamepadEvent)=>pickerDirection(e,index)}
                onOKActionDescription={(builtinPicker?(checked?"Hide ":"Show "):(checked?"Remove ":"Add "))+game.title}>
                {cover?<img src={cover} alt="" loading="lazy"
                  onError={e=>{const el=e.currentTarget;const index=Number(el.dataset.fallbackIndex||0)+1;el.dataset.fallbackIndex=String(index);if(covers[index])el.src=covers[index];else el.style.visibility="hidden";}}/>:
                  <span className="morph-tab-picker-no-cover"><MdListAlt/></span>}
                <div className="morph-tab-picker-game-text"><strong>{game.title}</strong>
                  <span className="morph-tab-game-meta">{game.provider==="gog"?<SiGogdotcom/>:game.provider==="epic"?<SiEpicgames/>:game.nonSteam?<FiShoppingBag/>:<SiSteam/>}{game.provider==="gog"?"GOG":game.provider==="epic"?"Epic Games":game.nonSteam?"Non-Steam":"Steam"} <span>·</span> {game.installed?"Installed":"Not installed"}</span>
                </div>
                {checked?<MdCheckBox className="morph-tab-picker-check"/>:
                  <MdCheckBoxOutlineBlank className="morph-tab-picker-check"/>}
              </Focusable>;
            })}
            {!results.length&&<div className="morph-tab-picker-empty">
              {pickerShowSelected?"No selected games match this search":"No matching games"}
            </div>}
            {results.length>pickerLimit&&<Focusable ref={pickerMore}
              className="morph-tab-manager-action morph-tab-picker-more"
              focusClassName="morph-focused" noFocusRing
              onActivate={()=>setPickerLimit(n=>n+80)}
              onCancelButton={leavePicker} onButtonDown={pickerDpad}>
              Show more games ({results.length-pickerLimit} remaining)
            </Focusable>}
          </div>
          <div className="morph-tab-picker-footer">
            {pickerSelected.length} {builtinPicker?"hidden":"selected"}
          </div>
        </div>
        :
        <div className="morph-tab-manager-layout">
          <div className="morph-tab-manager-list">
            <span className="morph-tab-manager-caption">TAB ORDER</span>
            {displayItems.map((tab,index)=><div key={tab.id} className="morph-tab-list-item">{!tab.visible&&(index===0||displayItems[index-1].visible)&&<span className="morph-tab-manager-caption">HIDDEN TABS</span>}<Focusable
              key={tab.id} ref={el=>{rowRefs.current[index]=el;}}
              className={"morph-tab-manager-row"+(tab.id===selected?.id?" morph-tab-manager-selected":"")}
              focusClassName="morph-focused" noFocusRing
              onGamepadFocus={()=>selectRow(tab.id)} onActivate={()=>selectRow(tab.id)}
              onCancelButton={onClose}
              onButtonDown={(e:GamepadEvent)=>rowButton(e,index)}
              onOKActionDescription={"Edit "+tab.title}>
              <strong>{tab.title}</strong>
              {(tab.kind==="custom"||!tab.visible||tab.showOnHome===false)&&<span>{tab.kind==="custom"?label(tab):""}{!tab.visible?(tab.kind==="custom"?" · Hidden":"Hidden"):tab.showOnHome===false?(tab.kind==="custom"?" · Library only":"Library only"):""}</span>}
            </Focusable></div>)}
          </div>
          <div className="morph-tab-manager-editor" ref={editorRegionRef}
            onKeyDownCapture={editorTextKeyDown}>
            <span className="morph-tab-manager-caption">SELECTED TAB</span>
            <h3>{selected?.title??"No tab selected"}</h3>
            <p>{selected?.kind==="custom"?(selected.mode==="manual"?"Manual Tab":"Smart Tab"):"Built-in tab"}
              {" · "+(selected?.visible?(selected.showOnHome===false?"Library only":"Home & Library"):"Hidden")}</p>
            {selected&&<Focusable className="morph-tab-manager-action morph-tab-home-checkbox" focusClassName="morph-focused" noFocusRing onActivate={()=>void commit(changeLibraryTab(items,selected.id,{showOnHome:selected.showOnHome===false}))} onCancelButton={onClose} onButtonDown={editorDpad} onOKActionDescription={selected.showOnHome===false?"Show on Home":"Hide from Home"}>{selected.showOnHome!==false?<MdCheckBox/>:<MdCheckBoxOutlineBlank/>} Show on Home</Focusable>}
            {selected&&<Focusable className="morph-tab-manager-action" focusClassName="morph-focused" noFocusRing
              onActivate={cycleOrder} onCancelButton={onClose} onButtonDown={editorDpad}
              onOKActionDescription="Change carousel order">Carousel sort · {carouselOrders[orderIndex][1]}</Focusable>}
            <div className="morph-tab-manager-actions">
              <Focusable ref={editorRef} className="morph-tab-manager-action"
                focusClassName="morph-focused" noFocusRing
                onActivate={()=>void reorder(-1)}
                onCancelButton={onClose} onButtonDown={editorDpad}><MdArrowUpward/> Move up</Focusable>
              <Focusable className="morph-tab-manager-action" focusClassName="morph-focused"
                noFocusRing onActivate={()=>void reorder(1)}
                onCancelButton={onClose} onButtonDown={editorDpad}><MdArrowDownward/> Move down</Focusable>
              <Focusable className="morph-tab-manager-action" focusClassName="morph-focused"
                noFocusRing onActivate={()=>selected&&void commit(changeLibraryTab(items,selected.id,{visible:!selected.visible}))}
                onCancelButton={onClose} onButtonDown={editorDpad}>
                {selected?.visible?<MdVisibilityOff/>:<MdVisibility/>}
                {selected?.visible?"Hide":"Show"}
              </Focusable>
              <Focusable className="morph-tab-manager-action" focusClassName="morph-focused"
                noFocusRing onActivate={rename} onCancelButton={onClose} onButtonDown={editorDpad}>
                <MdEdit/> Rename
              </Focusable>
              {selected?.kind==="custom"&&<Focusable className="morph-tab-manager-action"
                focusClassName="morph-focused" noFocusRing
                onActivate={()=>void commit(changeLibraryTab(items,selected.id,{
                  mode:selected.mode==="manual"?"smart":"manual"
                }))} onCancelButton={onClose} onButtonDown={editorDpad}>
                <MdTune/> Switch to {selected.mode==="manual"?"Smart":"Manual"}
              </Focusable>}
              {selected&&selected.kind!=="custom"&&<Focusable className="morph-tab-manager-action morph-tab-manager-primary" focusClassName="morph-focused" noFocusRing onActivate={()=>openPicker("exclude")} onCancelButton={onClose} onButtonDown={editorDpad}><MdListAlt/> Filter Games ({selected.forceExclude?.length??0} hidden)</Focusable>}
              {selected?.kind==="custom"&&selected.mode==="manual"&&
                <Focusable className="morph-tab-manager-action morph-tab-manager-primary"
                  focusClassName="morph-focused" noFocusRing onActivate={()=>openPicker("manual")}
                  onCancelButton={onClose} onButtonDown={editorDpad}>
                  <MdListAlt/> Add / Remove Games ({selected.members?.length??0})
                </Focusable>}
              {selected?.kind==="custom"&&selected.mode!=="manual"&&<>
                <Focusable className="morph-tab-manager-action morph-tab-manager-primary"
                  focusClassName="morph-focused" noFocusRing onActivate={openSmartEditor}
                  onCancelButton={onClose} onButtonDown={editorDpad}>
                  <MdTune/> Edit Smart Rules ({smartRulesForTab(selected).length})
                </Focusable>
                <Focusable className="morph-tab-manager-action"
                  focusClassName="morph-focused" noFocusRing
                  onActivate={()=>openPicker("include")} onCancelButton={onClose} onButtonDown={editorDpad}>
                  <MdListAlt/> Always Include ({selected.forceInclude?.length??0})
                </Focusable>
                <Focusable className="morph-tab-manager-action"
                  focusClassName="morph-focused" noFocusRing
                  onActivate={()=>openPicker("exclude")} onCancelButton={onClose} onButtonDown={editorDpad}>
                  <MdListAlt/> Always Exclude ({selected.forceExclude?.length??0})
                </Focusable>
                <div className="morph-tab-manager-rule-preview">
                  {gamesForLibraryTab(selected,games).games.length} matching games ·
                  {smartRulesForTab(selected).length} rules ·
                  {selected.ruleJoin==="any"?" OR":" AND"}
                </div>
              </>}
              {selected?.kind==="custom"&&<Focusable className="morph-tab-manager-action morph-tab-manager-danger"
                focusClassName="morph-focused" noFocusRing onActivate={remove} onCancelButton={onClose} onButtonDown={editorDpad}>
                <MdDeleteOutline/> Delete
              </Focusable>}
            </div>
            <div className="morph-tab-manager-create">
              <span className="morph-tab-manager-caption">{editing?"RENAME TAB":"CREATE CUSTOM TAB"}</span>
              <div ref={inputRef}>
                <TextField aria-label="Tab name" value={draft} placeholder="Tab name"
                  style={{width:"100%"}} onChange={e=>setDraft(e.target.value)}/>
              </div>
              {!editing&&<div className="morph-tab-type-row"><span>Type</span><div className="morph-tab-segments">{(["manual","smart"] as const).map(mode=><Focusable key={mode} className={"morph-tab-manager-action morph-tab-segment"+(createMode===mode?" morph-tab-segment-active":"")} focusClassName="morph-focused" noFocusRing onActivate={()=>setCreateMode(mode)} onCancelButton={onClose} onButtonDown={editorDpad}>{mode==="manual"?<MdListAlt/>:<MdTune/>}{mode==="manual"?"Manual":"Smart"}</Focusable>)}</div></div>}
              {!editing&&createMode==="smart"&&
                <Focusable className="morph-tab-manager-action" focusClassName="morph-focused"
                  noFocusRing onActivate={cycleFilter} onCancelButton={onClose} onButtonDown={editorDpad}>
                  <MdTune/> Filter: {OWN_FILTERS.find(f=>f.id===filter)?.title}
                </Focusable>}
              <Focusable className="morph-tab-manager-action morph-tab-manager-primary"
                focusClassName="morph-focused" noFocusRing onActivate={changeName}
                onCancelButton={onClose} onButtonDown={editorDpad}><MdAdd/>{editing?"Save name":"Add tab"}</Focusable>
              {editing&&<Focusable className="morph-tab-manager-action" focusClassName="morph-focused"
                noFocusRing onActivate={()=>{setEditing(false);setDraft("");}}
                onCancelButton={onClose} onButtonDown={editorDpad}>Cancel rename</Focusable>}
            </div>
            {busy&&<p className="morph-tab-manager-note">Saving tabs…</p>}
            {error&&<p className="morph-tab-manager-error" role="alert">{error}</p>}
            <p className="morph-tab-manager-note">Tabs are saved separately for each Steam account.</p>
          </div>
        </div>}
      </>}
    </div>
  </div>;
}
