import {classicNavigation} from "./classicNavigation.ts";
import type {HomeLayoutNavigation,HomeNavigationState} from "./homeLayoutNavigation";
import type {Point,Direction} from "../navigation";

// Hero/actions above the cover strip; playtime and media in the right column.
// Every destination refers to the same host control IDs as Classic.
export function showcaseMove(p:Point,d:Direction,s:HomeNavigationState):Point|null{
 const at=(zone:Point["zone"],index:number):Point=>({zone,index});
 const cover=()=>at("cover",Math.min(s.visibleCount,Math.max(0,s.selectedIndex)));
 const filter=()=>at("filter",Math.max(0,s.activeFilter));
 const hero=()=>s.hasSelection?at("action",0):cover();
 const step=(count:number)=>{const i=p.index+(d==="left"||d==="up"?-1:1);return i>=0&&i<count?at(p.zone,i):null;};
 switch(p.zone){
  case "rail":return d==="right"?hero():d==="left"?null:step(s.shared.rail);
  case "filter":return d==="down"?hero():d==="up"?null:d==="left"&&p.index===0?at("rail",0):d==="right"&&p.index===s.shared.filter-1&&s.shared.status?at("status",0):step(s.shared.filter);
  case "status":return d==="down"?(s.hasSelection?at("timing",0):cover()):d==="up"?null:d==="left"&&p.index===0?filter():step(s.shared.status);
  case "cover":
   if(d==="up")return hero().zone==="cover"?filter():hero();
   if(d==="down")return s.hasTransfer&&p.index===s.selectedIndex?at("transfer",0):null;
   if(d==="left"&&p.index===0)return at("rail",0);
   if(d==="right"&&p.index===s.visibleCount)return s.hasSelection?at("media",2):null;
   return step(s.visibleCount+1);
  case "transfer":
   if(!s.hasTransfer)return cover();
   if(d==="up")return cover();
   if(d==="down")return null;
   return step(2);
  case "action":
   if(!s.hasSelection)return cover();
   if(d==="up")return p.index===3?at("action",0):filter();
   if(d==="down")return p.index===3?cover():at("action",3);
   if(d==="left")return p.index===0||p.index===3?at("rail",0):at("action",p.index-1);
   return p.index===2||p.index===3?at("timing",0):at("action",p.index+1);
  case "timing":
   if(d==="up")return s.shared.status?at("status",0):filter();
   if(d==="down")return at("media",0);
   return d==="left"?at("action",2):null;
  case "media":
   if(d==="up")return p.index===2?at("media",0):at("timing",0);
   if(d==="down")return p.index===2?null:at("media",2);
   if(d==="left")return p.index===1?at("media",0):cover();
   return p.index===0?at("media",1):null;
  default:return null;
 }
}
export const showcaseNavigation:HomeLayoutNavigation={
 ...classicNavigation,
 move:(p,d,s)=>showcaseMove(p,d,s),
 afterMove:()=>null
};
