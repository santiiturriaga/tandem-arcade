# Tandem Arcade

[Open Tandem](https://santiiturriaga.github.io/tandem-arcade/)

A co-op arcade for two. Scroll the cabinet or use the arrow keys. Select **Play now** to pick a mode. **All games** opens the searchable library with a 3D filter.

- **Online** — Create a room and copy the invite. Your friend opens it and chooses Join room. Either player can suggest a game and the other confirms. Keep both tabs open, especially the host's. You can switch games without making another room.
- **Shared keyboard** — Player 1 uses WASD, Space and Left Shift. Player 2 uses the arrows, Enter and slash. Deep Cut passes the keyboard between turns.
- **Solo** — Each game includes either a companion or a one-player variant. Click or right-click for the two actions. Drag from a held click to steer. The arrow keys also work. A keyboard is best for precise moves and text answers.
- **Pause** — Use the top-right button or Esc. Press F or the expand button for fullscreen. The browser can reserve Esc for leaving fullscreen.
- **Saving** — Favorites, best scores, medals, solved cases and play counts use this browser's local storage. They do not sync between machines. Clearing site data will remove them.

## Start with Murder Mystery

Choose a location or take a random case. Six venues hold 24 case files. Each round draws four guests from a cast of eight. Question them, operate the shutter, align the two light beams, and keep watch while your partner searches the ledger. Open the casebook with Shift to compare clues. Both detectives have to agree on a suspect. Random selection favors files the host hasn't solved.

Walk in first person through three connected spaces in each venue. The opening camera moves through the building before you take control. Press Space to skip it. Interviews, the final reveal and the three paired puzzles use dedicated camera angles. The cases and guests change, while the three kinds of puzzle recur.

- **Solo and online** — Use WASD to walk. Drag to look around or click once for continuous mouse look. L releases or captures the mouse. Turn with Q/E or the left and right arrows and tilt with T/G. Use Space to interact and Shift to open your casebook.
- **Shared keyboard** — The left detective uses WASD and Q/E. The right detective walks with up/down and turns with left/right. Use Enter and slash for the right detective’s actions. You share one view for conversations, puzzles and the casebook.
- **Finding your way** — Dots mark guests and diamonds mark clues. Face a guest or clue at close range. If you reach a puzzle first, press Space to call your partner. Both detectives can roam independently between shared events.

The interiors, actors and instruments are rendered in real time from the meshes and materials in `mystery/world/`. The casebook uses illustrated portraits. Murder Mystery requires WebGL 2.

## Deep Cut

Free, unlimited five-question runs. Choose a topic or mix all six, and use the 30-second clock or relaxed mode. Guess on the same prompt, then compare your answers. Different correct picks earn a team bonus.

The 73 prompts have 3,719 curated answer entries across music, television, movies, gaming, anime and wildcard topics. Rarity is an editorial ranking. Open-ended lists have gaps. Alternate spellings and some small typos are accepted. Local pixel art from Sunward is combined with a real-time 3D flight scene.

## Rendering and privacy

Eighteen titles support real-time 3D. WebGL scenes load on demand. The other seventeen have alternate rendering for browsers without WebGL 2. Games simulate at 120 fixed steps per second and draw at the browser's refresh rate. Actual FPS depends on the game, display, browser, power settings and GPU. The FPS readout is available from pause in the action games.

GitHub Pages serves the game files. PeerJS provides signaling for online rooms. Game inputs normally travel over WebRTC. For restricted networks, [relay mode](https://santiiturriaga.github.io/tandem-arcade/?relay=1) uses encrypted messages through the public EMQX or HiveMQ WebSocket brokers. Both peers should refresh before creating a new room. These free services have no availability guarantee. Peers and connection services can see network addresses, so share your code only with someone you trust. The room has two seats, no identity checks and no anti-cheat. Firewalls, VPNs or the public connection service can affect connectivity. No microphone, camera or accounts are needed.

## Development

Use Node 22 and npm. Run `npm ci`, then `npm run dev` for the Vite development server. `npm test` runs the simulation and control tests. `npm run build` writes the deployable site to `docs/`, which GitHub Pages serves from main.

The browser tests require Python Playwright with Chromium. Start an HTTP server in `docs/` on port 4381 or pass the public URL as an argument.

```sh
python tests/browser.py
python tests/rooms.py http://127.0.0.1:4381/ alibi undertow frost
python tests/trivia.py http://127.0.0.1:4381/
```

For a full simulated two-browser case, pass the development server URL to `python tests/case_online.py`. It uses the development inspector to time real keyboard events and read the discovered evidence. `tests/render_rate.py` samples uncapped browser callbacks, which can differ substantially from displayed frame rate.

To refresh the game captures, run `python tests/capture.py` with a production preview on port 4381, and `python tests/scenes.py` with the Vite dev server on port 4397. For Murder Mystery, run `python tests/first_person.py --capture` with that same Vite server and Pillow. Rebuild afterward. The 3D studio harness draws the same game state, scene and in-game HUD used during play. The browser menu, pause controls and shared score are outside the captured canvas.

Third-party notices are included in [NOTICES.txt](public/NOTICES.txt).
