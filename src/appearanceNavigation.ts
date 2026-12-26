import type {Point,Direction} from "./navigation";
export const colorRows=[[0,1,2,3,4,5,6,7],[8,9,10,11,12,13,14],[16,17,18,19,20,21,22],[24,25,26,27,28,29,30],[32,33,34,35,36,37,38],[64,65,66,67,68,69,70],[72,73,74,75,76,77,78],[110,111,112,113,114,115,116],[120,121,122,123,124,125,126]];
const leftRows=[...colorRows,[40,41,42,43],[44],[46],[45],[47],[48],[57],[130],[131]];
const rightRows=[[50,51],[52,53]];
const footer=[54,55,56];
export function appearanceMove(p:Point,d:Direction,layoutCount:number|boolean=0):Point|null{
 const choices=typeof layoutCount==="number"?Math.max(0,layoutCount):layoutCount?2:0;
 const hasLayoutChoice=choices>1;
 const lastChoice=58+choices-1;
 const at=(index:number):Point=>({zone:"appearance",index});
 const rail=(index:number):Point=>({zone:"rail",index});
 if(p.zone==="rail")return d==="right"?at(hasLayoutChoice?58:0):d==="up"&&p.index>0?rail(p.index-1):d==="down"&&p.index<7?rail(p.index+1):null;
 if(p.zone!=="appearance")return at(0);
 if(hasLayoutChoice){
  if(p.index>=58&&p.index<=lastChoice){
   if(d==="right")return p.index===lastChoice?at(50):at(p.index+1);
   if(d==="left")return p.index===58?rail(5):at(p.index-1);
   if(d==="down")return at(colorRows[0][Math.round((p.index-58)/(choices-1)*(colorRows[0].length-1))]);
   return null;
  }
  if(colorRows[0].includes(p.index)&&d==="up")return at(58+Math.round(p.index/(colorRows[0].length-1)*(choices-1)));
  if(p.index===50&&d==="left")return at(lastChoice);
 }
 const i=p.index,l=leftRows.findIndex(r=>r.includes(i)),r=rightRows.findIndex(row=>row.includes(i)),f=footer.indexOf(i);
 const align=(row:number[],from:number[],index:number)=>at(row[Math.round(from.indexOf(index)/Math.max(1,from.length-1)*(row.length-1))]);
 if(l>=0){
  const row=leftRows[l],x=row.indexOf(i);
  if(row.length===1&&(d==="left"||d==="right"))return null;
  if(d==="left")return x>0?at(row[x-1]):rail(5);
  if(d==="right")return x<row.length-1?at(row[x+1]):at(l<colorRows.length?50:52);
  if(d==="up")return l?align(leftRows[l-1],row,i):null;
  if(d==="down")return l+1<leftRows.length?align(leftRows[l+1],row,i):at(54);
 }
 if(r>=0){
  const row=rightRows[r],x=row.indexOf(i);
  if(d==="left")return x?at(row[x-1]):at(r===0?7:43);
  if(d==="right")return x+1<row.length?at(row[x+1]):null;
  if(d==="up")return r?at(rightRows[r-1][x]):null;
  if(d==="down")return r+1<rightRows.length?at(rightRows[r+1][x]):at(x?56:55);
 }
 if(f>=0){
  if(d==="left")return f?at(footer[f-1]):rail(5);
  if(d==="right")return f+1<footer.length?at(footer[f+1]):null;
  if(d==="up")return at(f===0?131:f===1?52:53);
 }
 return null;
}

export const geometrySliders=[
 ["cardSize","Card size",80,120,5,44],["cardRadius","Corner radius",-1,20,1,46],
 ["cardOutlineWidth","Card outline width",0,6,1,45],["playOutlineWidth","Play outline width",0,6,1,47],
 ["cardGapX","Horizontal spacing",0,150,5,48],["cardGapY","Vertical spacing",0,150,5,57],
 ["statsOpacity","HLTB panel opacity",-1,100,1,130],["screenshotOutlineWidth","Screenshot outline width",0,6,1,131]
] as const;
export function sliderStep(value:number,min:number,max:number,step:number,d:Direction){
 return Math.max(min,Math.min(max,value+(d==="right"?step:d==="left"?-step:0)));
}
export function sliderAt(x:number,min:number,max:number,step:number){
 return Math.min(max,Math.max(min,min+Math.round(Math.max(0,Math.min(1,x))*(max-min)/step)*step));
}
