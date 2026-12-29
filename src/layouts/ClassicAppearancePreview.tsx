import {FiHome,FiDownload,FiSettings} from "react-icons/fi";
import {MdSportsEsports,MdSettings} from "react-icons/md";
import {LuLibrary} from "react-icons/lu";
import {Asset} from "../components/GameArtwork";
import {previewAppearanceStyle} from "../appearanceCore";
import type {AppearancePreviewProps} from "./appearancePreviewTypes";

// Miniature preview uses the same theme tokens and shared CSS geometry as live Classic.
export function ClassicAppearancePreview({draft,games,art,view,setView,button,mediaImage,previewDetails,secondaryFocus,title="Classic"}:AppearancePreviewProps & {title?:string}){
 const details=games[0]&&previewDetails?.gameId===games[0].id?previewDetails:undefined;
 const previewGames=games.slice(0,view==="library"?14:7);
 return <section className="morph-appearance-preview-section"><h2>{title} <small>· Live preview</small></h2>
     <div className="morph-appearance-preview" style={previewAppearanceStyle(draft)} data-card-skew={draft.cardSkew||undefined} data-preview-layout="classic" data-preview-focus={draft.menuFocus} data-preview-view={view} data-preview-shape={draft.cardShape}>
      <div className="morph-appearance-preview-nav">{button(50,<><FiHome/> Home</>,()=>setView("home"),"Preview Home",view==="home"?"chosen":"")}{button(51,<><LuLibrary/> Library</>,()=>setView("library"),"Preview Library",view==="library"?"chosen":"")}</div>
      <div className="morph-appearance-preview-body"><div className="morph-appearance-mini-rail"><span className={view==="home"?"chosen":""}><FiHome/></span><span className={view==="library"?"chosen":""}><LuLibrary/></span><span><FiDownload/></span><span><FiSettings/></span></div>
       <div className="morph-appearance-preview-content">{view==="library"&&<div className="morph-appearance-preview-caption">Library <small>{games.length} games</small></div>}<div className="morph-appearance-preview-grid">{previewGames.map((g,i)=><div key={g.id+":"+i} className={"morph-appearance-preview-cover morph-carousel-card"+(i===0?" chosen"+(!secondaryFocus?" morph-preview-card-focus":""):"")}>{art(g,draft.cardShape)}<span>{g.title}</span></div>)}{!previewGames.length&&<p>No games available for preview.</p>}</div>
       {view==="home"&&previewGames[0]&&<div className="morph-classic-mini-panel"><div className="morph-appearance-preview-detail"><strong>{previewGames[0].title}</strong><small>{previewGames[0].provider==="gog"?"GOG":previewGames[0].provider==="epic"?"Epic":previewGames[0].nonSteam?"Non-Steam":"Steam"}</small><div className="morph-preview-actions"><span className="morph-preview-play">{details?.actionLabel??(previewGames[0].installed?"Play":"Install")}</span><span className={"morph-preview-secondary"+(secondaryFocus?" morph-preview-secondary-focus":"")}><MdSportsEsports/></span><span className="morph-preview-secondary"><MdSettings/></span></div></div>
       <div className="morph-classic-mini-extras"><div className="morph-classic-mini-stats"><strong>How long to Beat</strong><div>{["Main","Extras","100%","Played"].map((label,i)=><span key={label}><b>{details?.times?.[i]??"—"}</b> {label}</span>)}</div><strong>Achievements</strong><small>{details?.achievements?details.achievements.achieved+"/"+details.achievements.total:"—"}</small></div><div className="morph-classic-mini-media"><strong>Media &amp; Screenshots</strong><figure>{mediaImage&&details?<Asset key={mediaImage} urls={[mediaImage]} alt="Official screenshot"/>:<small>No screenshot</small>}</figure></div></div></div>}</div>
      </div>
     </div>
    </section>;
}
