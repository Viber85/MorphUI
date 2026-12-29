import {FiHome,FiDownload,FiSettings} from "react-icons/fi";
import {MdPlayArrow,MdDownload,MdGridView,MdChevronLeft,MdChevronRight,MdSettings,MdSportsEsports,MdTimer,MdMovie,MdEmojiEvents} from "react-icons/md";
import {LuLibrary} from "react-icons/lu";
import {previewAppearanceStyle} from "../appearanceCore";
import {heroCandidates,heroFallbackCandidates,posterCandidates} from "../steam";
import {Asset} from "../components/GameArtwork";
import {ClassicAppearancePreview} from "./ClassicAppearancePreview";
import {DataArtwork,DataCardStats,dataSource} from "./DataLayout";
import type {AppearancePreviewProps} from "./appearancePreviewTypes";

export function DataAppearancePreview(props:AppearancePreviewProps){
 const {draft,games,view,setView,button,mediaImage,previewDetails,secondaryFocus}=props;
 if(view==="library")return <ClassicAppearancePreview {...props} title="Data"/>;
 const first=games[0],details=first&&previewDetails?.gameId===first.id?previewDetails:undefined;
 const action=details?.actionLabel??(first?.installed?"Play":"Install");
 return <section className="morph-appearance-preview-section"><h2>Data <small>· Live preview</small></h2>
  <div className="morph-appearance-preview" style={previewAppearanceStyle(draft)} data-card-skew={draft.cardSkew||undefined} data-preview-layout="data" data-preview-focus={draft.menuFocus} data-preview-view={view} data-preview-shape={draft.cardShape}>
   {first&&<Asset key={"preview-hero-"+first.id} urls={[...new Set([...heroCandidates(first),...heroFallbackCandidates(first),...posterCandidates(first)])]} game={first} kind="hero" alt="" className="morph-data-preview-hero"/>}
   <div className="morph-data-preview-scrim" aria-hidden="true"/>
   <div className="morph-appearance-preview-nav">{button(50,<><FiHome/> Home</>,()=>setView("home"),"Preview Home","chosen")}{button(51,<><LuLibrary/> Library</>,()=>setView("library"),"Preview Library")}</div>
   <div className="morph-appearance-preview-body"><div className="morph-appearance-mini-rail"><span className="chosen"><FiHome/></span><span><LuLibrary/></span><span><FiDownload/></span><span><FiSettings/></span></div>
    <div className="morph-appearance-preview-content morph-data-preview">
     <div className="morph-data-carousel">
      {games.slice(0,10).map((g,i)=><div key={g.id+":"+i} className={"morph-data-card morph-carousel-card"+(i===0?" morph-selected"+(!secondaryFocus?" morph-preview-card-focus":""):"")}>
       <div className="morph-data-cover"><DataArtwork game={g} shape={draft.cardShape}/><strong className="morph-data-name">{g.title}</strong></div>
       {i===0&&<div className="morph-data-active"><DataCardStats source={dataSource(g)} installed={g.installed} playtime={details?.times?.[3]??"—"} achievements={details?.achievements}/>
        <div className="morph-data-actions morph-actions"><span className="morph-primary morph-preview-play">{action==="Play"?<MdPlayArrow/>:<MdDownload/>}{action}</span><span className={"morph-data-options"+(secondaryFocus?" morph-preview-secondary-focus":"")}><MdSportsEsports/></span><span className="morph-data-options"><MdSettings/></span></div></div>}
      </div>)}
      <div className="morph-data-seeall"><MdGridView/><strong>See all</strong><MdChevronRight/></div>
     </div>
     {first&&<div className="morph-detail">
      <div className="morph-gameinfo"><h1>{first.title}</h1><small className="morph-owned">{dataSource(first)}</small><p>Description:</p><p className="morph-description">{details?.description??"—"}</p><small className="morph-accent-button">{dataSource(first)} page</small></div>
      <div className="morph-metrics"><h2><MdTimer/>How long to Beat</h2><div className="morph-times">{["Main","Extras","100%","Played"].map((label,i)=><div key={label}><strong>{details?.times?.[i]??"—"}</strong><small>{label}</small></div>)}</div><small className="morph-accent-button">HLTB Details</small><div className="morph-achievements"><h2><MdEmojiEvents/>Achievements</h2><span>{details?.achievements?details.achievements.achieved+"/"+details.achievements.total:"—"}</span>{details?.achievements&&details.achievements.total>0&&<progress value={details.achievements.achieved} max={details.achievements.total}/>}</div></div>
      <div className="morph-media"><h2><MdMovie/>Media &amp; Screenshots</h2><div className="morph-media-row"><div className="morph-media-frame">{mediaImage&&details?<Asset key={mediaImage} urls={[mediaImage]} alt="Official screenshot"/>:<small>No screenshot</small>}</div><MdChevronLeft className="morph-media-arrow morph-prev"/><MdChevronRight className="morph-media-arrow morph-next"/></div><small className="morph-accent-button">Steam media library</small></div>
     </div>}
    </div>
   </div>
  </div>
 </section>;
}
