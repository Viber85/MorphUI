import {useState,useEffect,useMemo,type CSSProperties} from "react";
import {Asset} from "../components/GameArtwork";
import {getActiveUserId,heroCandidates,heroFallbackCandidates,posterCandidates,wideCapsuleCandidates,type LibraryGame} from "../steam";
import {parseStripCrop,stripPosition,type StripCrop} from "./ribbonCore";

export function cropKey(g:LibraryGame){
 return ["morph.ribbon.crop",getActiveUserId()||"local",g.provider||"steam",g.providerId||g.id].join(".");
}
export function readCrop(key:string){
 try{return parseStripCrop(localStorage.getItem(key));}catch{return parseStripCrop(null);}
}
const listeners=new Set<()=>void>();
export function saveCrop(key:string,crop:StripCrop){
 try{
  if(!crop.hero&&crop.x===null)localStorage.removeItem(key);
  else localStorage.setItem(key,JSON.stringify(crop));
 }catch{return false;}
 for(const refresh of listeners)refresh();
 return true;
}

const positions=new Map<string,number>();
function autoPosition(img:HTMLImageElement){
 const fraction=.255*img.naturalHeight/img.naturalWidth;
 const src=img.currentSrc||img.src;
 if(positions.has(src))return positions.get(src)!;
 let result=50;
 try{
  const canvas=img.ownerDocument.createElement("canvas");
  canvas.width=64;canvas.height=64;
  const ctx=canvas.getContext("2d");
  if(ctx){
   ctx.drawImage(img,0,0,64,64);
   result=stripPosition(ctx.getImageData(0,0,64,64).data,64,64,fraction);
  }
 }catch{ /* Cross-origin images can display even when pixel sampling is blocked. */ }
 if(positions.size>=120)positions.delete(positions.keys().next().value!);
 if(src.length<2048)positions.set(src,result);
 return result;
}

export function StripArt({game,crop,onAuto}:{game:LibraryGame;crop:StripCrop;onAuto?:(x:number)=>void}){
 const [automatic,setAutomatic]=useState(50);
 const urls=useMemo(()=>crop.hero?heroCandidates(game):posterCandidates(game),[game,crop.hero]);
 const backup=useMemo(()=>crop.hero?posterCandidates(game):heroCandidates(game),[game,crop.hero]);
 const style:CSSProperties={width:"100%",height:"100%",display:"block",objectFit:"cover",objectPosition:(crop.x??automatic)+"% center"};
 return <span className="morph-strip-art" style={{width:"100%",height:"100%",display:"flex"}} onLoadCapture={e=>{
  const img=e.target as HTMLImageElement;
  if(img.tagName!=="IMG")return;
  const x=autoPosition(img);setAutomatic(x);onAuto?.(x);
 }}>
  <Asset key={urls.join("|")} urls={urls} style={style} game={game} kind={crop.hero?"hero":"cover"} alt={game.title}
   fallback={<Asset style={style} urls={backup} alt={game.title} fallback={<span>{game.title}</span>}/>}/>
 </span>;
}

export function SavedStrip({game}:{game:LibraryGame}){
 const key=cropKey(game);
 const [crop,setCrop]=useState(()=>readCrop(key));
 useEffect(()=>{
  const refresh=()=>setCrop(readCrop(key));
  listeners.add(refresh);refresh();
  return ()=>{listeners.delete(refresh);};
 },[key]);
 return <StripArt game={game} crop={crop}/>;
}

export function WideArt({game}:{game:LibraryGame}){
 const urls=useMemo(()=>wideCapsuleCandidates(game),[game]);
 const fallback=useMemo(()=>[...new Set([...heroCandidates(game),...heroFallbackCandidates(game),...posterCandidates(game)])],[game]);
 const [loaded,setLoaded]=useState("");
 // Preserve the entire wide capsule (often including a wordmark). A soft
 // edge extension fills the part of the panel outside its aspect ratio.
 return <span className="morph-ribbon-wide" onLoadCapture={e=>{
  const img=e.target as HTMLImageElement;
  if(img.classList.contains("morph-ribbon-capsule"))setLoaded(img.currentSrc||img.src);
 }}>
  {loaded&&<img className="morph-ribbon-fill" alt="" src={loaded} draggable={false}/>}
  <Asset key={urls.join("|")} urls={urls} alt={game.title} className="morph-ribbon-capsule"
   fallback={<Asset key={fallback.join("|")} game={game} kind="hero" urls={fallback} className="morph-ribbon-fallback" alt={game.title}/>}/>
 </span>;
}
