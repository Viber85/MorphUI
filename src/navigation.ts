export type Direction="left"|"right"|"up"|"down";
export type Zone="rail"|"filter"|"status"|"cover"|"action"|"timing"|"media"|"transfer"|"tools"|"letter"|"sort"|"integration"|"completedTools"|"completedCard"|"activityPeriod"|"activityTools"|"activityBar"|"activityTop"|"activitySession"|"appearance"|"recommendation";
export type Point={zone:Zone,index:number};
export type Counts=Record<Exclude<Zone,"integration"|"completedTools"|"completedCard"|"activityPeriod"|"activityTools"|"activityBar"|"activityTop"|"activitySession"|"appearance"|"recommendation">,number>&{integration?:number;completedTools?:number;completedCard?:number;activityPeriod?:number;activityTools?:number;activityBar?:number;activityTop?:number;activitySession?:number;appearance?:number;recommendation?:number};
// Retain the original route IDs while the compass is visually after Library.
export const RAIL_ORDER=[0,1,8,2,3,4,5,6,7] as const;
export function railStep(index:number,d:Direction,count=9):Point|null{
 if(d!=="up"&&d!=="down")return null;
 const order=count>=9?RAIL_ORDER:RAIL_ORDER.filter(i=>i<8);
 const at=order.indexOf(index as typeof RAIL_ORDER[number]);const next=at<0?undefined:order[at+(d==="up"?-1:1)];
 return next===undefined?null:{zone:"rail",index:next};
}
export function integrationMove(p:Point,d:Direction):Point|null{
 if(p.zone==="rail")return d==="right"?{zone:"integration",index:0}:railStep(p.index,d);
 if(p.zone==="integration"){if(d==="left")return {zone:"rail",index:5};if(d==="up"||d==="down")return {zone:"integration",index:Math.max(0,Math.min(2,p.index+(d==="up"?-1:1)))};}
 return null;
}
export function nextPoint(p:Point,d:Direction,c:Counts,selected:number,filter:number,above?:number):Point|null{
 const v=(zone:Zone,index:number):Point|null=>(c[zone]??0)>0?{zone,index:Math.max(0,Math.min((c[zone]??0)-1,index))}:null;
 const h=d==="left"||d==="right",delta=d==="left"||d==="up"?-1:1;
 const step=()=>p.index+delta>=0&&p.index+delta<(c[p.zone]??0)?v(p.zone,p.index+delta):null;
 if(p.zone==="rail")return d==="right"?v("cover",selected)??v("filter",filter):railStep(p.index,d,c.rail);
 if(p.zone==="filter")return d==="down"?v("cover",selected)??v("action",0):d==="right"&&p.index===c.filter-1?v("status",0):d==="left"&&p.index===0?v("rail",0):h?step():null;
 if(p.zone==="status")return d==="down"?v("cover",selected):d==="left"&&p.index===0?v("filter",c.filter-1):h?step():null;
 if(p.zone==="transfer"){
  if(d==="up")return v("cover",selected);
  if(d==="down")return v("action",0);
  return step();
 }
 if(c.transfer&&p.zone==="cover"&&p.index===selected&&d==="down")return v("transfer",0);
 if(c.transfer&&p.zone==="action"&&p.index===0&&d==="up")return v("transfer",0);
 if(p.zone==="cover"&&d==="up"){
   const icon=above??(p.index===c.cover-1?c.status-1:undefined);
   return icon===undefined?v("filter",filter):v("status",icon)??v("filter",filter);
 }
 if(p.zone==="cover")return d==="down"?v(selected<2?"action":selected<4?"timing":"media",0)??v("action",0):d==="left"&&p.index===0?v("rail",0):step();
 if(p.zone==="action"){
   if(d==="up")return p.index===c.action-1?v("action",0):v("cover",selected);
   if(d==="down")return p.index===c.action-1?null:v("action",c.action-1);
   if(d==="left"&&p.index===0)return v("rail",0);
   if(d==="right"&&p.index>=c.action-2)return v("timing",0)??v("media",0);
   return step();
 }
 if(p.zone==="timing")return d==="left"?v("action",2):d==="right"?v("media",0):d==="up"?v("cover",selected):step();
 if(d==="up")return p.index===2?v("media",0):v("cover",selected);
 if(d==="down")return p.index===2?null:v("media",2);
 return d==="left"&&p.index===0?v("timing",0)??v("action",0):step();
}

// Use actual positions because the last visible cover changes as the row scrolls.
export function statusAbove(x:number, rightmost:boolean, centers:number[]):number|undefined {
 if(!centers.length||!Number.isFinite(x))return;
 if(!rightmost&&x<centers[0])return;
 return centers.reduce((best,c,i)=>Math.abs(c-x)<Math.abs(centers[best]-x)?i:best,0);
}
