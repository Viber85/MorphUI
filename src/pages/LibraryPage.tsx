import {MdCheckCircle,MdFilterList,MdSort} from "react-icons/md";
import {DownloadCard} from "../DownloadCard";
import {GridInfo} from "../GridInfo";
import {gridRenderRows} from "../libraryViewport";
import {availability} from "../libraryGrid";
import {sortLabel} from "../homeSort";
import {libraryTabCount,type LibraryTab} from "../libraryTabs";
import type {LibraryGame} from "../steam";
import type {LayoutAppearance} from "../appearanceCore";
import type {GameDownloadSnapshot} from "../useSteamDownloads";
import {CardArtwork} from "../components/GameArtwork";
import {StoreMark} from "../components/StoreMark";
import type {LayoutControl} from "../layouts/homeLayoutTypes";
import type {LibraryPageModel} from "./useLibraryPage";

type Props={cardShape:LayoutAppearance["cardShape"];model:LibraryPageModel;currentTab:LibraryTab;downloads:ReadonlyMap<number,GameDownloadSnapshot>;control:LayoutControl;openGame:(game:LibraryGame)=>void};
export function LibraryPage({model,cardShape,currentTab,downloads,control,openGame}:Props){
 const {query,list,availabilityIndex,setAvailability,setLibraryId,setTopRow,scroll,notice,sort,showSort,rowHeight,topRow,rowsInView,revealCard}=model;
 return <section aria-label="Library">
   <div className="morph-toolbar"><strong>{query?"Search":"Library"}</strong><small>{query?list.length+(list.length===1?" game":" games")+" · "+query.slice(0,28):libraryTabCount(list.length,currentTab)}</small>
    {control({zone:"tools",index:0},<><MdFilterList/>{availabilityIndex?availability[availabilityIndex]:"Filter"}</>,()=>{
     setAvailability((availabilityIndex+1)%3);setLibraryId(undefined);setTopRow(0);if(scroll.current)scroll.current.scrollTop=0;
    },"Cycle installation filter")}
    {notice&&<span>{notice}</span>}
    {control({zone:"tools",index:1},<><MdSort/>{sortLabel(sort)}</>,showSort,"Sort games")}
   </div>
   <div className="morph-grid" ref={scroll} onScroll={e=>{const el=e.currentTarget;const step=rowHeight(el);if(step>0)setTopRow(Math.max(0,Math.floor((el.scrollTop+.5)/step)));}}>
    {!list.length&&<p>No games match this filter.</p>}
    <div className="morph-grid-spacer" style={{height:"calc("+Math.ceil(list.length/7)+" * var(--grid-step) + var(--grid-fade))"}}>
    {gridRenderRows(topRow,rowsInView,Math.ceil(list.length/7)).map(row=>
     <div key={row} className="morph-grid-row" style={{position:"absolute",left:0,right:0,top:"calc("+row+" * var(--grid-step))"}}>
     {list.slice(row*7,row*7+7).map((g,j)=>{
      const data=downloads.get(g.id);
      return control({zone:"cover",index:row*7+j},<><span className="morph-tile-art">
       <CardArtwork game={g} shape={cardShape} alt={g.title} fallback={<span>{g.title}</span>}/>
       {data?.transfer?<DownloadCard snapshot={data} selected={false}/>:g.installed&&<MdCheckCircle className="morph-check" aria-label="Installed"/>}
       {(currentTab.kind==="all"||currentTab.kind==="installed")&&<StoreMark game={g}/>}
      <GridInfo game={g}/></span></>,()=>openGame(g),g.title,"morph-tile",()=>{setLibraryId(g.id);revealCard(row*7+j);});
     })}</div>)}
    </div>
   </div>

  </section>;
}
