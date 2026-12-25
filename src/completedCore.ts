import type {Point,Direction} from "./navigation";
export type GameSource="steam"|"epic"|"gog"|"nonsteam";
export type CompletedSort="year"|"title"|"duration";
export type CompletedEntry={key:string;source:GameSource;gameId:number;providerId?:string;title:string;poster?:string;playtime:number|null;hltb:number|null;hltbExtras?:number|null;hltbCompletionist?:number|null;unlocked:number|null;total:number|null;firstPlayed:string;firstPlayedSource?:"recorded"|"achievement";completed:string};
type GameIdentity={id:number;provider?:string;providerId?:string;nonSteam:boolean};
export const gameSource=(g:GameIdentity):GameSource=>g.provider==="gog"?"gog":g.provider==="epic"?"epic":g.nonSteam?"nonsteam":"steam";
export function completedKey(g:GameIdentity){const source=gameSource(g);return source+":"+(g.provider?g.providerId??"":String(g.id>>>0));}
export const sourceLabel=(s:GameSource)=>({steam:"Steam",epic:"Epic",gog:"GOG",nonsteam:"Non-Steam"})[s];
export const localDate=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
export function dateFromTimestamp(v:unknown){if(typeof v!=="number"||!Number.isFinite(v)||v<=0)return "";const d=new Date(v<1e12?v*1000:v);return Number.isFinite(d.getTime())&&d.getFullYear()>=1990&&d.getTime()<=Date.now()?localDate(d):"";}
export function validDate(v:string){if(!/^\d{4}-\d{2}-\d{2}$/.test(v))return false;const d=new Date(v+"T00:00:00Z");return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===v;}
export function sortCompleted(entries:CompletedEntry[],sort:CompletedSort){
 return [...entries].sort((a,b)=>(sort==="title"?a.title.localeCompare(b.title):sort==="duration"?(b.playtime??-1)-(a.playtime??-1):b.completed.localeCompare(a.completed))||a.title.localeCompare(b.title)||a.key.localeCompare(b.key));
}
export function completedMove(p:Point,d:Direction,count:number,tools:number):Point|null{
 const at=(zone:Point["zone"],index:number):Point=>({zone,index});
 const i=p.index;
 if(p.zone==="rail"){
  if(d==="right")return at("completedTools",0);
  if(d==="up"&&i>0)return at("rail",i-1);
  if(d==="down"&&i<7)return at("rail",i+1);
  return null;
 }
 if(p.zone==="completedTools"){
  if(d==="left")return i>0?at("completedTools",i-1):at("rail",2);
  if(d==="right")return i+1<tools?at("completedTools",i+1):null;
  if(d==="down"&&count)return at("completedCard",i===0?0:Math.min(count-1,1));
  return null;
 }
 if(p.zone!=="completedCard"||i<0||i>=count)return null;
 if(d==="left")return i%2?at("completedCard",i-1):at("rail",2);
 if(d==="right")return i%2===0&&i+1<count?at("completedCard",i+1):null;
 if(d==="up")return i>=2?at("completedCard",i-2):at("completedTools",Math.min(tools-1,i));
 return i+2<count?at("completedCard",i+2):i%2===1&&i+1<count?at("completedCard",i+1):null;
}
export function validateCompleted(e:CompletedEntry):string|null{
 if(e.completed&&(!validDate(e.completed)||e.completed>localDate()))return "Enter a valid completion date (YYYY-MM-DD).";
 if(e.firstPlayed&&(!validDate(e.firstPlayed)||(e.completed&&e.firstPlayed>e.completed)))return "First played must be a valid date before completion.";
 if([e.playtime,e.hltb,e.hltbExtras??null,e.hltbCompletionist??null,e.unlocked,e.total].some(v=>v!==null&&(!Number.isFinite(v)||v<0)))return "Enter valid non-negative values.";
 if([e.unlocked,e.total].some(v=>v!==null&&!Number.isInteger(v))||e.unlocked!==null&&e.total!==null&&e.unlocked>e.total)return "Check achievement counts.";
 return null;
}

/** Last known launch is a completion-date proxy, not a claim about finishing the story. */
export function completionDates(first:unknown[],last:unknown[]){
 const starts=first.map(dateFromTimestamp).filter(Boolean).sort(),ends=last.map(dateFromTimestamp).filter(Boolean).sort();
 const completed=ends[ends.length-1]??"",firstPlayed=starts[0]??"";
 return {completed,firstPlayed:completed&&firstPlayed>completed?"":firstPlayed};
}
export function completionSummary(entries:CompletedEntry[]){
 return {games:entries.length,minutes:entries.reduce((n,e)=>n+(e.playtime??0),0),known:entries.filter(e=>e.playtime!==null).length,unlocked:entries.reduce((n,e)=>n+(e.unlocked??0),0),achievementKnown:entries.some(e=>e.unlocked!==null)};
}
export function appendCompleted(entries:CompletedEntry[],entry:CompletedEntry){
 return entries.some(e=>e.key===entry.key)?entries:[...entries,entry];
}

export function isControlTap(press:{x:number;y:number;moved:boolean;key:string},x:number,y:number,target:string|undefined){
 return !press.moved&&Math.hypot(x-press.x,y-press.y)<=10&&target===press.key;
}

/** Stable provider-aware selection; changing the search only changes visible rows. */
export function toggleCompletedSelection(previous:string[],key:string){
 return previous.includes(key)?previous.filter(x=>x!==key):[...previous,key];
}
export function completionPickerResults<T extends GameIdentity&{title:string}>(games:Iterable<T>,existing:Iterable<string>,selected:Iterable<string>,query:string,onlySelected:boolean){
 const done=new Set(existing),checked=new Set(selected),q=query.normalize("NFKD").toLocaleLowerCase().trim();
 return [...games].filter(g=>!done.has(completedKey(g))&&(!onlySelected||checked.has(completedKey(g)))&&g.title.normalize("NFKD").toLocaleLowerCase().includes(q))
  .sort((a,b)=>a.title.localeCompare(b.title,undefined,{numeric:true,sensitivity:"base"}));
}
export function appendCompletedBatch(existing:CompletedEntry[],added:CompletedEntry[]){
 const keys=new Set(existing.map(e=>e.key)),result=[...existing];
 for(const row of added)if(!keys.has(row.key)){keys.add(row.key);result.push(row);}
 return result;
}
// Two toolbar rows: Cancel/Save, then Search/All/Selected. One list column.
export function completedPickerMove(p:Point,d:Direction,count:number):Point|null{
 const at=(zone:Point["zone"],index:number):Point=>({zone,index});
 const i=p.index;
 if(p.zone==="rail")return completedMove(p,d,count,5);
 if(p.zone==="completedCard"){
  if(i<0||i>=count)return null;
  if(d==="left")return at("rail",2);
  if(d==="up")return i?at("completedCard",i-1):at("completedTools",2);
  if(d==="down"&&i+1<count)return at("completedCard",i+1);
  return null;
 }
 if(p.zone!=="completedTools"||i<0||i>4)return null;
 if(d==="left")return i===0||i===2?at("rail",2):at("completedTools",i-1);
 if(d==="right")return i===1||i===4?null:at("completedTools",i+1);
 if(d==="up")return i>=2?at("completedTools",i===4?1:0):null;
 if(d==="down")return i<2?at("completedTools",i===0?2:4):count?at("completedCard",0):null;
 return null;
}
export async function collectInBatches<T,R>(items:T[],collect:(item:T)=>Promise<R>,onProgress:(n:number)=>void,batchSize=3){
 const result:R[]=[];
 for(let i=0;i<items.length;i+=batchSize){
  const next=await Promise.all(items.slice(i,i+batchSize).map(collect));
  result.push(...next);onProgress(result.length);
 }
 return result;
}

/** A confirmed first-played date wins. Earliest surviving evidence is labelled,
 * never presented as the exact first launch. Ignore evidence after completion. */
export function firstPlayedEvidence(completed:string,exact:unknown[],sessions:unknown[],achievement:unknown){
 const before=(v:unknown)=>{const d=dateFromTimestamp(v);return d&&(!completed||d<=completed)?d:"";};
 const first=exact.map(before).filter(Boolean).sort()[0];
 if(first)return {firstPlayed:first,firstPlayedSource:undefined};
 const recorded=sessions.map(before).filter(Boolean).sort()[0],unlocked=before(achievement);
 if(recorded&&(!unlocked||recorded<=unlocked))return {firstPlayed:recorded,firstPlayedSource:"recorded" as const};
 if(unlocked)return {firstPlayed:unlocked,firstPlayedSource:"achievement" as const};
 return {firstPlayed:"",firstPlayedSource:undefined};
}
export function completionAlphabetMove(p:Point,d:Direction,count:number,tools:number,letters:readonly number[],picker:boolean,currentLetter:number|null){
 const at=(zone:Point["zone"],index:number):Point=>({zone,index});
 if(p.zone==="letter"){
  const i=letters.indexOf(p.index);
  if(d==="up"&&i>0)return at("letter",letters[i-1]);
  if(d==="down"&&i>=0&&i+1<letters.length)return at("letter",letters[i+1]);
  if(d==="left"&&count)return at("completedCard",0);
  return null;
 }
 if(p.zone==="completedCard"&&d==="right"&&letters.length&&(picker||p.index%2===1||p.index===count-1)){
  return at("letter",currentLetter!==null&&letters.includes(currentLetter)?currentLetter:letters[0]);
 }
 return picker?completedPickerMove(p,d,count):completedMove(p,d,count,tools);
}
export function limitForLetter(current:number,index:number,step=80){
 return Math.max(current,Math.ceil((index+1)/step)*step);
}
