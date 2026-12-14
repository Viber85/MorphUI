import {useId} from "react";
import {MdBatteryUnknown} from "react-icons/md";
import {batteryColor,batteryLevel} from "./batteryCore";
export function BatteryIcon({battery}:{battery?:{percent:number;charging:boolean|null;plugged?:boolean|null}|null}){
 const clip=useId();
 if(!battery||!Number.isFinite(battery.percent))return <MdBatteryUnknown className="morph-battery-unknown"/>;
 const level=batteryLevel(battery.percent);
 const powered=battery.plugged===true||battery.charging===true;
 const animated=powered&&level<100;
 return <svg className="morph-battery-icon" viewBox="0 0 36 20" width="1.8em" height="1em" role="img" aria-label={level+"% battery"+(powered?", plugged in":"")}>
  <defs><clipPath id={clip}><rect x="3.5" y="4.5" width="26" height="11" rx=".7"/></clipPath></defs>
  <path d="M2 2.5h29a1.5 1.5 0 0 1 1.5 1.5v3h2v6h-2v3a1.5 1.5 0 0 1-1.5 1.5H2A1.5 1.5 0 0 1 .5 16V4A1.5 1.5 0 0 1 2 2.5z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
  <g clipPath={"url(#"+clip+")"}>
   <rect x="3.5" y="4.5" width="26" height="11" fill="currentColor" opacity=".12"/>
   <rect x="3.5" y="4.5" width={level>0?Math.min(26,Math.max(3,26*level/100)+1.5):0} height="11" fill={powered?"#42c76a":level<=15?"#ef4444":batteryColor(level)}/>
   {animated&&<rect className="morph-battery-rise" x="3.5" y="4.5" width="26" height="11" fill="#42c76a"/>}
  </g>
 </svg>;
}
