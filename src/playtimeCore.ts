// Count only confirmed running sessions. Steam shortcuts can have signed
// app IDs or a 64-bit shortcut gameID in lifetime notifications.
export function appId(value:unknown):number|null{
 if(typeof value!=="number"&&typeof value!=="string")return null;
 if(typeof value==="string"&&!/^-?\d+$/.test(value))return null;
 const n=Number(value);
 return Number.isInteger(n)&&n!==0&&n>=-0x80000000&&n<=0xffffffff?n>>>0:null;
}
export function eventAppId(event:{unAppID?:unknown;nAppID?:unknown;ulGameID?:unknown}):number|null{
 const direct=appId(event.unAppID)??appId(event.nAppID);
 if(direct!==null&&direct>=0x80000000)return direct;
 try{
  const v=event.ulGameID;
  if(typeof v==="bigint"||typeof v==="string"&&/^\d{1,20}$/.test(v)){
   const id=BigInt(v);
   if(id>0n&&id<=0xffffffffffffffffn&&(id&0x03000000n)===0x02000000n){
    const high=Number(id>>32n);
    if(high>=0x80000000)return high;
   }
  }
 }catch{}
 return direct;
}
export function runningAppIds(source:unknown):Set<number>|null{
 // An unavailable or malformed API must not be interpreted as "no apps".
 if(!Array.isArray(source))return null;
 const ids=new Set<number>();
 for(const row of source){
  // Steam builds may expose raw numeric IDs instead of app overview rows.
  const r=row&&typeof row==="object"?row as Record<string,unknown>:null;
  const id=r?appId(r.appid)??appId(r.unAppID)??appId(r.appID)??appId(r.nAppID)??eventAppId({ulGameID:r.ulGameID??r.gameid??r.gameID}):
   appId(row)??eventAppId({ulGameID:row});
  if(id!==null)ids.add(id);
 }
 return source.length&&!ids.size?null:ids;
}
export type LedgerIO={read:(key:string)=>number;write:(key:string,ms:number)=>void};
type Session={key:string;at:number};
export class PlaytimeLedger{
 private sessions=new Map<number,Session>();
 private io:LedgerIO;
 constructor(io:LedgerIO){this.io=io;}
 ids(){return [...this.sessions.keys()];}
 has(id:number){return this.sessions.has(id);}
 // A bounded sampling interval avoids counting hours spent suspended.
 tick(now:number){
  const elapsed=new Map<string,number>();
  for(const s of this.sessions.values()){
   const dt=Math.max(0,Math.min(15000,now-s.at));
   elapsed.set(s.key,Math.max(elapsed.get(s.key)??0,dt));
   s.at=now;
  }
  for(const [key,dt] of elapsed)if(dt>0)this.io.write(key,this.io.read(key)+dt);
 }
 start(id:number,key:string,nativeMs:number,now:number){
  const prior=this.sessions.get(id);
  if(prior){if(prior.key!==key)this.rekey(id,key,nativeMs,now);return;}
  const base=Math.max(this.io.read(key),nativeMs);
  if(base>this.io.read(key))this.io.write(key,base);
  this.sessions.set(id,{key,at:now});
 }
 stop(id:number,now:number){if(this.sessions.has(id)){this.tick(now);this.sessions.delete(id);}}
 stopAll(now:number){this.tick(now);this.sessions.clear();}
 rekey(id:number,key:string,nativeMs:number,now:number){
  const s=this.sessions.get(id);if(!s||s.key===key)return;
  this.tick(now);
  // Old shortcut totals and provider totals can represent the same history.
  // Merge by max, never sum the two overlapping records.
  const base=Math.max(this.io.read(s.key),this.io.read(key),nativeMs);
  if(base>this.io.read(key))this.io.write(key,base);
  s.key=key;
 }
}
