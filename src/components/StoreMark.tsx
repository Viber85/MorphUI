import type {LibraryGame} from "../steam";
import {FiShoppingBag} from "react-icons/fi";
import {SiSteam,SiGogdotcom,SiEpicgames} from "react-icons/si";
export function StoreMark({game}:{game:LibraryGame}){
 const name=game.provider==="gog"?"GOG":game.provider==="epic"?"Epic Games":game.nonSteam?"Non-Steam":"Steam";
 return <span className="morph-store-mark" title={name} aria-label={name}>{game.provider==="gog"?<SiGogdotcom/>:game.provider==="epic"?<SiEpicgames/>:game.nonSteam?<FiShoppingBag/>:<SiSteam/>}</span>;
}
