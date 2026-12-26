# MorphUI
Experimental Decky plugin replacing only Steam Home. Enable from Decky after installation. Disable other Home replacements first (including Game Library). Native QAM, Steam menu, library/details and session stay unchanged. No global CSS.
Install: Decky Developer mode > Install Plugin from URL, use the ZIP from GitHub Releases. Updates use Decky's installer and release digest; older ZIPs can be installed manually from Releases. Settings remain in the Decky settings directory.
Press Y or select Sort for the MorphUI side panel. Move up/down between criteria and left/right between directions. The red check marks the applied choice. A applies, B cancels.
Library shows the active tab count and a fading preview of the next row. Focus moves the selected cover fully into view.
Library cards use equal row and column gaps. The lower edge of each cover shows HLTB Main + Extras and disk space (≈ marks a Store estimate). Use Y or Sort for 17 ordering options. On alphabetical tabs touch or drag the index and release to jump. Missing provider values appear as a dash.
Library and See all open a seven-column grid. Use L1/R1 for tabs, Filter for installation status and Sort for name, last played or playtime. Move right to the alphabetical index and confirm a letter to jump. A opens game details and B returns. Non-Steam shortcuts open Steam details. GOG integration is unavailable.
Version 0.1.31 adds full-width screenshots with inset arrows and shaded edges. Install opens Steam’s install dialog from Home. Press A or Down on a downloading cover to pause or resume. Move right to cancel with confirmation. For updates and uncertain installs, cancellation only removes the queue entry. Steam supplies progress, speed, remaining time and byte counts when available. Hardware testing required.

Development: [Home layout architecture](docs/home-layout-architecture.md) describes the incremental refactor and requirements for future layouts.
