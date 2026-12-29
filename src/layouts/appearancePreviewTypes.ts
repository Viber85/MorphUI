import type {AchievementSummary} from "../components/RecentAchievements";
import type {ReactNode} from "react";
import type {Appearance} from "../appearanceCore";
import type {LibraryGame} from "../steam";
export type PreviewGameDetails={gameId:number;actionLabel:string;description?:string;times?:string[];achievements?:AchievementSummary};
export type AppearancePreviewProps={
 draft:Appearance;secondaryFocus?:boolean;playFocus?:boolean;homeGames?:readonly LibraryGame[];games:LibraryGame[];mediaImage?:string;mediaImages?:readonly string[];previewDetails?:PreviewGameDetails;art:(game:LibraryGame,shape:Appearance["cardShape"])=>ReactNode;
 view:"home"|"library";setView:(view:"home"|"library")=>void;
 button:(index:number,children:ReactNode,action:()=>void,label:string,extra?:string)=>ReactNode;
};
