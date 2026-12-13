import {useEffect,useMemo,useRef,useState} from "react";
import {Focusable,GamepadButton,type GamepadEvent} from "@decky/ui";
import {MdAdd,MdArrowBack,MdCheck,MdClose,MdDeleteOutline,
  MdFilterAlt,MdSettingsSuggest} from "react-icons/md";
import type {LibraryGame} from "./steam";
import type {LibraryTab,SmartJoin,SmartRule,SmartRuleType} from "./libraryTabs";
import {SMART_RULES,gamesForLibraryTab,smartRulesForTab} from "./libraryTabs";
import {focusSpatially,type FocusDirection} from "./tabSpatialFocus";

type Props={
  tab:LibraryTab;
  games:readonly LibraryGame[];
  onClose:()=>void;
  onSave:(rules:SmartRule[],join:SmartJoin)=>Promise<boolean>;
  onFocusRail:()=>void;
  firstRef:{current:HTMLDivElement|null};
};
const stop=(e:GamepadEvent)=>{e.preventDefault();e.stopPropagation();};
const label=(rule:SmartRuleType)=>SMART_RULES.find(x=>x.id===rule)?.title??rule;
export function SmartTabEditor({tab,games,onClose,onSave,onFocusRail,firstRef}:Props){
  const [rules,setRules]=useState<SmartRule[]>(()=>smartRulesForTab(tab));
  const [join,setJoin]=useState<SmartJoin>(tab.ruleJoin==="any"?"any":"all");
  const [busy,setBusy]=useState(false);
  const [choosingIndex,setChoosingIndex]=useState<number|null>(null);
  const [error,setError]=useState("");
  const backRef=useRef<HTMLDivElement>(null);
  const editorRoot=useRef<HTMLDivElement>(null);
  const rowRefs=useRef<Array<HTMLDivElement|null>>([]);
  const optionRefs=useRef<Array<HTMLDivElement|null>>([]);
  useEffect(()=>{
    const frame=window.requestAnimationFrame(()=>backRef.current?.focus());
    return ()=>window.cancelAnimationFrame(frame);
  },[]);
  useEffect(()=>{
    if(choosingIndex===null)return;
    const frame=window.requestAnimationFrame(()=>optionRefs.current[0]?.focus());
    return ()=>window.cancelAnimationFrame(frame);
  },[choosingIndex]);
  // Explicit focus graph for buttons, AND/OR choices, condition selectors,
  // and the 2-column condition list. Only move to the rail at the left edge.
  const directional=(e:GamepadEvent)=>{
    const b=e.detail?.button;
    const direction:FocusDirection|undefined=
      b===GamepadButton.DIR_LEFT?"left":
      b===GamepadButton.DIR_RIGHT?"right":
      b===GamepadButton.DIR_UP?"up":
      b===GamepadButton.DIR_DOWN?"down":undefined;
    if(!direction)return;
    stop(e);
    const moved=focusSpatially(editorRoot.current,e.currentTarget as HTMLElement,
      direction,".morph-tab-manager-action,.morph-tab-smart-choice,.morph-tab-smart-rule-picker,.morph-tab-smart-option");
    if(!moved&&direction==="left")onFocusRail();
    else if(!moved&&direction==="up")backRef.current?.focus();
  };
  const available=SMART_RULES.filter(x=>!rules.some(rule=>rule.type===x.id));
  const count=useMemo(()=>gamesForLibraryTab({...tab,mode:"smart",rules,ruleJoin:join},games).games.length,
    [games,tab,rules,join]);
  const availableAt=(index:number)=>SMART_RULES.filter(x=>
    !rules.some((rule,i)=>i!==index&&rule.type===x.id));
  const select=(index:number,type:SmartRuleType)=>{
    setRules(prev=>prev.map((rule,i)=>i===index?{type}:rule));
    setChoosingIndex(null);
    window.requestAnimationFrame(()=>rowRefs.current[index]?.focus());
  };
  const closeChoices=(index:number)=>{
    setChoosingIndex(null);
    window.requestAnimationFrame(()=>rowRefs.current[index]?.focus());
  };
  const add=()=>{
    if(available.length>=1)setRules(prev=>[...prev,{type:available[0].id}]);
  };
  const save=async()=>{
    if(busy)return;
    setBusy(true);setError("");
    try{
      if(await onSave(rules,join))onClose();
    }catch(e){
      setError(e instanceof Error?e.message:"Unable to save rules");
    }finally{setBusy(false);}
  };
  return <div className="morph-tab-smart-editor" ref={editorRoot}>
    <div className="morph-tab-smart-heading">
      <Focusable ref={el=>{backRef.current=el;firstRef.current=el;}}
        className="morph-tab-manager-action" focusClassName="morph-focused" noFocusRing
        onActivate={onClose} onCancelButton={onClose}
        onButtonDown={directional}><MdArrowBack/> Back</Focusable>
      <div><h3>Smart Rules</h3><p>{tab.title}</p></div>
      <Focusable className="morph-tab-manager-action morph-tab-manager-primary"
        focusClassName="morph-focused" noFocusRing
        onActivate={()=>void save()} onCancelButton={onClose} onButtonDown={directional}>
        <MdCheck/> Save Rules
      </Focusable>
    </div>
    <div className="morph-tab-smart-body">
      <div className="morph-tab-smart-summary">
        <MdFilterAlt/>
        <div><strong>{count} matching games</strong>
          <span>Live preview from the current library</span></div>
      </div>
      <div className="morph-tab-smart-join">
        <span className="morph-tab-manager-caption">MATCH CONDITIONS</span>
        <Focusable className={"morph-tab-smart-choice"+(join==="all"?" morph-tab-smart-choice-active":"")}
          focusClassName="morph-focused" noFocusRing onActivate={()=>setJoin("all")}
          onCancelButton={onClose} onButtonDown={directional}>ALL · AND</Focusable>
        <Focusable className={"morph-tab-smart-choice"+(join==="any"?" morph-tab-smart-choice-active":"")}
          focusClassName="morph-focused" noFocusRing onActivate={()=>setJoin("any")}
          onCancelButton={onClose} onButtonDown={directional}>ANY · OR</Focusable>
      </div>
      <div className="morph-tab-smart-rules">
        {rules.map((rule,index)=>
          <div className="morph-tab-smart-rule" key={index}>
            <span className="morph-tab-smart-rule-number">{index+1}</span>
            <Focusable ref={el=>{rowRefs.current[index]=el;}}
              className="morph-tab-smart-rule-picker" focusClassName="morph-focused"
              noFocusRing onActivate={()=>setChoosingIndex(current=>current===index?null:index)}
              onCancelButton={choosingIndex===index?()=>closeChoices(index):onClose}
              onButtonDown={directional}>
              <strong>{label(rule.type)}</strong>
              <span>{choosingIndex===index?"Select below":"Change condition"}</span>
              <MdSettingsSuggest/>
            </Focusable>
            <Focusable className="morph-tab-manager-action morph-tab-manager-danger"
              focusClassName="morph-focused" noFocusRing
              onActivate={()=>{setChoosingIndex(null);setRules(current=>current.filter((_,i)=>i!==index));}}
              onCancelButton={onClose} onButtonDown={directional}
              onOKActionDescription={"Remove "+label(rule.type)}>
              <MdDeleteOutline/> Remove
            </Focusable>
            {choosingIndex===index&&<div className="morph-tab-smart-options"
              aria-label="Available Smart conditions">
              {availableAt(index).map((item,optionIndex)=>
                <Focusable key={item.id}
                  ref={el=>{optionRefs.current[optionIndex]=el;}}
                  className={"morph-tab-smart-option"+(item.id===rule.type?" morph-tab-smart-option-current":"")}
                  focusClassName="morph-focused" noFocusRing
                  onActivate={()=>select(index,item.id)}
                  onCancelButton={()=>closeChoices(index)}
                  onButtonDown={directional}>
                  {item.title}{item.id===rule.type?<MdCheck/>:null}
                </Focusable>)}
            </div>}
          </div>
        )}
        {!rules.length&&<div className="morph-tab-smart-empty">
          No conditions. This tab matches all games unless manually excluded.
        </div>}
      </div>
      <Focusable className="morph-tab-manager-action" focusClassName="morph-focused"
        noFocusRing onActivate={add} onCancelButton={onClose}
        onButtonDown={directional}>
        <MdAdd/> {available.length?"Add condition":"All conditions used"}
      </Focusable>
      <p className="morph-tab-manager-note">
        Select a condition to choose from the available rules.
        Repeated conditions are prevented. With AND, every condition
        must match; OR accepts any. Manual Include/Exclude overrides are
        configured in Tab Manager and always take priority.
      </p>
      {error&&<p role="alert" className="morph-tab-manager-error">{error}</p>}
      {busy&&<p className="morph-tab-manager-note">Saving rules…</p>}
      <Focusable className="morph-tab-manager-action" focusClassName="morph-focused"
        noFocusRing onActivate={onClose} onCancelButton={onClose}
        onButtonDown={directional}>
        <MdClose/> Cancel
      </Focusable>
    </div>
  </div>;
}
