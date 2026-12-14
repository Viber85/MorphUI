export type Store={description?:string,screenshots?:string[],estimated_gb?:number,error?:string};
function clean(input:unknown){
 if(typeof input!=="string")return "";
 const entities:Record<string,string>={amp:"&",quot:'"',lt:"<",gt:">",nbsp:" ",apos:"'"};
 return input.replace(/<[^>]*>/g," ").replace(/&(amp|quot|lt|gt|nbsp|apos|#\d+);/g,(raw,k:string)=>{
  if(k[0]!=="#")return entities[k];
  const n=Number(k.slice(1));
  return n>0&&n<=0x10ffff?String.fromCodePoint(n):raw;
 }).replace(/\s+/g," ").trim().slice(0,1300);
}
function safeImage(value:unknown):value is string{
 if(typeof value!=="string")return false;
 try{
  const url=new URL(value);
  return url.protocol==="https:"&&!url.username&&!url.password&&
   /\.(steamstatic\.com|steamusercontent\.com|akamaihd\.net)$/.test(url.hostname);
 }catch{return false;}
}
export function parseSteamStore(payload:unknown,id:number):Store{
 const entry=(payload as Record<string,any>|null)?.[String(id)];
 const data=entry?.data;
 if(entry?.success!==true||!data||(data.steam_appid!=null&&data.steam_appid!==id))
  return {error:"No Steam listing"};
 const images=new Set<string>();
 if(Array.isArray(data.screenshots))for(const item of data.screenshots){
  const url=[item?.path_full,item?.path_thumbnail].find(safeImage);
  if(url)images.add(url);
  if(images.size===12)break;
 }
 return {description:clean(data.short_description)||clean(data.about_the_game),screenshots:[...images]};
}

export async function resolveStore(id:number,primary:()=>Promise<Store>,fallback:()=>Promise<Response>,active:()=>boolean):Promise<Store>{
 const first=await primary().catch(()=>({} as Store))??{};
 if(!active()||first.error==="HTTP 429"||(first.description&&first.screenshots?.length))return first;
 try{
  const response=await fallback();
  if(!response.ok)return {...first,error:"HTTP "+response.status};
  const text=await response.text();
  if(text.length>3000000)return {...first,error:"Response too large"};
  let second:Store;
  try{second=parseSteamStore(JSON.parse(text),id);}
  catch{return {...first,error:"Invalid Steam response"};}
  return {...first,description:first.description||second.description,
   screenshots:first.screenshots?.length?first.screenshots:second.screenshots,error:second.error};
 }catch{return {...first,error:"Steam connection failed"};}
}

function mediaName(s:string){
 return s.replace(/[™®©]/g,"").normalize("NFKD").toLowerCase().replace(/[\u0300-\u036f]/g,"").replace(/[^\p{L}\p{N}]/gu,"");
}
export function knownMediaId(title:string){
 return /^(?:thief|thief2014)$/.test(mediaName(title))?239160:0;
}
export async function mediaByTitle(title:string,search:(title:string)=>Promise<any>,details:(id:number)=>Promise<Store>):Promise<Store>{
 const term=title.replace(/[™®©]/g,"").trim();
 if(!term||term.length>180||/[\\/]|\.appimage$|\.exe$/i.test(term))return {};
 try{
  const known=knownMediaId(term);
  if(known)return await details(known);
  const rows=(await search(term))?.items;
  if(!Array.isArray(rows))return {};
  const ids=new Set<number>();
  for(const row of rows){
   if(typeof row?.name==="string"&&mediaName(row.name)===mediaName(term)&&
      (!row.type||row.type==="app")&&Number.isInteger(row.id)&&row.id>0&&row.id<2147483648)ids.add(row.id);
  }
  if(ids.size!==1)return {};
  return await details([...ids][0]);
 }catch{return {error:"Store media unavailable"}}
}
