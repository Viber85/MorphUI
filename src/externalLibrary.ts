import {callable} from "@decky/api";
import type {LibraryGame} from "./steam";
type Reply={ok:boolean;games?:unknown[]};
const gog=callable<[string],Reply>("get_gog_library"),epic=callable<[string],Reply>("get_epic_library");
const ids=new Map<string,number>();
function id(key:string){let n=ids.get(key);if(n===undefined){n=-(ids.size+1);ids.set(key,n);}return n;}
const safe=(v:unknown)=>typeof v==="string"&&v.startsWith("https://")?v:undefined;
export function normalizeExternal(rows:unknown[],provider:"gog"|"epic"):LibraryGame[]{
 const result:LibraryGame[]=[];const seen=new Set<string>();
 for(const row of rows){if(!row||typeof row!=="object")continue;const g=row as Record<string,any>;
 const providerId=String(provider==="gog"?g.id??"":g.app_name??g.appName??"");const title=provider==="gog"?g.title:g.app_title??g.title??g.metadata?.title;
 if(!providerId||typeof title!=="string"||!title.trim()||seen.has(providerId))continue;seen.add(providerId);
 const images=Array.isArray(g.metadata?.keyImages)?g.metadata.keyImages:[];
 const image=(types:string[])=>safe(images.find((a:any)=>types.includes(a?.type))?.url);
 result.push({id:id(provider+":"+providerId),provider,providerId,title:title.trim(),installed:false,favorite:false,nonSteam:true,lastPlayed:0,playtimeMinutes:0,playtimeKnown:false,poster:provider==="gog"?safe(g.image):image(["DieselGameBoxTall","OfferImageTall"]),hero:provider==="gog"?safe(g.background):image(["DieselGameBoxWide","OfferImageWide","DieselStoreFrontWide"])});
 }return result.sort((a,b)=>a.title.localeCompare(b.title));
}
export async function externalLibrary(account:string){if(!account)return [];const [a,b]=await Promise.allSettled([gog(account),epic(account)]);return [...(a.status==="fulfilled"&&a.value.ok?normalizeExternal(a.value.games??[],"gog"):[]),...(b.status==="fulfilled"&&b.value.ok?normalizeExternal(b.value.games??[],"epic"):[])];}
