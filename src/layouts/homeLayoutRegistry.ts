import {RIBBON_CSS} from "../styles/ribbon";
import {RibbonLayout,RibbonPreview,CoverflowLayout,CoverflowPreview,ImmersiveLayout,ImmersivePreview} from "./FeatureLayouts";
import {featureNavigation} from "./featureNavigation";
import {FEATURE_CSS} from "../styles/feature";
import {DataLayout} from "./DataLayout";
import {DataAppearancePreview} from "./DataAppearancePreview";
import {dataGeometry} from "./dataGeometry";
import {dataNavigation} from "./dataNavigation";
import {DATA_CSS} from "../styles/data";
import {ShowcaseLayout} from "./ShowcaseLayout";
import {ShowcaseAppearancePreview} from "./ShowcaseAppearancePreview";
import {showcaseGeometry} from "./showcaseGeometry";
import {showcaseNavigation} from "./showcaseNavigation";
import {SHOWCASE_CSS} from "../styles/showcase";
import {registeredLayoutId} from "./layoutSelectionCore";
import {ClassicAppearancePreview} from "./ClassicAppearancePreview";
import type {AppearancePreviewProps} from "./appearancePreviewTypes";
import {ClassicLayout} from "./ClassicLayout";
import {classicNavigation} from "./classicNavigation";
import {classicGeometry} from "./classicGeometry";
import type {ComponentType} from "react";
import type {HomeLayoutProps} from "./homeLayoutTypes";
import type {HomeLayoutNavigation,HomeLayoutGeometry} from "./homeLayoutNavigation";

export type HomeLayoutDefinition={
 label:string;
 description:string;
 css:string;
 view:ComponentType<HomeLayoutProps>;
 navigation:HomeLayoutNavigation;
 geometry:HomeLayoutGeometry;
 preview:ComponentType<AppearancePreviewProps>;
};

// Register view, navigation and measurements together. Unknown IDs fall back
// to the complete Classic definition, not to an unrelated navigation map.
export const classicLayout={view:ClassicLayout,navigation:classicNavigation,geometry:classicGeometry,preview:ClassicAppearancePreview,label:"Classic",description:"Cover carousel above game details.",css:""} satisfies HomeLayoutDefinition;
export const showcaseLayout={view:ShowcaseLayout,navigation:showcaseNavigation,geometry:showcaseGeometry,preview:ShowcaseAppearancePreview,label:"Showcase",description:"Large artwork and screenshots above the cover row.",css:SHOWCASE_CSS} satisfies HomeLayoutDefinition;
export const dataLayout={view:DataLayout,navigation:dataNavigation,geometry:dataGeometry,preview:DataAppearancePreview,label:"Data",description:"Expanded game card with quick actions and details below.",css:DATA_CSS} satisfies HomeLayoutDefinition;
// The fixed stages have no scrolling cover row or marquee title.
const featureGeometry:HomeLayoutGeometry={...classicGeometry,
 observeHeader:(root,mode)=>classicGeometry.observeHeader(root,{...mode,fitTabs:true}),
 observeSelection:()=>{},markSelectionMoving:()=>{},observeTitle:()=>{}};
const coverflowLayout={view:CoverflowLayout,navigation:featureNavigation(false),geometry:featureGeometry,preview:CoverflowPreview,label:"Coverflow",description:"Centered covers with game details and playtimes below.",css:FEATURE_CSS} satisfies HomeLayoutDefinition;
const immersiveLayout={view:ImmersiveLayout,navigation:featureNavigation(true),geometry:featureGeometry,preview:ImmersivePreview,label:"Immersive",description:"Panoramic artwork, screenshots and a playtime strip.",css:""} satisfies HomeLayoutDefinition;
const ribbonLayout={view:RibbonLayout,navigation:featureNavigation(false),geometry:featureGeometry,preview:RibbonPreview,label:"Ribbon",description:"A wide capsule with four narrow covers. Press X to adjust a cover.",css:RIBBON_CSS} satisfies HomeLayoutDefinition;
const layouts={classic:classicLayout,showcase:showcaseLayout,data:dataLayout,coverflow:coverflowLayout,immersive:immersiveLayout,ribbon:ribbonLayout} satisfies Record<string,HomeLayoutDefinition>;
export type HomeLayoutId=keyof typeof layouts;
export const DEFAULT_HOME_LAYOUT:HomeLayoutId="classic";
export const HOME_LAYOUT_IDS=Object.keys(layouts) as HomeLayoutId[];
export function normalizeHomeLayoutId(id:unknown):HomeLayoutId{
 return registeredLayoutId(HOME_LAYOUT_IDS,DEFAULT_HOME_LAYOUT,id);
}
export function resolveHomeLayout(id:unknown):HomeLayoutDefinition{
 return layouts[normalizeHomeLayoutId(id)];
}
