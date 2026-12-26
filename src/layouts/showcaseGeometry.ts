import {classicGeometry} from "./classicGeometry";
// Same strip and header measurements, distinct adapter identity so switching
// views rebinds observers to the new DOM nodes even when selection is unchanged.
export const showcaseGeometry={...classicGeometry};
