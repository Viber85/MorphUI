import {appId,eventAppId,runningAppIds,PlaytimeLedger} from "./playtimeCore";

const productKey=(account:string,provider:string,product:string)=>"morph.play."+account+"."+provider+"."+product;
const shortcutKey=(account:string,id:number)=>productKey(account,"shortcut",String(id>>>0));
const alias=(account:string,id:number)=>"morph.shortcut."+account+"."+(id>>>0);
function value(k:string){try{return localStorage.getItem(k)||""}catch{return ""}}
function put(k:string,v:string){try{localStorage.setItem(k,v)}catch{}}
function stored(k:string){const n=Number(value(k));return Number.isFinite(n)?Math.max(0,n):0}
const subscribers=new Set<()=>void>();
export function subscribePlaytime(fn:()=>void){subscribers.add(fn);return ()=>{subscribers.delete(fn);};}
const write=(k:string,ms:number)=>{put(k,String(ms));for(const fn of subscribers)fn();};
const ledger=new PlaytimeLedger({read:stored,write});
function overview(id:number){
 try{const store=(window as any).appStore;return store?.GetAppOverviewByAppID?.(id>>>0)??store?.GetAppOverviewByAppID?.(id|0)??store?.m_mapApps?.get?.(id|0)??store?.m_mapApps?.get?.(id>>>0)}catch{return undefined}
}
function native(id:number){
 const n=Number(overview(id)?.minutes_playtime_forever);
 return Number.isFinite(n)?Math.max(0,n)*60000:0;
}
function runningOverview(id:number){
 try{const o=overview(id);return (typeof o?.BIsRunning==="function"&&o.BIsRunning()===true)||o?.running===true||o?.is_running===true||o?.m_bIsRunning===true}catch{return false}
}
const keyFor=(account:string,id:number)=>value(alias(account,id))||shortcutKey(account,id);
const watched=new Map<number,{account:string;until:number}>();
let activeAccount="";
export function trackShortcut(account:string,id:number){
 const normalized=appId(id);if(!account||normalized===null)return;
 watched.set(normalized,{account,until:performance.now()+90000});
}
export function linkShortcut(account:string,provider:string,product:string,id:number){
 const normalized=appId(id);if(!account||!product||normalized===null)return;
 id=normalized;
 const key=productKey(account,provider,product);
 const previous=keyFor(account,id);
 if(previous!==key){
  if(activeAccount===account){
   if(previous===shortcutKey(account,id))ledger.rekey(id,key,native(id),performance.now());
   else ledger.stop(id,performance.now());
  }
  const base=Math.max(stored(key),previous===shortcutKey(account,id)?stored(previous):0,native(id));
  if(base>stored(key))write(key,base);
  put(alias(account,id),key);
 }
 trackShortcut(account,id);
}
function nativeRunningApps():Set<number>|null{
 try{return runningAppIds((window as any).SteamUIStore?.RunningApps)}catch{return null}
}
export type ActivityObserver={running:(account:string,id:number,mono:number,wall:number)=>void;stopped:(account:string,id:number,mono:number,wall:number)=>void;reset:(account:string)=>void};
export function watchPlaytime(account:()=>string,activity?:ActivityObserver){
 const observed=new Set<number>();
 const instances=new Map<number,Set<string>>();
 const misses=new Map<number,number>();
 const stoppedUntil=new Map<number,number>();
 let subscription:{unregister?:()=>void}|undefined;
 let subscribed=false;
 const syncAccount=()=>{
  const next=account()||"";
  if(next!==activeAccount){
   activity?.reset(activeAccount);observed.clear();ledger.stopAll(performance.now());instances.clear();misses.clear();stoppedUntil.clear();activeAccount=next;
  }
  return next;
 };
 const allowed=(user:string,id:number)=>id>=0x80000000||!!value(alias(user,id))||watched.get(id)?.account===user||ledger.has(id);
 const onLifetime=(event:any)=>{
  if(!event||typeof event.bRunning!=="boolean")return;
  const user=syncAccount();if(!user)return;
  let id=eventAppId(event);
  const instance=event.nInstanceID==null?null:String(event.nInstanceID);
  if(id===null&&instance!==null&&!event.bRunning)id=[...instances].find(([,ids])=>ids.has(instance))?.[0]??null;
  if(id===null||!activity&&!allowed(user,id))return;
  const now=performance.now();
  if(event.bRunning){
   const set=instances.get(id)??new Set<string>();
   set.add(instance??"app");instances.set(id,set);
   misses.delete(id);stoppedUntil.delete(id);
   if(allowed(user,id))ledger.start(id,keyFor(user,id),native(id),now);
   if(activity){observed.add(id);activity.running(user,id,now,Date.now());}
  }else{
   const set=instances.get(id);
   if(instance!==null&&set&&!set.has("app"))set.delete(instance);
   else set?.clear();
   if(set?.size)return;
   instances.delete(id);misses.delete(id);watched.delete(id);
   stoppedUntil.set(id,now+10000);
   ledger.stop(id,now);
   if(activity){observed.delete(id);activity.stopped(user,id,now,Date.now());}
  }
 };
 const connect=()=>{
  if(subscribed)return;
  try{
   const sessions=(window as any).SteamClient?.GameSessions;
   if(typeof sessions?.RegisterForAppLifetimeNotifications==="function"){
    subscription=sessions.RegisterForAppLifetimeNotifications(onLifetime);subscribed=true;
   }
  }catch(error){console.warn("[MorphUI] Steam playtime lifetime subscription unavailable",error);}
 };
 const poll=()=>{
  const user=syncAccount();if(!user)return;
  connect();
  const now=performance.now(),running=nativeRunningApps();
  for(const [id,until] of stoppedUntil)if(now>=until)stoppedUntil.delete(id);
  for(const [id,pending] of watched)if(pending.until<now&&pending.account!==user)watched.delete(id);
  const ids=new Set([...ledger.ids(),...observed,...instances.keys(),...watched.keys(),...(running??[])]);
  for(const id of ids){
   if(!activity&&!allowed(user,id))continue;
   const pending=watched.get(id);
   if(pending&&pending.until<now)watched.delete(id);
   if(stoppedUntil.has(id))continue;
   const reported=running?.has(id)===true||runningOverview(id);
   if(reported){
    misses.delete(id);if(allowed(user,id))ledger.start(id,keyFor(user,id),native(id),now);if(activity){observed.add(id);activity.running(user,id,now,Date.now());}continue;
   }
   if(instances.has(id)){
    // If Steam exposes an authoritative running list, tolerate its brief
    // startup lag and recover from dropped stop notifications.
    if(running===null||(misses.get(id)??0)<2){
     if(running!==null)misses.set(id,(misses.get(id)??0)+1);
     if(allowed(user,id))ledger.start(id,keyFor(user,id),native(id),now);if(activity){observed.add(id);activity.running(user,id,now,Date.now());}continue;
    }
    instances.delete(id);misses.delete(id);
   }
   ledger.stop(id,now);
   if(activity){observed.delete(id);activity.stopped(user,id,now,Date.now());}
  }
  ledger.tick(now);
 };
 poll();
 const timer=setInterval(poll,5000);
 return ()=>{clearInterval(timer);subscription?.unregister?.();activity?.reset(activeAccount);observed.clear();ledger.stopAll(performance.now());activeAccount="";};
}
export function yourPlaytimeMinutes(account:string,g:{provider?:string;providerId?:string;id:number;nonSteam?:boolean;playtimeKnown?:boolean;playtimeMinutes:number},shortcut?:number){
 const id=appId(g.provider?shortcut:g.id);
 const key=account?(g.provider&&g.providerId?productKey(account,g.provider,g.providerId):id&&(g.nonSteam||id>=0x80000000||value(alias(account,id)))?keyFor(account,id):""):"";
 if(!key)return g.playtimeKnown?Math.max(0,g.playtimeMinutes):null;
 const ms=Math.max(stored(key),id?native(id):0,Math.max(0,g.playtimeMinutes||0)*60000);
 if(ms===0&&!g.playtimeKnown&&!value(key))return null;
 return ms/60000;
}
export function yourPlaytime(account:string,g:Parameters<typeof yourPlaytimeMinutes>[1],shortcut?:number){
 const minutes=yourPlaytimeMinutes(account,g,shortcut);if(minutes===null)return "—";
 const ms=minutes*60000;
 if(ms>0&&ms<60000)return "< 1 min";
 if(ms>0&&ms<360000)return Math.max(1,Math.floor(ms/60000))+" min";
 return (ms/3600000).toFixed(1)+" h";
}
