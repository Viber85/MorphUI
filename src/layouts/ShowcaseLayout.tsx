import {ClassicCarousel,ClassicGameDetails} from "./ClassicLayout";
import type {HomeLayoutProps} from "./homeLayoutTypes";

// Presentation changes, not game logic: the same title, provider actions,
// download controls, playtime, achievements and screenshots are retained.
export function ShowcaseLayout({carousel,details}:HomeLayoutProps){
 return <div className="morph-showcase">
  {details&&<ClassicGameDetails {...details}/>}
  <ClassicCarousel {...carousel}/>
 </div>;
}
