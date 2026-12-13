export type HomeSettings={enabled?:boolean;missing?:boolean};
export async function restoreHome(
 read:()=>Promise<HomeSettings>,active:()=>boolean,
 wait:(ms:number)=>Promise<void>=ms=>new Promise(resolve=>setTimeout(resolve,ms))
):Promise<boolean|undefined>{
 const delays=[0,250,500,1000,2000,4000];
 let missing=0;
 for(const delay of delays){
  if(delay)await wait(delay);
  if(!active())return;
  try{
   const value=await read();
   if(!active())return;
   if(typeof value.enabled==="boolean")return value.enabled;
   if(value.missing)missing++;
  }catch(error){
   if(active())console.warn("[MorphUI] Waiting for Home settings",error);
  }
 }
 if(missing===delays.length)return false;
 throw new Error("Cannot read saved Home settings");
}
