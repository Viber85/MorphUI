import {MdChevronRight,MdChevronLeft,MdDownload,MdPlayArrow,MdSettings,MdSportsEsports,MdTimer,MdEmojiEvents,MdMovie} from "react-icons/md";
import {FiExternalLink} from "react-icons/fi";
import {Asset} from "../components/GameArtwork";
import {DownloadCard,DownloadButtons} from "../DownloadCard";
import {ProtonDBBadge} from "../ProtonDBBadge";
import {posterCandidates} from "../steam";
import type {HomeLayoutProps,HomeCarouselProps,HomeDetailProps} from "./homeLayoutTypes";

const fmt=(n:number|null|undefined)=>typeof n==="number"&&n>0?n.toFixed(1)+" hours":"—";

export function ClassicCarousel({visible,selectedIndex,downloads,control,transfer,library,activateGame,selectGame,openLibrary}:HomeCarouselProps){
 return (
  <div className="morph-carousel-wrap">
   <section className="morph-carousel" aria-label="Games">
    {visible.map((g,i)=>{
     const data=downloads.get(g.id);
     const active=i===selectedIndex;
     return <div key={g.id} className={"morph-cover morph-carousel-card"+(active?" morph-selected":"")}>
      {control({zone:"cover",index:i},
        <Asset key={g.id+":"+(g.poster||"")} urls={posterCandidates(g)} game={g} alt={g.title}
          fallback={<span className="morph-cover-name">{g.title}</span>}/>,
        ()=>activateGame(g,i),
        data?.transfer?"Download controls":g.title,"morph-poster morph-carousel-card-hit",()=>selectGame(g))}
      {data?.transfer&&<DownloadCard snapshot={data} selected={active}
        controls={active&&<DownloadButtons resume={transfer.resumable} toggle={transfer.toggle} cancel={transfer.cancel}
          button={(index,icon,action,label)=>control({zone:"transfer",index},icon,action,label,"morph-transfer-button")}/>}/>}
     </div>;
    })}
    {!visible.length&&<p>No games available. Sync the connected store in Morph settings.</p>}
   </section>
   {control({zone:"cover",index:visible.length},<>{library?"Library":"See all"} <MdChevronRight/></>,openLibrary,"Open library","morph-seeall")}
  </div>
 );
}

export function GamePrimaryAction({selected,control,externalLabel,install,hasTransfer,primaryAction}:HomeDetailProps){
 return selected.provider?control({zone:"action",index:0},<>{externalLabel==="Play"&&!hasTransfer?<MdPlayArrow/>:<MdDownload/>}{hasTransfer?install.label:externalLabel}</>,primaryAction,hasTransfer?"Download controls":externalLabel,"morph-primary"+(hasTransfer?" morph-downloading":"")):control({zone:"action",index:0},<>{install.mode==="play"?<MdPlayArrow/>:<MdDownload/>}{install.label}</>,primaryAction,hasTransfer?"Download controls":install.label,"morph-primary"+(hasTransfer?" morph-downloading":""));
}

export function ClassicGameDetails(props:HomeDetailProps & {cardActions?:boolean}){
 const {selected,detailGame,title,control,meta,externalLabel,install,hasTransfer,gogSpace,space,controllerAction,gameOptions,storePage,playtime,hltbAction,images,media,mediaStep,mediaLibrary,cardActions}=props;
 const ach=meta.ach;
 return (
<section className="morph-detail">
   <div className="morph-gameinfo">
    <h1 key={selected.id} ref={title}><span>{selected.title}</span></h1>
    <div className="morph-owned"><span>Owned on {detailGame?.provider==="gog"?"GOG":detailGame?.provider==="epic"?"Epic Games":"Steam"}</span>{!detailGame?.provider&&<ProtonDBBadge rating={meta.proton} appId={selected.id}/>}</div>
    {(!cardActions||(!selected.provider&&install.mode==="install"||selected.provider&&externalLabel==="Install"&&!hasTransfer))&&<div className="morph-actions">
     {!cardActions&&<GamePrimaryAction {...props}/>}
     {(!selected.provider&&install.mode==="install"||selected.provider&&externalLabel==="Install"&&!hasTransfer)&&<span className="morph-space">Space required:<br/>{selected.provider?gogSpace:space==="Unavailable"&&!meta.store?"…":space}</span>}
     {!cardActions&&control({zone:"action",index:1},<MdSportsEsports/>,controllerAction,"Controller settings","morph-soft-focus")}
     {!cardActions&&control({zone:"action",index:2},<MdSettings/>,gameOptions,"Game options","morph-soft-focus")}
    </div>}
    <p>Description:</p><p className="morph-description">{!meta.store?"Loading…":meta.store.description||meta.store.error||"Description unavailable."}</p>
    {control({zone:"action",index:3},<>{detailGame?.provider==="gog"?"GOG":detailGame?.provider==="epic"?"Epic":"Steam"} page <FiExternalLink/></>,storePage,"Store page","morph-accent-button")}
   </div>
   <div className="morph-metrics">
    <h2><MdTimer/>How long to Beat</h2>
    <div className="morph-times">{[[fmt(meta.hltb?.data?.main),"MAIN STORY"],[fmt(meta.hltb?.data?.extras),"MAIN + EXTRAS"],[fmt(meta.hltb?.data?.completionist),"COMPLETIONIST"],[playtime,"YOUR PLAYTIME"]].map(([value,label])=><div key={label}><strong>{value}</strong><small>{label}</small></div>)}</div>
    {control({zone:"timing",index:0},<>HLTB Details <FiExternalLink/></>,hltbAction,"HowLongToBeat details","morph-accent-button")}
    <div className="morph-achievements"><h2><MdEmojiEvents/>Achievements</h2><span>{ach?.status==="ok"?ach.achieved+"/"+ach.total:ach?.status==="none"?"No achievements":"—"}</span>{ach?.status==="ok"&&<progress value={ach.achieved} max={ach.total}/>}
     {ach?.latest?.map((item,i)=><div className="morph-latest" key={item.time+":"+item.name+":"+i}>
      {item.image&&<Asset key={item.image} urls={[item.image]} alt=""/>}
      <strong title={item.name}>{item.name}</strong>
      <time>{new Date(item.time*1000).toLocaleDateString()}</time>
     </div>)}
    </div>
   </div>
   <div className="morph-media">
    <h2><MdMovie/>Media &amp; Screenshots</h2>
    <div className="morph-media-row">
     {control({zone:"media",index:0},<MdChevronLeft/>,()=>mediaStep(-1),"Previous screenshot","morph-media-arrow morph-soft-focus morph-prev")}
     <div className="morph-media-frame">{images.length?<Asset key={selected.id+":"+media+":"+images[media%images.length]} urls={[...images.slice(media%images.length),...images.slice(0,media%images.length)]} alt="Official screenshot" fallback={<p>Screenshot unavailable.</p>}/>:<p>{meta.store?(meta.store.error||"Screenshots unavailable."):"Loading…"}</p>}</div>
     {control({zone:"media",index:1},<MdChevronRight/>,()=>mediaStep(1),"Next screenshot","morph-media-arrow morph-soft-focus morph-next")}
    </div>
    {control({zone:"media",index:2},"Steam media library",mediaLibrary,"Open local Steam media library","morph-accent-button")}

   </div>
  </section>
 );
}

// Classic remains the default presentation. All data and actions come from the host.
export function ClassicLayout({carousel,details}:HomeLayoutProps){
 return <><ClassicCarousel {...carousel}/>{details&&<ClassicGameDetails {...details}/>}</>;
}
