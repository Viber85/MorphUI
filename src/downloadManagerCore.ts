export type Store="epic"|"gog"|"steam";
export type Activity={store:Store;id:string;status:string;time:number;written?:number|null};
export type Rule={pause:boolean;background:boolean;limit:number};
export type Prefs={prevent:boolean;sleep:boolean;epic:Rule;gog:Rule};
export const presets=[0,1,2,5,10,20,50,100];
export function speedValue(value:string){
 const input=value.trim().replace(",",".");
 return /^\d+(\.\d{1,2})?$/.test(input)&&Number(input)>=.1&&Number(input)<=1000?Number(input):null;
}
export function normalizePrefs(value:Partial<Prefs>|null):Prefs{
 const rule=(r?:Rule)=>({pause:r?.pause===true,background:!r?.pause&&r?.background===true,limit:speedValue(String(r?.limit))??0});
 return {prevent:value?.prevent===true,sleep:value?.sleep===true,epic:rule(value?.epic),gog:rule(value?.gog)};
}
export function steamActivity(rows:Record<string,unknown>[]):Activity[]{
 return rows.flatMap(r=>{
  if(!Number.isSafeInteger(Number(r.appid))||Number(r.appid)<=0)return [];
  const status=r.update_error?"error":r.completed===true?"downloaded":r.paused?"paused":r.active?"downloading":typeof r.queue_index==="number"&&r.queue_index>=0?"queued":"idle";
  return [{store:"steam",id:String(r.appid),status,time:Number(r.completed_time)||0}];
 });
}
export const jobId=(a:Activity)=>a.store+":"+a.id;
export const pending=(a:Activity)=>["downloading","starting","queued","paused"].includes(a.status);

// A transfer that vanishes, fails or is cancelled can never count as success.
// Each successful batch is consumed once, even if the native suspend request fails.
export class SleepGate{
 private watched=new Set<string>();
 private deadline=0;
 get counting(){return this.deadline>0}
 reset(){this.watched.clear();this.deadline=0}
 check(rows:Activity[],now:number,safe:boolean):"wait"|"warn"|"sleep"{
  const open=rows.filter(pending);
  const completed=new Set(rows.filter(r=>r.status==="downloaded").map(jobId));
  for(const key of this.watched){
   if(!open.some(r=>jobId(r)===key)&&!completed.has(key)){this.reset();return "wait"}
  }
  if(open.length){
   this.deadline=0;
   for(const a of open)this.watched.add(jobId(a));
   return "wait";
  }
  if(!safe){this.reset();return "wait"}
  if(!this.watched.size)return "wait";
  if(!this.deadline){this.deadline=now+30000;return "warn"}
  if(now<this.deadline)return "wait";
  const late=now-this.deadline>8000;
  this.reset();return late?"wait":"sleep";
 }
}
export type Sample={network:number|null;disk:number|null};
export function rates(values:(number|null|undefined)[]){
 const valid=values.filter((n):n is number=>typeof n==="number"&&Number.isFinite(n)&&n>=0);
 return valid.length?valid.reduce((sum,n)=>sum+n,0)/1e6:null;
}
export function chartCeiling(samples:Sample[]){
 const peak=Math.max(1,...samples.flatMap(v=>[v.network??0,v.disk??0]));
 const unit=10**Math.floor(Math.log10(peak));
 return ([1,2,4,5,8,10].find(n=>n*unit>=peak)??10)*unit;
}
