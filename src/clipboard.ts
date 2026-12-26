// Steam's embedded Chromium may restrict the async Clipboard API.
// Try its synchronous copy command during the real user gesture, then the
// standards-based clipboard API as fallback. Never report success on failure.
export async function copyHex(value:string,doc:Document=document):Promise<boolean>{
 if(!/^#[0-9a-f]{6}$/i.test(value))return false;
 const text=value.toUpperCase();
 const old=doc.activeElement as HTMLElement|null;
 const input=doc.createElement("textarea");
 input.value=text;
 input.readOnly=true;
 input.style.cssText="position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;pointer-events:none;";
 input.setAttribute("aria-hidden","true");
 input.tabIndex=-1;
 try{
  doc.body.appendChild(input);input.select();
  if(doc.execCommand("copy"))return true;
 }catch{}finally{
  input.remove();
  try{old?.focus({preventScroll:true});}catch{}
 }
 try{
  const clipboard=doc.defaultView?.navigator.clipboard;
  if(!clipboard)return false;
  await clipboard.writeText(text);
  return true;
 }catch{return false;}
}

// Within MorphUI copying remains useful even when Steam CEF denies clipboard access.
let internalHex:string|null=null;
let internalOnly=false;
export function normalizeHex(value:unknown):string|null{
 if(typeof value!=="string")return null;
 const trimmed=value.trim();
 return /^#?[0-9a-f]{6}$/i.test(trimmed)?"#"+trimmed.replace(/^#/,"").toLowerCase():null;
}
export async function copyPickerHex(value:string,doc:Document=document):Promise<"system"|"internal"|"invalid">{
 const hex=normalizeHex(value);
 if(!hex)return "invalid";
 internalHex=hex;
 internalOnly=false;
 const copied=await copyHex(hex,doc);
 if(internalHex===hex)internalOnly=!copied;
 return copied?"system":"internal";
}
export async function pastePickerHex(doc:Document=document):Promise<{color:string|null;source:"system"|"internal"|"invalid"|"unavailable"}>{
 if(internalOnly&&internalHex)return {color:internalHex,source:"internal"};
 try{
  const clipboard=doc.defaultView?.navigator.clipboard;
  if(clipboard&&typeof clipboard.readText==="function"){
   const value=await clipboard.readText();
   const color=normalizeHex(value);
   if(color)return {color,source:"system"};
   if(value.trim())return {color:null,source:"invalid"};
  }
 }catch{}
 return internalHex?{color:internalHex,source:"internal"}:{color:null,source:"unavailable"};
}
