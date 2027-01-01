import {motionRows} from "./motionCore.ts";
import {railStep,type Point,type Direction} from "./navigation.ts";
import {colorRows} from "./appearanceNavigation.ts";
export const editorSections=["layout","colors","cards","panels","menus","motion"] as const;
export type EditorSection=typeof editorSections[number];
export const sectionIndex=(section:EditorSection)=>140+editorSections.indexOf(section);
export const layoutIndex=(index:number)=>150+index;
export const expandPreviewIndex=132;
export function editorRows(section:EditorSection|null,count:number,playOnly=false,ribbon=false):number[][]{
 return editorSections.flatMap(s=>{
  if(s==="layout"&&count<2)return [];
  const header=[[sectionIndex(s)]];
  if(s!==section)return header;
  const rows=s==="motion"?motionRows:s==="layout"?Array.from({length:count},(_,i)=>[layoutIndex(i)]):
   s==="colors"?colorRows.slice(0,7):
   s==="cards"&&ribbon?[[46],[45],[47],[48],[2030],[2031]]:s==="cards"&&playOnly?[[47]]:s==="cards"?[[40,41,42,43],[44],[46],[45],[47],[48],[57],[2030],[2031]]:
   s==="panels"?[colorRows[7],[130],colorRows[9],[2020],colorRows[8],[131]]:[[52,53],colorRows[10],[2021]];
  return [...header,...rows];
 });
}
export function appearanceEditorMove(p:Point,d:Direction,section:EditorSection|null,count:number,expanded=false,playOnly=false,ribbon=false):Point|null{
 const at=(index:number):Point=>({zone:"appearance",index});
 const rail=(index:number):Point=>({zone:"rail",index});
 const left=expanded?[]:editorRows(section,count,playOnly,ribbon),right=[[50,51],[expandPreviewIndex]],footer=expanded?[]:[54,55,56];
 if(p.zone==="rail")return expanded?at(50):d==="right"?at(left[0][0]):railStep(p.index,d);
 if(p.zone!=="appearance")return at(expanded?50:left[0][0]);
 const i=p.index,l=left.findIndex(r=>r.includes(i)),r=right.findIndex(row=>row.includes(i)),f=footer.indexOf(i);
 const align=(row:number[],from:number[])=>at(row[Math.round(from.indexOf(i)/Math.max(1,from.length-1)*(row.length-1))]);
 if(l>=0){
  const row=left[l],x=row.indexOf(i);
  if(d==="left")return x?at(row[x-1]):rail(5);
  if(d==="right")return x<row.length-1?at(row[x+1]):at(50);
  if(d==="up")return l?align(left[l-1],row):null;
  return l+1<left.length?align(left[l+1],row):at(54);
 }
 if(r>=0){
  const row=right[r],x=row.indexOf(i);
  if(d==="left")return x?at(row[x-1]):expanded?null:at(section?sectionIndex(section):left[0][0]);
  if(d==="right")return x+1<row.length?at(row[x+1]):null;
  if(d==="up")return r?at(50):null;
  return r+1<right.length?at(right[r+1][0]):expanded?null:at(56);
 }
 if(f>=0){
  if(d==="left")return f?at(footer[f-1]):rail(5);
  if(d==="right")return f+1<footer.length?at(footer[f+1]):null;
  if(d==="up")return f===0?at(left[left.length-1][0]):at(expandPreviewIndex);
 }
 return null;
}
