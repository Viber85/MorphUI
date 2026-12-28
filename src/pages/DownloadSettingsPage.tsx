import type {ReactNode} from "react";
import {Navigation} from "@decky/ui";
import {FiCheck,FiChevronLeft,FiExternalLink} from "react-icons/fi";
import {customLimit} from "../DownloadOptions";
import {presets,normalizePrefs,type Prefs} from "../downloadManagerCore";
import type {LayoutControl} from "../layouts/homeLayoutTypes";

type Props={draft:Prefs;speed:(change:Partial<Pick<Prefs,"limit"|"pause"|"background"|"gamingLimit">>)=>void;set:(v:Prefs)=>void;close:()=>void;apply:()=>void;control:LayoutControl};
export function DownloadSettingsPage({draft:v,set,speed,close,apply,control}:Props){
 const button=(index:number,body:ReactNode,run:()=>void,label:string,style="")=>
  control({zone:"integration",index},body,run,label,"ds-control "+style);
 const patch=(change:Partial<Prefs>)=>set({...v,...change});
 const changeSpeed=(gaming=false)=>customLimit(gaming?v.gamingLimit:v.limit,
  n=>speed(gaming?{gamingLimit:n}:{limit:n}));
 const toggle=(id:number,key:"prevent"|"sleep"|"autoProton"|"autoComponents"|"notify",name:string,help:string)=>
  button(id,<><div><strong>{name}</strong><small>{help}</small></div><i className={v[key]?"ds-on":""}/></>,
   ()=>patch({[key]:!v[key]}),name+(v[key]?" · On":" · Off"),"ds-row");
 const mode=v.pause?0:v.background?1:2;
 return <>
  <section className="morph-integration-page morph-download-page ds-page" aria-label="Download settings">
   <header>{button(0,<FiChevronLeft/>,close,"Back","ds-back")}<h1>Download settings</h1>
    {button(1,"Reset",()=>set(normalizePrefs(null)),"Reset to defaults")}
    {button(2,<><FiCheck/>Apply changes</>,apply,"Apply changes","ds-selected ds-apply")}
   </header>
   <div className="ds-sub"><strong>General</strong>Shared settings for GOG and Epic Games
    {button(3,<>Steam download settings <FiExternalLink/></>,()=>Navigation.Navigate("/settings/downloads"),"Steam download settings","ds-link")}
   </div>
   <div className="ds-grid">
    <article><h2>Download speed</h2><p>Per download · Speed changes save instantly</p>
     {[presets.slice(0,4),presets.slice(4)].map((values,row)=><div className="ds-group" key={row}>
      {values.map((n,k)=>button(10+4*row+k,n?n+" MiB/s":"Unlimited",()=>speed({limit:n}),n?n+" MiB/s":"Unlimited",v.limit===n?"ds-selected":""))}
      {row===1&&button(18,"Custom",()=>changeSpeed(),"Custom speed",!presets.includes(v.limit)?"ds-selected":"")}
     </div>)}
     <small>Current limit · {v.limit?v.limit+" MiB/s":"Unlimited"}</small>
    </article>
    <article><h2>Power &amp; sleep</h2>
     {toggle(30,"prevent","Prevent sleep during downloads","Keep the device awake during active transfers.")}
     {toggle(31,"sleep","Sleep when finished","All stores · 30-second warning. No game running.")}
    </article>
    <article><h2>While gaming</h2><div className="ds-group">
     {["Pause downloads","Low impact","Normal speed"].map((name,k)=>button(20+k,name,()=>speed({pause:k===0,background:k===1}),name,k===mode?"ds-selected":""))}
    </div>
    <p className="ds-explain">{["Pause while a game runs. Resume automatically when it closes.","Use the lower speed limit during play. CPU priority stays reduced until the download ends.","Keep the regular download speed limit while playing."][mode]}</p>
    {button(23,<><div><strong>Gaming speed ceiling</strong><small>Only while playing in Low impact mode</small></div><b>{v.gamingLimit} MiB/s</b></>,()=>changeSpeed(true),"Gaming speed ceiling","ds-row")}
    </article>
    <article><h2>After installation · GOG &amp; Epic</h2>
     {toggle(40,"autoProton","Set up Proton automatically","Ask if the game executable is unclear.")}
     {toggle(41,"autoComponents","Install bundled components","Check supported installers on first launch.")}
     {toggle(42,"notify","Notify when complete","Show a notification after installation.")}
    </article>
   </div>
  </section>
  <div className="dm-footer"><span data-enabled>Speed and gaming save instantly · Apply other changes</span></div>
 </>;
}
