import type {Direction} from "./navigation";
export const colorRows=[[0,1,2,3,4,5,6,7],[8,9,10,11,12,13,14],[16,17,18,19,20,21,22],[24,25,26,27,28,29,30],[32,33,34,35,36,37,38],[64,65,66,67,68,69,70],[72,73,74,75,76,77,78],[110,111,112,113,114,115,116],[120,121,122,123,124,125,126],[2000,2001,2002,2003,2004,2005,2006],[2010,2011,2012,2013,2014,2015,2016]];
export const geometrySliders=[
 ["cardSize","Card size",80,120,5,44],["cardRadius","Corner radius",-1,20,1,46],
 ["cardOutlineWidth","Card outline width",0,6,1,45],["playOutlineWidth","Play outline width",0,6,1,47],
 ["cardGapX","Horizontal spacing",0,150,5,48],["cardGapY","Vertical spacing",0,150,5,57],
 ["statsOpacity","Details panel opacity",-1,100,1,130],["screenshotOutlineWidth","Screenshot outline width",0,6,1,131],
 ["detailOutlineWidth","Details outline width",0,6,1,2020],["buttonOutlineWidth","Button focus outline width",0,6,1,2021],
 ["cardSkew","Card skew",-15,15,1,2030]
] as const;
export function sliderStep(value:number,min:number,max:number,step:number,d:Direction){
 return Math.max(min,Math.min(max,value+(d==="right"?step:d==="left"?-step:0)));
}
export function sliderAt(x:number,min:number,max:number,step:number){
 return Math.min(max,Math.max(min,min+Math.round(Math.max(0,Math.min(1,x))*(max-min)/step)*step));
}
