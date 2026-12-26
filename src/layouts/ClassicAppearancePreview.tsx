import {FiHome,FiDownload,FiSettings} from "react-icons/fi";
import {LuLibrary} from "react-icons/lu";
import {appearanceStyle} from "../appearanceCore";
import type {AppearancePreviewProps} from "./appearancePreviewTypes";

// Miniature preview uses the same theme tokens and shared CSS geometry as live Classic.
export function ClassicAppearancePreview({draft,games,art,view,setView,button,title="Classic"}:AppearancePreviewProps & {title?:string}){
 const previewGames=games.slice(0,view==="library"?14:7);
 return <section className="morph-appearance-preview-section"><h2>{title} <small>· Live preview</small></h2>
     <div className="morph-appearance-preview" style={appearanceStyle(draft)} data-preview-layout="classic" data-preview-focus={draft.menuFocus} data-preview-view={view} data-preview-shape={draft.cardShape}>
      <div className="morph-appearance-preview-nav">{button(50,<><FiHome/> Home</>,()=>setView("home"),"Preview Home",view==="home"?"chosen":"")}{button(51,<><LuLibrary/> Library</>,()=>setView("library"),"Preview Library",view==="library"?"chosen":"")}</div>
      <div className="morph-appearance-preview-body"><div className="morph-appearance-mini-rail"><span className={view==="home"?"chosen":""}><FiHome/></span><span className={view==="library"?"chosen":""}><LuLibrary/></span><span><FiDownload/></span><span><FiSettings/></span></div>
       <div className="morph-appearance-preview-content">{view==="library"&&<div className="morph-appearance-preview-caption">Library <small>{games.length} games</small></div>}<div className="morph-appearance-preview-grid">{previewGames.map((g,i)=><div key={g.id+":"+i} className={"morph-appearance-preview-cover"+(i===0?" chosen":"")}>{art(g)}<span>{g.title}</span></div>)}{!previewGames.length&&<p>No games available for preview.</p>}</div>
       {view==="home"&&previewGames[0]&&<div className="morph-appearance-preview-detail"><strong>{previewGames[0].title}</strong><small>{previewGames[0].provider==="gog"?"GOG":previewGames[0].provider==="epic"?"Epic":previewGames[0].nonSteam?"Non-Steam":"Steam"}</small><span className="morph-preview-play">Play</span></div>}</div>
      </div>
     </div>
    </section>;
}
