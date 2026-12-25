import type {GameSource,CompletedEntry} from "./completedCore";
import type {Point,Direction} from "./navigation";
export const periods=["day","week","month","year","all","custom"] as const;
export type Period=typeof periods[number];
export type SourceFilter="all"|GameSource;
export type ActivityIdentity={appId:number;key:string;title:string;source:GameSource;poster?:string};
export type ActivitySession=ActivityIdentity&{id:string;start:number;end:number;spans:[number,number][];origin?:"steam-log"|"steam-cloud"};
export type LifetimeGame=ActivityIdentity&{ms:number;firstPlayed?:number;lastPlayed?:number};
export type Range={start:number;end:number;label:string};
export type Bucket=Range&{short:string;ms:number};
export const sources:GameSource[]=["steam","gog","epic","nonsteam"];
const fmt=(v:number,options:Intl.DateTimeFormatOptions)=>new Date(v).toLocaleDateString(undefined,options);
const day=(d:Date,n=0)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
const month=(d:Date,n=0)=>new Date(d.getFullYear(),d.getMonth()+n,1);
const year=(d:Date,n=0)=>new Date(d.getFullYear()+n,0,1);
function parseLocal(v:string):Date|null{
 if(!/^\d{4}-\d{2}-\d{2}$/.test(v))return null;
 const [y,m,d]=v.split("-").map(Number),x=new Date(y,m-1,d);
 return x.getFullYear()===y&&x.getMonth()===m-1&&x.getDate()===d?x:null;
}
export function activityRange(period:Period,offset:number,now:Date,custom?:[string,string]):Range|null{
 let from:Date,to:Date;offset=Math.min(0,Math.trunc(offset));
 if(period==="all")return {start:0,end:+day(now,1),label:"All time"};
 if(period==="custom"){
  const a=parseLocal(custom?.[0]??""),b=parseLocal(custom?.[1]??"");
  if(!a||!b||+a<0||+a>+b||+b>+day(now))return null;
  from=a;to=day(b,1);
 }else if(period==="day"){from=day(now,offset);to=day(from,1);}
 else if(period==="week"){from=day(now,-((now.getDay()+6)%7)+7*offset);to=day(from,7);}
 else if(period==="month"){from=month(now,offset);to=month(from,1);}
 else{from=year(now,offset);to=year(from,1);}
 const label=period==="year"?String(from.getFullYear()):period==="month"?fmt(+from,{month:"long",year:"numeric"}):period==="day"?fmt(+from,{day:"numeric",month:"long",year:"numeric"}):fmt(+from,{day:"numeric",month:"short",year:"numeric"})+" – "+fmt(+day(to,-1),{day:"numeric",month:"short",year:"numeric"});
 return {start:+from,end:+to,label};
}
export function overlap(spans:[number,number][],range:Range){return spans.reduce((sum,[a,b])=>sum+Math.max(0,Math.min(b,range.end)-Math.max(a,range.start)),0);}
export function sessionDuration(s:ActivitySession){return overlap(s.spans,{start:s.start,end:s.end,label:""});}
export function activityStats(rows:ActivitySession[],entries:CompletedEntry[],range:Range,source:SourceFilter,lifetime:LifetimeGame[]=[]){
 const recent=rows.filter(s=>source==="all"||s.source===source).map(s=>({session:s,ms:overlap(s.spans,range)})).filter(s=>s.ms>0).sort((a,b)=>b.session.start-a.session.start);
 const bySource=Object.fromEntries(sources.map(s=>[s,0])) as Record<GameSource,number>;
 const games=new Map<string,ActivityIdentity&{ms:number}>();
 let ms=0;
 for(const {session:s,ms:duration} of recent){
  ms+=duration;bySource[s.source]+=duration;const g=games.get(s.key);
  if(g)g.ms+=duration;else games.set(s.key,{appId:s.appId,key:s.key,title:s.title,source:s.source,poster:s.poster,ms:duration});
 }
 // Lifetime totals overlap captured sessions; only take the larger value.
 for(const g of lifetime){if(g.ms<=0||(source!=="all"&&g.source!==source))continue;const old=games.get(g.key);if(!old||g.ms>old.ms)games.set(g.key,{...g,ms:Math.max(old?.ms??0,g.ms)});}
 ms=0;for(const s of sources)bySource[s]=0;
 for(const g of games.values()){ms+=g.ms;bySource[g.source]+=g.ms;}
 const completed=entries.filter(e=>{const d=parseLocal(e.completed);return d&&+d>=range.start&&+d<range.end&&(source==="all"||e.source===source);}).length;
 return {ms,completed,recent,bySource,games:[...games.values()].sort((a,b)=>b.ms-a.ms||a.title.localeCompare(b.title))};
}
export function activityBuckets(range:Range,period:Period,rows:ActivitySession[],source:SourceFilter):Bucket[]{
 const eligible=rows.filter(s=>source==="all"||s.source===source);
 const earliest=eligible.length?eligible.reduce((a,s)=>Math.min(a,s.start),Infinity):range.end-86400000;
 const first=new Date(range.start||earliest);
 const days=(range.end-+first)/86400000;
 const unit=period==="day"?"hour":period==="year"?"month":period==="all"||period==="custom"?(days>730?"year":days>32?"month":days<1.5?"hour":"day"):"day";
 let cursor=unit==="year"?year(first):unit==="month"?month(first):unit==="day"?day(first):new Date(first.getFullYear(),first.getMonth(),first.getDate(),first.getHours());
 const result:Bucket[]=[];
 while(+cursor<range.end&&result.length<400){
  const next=unit==="year"?year(cursor,1):unit==="month"?month(cursor,1):unit==="day"?day(cursor,1):new Date(+cursor+3600000);
  const a=Math.max(+cursor,range.start),b=Math.min(+next,range.end);
  const short=unit==="year"?String(cursor.getFullYear()):unit==="month"?fmt(+cursor,{month:"short"}):unit==="hour"?String(cursor.getHours()).padStart(2,"0"):String(cursor.getDate());
  const label=unit==="year"?String(cursor.getFullYear()):unit==="month"?fmt(+cursor,{month:"long",year:"numeric"}):unit==="hour"?cursor.toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}):fmt(+cursor,{day:"numeric",month:"short",year:"numeric"});
  const r={start:a,end:b,label};if(b>a)result.push({...r,short,ms:eligible.reduce((sum,s)=>sum+overlap(s.spans,r),0)});
  cursor=next;
 }
 return result;
}
// Capture actual confirmed monotonic intervals; never infer play during sleep or clock jumps.
export class SessionCapture{
 private active=new Map<string,{row:ActivitySession;mono:number;wall:number}>();
 private makeId:()=>string;
 private onChange:(account:string,row:ActivitySession)=>void;
 constructor(makeId:()=>string,onChange:(account:string,row:ActivitySession)=>void){this.makeId=makeId;this.onChange=onChange;}
 running(account:string,identity:ActivityIdentity,mono:number,wall:number){
  const k=account+":"+identity.appId;wall=Math.round(wall);
  const old=this.active.get(k);
  if(!old){this.active.set(k,{row:{...identity,id:this.makeId(),start:wall,end:wall,spans:[]},mono,wall});return;}
  if(old.row.key!==identity.key||old.row.title!==identity.title)old.row={...old.row,...identity};
  this.accrue(account,old,mono,wall);
 }
 private accrue(account:string,state:{row:ActivitySession;mono:number;wall:number},mono:number,wall:number){
  const elapsed=mono-state.mono,delta=wall-state.wall;
  if(elapsed>0&&elapsed<=15000&&delta>0&&delta<=15000&&Math.abs(elapsed-delta)<2000){
   const spans=state.row.spans;
   const a=Math.max(state.wall,state.row.end),b=wall;
   if(b>a){const last=spans[spans.length-1];if(last&&last[1]===a)last[1]=b;else spans.push([a,b]);
    state.row.end=b;this.onChange(account,{...state.row,spans:spans.map(s=>[...s] as [number,number])});
   }
  }
  state.mono=mono;state.wall=wall;
 }
 stopped(account:string,id:number,mono:number,wall:number){
  const k=account+":"+id,old=this.active.get(k);if(!old)return;
  this.accrue(account,old,mono,Math.round(wall));this.active.delete(k);
 }
 reset(account:string){for(const k of this.active.keys())if(k.startsWith(account+":"))this.active.delete(k);}
 has(account:string,id:number){return this.active.has(account+":"+id);}
}
export type ActivityCounts={period:number;tools:number;bars:number;top:number;sessions:number;activePeriod?:number};
export function activityMove(p:Point,d:Direction,c:ActivityCounts):Point|null{
 const at=(zone:Point["zone"],index:number):Point=>({zone,index});
 const i=p.index;
 const pick=(zone:Point["zone"],idx:number,count:number)=>count>0?at(zone,Math.max(0,Math.min(count-1,idx))):null;
 const period=()=>pick("activityPeriod",c.activePeriod??0,c.period);
 const bar=(fraction:number)=>pick("activityBar",Math.round((c.bars-1)*fraction),c.bars);
 const lower=(right:boolean)=>right?(pick("activityTop",0,c.top)??pick("activitySession",0,c.sessions)):(pick("activitySession",0,c.sessions)??pick("activityTop",0,c.top));
 if(p.zone==="rail"){if(d==="right")return period();if(d==="up"&&i>0)return at("rail",i-1);if(d==="down"&&i<7)return at("rail",i+1);return null;}
 if(p.zone==="activityPeriod"){
  if(d==="left")return i?at(p.zone,i-1):at("rail",3);
  if(d==="right")return i+1<c.period?at(p.zone,i+1):c.tools>2?at("activityTools",2):null;
  if(d==="down")return c.tools>0?at("activityTools",i<c.period/2?0:Math.min(1,c.tools-1)):bar(.5)??lower(false);
  return null;
 }
 if(p.zone==="activityTools"){
  // 0/1 are the centered date arrows; 2/3 are source/reset at the top right.
  if(i>=2){
   if(d==="left")return i===2?pick("activityPeriod",c.period-1,c.period):at(p.zone,i-1);
   if(d==="right")return i+1<c.tools?at(p.zone,i+1):null;
   if(d==="down")return c.tools>1?at(p.zone,1):bar(.9)??lower(true);
   return null;
  }
  if(d==="left")return i?at(p.zone,0):at("rail",3);
  if(d==="right")return i===0&&c.tools>1?at(p.zone,1):null;
  if(d==="up")return i===0?period():(c.tools>2?at(p.zone,2):period());
  if(d==="down")return bar(i===0?.45:.55)??lower(i===1);
 }
 if(p.zone==="activityBar"){
  if(d==="left")return i?at(p.zone,i-1):at("rail",3);
  if(d==="right")return i+1<c.bars?at(p.zone,i+1):null;
  if(d==="up")return c.tools?at("activityTools",i<c.bars/2?0:Math.min(1,c.tools-1)):period();
  if(d==="down")return lower(i>=c.bars*.62);
 }
 if(p.zone==="activityTop"){
  if(d==="left")return pick("activitySession",i,c.sessions)??at("rail",3);
  if(d==="up")return i?at(p.zone,i-1):bar(.82)??period();
  if(d==="down")return i+1<c.top?at(p.zone,i+1):null;
 }
 if(p.zone==="activitySession"){
  if(d==="left")return at("rail",3);
  if(d==="right")return pick("activityTop",i,c.top);
  if(d==="up")return i?at(p.zone,i-1):bar(.3)??period();
  if(d==="down")return i+1<c.sessions?at(p.zone,i+1):null;
 }
 return null;
}
