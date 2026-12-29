import type {CSSProperties} from "react";
import type {LayoutAppearance} from "../appearanceCore";

// Keep the full poster in Poster mode. Square favors the upper part of
// the cover, while Wide centers the landscape artwork inside the frame.
export const cardFit={
 default:undefined,
 poster:{objectFit:"contain",objectPosition:"center"},
 square:{objectFit:"cover",objectPosition:"50% 35%"},
 wide:{objectFit:"cover",objectPosition:"center"}
} satisfies Record<LayoutAppearance["cardShape"],CSSProperties|undefined>;
