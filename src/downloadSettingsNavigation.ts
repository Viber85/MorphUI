import type {Point,Direction} from "./navigation";
const header=[[0,1,2],[3]];
const left=[[10,11,12,13],[14,15,16,17,18],[20,21,22],[23]];
const right=[[30],[31],[40],[41],[42]];
export function settingsMove(p:Point,d:Direction):Point{
 const at=(index:number):Point=>({zone:"integration",index});
 if(p.zone==="rail")return d==="right"?at(0):p;
 const i=p.index;
 const panel=[header,left,right].find(rows=>rows.some(row=>row.includes(i)));
 if(!panel)return at(0);
 const y=panel.findIndex(row=>row.includes(i)),x=panel[y].indexOf(i);
 const across=d==="left"||d==="right";
 if(across){
  const next=panel[y][x+(d==="left"?-1:1)];
  if(next!==undefined)return at(next);
  if(d==="left")return panel===right?at([13,18,22,22,23][y]):panel===header&&i===3?at(0):{zone:"rail",index:4};
  return panel===left?at([30,31,40,42][y]):p;
 }
 if(panel===header){
  if(d==="up")return i===3?at(2):p;
  return at(i===0?10:i===3?30:3);
 }
 const row=panel[y+(d==="up"?-1:1)];
 if(!row)return d==="up"?at(panel===left?0:3):p;
 return at(row[Math.min(x,row.length-1)]);
}
