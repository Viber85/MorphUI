import type {GameDownloadSnapshot} from "../useSteamDownloads";
import type {LibraryGame} from "../steam";

// Every consumer sees the same merged transfer map; provider order and tray policy are unchanged.
export function deriveDownloadsPage(steamDownloads:ReadonlyMap<number,GameDownloadSnapshot>,gogDownloads:ReadonlyMap<number,GameDownloadSnapshot>,games:readonly LibraryGame[],selected:LibraryGame|undefined){
 const downloads=new Map([...steamDownloads,...gogDownloads]);
 const downloadRows=[...downloads.values()].filter(d=>d.transfer).map(snapshot=>({snapshot,game:games.find(g=>g.id===snapshot.appId)})).filter((row):row is {snapshot:GameDownloadSnapshot;game:LibraryGame}=>!!row.game);
 const activeDownloads=[...downloads.values()].filter(d=>d.transfer&&!d.gamingPause&&d.transfer.phase!=="queued"&&d.transfer.phase!=="paused");
 const trayDownload=activeDownloads[0];
 const trayPercent=trayDownload?.transfer?.percent;
 const trayGame=trayDownload?games.find(g=>g.id===trayDownload.appId):undefined;
 const snapshot=selected?downloads.get(selected.id):undefined;
 return {downloads,downloadRows,activeDownloads,trayDownload,trayPercent,trayGame,snapshot};
}
