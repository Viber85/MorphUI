import type {LibraryGame} from "./steam";
import type {Point,Direction} from "./navigation";

export const tabs=["All Games","Installed","Steam","Non-Steam","GOG","Favorites"];
export const sorts=["Name A–Z","Name Z–A","Last played","Playtime"];
export const availability=["All","Installed","Not installed"];
export const alphabet="#ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const compare=new Intl.Collator("en",{numeric:true,sensitivity:"base"});
export function initial(title:string){
 const letter=title.trim().normalize("NFD").charAt(0).toUpperCase();
 return /^[A-Z]$/.test(letter)?letter:"#";
}
export function collection(games:LibraryGame[],tab:number,filter:number,sort:number){
 const result=games.filter(g=>{
  if(filter===1&&!g.installed||filter===2&&g.installed)return false;
  switch(tab){
   case 1:return g.installed;
   case 2:return !g.nonSteam;
   case 3:return g.nonSteam;
   case 4:return false;
   case 5:return g.favorite;
   default:return true;
  }
 });
 return result.sort((a,b)=>{
  const name=alphabet.indexOf(initial(a.title))-alphabet.indexOf(initial(b.title))||compare.compare(a.title,b.title);
  if(sort===2)return b.lastPlayed-a.lastPlayed||name;
  if(sort===3)return b.playtimeMinutes-a.playtimeMinutes||name;
  return sort===1?-name:name;
 });
}
export function gridMove(p:Point,d:Direction,n:number,selected:number,tab:number,letters:number[],current:number):Point|null{
 const at=(zone:Point["zone"],index:number)=>({zone,index});
 const i=p.index;
 const card=n?at("cover",selected):at("tools",0);
 if(p.zone==="rail"&&d==="right")return card;
 if(p.zone==="filter"&&d==="down")return card;
 if(p.zone==="status"&&d==="down")return at("tools",1);
 if(p.zone==="tools"){
  if(d==="up")return i?at("status",0):at("filter",tab);
  if(d==="down")return card;
  return d==="left"?(i?at("tools",0):at("rail",1)):at("tools",1);
 }
 if(p.zone==="letter"){
  if(d==="left")return card;
  const next=letters[letters.indexOf(i)+(d==="down"?1:-1)];
  return d==="right"?p:next===undefined?(d==="up"?at("tools",1):p):at("letter",next);
 }
 if(p.zone!=="cover")return null;
 if(d==="left")return i%7===0?at("rail",1):at("cover",i-1);
 if(d==="right")return i%7===6||i===n-1?(letters.length?at("letter",current):p):at("cover",i+1);
 if(d==="up")return i>=7?at("cover",i-7):i>=5?at("tools",i-5):at("filter",tab);
 return i-i%7+7<n?at("cover",Math.min(n-1,i+7)):p;
}
