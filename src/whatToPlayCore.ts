import type {LibraryGame} from "./steam";
import type {CompletedEntry} from "./completedCore";
import type {LifetimeGame} from "./activityCore";
import type {Point,Direction} from "./navigation";
import {completedKey,gameSource,sourceLabel,type GameSource} from "./completedCore.ts";
import {railStep} from "./navigation.ts";
export type RecommendationMetadata={genres?:string[];tags?:string[];storeTags?:string[];kind?:string;error?:string};
export type HistorySeed={game:LibraryGame;minutes:number;completed:boolean;weight:number};
export type RelatedEvidence={title:string;completed:boolean;tags:string[];strength:number};
export type RecommendationMode="related"|"discover"|"all";
export type Recommendation={related:boolean;matches:RelatedEvidence[];game:LibraryGame;key:string;reason:string;explanation:string;tags:string[];score:number;hours:number|null;minutes:number|null};
export const recommendationFilters=["All games","Installed","Under 5h","5–15h","15+ h"] as const;
export type RecommendationFilter=0|1|2|3|4;
export const recommendationSources=["all","steam","gog","epic"] as const;
export type RecommendationSource=typeof recommendationSources[number];
export const sourceName=(source:RecommendationSource)=>source==="all"?"All stores":sourceLabel(source);
export const SOURCE_FILTER_INDEX=11;
export const MODE_FILTER_INDEX=12;
export const titleKey=(title:string)=>title.normalize("NFKD").replace(/[™®©]/g,"").toLowerCase().replace(/[^\p{L}\p{N}]/gu,"");
export const metadataKey=(g:LibraryGame)=>completedKey(g)+":"+titleKey(g.title);
const finite=(v:unknown)=>typeof v==="number"&&Number.isFinite(v)&&v>=0?v:null;
export function historyMinutes(g:LibraryGame,tracked:ReadonlyMap<string,number|null>,lifetime:readonly LifetimeGame[]){
 const key=completedKey(g);const recorded=Math.max(0,...lifetime.filter(x=>x.key===key).map(x=>x.ms));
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
  if(!finished&&minutes<45&&g.lastPlayed<=0)continue;
  const weight=(finished?4:0)+(g.favorite?1.5:0)+Math.max(g.lastPlayed>0 ? .25:0,Math.min(4,Math.log2(1+minutes/60)));const item={game:g,minutes,completed:finished,weight};const name=titleKey(g.title);if(!byTitle.has(name)||byTitle.get(name)!.weight<weight)byTitle.set(name,item);
 }
 return [...byTitle.values()].sort((a,b)=>b.weight-a.weight||b.minutes-a.minutes||a.game.title.localeCompare(b.game.title)).slice(0,20);
}
// A broad store label (Action, Adventure, Indie, etc.) is not evidence
// of a meaningful link by itself. Match canonical, specific genres and tags.
const generic=new Set(["action","adventure","indie","casual","single player","singleplayer","multiplayer","early access","free to play","atmospheric","story rich","great soundtrack","controller","3d","2d","first person","third person","female protagonist","male protagonist","steam achievements","steam cloud","full controller support","partial controller support","online co op","local co op","co op","mature","violent","gore","nudity","sexual content","family friendly","linear","colorful","realistic","funny","difficult","relaxing","replay value","cinematic","lgbtq"]);
const coarse=new Set(["role playing","strategy","simulation","sports","racing","puzzle","shooter","platformer"]);
function canonical(label:string){
 const key=label.toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
 return ({rpg:"role playing","role playing game":"role playing","action rpg":"action rpg","action role playing":"action rpg","souls like":"soulslike","rogue like":"roguelike","rogue lite":"roguelite","science fiction":"sci fi","science fictional":"sci fi","immersive simulation":"immersive sim","first person shooter":"fps","third person shooter":"tps"} as Record<string,string>)[key]??key;
}
const terms=(m:RecommendationMetadata|undefined)=>{
 const result=new Map<string,{label:string;weight:number}>();
 for(const [items,weight] of [[m?.genres??[],1.5],[m?.tags??[],2.5],[m?.storeTags??[],3]] as [string[],number][])for(const label of items){const key=canonical(label);if(!key||generic.has(key))continue;const old=result.get(key);if(!old||old.weight<weight)result.set(key,{label,weight});}
 return result;
};
type SeedProfile={seed:HistorySeed;other:ReturnType<typeof terms>};
export function relatedEvidence(game:LibraryGame,seeds:readonly HistorySeed[],metadata:ReadonlyMap<string,RecommendationMetadata>,prepared?:readonly SeedProfile[]):RelatedEvidence[]{
 const t=terms(metadata.get(metadataKey(game)));if(!t.size)return [];
 const size=[...t.values()].reduce((sum,v)=>sum+v.weight,0);const name=titleKey(game.title);const result:RelatedEvidence[]=[];
 for(const {seed,other} of prepared??seeds.map(seed=>({seed,other:terms(metadata.get(metadataKey(seed.game)))}))){
  if(titleKey(seed.game.title)===name||!seed.completed&&seed.minutes<=0&&seed.game.lastPlayed<=0)continue;
  if(!other.size)continue;
  const common=[...t].filter(([key])=>other.has(key));
  if(!common.length||common.length<2&&common.every(([key])=>coarse.has(key)))continue;
  const shared=common.reduce((n,[k,v])=>n+Math.min(v.weight,other.get(k)!.weight),0);
  const similarity=shared/Math.sqrt(size*[...other.values()].reduce((n,v)=>n+v.weight,0));
  // One highly specific genre/theme may be sufficient; only a small fraction
  // of a long tag list or generic platform/marketing labels never qualify.
  if(similarity<.09&&common.length<2)continue;
  result.push({title:seed.game.title,completed:seed.completed,tags:common.sort((a,b)=>Math.min(b[1].weight,other.get(b[0])!.weight)-Math.min(a[1].weight,other.get(a[0])!.weight)).map(([,v])=>v.label).slice(0,4),strength:similarity*seed.weight});
 }
 return result.sort((a,b)=>b.strength-a.strength||a.title.localeCompare(b.title)).slice(0,3);
}
export function rankRecommendations(games:readonly LibraryGame[],seeds:readonly HistorySeed[],completed:readonly CompletedEntry[],tracked:ReadonlyMap<string,number|null>,lifetime:readonly LifetimeGame[],metadata:ReadonlyMap<string,RecommendationMetadata>,times:ReadonlyMap<string,number|null>,dismissed:ReadonlySet<string>,filter:RecommendationFilter=0,source:RecommendationSource="all",mode:RecommendationMode="all"):Recommendation[]{
 const finished=new Set(completed.map(e=>titleKey(e.title)));const byTitle=new Map<string,Recommendation>();const profiles=seeds.map(seed=>({seed,other:terms(metadata.get(metadataKey(seed.game)))}));
 for(const game of games){const key=completedKey(game),name=titleKey(game.title),m=metadata.get(metadataKey(game));if(source!=="all"&&gameSource(game)!==source)continue;if(!name||finished.has(name)||dismissed.has(name)||dismissed.has(key)||game.appType!==undefined&&game.appType!==1&&!game.nonSteam||m?.kind&&m.kind!=="game"||game.nonSteam&&!game.provider&&m?.kind!=="game")continue;
  const minutes=historyMinutes(game,tracked,lifetime),hours=finite(times.get(metadataKey(game)));if(minutes!==null&&minutes>60)continue;
  if(filter===1&&!game.installed||filter===2&&(hours===null||hours>=5)||filter===3&&(hours===null||hours<5||hours>15)||filter===4&&(hours===null||hours<=15))continue;
  const matches=relatedEvidence(game,seeds,metadata,profiles),related=matches.length>0;
  if(mode==="related"&&!related||mode==="discover"&&related)continue;
  let score=matches.reduce((n,x,i)=>n+x.strength*[1,.45,.2][i],0),reason=game.installed?"Installed and ready":"From your library";
  const shown=matches.slice(0,2);
  if(shown.length===1)reason=(shown[0].completed?"Because you completed ":"Because you played ")+shown[0].title;
  else if(shown.length>1)reason="Because you played "+shown.map(x=>x.title).join(" and ");
  const matched=[...new Set(shown.flatMap(x=>x.tags))].slice(0,4);
  score+=(game.installed ? .45:0)+(game.favorite ? .35:0)+(minutes===0 ? .12:0);
  const explanation=related?"Shared: "+matched.join(" · "):m?.genres?.length||m?.tags?.length||m?.storeTags?.length?"Discovery only · no verified similarity":m?"Discovery only · metadata unavailable":"Discovery only · metadata pending";
  const evidence=matched.length?explanation:explanation+(minutes===null?" · playtime unknown":minutes===0?" · not yet played":" · barely played");
  const rec={game,key,related,matches,reason,explanation:evidence,tags:matched.length?matched:[...(m?.genres??[]),...(m?.tags??[])].slice(0,3),score,hours,minutes};const old=byTitle.get(name);
  if(!old||rec.score>old.score||rec.score===old.score&&game.installed&&!old.game.installed)byTitle.set(name,rec);
 }
 return [...byTitle.values()].sort((a,b)=>b.score-a.score||a.game.title.localeCompare(b.game.title)||a.key.localeCompare(b.key));
}
// Order the highest-ranked member of each provider before filling with
// further ranked games. Provider diversity never changes actual match scores.
export function interleaveSources<T>(values:readonly T[],game:(value:T)=>LibraryGame):T[]{
 const lists=new Map<GameSource,T[]>();for(const v of values){const source=gameSource(game(v));const list=lists.get(source)??[];list.push(v);lists.set(source,list);}
 const groups=[...lists.values()],result:T[]=[];
 for(let i=0;i<Math.max(0,...groups.map(g=>g.length));i++)for(const g of groups)if(g[i]!==undefined)result.push(g[i]);
 return result;
}
export function pickRecommendations(ranked:readonly Recommendation[],seen:ReadonlySet<string>=new Set(),offset=0){
 const unseen=ranked.filter(r=>!seen.has(titleKey(r.game.title)));
 if(!unseen.length)return [];
 const order=interleaveSources(unseen,r=>r.game);
 if(order.length<=4&&offset>0){const n=offset%order.length;return [...order.slice(n),...order.slice(0,n)];}
 return order.slice(0,4);
}
// An entire page is retired per refresh, not one card. Start a new cycle
// only after every eligible title has been shown; avoid the last page if possible.
export function advanceRecommendationCycle(ranked:readonly Recommendation[],seen:ReadonlySet<string>,shown:Iterable<string>,current:readonly Recommendation[]){
 const next=new Set([...seen,...shown,...current.map(r=>titleKey(r.game.title))]);
 if(ranked.some(r=>!next.has(titleKey(r.game.title))))return {seen:next,cycled:false};
 const last=new Set(current.map(r=>titleKey(r.game.title)));
 return {seen:ranked.some(r=>!last.has(titleKey(r.game.title)))?last:new Set<string>(),cycled:true};
}
export const WHAT_TO_PLAY_RAIL=8;
export function recommendationMove(p:Point,d:Direction,count:number,filter:number,resettable=false):Point|null{
 const at=(index:number):Point=>({zone:"recommendation",index});const rail={zone:"rail",index:WHAT_TO_PLAY_RAIL} as Point;
 if(p.zone==="rail")return d==="right"?at(filter):railStep(p.index,d);
 if(p.zone!=="recommendation")return at(filter);
 const i=p.index,top=[0,1,2,3,4,MODE_FILTER_INDEX,SOURCE_FILTER_INDEX,5],position=top.indexOf(i);
 if(position>=0){if(d==="down")return count||resettable?at(6):null;if(d==="left")return position?at(top[position-1]):rail;if(d==="right")return position+1<top.length?at(top[position+1]):null;return null;}
 if(!count&&i===6)return d==="up"?at(filter):d==="left"?rail:null;
 if(i===6||i===7){if(d==="up")return at(filter);if(d==="down")return count>1?at(8+(i===7?Math.min(2,count-2):0)):null;return d==="left"?i===7?at(6):rail:i===6?at(7):null;}
 if(i>=8&&i<7+count){if(d==="up")return at(i===8?6:7);if(d==="left")return i>8?at(i-1):rail;if(d==="right")return i+1<7+count?at(i+1):null;}
 return null;
}
