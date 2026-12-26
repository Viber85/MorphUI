import {MdSearch,MdNotificationsNone,MdWifi,MdWifiOff,MdAccountCircle} from "react-icons/md";
import {FiDownload} from "react-icons/fi";
import {Asset} from "./GameArtwork";
import {BatteryIcon} from "../BatteryIcon";
import {posterCandidates,heroCandidates,type LibraryGame} from "../steam";
import type {Device} from "../core/deviceStatus";
import type {LayoutControl} from "../layouts/homeLayoutTypes";

type Props={
 control:LayoutControl; device:Device; time:Date; clock:boolean|null;
 trayDownload:boolean; trayGame?:LibraryGame; trayPercent?:number|null; activeDownloadCount:number;
 avatarUrl:string;
 onOpenTray:()=>void; onSearch:()=>void; onNotifications:()=>void; onNetwork:()=>void; onPower:()=>void; onProfile:()=>void;
};
export function StatusBar({control,device,time,clock,trayDownload,trayGame,trayPercent,activeDownloadCount,avatarUrl,onOpenTray,onSearch,onNotifications,onNetwork,onPower,onProfile}:Props){
 return (
<div className="morph-status">
    {trayDownload&&control({zone:"status",index:0},<span className="morph-tray-download"><span className="morph-tray-art">{trayGame?<Asset key={trayGame.id+":"+(trayGame.poster||"")} game={trayGame} urls={[...posterCandidates(trayGame),...heroCandidates(trayGame)]} alt={trayGame.title} fallback={<FiDownload/>}/>:<FiDownload/>}</span><span className="morph-tray-track"><span style={{width:typeof trayPercent==="number"&&Number.isFinite(trayPercent)?Math.max(0,Math.min(100,trayPercent))+"%":"0%"}}/></span></span>,onOpenTray,(trayGame?.title||"Downloads")+(typeof trayPercent==="number"?" · "+trayPercent+"%":"")+(activeDownloadCount>1?" · "+activeDownloadCount+" active":""),"morph-tray-control")}
    {control({zone:"status",index:0+(trayDownload?1:0)},<MdSearch/>,onSearch,"Search games")}
    {control({zone:"status",index:1+(trayDownload?1:0)},<MdNotificationsNone/>,onNotifications,"Notifications")}
    {control({zone:"status",index:2+(trayDownload?1:0)},device.wifi?.enabled===false||device.wifi?.connected===false?<MdWifiOff/>:<MdWifi/>,onNetwork,device.wifi?"Network settings":"Network status unavailable")}
    {device.battery&&<small>{device.battery.percent}%</small>}
    {control({zone:"status",index:3+(trayDownload?1:0)},<BatteryIcon battery={device.battery}/>,onPower,"Power settings","morph-battery-control")}
    <time>{time.toLocaleTimeString([],clock===null?{hour:"2-digit",minute:"2-digit"}:{hour:"2-digit",minute:"2-digit",hour12:!clock})}</time>
    {control({zone:"status",index:4+(trayDownload?1:0)},avatarUrl?<Asset key={avatarUrl} urls={[avatarUrl]} alt="" fallback={<MdAccountCircle/>}/>:<MdAccountCircle/>,onProfile,"Steam profile")}

   </div>
 );
}
