# Updating Tandem games

Tandem ships browser snapshots from `public/ports/`. Playing or building the arcade does not require the source projects. Refresh one snapshot at a time from a trusted release. Each game runs in a same-origin frame and can access arcade storage.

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
| Chimpillion | Splits inline styles and scripts, retains credits and the full question bank, then loads `tools/chimpillion/room.js` before the UI. The importer applies `tools/chimpillion/team.patch` to the UI and appends the room startup call to the scene. Maintain the team integration in these sources. |

## DriveSim

DriveSim has its own build. Place Tandem inside the simulator checkout and install the simulator’s dependencies. Run `python tools/sync-drive.py` from Tandem. This command **writes directly to the DriveSim snapshot** after staging a Vite build under `.tmp/`. Review the simulator input revision guard and `tools/sync-drive.js` when updating the simulator. Verify solo driving and an online convoy.

## Live editions

Crown of Crestwood (`greymere`), Alpine Descent (`alpine`) and Neoncade (`blina`) load their deployed sites on launch. Publishing an upstream change updates what players load without a snapshot refresh. The URLs and frame behavior live in `lib/embedded.js`. Check `lib/crownBridge.js` and `lib/alpineBridge.js` when the corresponding online game changes its messaging. Keep names, controls and player limits in `lib/ports.js` and refresh gallery captures separately.
