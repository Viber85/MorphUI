import {requestNativeRequiredInstallBytes,subscribeNativeRequiredInstallBytes} from "./steamNativeRequiredSize";
import {resolveStore,mediaByTitle,knownMediaId,type Store} from "./steamStore";
import {withRequestTimeout} from "./requestDeadline";
import {callable,fetchNoCors} from "@decky/api";
import {useEffect,useState} from "react";
import {loadAchievements,type AchievementResult} from "./achievements";
import {getActiveUserId,type LibraryGame} from "./steam";
type Hltb={status:string,data?:{main:number|null,extras:number|null,completionist:number|null,url:string|null}};

export type Proton={status:string,tier?:string|null};
const hltb=callable<[number,string],Hltb>("get_hltb");
const proton=callable<[number],Proton>("get_proton");
const store=callable<[number],Store>("get_store_metadata");
const external=callable<[string,string,string],Store & {url?:string;ach?:{status:string;unlocked?:number;total?:number}}>("get_external_details");
type Metadata={externalUrl?:string;hltb?:Hltb,proton?:Proton,store?:Store,ach?:AchievementResult};
const cache=new Map<number,{value:Metadata,at:number}>();
export function useMetadata(game:LibraryGame|undefined){
 const [state,setState]=useState<{id:number,value:Metadata}|null>(null);
 useEffect(()=>{
  if(!game)return;
  const id=game.id;
  const old=cache.get(id);let live=true;let value:Metadata=old?.value??{};
  setState({id,value});
  if(old&&Date.now()-old.at<(old.value.store?.description&&old.value.store?.screenshots?.length?300000:120000))return;
  const merge=(part:Metadata)=>{if(!live)return;value={...value,...part};setState({id,value});};
  const timer=window.setTimeout(()=>{
    const details=(app:number)=>resolveStore(app,()=>withRequestTimeout(store(app),7000),
        ()=>withRequestTimeout(fetchNoCors("https://store.steampowered.com/api/appdetails?appids="+app+"&l=english"),7000),()=>live);
    const media=()=>mediaByTitle(game.title,async term=>{
      const response=await withRequestTimeout(fetchNoCors("https://store.steampowered.com/api/storesearch/?term="+encodeURIComponent(term)+"&l=english&cc=us"),6000);
      if(!response.ok)return {};
      return JSON.parse(await response.text());
    },details);
    const applyMedia=(v:Store)=>{
      const old=value.store;
      merge({store:{...old,...v,description:v.description||old?.description,
        screenshots:v.screenshots?.length?v.screenshots:old?.screenshots}});
    };
    if(game.provider){
     const direct=knownMediaId(game.title)?media().then(applyMedia):undefined;
     void Promise.allSettled([hltb(id,game.title).then(v=>merge({hltb:v})),external(game.provider,getActiveUserId()||"",game.providerId||"").then(v=>{applyMedia(v);const a=v.ach;merge({externalUrl:v.url,ach:a&&a.status==="available"?{status:"ok",achieved:a.unlocked??0,total:a.total??0,progress:a.total?100*(a.unlocked??0)/a.total:0}:a?.status==="none"?{status:"none",achieved:0,total:0,progress:0}:{status:"unavailable",achieved:0,total:0,progress:0}});}),direct]).then(async()=>{
       if(live&&!direct&&!value.store?.screenshots?.length)applyMedia(await media());
       if(live)cache.set(id,{value,at:Date.now()});
     });return;}
    const native=window as any;
    void Promise.allSettled([
      hltb(id,game.title).then(v=>merge({hltb:v})),
      proton(id).then(v=>merge({proton:v}),()=>merge({proton:{status:"error"}})),
      (game.nonSteam?media():resolveStore(id,()=>withRequestTimeout(store(id),7000),
        ()=>withRequestTimeout(fetchNoCors("https://store.steampowered.com/api/appdetails?appids="+id+"&l=english"),7000),
        ()=>live)).then(v=>merge({store:v})),
      loadAchievements(id,native.SteamClient,native.appDetailsStore).then(ach=>merge({ach}))
    ]).then(()=>{if(live){if(cache.size>=128)cache.delete(cache.keys().next().value!);cache.set(id,{value,at:Date.now()});}});
  },400);
  return ()=>{live=false;window.clearTimeout(timer)};
 },[game?.id,game?.title]);
 return state&&state.id===game?.id?state.value:{};
}

export function useInstallSpace(game:LibraryGame|undefined,estimate?:number){
 const [result,setResult]=useState<{id:number,bytes:number|null}>();
 const id=game?.id;
 useEffect(()=>{
  if(!id||game?.installed||game?.nonSteam)return;
  let live=true;
  let unsubscribe=()=>{};
  let received=false;
  const update=(bytes:number)=>{if(live){received=true;setResult({id,bytes});}};
  const timer=window.setTimeout(()=>{
   unsubscribe=subscribeNativeRequiredInstallBytes(id,update);
   void requestNativeRequiredInstallBytes(id).then(bytes=>{
    if(bytes&&!received)update(bytes);
    else if(live)setResult(prev=>prev?.id===id?prev:{id,bytes:null});
   });
  },400);
  return ()=>{live=false;clearTimeout(timer);unsubscribe();};
 },[id,game?.installed,game?.nonSteam]);
 const bytes=(result?.id===id?result?.bytes:null)??game?.requiredBytes;
 if(bytes)return bytes<1024**3?Math.ceil(bytes/1024**2)+" MiB":(bytes/1024**3).toFixed(1)+" GiB";
 if(estimate)return "≈ "+estimate+" GB";
 return "Unavailable";
}
