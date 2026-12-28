import {FiHome,FiCompass,FiDownload,FiSettings,FiPower} from "react-icons/fi";
import {LuLibrary} from "react-icons/lu";
import type {LayoutControl} from "../layouts/homeLayoutTypes";

type Props={
 control:LayoutControl;
 expanded:boolean;
 onHome:()=>void;
 onLibrary:()=>void;
 onWhatToPlay:()=>void;
 onCompleted:()=>void;
 onActivity:()=>void;
 onDownloads:()=>void;
 onMorph:()=>void;
 onSettings:()=>void;
 onPower:()=>void;
};
export function NavigationRail({control,expanded,onHome,onLibrary,onWhatToPlay,onCompleted,onActivity,onDownloads,onMorph,onSettings,onPower}:Props){
 return (
<nav className="morph-rail" aria-label="Navigation" aria-expanded={expanded}>
   {control({zone:"rail",index:0},<FiHome/>,onHome,"Home")}
   {control({zone:"rail",index:1},<LuLibrary/>,onLibrary,"Library")}
   {control({zone:"rail",index:8},<FiCompass/>,onWhatToPlay,"What to Play")}
   {control({zone:"rail",index:2},<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="9" r="6"/><path d="m9.5 9 1.7 1.7 3.3-3.4M8 14l-2 7 6-2.7 6 2.7-2-7"/></svg>,onCompleted,"Completed games")}
   {control({zone:"rail",index:3},<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 21h18M5 17v-6h3v6m3 0V4h3v13m3 0V8h3v9"/></svg>,onActivity,"Game Activity")}
   {control({zone:"rail",index:4},<FiDownload/>,onDownloads,"Downloads")}

   {control({zone:"rail",index:5},<svg viewBox="0 0 120 100" aria-hidden="true"><path fill="currentColor" d="M12 80V34Q12 17 29 17H34Q43 17 50 30L60 48L70 30Q77 17 86 17H91Q108 17 108 34V80L89 69V38Q89 33 85 39L68 66Q60 78 52 66L35 39Q31 33 31 38V69Z"/></svg>,onMorph,"Morph")}
   {control({zone:"rail",index:6},<FiSettings/>,onSettings,"Steam Settings")}
   {control({zone:"rail",index:7},<FiPower/>,onPower,"Power","morph-power")}
   <span className="morph-indicator" aria-hidden="true" hidden/>
  </nav>
 );
}
