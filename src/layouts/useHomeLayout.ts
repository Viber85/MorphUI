import {useEffect,useRef,useState} from "react";
import {callable} from "@decky/api";
import {DEFAULT_HOME_LAYOUT,normalizeHomeLayoutId,HOME_LAYOUT_IDS,type HomeLayoutId} from "./homeLayoutRegistry";
import {nextLayoutId} from "./layoutSelectionCore";
const load=callable<[],{ok:boolean;layout?:string}>("get_home_layout");
const save=callable<[string],{ok:boolean;layout?:string}>("save_home_layout");
export function useHomeLayout(){
 const [id,setId]=useState<HomeLayoutId>(DEFAULT_HOME_LAYOUT),[ready,setReady]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState("");
 const live=useRef(false),lock=useRef(false);
 useEffect(()=>{live.current=true;let current=true;void load().then(r=>{if(!current)return;if(!r.ok)throw Error("Unable to load Home layout");setId(normalizeHomeLayoutId(r.layout));setReady(true);}).catch(()=>{if(current)setError("Unable to load Home layout");});return()=>{current=false;live.current=false;};},[]);
 const select=async(next:HomeLayoutId)=>{if(!ready||lock.current||!HOME_LAYOUT_IDS.includes(next)||next===id)return false;lock.current=true;setBusy(true);setError("");try{const r=await save(next);if(!r.ok||r.layout!==next)throw Error("Unable to save Home layout");if(live.current)setId(next);return true;}catch{if(live.current)setError("Unable to save Home layout");return false;}finally{lock.current=false;if(live.current)setBusy(false);}};
 return {id,ready,busy,error,select,next:()=>select(nextLayoutId(HOME_LAYOUT_IDS,id))};
}
