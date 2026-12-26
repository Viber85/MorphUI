// Keep the legacy cascade order. Classic geometry is scoped to Classic/Library.
// Additional layout styles must be scoped to their registered ID.
import {SHELL_BASE} from "./styles/shellBase.ts";
import {CLASSIC_CONTENT} from "./styles/classicContent.ts";
import {SHELL_SUPPLEMENT} from "./styles/shellSupplement.ts";
import {LIBRARY_AND_INTEGRATIONS} from "./styles/libraryAndIntegrations.ts";
import {TAB_MANAGER} from "./styles/tabManager.ts";
import {THEME_AND_GEOMETRY} from "./styles/themeAndGeometry.ts";
import {COMPLETED_BASE} from "./styles/completedBase.ts";
import {ACTIVITY} from "./styles/activity.ts";
import {COMPLETED} from "./styles/completed.ts";
import {APPEARANCE} from "./styles/appearance.ts";

export const HOME_CSS=[SHELL_BASE,CLASSIC_CONTENT,SHELL_SUPPLEMENT,LIBRARY_AND_INTEGRATIONS,TAB_MANAGER,THEME_AND_GEOMETRY,COMPLETED_BASE,ACTIVITY,COMPLETED,APPEARANCE].join("");
