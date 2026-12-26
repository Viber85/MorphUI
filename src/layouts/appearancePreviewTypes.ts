import type {ReactNode} from "react";
import type {Appearance} from "../appearanceCore";
import type {LibraryGame} from "../steam";
export type AppearancePreviewProps={
 draft:Appearance;games:LibraryGame[];mediaImage?:string;art:(game:LibraryGame)=>ReactNode;
 view:"home"|"library";setView:(view:"home"|"library")=>void;
 button:(index:number,children:ReactNode,action:()=>void,label:string,extra?:string)=>ReactNode;
};
