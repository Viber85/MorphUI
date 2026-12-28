import {LuLibrary} from "react-icons/lu";
import type {CSSProperties} from "react";
import type {LibraryGame} from "../steam";
import type {HomeCarouselProps} from "./homeLayoutTypes";
import {ribbonSlots} from "./ribbonCore";
import {SavedStrip,WideArt} from "./RibbonArtwork";

export function RibbonSelector({games,current,carousel,focus}:{games:readonly LibraryGame[];current:number;carousel?:HomeCarouselProps;focus:boolean}){
 const count=games.length;
 const remaining=ribbonSlots(current,count);
 const end=<><LuLibrary/><span>See all</span></>;
 const endHit="morph-carousel-card-hit morph-ribbon-end";
 const library=carousel?carousel.control({zone:"cover",index:count},end,carousel.openLibrary,"See all in Library",endHit,
  ()=>{if(count&&current!==count-1)carousel.selectGame(games[count-1]);}):<span className={endHit}>{end}</span>;
 return <section className="morph-ribbon-row" aria-label="Games">
  {games.map((g,i)=>{
   const slot=i-current,hidden=slot<0||slot>remaining;
   const content=hidden?null:slot===0?<WideArt game={g}/>:<SavedStrip game={g}/>;
   return <div key={g.id} data-slot={slot} data-offstage={hidden||undefined} style={{"--slot":slot} as CSSProperties}
    className={"morph-ribbon-card morph-carousel-card"+(focus&&slot===0?" morph-preview-card-focus":"")}>
    {carousel?carousel.control({zone:"cover",index:i},content,()=>carousel.activateGame(g,i),g.title,"morph-carousel-card-hit",()=>carousel.selectGame(g)):<span className="morph-carousel-card-hit">{content}</span>}
   </div>;
  })}
  <div className="morph-ribbon-card morph-carousel-card" data-slot={count-current} data-offstage={count-current>remaining||undefined}
   style={{"--slot":count-current} as CSSProperties}>{library}</div>
 </section>;
}
