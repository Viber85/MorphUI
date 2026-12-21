import * as DeckyUI from "@decky/ui";
import {Component,createElement,type ComponentType,type ReactNode} from "react";
import {resolveNativeMenu,resolveMenuOpener,validAppId,matchesOverview,isMenuClass,type ResolvedMenu,type MenuLookup} from "./nativeGameMenuCore";

let cached:ResolvedMenu|undefined;
let diagnostic="No game menu request yet.";
const subscribers=new Set<()=>void>();
export const getNativeGameMenuDiagnostic=()=>diagnostic;
export function subscribeNativeGameMenuDiagnostic(fn:()=>void){subscribers.add(fn);return ()=>{subscribers.delete(fn);};}
function report(code:string,detail:string,error?:unknown){
  diagnostic=code+" · "+detail+(error===undefined?"":" · "+String(error).slice(0,200));
  if(code==="OK")console.info("[MorphUI] Steam menu",diagnostic);
  else console.warn("[MorphUI] Steam menu",diagnostic);
  for(const fn of subscribers)fn();
}
function fail(code:string,detail:string,error?:unknown):false{
  cached=undefined;report(code,detail,error);return false;
}
function lookup():MenuLookup{
  // Decky 4 exposes webpack exports and Decky 5 exposes Vite scopes.
  // Read the runtime API lazily; optional members are absent on older releases.
  return DeckyUI as unknown as MenuLookup;
}

export function findNativeGameMenu():ResolvedMenu|null{
  return cached??(cached=resolveNativeMenu(lookup()))??null;
}

// A menu component may fail during React rendering, after showContextMenu
// returned. Capture that failure too without crashing Steam Home.
class NativeMenuBoundary extends Component<{children:ReactNode;onFailure:(e:unknown)=>void},{failed:boolean}>{
  state={failed:false};
  static getDerivedStateFromError(){return {failed:true};}
  componentDidCatch(error:unknown){this.props.onFailure(error);}
  render(){return this.state.failed?null:this.props.children;}
}
function targetElement(anchor:EventTarget|null):Element|null{
  // Steam can host components in another window; instanceof Element is not
  // reliable across windows. Use the actual card's owner document.
  const element=anchor as Element|null;
  if(element?.nodeType===1&&element.isConnected)return element;
  const doc=element?.ownerDocument??window.document;
  return doc.activeElement??doc.body;
}
export function showNativeGameOptions(gameId:number,anchor:EventTarget|null):boolean{
  if(!validAppId(gameId))return fail("ID","Invalid Steam app ID");
  const runtime=lookup();
  const api=typeof runtime.findModuleScopeByVar==="function"?"Vite scopes":typeof runtime.findVar==="function"?"Vite vars":"exports";
  let stage="discover";
  try{
    const target=targetElement(anchor);
    if(!target)return fail("ANCHOR","No connected target · "+api);
    const ownerWindow=target.ownerDocument?.defaultView??window;
    stage="overview";
    const store=(ownerWindow as any).appStore??(window as any).appStore;
    const overview=store?.GetAppOverviewByAppID?.(gameId)??store?.GetAppOverviewByAppID?.(gameId|0);
    if(!matchesOverview(overview,gameId))return fail("OVERVIEW","App "+gameId+" · "+api);
    stage="discover";
    const menu=findNativeGameMenu();
    if(!menu){
      let hasClass=false;
      try{hasClass=!!(runtime.findVar?.(isMenuClass)??runtime.findModuleExport?.(isMenuClass));}catch{}
      return fail("DISCOVERY","Native wrapper not found · "+api+" · class "+(hasClass?"found":"not found")+" · app "+gameId);
    }
    stage="opener";
    const open=resolveMenuOpener(runtime);
    if(!open)return fail("OPENER","Native context menu host unavailable · "+menu.source);
    stage="options";
    const opts=menu.options?.()??{bFitToWindow:true};
    if(!opts||typeof opts!=="object")return fail("OPTIONS","Invalid native menu options · "+menu.source);
    const element=createElement(menu.render as ComponentType<any>,{
      overview,client:"mostavailable",launchSource:1000,bInGamepadUI:true,ownerWindow
    });
    let handle:{Hide?:()=>void}|undefined;
    let renderFailed=false;
    const wrapped=createElement(NativeMenuBoundary,{
      children:element,
      onFailure:error=>{
        renderFailed=true;fail("RENDER","App "+gameId+" · "+menu.source,error);
        try{handle?.Hide?.();}catch{}
      }
    });
    stage="open";
    handle=open(wrapped,target,opts);
    if(renderFailed)return false;
    if(!handle)return fail("HANDLE","Steam returned no menu instance · "+menu.source);
    report("OK","App "+gameId+" · "+menu.source+(menu.options?" · native options":" · fit-to-window"));
    return true;
  }catch(error){return fail("EXCEPTION",stage+" · app "+gameId+" · "+api,error);}
}
