import {useEffect,useState} from "react";
import {callable} from "@decky/api";
export type Device={battery?:{percent:number,charging:boolean|null,plugged?:boolean|null}|null,wifi?:{connected:boolean,enabled:boolean}|null};
const readStatus=callable<[],Device>("get_system_status");
export function useStatus(){
 const [device,setDevice]=useState<Device>({});const [time,setTime]=useState(new Date());
 useEffect(()=>{let live=true,pending=false;const refresh=()=>{if(pending)return;pending=true;void readStatus().then(d=>{if(live)setDevice(d);}).catch(()=>{}).finally(()=>{pending=false;});};refresh();const t=window.setInterval(refresh,5000),clock=window.setInterval(()=>setTime(new Date()),15000);return()=>{live=false;clearInterval(t);clearInterval(clock);};},[]);
 return {device,time};
}
export function avatar(){
 const g=window as any;
 for(const o of [g.App?.m_CurrentUser,g.friendStore?.m_FriendsUIFriendStore?.m_self?.m_persona,g.FriendStore?.self?.m_persona]){
   const hash=o?.strAvatarHash??o?.m_strAvatarHash??o?.avatarhash;
   if(typeof hash==="string"&&/^[a-f0-9]{40}$/i.test(hash)&&!/^0+$/.test(hash))return "https://avatars.steamstatic.com/"+hash+"_medium.jpg";
 }return "";
}
