import {ClassicLayout} from "./ClassicLayout";
import {classicNavigation} from "./classicNavigation";
import {classicGeometry} from "./classicGeometry";
import type {ComponentType} from "react";
import type {HomeLayoutProps} from "./homeLayoutTypes";
import type {HomeLayoutNavigation,HomeLayoutGeometry} from "./homeLayoutNavigation";

export type HomeLayoutDefinition={
 view:ComponentType<HomeLayoutProps>;
 navigation:HomeLayoutNavigation;
 geometry:HomeLayoutGeometry;
};

// Register view, navigation and measurements together. Unknown IDs fall back
// to the complete Classic definition, not to an unrelated navigation map.
export const classicLayout={view:ClassicLayout,navigation:classicNavigation,geometry:classicGeometry} satisfies HomeLayoutDefinition;
const layouts={classic:classicLayout} satisfies Record<string,HomeLayoutDefinition>;
export type HomeLayoutId=keyof typeof layouts;
export const DEFAULT_HOME_LAYOUT:HomeLayoutId="classic";
export function resolveHomeLayout(id:string):HomeLayoutDefinition{
 return Object.prototype.hasOwnProperty.call(layouts,id)?layouts[id as HomeLayoutId]:layouts[DEFAULT_HOME_LAYOUT];
}
