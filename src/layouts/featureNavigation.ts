import {classicNavigation} from "./classicNavigation.ts";
import type {HomeLayoutNavigation} from "./homeLayoutNavigation";
import type {Point} from "../navigation";

export function wrapGame(i:number,count:number){
 return count?((i%count)+count)%count:0;
}

// A slot is a unique game, even on tabs containing fewer than five games.
export function coverSlot(i:number,selected:number,count:number){
 const offset=wrapGame(i-selected,count);
 return offset>count/2?offset-count:offset;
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
   if(p.zone==="cover")return p.index===-1?preferred(s):at("cover",wrapGame(p.index,s.visibleCount));
   if(p.zone==="media"&&(!immersive||p.index>=(s.mediaCount??0)))return preferred(s);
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
     if(s.visibleCount<2)return d==="left"?at("rail"):null;
     return at("cover",wrapGame(p.index+(d==="right"?1:-1),s.visibleCount));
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
