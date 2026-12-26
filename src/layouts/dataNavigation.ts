import {classicNavigation} from "./classicNavigation.ts";
import type {HomeLayoutNavigation,HomeNavigationState} from "./homeLayoutNavigation";
import type {Point,Direction} from "../navigation";

// Data has cover controls across the top. Play/Options live within the active
// card; controller/store, timings and media are in the lower three columns.
export function dataMove(p:Point,d:Direction,s:HomeNavigationState):Point|null{
 const at=(zone:Point["zone"],index:number):Point=>({zone,index});
 const cover=()=>at("cover",Math.min(s.visibleCount,Math.max(0,s.selectedIndex)));
 const filter=()=>at("filter",Math.max(0,s.activeFilter));
 const step=(count:number)=>{const i=p.index+(d==="left"||d==="up"?-1:1);return i>=0&&i<count?at(p.zone,i):null;};
 const action=(i:number)=>s.hasSelection?at("action",i):cover();
 switch(p.zone){
  case "rail":return d==="right"?cover():d==="left"?null:step(s.shared.rail);
  case "filter":return d==="down"?cover():d==="up"?null:d==="left"&&p.index===0?at("rail",0):d==="right"&&p.index===s.shared.filter-1&&s.shared.status?at("status",0):step(s.shared.filter);
  case "status":return d==="down"?cover():d==="up"?null:d==="left"&&p.index===0?filter():step(s.shared.status);
  case "cover":
   if(d==="up")return p.index===s.visibleCount&&s.shared.status?at("status",0):filter();
   if(d==="left"&&p.index===0)return at("rail",0);
   if(d==="down")return !s.hasSelection?null:p.index===s.visibleCount?at("media",0):action(0);
   return step(s.visibleCount+1);
  case "action":
   if(!s.hasSelection)return cover();
   if(p.index===0)return d==="up"?cover():d==="down"?s.hasTransfer?at("transfer",0):at("action",1):d==="right"?at("action",2):at("rail",0);
   if(p.index===2)return d==="up"?cover():d==="down"?s.hasTransfer?at("transfer",1):at("timing",0):d==="left"?at("action",0):at("timing",0);
   if(p.index===1)return d==="up"?s.hasTransfer?at("transfer",0):at("action",0):d==="down"?at("action",3):d==="right"?at("timing",0):at("rail",0);
   return d==="up"?at("action",1):d==="down"?null:d==="right"?at("timing",0):at("rail",0);
  case "transfer":
   if(!s.hasTransfer)return cover();
   if(d==="up")return at("action",p.index===0?0:2);
   if(d==="down")return at("action",1);
   return step(2);
  case "timing":
   if(d==="up")return at("action",2);
   if(d==="down")return null;
   return d==="left"?at("action",3):at("media",0);
  case "media":
   if(!s.hasSelection)return cover();
   if(d==="up")return p.index===2?at("media",0):cover();
   if(d==="down")return p.index===2?null:at("media",2);
   if(d==="left")return p.index===1?at("media",0):at("timing",0);
   return p.index===0?at("media",1):null;
  default:return null;
 }
}
export const dataNavigation:HomeLayoutNavigation={
 ...classicNavigation,
 move:(p,d,s)=>dataMove(p,d,s),
 afterMove:()=>null,
 // With zero games See all is still a valid, useful control.
 restore:(p,s)=>p.zone==="cover"?{zone:"cover",index:p.index===-1?s.selectedIndex:Math.max(0,Math.min(s.visibleCount,p.index))}:classicNavigation.restore(p,s),
};
