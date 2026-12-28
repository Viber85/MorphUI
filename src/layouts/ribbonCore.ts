export type StripCrop={hero:boolean;x:number|null};
export function parseStripCrop(value:string|null):StripCrop{
 try{
  const c=value?JSON.parse(value):null;
  return {hero:c?.hero===true,x:typeof c?.x==="number"&&c.x>=0&&c.x<=100?Math.round(c.x):null};
 }catch{return {hero:false,x:null};}
}

// x is CSS object-position: 0 shows the leftmost possible crop, 100 the rightmost.
// Measure detail in the upper middle of the art. Discount borders, title areas
// and isolated highlights. No pixel data leaves the view.
export function stripPosition(pixels:Uint8ClampedArray,w:number,h:number,fraction:number){
 if(!Number.isFinite(fraction)||fraction>=1||fraction<=0||w<4||h<4)return 50;
 const width=Math.max(2,Math.round(w*fraction));
 if(width>=w)return 50;
 const energy=new Float64Array(w);
 const luma=(i:number)=>.3*pixels[i]+.59*pixels[i+1]+.11*pixels[i+2];
 for(let y=2;y<h-2;y++){
  const weight=Math.max(0,1-Math.abs(y/h-.37)/.35);
  for(let x=2;x<w-2;x++){
   const i=(y*w+x)*4;
   const edge=Math.abs(luma(i-4)-luma(i+4))+Math.abs(luma(i-w*4)-luma(i+w*4));
   energy[x]+=weight*Math.min(72,edge);
  }
 }
 let best=0,position=50;
 for(let left=0;left<=w-width;left++){
  const pct=100*left/(w-width);
  let score=0;
  for(let k=0;k<width;k++){
   const center=1-Math.abs(2*(k+.5)/width-1);
   score+=energy[left+k]*(.2+.8*center);
  }
  score*=1-.32*Math.abs(pct-50)/50;
  if(score>best){best=score;position=Math.round(pct);}
 }
 return best<width*h*.8?50:position;
}

export function ribbonSlots(index:number,count:number){
 // The terminal slot holds See all. Use the spare space at the end for the current capsule.
 return Math.max(0,Math.min(4,count-index));
}
