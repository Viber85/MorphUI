# First launch on Proton

MorphUI 0.1.87 runs recognized bundled installers in the game's Steam Proton context before launch. The Epic wrapper reads Legendary's local prerequisite path before obtaining launch credentials. GOG receives the wrapper on shortcut creation. Older shortcuts are upgraded on Play only if Steam reports an empty launch-options field. Custom options stay intact.

The supported filenames are DXSETUP.exe, oalinst.exe, UEPrereqSetup or UE4/5PrereqSetup with x86/x64 suffix, and x86/x64 Visual C++ redistributables in compatible layouts. Only recognized names in known support folders, the game root or the Epic prerequisite entry are considered. No downloads, arbitrary manifest commands, .NET or system-wide installation. This detects bundled packages, not every missing DLL. Package names do not authenticate the publisher. Use trusted installations.

Steam must provide STEAM_COMPAT_DATA_PATH and a Proton run or waitforexitandrun command. The wrapper skips setup without that context. Results live in morphui-runtime inside the game's compatdata directory. Updated installers and recreated prefixes are checked again. Failure does not block the original game command. Nonzero failures are retried after ten minutes. A timeout is logged to stderr.

On-device checks should cover first launch, relaunch, a fresh prefix, custom launch options and an Epic game with online authentication.
