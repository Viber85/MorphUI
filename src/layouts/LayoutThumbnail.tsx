import {useEffect,useRef,useState,type ComponentType} from "react";
import type {AppearancePreviewProps} from "./appearancePreviewTypes";
const passiveButton:AppearancePreviewProps["button"]=(index,children,_action,_label,extra="")=><span key={index} className={"morph-control "+extra}>{children}</span>;
export function LayoutThumbnail({Preview,props}:{Preview:ComponentType<AppearancePreviewProps>;props:Omit<AppearancePreviewProps,"view"|"setView"|"button">}){
 const frame=useRef<HTMLDivElement>(null),[scale,setScale]=useState(.27);
 useEffect(()=>{
  const el=frame.current;if(!el)return;
  const measure=()=>{if(el.clientWidth>0)setScale(el.clientWidth/560);};
  measure();const ro=new ResizeObserver(measure);ro.observe(el);return()=>ro.disconnect();
 },[]);
 return <div ref={frame} className="morph-layout-real-thumbnail" aria-hidden="true"><div className="morph-layout-thumbnail-render" style={{transform:"scale("+scale+")"}}><Preview {...props} view="home" setView={()=>{}} button={passiveButton}/></div></div>;
}
