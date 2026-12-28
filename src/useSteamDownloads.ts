import {useEffect,useState,useRef} from "react";
import {findModuleChild} from "@decky/ui";
import {readSteamDownloadNature,type SteamDownloadNature} from "./steamDownloadActionsCore";
import {
  readSteamDownloadMetrics,EMPTY_DOWNLOAD_METRICS,
  type SteamDownloadMetrics
} from "./steamDownloadMetrics";
import {
  readNativeGameStatus,localDownloadRows,resolveGameTransfer,
  type GameTransfer,type NativeGameStatus
} from "./steamDownloadProgressCore";

type Register={unregister?:()=>void};
type NativeDownloads={
  RegisterForDownloadItems?:(cb:(first:unknown,second?:unknown)=>void)=>Register;
  RegisterForDownloadOverview?:(cb:(data:unknown)=>void)=>Register;
};
type SteamDownloadsStore={
  m_DownloadItems?:unknown;
  m_DownloadOverview?:unknown;
  AllTransfers?:unknown;
  DownloadOverview?:unknown;
  GetDownloadItemForAppId?:(id:number)=>unknown;
};
type Host={
  SteamClient?:{Downloads?:NativeDownloads};
  appStore?:{GetAppOverviewByAppID?:(id:number)=>unknown};
  downloadsStore?:SteamDownloadsStore;
};
export type GameDownloadSnapshot=NativeGameStatus&{storage?:string;gamingPause?:boolean;limitMiB?:number;limitUnavailable?:boolean;
  appId:number;transfer:GameTransfer|null;metrics:SteamDownloadMetrics;
  downloadNature:SteamDownloadNature;
  queuePosition:number|null;
};
// Valve's DownloadsStore is also exposed to Steam's own interface. The
// original plugin only read window.downloadsStore, which is not guaranteed
// to be present in a Decky route. Resolve the verified store once.
let cachedStore:SteamDownloadsStore|null|undefined;
export function nativeStore(host:Host):SteamDownloadsStore|null{
  if(host.downloadsStore)return host.downloadsStore;
  if(cachedStore)return cachedStore;
  try{
    const result=findModuleChild((module:unknown)=>{
      if(!module||typeof module!=="object")return undefined;
      for(const candidate of Object.values(module)){
        if(candidate&&typeof candidate==="object"&&
          typeof (candidate as SteamDownloadsStore).GetDownloadItemForAppId==="function"&&
          ("m_DownloadItems" in candidate||"AllTransfers" in candidate))
          return candidate;
      }
      return undefined;
    }) as SteamDownloadsStore|null|undefined;
    cachedStore=result??null;
  }catch(error){
    console.warn("[MorphUI] native download store unavailable",error);
    cachedStore=null;
  }
  return cachedStore;
}
function getStoreItems(store:SteamDownloadsStore|null,appId:number):unknown{
  if(!store)return undefined;
  try{
    const values=store.AllTransfers??store.m_DownloadItems;
    if(Array.isArray(values))return values;
    const single=store.GetDownloadItemForAppId?.(appId);
    return single?[single]:undefined;
  }catch{return undefined;}
}
function getStoreOverview(store:SteamDownloadsStore|null):unknown{
  if(!store)return undefined;
  try{return store.DownloadOverview??store.m_DownloadOverview;}
  catch{return undefined;}
}

// A single subscription feeds the selected card and all background transfers.
export function useSteamDownloads(selected:number){
  const [snapshots,setSnapshots]=useState<Map<number,GameDownloadSnapshot>>(new Map());
  const current=useRef(selected);
  current.current=selected;
  const refresh=useRef(()=>{});
  useEffect(()=>{
    const host=window as unknown as Host;
    const api=host.SteamClient?.Downloads;
    const store=nativeStore(host);
    let alive=true,items:unknown,overview:unknown;
    let itemsSeen=false,overviewSeen=false;
    const read=()=>{
      if(!alive)return;
      const chosenOverview=overviewSeen?overview:getStoreOverview(store);
      const chosenItems=itemsSeen?items:getStoreItems(store,current.current);
      const rows=localDownloadRows(chosenItems);
      const ids=new Set<number>([current.current]);
      const active=chosenOverview as {update_appid?:number,remote_client_id?:string}|undefined;
      if(String(active?.remote_client_id??0)==="0")ids.add(Number(active?.update_appid));
      const byId=new Map<number,typeof rows>();
      for(const row of rows){
        const id=Number(row.appid);
        if(row.completed===true)continue;
        ids.add(id);
        const group=byId.get(id)??[];
        group.push(row);
        byId.set(id,group);
      }
      const result=new Map<number,GameDownloadSnapshot>();
      for(const appId of ids){
        if(!Number.isSafeInteger(appId)||appId<=0||appId>=0x80000000)continue;
        let app:unknown;
        try{app=host.appStore?.GetAppOverviewByAppID?.(appId);}catch{}
        const status=readNativeGameStatus(app);
        const group=byId.get(appId)??[];
        const localOverview=String(active?.remote_client_id??0)==="0"?chosenOverview:undefined;
        const transfer=resolveGameTransfer(appId,group,localOverview,status.displayStatus);
        if(!transfer&&appId!==current.current)continue;
        const metrics=transfer?readSteamDownloadMetrics(appId,group,localOverview,app):EMPTY_DOWNLOAD_METRICS;
        const downloadNature=transfer&&status.installed!==true?readSteamDownloadNature(appId,group,localOverview):"unknown";
        const q=group.find(item=>typeof item.queue_index==="number"&&item.queue_index>=0)?.queue_index;
        result.set(appId,{appId,...status,transfer,metrics,downloadNature,
          queuePosition:typeof q==="number"?q+1:null});
      }
      setSnapshots(old=>JSON.stringify([...old])===JSON.stringify([...result])?old:result);
    };
    refresh.current=read;
    const subscriptions:Register[]=[];
    try{
      const sub=api?.RegisterForDownloadItems?.((first,second)=>{
        const data=Array.isArray(second)?second:Array.isArray(first)?first:undefined;
        if(data!==undefined){items=data;itemsSeen=true;}
        read();
      });
      if(sub)subscriptions.push(sub);
    }catch(error){console.warn("[MorphUI] download-list subscription unavailable",error);}
    try{
      const sub=api?.RegisterForDownloadOverview?.(data=>{
        overview=data;overviewSeen=true;read();
      });
      if(sub)subscriptions.push(sub);
    }catch(error){console.warn("[MorphUI] download-overview subscription unavailable",error);}
    read();
    const timer=window.setInterval(read,1000);
    return ()=>{
      alive=false;window.clearInterval(timer);
      for(const subscription of subscriptions){
        try{subscription.unregister?.();}catch{/* Steam may already have closed it */}
      }
    };
  },[]);
  useEffect(()=>refresh.current(),[selected]);
  return snapshots;
}
