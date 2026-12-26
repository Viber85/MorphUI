# Home layout architecture (phase 2, v0.2.31)

The current Classic Home stays the default. The release intentionally does not introduce another layout, change the existing appearance, migrate settings, or change the Steam routes.

## Composition

- `src/Home.tsx` remains the controller and application shell. It owns selected game, current screen, tabs, account, provider services, metadata, transfers, focus, native Steam routes and dialogs. It retains cross-page routing and the native Steam gamepad/touch bridge; page-local state belongs to the page hooks.
- `src/pages/useLibraryPage.ts` owns Library sorting, filtering, selection, grid measurement and alphabet navigation. `LibraryPage.tsx` renders the existing grid with host focus controls.
- `src/pages/useCompletedPage.tsx` owns archive/picker state, batch saves, dialogs, alphabet navigation and backfills; `CompletedGamesPage.tsx` renders both modes. The archive store remains shared with Activity.
- `src/pages/useDownloadsPage.ts` supplies one shared Steam/GOG/Epic transfer model, tray state and disk polling; `DownloadsPage.tsx` renders its rows. All three hooks are mounted unconditionally in the host, so changing routes neither resets page state nor duplicates subscriptions.
- `src/layouts/homeLayoutRegistry.ts` registers the Classic presentation and resolves unknown IDs to Classic. The host currently uses the default ID only. No persisted layout switching yet.
- `src/layouts/homeLayoutTypes.ts` defines the typed view contract: carousel data and actions, selected game detail data and actions, plus a shared focus control renderer. A layout consumes data instead of starting subscriptions or calling providers.
- `src/layouts/ClassicLayout.tsx` composes the existing carousel and game detail sections. Existing DOM classes, labels, zone IDs, item indices and title ref are retained. The non-grid Library detail screen uses the same presentation as before.
- `src/components/` holds reusable artwork, source indicator, download row, search field, navigation rail and system status bar. Shared controls receive host callbacks rather than creating duplicate launch or navigation logic.
- `src/core/homeLaunchActions.ts` holds the launch dispatch policy with injected host ports. Steam, Epic and GOG still use their existing services. `src/core/deviceStatus.ts` contains the unchanged system status polling and avatar lookup.
- `src/styles/` holds the original CSS fragments in cascade order. `src/homeStyle.ts` stitches them into a single scoped stylesheet. The assembled CSS is byte-for-byte identical to v0.2.29. The Classic-specific rules and shared theme/preview geometry are not yet entirely isolated from each other.

## Adding another layout

Keep provider calls and subscription lifecycles in the host/core, not in presentation modules. Keep shared actions and theme values consistent between actual UI and previews. Introduce a new layout id only when its own layout navigation and preview geometry are implemented and tested. Do not copy the Home controller or start a second set of downloads, artwork or playtime subscriptions for each layout.

The existing focus zones, input handling and carousel measurements are still based on Classic geometry. The next phase should define a layout-aware navigation/measurement adapter and further separate cross-page focus dispatch. For layout-specific settings, maintain backward-compatible defaults and separate global preferences from per-layout geometry; migrate only when layout selection is introduced.

## Regression checks

Run `npm test`, `npm run typecheck`, `npm run build` and `python -m unittest discover -s tests -v`. Verify gamepad and touch focus, Steam/foreign-provider launch and transfers, Appearance preview and real UI, Library detail/carousel switching, Activity and Completed Games on actual handheld hardware before treating a refactor as fully verified.
