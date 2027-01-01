export type Surface="home"|"library";
export const modes=["Smooth","Spring","Coverflow","Wave","Parallax","Deck","Zoom","Cinematic"];
export const screens=["Fade","Slide","Depth","Blur","Reveal","Fade + Depth"];
export const curves=["Ease out","Linear","Ease in / out","Snappy","Elastic"];
export const initial={
 enabled:false,mode:0,duration:350,intensity:65,scale:108,ease:0,
 edge:true,focus:true,fadeIn:true,fadeOut:true,stagger:true,cross:false,bgFade:true,textFade:true,
 edgeWidth:16,opacity:65,fadeDuration:400,staggerDelay:55,bgDuration:650,textDuration:230,
 edgeDirection:0,screen:5,screenDuration:350,screenIntensity:65
};
export type Motion=typeof initial;
export type Profiles=Record<Surface,Motion>;
export const presets:Record<string,Partial<Motion>>={
 Minimal:{duration:230,edgeWidth:10,opacity:85,scale:104,stagger:false,fadeDuration:210,bgDuration:350},
 Cinematic:{mode:7,duration:550,edgeWidth:28,opacity:55,scale:111,bgDuration:950,textDuration:420,fadeDuration:520},
 Playful:{mode:1,duration:450,intensity:80,scale:110,staggerDelay:80,screen:1},
 Immersive:{mode:4,duration:450,intensity:95,edgeWidth:33,opacity:52,scale:110,cross:true,bgDuration:850,screen:3},
 Coverflow:{mode:2,duration:420,intensity:75,edgeWidth:18,opacity:72,scale:110},
 Morph:{},Clean:{edge:false,focus:false,fadeIn:false,fadeOut:false,stagger:false,bgFade:false,textFade:false,duration:200,scale:103},
 "Slow Motion":{duration:950,fadeDuration:1050,bgDuration:1500,textDuration:900,staggerDelay:110,cross:true,screenDuration:1000}
};
export type Field=[keyof Motion,string,number?,number?,number?,string?];
export const fields:Field[]=[
 ["enabled","Custom animations"],["mode","Scroll style"],["duration","Duration",80,1000,10,"ms"],["intensity","Intensity",0,100,5,"%"],["scale","Focus scale",100,125,1,"%"],["ease","Easing"],
 ["edge","Edge fade"],["edgeWidth","Edge width",0,45,1,"%"],["edgeDirection","Fade direction"],["focus","Focus fade"],["opacity","Inactive opacity",0,100,5,"%"],
 ["fadeIn","Fade in"],["fadeOut","Fade out"],["stagger","Staggered fade"],["staggerDelay","Stagger delay",0,200,5,"ms"],["cross","Focus crossfade"],["fadeDuration","Fade duration",50,1200,10,"ms"],
 ["bgFade","Background crossfade"],["bgDuration","Background fade",0,1600,25,"ms"],["textFade","Text fade"],["textDuration","Text duration",0,1000,10,"ms"],
 ["screen","Transition"],["screenDuration","Screen duration",50,1200,10,"ms"],["screenIntensity","Screen intensity",0,100,5,"%"]
];
export function choices(k:keyof Motion,side:Surface){
 return k==="mode"?modes:k==="screen"?screens:k==="ease"?curves:k==="edgeDirection"?(side==="home"?["Both","Left","Right"]:["Both","Top","Bottom"]):undefined;
}
export function normalizeMotion(raw:unknown):Motion{
 const m={...initial};
 if(!raw||typeof raw!=="object")return m;
 for(const [k,,lo,hi] of fields){
  const v=(raw as Record<string,unknown>)[k];
  if(typeof initial[k]==="boolean"?typeof v==="boolean":
   typeof v==="number"&&Number.isInteger(v)&&v>=(lo??0)&&v<=(hi??(choices(k,"home")?.length??0)-1))Object.assign(m,{[k]:v});
 }
 return m;
}
export function profiles(raw?:Partial<Profiles>):Profiles{
 return {home:normalizeMotion(raw?.home),library:normalizeMotion(raw?.library)};
}
export const start=3100;
export const motionRows=[[3090,3091],[3092,3093],[3094,3095],[3096,3097],...fields.map((_,i)=>[start+i])];
export function easing(m:Motion){
 return m.mode===1?'cubic-bezier(.22,'+(1.15+m.intensity*.0095)+',.48,1)':
 ["cubic-bezier(.22,.75,.22,1)","linear","ease-in-out","cubic-bezier(.15,.9,.18,1)","cubic-bezier(.24,1.55,.45,1)"][m.ease];
}
export function mask(m:Motion,vertical:boolean){
 const a=m.edgeDirection===2?0:m.edgeWidth,b=m.edgeDirection===1?0:m.edgeWidth;
 return !m.edge?"none":'linear-gradient(to '+(vertical?'bottom':'right')+','+(a?'transparent':'black')+',black '+a+'%,black '+(100-b)+'%,'+(b?'transparent':'black')+')';
}
