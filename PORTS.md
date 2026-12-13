# Updating Tandem games

Tandem ships browser snapshots from `public/ports/`. Playing or building the arcade does not require the source projects. Only import trusted releases. Each game runs in a same-origin frame and can access arcade storage.

## Optional local refresh

With Python 3, Git and the game dependencies installed, create an ignored `.env.ports.local` file in the Tandem root. Its contents are JSON. Include only the games you maintain and use paths relative to Tandem or absolute paths with forward slashes.

```json
{
  "sunward": "../exports/Sunward.html",
  "joyshift": "../exports/Joyshift",
  "tidefall": "../island/TIDEFALL.html",
  "fractle": "../exports/Fractle Island.html",
  "chimpillion": "../exports/Chimpillion.html",
  "drivesim": true
}
```

- `npm run ports:check` stages a fresh comparison without replacing snapshots. Exit 0 means all configured games match, 1 means differences and 2 means an import failed or no map exists. Append `-- --game fractle` to check one game.
- `npm run ports:sync` refreshes changed snapshots immediately. `npm run dev` and `npm run build` do this automatically when the map exists. Dev also watches the configured files and waits for changes to settle. Restart dev after editing the map or adding DriveSim modules. The automatic importer checks for script and canvas markers and stops if DriveSim’s public asset list changes. Local refresh never pushes a commit or publishes the standalone projects.
- Set `$env:TANDEM_PORTS = 'off'` in PowerShell to bypass both automatic hooks. Remove the variable to resume. Without the local map, development and builds use the bundled games and need no Python.
- DriveSim always reads the parent simulator checkout. The automatic build stages its browser adaptation with only static asset paths already in Tandem’s Git HEAD. Review new assets manually. The standalone simulator, desktop bridge and saves stay separate.

The importer checks the generated files under `.tmp/` before swapping a changed game directory. It skips unchanged content, protects local edits, and records successful imports in ignored `.tmp/ports-*.json` files. If an export is missing, incomplete or incompatible, the automatic hooks warn and keep that game’s saved copy. Check the error, finish the export and rerun the comparison. If a previous swap left a `.previous` backup, inspect it before resuming. Run `python tests/auto_ports.py` for isolated tests.

No hook commits, uploads or deploys files. Check the diff and play through changed games before publishing. Existing hosted pages update after publishing a new arcade build.

## Five standalone exports

Run these checks from the Tandem root with Python 3 and Git. Replace the example paths with the actual files. The commands build in a temporary directory under ignored `.tmp/`, compare against the snapshot, then discard the temporary files.

```powershell
python tools/sync-ports.py sunward "exports/Sunward.html"
python tools/sync-ports.py joyshift "exports/Joyshift"
python tools/sync-ports.py tidefall "island/TIDEFALL.html"
python tools/sync-ports.py fractle "exports/Fractle Island.html"
python tools/sync-ports.py chimpillion "exports/Chimpillion.html"
```

A match exits with code 0. The check reports Git line-ending normalization separately from byte-identical files. A difference lists the affected files and exits with code 1. If the export layout or patch has changed, review the error and update the importer before refreshing.

To apply a new release, first save any local edits in the target directory. Append `--install` to its command, then run the original check again. Installation replaces changed files after generation succeeds and refuses unexpected existing files. Review the resulting diff and notices, then launch the game through Tandem. Check controls, pause, exit and reopening. Test Chimpillion with a host and guest as well as solo.

| Game | What the importer preserves |
| --- | --- |
| Sunward | Scopes the flight overlay rule to `.stage > .flight`. |
| Joyshift | Copies `index.html` and `Third-party notices.txt`. The videos and source archive stay outside the arcade. |
| TIDEFALL | Adds a data favicon and assembles notices from the matching project’s installed Three.js, Lucide and Fontsource licenses. Install that project’s locked dependencies beside the HTML first. Review the license list when dependencies change. |
| Fractle Island | Copies the standalone HTML unchanged. |
| Chimpillion | Splits inline styles and scripts, retains credits and the full question bank, then loads `tools/chimpillion/room.js` before the UI. The UI uses the room adapter when present. For legacy exports the importer still applies `tools/chimpillion/team.patch`. It appends the room startup call to the scene. A per-launch URL reloads the frame manifest and a shared content hash versions the scripts and styles. Maintain the team integration in these sources. |

## DriveSim

DriveSim has its own build. Place Tandem inside the simulator checkout and install the simulator’s dependencies. Run `python tools/sync-drive.py` from Tandem. This command **writes directly to the DriveSim snapshot** after staging a Vite build under `.tmp/`. Review the simulator input revision guard and `tools/sync-drive.js` when updating the simulator. Verify solo driving and an online convoy.

## Live editions

Joyshift and Neoncade are retired from the library. The Joyshift snapshot remains available to the local sync tool.

Crown of Crestwood (`greymere`) ships as a compiled browser export in both `public/ports/greymere/` and `docs/ports/greymere/`. The game publisher updates those paths together. Pull the latest Tandem main before building. Never copy the private game checkout, source archives or player data into this repository.

Every launch fetches a fresh HTML loader, which requests the content-addressed WebAssembly file and checks its SHA-256 integrity. The launcher waits for the game's menu-ready signal before opening the host lobby or joining a guest. Ongoing games keep their current version. Test with `python tests/ports_online.py --games greymere` and `python tests/crown_bridge.py`.

Alpine Descent (`alpine`) loads its deployed site on launch. The URLs and frame behavior live in `lib/embedded.js`. Check `lib/crownBridge.js` and `lib/alpineBridge.js` when the corresponding online game changes its messaging. Keep names, controls and player limits in `lib/ports.js` and refresh gallery captures separately.
