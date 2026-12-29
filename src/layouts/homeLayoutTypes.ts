import type {ReactNode,RefObject} from "react";
import type {LayoutAppearance} from "../appearanceCore";
import type {Point} from "../navigation";
import type {LibraryGame} from "../steam";
import type {GameDownloadSnapshot} from "../useSteamDownloads";
import type {useMetadata} from "../metadata";
import type {useInstall} from "../DownloadCard";

// A layout places controls and declares their focus points. The host owns focus,
// state, provider requests and launch/install actions.
export type LayoutControl=(point:Point,children:ReactNode,activate:()=>void,label:string,extra?:string,onFocus?:()=>void)=>ReactNode;

export type HomeCarouselProps={
 visible:readonly LibraryGame[];
 cardShape:LayoutAppearance["cardShape"];
 selectedIndex:number;
 downloads:ReadonlyMap<number,GameDownloadSnapshot>;
 control:LayoutControl;
 transfer:Pick<ReturnType<typeof useInstall>,"resumable"|"toggle"|"cancel">;
 library:boolean;
 activateGame:(game:LibraryGame,index:number)=>void;
 selectGame:(game:LibraryGame)=>void;
 openLibrary:()=>void;
};

export type HomeDetailProps={
 selected:LibraryGame;
 detailGame:LibraryGame|undefined;
 title:RefObject<HTMLHeadingElement|null>;
 control:LayoutControl;
 meta:ReturnType<typeof useMetadata>;
 externalLabel:string;
 install:Pick<ReturnType<typeof useInstall>,"mode"|"label">;
 hasTransfer:boolean;
 gogSpace:string;
 space:string;
 playtime:string;
 images:readonly string[];
 media:number;
 primaryAction:()=>void;
 controllerAction:()=>void;
 gameOptions:()=>void;
 storePage:()=>void;
 hltbAction:()=>void;
 mediaStep:(delta:number)=>void;
 openScreenshot?:(index:number)=>void;
 mediaLibrary:()=>void;
};

export type HomeLayoutProps={
 carousel:HomeCarouselProps;
 details?:HomeDetailProps;
};
