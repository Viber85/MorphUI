import {MdClose,MdDone,MdSort,MdSearch,MdCheckBox,MdCheckBoxOutlineBlank} from "react-icons/md";
import {FiImage} from "react-icons/fi";
import {CompletedData,savedGame} from "../CompletedGames";
import {completedKey,sourceLabel,gameSource} from "../completedCore";
import {heroCandidates,heroFallbackCandidates,posterCandidates} from "../steam";
import {Asset} from "../components/GameArtwork";
import type {LayoutControl} from "../layouts/homeLayoutTypes";
import type {Point} from "../navigation";
import type {CompletedPageModel} from "./useCompletedPage";

export function CompletedGamesPage({model,control,setRequest}:{model:CompletedPageModel;control:LayoutControl;setRequest:(point:Point|null)=>void}){
 const {completedStore,completedPicker,completedSort,completedQuery,completedSelected,completedOnlySelected,completedProgress,completedPending,completedEntries,completedGames,completedSelection,pickable,pickerRows,pickerHasMore,completedCount,completedLetterOrder,completedTargets,completedAlphabetEnabled,completedLetter,completedStats,jumpCompletedLetter,closeCompleted,openCompletedPicker,searchCompleted,toggleCompletedGame,applyCompletedSelection,editCompleted,setCompletedSort,setCompletedLimit,setCompletedOnlySelected}=model;
 return <>
<section className={"morph-integration-page morph-completed-page"+(completedPicker?" morph-completed-select-page":"")} aria-label={completedPicker?"Add games":"Completed games"}>
    <header className="morph-completed-header">{completedPicker?<div className="morph-completed-heading"><small>Completed games</small><h1>Add games</h1></div>:<h1>Completed games</h1>}
     <div className="morph-completed-tools">
      {completedPicker?<>
       {control({zone:"completedTools",index:0},<><MdClose/> Cancel</>,closeCompleted,"Cancel selection","morph-completed-button")}
       {control({zone:"completedTools",index:1},<><MdDone/> {completedPending?"Saving…":"Save selection · "+completedSelected.length}</>,()=>void applyCompletedSelection(),"Save selection","morph-completed-button morph-completed-add"+(!completedSelected.length||completedPending?" morph-completed-disabled":""))}
      </>:<>
       {control({zone:"completedTools",index:0},<>+ Add games</>,openCompletedPicker,"Add completed games","morph-completed-button morph-completed-add")}
       {control({zone:"completedTools",index:1},<><MdSort/> Sort: {completedSort==="year"?"Year":completedSort==="title"?"Name":"Playtime"}</>,()=>{setCompletedSort(s=>s==="year"?"title":s==="title"?"duration":"year");setRequest({zone:"completedTools",index:1});},"Change sorting","morph-completed-button")}
      </>}
     </div>
    </header>
    {completedPicker&&<div className="morph-completed-picker-toolbar">
      {control({zone:"completedTools",index:2},<><MdSearch/><span>{completedQuery||"Search all games…"}</span></>,searchCompleted,"Search games","morph-completed-button morph-completed-search")}
      <div className="morph-completed-segments">
       {control({zone:"completedTools",index:3},"All games",()=>{setCompletedOnlySelected(false);setCompletedLimit(80);},"All games","morph-completed-button morph-completed-segment")}
       {control({zone:"completedTools",index:4},"Selected only ("+completedSelected.length+")",()=>{setCompletedOnlySelected(true);setCompletedLimit(80);},"Selected games","morph-completed-button morph-completed-segment")}
      </div>
      <small>{pickable.length} games</small>
    </div>}
    {!completedPicker&&completedStore.ready&&<div className="morph-completed-summary"><span><strong>{completedStats.games.toLocaleString("en-US")}</strong> games</span><span aria-hidden="true">·</span><span><strong>{completedStats.known?(completedStats.minutes/60).toLocaleString("en-US",{minimumFractionDigits:1,maximumFractionDigits:1})+" h":"—"}</strong> played</span><span aria-hidden="true">·</span><span><strong>{completedStats.achievementKnown?completedStats.unlocked.toLocaleString("en-US"):"—"}</strong> achievements</span></div>}
    {completedPending&&<div role="status" className="morph-completed-batch-progress"><span>Retrieving game statistics · {completedProgress.done}/{completedProgress.total}</span><progress max={Math.max(1,completedProgress.total)} value={completedProgress.done}/></div>}
    {!completedStore.ready?<p role="status">{completedStore.error||"Loading completed games…"}</p>:completedCount===0?<p>{completedPicker?(completedOnlySelected?"No selected games match this search.":"No matching games."):"No completed games. Add a game you have finished."}</p>:<div className="morph-completed-body"><div className={"morph-completed-grid"+(completedPicker?" morph-completed-picker morph-completed-picker-list":" morph-completed-archive")} key={completedPicker?"completed-picker":"completed"+completedSort}>
      {completedPicker?<><div className="morph-completed-columns morph-completed-picker-columns" aria-hidden="true"><span>Game</span><span>Source</span><span>Status</span><span>Select</span></div>{pickerRows.map((g,i)=>{
       const key=completedKey(g),checked=completedSelection.has(key);
       return control({zone:"completedCard",index:i},<><span className="morph-completed-art"><Asset key={key} game={g} urls={[...heroCandidates(g),...heroFallbackCandidates(g),...posterCandidates(g)]} kind="hero" lazy alt="" fallback={<FiImage/>}/></span><span className="morph-completed-title"><strong>{g.title}</strong></span><span className="morph-completed-value morph-completed-picker-source">{sourceLabel(gameSource(g))}</span><span className="morph-completed-value morph-completed-picker-status">{g.installed?"Installed":"Not installed"}</span>{checked?<MdCheckBox className="morph-completed-checkbox"/>:<MdCheckBoxOutlineBlank className="morph-completed-checkbox"/>}</>,()=>toggleCompletedGame(key),(checked?"Deselect ":"Select ")+g.title+" · "+sourceLabel(gameSource(g))+" · "+(g.installed?"Installed":"Not installed"),"morph-completed-card morph-completed-list-row"+(checked?" morph-completed-checked":""));
      })}{pickerHasMore&&control({zone:"completedCard",index:pickerRows.length},"Show more games ("+(pickable.length-pickerRows.length)+" remaining)",()=>{setCompletedLimit(n=>n+80);},"Show more games","morph-completed-card morph-completed-list-more")}</>:
      <><div className="morph-completed-columns" aria-hidden="true"><span>Game</span><span>Your playtime</span><span>HLTB</span><span>Achievements</span><span>First played</span><span>Completed</span></div>{completedEntries.map((e,i)=>{const g=completedGames.get(e.key)??savedGame(e);return control({zone:"completedCard",index:i},<><span className="morph-completed-art"><Asset key={e.key} game={g} urls={[...heroCandidates(g),...heroFallbackCandidates(g),...posterCandidates(g)]} kind="hero" lazy alt="" fallback={<FiImage/>}/></span><CompletedData entry={e}/></>,()=>editCompleted(g,e,{zone:"completedCard",index:i}),e.title+" · "+sourceLabel(e.source),"morph-completed-card morph-completed-archive-row");})}</>}
     </div>{completedAlphabetEnabled&&<div className="morph-completed-letters" aria-label="Completed games alphabet">
      {completedLetterOrder.map((letter,i)=>completedTargets.has(letter)?control({zone:"letter",index:i},letter,()=>jumpCompletedLetter(i),"Jump to "+letter,(completedLetter===letter?"morph-completed-letter-active":"")):<span key={letter}>{letter}</span>)}
     </div>}</div>}
   </section>
  <div className={"morph-alphabet-overlay"+(completedLetter?" morph-alphabet-visible":"")} aria-hidden="true"><span>{completedLetter??""}</span></div>
 </>;
}
