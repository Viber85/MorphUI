# Installation completion in MorphUI 0.1.86

A request from the install dialog starts a watcher scoped to the current Steam account, store and product. Closing the dialog leaves it active. Changing accounts or unloading the plugin stops it. A later session can still use Set up Play.

## Store checks

- Epic requires a successful downloader exit, an installed.json entry for the requested product and target directory, and a nonempty Windows executable inside that directory. DLC, preload and pending verification entries fail the check.
- GOG requires a successful downloader exit, a nonempty Windows executable outside common support folders and a completed account/product marker. This does not verify every file against checksums.
- Failed or cancelled jobs never request a Steam shortcut. Partial files remain available for recovery.

## Launch setup

1. Preserve an existing ready shortcut. Respect the recorded selection for a partially configured one.
2. Prefer a validated official executable. Epic uses the registered executable. GOG matches a single primary play task to discovered files when no custom arguments or working directory are needed.
3. For an ambiguous list request manual selection. A single recommended candidate may be used automatically.
4. Serialize setup for a given account, store and product. Use the existing Steam shortcut and Proton configuration routines. Do not start the game automatically.
5. Keep Change executable available in game options.

## Device checks before wider rollout

Check both stores on internal storage and microSD. Close the wizard during a transfer, pause and resume, then verify Play, Steam Input and the same shortcut after changing executables. Test missing Proton, an account switch, a cancelled job and a game with multiple launchers.

## Further work

Persistent job recovery, content verification and repair, custom GOG task arguments, prerequisite installers, language and DLC selection, and a unified installation inventory are separate tasks.
