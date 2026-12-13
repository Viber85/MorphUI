import type {LibraryGame} from "./steam";
import type {LibraryTab} from "./libraryTabs";
import {sortGames} from "./homeSort";

export const carouselOrders=[
 ["alphabetical","A–Z"],["alphabetical-desc","Z–A"],["recent","Recently played"],
 ["most-played","Most played"],["least-played","Least played"],["installed","Recently installed"]
] as const;
export type CarouselOrder=typeof carouselOrders[number][0];
export const carouselOrder=(tab:LibraryTab):CarouselOrder=>
 tab.carouselSort??(tab.kind==="installed"?"installed":"alphabetical");

export function carouselGames(tab:LibraryTab,games:LibraryGame[]){
 const order=carouselOrder(tab);
 if(order!=="installed")return sortGames(games,order).slice(0,10);
 // Stable sort preserves recent play order for missing or equal install times.
 const time=(g:LibraryGame)=>g.installed?(g.installedAt||0):-1;
 return sortGames(games,"recent").sort((a,b)=>time(b)-time(a)).slice(0,10);
}
