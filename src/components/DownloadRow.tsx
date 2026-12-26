import type {ReactNode} from "react";
import {FiDownload,FiMoreHorizontal} from "react-icons/fi";
import {Asset} from "./GameArtwork";
import {StoreMark} from "./StoreMark";
import {DownloadButtons,useInstall} from "../DownloadCard";
import {openDownloadOptions} from "../DownloadOptions";
import {formatDownloadSpeed,formatDownloadTime,formatDownloadBytes} from "../steamDownloadMetrics";
import {transferLabel} from "../steamDownloadProgressCore";
import type {GameDownloadSnapshot} from "../useSteamDownloads";
import {posterCandidates,heroCandidates,type LibraryGame} from "../steam";
export function DownloadRow({game,snapshot,button,offset,disk}:{disk?:string;game:LibraryGame;snapshot:GameDownloadSnapshot;button:(index:number,icon:ReactNode,action:()=>void,label:string)=>ReactNode;offset:number}){
 const install=useInstall(game,snapshot);
 const t=snapshot.transfer;if(!t)return null;
 const m=snapshot.metrics;
 const rate=formatDownloadSpeed(m.networkBytesPerSecond),eta=formatDownloadTime(m.remainingSeconds);
 return <div className="morph-download-row"><div className="morph-download-art"><Asset game={game} urls={[...posterCandidates(game),...heroCandidates(game)]} alt={game.title} fallback={<FiDownload/>}/></div><div className="morph-download-data"><div className="morph-download-title"><strong>{game.title}</strong><StoreMark game={game}/>{(snapshot.storage||disk)&&<small>{snapshot.storage||disk}</small>}</div><div className="morph-download-meta"><span>{snapshot.gamingPause?"Paused · Gaming":transferLabel(t)}{t.percent!==null?" · "+t.percent+"%":""}</span><span>{m.totalBytes!==null?formatDownloadBytes(m.downloadedBytes)+" / "+formatDownloadBytes(m.totalBytes):""}</span></div><div className="morph-download-progress"><span style={{width:(t.percent??0)+"%"}}/></div><div className="morph-download-meta"><span>{!snapshot.gamingPause&&rate!=="—"?rate:""}</span><span>{!snapshot.gamingPause&&(t.phase==="downloading"||t.phase==="updating")?eta==="Estimating"?"Estimating…":eta+" left":""}</span></div></div><div className="morph-download-buttons"><DownloadButtons resume={install.resumable} toggle={install.toggle} cancel={install.cancel} button={(i,icon,action,label)=>button(offset+i,icon,action,label)}/>{button(offset+2,<FiMoreHorizontal/>,()=>openDownloadOptions(game.provider==="gog"?"gog":game.provider==="epic"?"epic":"steam"),"Download options")}</div></div>;
}
