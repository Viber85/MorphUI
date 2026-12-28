import {useEffect,useRef,useState} from "react";
import {ConfirmModal,showModal} from "@decky/ui";
import {FiArchive,FiCheck,FiChevronLeft,FiChevronRight,FiClock,FiDownload,FiFolder,FiRefreshCw,FiShield,FiUpload} from "react-icons/fi";
import {ALL_BACKUP_CATEGORIES,BACKUP_CATEGORIES,type BackupCategory} from "../backupCore";
import {backupDestinations,backupFiles,backupPrefs,createBackup,previewBackup,restoreBackup,restorePending,saveBackupPrefs,type Destination,type BackupFile,type Preview} from "../backupService";
import type {LayoutControl} from "../layouts/homeLayoutTypes";
type Props={account:string;control:LayoutControl;close:()=>void};
const size=(n:number)=>n>=1073741824?(n/1073741824).toFixed(2)+" GiB":n>=1048576?(n/1048576).toFixed(1)+" MiB":Math.ceil(n/1024)+" KiB";
const date=(n:number)=>new Date(n*1000).toLocaleString([], {dateStyle:"medium",timeStyle:"short"});
export function BackupPage({account,control,close}:Props){
 const [prefs,setPrefs]=useState(()=>backupPrefs(account));
 const [destinations,setDestinations]=useState<Destination[]>([]),[files,setFiles]=useState<BackupFile[]>([]),[file,setFile]=useState("");
 const [status,setStatus]=useState(""),[busy,setBusy]=useState(false),[preview,setPreview]=useState<Preview|null>(null),[done,setDone]=useState(restorePending);
 const alive=useRef(true),revision=useRef(0),working=useRef(false);
 useEffect(()=>{alive.current=true;return()=>{alive.current=false}},[]);
 const update=(v:typeof prefs)=>{if(!account||working.current||done)return;try{saveBackupPrefs(account,v);setPrefs(v);if(v.destination!==prefs.destination)setPreview(null)}catch(e){setStatus(String(e))}};
 const refresh=async(destination=prefs.destination)=>{
  const ticket=++revision.current;
  try{
   const ds=await backupDestinations();if(!alive.current||ticket!==revision.current)return;
   setDestinations(ds);
   if(!ds.some(x=>x.id===destination)){setFiles([]);setFile("");setPreview(null);setStatus("Selected backup drive is not connected.");return;}
   const list=account?await backupFiles(account,destination):[];
   if(!alive.current||ticket!==revision.current)return;
   setFiles(list);setFile(old=>list.some(f=>f.name===old)?old:list[0]?.name||"");setPreview(null);
  }catch(e){if(alive.current&&ticket===revision.current){setStatus(String(e));setFiles([]);setFile("");setPreview(null)}}
 };
 useEffect(()=>{setPrefs(backupPrefs(account));setStatus("");setDone(restorePending());void refresh(backupPrefs(account).destination)},[account]);
 useEffect(()=>{const read=()=>{if(alive.current)setPrefs(backupPrefs(account))};window.addEventListener("morph-backup-settings",read);return()=>window.removeEventListener("morph-backup-settings",read)},[account]);
 const destination=destinations.find(d=>d.id===prefs.destination);
 const selected=files.find(f=>f.name===file);
 const selectedCount=prefs.categories.length;
 const category=(c:BackupCategory)=>update({...prefs,categories:prefs.categories.includes(c)?prefs.categories.length>1?prefs.categories.filter(k=>k!==c):prefs.categories:[...prefs.categories,c]});
 const cycleDestination=()=>{if(!destinations.length||busy||done)return;const i=destinations.findIndex(d=>d.id===prefs.destination);const target=destinations[(i+1)%destinations.length];update({...prefs,destination:target.id});setFile("");void refresh(target.id)};
 const cycleSchedule=()=>{const values=["off","daily","weekly"] as const;const next=values[(values.indexOf(prefs.schedule)+1)%values.length];update({...prefs,schedule:next})};
 const fileStep=(delta:number)=>{if(busy||done||!files.length)return;const index=files.findIndex(f=>f.name===file);setFile(files[Math.max(0,Math.min(files.length-1,index+delta))].name);setPreview(null)};
 const work=async(fn:()=>Promise<void>)=>{if(working.current||!account||done)return;working.current=true;setBusy(true);setStatus("Working… Large artwork libraries may take a little longer.");try{await fn()}catch(e){if(alive.current)setStatus(String(e))}finally{working.current=false;if(alive.current)setBusy(false)}};
 const doBackup=()=>void work(async()=>{if(!destination)throw Error("Connect the selected backup drive.");const result=await createBackup(account,prefs);if(!alive.current)return;setStatus("Backup verified · "+result.path);await refresh();if(alive.current)setFile(result.name)});
 const verify=()=>void work(async()=>{if(!file)throw Error("Select a backup first.");const result=await previewBackup(account,prefs.destination,file);if(alive.current){setPreview(result);setStatus("Archive verified. Review the categories before restoring.")}});
 const confirmRestore=()=>{
  if(working.current||done||!preview||!file)return;
  const chosen=ALL_BACKUP_CATEGORIES.filter(k=>prefs.categories.includes(k)&&preview.manifest.categories.includes(k));
  if(!chosen.length){setStatus("Select at least one category contained in this backup.");return}
  const reviewed=preview,archive=file,dest=prefs.destination;
  const modal=showModal(<ConfirmModal strTitle="Restore MorphUI backup?" strOKButtonText="Back up current data & restore" strCancelButtonText="Cancel" onOK={()=>{modal.Close();void work(async()=>{
    const result=await restoreBackup(account,dest,archive,reviewed,chosen);
    if(alive.current){setDone(true);setStatus("Restored. Restart Steam to load settings. Safety copy: "+result.safety+(result.recognized||result.skipped?" · "+result.recognized+" existing installs recognized; "+result.skipped+" setup entries need review.":""))}
  })}} onCancel={()=>modal.Close()}>
   <p>{new Date(reviewed.manifest.created).toLocaleString()} · MorphUI {reviewed.manifest.version}</p>
   <p>Restore: {chosen.map(c=>BACKUP_CATEGORIES.find(x=>x[0]===c)?.[1]).join(", ")}.</p>
   <p>Current selected settings will be backed up first and replaced where present. Activity and playtime are merged. Existing game files and accounts are not deleted.</p>
   <p>Reconnect GOG/Epic if needed. Missing Steam shortcuts require Set up Play. Restart Steam after restoring.</p>
  </ConfirmModal>);
 };
 const button=(i:number,child:React.ReactNode,fn:()=>void,label:string,extra="")=>control({zone:"integration",index:i},child,fn,label,"morph-backup-control "+extra);
 return <section className="morph-integration-page morph-backup-page" aria-label="Backup and restore">
  <header className="morph-backup-header"><h1><FiArchive/> Backup &amp; Restore</h1><span>{done?"Restart required":busy?"Working…":selectedCount+" / 8 categories"}</span></header>
  <div className="morph-backup-intro">Portable MorphUI settings and history. No login tokens, game files, saves or Proton prefixes.</div>
  <div className="morph-backup-label">Select categories <small>Full or selective backup and restore</small></div>
  <div className="morph-backup-grid">{BACKUP_CATEGORIES.map(([id,label,desc],i)=>button(i,<><span className={"morph-backup-check"+(prefs.categories.includes(id)?" checked":"")}>{prefs.categories.includes(id)&&<FiCheck/>}</span><span className="morph-backup-text"><strong>{label}</strong><small>{desc}</small></span></>,()=>category(id),label+(prefs.categories.includes(id)?" selected":" not selected"),"morph-backup-category"))}</div>
  <div className="morph-backup-grid">
   {button(8,<><FiFolder/><span className="morph-backup-text"><strong>{destination?.label??"Drive unavailable"}</strong><small>{destination?.path??"Reconnect drive or select another"}</small></span><FiChevronRight/></>,cycleDestination,"Change backup destination","morph-backup-destination")}
   {button(9,<><FiClock/><span className="morph-backup-text"><strong>Automatic · {prefs.schedule==="off"?"Off":prefs.schedule==="daily"?"Daily":"Weekly"}</strong><small>When Steam / Decky is running and not gaming</small></span><FiChevronRight/></>,cycleSchedule,"Change automatic backup schedule","morph-backup-destination")}
  </div>
  {button(10,<><FiDownload/> Create backup <small>{selectedCount===8?"Full archive":selectedCount+" categories"}</small></>,doBackup,"Create backup","morph-backup-primary"+(busy||done||!destination?" unavailable":""))}
  <div className="morph-backup-label">Restore from backup <small>Copy an original MorphUI ZIP into the selected folder</small></div>
  <div className="morph-backup-file">
   {button(11,<FiChevronLeft/>,()=>fileStep(-1),"Previous backup")}
   <div className="morph-backup-text"><strong>{selected?date(selected.modified):"No backups found"}</strong><small>{selected?selected.name+" · "+size(selected.size):"Create a backup or copy a ZIP to the chosen folder."}</small></div>
   {button(12,<FiChevronRight/>,()=>fileStep(1),"Next backup")}
  </div>
  <div className="morph-backup-grid">
   {button(13,<><FiShield/> {preview?"Verified · "+preview.manifest.categories.length+" categories":"Preview & verify"}</>,verify,"Verify backup",!file||busy||done?"unavailable":"")}
   {button(14,<><FiUpload/> Restore selected</>,confirmRestore,"Restore selected categories",!preview||busy||done?"unavailable":"")}
  </div>
  {preview&&<p className="morph-backup-details">v{preview.manifest.version} · {preview.sessions} sessions · {preview.files} data files · {preview.games} game setup records{typeof preview.artwork==="number"&&<> · {preview.artwork} artwork files ({size(preview.artworkBytes||0)})</>}<br/>{preview.manifest.categories.map(c=>BACKUP_CATEGORIES.find(x=>x[0]===c)?.[1]).join(" · ")}</p>}
  {prefs.destination==="internal"&&<p className="morph-backup-details">Internal backups may be lost during an OS reinstall. Choose removable storage or copy the ZIP elsewhere.</p>}
  <p className="morph-backup-details" role="status">{status||prefs.error|| (prefs.last?"Last verified backup: "+new Date(prefs.last).toLocaleString():"No backup created yet.")}</p>
  {button(15,<><FiRefreshCw/> Refresh drives &amp; archives <small>Back: B</small></>,()=>{if(!busy&&!done)void refresh()},"Refresh drives and archives","morph-backup-refresh")}
 </section>;
}
