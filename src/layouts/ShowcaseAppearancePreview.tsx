import {FiHome,FiDownload,FiSettings} from "react-icons/fi";
import {LuLibrary} from "react-icons/lu";
import {appearanceStyle} from "../appearanceCore";
import {heroCandidates,heroFallbackCandidates,posterCandidates} from "../steam";
import {Asset} from "../components/GameArtwork";
import {ClassicAppearancePreview} from "./ClassicAppearancePreview";
import type {AppearancePreviewProps} from "./appearancePreviewTypes";

// Library remains Classic; the Home miniature mirrors Showcase placement and
// uses the real selected game artwork, never invented achievement/playtime data.
export function ShowcaseAppearancePreview(props:AppearancePreviewProps){
 const {draft,games,art,view,setView,button,mediaImage}=props;
 if(view==="library")return <ClassicAppearancePreview {...props} title="Showcase"/>;
 const first=games[0];
 return <section className="morph-appearance-preview-section"><h2>Showcase <small>· Live preview</small></h2>
  <div className="morph-appearance-preview" style={appearanceStyle(draft)} data-preview-layout="showcase" data-preview-focus={draft.menuFocus} data-preview-view={view} data-preview-shape={draft.cardShape}>
   <div className="morph-appearance-preview-nav">{button(50,<><FiHome/> Home</>,()=>setView("home"),"Preview Home","chosen")}{button(51,<><LuLibrary/> Library</>,()=>setView("library"),"Preview Library")}</div>
   <div className="morph-appearance-preview-body"><div className="morph-appearance-mini-rail"><span className="chosen"><FiHome/></span><span><LuLibrary/></span><span><FiDownload/></span><span><FiSettings/></span></div>
    <div className="morph-appearance-preview-content morph-showcase-mini">
     {first?<><div className="morph-showcase-mini-hero"><Asset key={first.id} urls={[...new Set([...heroCandidates(first),...heroFallbackCandidates(first),...posterCandidates(first)])]} game={first} kind="hero" alt=""/><div className="morph-showcase-mini-scrim"/><div className="morph-appearance-preview-detail"><strong>{first.title}</strong><small>{first.provider==="gog"?"GOG":first.provider==="epic"?"Epic":first.nonSteam?"Non-Steam":"Steam"}</small><span className="morph-preview-play">Play</span></div></div>
      <div className="morph-appearance-preview-grid">{games.slice(0,7).map((g,i)=><div key={g.id+":"+i} className={"morph-appearance-preview-cover"+(i===0?" chosen":"")}>{art(g)}<span>{g.title}</span></div>)}</div>
      <div className="morph-showcase-mini-info"><strong>How long to Beat</strong><small>Main story · Your playtime</small><strong>Achievements</strong><small>Media &amp; Screenshots</small><div className="morph-showcase-mini-media">{mediaImage&&<Asset key={mediaImage} urls={[mediaImage]} alt="Official screenshot"/>}</div></div></>:<p>No games available for preview.</p>}
    </div>
   </div>
  </div>
 </section>;
}
