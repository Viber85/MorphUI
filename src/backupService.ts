import {callable,toaster} from "@decky/api";
import {getActiveUserId,getLibraryGames} from "./steam";
import {gameState,readJobs,steamStatus} from "./DownloadOptions";
import {ALL_BACKUP_CATEGORIES,backupDue,collectBrowser,defaultBackupPrefs,localCategory,mergeBrowser,normalizeBackupPrefs,type BackupPrefs,type BrowserData,type BackupCategory} from "./backupCore";
type Result<T>={ok:boolean;result?:T;reason?:string};
export type Destination={id:string;label:string;path:string};
export type BackupFile={name:string;size:number;modified:number};
export type Manifest={format:number;version:string;account:string;created:string;kind:string;categories:BackupCategory[];size:number};
export type Preview={manifest:Manifest;sha256:string;local:BrowserData;files:number;sessions:number;games:number;artwork?:number;artworkBytes?:number};
type Created={name:string;path:string;size:number;manifest:Manifest};
type Restored={safety:string;recognized:number;skipped:number;local:BrowserData};
const destinations=callable<[],Result<Destination[]>>("backup_destinations");
const list=callable<[string,string],Result<BackupFile[]>>("backup_list");
const create=callable<[string,string,BackupCategory[],BrowserData,boolean],Result<Created>>("backup_create");
const inspect=callable<[string,string,string],Result<Preview>>("backup_inspect");
const restore=callable<[string,string,string,string,BackupCategory[],BrowserData,number[]],Result<Restored>>("backup_restore");
function unwrap<T>(r:Result<T>):T{if(!r?.ok||r.result===undefined)throw Error(r?.reason||"Backup operation failed");return r.result;}
const key=(a:string)=>"morph.backup.config."+a;
export function backupPrefs(a:string):BackupPrefs{try{return normalizeBackupPrefs(JSON.parse(localStorage.getItem(key(a))||"null"))}catch{return defaultBackupPrefs()}}
export function saveBackupPrefs(a:string,v:BackupPrefs){localStorage.setItem(key(a),JSON.stringify(v));window.dispatchEvent(new Event("morph-backup-settings"))}
let busy=false,restored=false;
let autoAttempt=0;
export const backupBusy=()=>busy;
export const restorePending=()=>restored;
export async function backupDestinations(){return unwrap(await destinations())}
export async function backupFiles(a:string,d:string){return unwrap(await list(d,a))}
export async function previewBackup(a:string,d:string,n:string){return unwrap(await inspect(d,n,a))}
export async function createBackup(a:string,p:BackupPrefs,automatic=false){
 if(busy||restored)throw Error("Backup manager is busy or restart is required.");
 if(!a||getActiveUserId()!==a)throw Error("Steam account changed");
 busy=true;
 try{
  const result=unwrap(await create(p.destination,a,p.categories,collectBrowser(localStorage,a,p.categories),automatic));
  if(getActiveUserId()===a){const now=backupPrefs(a);saveBackupPrefs(a,{...now,last:Date.now(),lastFile:result.path,error:undefined})}
  return result;
 }finally{busy=false}
}
export async function restoreBackup(a:string,d:string,n:string,p:Preview,categories:BackupCategory[]){
 if(busy||restored)throw Error("Backup manager is busy or restart is required.");
 if(!a||getActiveUserId()!==a)throw Error("Steam account changed");
 if(gameState()===true)throw Error("Close running games before restoring.");
 busy=true;
 let undo:(()=>void)|undefined;
 try{
  const jobs=await readJobs(a,false);
  const steam=steamStatus().items;
  if(jobs.some(j=>["starting","downloading","paused","queued"].includes(j.status))||steam?.some(j=>["starting","downloading","paused","queued","updating"].includes(j.status)))throw Error("Finish active downloads before restoring.");
  if(getActiveUserId()!==a)throw Error("Steam account changed");
  const current=collectBrowser(localStorage,a,categories);
  const ids=new Set(getLibraryGames().filter(g=>g.nonSteam).map(g=>g.id>>>0));
  const values=Object.fromEntries(Object.entries(p.local).filter(([k])=>categories.includes(localCategory(k,a)!)));
  // Stage browser writes first. Quota errors cannot leave the backend partially restored.
  undo=mergeBrowser(localStorage,a,categories,values,ids);
  const result=unwrap(await restore(d,n,a,p.sha256,categories,current,[...ids]));
  undo=undefined;restored=true;
  return result;
 }catch(error){undo?.();throw error}finally{busy=false}
}
export function startAutomaticBackups(){
 let stopped=false;
 const tick=async()=>{
  if(stopped||busy||restored||gameState()===true)return;
  const a=getActiveUserId();if(!a)return;
  const p=backupPrefs(a);const now=Date.now();
  if(!backupDue(p,now)||now-autoAttempt<15*60000)return;
  autoAttempt=now;
  try{
   await createBackup(a,p,true);
   if(!stopped)toaster.toast({title:"MorphUI · Backup",body:"Automatic backup verified."});
  }catch(e){if(!stopped&&getActiveUserId()===a)saveBackupPrefs(a,{...backupPrefs(a),error:String(e).slice(0,180)})}
 };
 const initial=window.setTimeout(tick,30000);
 const timer=window.setInterval(tick,15*60000);
 return ()=>{stopped=true;window.clearTimeout(initial);window.clearInterval(timer)};
}
