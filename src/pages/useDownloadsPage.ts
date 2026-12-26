import {useEffect,useState} from "react";
import {callable} from "@decky/api";
import {useSteamDownloads} from "../useSteamDownloads";
import {useGogDownloads} from "../useGogDownloads";
import {getActiveUserId,type LibraryGame} from "../steam";
import {deriveDownloadsPage} from "./downloadsPageModel";

const readDisks=callable<[number[]],Record<string,string>>("download_disks");
type Props={selected:LibraryGame|undefined;externalGames:LibraryGame[];games:LibraryGame[];downloadsOpen:boolean};

// One shared transfer model for the Home tray, Library cards and Downloads page.
export function useDownloadsPage({selected,externalGames,games,downloadsOpen}:Props){
 const steamDownloads=useSteamDownloads(selected?.provider?0:selected?.id??0);
 const gogDownloads=useGogDownloads(getActiveUserId()||"",externalGames);
 const model=deriveDownloadsPage(steamDownloads,gogDownloads,games,selected);
 const {downloadRows}=model;
 const [disks,setDisks]=useState<Record<string,string>>({});
 const diskIds=downloadsOpen?downloadRows.filter(r=>!r.game.provider).map(r=>r.game.id).join(","):"";
 useEffect(()=>{
   if(!diskIds)return;
   let live=true;
   const refresh=()=>void readDisks(diskIds.split(",").map(Number)).then(v=>{if(live)setDisks(v)}).catch(()=>{});
   refresh();const timer=setInterval(refresh,15000);
   return()=>{live=false;clearInterval(timer)};
 },[diskIds]);
 return {...model,disks};
}
export type DownloadsPageModel=ReturnType<typeof useDownloadsPage>;
