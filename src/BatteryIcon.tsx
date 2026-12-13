import {useId} from "react";
import {MdBatteryUnknown} from "react-icons/md";
import {batteryColor,batteryLevel} from "./batteryCore";
export function BatteryIcon({battery}:{battery?:{percent:number;charging:boolean|null;plugged?:boolean|null}|null}){
 const clip=useId();
 if(!battery||!Number.isFinite(battery.percent))return <MdBatteryUnknown className="morph-battery-unknown"/>;
 const level=batteryLevel(battery.percent);
 const powered=battery.plugged===true||battery.charging===true;
 const animated=powered&&level<100;
 return <svg className="morph-battery-icon" viewBox="0 0 24 24" width="1em" height="1em" role="img" aria-label={level+"% battery"+(powered?", plugged in":"")}>
  <defs><clipPath id={clip}><rect x="7" y="6" width="10" height="15" rx=".7"/></clipPath></defs>
  <path d="M10 2h4v2h3a2 2 0 0 1 2 2v15a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6a2 2 0 0 1 2-2h3z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
  <g clipPath={"url(#"+clip+")"}>
   <rect x="7" y="6" width="10" height="15" fill="currentColor" opacity=".12"/>
   <rect x="7" y={21-15*level/100} width="10" height={15*level/100} fill={powered?"#42c76a":batteryColor(level)}/>
   {animated&&<rect className="morph-battery-rise" x="7" y="6" width="10" height="15" fill="#42c76a"/>}
  </g>
 </svg>;
}
