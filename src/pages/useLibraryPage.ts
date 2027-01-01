import {useEffect,useMemo,useRef,useState,type PointerEvent as RailEvent} from "react";
import {useGridInfo} from "../GridInfo";
import {sortForTab,sortDraft,sortRowIndex,SORT_OPTIONS,type HomeSort} from "../homeSort";
import {alphabetLetters,letterAtRailPosition,nearestPopulatedLetter,firstGameByLetter,alphabetPreviewLetter} from "../libraryAlphabet";
import {gridRowsInView,gridRowScrollTarget} from "../libraryViewport";
import {gamesForLibraryTab,type LibraryTab} from "../libraryTabs";
import {getActiveUserId,type LibraryGame} from "../steam";
import type {Point} from "../navigation";

type Props={games:LibraryGame[];currentTab:LibraryTab;library:boolean;grid:boolean;overlayOpen:boolean;focus:Point;request:Point|null;setRequest:(point:Point|null)=>void};

// Kept mounted by Home so switching pages does not discard selection, sort or scroll state.
export function useLibraryPage({games,currentTab,library,grid,overlayOpen,focus,request,setRequest}:Props){
 const account=getActiveUserId();
 const readOrders=()=>{try{const raw=JSON.parse(localStorage.getItem("morph.library.sort."+account)||"{}");return Object.fromEntries(Object.entries(raw).filter(([k,v])=>k.length<80&&SORT_OPTIONS.some(o=>o.id===v))) as Record<string,HomeSort>}catch{return {}}};
 const [orders,setOrders]=useState<Record<string,HomeSort>>(readOrders),[availabilityIndex,setAvailability]=useState(0);
 useEffect(()=>setOrders(readOrders()),[account]);
 const [libraryId,setLibraryId]=useState<number>();
 const [topRow,setTopRow]=useState(0);
 const [rowsInView,setRowsInView]=useState(5);
 const scroll=useRef<HTMLDivElement>(null);
 const sort=sortForTab({id:currentTab.id,title:currentTab.title},orders);
 const alphabet=alphabetLetters(sort==="alphabetical-desc");
 const [query,setQuery]=useState("");
 const matches=useMemo(()=>library?(query?games.filter(g=>g.title.toLocaleLowerCase().includes(query.toLocaleLowerCase())):gamesForLibraryTab(currentTab,games).games).filter(g=>availabilityIndex===0||(availabilityIndex===1?g.installed:!g.installed)):[],[games,library,currentTab,availabilityIndex,query]);
 const {ordered:list,notice}=useGridInfo(matches,sort,grid,topRow,rowsInView);
 const [sortOrigin,setSortOrigin]=useState<Point|null>(null);
 const [draft,setDraft]=useState(()=>sortDraft(sort));
 const showSort=(origin:Point={zone:"tools",index:1})=>{
  setDraft(sortDraft(sort));
  setSortOrigin(origin);
  setRequest({zone:"sort",index:sortRowIndex(sort)});
 };
 const closeSort=()=>{
  setSortOrigin(null);
  setRequest(sortOrigin??{zone:"tools",index:1});
 };
 const chooseSort=(id:HomeSort)=>{
  if(id===sort){closeSort();return;}
  setSortOrigin(null);
  setOrders(old=>{const next={...old,[currentTab.id]:id};try{if(account)localStorage.setItem("morph.library.sort."+account,JSON.stringify(next))}catch{}return next});
  setLibraryId(undefined);setTopRow(0);
  if(scroll.current)scroll.current.scrollTop=0;
  setRequest({zone:"cover",index:0});
 };
 const cursor=Math.max(0,list.findIndex(g=>g.id===libraryId));
 const targets=useMemo(()=>firstGameByLetter(list),[list]);
 const starts=useMemo(()=>{
  const map=new Map<number,number>();
  if(sort.startsWith("alphabetical"))alphabet.forEach((letter,i)=>{
   const index=targets.get(letter);if(index!==undefined)map.set(i,index);
  });
  return map;
 },[targets,sort]);
 const drag=useRef<number|null>(null);
 const [preview,setPreview]=useState<string|null>(null);
 const alphabetEnabled=grid&&starts.size>0&&!overlayOpen&&!sortOrigin;
 const alphabetLetter=alphabetPreviewLetter(alphabetEnabled,preview,focus.zone==="letter"?focus.index:null,alphabet,starts,request?.zone==="cover");
 const [lastAlphabetLetter,setLastAlphabetLetter]=useState("");
 useEffect(()=>{if(alphabetLetter!==null)setLastAlphabetLetter(alphabetLetter);},[alphabetLetter]);
 useEffect(()=>{if(!alphabetEnabled){drag.current=null;setPreview(null);}},[alphabetEnabled]);
 function scrub(e:RailEvent<HTMLDivElement>,finish=false){
  if(e.pointerId!==drag.current)return;
  e.preventDefault();e.stopPropagation();
  const box=e.currentTarget.getBoundingClientRect();
  const letter=letterAtRailPosition(e.clientY,box.top,box.height,alphabet);
  const target=letter&&nearestPopulatedLetter(letter,alphabet,targets);
  if(!finish){setPreview(target);return;}
  drag.current=null;setPreview(null);
  if(target)jump(targets.get(target)!);
 }
 const jump=(index:number)=>{
  setLibraryId(list[index]?.id);setTopRow(Math.floor(index/7));setRequest({zone:"cover",index});
 };
 const rowHeight=(el:HTMLElement)=>el.querySelector(".morph-grid-row")?.getBoundingClientRect().height||0;
 const fadeHeight=(el:HTMLElement)=>parseFloat(getComputedStyle(el).scrollPaddingBottom)||0;
 function revealCard(index:number){
  const el=scroll.current;if(!el)return;
  const step=rowHeight(el);
  if(step<=0)return;
  const from=el.scrollTop;
  el.scrollTop=gridRowScrollTarget(Math.floor(index/7),step,el.scrollTop,el.clientHeight,fadeHeight(el));
  const delta=el.scrollTop-from,spacer=el.firstElementChild;
  if(el.hasAttribute("data-motion-row")&&spacer&&delta&&Math.abs(delta)<=el.clientHeight){
   spacer.getAnimations().filter(a=>a.id==="morph-grid-scroll").forEach(a=>a.cancel());
   spacer.animate([{translate:"0 "+delta+"px"},{translate:"0 0"}],{id:"morph-grid-scroll",duration:parseFloat(el.style.getPropertyValue("--motion-duration")),easing:el.style.getPropertyValue("--motion-ease")});
  }
 }
 useEffect(()=>{
  if(!grid||!scroll.current)return;
  const el=scroll.current;
  const measure=()=>{
   const step=rowHeight(el);if(step<=0||el.clientHeight<=0)return;
   setRowsInView(gridRowsInView(step,el.clientHeight));
   setTopRow(Math.max(0,Math.floor((el.scrollTop+.5)/step)));
  };
  const observer=new ResizeObserver(measure);
  observer.observe(el);
  const spacer=el.querySelector(".morph-grid-spacer");if(spacer)observer.observe(spacer);
  measure();return()=>observer.disconnect();
 },[grid,list.length]);
 return {availabilityIndex,setAvailability,libraryId,setLibraryId,topRow,setTopRow,rowsInView,scroll,sort,alphabet,query,setQuery,list,notice,sortOrigin,setSortOrigin,draft,setDraft,showSort,closeSort,chooseSort,cursor,starts,drag,setPreview,alphabetLetter,lastAlphabetLetter,scrub,jump,rowHeight,revealCard};
}
export type LibraryPageModel=ReturnType<typeof useLibraryPage>;
