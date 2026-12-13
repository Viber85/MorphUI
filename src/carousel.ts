import type {LibraryGame} from "./steam";
import type {LibraryTab} from "./libraryTabs";
import {sortGames} from "./homeSort";

export const carouselOrders=[
 ["alphabetical","A–Z"],["alphabetical-desc","Z–A"],["recent","Recently played"],
 ["most-played","Most played"],["least-played","Least played"]
] as const;
export type CarouselOrder=typeof carouselOrders[number][0];
export const carouselOrder=(tab:LibraryTab):CarouselOrder=>
 tab.carouselSort??(tab.kind==="installed"?"recent":"alphabetical");

export function carouselGames(tab:LibraryTab,games:LibraryGame[]){
 return sortGames(games,carouselOrder(tab)).slice(0,10);
}
