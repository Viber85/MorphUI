import {useEffect,useMemo,useState,type ReactNode} from "react";
import {MdChevronLeft,MdChevronRight,MdFilterList} from "react-icons/md";
import {TextField} from "@decky/ui";
import {activityRange,activityStats,activityBuckets,overlap,sessionDuration,periods,sources,type Period,type SourceFilter,type ActivitySession,type ActivityIdentity,type LifetimeGame} from "./activityCore";
import {sourceLabel,localDate,type CompletedEntry} from "./completedCore";
import {readActivity} from "./activityTracker";
import type {Point} from "./navigation";
export const periodLabel=(p:Period)=>p==="all"?"All time":p.charAt(0).toUpperCase()+p.slice(1);
export const filterLabel=(s:SourceFilter)=>s==="all"?"All sources":sourceLabel(s);
export const hours=(ms:number)=>(ms/3600000).toFixed(1)+" h";
export function duration(ms:number){const m=Math.floor(ms/60000);return m<1&&ms>0?"< 1 min":m<60?m+" min":Math.floor(m/60)+" h "+(m%60)+" min";}
const defaultDates=():[string,string]=>{const n=new Date();return [localDate(new Date(n.getFullYear(),n.getMonth(),1)),localDate(n)];};
const EMPTY_ROWS:ActivitySession[]=[];
type Preferences={period:Period;source:SourceFilter;offset:number;custom:[string,string]};
const prefs=(a:string):Preferences=>{
 const fallback:Preferences={period:"month",source:"all",offset:0,custom:defaultDates()};
 try{const p=JSON.parse(localStorage.getItem("morph.activity.filter."+a)||"null");if(p&&periods.includes(p.period)&&["all",...sources].includes(p.source)&&Number.isInteger(p.offset)&&p.offset<=0&&p.offset>=-10000&&activityRange(p.period,p.offset,new Date(),p.custom))return p;}catch{}
 return fallback;
};
export function useActivity(account:string,open:boolean,entries:CompletedEntry[],now:Date){
 const [state,setState]=useState<{account:string;value:Preferences}>(()=>({account,value:prefs(account)}));
 const pref=state.account===account?state.value:prefs(account);
 useEffect(()=>{setState({account,value:prefs(account)});},[account]);
 const change=(v:Partial<Preferences>)=>{setState(old=>{const next={...(old.account===account?old.value:prefs(account)),...v};try{localStorage.setItem("morph.activity.filter."+account,JSON.stringify(next));}catch{}return {account,value:next};});setSelectedBar(null);setSelectedGame(null);setLimit(25);};
 const range=activityRange(pref.period,pref.offset,now,pref.custom)??activityRange("month",0,now)!;
 const [result,setResult]=useState<{account:string;start:number;end:number;rows:ActivitySession[];lifetime?:LifetimeGame[];history?:string;error?:string}>();
 useEffect(()=>{if(!open||!account)return;let live=true,pending=false;
  const refresh=()=>{if(pending)return;pending=true;void readActivity(account,range.start,range.end).then(data=>{if(live)setResult({account,start:range.start,end:range.end,...data});}).catch(e=>{if(live)setResult(old=>({account,start:range.start,end:range.end,rows:old?.account===account&&old.start===range.start&&old.end===range.end?old.rows:[],error:String(e)}));}).finally(()=>{pending=false;});};
  refresh();const t=setInterval(refresh,10000);return()=>{live=false;clearInterval(t);};
 },[account,open,range.start,range.end]);
 const valid=!!result&&result.account===account&&result.start===range.start&&result.end===range.end;
 const rows=open&&valid&&result?result.rows:EMPTY_ROWS;
 const lifetime=valid&&pref.period==="all"?result?.lifetime:undefined;
 const stats=useMemo(()=>activityStats(rows,entries,range,pref.source,lifetime),[rows,entries,range.start,range.end,pref.source,lifetime]);
 const buckets=useMemo(()=>activityBuckets(range,pref.period,rows,pref.source),[rows,range.start,range.end,pref.source,pref.period]);
 const [selectedBar,setSelectedBar]=useState<number|null>(null),[selectedGame,setSelectedGame]=useState<string|null>(null),[limit,setLimit]=useState(25);
 const bucket=selectedBar===null?undefined:buckets[selectedBar];
 const sessionRows=stats.recent.filter(x=>(!selectedGame||x.session.key===selectedGame)&&(!bucket||overlap(x.session.spans,bucket)>0)).map(x=>bucket?{...x,ms:overlap(x.session.spans,bucket)}:x);
 const list=sessionRows.slice(0,limit),more=sessionRows.length>limit;
 const top=stats.games.slice(0,3);
 const step=(delta:number)=>{
  if(pref.period==="all"||pref.period==="custom")return;
  const next=Math.max(-10000,Math.min(0,pref.offset+delta)),candidate=activityRange(pref.period,next,now);
  if(candidate&&candidate.start>=0)change({offset:next});
 };
 return {pref,change,range,stats,history:valid?result?.history:undefined,buckets,top,list,more,sessionRows,ready:!!valid,error:valid?result?.error:undefined,selectedBar,selectedGame,step,
  toggleBar:(i:number)=>{setSelectedBar(v=>v===i?null:i);setLimit(25);},
  toggleGame:(key:string)=>{setSelectedGame(v=>v===key?null:key);setLimit(25);},
  showMore:()=>setLimit(v=>v+25),
  counts:{period:periods.length,tools:4,bars:buckets.length,top:top.length,sessions:list.length+(more?1:0)}};
}
type ActivityState=ReturnType<typeof useActivity>;
type Control=(p:Point,children:ReactNode,activate:()=>void,label:string,extra?:string,onFocus?:()=>void)=>ReactNode;
export function ActivityDates({initial,change}:{initial:[string,string];change:(v:[string,string])=>void}){
 const [a,setA]=useState(initial[0]),[b,setB]=useState(initial[1]);
 useEffect(()=>{change([a,b]);},[a,b]);
 return <><TextField label="From (YYYY-MM-DD)" value={a} onChange={e=>setA(e.target.value)}/><TextField label="To (YYYY-MM-DD)" value={b} onChange={e=>setB(e.target.value)}/></>;
}
export function ActivityPage({a,control,selectPeriod,customDates,selectSource,sessionDetails,art,status,completedReady}:{a:ActivityState;control:Control;selectPeriod:(p:Period)=>void;customDates:()=>void;selectSource:()=>void;sessionDetails:(s:ActivitySession)=>void;art:(g:ActivityIdentity)=>ReactNode;status:ReactNode;completedReady:boolean}){
 const max=Math.max(3600000,...a.buckets.map(b=>b.ms)),topMax=Math.max(1,...a.top.map(g=>g.ms));
 const scale=Math.max(1,Math.ceil(max/3600000))*3600000;
 const metrics=[[hours(a.stats.ms),a.pref.period==="all"?"Lifetime playtime":"Dated playtime"],[String(a.stats.games.length),"Games played"],[String(a.stats.recent.length),"Sessions"],[completedReady?String(a.stats.completed):"—","Completed"]];
 return <section className="morph-integration-page morph-activity-page" aria-label="Game Activity">
  <header className="morph-activity-header"><h1>Game Activity</h1>{status}</header>
  <div className="morph-activity-filter">
   <div className="morph-activity-periods">{periods.map((p,i)=>control({zone:"activityPeriod",index:i},periodLabel(p),()=>selectPeriod(p),periodLabel(p),"morph-activity-period"+(a.pref.period===p?" morph-activity-active":"")))}</div>
   <div className="morph-activity-tools">
    {control({zone:"activityTools",index:0},<MdChevronLeft/>,()=>a.step(-1),"Previous period","morph-activity-small")}
    <span className="morph-activity-range">{a.range.label}</span>
    {control({zone:"activityTools",index:1},<MdChevronRight/>,()=>a.step(1),"Next period","morph-activity-small")}
    {control({zone:"activityTools",index:2},<><MdFilterList/>{filterLabel(a.pref.source)}</>,selectSource,"Filter by source","morph-activity-small")}
    {control({zone:"activityTools",index:3},a.pref.period==="custom"?"Dates":"Current",()=>a.pref.period==="custom"?customDates():a.change({offset:0}),a.pref.period==="custom"?"Edit dates":"Current period","morph-activity-small")}
   </div>
  </div>
  <div className="morph-activity-summary">{metrics.map(([n,l])=><div key={l}><small>{l}</small><strong>{a.ready?n:"—"}</strong></div>)}</div>
  {a.error&&<p role="status" className="morph-activity-message">{a.error}</p>}
  {a.history&&<p role="status" className="morph-activity-message">{a.history}. Lifetime totals: All time. Imported sessions show elapsed time, not confirmed active play.</p>}
  {!a.ready&&<p role="status" className="morph-activity-message">Loading activity…</p>}
  <div className="morph-activity-layout">
   <section className="morph-activity-panel morph-activity-chart"><h2>Dated activity by {a.pref.period==="day"?"hour":a.pref.period==="year"?"month":a.pref.period==="all"||a.pref.period==="custom"?"period":"day"}</h2>
    <div className="morph-activity-chart-body"><div className="morph-activity-axis"><span>{hours(scale)}</span><span>{hours(scale/2)}</span><span>0 h</span></div>
     <div className="morph-activity-bars">
      {a.buckets.map((b,i)=>control({zone:"activityBar",index:i},<><span className="morph-activity-bar-space"><span style={{height:(b.ms/scale*100)+"%"}}/></span><small>{b.short}</small></>,()=>a.toggleBar(i),b.label+" · "+duration(b.ms),"morph-activity-bar"+(a.selectedBar===i?" morph-activity-selected":"")))}
     </div>
    </div>
   </section>
   <section className="morph-activity-panel morph-activity-most"><h2>Most played</h2>{a.top.length?a.top.map((g,i)=>control({zone:"activityTop",index:i},<>{art(g)}<span className="morph-activity-game"><strong>{g.title}</strong><span><small>{sourceLabel(g.source)}</small><b>{hours(g.ms)}</b></span><i><em style={{width:(g.ms/topMax*100)+"%"}}/></i></span></>,()=>a.toggleGame(g.key),g.title+" · "+hours(g.ms),"morph-activity-top"+(a.selectedGame===g.key?" morph-activity-selected":""))):<p>No playtime data</p>}</section>
   <section className="morph-activity-panel morph-activity-recent"><h2>{a.selectedBar!==null||a.selectedGame?"Filtered sessions":"Recent sessions"} <small>{a.sessionRows.length}</small></h2>
    <div className="morph-activity-sessions">
     {a.list.map(({session:s,ms},i)=>control({zone:"activitySession",index:i},<>{art(s)}<span className="morph-activity-session-title"><strong>{s.title}</strong><small>{sourceLabel(s.source)}{s.origin?" · Imported":""}</small></span><time>{new Date(s.start).toLocaleDateString()} {new Date(s.start).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})}</time><b>{duration(ms)}</b></>,()=>sessionDetails(s),s.title+" · "+duration(ms),"morph-activity-session"))}
     {a.more&&control({zone:"activitySession",index:a.list.length},"Show more",a.showMore,"Show more sessions","morph-activity-session")}
     {!a.list.length&&<p>{a.ready?"No recorded sessions for this period.":"Activity is loading."}</p>}
    </div>
   </section>
   <section className="morph-activity-panel morph-activity-sources"><h2>Source distribution</h2>{sources.map(s=>{const ms=a.stats.bySource[s],pct=a.stats.ms?100*ms/a.stats.ms:0;return <div key={s}><span>{sourceLabel(s)}</span><i><em style={{width:pct+"%"}}/></i><b>{hours(ms)} ({Math.round(pct)}%)</b></div>})}</section>
  </div>
 </section>;
}
