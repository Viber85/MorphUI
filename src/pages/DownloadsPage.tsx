import {DownloadRow} from "../components/DownloadRow";
import type {LayoutControl} from "../layouts/homeLayoutTypes";
import type {DownloadsPageModel} from "./useDownloadsPage";

export function DownloadsPage({model,control}:{model:DownloadsPageModel;control:LayoutControl}){
 const {downloadRows,disks}=model;
 return <section className="morph-integration-page morph-download-page" aria-label="Downloads"><header className="morph-integration-header"><h1>Downloads</h1></header>{!downloadRows.length?<p>No active downloads.</p>:<div className="morph-download-list">{downloadRows.map(({game,snapshot},i)=><DownloadRow key={game.id} game={game} snapshot={snapshot} disk={disks[game.id]} offset={i*3} button={(index,icon,action,label)=>control({zone:"integration",index},icon,action,label,"morph-transfer-button")}/>)}</div>}</section>;
}
