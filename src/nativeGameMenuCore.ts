// The new Steam client keeps non-exported menu components in Vite module scopes.
// Match the native class by its stable actions, as SteamGridDB 1.9 does, and
// keep the native wrapper that supplies navigator/instance context.
type Fn=(...args:any[])=>any;
type Scope=Record<string,unknown>;
type Predicate=(value:unknown)=>boolean;
export type MenuLookup={
  findModuleByExport?:(p:Predicate)=>unknown;
  findModuleScopeByVar?:(p:Predicate)=>unknown;
  findVar?:(p:Predicate)=>unknown;
  findModuleExport?:(p:Predicate)=>unknown;
  showContextMenu?:unknown;
};
export type ResolvedMenu={render:Fn;options?:Fn;source:string};
export function sourceOf(value:unknown):string{
  try{return typeof value==="function"?String(value.toString()):"";}catch{return "";}
}
export function isMenuClass(value:unknown):boolean{
  try{
    const p=(value as Fn|undefined)?.prototype;
    return typeof p?.AddToNewCollection==="function"&&typeof p?.AddToFavorites==="function"&&typeof p?.BuildManageSubmenu==="function";
  }catch{return false;}
}
const isOptions=(value:unknown)=>{const s=sourceOf(value);return s.includes("bFitToWindow")&&s.includes("LibraryContextMenu");};
const isWrapper=(value:unknown)=>{const s=sourceOf(value);return /\bnavigator\s*:/.test(s)&&/\binstance\s*:/.test(s)&&!isMenuClass(value)&&!isOptions(value);};
const isOpener=(value:unknown)=>{const s=sourceOf(value);return s.includes("GetContextMenuManagerFromWindow(")&&s.includes(".CreateContextMenuInstance(");};
function entries(scope:unknown):[string,unknown][]{
  if(!scope||typeof scope!=="object")return [];
  const output:[string,unknown][]=[];
  for(const key of Object.keys(scope)){try{output.push([key,(scope as Scope)[key]]);}catch{}}
  return output;
}
function unique(values:unknown[]):Fn|undefined{
  const f=[...new Set(values.filter(v=>typeof v==="function"))] as Fn[];
  return f.length===1?f[0]:undefined;
}
function references(value:unknown,name:string):boolean{
  if(!/^[a-zA-Z_$][\w$]*$/.test(name))return false;
  const escaped=name.replace(/\$/g,"\\$");
  // JSX factory first argument or React.createElement first argument.
  return new RegExp("(?:\\(|,)\\s*"+escaped+"\\s*,").test(sourceOf(value));
}
function inspect(scope:unknown,source:string):ResolvedMenu|undefined{
  const all=entries(scope);
  const classes=all.filter(([,v])=>isMenuClass(v));
  const options=unique(all.filter(([,v])=>isOptions(v)).map(([,v])=>v));
  const candidates=all.filter(([,v])=>isWrapper(v)).map(([,v])=>v);
  const linked=unique(candidates.filter(v=>classes.some(([name,c])=>references(v,name)||references(v,(c as Fn).name))));
  // Require the old options marker and a unique wrapper when there is no
  // class reference. Vite scopes may contain hundreds of unrelated functions.
  const render=linked??(options?unique(candidates):undefined);
  if(render)return {render,options,source};
}
function search(lookup:MenuLookup,key:keyof MenuLookup,p:Predicate):unknown{
  try{
    const fn=lookup[key];return typeof fn==="function"?fn(p):undefined;
  }catch{return undefined;}
}
export function resolveNativeMenu(lookup:MenuLookup):ResolvedMenu|undefined{
  const scope=search(lookup,"findModuleScopeByVar",isMenuClass);
  const vite=inspect(scope,"vite class scope")??inspect(search(lookup,"findModuleScopeByVar",isOptions),"vite options scope");
  if(vite)return vite;
  const legacy=inspect(search(lookup,"findModuleByExport",isOptions),"module exports")??inspect(search(lookup,"findModuleByExport",isMenuClass),"class exports");
  if(legacy)return legacy;
  // Some runtime versions expose findVar but not the scope accessor. The
  // wrapper must reference the discovered native class in that case.
  const native=search(lookup,"findVar",isMenuClass) as Fn|undefined;
  if(native?.name&&/LibraryContextMenu/i.test(native.name)){
    const wrapper=search(lookup,"findVar",v=>isWrapper(v)&&references(v,native.name));
    if(typeof wrapper==="function")return {render:wrapper as Fn,options:search(lookup,"findVar",isOptions) as Fn|undefined,source:"vite class reference"};
  }
}
export function resolveMenuOpener(lookup:MenuLookup):Fn|undefined{
  if(typeof lookup.showContextMenu==="function")return lookup.showContextMenu as Fn;
  const opener=search(lookup,"findVar",isOpener)??search(lookup,"findModuleExport",isOpener);
  return typeof opener==="function"?opener as Fn:undefined;
}
export function validAppId(id:number):boolean{return Number.isSafeInteger(id)&&id>0&&id<=0xffffffff;}
export function matchesOverview(overview:unknown,id:number):boolean{
  const appid=Number((overview as {appid?:unknown}|null)?.appid);
  return Number.isInteger(appid)&&appid!==0&&(appid>>>0)===id;
}
