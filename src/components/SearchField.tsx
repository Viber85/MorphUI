import {useState} from "react";
import {TextField} from "@decky/ui";
export function SearchField({initial,change}:{initial:string;change:(v:string)=>void}){
 const [value,setValue]=useState(initial);
 return <TextField autoFocus aria-label="Search games" placeholder="Search all games" value={value}
  onChange={e=>{setValue(e.target.value);change(e.target.value);}}/>;
}
