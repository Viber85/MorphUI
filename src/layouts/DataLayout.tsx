import {memo} from "react";
import {MdChevronRight,MdEmojiEvents,MdAccessTime,MdImage,MdGridView,MdSportsEsports,MdSettings} from "react-icons/md";
import {CardArtwork} from "../components/GameArtwork";
import {DownloadCard,DownloadButtons} from "../DownloadCard";
import type {LibraryGame} from "../steam";
import type {LayoutAppearance} from "../appearanceCore";
import {ClassicGameDetails,GamePrimaryAction} from "./ClassicLayout";
import type {HomeLayoutProps,HomeDetailProps} from "./homeLayoutTypes";

export const DataArtwork=memo(function DataArtwork({game,shape}:{game:LibraryGame;shape:LayoutAppearance["cardShape"]}){
 return <span className="morph-data-art"><CardArtwork game={game} shape={shape} alt="" fallback={<MdImage/>}/></span>;
});

export function DataCardStats({source,installed,playtime,achievements}:{source:string;installed:boolean;playtime:string;achievements?:{achieved:number;total:number}}){
 return <div className="morph-data-stats">
  <small>{source} · {installed?"Installed":"Not installed"}</small>
  <span><MdAccessTime/>{playtime}</span>
  <span><MdEmojiEvents/>{achievements?achievements.achieved+"/"+achievements.total:"—"}</span>
  {achievements&&achievements.total>0&&<progress aria-label="Achievement progress" value={achievements.achieved} max={achievements.total}/>}
 </div>;
}

export const dataSource=(g:LibraryGame)=>g.provider==="gog"?"GOG":g.provider==="epic"?"Epic Games":g.nonSteam?"Non-Steam":"Steam";

function DataActiveCard({details,carousel}:Pick<HomeLayoutProps,"carousel">&{details:HomeDetailProps}){
 const {control,downloads,transfer}=carousel;
 const {selected,meta,playtime}=details;
 const snapshot=downloads.get(selected.id),ach=meta.ach;
 return <div className="morph-data-active">
  <DataCardStats source={dataSource(details.detailGame??selected)} installed={snapshot?.installed??selected.installed} playtime={playtime} achievements={ach?.status==="ok"?{achieved:ach.achieved,total:ach.total}:undefined}/>
  <div className="morph-actions morph-data-actions">
   <GamePrimaryAction {...details}/>
   {control({zone:"action",index:1},<MdSportsEsports/>,details.controllerAction,"Controller settings","morph-data-options")}
   {control({zone:"action",index:2},<MdSettings/>,details.gameOptions,"Game options","morph-data-options")}
  </div>
  {snapshot?.transfer&&<DownloadCard snapshot={snapshot} selected controls={<DownloadButtons resume={transfer.resumable} toggle={transfer.toggle} cancel={transfer.cancel}
    button={(index,icon,action,label)=>control({zone:"transfer",index},icon,action,label,"morph-transfer-button")}/>}/>}
 </div>;
}

export function DataLayout({carousel,details}:HomeLayoutProps){
 const {visible,selectedIndex,control,selectGame,activateGame,openLibrary}=carousel;
 return <div className="morph-data">
  <section className="morph-carousel morph-data-carousel" aria-label="Games">
   {visible.map((g,i)=>{
    const active=i===selectedIndex;
    return <article key={g.id} className={"morph-data-card morph-carousel-card"+(active?" morph-selected":"")}>
     {control({zone:"cover",index:i},<><DataArtwork game={g} shape={carousel.cardShape}/><strong className="morph-data-name">{g.title}</strong></>,()=>active?activateGame(g,i):selectGame(g),g.title,"morph-data-cover morph-carousel-card-hit",()=>selectGame(g))}
     {active&&details&&<DataActiveCard details={details} carousel={carousel}/>}
    </article>;
   })}
   {!visible.length&&<p>No games available.</p>}
   {control({zone:"cover",index:visible.length},<><MdGridView/><strong>See all</strong><MdChevronRight/></>,openLibrary,"Open library","morph-data-seeall")}
  </section>
  {details&&<ClassicGameDetails {...details} cardActions/>}
 </div>;
}
