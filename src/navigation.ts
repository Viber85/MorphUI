export type Direction = "left"|"right"|"up"|"down";
export type Zone = "rail"|"filter"|"cover"|"action";
export type Point = {zone:Zone,index:number};
export type Counts = Record<Zone,number>;
export function nextPoint(p:Point,d:Direction,counts:Counts,selected:number,filter:number):Point|null {
  const valid=(zone:Zone,index:number):Point|null=>counts[zone]>0?{zone,index:Math.max(0,Math.min(counts[zone]-1,index))}:null;
  const horizontal=d==="left"||d==="right";
  const delta=d==="left"||d==="up"?-1:1;
  if(p.zone==="rail"){
    if(d==="right")return valid("cover",selected)??valid("filter",filter);
    return !horizontal && p.index+delta>=0 && p.index+delta<counts.rail?valid("rail",p.index+delta):null;
  }
  if(p.zone==="filter"){
    if(d==="down")return valid("cover",selected)??valid("action",0);
    if(d==="left"&&p.index===0)return valid("rail",0);
    return horizontal&&p.index+delta>=0&&p.index+delta<counts.filter?valid("filter",p.index+delta):null;
  }
  if(p.zone==="cover"){
    if(d==="up")return valid("filter",filter);
    if(d==="down")return valid("action",0);
    if(d==="left"&&p.index===0)return valid("rail",0);
    return p.index+delta>=0&&p.index+delta<counts.cover?valid("cover",p.index+delta):null;
  }
  if(d==="up")return valid("cover",selected)??valid("filter",filter);
  if(d==="left"&&p.index===0)return valid("rail",0);
  return horizontal&&p.index+delta>=0&&p.index+delta<counts.action?valid("action",p.index+delta):null;
}
