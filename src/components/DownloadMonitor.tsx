import {useEffect,useRef,useState} from "react";
import {callable} from "@decky/api";
import {FiHardDrive} from "react-icons/fi";
import {MdSdStorage} from "react-icons/md";
import {steamStatus,readJobs} from "../DownloadOptions";
import {chartCeiling,jobId,rates,type Sample} from "../downloadManagerCore";
import type {DownloadsPageModel} from "../pages/useDownloadsPage";

type Disk={label:string;total:number;free:number;used:number};
const storage=callable<[],Disk[]>("download_storage");
const size=(n:number)=>n>=1e12?(n/1e12).toFixed(1)+" TB":(n/1e9).toFixed(n<1e10?1:0)+" GB";
export function DownloadMonitor({model}:{model:DownloadsPageModel}){
 const [disks,setDisks]=useState<Disk[]|null>(null);
 const [series,setSeries]=useState<Sample[]>([]);
 const live=useRef(model);live.current=model;
 const account=model.account;
 useEffect(()=>{
  let alive=true,busy=false;
  const previous=new Map<string,{bytes:number;at:number}>();
  const sample=async()=>{
   if(busy)return;
   busy=true;
   try{
    const external=live.current.active.some(r=>r.game.provider);
    const jobs=external?await readJobs(account,true).catch(()=>[]):[];
    if(!alive)return;
    const at=performance.now(),{overview:o}=steamStatus();
    const steam=o?.update_appid>0&&o.update_state!=="None"&&!o.paused;
    const network=rates([steam?o.update_network_bytes_per_second:undefined,...live.current.active.filter(r=>r.game.provider||!steam).map(r=>r.snapshot.metrics.networkBytesPerSecond)]);
    const disk=rates([steam?o.update_disc_bytes_per_second:undefined,...jobs.map(j=>{
     if(j.status!=="downloading"||j.written==null)return null;
     const key=jobId(j),prev=previous.get(key);
     previous.set(key,{bytes:j.written,at});
     return prev&&at>prev.at&&at-prev.at<2500?(j.written-prev.bytes)*1000/(at-prev.at):null;
    })]);
    setSeries(old=>[...old.slice(-59),{network,disk}]);
   }finally{busy=false}
  };
  const volumes=()=>void storage().then(data=>{if(alive)setDisks(data)}).catch(()=>{if(alive)setDisks([])});
  volumes();void sample();
  const slow=setInterval(volumes,15000),fast=setInterval(sample,1000);
  return ()=>{alive=false;clearInterval(fast);clearInterval(slow)};
 },[account]);
 const last=series[series.length-1],max=chartCeiling(series);
 const peak=series.reduce<number|null>((n,v)=>v.network===null?n:Math.max(n??0,v.network),null);
 const metric=(name:string,value?:number|null)=><div><span>{name}</span><b>{value==null?"—":value.toFixed(1)} <small>MiB/s</small></b></div>;
 const x=(i:number)=>(60-series.length+i)*10+5;
 const path=series.map((v,i)=>v.disk===null?"":(series[i-1]?.disk==null?"M":"L")+x(i)+" "+(100-100*v.disk/max)).join(" ");
 return <div className="dm-overview">
  <div>
   <div className="dm-metrics">{metric(model.active.some(r=>r.snapshot.limitMiB)?"Network · avg":"Network",last?.network)}{metric("Disk write",last?.disk)}{metric("Peak network",peak)}</div>
   <div className="dm-plot">
    <svg viewBox="0 0 600 100" preserveAspectRatio="none" role="img" aria-label="Network and disk write over the last minute">
     {[0,25,50,75,100].map(y=><path key={y} d={"M0 "+y+" h600"} stroke="currentColor" opacity=".18" vectorEffect="non-scaling-stroke"/>)}
     {series.map((s,i)=>s.network===null?null:<rect key={i} x={x(i)-4} width="8" y={100-100*s.network/max} height={100*s.network/max} fill="var(--morph-accent)" opacity=".8"/>)}
     <path d={path} fill="none" stroke="var(--dm-disk)" strokeWidth="2" vectorEffect="non-scaling-stroke"/>
    </svg>
    <div>{[4,3,2,1,0].map(n=><span key={n}>{n*max/4}</span>)}</div>
   </div>
   <div className="dm-line"><span>60s ago</span><span>Now</span></div>
  </div>
  <div className="dm-storage">
   <strong>Storage overview</strong>
   {!disks?.length&&<p>{disks?"Storage unavailable":"Reading storage…"}</p>}
   {disks?.map((d,i)=><div key={i}>
    <div className="dm-line"><strong>{i?<MdSdStorage/>:<FiHardDrive/>}{d.label}</strong>{size(d.free)} free</div>
    <div className="dm-track"><div style={{width:100*d.used/d.total+"%"}}/></div>
    {size(d.used)} used of {size(d.total)}
   </div>)}
  </div>
 </div>;
}
