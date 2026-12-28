# Home layout architecture (phase 4, v0.2.33)

The current Classic Home stays the default. The release intentionally does not introduce another layout, change the existing appearance, migrate settings, or change the Steam routes.

## Composition

- `src/Home.tsx` remains the controller and application shell. It owns selected game, current screen, tabs, account, provider services, metadata, transfers, focus, native Steam routes and dialogs. It retains cross-page routing and the native Steam gamepad/touch bridge; page-local state belongs to the page hooks.
- `src/pages/useLibraryPage.ts` owns Library sorting, filtering, selection, grid measurement and alphabet navigation. `LibraryPage.tsx` renders the existing grid with host focus controls.
- `src/pages/useCompletedPage.tsx` owns archive/picker state, batch saves, dialogs, alphabet navigation and backfills; `CompletedGamesPage.tsx` renders both modes. The archive store remains shared with Activity.
- `src/pages/useDownloadsPage.ts` supplies one shared Steam/GOG/Epic transfer model, tray state and disk polling; `DownloadsPage.tsx` renders its rows. All three hooks are mounted unconditionally in the host, so changing routes neither resets page state nor duplicates subscriptions.
- `src/layouts/homeLayoutRegistry.ts` registers a single definition (view, navigation, geometry) for Classic and resolves unknown IDs to that complete definition. The host currently uses the default ID only. No persisted layout switching yet.
- `src/layouts/homeLayoutTypes.ts` defines the typed view contract: carousel data and actions, selected game detail data and actions, plus a shared focus control renderer. A layout consumes data instead of starting subscriptions or calling providers.
- `src/layouts/homeLayoutNavigation.ts` defines the typed navigation and geometry ports. The host supplies logical points, visible game counts, the active tab and selection; the adapter owns its zone transitions, preferred/restore targets, transfer controls, tab-change focus and scoped measurements.
- `src/layouts/classicNavigation.ts` delegates four-way transitions to the existing Classic map, measures actual visible cover/status bounds, and keeps the See all round-trip behavior. The host commits adapter memory only when native Steam focus succeeds; memory is per adapter, per Home instance.
- `src/layouts/classicGeometry.ts` owns the original carousel reveal, title animation, header measurement and focus visibility. Each observer returns its existing cleanup.
- `src/core/pageNavigation.ts` owns independent grid virtualization, Downloads and Morph integration transitions. Library grid/detail use Classic regardless of the Home layout; overlay focus restoration uses the shared Classic policy rather than the active Home adapter.
- `src/layouts/ClassicLayout.tsx` composes the existing carousel and game detail sections. Existing DOM classes, labels, zone IDs, item indices and title ref are retained. The non-grid Library detail screen uses the same presentation as before.
- `src/components/` holds reusable artwork, source indicator, download row, search field, navigation rail and system status bar. Shared controls receive host callbacks rather than creating duplicate launch or navigation logic.
- `src/core/homeLaunchActions.ts` holds the launch dispatch policy with injected host ports. Steam, Epic and GOG still use their existing services. `src/core/deviceStatus.ts` contains the unchanged system status polling and avatar lookup.
- `src/styles/` holds the original CSS fragments in cascade order. `src/homeStyle.ts` stitches them into a single scoped stylesheet. The assembled CSS is byte-for-byte identical to v0.2.29. The Classic-specific rules and shared theme/preview geometry are not yet entirely isolated from each other.

## Adding another layout

Keep provider calls and subscription lifecycles in the host/core, not in presentation modules. Keep shared actions and theme values consistent between actual UI and previews. Introduce a new layout id only when its own layout navigation and preview geometry are implemented and tested. Do not copy the Home controller or start a second set of downloads, artwork or playtime subscriptions for each layout.

New layouts must implement the view, navigation and geometry contracts together. Keep logical zones (cover indices map to game indices; action/transfer indices identify shared controls) consistent with host activation; visual placement and direction transitions are layout-specific. Use the existing native focus bridge, not browser focus or a new listener per layout. Shared pages take priority over Home navigation. The Home return request uses cover index -1 as a semantic selection-restoration request.

Next: separate layout-specific style/preview geometry from shared appearance tokens, add a backward-compatible persisted layout choice only alongside the first additional layout, and test preview/live parity. Do not copy launch logic, providers or shared page navigation into a new layout.

## Regression checks

Run `npm test`, `npm run typecheck`, `npm run build` and `python -m unittest discover -s tests -v`. Verify gamepad and touch focus, Steam/foreign-provider launch and transfers, Appearance preview and real UI, Library detail/carousel switching, Activity and Completed Games on actual handheld hardware before treating a refactor as fully verified.

## Appearance and preview

`src/appearanceCore.ts` separates global colors/menu focus from layout geometry (card size, shape, spacing, radius and outline widths). Both live and preview use the same style function. Classic preview is registered with its view and navigation in the layout registry; it retains the existing miniature and control IDs, not a second interactive Home controller. CSS cascade is unchanged.

Classic retains the existing flat appearance.json settings, including legacy cardGap fallback; no destructive migration is required. The optional layoutGeometry map stores geometry for additional validated layout IDs. A layout save updates shared colors/menu focus without overwriting other geometry. Existing get/save calls without an ID still address Classic. No alternate layout is selectable yet; introducing one requires wiring the selected ID, separate Library geometry and its preview, and testing on hardware.

## Phase 5 (v0.2.34)

Home now resolves its registered layout from an independently persisted `home-layout.json` selection. Missing or unknown IDs resolve to Classic; only registered layouts can be selected in the editor. The chooser is hidden until a complete second layout is registered. The host still owns all provider operations, and Library routes retain Classic navigation, presentation and geometry. Shared global appearance tokens remain global; Classic geometry remains the Library baseline. Layout profile loads, previews and saves are generation-guarded against late responses. Classic layout geometry selectors are scoped to the Classic route and its preview, with no added selector specificity. New definitions supply their own scoped CSS and preview. No alternate visual design is shipped in this release.

## Phase 6 (v0.2.35)
Showcase arranges the shared game metadata and actions above a compact lower cover strip, with a persistent right-hand playtime/achievements and media column. It uses its own four-direction navigation table, shared native focus and carousel reveal, and scoped style and miniature preview. Appearance now has a staged visual choice: selecting a card loads its own profile, changing the preview without saving; Apply persists the selected profile then the Home layout ID. Cancel discards unapplied drafts. Global color changes remain common, and the Library preview and live grid retain Classic geometry. Unapplied geometry can be revisited while the editor is open; only the selected layout's geometry is saved when Apply is pressed.

## Phase 7 (v0.2.36): Showcase reference correction
The approved Showcase reference uses title/actions and a large screenshot viewer side-by-side at the top, a single full-width HLTB/Achievements band below, and a full-width carousel at the bottom. The live view and Appearance miniature now share the same named grid areas and row proportions. The carousel size and spacing settings adjust the reserved cover row instead of overlapping the stats band. The navigation adapter follows the new visual ordering. Existing Classic presentation, shared controls, provider logic and saved layout profiles are unchanged.

### Shared panel/media appearance (v0.2.37)
The HLTB/Achievements panel color and opacity and screenshot outline color and width are global, not layout geometry. Reuse the shared `.morph-metrics` and `.morph-media-frame` classes in future layouts (already used by ClassicGameDetails); their styles live in themeAndGeometry.ts. Layouts may set `--morph-stats-default` for their own default surface. A default opacity retains the layout's existing background; explicit 0–100% changes only the background alpha. An unset color inherits the surface theme. Screenshot outline width is 0–6 px, with 0 disabling it. Preview components use the same CSS tokens; no per-layout persistence or provider requests are needed.

### Data (v0.2.38)
The third registered Home layout uses the existing ten-game-per-tab list and a real See all control as the last item. The active card grows to 1.3 times the compact width with a 220 ms transition and contains the existing Play/Install action, game options, provider/installation status, playtime and achievements. Inactive cards contain only artwork and title. The shared game details render below, with the controller and store controls and the HLTB/media panels. Active transfers reuse DownloadCard and its existing pause/resume/cancel controls.

Data uses a dedicated focus map and geometry adapter. The scroll anchor is the selected card's start, clamped to the viewport's true scroll maximum, including See all. Near the end the viewport stops moving and the last cards receive focus at their own positions. Swipes select logical items without wrapping; tapping a compact card selects it. B from the Library opened via Data's See all restores See all. X opens the existing options for the selected game. The same shared appearance tokens style all panels and outlines; the shape control applies to the compact card while the expanded card reserves room for its information and actions. The preview uses the same Data card components and CSS and the same Classic Library miniature. No provider or settings schema migration is required.

### Data polish (v0.2.39)
Data uses the same original cover candidates and SteamGridDB cover fallback as Classic, never the hero. Cover images are contained so their title artwork is not cropped. The active card now groups the primary action, controller settings and game options in one row. The lower panel has inset dividers, larger typography and spacing, a separate achievements area and the original store, HLTB and media controls. Its Appearance miniature shares the updated components and styles. The Data focus map follows the three card actions while keeping all lower controls and active transfer actions reachable.

### Data cover and focus polish (v0.2.40)
Original portrait covers now fill their artwork frames with aspect-preserving cropping, biased upward to retain title artwork. A short functional scrim blends into the configured card surface above the name. The two secondary card actions share a single accent border when focused, suppressing the redundant outline and shadow. The achievements section keeps its spacing but has no horizontal divider. The same geometry and cover styles apply in Appearance; no changes to navigation or cover selection.

### Appearance accordion (v0.2.41)
Appearance exposes one expanded category at a time: Home layout, Colors, Game cards, Panels & media, and Menus. A separate directional graph contains only rendered controls and uses stable category IDs and registry-based layout IDs, so adding a layout does not collide with existing color or picker controls. The left column scrolls independently while the live preview remains visible. Layout entries use passive scaled instances of the registered preview components with actual library artwork and a short description, an active checkmark, and accent selection. Browsing stages a layout, reloads its geometry using the existing request-generation guard, and keeps shared unsaved colors; Apply is still the only persistent layout change. Option focus updates contextual help. Y or Expand preview enlarges the selected preview; B restores the editor before closing. Existing palette tools and layout-specific/global settings are retained.

### Shared panel and secondary button appearance (v0.2.42)
The global `statsColor` / `statsOpacity` tokens now tint the whole Classic/Data
details panel (only the stats band in Showcase). Apply this background once on
the enclosing panel; child columns stay transparent. New global
`detailOutline` / `detailOutlineWidth` control that enclosing panel and
`buttonOutline` / `buttonOutlineWidth` control secondary Morph control focus,
independently of menu, card and primary game action styles. Future layouts use
the same background and border tokens. Native Steam/Decky UI is not restyled.

### Data full-screen artwork (v0.2.43)
Data uses the entire Home viewport for the hero (cover fit, centered), behind
the rail, card carousel and details panel. The Classic mask and readability
scrim are shared; Data's Appearance thumbnail and live preview use the same
geometry and real hero candidates in an isolated stacking context.

### Focus-only carousel outlines (v0.2.44)
All Home layouts use the shared `morph-carousel-card` wrapper and
`morph-carousel-card-hit` cover target. Only real cover focus (not selection
or a nested button) draws the configured card outline. An idle card has no
border. The miniature uses `morph-preview-card-focus` to simulate focus
independently of its expanded/selected geometry.

### Coverflow and Immersive (v0.2.46)

Both views use the current Home tab and the host's ordered list of up to ten games. Coverflow centers the visible group at each end. Use left and right to browse, down for Play and up for filters. Both layouts stop at See all after the last game. This control uses the next cover index and opens the corresponding Library tab. Back restores focus to See all. Immersive starts on Play. Move up to the pagination dots to change games, or swipe the hero. The three dots track a moving window within the tab. The rail still opens the full Library.

The timings area opens HowLongToBeat. Immersive keeps two focusable thumbnail slots. Left and right move through the screenshots, scrolling the strip at its edges. Swipe the strip to browse without switching games. A or a tap opens a full-screen view. Swipe or move left and right to browse, then press B or tap to return to the viewed thumbnail. Local Steam media and existing layout actions are unchanged. The two views share their rendering and constraints with Appearance. Both use the orange reference accent when no custom accent is configured. Custom colors take priority. Coverflow defaults to a 4 px focused outline and Immersive to a 3 px Play outline. Neither default overwrites saved widths.

## Ribbon

The live layout and Appearance preview share the same selector, artwork and metrics. The leading panel fits the Steam landscape capsule without cropping its wordmark. Custom landscape art takes priority over cached headers and store images. The capsule fills the available width from the top edge and blends into the action area. If no wide image loads, the panel uses the hero fallback. A shared three-column panel shows the title and description, achievement progress and playtimes in both preview and live views. In Appearance, X uses the same save action as Apply changes. Color and HEX dialogs keep control of their input.

Up to four narrow slots use portrait covers. The final slot after the last game opens Library. A small local canvas estimates a crop from upper-middle detail, falling back to center when pixels are inaccessible or the image is flat. It does not identify faces. X on the active game or a long touch on a cover opens the native crop editor. Users can select hero art or manually position a crop. Overrides are stored locally per account, provider and game. Saving the automatic portrait setting removes the override.

### Card skew (v0.2.50)
Card skew is a per-layout integer degree setting (-15 to +15), default 0. Home only defaults on; when disabled the active Home layout's angle is also applied to Library while its independent Classic size and spacing remain unchanged. Live and preview use the same style tokens. The outer card (and native focus outline) is sheared; art and controls are counter-sheared rather than stretched. Ribbon reserves clearance at the two ends of the carousel. Immersive has no cover cards, so it only exposes the existing Play settings. Existing profiles are normalized without destructive migration.

### What to Play (v0.2.51)
A shared page with compass rail route ID 8 (visually between Library and Completed) consumes the existing library, Completed Games, provider shortcut ledger and historical native Steam lifetime data. It does not duplicate provider listeners. Total lifetime and newer ledger/session values are maxima, never added twice. The recommender excludes known completed games, previously played titles above one hour, known non-game apps and locally dismissed titles; title duplicates are collapsed. Local scores use genre overlap and themes derived from actual public store descriptions, weighted by completed/favorite/played history. Missing metadata is explicitly a library pick, never an invented similarity. Public metadata is cached locally with TTL; bounded batches run only while the page is open, and Refresh indexes further titles. HLTB filters use verified main-story estimates, not missing values or Main + Extras. The existing native Steam and provider play/install flows are reused; X refreshes picks and B returns to the compass. Artwork and historical recommendations are based on the real device catalog, not the mockup examples.

### What to Play v0.2.52
Rank within each provider using the same evidence, then interleave Steam, GOG and Epic without inventing match scores. Keep currently displayed cards stable while their public metadata and HLTB times arrive. Retire the entire shown page at refresh and do not repeat until the eligible pool is exhausted; the last partial page can contain fewer than four. Restart the round only when necessary and notify the user. An independent store selector filters before title deduplication so owned GOG/Epic copies can be inspected even when Steam owns the same title. Show actual catalog counts. Every card has an explicit reason: matching source game and shared real themes, or discovery with missing/insufficient metadata clearly labeled. Metadata work alternates stores and prioritizes displayed picks; provider catalog data supplements Steam metadata without sending history or account credentials to external services.

### What to Play v0.2.53
Related mode is the default and contains only games with a verified meaningful overlap with played/completed history. Exclude generic labels (Action, Adventure, Indie, single-player, controller support, etc.) as sole evidence, normalize common tag synonyms, aggregate weighted matches from distinct played games, and name up to two actual source games in the reason. A single genuine match remains a single reason. Unplayed favorites are not history evidence. The separate Discover mode contains only candidates without a verified relation. Progress displays indexed history, and an empty Related page explains how to continue indexing instead of silently substituting arbitrary titles. Public Steam app tags are parsed from the store's actual tag anchors; the host curl fallback uses only constrained public Steam URLs. Previously indexed genres/themes remain usable while the cache is enriched. Source filters, full-cycle refresh, provider diversity and local history privacy remain intact.
