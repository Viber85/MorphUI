import {callable} from "@decky/api";
import {useEffect,useState} from "react";
import {loadAchievements,type AchievementResult} from "./achievements";
import type {LibraryGame} from "./steam";
type Hltb={status:string,data?:{main:number|null,extras:number|null,completionist:number|null,url:string|null}};
type Store={description?:string,screenshots?:string[]};
export type Proton={status:string,tier?:string|null};
const hltb=callable<[number,string],Hltb>("get_hltb");
const proton=callable<[number],Proton>("get_proton");
const store=callable<[number],Store>("get_store_metadata");
type Metadata={hltb?:Hltb,proton?:Proton,store?:Store,ach?:AchievementResult};
const cache=new Map<number,{value:Metadata,at:number}>();
export function useMetadata(game:LibraryGame|undefined){
 const [state,setState]=useState<{id:number,value:Metadata}|null>(null);
 useEffect(()=>{
  if(!game)return;
  const id=game.id;
  const old=cache.get(id);let live=true;let value:Metadata=old?.value??{};
  setState({id,value});
  if(old&&Date.now()-old.at<300000)return;
  const merge=(part:Metadata)=>{if(!live)return;value={...value,...part};setState({id,value});};
  const timer=window.setTimeout(()=>{
    const native=window as any;
    void Promise.allSettled([
      hltb(id,game.title).then(v=>merge({hltb:v})),
      proton(id).then(v=>merge({proton:v}),()=>merge({proton:{status:"error"}})),
      store(id).then(v=>merge({store:v})),
      loadAchievements(id,native.SteamClient,native.appDetailsStore).then(ach=>merge({ach}))
    ]).then(()=>{if(live){if(cache.size>=128)cache.delete(cache.keys().next().value!);cache.set(id,{value,at:Date.now()});}});
  },400);
  return ()=>{live=false;window.clearTimeout(timer)};
 },[game?.id,game?.title]);
 return state&&state.id===game?.id?state.value:{};
}
