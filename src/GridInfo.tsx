import {useEffect,useState,useMemo} from "react";
import {MdAccessTime,MdStorage} from "react-icons/md";
import {callable} from "@decky/api";
import {withRequestTimeout} from "./requestDeadline";
import {requestNativeRequiredInstallBytes,readNativeRequiredInstallBytes} from "./steamNativeRequiredSize";
import {cardHltbHours,getSortData,startSortMetadata,sortMetadataProgress,subscribeCardHltb} from "./sortMetadata";
import {sortGames,externalSortKind,type HomeSort} from "./homeSort";
import {getActiveUserId,type LibraryGame} from "./steam";
import {readExternalSize,requestExternalSize} from "./useGogSpace";

const estimates=callable<[number],{estimated_gb?:number}>("get_store_metadata");
const sizes=new Map<number,number>();
function bytes(g:LibraryGame){
 if(g.provider&&g.providerId)return readExternalSize(getActiveUserId()||"",g.providerId,g.provider)||0;
 return (g.installed&&g.sizeBytes)||g.requiredBytes||sizes.get(g.id)||0;
}
function displaySize(n:number){
 if(!n)return "—";
 if(n<0)return "≈"+Number((-n).toFixed(1))+" GB";
 return n<2**30?Math.ceil(n/2**20)+" MiB":Number((n/2**30).toFixed(1))+" GiB";
}
export function GridInfo({game}:{game:LibraryGame}){
 const [,update]=useState(0);
 useEffect(()=>subscribeCardHltb(game.id,()=>update(n=>n+1)),[game.id]);
 const h=cardHltbHours(game);
 return <span className="morph-tile-info">
  <span title="HowLongToBeat · Main + Extras"><MdAccessTime/>{h===null?"—":(h<10?Number(h.toFixed(1)):Math.round(h))+" h"}</span>
  <span title={game.installed&&game.sizeBytes?"Size on disk":"Space required"}><MdStorage/>{displaySize(bytes(game))}</span>
 </span>;
}
const checked=new Map<number,number>();
export function useGridInfo(games:LibraryGame[],sort:HomeSort,grid:boolean,row:number,rowsInView=3){
 const kind=externalSortKind(sort);
 const [revision,refresh]=useState(0);
 const [,redraw]=useState(0);
 const [notice,setNotice]=useState("");
 const ordered=useMemo(()=>{
  const bySize=sort.startsWith("size-");
  const source=bySize?games.map(g=>{
   const n=bytes(g)||(!g.nonSteam&&readNativeRequiredInstallBytes(g.id))||0;
   return {...g,sizeBytes:n<0?-n*1e9:n};
  }):games;
  const sorted=sortGames(source,sort,getSortData());
  if(!bySize)return sorted;
  const originals=new Map(games.map(g=>[g.id,g]));
  return sorted.map(g=>originals.get(g.id)!);
 },[games,sort,revision]);
 useEffect(()=>{
  setNotice("");
  if(!grid||!kind||!games.length)return;
  const progress=()=>{
   const {done,total}=sortMetadataProgress(kind,games);
   setNotice(done<total?done+" / "+total:"");
   if(done===total)refresh(n=>n+1);
  };
  progress();
  return startSortMetadata(kind,games,progress);
 },[grid,games,kind]);
 useEffect(()=>{
  if(!grid)return;
  const visible=ordered.slice(row*7,(row+rowsInView)*7);
  let live=true,stop=()=>{};
  const timer=setTimeout(()=>{
   if(kind!=="hltb")stop=startSortMetadata("hltb",visible,()=>{});
   void (async()=>{
    let changed=false;
    for(const g of visible){
     if(!live)return;
     if(bytes(g))continue;
     if(g.provider&&g.providerId){
      const n=await requestExternalSize(getActiveUserId()||"",g.providerId,g.provider);
      if(n&&live){changed=true;redraw(v=>v+1);}
      if(!live)return;
      await new Promise(resolve=>setTimeout(resolve,300));
      continue;
     }
     if(g.nonSteam||(checked.get(g.id)??0)>Date.now())continue;
     checked.set(g.id,Date.now()+120000);
     try{
      let n=readNativeRequiredInstallBytes(g.id)??await withRequestTimeout(requestNativeRequiredInstallBytes(g.id),3500);
      if(!n&&live){
       const gb=(await withRequestTimeout(estimates(g.id),7000))?.estimated_gb;
       if(gb&&gb>0)n=-gb;
      }
      if(n){changed=true;sizes.set(g.id,n);if(live)redraw(v=>v+1);}
     }catch{/* Retry missing sizes on a later visit. */}
     await new Promise(resolve=>setTimeout(resolve,200));
    }
    if(live&&changed&&sort.startsWith("size-"))refresh(n=>n+1);
   })();
  },350);
  return ()=>{live=false;clearTimeout(timer);stop();};
 },[ordered,row,rowsInView,grid,kind,sort]);
 return {ordered,notice};
}
