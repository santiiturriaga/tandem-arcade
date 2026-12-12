# Tandem Arcade

[Open Tandem](https://santiiturriaga.github.io/tandem-arcade/)

A co-op arcade for two. Scroll the cabinet or use the arrow keys. Select **Play now** to pick a mode. **All games** opens the searchable library with a 3D filter.

- **Online** — Create a room and copy the invite. Your friend opens it and chooses Join room. Either player can suggest a game and the other confirms. Keep both tabs open, especially the host's. You can switch games without making another room.
- **Shared keyboard** — Player 1 uses WASD, Space and Left Shift. Player 2 uses the arrows, Enter and slash. Deep Cut passes the keyboard between turns.
- **Solo** — Each game includes either a companion or a one-player variant. Click or right-click for the two actions. Drag from a held click to steer. The arrow keys also work. A keyboard is best for precise moves and text answers.
- **Pause** — Use the top-right button or Esc. Press F or the expand button for fullscreen. The browser can reserve Esc for leaving fullscreen.
- **Saving** — Favorites, best scores, medals, solved cases and play counts use this browser's local storage. They do not sync between machines. Clearing site data will remove them.

## Start with Murder Mystery

**Pick a case** opens 70 files across seven venues, including ten aboard The Mariner. Choose a file, shuffle unsolved cases or let the host's browser pick. In a shared party, **Play now** sends an invitation immediately. Wait for **Party 2/2**, then have your partner select **Join game**. Both players should open the latest version.

Each case draws four to six guests from a cast of sixteen and scatters five or six evidence stations across three connected rooms. Lina Rossi and Santi Cruz appear together in the host's first case after the update. The next draw looks for a different cast and a new mix of puzzles.

- **Explore** — Walk with WASD. Drag to look, click to capture the mouse or turn with Q/E or the left and right arrows. L toggles capture. T/G tilts the view. Space interacts with nearby leads and jumps elsewhere. J always jumps while exploring. Press Space to skip the opening shots.
- **Investigate** — Follow the compass, dots for guests and diamonds for clues. Space calls your partner to a station. Work together to operate a shutter, align a mirror, search a ledger, tune a radio, open a safe or restore a cipher. At the footprints, read the EU gauge, change the size with left/right and press Space to record it. Rotate recovered evidence with WASD or arrows.
- **Compare** — Shift asks a follow-up during interviews and opens the casebook while walking. Browse the guest cards with the left and right keys. Compare shoes and badge details, then check the surviving alibi against the timeline. Both detectives must agree on the suspect and the contradiction.
- **Shared keyboard** — Player 1 uses WASD, Q/E, Space, J and Shift. Player 2 uses the arrows, Enter, K and slash. You share one view for conversations, puzzles and notes.
- **Graphics** — Pause and select **Graphics** to switch between Auto and Performance. Performance lowers 3D resolution and reduces light effects. The casebook and controls stay sharp. The setting is saved on this device.

The interiors, actors and instruments are rendered in real time from the meshes and materials in `mystery/world/`. The casebook uses illustrated portraits. Murder Mystery requires WebGL 2.

## Deep Cut

Free, unlimited five-question runs. Choose a topic or mix all six, and use the 30-second clock or relaxed mode. Guess on the same prompt, then compare your answers. Different correct picks earn a team bonus.

The 73 prompts have 3,719 curated answer entries across music, television, movies, gaming, anime and wildcard topics. Rarity is an editorial ranking. Open-ended lists have gaps. Alternate spellings and some small typos are accepted. Local pixel art from Sunward is combined with a real-time 3D flight scene.

## Rendering and privacy

Eighteen titles support real-time 3D. WebGL scenes load on demand. The other seventeen have alternate rendering for browsers without WebGL 2. Games simulate at 120 fixed steps per second and draw at the browser's refresh rate. Actual FPS depends on the game, display, browser, power settings and GPU. The FPS readout is available from pause in the action games.

GitHub Pages serves the game files. PeerJS provides signaling for online rooms. Room codes try WebRTC first. Shared party links and the fallback for restricted networks use an encrypted relay. To force a room code onto the same service, [relay mode](https://santiiturriaga.github.io/tandem-arcade/?relay=1) connects through the public EMQX or HiveMQ WebSocket brokers. Both peers should refresh before creating a new room. These free services have no availability guarantee. Peers and connection services can see network addresses, so share your code only with someone you trust. The room has two seats, no identity checks and no anti-cheat. Firewalls, VPNs or the public connection service can affect connectivity. No microphone, camera or accounts are needed.

## Development

Use Node 22 and npm. Run `npm ci`, then `npm run dev` for the Vite development server. `npm test` runs the simulation and control tests. `npm run build` writes the deployable site to `docs/`, which GitHub Pages serves from main.

The browser tests require Python Playwright with Chromium. Start an HTTP server in `docs/` on port 4381 or pass the public URL as an argument.

```sh
python tests/browser.py
python tests/rooms.py http://127.0.0.1:4381/ alibi undertow frost
python tests/trivia.py http://127.0.0.1:4381/
```

For a full simulated two-browser case, pass the development server URL to `python tests/case_online.py`. Add `--party` to test a fresh two-person relay link. It uses the development inspector to time real keyboard events and read the discovered evidence. `tests/render_rate.py` samples uncapped browser callbacks, which can differ substantially from displayed frame rate.

To refresh the game captures, run `python tests/capture.py` with a production preview on port 4381, and `python tests/scenes.py` with the Vite dev server on port 4397. For Murder Mystery, run `python tests/first_person.py --capture` with that same Vite server and Pillow. Rebuild afterward. The 3D studio harness draws the same game state, scene and in-game HUD used during play. The browser menu, pause controls and shared score are outside the captured canvas.

Third-party notices are included in [NOTICES.txt](public/NOTICES.txt).
