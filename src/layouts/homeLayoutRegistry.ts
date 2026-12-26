import {ClassicLayout} from "./ClassicLayout";
import type {ComponentType} from "react";
import type {HomeLayoutProps} from "./homeLayoutTypes";

// Additional layouts will register here once their navigation and preview
// definitions are ready. Keep Classic the fallback for unknown IDs.
const layouts={classic:ClassicLayout} satisfies Record<string,ComponentType<HomeLayoutProps>>;
export type HomeLayoutId=keyof typeof layouts;
export const DEFAULT_HOME_LAYOUT:HomeLayoutId="classic";
export function resolveHomeLayout(id:string):ComponentType<HomeLayoutProps>{
 return Object.prototype.hasOwnProperty.call(layouts,id)?layouts[id as HomeLayoutId]:layouts[DEFAULT_HOME_LAYOUT];
}
