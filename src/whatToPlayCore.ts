import type {LibraryGame} from "./steam";
import type {CompletedEntry} from "./completedCore";
import type {LifetimeGame} from "./activityCore";
import type {Point,Direction} from "./navigation";
import {completedKey} from "./completedCore.ts";
import {railStep} from "./navigation.ts";
export type RecommendationMetadata={genres?:string[];tags?:string[];kind?:string;error?:string};
export type HistorySeed={game:LibraryGame;minutes:number;completed:boolean;weight:number};
export type Recommendation={game:LibraryGame;key:string;reason:string;tags:string[];score:number;hours:number|null;minutes:number|null};
export const recommendationFilters=["All games","Installed","Under 5h","5–15h","15+ h"] as const;
export type RecommendationFilter=0|1|2|3|4;
export const titleKey=(title:string)=>title.normalize("NFKD").replace(/[™®©]/g,"").toLowerCase().replace(/[^\p{L}\p{N}]/gu,"");
export const metadataKey=(g:LibraryGame)=>completedKey(g)+":"+titleKey(g.title);
const finite=(v:unknown)=>typeof v==="number"&&Number.isFinite(v)&&v>=0?v:null;
export function historyMinutes(g:LibraryGame,tracked:ReadonlyMap<string,number|null>,lifetime:readonly LifetimeGame[]){
 const key=completedKey(g);const recorded=lifetime.find(x=>x.key===key)?.ms;
 const values=[finite(g.playtimeMinutes),finite(tracked.get(key)),recorded===undefined?null:finite(recorded/60000)].filter((v):v is number=>v!==null);
 const best=Math.max(0,...values);return best>0||g.playtimeKnown||tracked.get(key)===0?best:null;
}
function completedGame(e:CompletedEntry):LibraryGame{return {id:e.gameId,title:e.title,provider:e.source==="gog"||e.source==="epic"?e.source:undefined,providerId:e.providerId,nonSteam:e.source!=="steam",installed:false,favorite:false,lastPlayed:0,playtimeMinutes:e.playtime??0,playtimeKnown:e.playtime!==null,poster:e.poster};}
export function historySeeds(games:readonly LibraryGame[],completed:readonly CompletedEntry[],tracked:ReadonlyMap<string,number|null>,lifetime:readonly LifetimeGame[]):HistorySeed[]{
 const known=new Map(games.map(g=>[completedKey(g),g]));const done=new Map(completed.map(e=>[e.key,e]));
 for(const e of completed)if(!known.has(e.key))known.set(e.key,completedGame(e));
 for(const entry of lifetime){
  if(known.has(entry.key)||entry.ms<45*60000||entry.source!=="steam")continue;
  known.set(entry.key,{id:entry.appId,title:entry.title,installed:false,favorite:false,nonSteam:false,lastPlayed:entry.lastPlayed??0,playtimeMinutes:entry.ms/60000,playtimeKnown:true,poster:entry.poster});
 }
 const byTitle=new Map<string,HistorySeed>();
 for(const [key,g] of known){if(g.appType!==undefined&&g.appType!==1&&!g.nonSteam)continue;const finished=done.has(key);const minutes=Math.max(historyMinutes(g,tracked,lifetime)??0,done.get(key)?.playtime??0);
  if(!finished&&!g.favorite&&minutes<45&&g.lastPlayed<=0)continue;
  const weight=(finished?4:0)+(g.favorite?1.5:0)+Math.max(g.lastPlayed>0 ? .25:0,Math.min(4,Math.log2(1+minutes/60)));const item={game:g,minutes,completed:finished,weight};const name=titleKey(g.title);if(!byTitle.has(name)||byTitle.get(name)!.weight<weight)byTitle.set(name,item);
 }
 return [...byTitle.values()].sort((a,b)=>b.weight-a.weight||b.minutes-a.minutes||a.game.title.localeCompare(b.game.title)).slice(0,20);
}
const terms=(m:RecommendationMetadata|undefined)=>new Map<string,{label:string;weight:number}>([...(m?.genres??[]).map(x=>[x.toLowerCase(),{label:x,weight:1.5}] as const),...(m?.tags??[]).map(x=>[x.toLowerCase(),{label:x,weight:3}] as const)]);
export function rankRecommendations(games:readonly LibraryGame[],seeds:readonly HistorySeed[],completed:readonly CompletedEntry[],tracked:ReadonlyMap<string,number|null>,lifetime:readonly LifetimeGame[],metadata:ReadonlyMap<string,RecommendationMetadata>,times:ReadonlyMap<string,number|null>,dismissed:ReadonlySet<string>,filter:RecommendationFilter=0):Recommendation[]{
 const finished=new Set(completed.map(e=>titleKey(e.title)));const byTitle=new Map<string,Recommendation>();const seedTerms=seeds.map(seed=>({seed,other:terms(metadata.get(metadataKey(seed.game)))}));
 for(const game of games){const key=completedKey(game),name=titleKey(game.title),m=metadata.get(metadataKey(game));if(!name||finished.has(name)||dismissed.has(name)||dismissed.has(key)||game.appType!==undefined&&game.appType!==1&&!game.nonSteam||m?.kind&&m.kind!=="game"||game.nonSteam&&!game.provider&&m?.kind!=="game")continue;
  const minutes=historyMinutes(game,tracked,lifetime),hours=finite(times.get(metadataKey(game)));if(minutes!==null&&minutes>60)continue;
  if(filter===1&&!game.installed||filter===2&&(hours===null||hours>=5)||filter===3&&(hours===null||hours<5||hours>15)||filter===4&&(hours===null||hours<=15))continue;
  const t=terms(m);let score=0,reason=game.installed?"Installed and ready":"From your library",matched:string[]=[];
  for(const {seed,other} of seedTerms){if(titleKey(seed.game.title)===name)continue;const common=[...t].filter(([n])=>other.has(n));if(!common.length)continue;
   const similarity=common.reduce((n,[k,v])=>n+Math.min(v.weight,other.get(k)!.weight),0)/Math.sqrt(Math.max(1,t.size)*Math.max(1,other.size));const value=similarity*seed.weight;
   if(value>score){score=value;matched=common.sort((a,b)=>b[1].weight-a[1].weight).map(([,v])=>v.label).slice(0,3);reason=seed.completed?"Because you completed "+seed.game.title:(seed.minutes>0||seed.game.lastPlayed>0)?"Because you played "+seed.game.title:"Similar to your favorite "+seed.game.title;}
  }
  score+=(game.installed ? .45:0)+(game.favorite ? .35:0)+(minutes===0 ? .12:0);const rec={game,key,reason,tags:matched.length?matched:[...(m?.genres??[]),...(m?.tags??[])].slice(0,3),score,hours,minutes};const old=byTitle.get(name);
  if(!old||rec.score>old.score||rec.score===old.score&&game.installed&&!old.game.installed)byTitle.set(name,rec);
 }
 return [...byTitle.values()].sort((a,b)=>b.score-a.score||a.game.title.localeCompare(b.game.title)||a.key.localeCompare(b.key));
}
export function pickRecommendations(ranked:readonly Recommendation[],refresh:number){
 if(ranked.length<=4)return [...ranked];const start=refresh===0?0:refresh%Math.min(8,ranked.length);return [...ranked.slice(start),...ranked.slice(0,start)].slice(0,4);
}
export const WHAT_TO_PLAY_RAIL=8;
export function recommendationMove(p:Point,d:Direction,count:number,filter:number,resettable=false):Point|null{
 const at=(index:number):Point=>({zone:"recommendation",index});const rail={zone:"rail",index:WHAT_TO_PLAY_RAIL} as Point;
 if(p.zone==="rail")return d==="right"?at(filter):railStep(p.index,d);
 if(p.zone!=="recommendation")return at(filter);
 const i=p.index;if(i<=5){if(d==="down")return count||resettable?at(6):null;if(d==="left")return i?at(i-1):rail;if(d==="right")return i<5?at(i+1):null;return null;}
 if(!count&&i===6)return d==="up"?at(filter):d==="left"?rail:null;
 if(i===6||i===7){if(d==="up")return at(filter);if(d==="down")return count>1?at(8+(i===7?Math.min(2,count-2):0)):null;return d==="left"?i===7?at(6):rail:i===6?at(7):null;}
 if(i>=8&&i<7+count){if(d==="up")return at(i===8?6:7);if(d==="left")return i>8?at(i-1):rail;if(d==="right")return i+1<7+count?at(i+1):null;}
 return null;
}
