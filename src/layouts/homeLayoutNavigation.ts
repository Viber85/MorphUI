import type {Counts,Direction,Point} from "../navigation";

// Data only: the host owns selection, game lists, focus and native input.
// A layout defines the points it renders and how they are connected.
export type HomeNavigationState={
 shared:Pick<Counts,"rail"|"filter"|"status"|"tools"|"letter"|"sort">;
 visibleCount:number;
 selectedIndex:number;
 activeFilter:number;
 library:boolean;
 hasSelection:boolean;
 mediaCount?:number;
 hasTransfer:boolean;
};

export type HomeTabFocus={point:Point;selectFirst:boolean};

// State is instance-local and committed only after native Steam focus succeeds.
export type HomeNavigationMemory=Point|null;
export type HomeLayoutNavigation={
 move:(point:Point,direction:Direction,state:HomeNavigationState,root:HTMLElement|null,memory:HomeNavigationMemory)=>Point|null;
 afterMove:(memory:HomeNavigationMemory,from:Point,to:Point)=>HomeNavigationMemory;
 preferred:(state:HomeNavigationState)=>Point;
 restore:(requested:Point,state:HomeNavigationState)=>Point;
 transferEntry:(state:HomeNavigationState)=>Point;
 transferReturn:(state:HomeNavigationState)=>Point;
 tabChange:(from:Point,tab:number,hasGame:boolean)=>HomeTabFocus|null;
};

export type HomeLayoutMode={library:boolean;grid:boolean;fitTabs?:boolean};
type Cleanup=void|(()=>void);

// All DOM measurements and view-specific scrolling are scoped to this host.
export type HomeLayoutGeometry={
 markSelectionMoving:(root:HTMLElement|null)=>void;
 observeSelection:(root:HTMLElement|null)=>Cleanup;
 observeTitle:(title:HTMLElement|null)=>Cleanup;
 observeHeader:(root:HTMLElement|null,mode:HomeLayoutMode)=>Cleanup;
 revealFocus:(node:HTMLElement,point:Point)=>void;
};
