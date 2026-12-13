# Tandem Arcade

[Open Tandem](https://santiiturriaga.github.io/tandem-arcade/)

A co-op arcade with 34 games for one to eight players. Scroll the cabinet or use the arrow keys. Select **Play now** to pick a mode. **All games** opens the searchable library with a 3D filter. The arcade, library and game details rotate among 111 real gameplay captures. Pause the slideshow or use **Next scene** to browse manually. Automatic rotation stops during play, offscreen or when reduced motion or data saving is enabled.

- **Online** — Create a room and copy the invite. Your friend opens it and chooses Join room. Either player can suggest a game and the other confirms. Keep both tabs open, especially the host's. You can switch games without making another room.
- **Shared keyboard** — Player 1 uses WASD, Space and Left Shift. Player 2 uses the arrows, Enter and slash. Deep Cut passes the keyboard between turns.
- **Solo** — Each game includes either a companion or a one-player variant. Click or right-click for the two actions. Drag from a held click to steer. The arrow keys also work. A keyboard is best for precise moves and text answers.
- **Pause** — Use the top-right button or Esc. Press F or the expand button for fullscreen. The browser can reserve Esc for leaving fullscreen.
- **Saving** — Favorites, best scores, medals, solved cases and play counts use this browser's local storage. They do not sync between machines. Clearing site data will remove them.

## Group parties

Choose **Start an 8-player party** from a game or the Create room panel. Copy the link and open it once per person. Two people are enough to start. Anyone can suggest a game. Play begins after everyone currently in the party accepts. The first player hosts and needs to keep their tab open. Return to the arcade to add people between games. Losing a guest ends the current round. If the host leaves, reopen the link together.

- **Murder Mystery** lets groups split up, question guests independently and work on different tables in pairs. Larger groups need more follow-up interviews. Everyone votes on the final accusation.
- **The Hotel** adds workstations and lock dials as more players arrive. **Roll a Fat Friend** adds lanes, with one independent pilot for odd-sized groups.
- **Starhold** adds enemy waves and a tougher boss. **Undertow** gives the crew six chests per diver. In **Deep Cut**, everyone answers at once and each different correct pick after the first earns a bonus.
- The remaining 28 games use **Team Cup** for three or more. Pairs play the same challenge with live standings, and the last player in an odd group gets the solo helper. The cup ends when every pair finishes or after three minutes.

Each computer adjusts its graphics separately. First-person movement, ship and diver steering and lateral rolling can respond locally before the host confirms the action. Final positions, interactions and results follow the shared simulation. Network delays can still cause corrections. Pause and choose **Graphics** for a lighter 3D pass on a slower device.

## Start with Murder Mystery

**Pick a case** opens 70 files across seven venues, including ten aboard The Mariner. Choose a file, shuffle unsolved cases or let the host's browser pick. In a shared party, **Play now** sends an invitation immediately. Wait for **Party 2/2**, then have your partner select **Join game**. Both players should open the latest version.

Each case draws four to six guests from a cast of sixteen and scatters five or six evidence stations across the main floor and a new private wing. Lina Rossi and Santi Cruz appear together in the host's first case after the update. The next draw looks for a different cast and a new mix of puzzles.

- **Explore** — Walk with WASD. Drag to look, click to capture the mouse or turn with Q/E or the left and right arrows. L toggles capture. T/G tilts the view. Space interacts with nearby leads and jumps elsewhere. J always jumps while exploring. Press Space to skip the opening shots.
- **Investigate** — Follow the compass, dots for guests and diamonds for clues. Space calls your partner to a station. Work together to operate a shutter, search a ledger, tune a radio, open a safe or restore a cipher. At the footprints, read the EU gauge, change the size with left/right and press Space to record it. Rotate recovered evidence with WASD or arrows.
- **Private wing** — Take the lift at the right end of the main hall. Each detective uses it independently. In the glasshouse, rotate the six mirrors until sunlight reaches the gem. In the billiard room, tilt the circular maze together. One detective controls left and right, the other controls up and down. In solo play you control both.
- **Study** — Finish both tables. One player holds the action button by the guard and tells the other which book to pull. The other player walks through the doors and searches the bookcase before time runs out. In solo play, the partner covers the door.
- **Compare** — Shift asks a follow-up during interviews and opens the casebook while walking. Browse the guest cards with the left and right keys. Compare shoes and badge details, then check the surviving alibi against the timeline. Both detectives must agree on the suspect and the contradiction.
- **Lost & Found** — After interviewing all the guests, use up or down in the casebook to match three items to their owners. The group shares progress on this optional challenge.
- **Shared keyboard** — Player 1 uses WASD, Q/E, Space, J and Shift. Player 2 uses the arrows, Enter, K and slash. You share one view for conversations, puzzles and notes.
- **Graphics** — Pause and select **Graphics** to switch between Auto and Performance. Performance lowers 3D resolution and reduces light effects. The casebook and controls stay sharp. The setting is saved on this device.

The interiors, actors and instruments are rendered in real time from the meshes and materials in `mystery/world/`. The casebook uses illustrated portraits. Murder Mystery requires WebGL 2.

## The Hotel

[Take the cab to Hotel Meridian](https://santiiturriaga.github.io/tandem-arcade/#game=hotel). It’s 1938 in Manhattan. Your partner and you are private investigators. The hotel keeps getting calls from a room that doesn’t exist.

Walk up the steps, check in with Alma and meet the guests. Whoever gets the spare key changes how you reach Room 707. Investigate the disturbances, restore the lights and resolve the call by sunrise. The night moves forward as you solve the case. There is no death, lives counter or deadline. Scares never reset your work.

- **Walk** with WASD. Turn with Q/E or drag. Use Space to interact. Hold Shift to walk quietly and see the map. The elevator takes each player to the next objective independently.
- **Play together** by sharing clues and coordinating the repairs. In split screen Player 2 uses arrows, Enter and slash. During a vote, everyone signs and the host breaks a tie.
- **Revisit the hotel** to meet six different callers. Your case history and the paths you’ve taken are saved on this browser. No microphone is used. Play at a comfortable volume.

## Roll a Fat Friend

[Start a run](https://santiiturriaga.github.io/tandem-arcade/#game=rollmate) through three sky islands. The runner pushes with W and dashes with Space. The roller hops with Space and holds it to glide. Both steer. Time your dash and hop together for a star magnet. Use Shift to swap roles. Player 2 on a shared keyboard uses the arrows, Enter and slash.

## Deep Cut

Free, unlimited five-question runs. Choose a topic or mix all six, and use the 30-second clock or relaxed mode. Guess on the same prompt, then compare your answers. Different correct picks earn a team bonus.

The 91 prompts have 4,545 curated answer entries across music, television, movies, gaming, anime and wildcard topics. Rarity is an editorial ranking. Open-ended lists have gaps. Alternate spellings and some small typos are accepted. Local pixel art from Sunward is combined with a real-time 3D flight scene.

## Rendering and privacy

Twenty titles support real-time 3D. WebGL scenes load on demand. Murder Mystery and The Hotel need WebGL 2. The other titles have a fallback on browsers without it. Games simulate at 120 fixed steps per second and draw at the browser's refresh rate. Actual FPS depends on the game, display, browser, power settings and GPU. The FPS readout is available from pause in the action games.

GitHub Pages serves the game files. PeerJS provides signaling for online rooms. Room codes try WebRTC first. Shared party links and the fallback for restricted networks use an encrypted relay. To force a room code onto the same service, [relay mode](https://santiiturriaga.github.io/tandem-arcade/?relay=1) connects through the public EMQX or HiveMQ WebSocket brokers. Both peers should refresh before creating a new room. These free services have no availability guarantee. Peers and connection services can see network addresses, so share your code only with someone you trust. Room codes and standard party links have two seats. Group links have eight seats. No identity checks or anti-cheat are required. Firewalls, VPNs or the public connection service can affect connectivity. No microphone, camera or accounts are needed.

## Development

Use Node 22 and npm. Run `npm ci`, then `npm run dev` for the Vite development server. `npm test` runs the simulation and control tests. `npm run build` writes the deployable site to `docs/`, which GitHub Pages serves from main.

The browser tests require Python Playwright with Chromium. Start an HTTP server in `docs/` on port 4381 or pass the public URL as an argument.

```sh
python tests/browser.py
python tests/group_first_person.py http://127.0.0.1:4381/
python tests/rooms.py http://127.0.0.1:4381/ alibi undertow frost
python tests/trivia.py http://127.0.0.1:4381/
```

For a full simulated two-browser case, pass the development server URL to `python tests/case_online.py`. Add `--party` to test a fresh two-person relay link. It uses the development inspector to time real keyboard events and read the discovered evidence. `tests/render_rate.py` samples uncapped browser callbacks, which can differ substantially from displayed frame rate.

To refresh the game captures, run `python tests/capture.py` with a production preview on port 4381, and `python tests/scenes.py` with the Vite dev server on port 4397. Use `python tests/first_person.py --capture` and `python tests/recital.py --capture` for the two first-person games with that Vite server and Pillow. To check the two-browser investigation flow with travel shortcuts, run `python tests/recital_online.py`. Use `python tests/gallery.py` to check the rotating gameplay frames. Rebuild afterward. The 3D studio harness draws the same game state, scene and in-game HUD used during play. The browser menu, pause controls and shared score are outside the captured canvas.

Third-party notices are included in [NOTICES.txt](public/NOTICES.txt).
