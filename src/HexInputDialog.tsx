import {useState} from "react";
import {ConfirmModal,TextField} from "@decky/ui";
import {normalizeHex} from "./clipboard";
// Native Steam TextField makes the SteamOS on-screen keyboard available.
export function HexInputDialog({initial,onApply,onCancel}:{initial:string;onApply:(value:string)=>void;onCancel:()=>void}){
 const [value,setValue]=useState(initial.toUpperCase());
 const valid=normalizeHex(value);
 return <ConfirmModal strTitle="HEX color" strOKButtonText="Apply" bOKDisabled={!valid} bDisableBackgroundDismiss onOK={()=>{if(valid)onApply(valid);}} onCancel={onCancel}>
  <TextField focusOnMount aria-label="HEX color" value={value} onChange={e=>setValue(e.currentTarget.value)} placeholder="#E52561" description={valid?"Enter 6 hexadecimal digits (with or without #).":"Enter a valid six-digit HEX color."}/>
 </ConfirmModal>;
}
