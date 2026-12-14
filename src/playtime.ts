// Steam shortcuts and provider tiles have different IDs. Keep one total per product.
const active=new Map<number,{key:string;at:number;total:number;seen:boolean;instances:Set<number>}>();
const productKey=(account:string,provider:string,product:string)=>"morph.play."+account+"."+provider+"."+product;
const alias=(account:string,id:number)=>"morph.shortcut."+account+"."+(id>>>0);
function value(k:string){
 try{return localStorage.getItem(k)||""}catch{return ""}
}
function put(k:string,v:string){
 try{localStorage.setItem(k,v)}catch{}
}
function overview(id:number){
 try{const store=(window as any).appStore;return store?.GetAppOverviewByAppID?.(id>>>0)??store?.GetAppOverviewByAppID?.(id|0)}catch{return undefined}
}
function stored(k:string){return Math.max(0,Number(value(k))||0)}
function native(id:number){return Math.max(0,Number(overview(id)?.minutes_playtime_forever)||0)*60000}
export function linkShortcut(account:string,provider:string,product:string,id:number){
 if(!account||!product||!id)return;
 id=id>>>0;
 const key=productKey(account,provider,product);
 if(value(alias(account,id))!==key)put(alias(account,id),key);
 if(!active.get(id)?.seen)active.set(id,{key,at:performance.now(),total:Math.max(stored(key),native(id)),seen:false,instances:new Set()});
}
function sample(id:number,end=false){
 const s=active.get(id);if(!s)return;
 const now=performance.now(),dt=now-s.at;
 const o=overview(id);
 let live=false;
 try{live=o?.BIsRunning?.()===true}catch{}
 const running=live||!!s.instances.size||o?.running===true||o?.is_running===true||o?.m_bIsRunning===true;
 if(s.seen&&(running||end||dt<10000)){
  s.total+=Math.max(0,dt);
  put(s.key,String(s.total));
 }
 if(end||(!running&&(s.seen||dt>90000))){active.delete(id);return}
 if(running){s.at=now;s.seen=true}
}
export function watchPlaytime(account:()=>string){
 const sub=(window as any).SteamClient?.GameSessions?.RegisterForAppLifetimeNotifications?.((v:any)=>{
  let id=Number(v.unAppID??v.nAppID)>>>0;
  if((!id||!active.has(id))&&v.ulGameID)try{id=Number(BigInt(v.ulGameID)>>32n)>>>0}catch{}
  if(!id&&!v.bRunning)id=[...active].find(([,s])=>s.instances.has(v.nInstanceID))?.[0]??0;
  if(!id)return;
  const user=account(),key=value(alias(user,id));
  if(v.bRunning&&key&&!active.has(id))active.set(id,{key,at:performance.now(),total:Math.max(stored(key),native(id)),seen:false,instances:new Set()});
  const s=active.get(id);if(!s)return;
  if(v.bRunning)s.instances.add(v.nInstanceID);else s.instances.delete(v.nInstanceID);
  sample(id,!v.bRunning&&!s.instances.size);
 });
 const timer=setInterval(()=>active.forEach((_,id)=>sample(id)),5000);
 return ()=>{clearInterval(timer);sub?.unregister?.();active.forEach((_,id)=>sample(id,true))};
}
export function yourPlaytime(account:string,g:{provider?:string;providerId?:string;id:number;playtimeKnown?:boolean;playtimeMinutes:number},shortcut?:number){
 const id=g.provider?shortcut:g.id;
 const key=g.provider&&g.providerId?productKey(account,g.provider,g.providerId):id?value(alias(account,id)):"";
 if(!key)return g.playtimeKnown?(g.playtimeMinutes/60).toFixed(1)+" h":"—";
 const ms=Math.max(stored(key),id?native(id):0,g.playtimeMinutes*60000);
 if(ms>0&&ms<60000)return "< 1 min";
 if(ms>0&&ms<360000)return Math.max(1,Math.floor(ms/60000))+" min";
 return (ms/3600000).toFixed(1)+" h";
}
