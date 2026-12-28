import {classicNavigation} from "./classicNavigation.ts";
import type {HomeLayoutNavigation} from "./homeLayoutNavigation";
import type {Point} from "../navigation";

// Item count is the index of the final See all control, never a game.
export function gameStep(index:number,delta:number,count:number){
 return Math.max(0,Math.min(count,index+delta));
}

// Center the visible group at either end without duplicating games.
export function coverShift(current:number,count:number){
 const left=Math.min(2,current),right=Math.min(2,count-current);
 const extent=[13,31,47];
 return (extent[left]-extent[right])/2;
}

// Keep two stable native focus nodes while sliding their images.
export function shotWindow(start:number,count:number){
 return Math.max(0,Math.min(start,count-2));
}
export function shotStep(start:number,slot:number,delta:number,count:number){
 const i=shotWindow(start,count)+slot+delta;
 if(i<0||i>=count)return null;
 const next=shotWindow(Math.min(i,Math.max(start,i-1)),count);
 return {start:next,slot:i-next};
}

export function dotSlot(i:number,selected:number,count:number){
 const start=Math.min(Math.max(0,selected-1),Math.max(0,count-3));
 return i-start-(Math.min(3,count)-1)/2;
}

export function featureNavigation(immersive:boolean):HomeLayoutNavigation{
 const at=(zone:Point["zone"],index=0):Point=>({zone,index});
 const preferred:HomeLayoutNavigation["preferred"]=s=>at(immersive&&s.hasSelection?"action":"cover",immersive?0:s.selectedIndex);
 return {
  ...classicNavigation,preferred,
  afterMove:()=>null,
  restore:(p,s)=>{
   if(p.zone==="cover")return p.index===-1?preferred(s):at("cover",gameStep(p.index,0,s.visibleCount));
   if(p.zone==="media"&&(!immersive||p.index>=Math.min(2,s.mediaCount??0)))return preferred(s);
   return p;
  },
  move:(p,d,s,root,memory)=>{
   const cover=at("cover",s.selectedIndex);
   const thumbs=immersive?Math.min(2,s.mediaCount??0):0;
   const down=s.hasTransfer?at("transfer"):at("action");
   if(p.zone==="rail"&&d==="right")return preferred(s);
   if((p.zone==="status"||p.zone==="filter")&&d==="down")return cover;
   switch(p.zone){
    case "cover":
     if(d==="up")return at("filter",s.activeFilter);
     if(d==="down")return s.hasSelection?down:null;
     if(d==="left"&&p.index===0)return at("rail");
     if(d==="right"&&p.index>=s.visibleCount)return null;
     return at("cover",gameStep(p.index,d==="right"?1:-1,s.visibleCount));
    case "transfer":
     if(!s.hasTransfer||d==="up")return cover;
     if(d==="down")return at("action");
     return d==="left"?p.index?at("transfer"):at("rail"):p.index?null:at("transfer",1);
    case "action":
     if(d==="up")return s.hasTransfer?at("transfer"):cover;
     if(d==="down")return at("timing");
     if(d==="left")return p.index?at("action",p.index-1):at("rail");
     return p.index<2?at("action",p.index+1):thumbs?at("media"):at("timing");
    case "media":
     if(d==="up")return cover;
     if(d==="down")return at("timing");
     if(d==="left")return p.index?at("media"):at("action",2);
     return p.index+1<thumbs?at("media",p.index+1):null;
    case "timing":
     if(d==="up")return immersive?at("action"):cover;
     return d==="left"?at("action",2):null;
    default:return classicNavigation.move(p,d,s,root,memory);
   }
  }
 };
}
