import type {Point,Direction} from "./navigation.ts";
import {railStep} from "./navigation.ts";
export const BACKUP_CATEGORIES=[
 ["appearance","Customize UI","Home layouts, colors and geometry"],
 ["library","Library","Tabs, smart rules and sorting"],
 ["completed","Completed Games","Completion dates and statistics"],
 ["activity","Game Activity","Sessions, lifetime playtime and filters"],
 ["recommendations","What to Play","Game metadata and dismissed picks"],
 ["artwork","Artwork","Custom covers, cache and cropping"],
 ["setup","Game Setup","GOG / Epic install and shortcut metadata"],
 ["downloads","Downloads","Limits and download settings"]
] as const;
export type BackupCategory=typeof BACKUP_CATEGORIES[number][0];
export const ALL_BACKUP_CATEGORIES=BACKUP_CATEGORIES.map(c=>c[0]);
export type BackupPrefs={destination:string;categories:BackupCategory[];schedule:"off"|"daily"|"weekly";last:number;lastFile?:string;error?:string};
export const defaultBackupPrefs=():BackupPrefs=>({destination:"internal",categories:[...ALL_BACKUP_CATEGORIES],schedule:"off",last:0});
export function normalizeBackupPrefs(raw:unknown):BackupPrefs{
 const v=raw as Partial<BackupPrefs>|null;
 if(!v||typeof v!=="object")return defaultBackupPrefs();
 const categories=Array.isArray(v.categories)?ALL_BACKUP_CATEGORIES.filter(k=>v.categories!.includes(k)):[...ALL_BACKUP_CATEGORIES];
 return {destination:typeof v.destination==="string"&&v.destination.length<256?v.destination:"internal",categories:categories.length?categories:[...ALL_BACKUP_CATEGORIES],schedule:v.schedule==="daily"||v.schedule==="weekly"?v.schedule:"off",last:typeof v.last==="number"&&Number.isFinite(v.last)&&v.last>=0?v.last:0,lastFile:typeof v.lastFile==="string"?v.lastFile:undefined,error:typeof v.error==="string"?v.error:undefined};
}
export function localCategory(key:string,account:string):BackupCategory|undefined{
 if(!/^[1-9][0-9]{0,9}$/.test(account)||key.length>400)return;
 if(["morphui.recommendation.metadata.v2","morphui.recommendation.metadata.v3","morphui.recommendation.hidden."+account].includes(key))return "recommendations";
 if(key==="morph.downloads."+account)return "downloads";
 if(key==="morph.library.sort."+account)return "library";
 if(["morph.activity.filter."+account,"morph.activity.outbox."+account].includes(key)||new RegExp("^morph\\.play\\."+account+"\\.(gog|epic|shortcut)\\.[A-Za-z0-9_.-]{1,160}$").test(key))return "activity";
 if(new RegExp("^morph\\.shortcut\\."+account+"\\.[0-9]{1,10}$").test(key))return "setup";
 if(new RegExp("^morph\\.ribbon\\.crop\\."+account+"\\.(steam|gog|epic)\\.[A-Za-z0-9_.-]{1,160}$").test(key))return "artwork";
}
export type BrowserData=Record<string,string>;
type StorageLike=Pick<Storage,"length"|"key"|"getItem"|"setItem"|"removeItem">;
export function collectBrowser(storage:StorageLike,account:string,categories:BackupCategory[]):BrowserData{
 const result:BrowserData={};let length=0;
 for(let i=0;i<storage.length;i++){
  const key=storage.key(i);if(!key||!categories.includes(localCategory(key,account)!))continue;
  const value=storage.getItem(key);if(value===null)continue;
  length+=key.length+value.length;if(length>6*1024*1024)throw Error("Browser data exceeds backup size limit");
  result[key]=value;
 }
 return result;
}
export function mergeBrowser(storage:StorageLike,account:string,categories:BackupCategory[],data:BrowserData,liveShortcuts:ReadonlySet<number>){
 const undo:Array<[string,string|null]>=[];
 const rollback=()=>{for(const [k,v] of undo.reverse())if(v===null)storage.removeItem(k);else storage.setItem(k,v)};
 try{
  for(const [key,value] of Object.entries(data)){
   const category=localCategory(key,account);
   if(!category||!categories.includes(category)||typeof value!=="string")throw Error("Unexpected browser data");
   if(key.startsWith("morph.shortcut.")&&!liveShortcuts.has(Number(key.split(".").pop())))continue;
   const prior=storage.getItem(key);let next=value;
   if(key.startsWith("morph.play.")&&prior!==null)next=String(Math.max(Number(prior)||0,Number(value)||0));
   if(key.startsWith("morph.activity.outbox.")&&prior!==null){
    const rows=[...JSON.parse(prior),...JSON.parse(value)] as Array<{id:string;end:number}>;
    const map=new Map<string,{id:string;end:number}>();
    for(const row of rows)if(row&&typeof row.id==="string"&&(!map.has(row.id)||row.end>=map.get(row.id)!.end))map.set(row.id,row);
    next=JSON.stringify([...map.values()]);
   }
   undo.push([key,prior]);storage.setItem(key,next);
  }
  return rollback;
 }catch(error){rollback();throw error}
}
export function backupDue(p:BackupPrefs,now:number){return p.schedule!=="off"&&now-p.last>=(p.schedule==="daily"?86400000:7*86400000);}
export const BACKUP_ROWS=[[0,1],[2,3],[4,5],[6,7],[8,9],[10],[11,12],[13,14],[15]];
export function backupMove(p:Point,d:Direction):Point|null{
 if(p.zone==="rail")return d==="right"?{zone:"integration",index:0}:railStep(p.index,d);
 if(p.zone!=="integration")return null;
 const y=BACKUP_ROWS.findIndex(row=>row.includes(p.index));if(y<0)return {zone:"integration",index:0};
 const x=BACKUP_ROWS[y].indexOf(p.index);
 if(d==="left"&&x===0)return {zone:"rail",index:5};
 const row=BACKUP_ROWS[y+(d==="up"?-1:d==="down"?1:0)];if(!row)return p;
 const i=Math.max(0,Math.min(row.length-1,d==="left"?x-1:d==="right"?x+1:x));
 return {zone:"integration",index:row[i]};
}
