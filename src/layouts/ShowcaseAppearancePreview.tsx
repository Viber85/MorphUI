import {FiHome,FiDownload,FiSettings} from "react-icons/fi";
import {MdPlayArrow,MdDownload,MdSportsEsports,MdSettings,MdChevronLeft,MdChevronRight} from "react-icons/md";
import {LuLibrary} from "react-icons/lu";
import {previewAppearanceStyle} from "../appearanceCore";
import {heroCandidates,heroFallbackCandidates,posterCandidates} from "../steam";
import {Asset} from "../components/GameArtwork";
import {ClassicAppearancePreview} from "./ClassicAppearancePreview";
import type {AppearancePreviewProps} from "./appearancePreviewTypes";

// Library remains Classic; the Home miniature mirrors Showcase placement and
// uses the real selected game artwork, never invented achievement/playtime data.
export function ShowcaseAppearancePreview(props:AppearancePreviewProps){
 const {draft,games,art,view,setView,button,mediaImage,previewDetails,secondaryFocus}=props;
 if(view==="library")return <ClassicAppearancePreview {...props} title="Showcase"/>;
 const first=games[0];
 const details=first&&previewDetails?.gameId===first.id?previewDetails:undefined;
 const action=details?.actionLabel??(first?.installed?"Play":"Install");
 return <section className="morph-appearance-preview-section"><h2>Showcase <small>· Live preview</small></h2>
  <div className="morph-appearance-preview" style={previewAppearanceStyle(draft)} data-card-skew={draft.cardSkew||undefined} data-preview-layout="showcase" data-preview-focus={draft.menuFocus} data-preview-view={view} data-preview-shape={draft.cardShape}>
   <div className="morph-appearance-preview-nav">{button(50,<><FiHome/> Home</>,()=>setView("home"),"Preview Home","chosen")}{button(51,<><LuLibrary/> Library</>,()=>setView("library"),"Preview Library")}</div>
   <div className="morph-appearance-preview-body"><div className="morph-appearance-mini-rail"><span className="chosen"><FiHome/></span><span><LuLibrary/></span><span><FiDownload/></span><span><FiSettings/></span></div>
    <div className="morph-appearance-preview-content morph-showcase-mini">
     {first?<><div className="morph-showcase-mini-hero"><Asset key={first.id} urls={[...new Set([...heroCandidates(first),...heroFallbackCandidates(first),...posterCandidates(first)])]} game={first} kind="hero" alt=""/><div className="morph-showcase-mini-scrim"/><div className="morph-showcase-mini-detail"><strong>{first.title}</strong><small>{first.provider==="gog"?"GOG":first.provider==="epic"?"Epic":first.nonSteam?"Non-Steam":"Steam"}</small><div className="morph-showcase-mini-actions"><span className="morph-preview-play">{action==="Play"?<MdPlayArrow/>:<MdDownload/>}{action}</span><span className={"morph-preview-secondary"+(secondaryFocus?" morph-preview-secondary-focus":"")}><MdSportsEsports/></span><span className="morph-preview-secondary"><MdSettings/></span></div>{details?.description&&<span className="morph-showcase-mini-description">{details.description}</span>}<small className="morph-showcase-mini-store">{first.provider==="gog"?"GOG":first.provider==="epic"?"Epic":"Steam"} page</small></div></div>
      <div className="morph-appearance-preview-grid">{games.slice(0,7).map((g,i)=><div key={g.id+":"+i} className={"morph-appearance-preview-cover morph-carousel-card"+(i===0?" chosen"+(!secondaryFocus?" morph-preview-card-focus":""):"")}>{art(g,draft.cardShape)}<span>{g.title}</span></div>)}</div>
      <div className="morph-showcase-mini-media"><strong>Media &amp; Screenshots</strong><figure>{mediaImage&&details&&<Asset key={mediaImage} urls={[mediaImage]} alt="Official screenshot"/>}<MdChevronLeft className="morph-showcase-mini-prev"/><MdChevronRight className="morph-showcase-mini-next"/></figure><small>Steam media library</small></div><div className="morph-showcase-mini-info"><div><strong>How long to Beat</strong><div className="morph-showcase-mini-times">{["Main","Extras","100%","Played"].map((label,i)=><div key={label}><b>{details?.times?.[i]??"—"}</b><small>{label}</small></div>)}</div></div><div><strong>Achievements</strong>{details?.achievements?<div className="morph-showcase-mini-ach"><b>{details.achievements.achieved}/{details.achievements.total}</b><progress value={details.achievements.achieved} max={Math.max(1,details.achievements.total)}/></div>:<small>—</small>}</div></div></>:<p>No games available for preview.</p>}
    </div>
   </div>
  </div>
 </section>;
}
