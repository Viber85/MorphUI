import {callable,toaster} from "@decky/api";
import {ButtonItem,ConfirmModal,Focusable,showModal} from "@decky/ui";
import {getActiveUserId} from "./steam";
import {inspectGogLaunch} from "./gogLaunchRequests";
import {Setup} from "./ProtonSetup";

export async function windowsComponents(provider:string,account:string,product:string,title:string){
   const request=callable<[string,string,string,string],{ok:boolean;mode:string;log:string}>("game_compatibility");
   try{
    const current=await request(provider,account,product,"");
    if(!current.ok)throw Error("Game installation unavailable.");
    const modes=[["auto","Automatic · DirectX for 20XX"],["dx","DirectX June 2010 · D3DX9 + D3DCompiler 43"],["wined3d","WineD3D · OpenGL test"],["off","Disable extra fixes"],["d3dcompiler_47","D3DCompiler 47"],["vcrun2022","Visual C++ 2022"],["xact","XACT"],["xinput","XInput"]];
    const select=async(mode:string)=>{
     try{
      if(!(await request(provider,account,product,mode)).ok)throw Error("Could not save setting.");
      panel.Close();toaster.toast({title,body:"Applies on next launch."});
     }catch(e){toaster.toast({title:"MorphUI",body:String(e)});}
    };
    const panel=showModal(<ConfirmModal strTitle="Windows components" strOKButtonText="Close" onOK={()=>panel.Close()} onCancel={()=>panel.Close()}>
     <div style={{overflowY:"auto",maxHeight:"54vh"}}>
     <div>One profile per game. DirectX downloads from Microsoft on first use.</div>
     {modes.map(([mode,label],i)=><div key={mode}>
      {i===4&&<small>Requires Winetricks and cabextract</small>}
      <Focusable preferredFocus={mode===current.mode} style={{padding:10}} onActivate={()=>void select(mode)}>{mode===current.mode?"✓ ":""}{label}</Focusable>
     </div>)}
     <Focusable style={{padding:10,whiteSpace:"pre-wrap",fontSize:14}}>Last diagnostics{"\\n"}{current.log||"No results yet."}</Focusable>
     </div>
    </ConfirmModal>);
    await panel.ClosedPromise;
   }catch(e){toaster.toast({title:"MorphUI",body:String(e)});}
  };

let showing=false;
export function setupVisible(){return showing}
export async function offerSetup(provider:"gog"|"epic",account:string,product:string,title:string,ready=false,autoSleep=false){
 if(showing||getActiveUserId()!==account)return;
 showing=true;
 try{
  let next:"proton"|"components"|undefined;
  const choose=(action:"proton"|"components")=>{next=action;menu.Close()};
  const menu=showModal(<ConfirmModal strTitle={title} strOKButtonText={ready?"Review Proton setup":"Set up Proton"}
    strCancelButtonText="Later" onOK={()=>choose("proton")} onCancel={()=>menu.Close()}>
   <div>{ready?"Proton is configured. You can review the executable or set up Windows components.":"Installation complete. Select the game executable and configure Proton to play."}</div>
   <ButtonItem layout="below" onClick={()=>choose("components")}>Windows components</ButtonItem>
   <ButtonItem layout="below" onClick={async()=>{
    try{
     if(getActiveUserId()!==account)return;
     const reply=await callable<[string,string,string,string],{ok:boolean}>("game_compatibility")(provider,account,product,"bundled-on");
     if(!reply.ok)throw Error();
     toaster.toast({title,body:"Supported components will be checked at next launch."});
    }catch{toaster.toast({title,body:"Could not enable bundled components."})}
   }}>Enable bundled components at next launch</ButtonItem>
   <div>{autoSleep?"Closes in 15 seconds before the sleep countdown. ":""}Available later in Downloads → Completed.</div>
  </ConfirmModal>);
  const timer=autoSleep?window.setTimeout(()=>menu.Close(),15000):undefined;
  try{await menu.ClosedPromise}finally{window.clearTimeout(timer)}
  if(!next||getActiveUserId()!==account)return;
  if(next==="components"){await windowsComponents(provider,account,product,title);return}
  const info=await inspectGogLaunch(account,product,provider);
  if(getActiveUserId()!==account)return;
  if(!info.ok||!info.install_dir)throw Error(info.reason||"Installation unavailable.");
  const dialog=showModal(<Setup provider={provider} account={account} product={product} title={title}
   info={info} close={()=>dialog.Close()} changed={()=>toaster.toast({title,body:"Proton configured."})}/>);
  await dialog.ClosedPromise;
 }catch(error){toaster.toast({title,body:String(error)})}
 finally{showing=false}
}
