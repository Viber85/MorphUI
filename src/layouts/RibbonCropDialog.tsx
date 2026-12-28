import {useState} from "react";
import {ConfirmModal,SliderField,ToggleField} from "@decky/ui";
import type {LibraryGame} from "../steam";
import {StripArt,readCrop,saveCrop} from "./RibbonArtwork";
import type {StripCrop} from "./ribbonCore";

export function RibbonCropDialog({game,storageKey,close}:{game:LibraryGame;storageKey:string;close:()=>void}){
 const [crop,setCrop]=useState<StripCrop>(()=>readCrop(storageKey));
 const [auto,setAuto]=useState(50);
 const [error,setError]=useState(false);
 const save=()=>{if(saveCrop(storageKey,crop))close();else setError(true);};
 return <ConfirmModal strTitle="Ribbon · Adjust crop" strOKButtonText="Save" strCancelButtonText="Cancel" onOK={save} onCancel={close} bDisableBackgroundDismiss>
  <div style={{display:"flex",alignItems:"center",gap:"3vw"}}>
   <div style={{height:"31vh",aspectRatio:"0.255",overflow:"hidden",flex:"none",borderRadius:5}}>
    <StripArt game={game} crop={crop} onAuto={setAuto}/>
   </div>
   <div style={{flex:1,minWidth:0}}>
    <strong>{game.title}</strong>
    <ToggleField label="Use hero instead of cover" checked={crop.hero} onChange={hero=>setCrop({hero,x:null})}/>
    <ToggleField label="Automatic crop" checked={crop.x===null} onChange={enabled=>setCrop({...crop,x:enabled?null:auto})}/>
    <SliderField label="Horizontal position" value={crop.x??auto} min={0} max={100} step={1} showValue valueSuffix="%" onChange={x=>setCrop({...crop,x})}/>
    {error&&<div role="alert">Could not save this crop on the device.</div>}
   </div>
  </div>
 </ConfirmModal>;
}
