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
