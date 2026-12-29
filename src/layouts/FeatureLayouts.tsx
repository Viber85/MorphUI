import {FiHome,FiDownload,FiSettings,FiChevronLeft,FiChevronRight} from "react-icons/fi";
import {MdPlayArrow,MdDownload,MdSettings,MdSportsEsports,MdOutlineTimer,MdEmojiEvents} from "react-icons/md";
import {LuLibrary} from "react-icons/lu";
import {RecentAchievements,type AchievementSummary} from "../components/RecentAchievements";
import {Asset,CardArtwork} from "../components/GameArtwork";
import {heroCandidates,heroFallbackCandidates,posterCandidates,type LibraryGame} from "../steam";
import {DownloadCard,DownloadButtons} from "../DownloadCard";
import {previewAppearanceStyle,type LayoutAppearance} from "../appearanceCore";
import {ClassicAppearancePreview} from "./ClassicAppearancePreview";
import {GamePrimaryAction} from "./ClassicLayout";
import {coverShift,dotSlot,shotWindow} from "./featureNavigation";
import type {AppearancePreviewProps} from "./appearancePreviewTypes";
import type {HomeLayoutProps,HomeCarouselProps,HomeDetailProps} from "./homeLayoutTypes";

import {RibbonSelector} from "./RibbonSelector";
import {ribbonSlots} from "./ribbonCore";
import type {CSSProperties} from "react";
type Mode="coverflow"|"immersive"|"ribbon";
type Props={mode:Mode}&({live:HomeLayoutProps;preview?:never}|{preview:AppearancePreviewProps;live?:never});
const names={ribbon:"Ribbon",coverflow:"Coverflow",immersive:"Immersive"};
const labels=["Main story","Main + extras","Completionist","Your playtime"];
const hours=(n?:number|null)=>typeof n==="number"&&n>0?n.toFixed(1)+" h":"—";

function Selector({games,current,carousel,mode,focus,shape}:{shape:LayoutAppearance["cardShape"];games:readonly LibraryGame[];current:number;carousel?:HomeCarouselProps;mode:Mode;focus:boolean}){
 if(mode==="ribbon")return <RibbonSelector games={games} current={current} carousel={carousel} focus={focus}/>;
 const dots=mode==="immersive";
 const count=games.length;
 const last=current===count-1;
 const seeAll=<><LuLibrary/><span>See all</span></>;
 const endClass=dots?"morph-feature-end":"morph-carousel-card-hit morph-feature-end";
 const library=carousel?carousel.control({zone:"cover",index:count},seeAll,carousel.openLibrary,"See all in Library",endClass,
  ()=>{if(count&&!last)carousel.selectGame(games[count-1]);}):<span className={endClass}>{seeAll}</span>;
 return <section className="morph-feature-selector" aria-label="Games" style={!dots&&count?{transform:"translateX("+coverShift(current,count)+"%)"}:undefined}>
  {games.map((g,i)=>{
   const slot=dots?dotSlot(i,current,count):i-current;
   const hidden=Math.abs(slot)>(dots?1:2);
   const content=dots?<i/>:<CardArtwork game={g} shape={shape} alt={g.title} fallback={<span>{g.title}</span>}/>;
   const hit=dots?"morph-feature-dot":"morph-carousel-card-hit";
   return <div key={g.id} data-slot={slot} data-offstage={hidden||undefined} style={dots?{left:(50+slot*2.4)+"%"}:undefined}
    className={dots?"morph-feature-page"+(current===i?" current":""):"morph-feature-cover morph-carousel-card"+(focus&&current===i?" morph-preview-card-focus":"")}>
    {carousel?carousel.control({zone:"cover",index:i},content,()=>carousel.activateGame(g,i),g.title,hit,()=>carousel.selectGame(g)):<span className={hit}>{content}</span>}
   </div>;
  })}
  {current>0&&<span data-feature-step="-1"><FiChevronLeft/></span>}
  {current<count-1&&<span data-feature-step="1"><FiChevronRight/></span>}
  {!count?<div className="morph-feature-empty">{library}</div>:dots?
   <div className="morph-feature-library-link" data-offstage={!last||undefined}>{library}</div>:
   <div className="morph-feature-cover morph-carousel-card" data-slot={count-current} data-offstage={count-current>2||undefined}>{library}</div>}
 </section>;
}

function Transfer({carousel}:{carousel:HomeCarouselProps}){
 const {downloads,visible,selectedIndex,transfer,control}=carousel;
 const snapshot=downloads.get(visible[selectedIndex]?.id);
 return snapshot?.transfer?<DownloadCard selected snapshot={snapshot} controls={<DownloadButtons resume={transfer.resumable} toggle={transfer.toggle} cancel={transfer.cancel}
  button={(index,icon,action,label)=>control({zone:"transfer",index},icon,action,label,"morph-transfer-button")}/>}/>:null;
}

function Actions({details,action,secondary,playFocus}:{details?:HomeDetailProps;action:string;secondary?:boolean;playFocus:boolean}){
 return <div className="morph-actions morph-feature-actions">
  {details?<><GamePrimaryAction {...details}/>
   {details.control({zone:"action",index:1},<MdSportsEsports/>,details.controllerAction,"Controller settings","morph-feature-option")}
   {details.control({zone:"action",index:2},<MdSettings/>,details.gameOptions,"Game options","morph-feature-option")}
  </>:<>
   <span className={"morph-primary"+(playFocus?" morph-feature-focused":"")}>{action==="Play"?<MdPlayArrow/>:<MdDownload/>}{action}</span>
   <span className={"morph-feature-option"+(secondary?" morph-preview-secondary-focus":"")}><MdSportsEsports/></span>
   <span className="morph-feature-option"><MdSettings/></span>
  </>}
 </div>;
}

function RibbonAchievements({stats}:{stats?:AchievementSummary}){
 const value=stats&&stats.total>0?stats:undefined;
 return <div className="morph-ribbon-achievements">
  <span className="morph-feature-caption"><MdEmojiEvents/>Achievements</span>
  {value?<><div className="morph-ribbon-count"><strong>{value.achieved} / {value.total}</strong><small>{Math.round(100*value.achieved/value.total)}%</small></div>
   <progress aria-label="Achievement progress" value={value.achieved} max={value.total}/>
   <RecentAchievements latest={value.latest}/>
  </>:<span className="morph-ribbon-unavailable">—</span>}
 </div>;
}

// Both the picker and the live screen render the same positions and typography.
function Feature({mode,live,preview}:Props){
 const c=live?.carousel,d=live?.details;
 const games=c?.visible??preview?.homeGames??preview?.games.slice(0,10)??[];
 const index=c?.selectedIndex??Math.max(0,games.findIndex(game=>game.id===preview?.previewDetails?.gameId));
 const g=games[index],sample=preview?.previewDetails?.gameId===g?.id?preview?.previewDetails:undefined;
 const immersive=mode==="immersive",hltb=d?.meta.hltb?.data;
 const times=d?[hours(hltb?.main),hours(hltb?.extras),hours(hltb?.completionist),d.playtime]:sample?.times;
 const metrics=<><span className="morph-feature-caption"><MdOutlineTimer/>How Long to Beat</span>
  {labels.map((label,i)=><span className="morph-feature-value" key={label}><strong>{times?.[i]?.replace(/(\d)h$/,"$1 h")??"—"}</strong><small>{label}</small></span>)}</>;
 const images=d?.images??(sample?preview?.mediaImages??[]:[]);
 const start=shotWindow(d?.media??0,images.length);
 const action=sample?.actionLabel??(g?.installed?"Play":"Install");
 const description=d?(d.meta.store?.description||(d.meta.store?"Description unavailable.":"Loading…")):sample?.description;
 const ribbon=mode==="ribbon";
 const achievements=d?(d.meta.ach?.status==="ok"?d.meta.ach:undefined):sample?.achievements;
 const summary=g&&<><h1 ref={d?.title} title={g.title} data-long={g.title.length>18?"yes":undefined}>{g.title}</h1>
   <p>{description}</p></>;
 const timing=g&&(d?d.control({zone:"timing",index:0},metrics,d.hltbAction,"HowLongToBeat details","morph-feature-times"):<div className="morph-feature-times">{metrics}</div>);
 return <div className={"morph-feature morph-"+mode} style={ribbon?{"--remaining":ribbonSlots(index,games.length)} as CSSProperties:undefined}>
  <Selector games={games} current={index} carousel={c} mode={mode} shape={c?.cardShape??preview?.draft.cardShape??"default"} focus={!!preview&&!preview.secondaryFocus&&!preview.playFocus}/>
  {c&&<Transfer carousel={c}/>}
  {g&&<>
   <div className="morph-feature-band">{ribbon&&<>
    <div className="morph-ribbon-summary">{summary}</div>
    <RibbonAchievements stats={achievements}/>
    {timing}
   </>}</div>
   <div className="morph-feature-copy">
    {!ribbon&&summary}
    <Actions details={d} action={action} secondary={preview?.secondaryFocus} playFocus={(immersive||!!preview?.playFocus)&&!preview?.secondaryFocus}/>
   </div>
   {!ribbon&&timing}
   {immersive&&images.length>0&&<div className="morph-feature-shots">
    {images.slice(start,start+2).map((src,i)=>{
     const image=<Asset key={src} urls={[src]} alt="Official screenshot" fallback={<span>Screenshot unavailable</span>}/>;
     return d?d.control({zone:"media",index:i},image,()=>d.openScreenshot?.(i),"View screenshot "+(start+i+1)+" of "+images.length,"morph-feature-shot"):<span key={i} className="morph-feature-shot">{image}</span>;
    })}
    {images.length>2&&<span className="morph-shot-position" aria-hidden="true">{start+1}–{start+2} / {images.length}</span>}
   </div>}
  </>}
 </div>;
}

function Preview({mode,props}:{mode:Mode;props:AppearancePreviewProps}){
 const {draft,games,view,setView,button}=props;
 if(view==="library")return <ClassicAppearancePreview {...props} title={names[mode]}/>;
 const g=props.homeGames?.find(game=>game.id===props.previewDetails?.gameId)??props.homeGames?.[0]??games[0];
 return <section className="morph-appearance-preview-section"><h2>{names[mode]} <small>· Live preview</small></h2>
  <div className="morph-appearance-preview" style={previewAppearanceStyle(draft)} data-card-skew={draft.cardSkew||undefined} data-preview-layout={mode} data-preview-shape={draft.cardShape} data-preview-focus={draft.menuFocus} data-preview-view={view}>
   <div className="morph-appearance-preview-nav">{button(50,<><FiHome/> Home</>,()=>setView("home"),"Preview Home","chosen")}{button(51,<><LuLibrary/> Library</>,()=>setView("library"),"Preview Library")}</div>
   <div className="morph-feature-preview">
    {mode!=="ribbon"&&g&&<Asset key={g.id} urls={[...new Set([...heroCandidates(g),...heroFallbackCandidates(g),...posterCandidates(g)])]} game={g} kind="hero" alt="" className="morph-feature-art"/>}
    {mode!=="ribbon"&&<div className="morph-feature-shade"/>}
    <div className="morph-appearance-mini-rail"><span className="chosen"><FiHome/></span><span><LuLibrary/></span><span><FiDownload/></span><span><FiSettings/></span></div>
    <Feature mode={mode} preview={props}/>
   </div>
  </div>
 </section>;
}
export const RibbonLayout=(live:HomeLayoutProps)=><Feature mode="ribbon" live={live}/>;
export const RibbonPreview=(props:AppearancePreviewProps)=><Preview mode="ribbon" props={props}/>;
export const CoverflowLayout=(live:HomeLayoutProps)=><Feature mode="coverflow" live={live}/>;
export const ImmersiveLayout=(live:HomeLayoutProps)=><Feature mode="immersive" live={live}/>;
export const CoverflowPreview=(props:AppearancePreviewProps)=><Preview mode="coverflow" props={props}/>;
export const ImmersivePreview=(props:AppearancePreviewProps)=><Preview mode="immersive" props={props}/>;
