export type Direction="left"|"right"|"up"|"down";
export type Zone="rail"|"filter"|"status"|"cover"|"action"|"timing"|"media";
export type Point={zone:Zone,index:number};
export type Counts=Record<Zone,number>;
export function nextPoint(p:Point,d:Direction,c:Counts,selected:number,filter:number):Point|null{
 const v=(zone:Zone,index:number):Point|null=>c[zone]>0?{zone,index:Math.max(0,Math.min(c[zone]-1,index))}:null;
 const h=d==="left"||d==="right",delta=d==="left"||d==="up"?-1:1;
 const step=()=>p.index+delta>=0&&p.index+delta<c[p.zone]?v(p.zone,p.index+delta):null;
 if(p.zone==="rail")return d==="right"?v("cover",selected)??v("filter",filter):!h?step():null;
 if(p.zone==="filter")return d==="down"?v("cover",selected)??v("action",0):d==="right"&&p.index===c.filter-1?v("status",0):d==="left"&&p.index===0?v("rail",0):h?step():null;
 if(p.zone==="status")return d==="down"?v("cover",selected):d==="left"&&p.index===0?v("filter",c.filter-1):h?step():null;
 if(p.zone==="cover")return d==="up"?v("filter",filter):d==="down"?v(selected<2?"action":selected<4?"timing":"media",0)??v("action",0):d==="left"&&p.index===0?v("rail",0):step();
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
