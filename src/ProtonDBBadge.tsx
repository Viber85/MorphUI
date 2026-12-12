import {MdShield,MdVerified} from "react-icons/md";
import type {Proton} from "./metadata";

// Game Library presentation, using Home's cached rating instead of a second RPC.
export function ProtonDBBadge({rating,appId}:{rating?:Proton,appId:number}){
 const tier=rating?.status==="ok"?rating.tier?.toLowerCase():null;
 const message=!rating?"Checking…":tier?tier.charAt(0).toUpperCase()+tier.slice(1):
   rating.status==="error"?"Unavailable":"Not rated";
 const Icon=tier==="platinum"?MdVerified:MdShield;
 return <span className={"morph-proton-badge "+(tier||"unknown")}
   title={"Community compatibility from ProtonDB · https://www.protondb.com/app/"+appId}>
   <Icon className="morph-proton-icon"/>
   <span className="morph-proton-source">ProtonDB</span>
   <strong>{message}</strong>
 </span>;
}
