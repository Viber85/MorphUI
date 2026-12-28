import {FiRefreshCw,FiCompass,FiClock,FiChevronDown} from "react-icons/fi";
import {MdPlayArrow,MdDownload,MdImage} from "react-icons/md";
import {Asset} from "../components/GameArtwork";
import {wideCapsuleCandidates,heroCandidates,heroFallbackCandidates,posterCandidates,type LibraryGame} from "../steam";
import {gameSource,sourceLabel} from "../completedCore";
import type {LayoutControl} from "../layouts/homeLayoutTypes";
import {recommendationFilters,sourceName,SOURCE_FILTER_INDEX,MODE_FILTER_INDEX,type RecommendationFilter,type Recommendation} from "../whatToPlayCore";
import type {WhatToPlayModel} from "./useWhatToPlay";
import type {ReactNode} from "react";

const time=(r:Recommendation)=>r.hours===null?"Time unavailable":r.hours.toLocaleString("en",{maximumFractionDigits:1})+" h";
const art=(g:LibraryGame,top=false)=><Asset key={g.id+":"+top} game={g} kind="hero" urls={[...new Set(top?[...heroCandidates(g),...wideCapsuleCandidates(g),...heroFallbackCandidates(g),...posterCandidates(g)]:[...wideCapsuleCandidates(g),...heroCandidates(g),...posterCandidates(g)])]} lazy alt="" fallback={<MdImage/>}/>;
export function WhatToPlayPage({model,control,status,activate,onFocusFilter}:{model:WhatToPlayModel;control:LayoutControl;status:ReactNode;activate:(game:LibraryGame)=>void;onFocusFilter:(index?:number)=>void}){
 const top=model.items[0];
 const button=(index:number,children:ReactNode,action:()=>void,label:string,extra="")=>control({zone:"recommendation",index},children,action,label,extra);
 const progress=model.scan.active?"History "+model.historyIndexed+"/"+model.historyCount+" · Indexing "+model.scan.done+"/"+model.scan.total:model.timing?"Looking up main story times…":model.scan.rateLimited?"Store temporarily rate limited. Cached recommendations shown.":model.cycleRestarted?"All "+model.eligibleCount+" eligible picks shown · new round":model.historyCount?model.eligibleCount+(model.mode==="related"?" related":" discovery")+" · History "+model.historyIndexed+"/"+model.historyCount+" indexed":"Play history unavailable";
 return <section className="morph-integration-page morph-what-to-play" aria-label="What to Play">
  <header className="morph-wtp-header"><div><h1>What to Play</h1><p>Discover your next game from your library. <span className="morph-wtp-catalog">Steam {model.storeCounts.steam} · GOG {model.storeCounts.gog} · Epic {model.storeCounts.epic}</span></p></div>{status}</header>
  <div className="morph-wtp-filters">
   {recommendationFilters.map((label,i)=>button(i,label,()=>{model.setFilter(i as RecommendationFilter);onFocusFilter(i);},label,"morph-wtp-filter"+(model.filter===i?" chosen":"")))}
   {button(MODE_FILTER_INDEX,<>{model.mode==="related"?"Related":"Discover"}<FiChevronDown/></>,()=>{model.toggleMode();onFocusFilter(MODE_FILTER_INDEX);},"Switch recommendation mode: "+model.mode,"morph-wtp-filter morph-wtp-mode chosen")}
   {button(SOURCE_FILTER_INDEX,<>{sourceName(model.source)}<FiChevronDown/></>,()=>{model.cycleSource();onFocusFilter(SOURCE_FILTER_INDEX);},"Change store filter: "+sourceName(model.source),"morph-wtp-filter morph-wtp-source"+(model.source!=="all"?" chosen":""))}
   {button(5,<><FiRefreshCw/>Refresh picks</>,model.refresh,"Refresh picks","morph-wtp-refresh")}
  </div>
  {top?<article className="morph-wtp-feature">
    <div className="morph-wtp-hero">{art(top.game,true)}<span className="morph-wtp-badge">{top.related?"RELATED PICK":"DISCOVERY"}</span></div>
    <div className="morph-wtp-detail"><strong className="morph-wtp-reason" title={top.reason}>{top.reason}</strong><h2>{top.game.title}</h2><p className="morph-wtp-explanation" title={top.matches.map(m=>m.title+": "+m.tags.join(", ")).join(" | ")||top.explanation}>{top.explanation}</p>
     <div className="morph-wtp-facts"><span><FiClock/>{top.hours===null?time(top):"Main story · "+time(top)}</span><strong className={top.game.installed?"installed":""}>{top.game.installed?"Installed":"Not installed"} · {sourceLabel(gameSource(top.game))}</strong></div>
     <div className="morph-wtp-actions">{button(6,<>{top.game.installed?<MdPlayArrow/>:<MdDownload/>}{top.game.installed?"Play":"Install"}</>,()=>activate(top.game),top.game.installed?"Play "+top.game.title:"Install "+top.game.title,"morph-wtp-play")}{button(7,"Not for me",()=>{model.dismiss(top.game);onFocusFilter();},"Hide "+top.game.title,"morph-wtp-dismiss")}</div>
    </div>
   </article>:<div className="morph-wtp-empty"><FiCompass/><h2>{!model.ready?"Loading your library…":model.scan.active||model.timing?(model.mode==="related"?"Finding similar games…":"Looking for games…"):(model.mode==="related"?"No verified matches yet":"No discovery picks")}</h2><p>{model.filter>=2?"Games with unknown completion times are not included in duration filters.":model.ready?(model.mode==="related"?"Refresh to index more games, change filters, or switch to Discover. No unrelated games are shown here.":"Try a different filter or refresh your picks."):""}</p>{model.hiddenCount>0&&button(6,"Restore hidden games",()=>{model.reset();onFocusFilter();},"Restore hidden games","morph-wtp-dismiss")}</div>}
   <div className="morph-wtp-subhead"><h2>{model.mode==="related"?"More similar games":"More discovery picks"}</h2><small role="status">{progress}</small></div>
   <div className="morph-wtp-picks">{model.items.slice(1).map((r,i)=>button(8+i,<><div className="morph-wtp-thumb">{art(r.game)}</div><div className="morph-wtp-pick-copy"><strong>{r.game.title}</strong><small title={r.reason}>{r.reason}</small><small className="morph-wtp-explanation" title={r.matches.map(m=>m.title+": "+m.tags.join(", ")).join(" | ")||r.explanation}>{r.explanation}</small><div><span><FiClock/>{time(r)} · {sourceLabel(gameSource(r.game))}</span>{r.game.installed?<MdPlayArrow/>:<MdDownload/>}</div></div></>,()=>activate(r.game),(r.game.installed?"Play ":"Install ")+r.game.title,"morph-wtp-pick"))}</div>
 </section>;
}
