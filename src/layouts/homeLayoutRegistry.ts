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
 css:string;
 view:ComponentType<HomeLayoutProps>;
 navigation:HomeLayoutNavigation;
 geometry:HomeLayoutGeometry;
 preview:ComponentType<AppearancePreviewProps>;
};

// Register view, navigation and measurements together. Unknown IDs fall back
// to the complete Classic definition, not to an unrelated navigation map.
export const classicLayout={view:ClassicLayout,navigation:classicNavigation,geometry:classicGeometry,preview:ClassicAppearancePreview,label:"Classic",css:""} satisfies HomeLayoutDefinition;
export const showcaseLayout={view:ShowcaseLayout,navigation:showcaseNavigation,geometry:showcaseGeometry,preview:ShowcaseAppearancePreview,label:"Showcase",css:SHOWCASE_CSS} satisfies HomeLayoutDefinition;
const layouts={classic:classicLayout,showcase:showcaseLayout} satisfies Record<string,HomeLayoutDefinition>;
export type HomeLayoutId=keyof typeof layouts;
export const DEFAULT_HOME_LAYOUT:HomeLayoutId="classic";
export const HOME_LAYOUT_IDS=Object.keys(layouts) as HomeLayoutId[];
export function normalizeHomeLayoutId(id:unknown):HomeLayoutId{
 return registeredLayoutId(HOME_LAYOUT_IDS,DEFAULT_HOME_LAYOUT,id);
}
export function resolveHomeLayout(id:unknown):HomeLayoutDefinition{
 return layouts[normalizeHomeLayoutId(id)];
}
