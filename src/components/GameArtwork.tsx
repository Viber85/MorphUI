import {useEffect,useState,type CSSProperties,type ReactNode} from "react";
import {heroCandidates,posterCandidates,wideCapsuleCandidates,type LibraryGame} from "../steam";
import type {LayoutAppearance} from "../appearanceCore";
import {getMissingSteamArt,subscribeArtworkSettingsChanged} from "../steamGridArtwork";
export function Asset({urls,alt,className,style,fallback,game,kind="cover",lazy=false}:{urls:string[],alt:string,className?:string,style?:CSSProperties,fallback?:ReactNode,game?:LibraryGame,kind?:"cover"|"hero",lazy?:boolean}){
 const [i,setI]=useState(0),[external,setExternal]=useState<string|null>(null),[revision,setRevision]=useState(0);
 useEffect(()=>subscribeArtworkSettingsChanged(()=>{setExternal(null);setRevision(n=>n+1);}),[]);
 useEffect(()=>{let active=true;if(game&&!lazy&&i>=urls.length)void getMissingSteamArt(game).then(a=>{if(active)setExternal(a[kind]);});return()=>{active=false;};},[game?.id,game?.title,i,urls.length,kind,revision]);
 const src=urls[i]??external;
 return src?<img className={className} style={style} src={src} alt={alt} loading={lazy?"lazy":undefined} draggable={false} onError={()=>{if(i<urls.length)setI(n=>n+1);else setExternal(null);}}/>:<>{fallback}</>;
}

/** Shape selection changes the asset, not the proportions of the image.
 * Keep default presentation untouched; explicit shapes use a proportional
 * fit when the store does not provide artwork with the exact aspect ratio. */
export function CardArtwork({game,shape="default",alt=game.title,fallback}:{game:LibraryGame;shape?:LayoutAppearance["cardShape"];alt?:string;fallback?:ReactNode}){
 const urls=shape==="wide"
  ?[...new Set([...wideCapsuleCandidates(game),...heroCandidates(game),...posterCandidates(game)])]
  :posterCandidates(game);
 return <Asset key={game.id+":"+shape+":"+urls.join("|")} game={game} urls={urls} alt={alt} fallback={fallback}
  style={shape==="default"?undefined:{objectFit:"contain",objectPosition:"center"}}/>;
}
