# Tandem Arcade

[Open Tandem](https://santiiturriaga.github.io/tandem-arcade/)

An arcade with 46 games for one to eight players. Each card shows its player limit. Scroll the cabinet or use the arrow keys. Select **Play now** to pick a mode. **All games** opens the searchable library with 3D, multiplayer, solo and classics filters. The arcade, library and game details rotate among 146 real gameplay captures. Pause the slideshow or use **Next scene** to browse manually. Automatic rotation stops during play, offscreen or when reduced motion or data saving is enabled.

- **Online** — Create a room and copy the invite. Your friend opens it and chooses Join room. Either player can suggest a game and the other confirms. Keep both tabs open, especially the host's. You can switch games without making another room.
- **Shared keyboard** — Player 1 uses WASD, Space and Left Shift. Player 2 uses the arrows, Enter and slash. Choose **Pass & play** at a classic table to share one screen.
- **Solo** — Each game includes either a companion or a one-player variant. Click or right-click for the two actions. Drag from a held click to steer. The arrow keys also work. A keyboard is best for precise moves and text answers.
- **Pause** — Use the top-right button or Esc. Use the expand button for fullscreen. In The Hotel, F toggles the flashlight. Imported games have their own menus and may keep running while the arcade menu is open. The browser can reserve Esc for leaving fullscreen.
- **Saving** — Favorites, best scores, medals, solved cases and play counts use this browser's local storage. They do not sync between machines. Clearing site data will remove them.

## Group parties

Choose **Start an 8-player party** from a game or the Create room panel. Copy the link and open it once per person. Two people are enough to start. Anyone can suggest a game. Play begins after everyone currently in the party accepts. The first player hosts and needs to keep their tab open. Return to the arcade to add people between games. Losing a guest ends the current round. If the host leaves, reopen the link together.

When just two people have joined an eight-seat link, both can open **Party** and choose **Try direct play** or **Accept direct play**. This option uses WebRTC and can expose network addresses to people with the invitation. Share the link only with people you trust. Keep playing on the relay if the direct connection fails. Adding another player returns the party to the relay.

- **Murder Mystery** lets groups split up, question guests independently and work on different tables in pairs. Larger groups need more follow-up interviews. Everyone votes on the final accusation.
- **The Hotel** adds workstations and lock dials as more players arrive. **Roll a Fat Friend** adds lanes, with one independent pilot for odd-sized groups.
- **Starhold** adds enemy waves and a tougher boss. **Undertow** gives the crew six chests per diver. **Chimpillion** accepts the first valid answer from the group in a team trek. With two players, the host can instead select Duel to compare answers and depths after both players lock in. **DriveSim** shares a private convoy and **Alpine Descent** puts the party on a private slope.
- In 26 pair games, three or more players start in **One goal**. Each pair plays the same challenge. Every pair contributes to a shared target of 75% of the medal score per pair, rounded up after adding the pairs together. Everyone earns the average pair score. An extra player gets the solo helper. The host can switch to **Team Cup** in the Party menu for competitive standings. Both modes end when all pairs finish or after three minutes.
- In **Bounce Brigade**, smash together to bridge the gap between paddles. In **Pear Pressure**, swap fruit on a shared shelf. **Beat Street** lets partners hold matching notes to cover a miss. In **Firefly Pact**, tap Shift together to pull the fireflies closer. In **Gravity Well**, a docked pilot can widen their partner’s target. In **Rain Check**, a gold landing grows lily pads for the next crossing.

Each computer adjusts its graphics separately. First-person movement, Murder Mystery jumps, ship and diver steering, rolling and 27 pair games respond locally while waiting for the host. Beat Street uses its audio clock. Guest predictions stop after 300 ms in the pair games. The host can advance the game between rendered frames, but a blocked browser thread can still slow the round. Final positions, interactions and results follow the shared simulation. Network delays can still cause corrections. Pause and choose **Graphics** for a lighter 3D pass on a slower device.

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

[Start the playable walkthrough](https://santiiturriaga.github.io/tandem-arcade/temp/hotel/). Browse fourteen safe stops, including [the long gallery](https://santiiturriaga.github.io/tandem-arcade/temp/hotel/#east) and [the pool pump](https://santiiturriaga.github.io/tandem-arcade/temp/hotel/#pump). Use Space for the next stop, P for the previous stop, WASD to walk and a mouse drag or arrows to look. G toggles the FPS counter. [Board the elevator](https://santiiturriaga.github.io/tandem-arcade/temp/hotel/#lift) to see the city and the storm. Press T to jump to the storm or R to replay. The preview stays at the window after the blackout and never starts a puzzle. Choose **? → Save offline copy** for a single silent HTML file. Rebuild it separately with `npm run build:walk`.

[Explore the hotel without scares](https://santiiturriaga.github.io/tandem-arcade/tour.html). Pick one of nine photographs to walk through the public rooms, look around the lift or replay the arrival. The tour is silent and runs separately from your saved game. Use F for the flashlight and Esc to return to the photos.

The cab, climb and entrance play automatically. Control starts in the lobby. The opening camera views load before the film starts. An online host waits up to 20 seconds for slower players after loading. A fresh night starts with empty hands and one question for Alma. After the storm, partners can share the light of the same flashlight. The story takes you through seven floors, the roof and the archives. Scares never reset your work.

- **Walk** with WASD. Turn with Q/E or drag. Use Space to interact. Hold it to skip the cab ride. Hold Shift for the compass, time, current assignment, floor plan and notes. The needle points along a walkable route.
- **Choose equipment** with the scroll wheel or 1–4. Press 1 for empty hands. F toggles the lamp after check-in. The inventory fades between selections. In split screen the second player uses arrows, Enter, slash and the number pad.
- **Work together.** The first player handles lighting and UV. The second takes care of repairs and photography. Solo players have both jobs. Watch for loose fittings.
- **Guard the seal.** Tap the action button to repel intruders with the spirit projector. Hold it at each glowing mark. A hit briefly interrupts you. In the last room, one player charges the EMP while another patches the breach. Solo players have a longer window to do both. A missed window preserves the repair so far.
- **Revisit the hotel** to meet six different callers. Your case history and the paths you’ve taken are saved on this browser. No microphone is used. Play at a comfortable volume.

[Listen to the corridor score, the crypt music and the five scare sounds](https://santiiturriaga.github.io/tandem-arcade/hotel-sounds/). The preview starts silent, at a low volume setting.

## Roll a Fat Friend

[Start a run](https://santiiturriaga.github.io/tandem-arcade/#game=rollmate) through three sky islands. The runner pushes with W and dashes with Space. The roller hops with Space and holds it to glide. Both steer. Time your dash and hop together for a star magnet. Use Shift to swap roles. Player 2 on a shared keyboard uses the arrows, Enter and slash.

## More of your games

- [Alpine Descent](https://santiiturriaga.github.io/tandem-arcade/#game=alpine) loads its own resort screen. Choose a private party for up to eight players or a solo run. Everyone starts at Roundhouse. Meet on the same mountain to see each other.
- [DriveSim](https://santiiturriaga.github.io/tandem-arcade/#game=drivesim) supports eight drivers in a free drive or traffic race. In [Crown of Crestwood](https://santiiturriaga.github.io/tandem-arcade/#game=greymere) the host chooses the save and presses Enter. The second player joins automatically.
- [Chimpillion](https://santiiturriaga.github.io/tandem-arcade/#game=chimpillion) replaces the previous trivia slot. Choose from ten topics and work together through seven prompts, or choose Duel with one friend. For two people on one device, choose Play solo, then Duel and Pass & play. Old Deep Cut links and favorites open Chimpillion.
- Sunward, Fractle Island and TIDEFALL are solo. Each game keeps its own controls and save format. See [PORTS.md](PORTS.md) for standalone project management and local refresh instructions. Joyshift, Neoncade, Powder Rush and Static are retired from the arcade. Their saves remain on the device.

## 3D classics

Play against the computer, share a screen or invite a second player. Click a square, drag a piece, or move the cursor with the arrows and press Space. Drag outside the board to orbit, right-drag to look around, scroll to zoom, and press R to reset. In Chess and Battleship, select **Close-up** to inspect a piece or ship. **Overhead** or O frames the grid from above.

- [Chess at Giza](https://santiiturriaga.github.io/tandem-arcade/#game=chess) features mounted riders and marching figures. Select a piece to see its legal moves. Promotion defaults to a queen. In solo games, expand **Stockfish** to adjust the difficulty from 200 to 3190. The slider controls the next engine reply. Below 1320 an assist mixes in other legal moves for easier play. These lower ratings are estimates. [Stockfish 19 Lite source, license and checksums](https://santiiturriaga.github.io/tandem-arcade/stockfish/).
- [Battleship](https://santiiturriaga.github.io/tandem-arcade/#game=fleet) takes place in the North Atlantic. Drag each ship into place on the 10×10 grid, press **R** to rotate, or use **Shuffle**. Select **Ready** to lock your layout. Use **My fleet** and **Search grid** to switch views. Pass & play covers the board between players. Online players exchange layouts after both lock in. Play with someone you trust, as anyone inspecting the game state could see both layouts.
- [Mancala](https://santiiturriaga.github.io/tandem-arcade/#game=kalah) follows Kalah rules. Pick a pit on your side and sow counterclockwise. End in your own store for another turn or in an empty pit on your side to capture beads opposite.
- [Four in a Row](https://santiiturriaga.github.io/tandem-arcade/#game=four) lets you drag a disc from your tray or tap the stack and then a column. Choose **Play again** to empty the board into the trays.
- Trace words on a Paris terrace in Word Hunt, match Cabin Cards in flight, play Checkers in the Oval Office and flip discs on a raft at Niagara Falls in Reversi.

[Listen to the seven scores](https://santiiturriaga.github.io/tandem-arcade/classics.mp3). Each 13-second excerpt is rendered from the Web Audio score. In play, the music changes with the match. The **Music** switch keeps game effects on.

## Rendering and privacy

WebGL scenes load on demand. Murder Mystery, The Hotel, the classics and some imported games need WebGL 2. The arcade action games simulate at 120 fixed steps per second and draw at the browser's refresh rate. Actual FPS depends on the game, display, browser, power settings and GPU. Use the pause menu to show FPS in the action games and classics. On slower devices, **Graphics → Performance** lowers the resolution of the scene while keeping text sharp.

GitHub Pages serves the game files. PeerJS provides signaling for online rooms. Room codes try WebRTC first. Shared party links and the fallback for restricted networks use an encrypted relay. To force a room code onto the same service, [relay mode](https://santiiturriaga.github.io/tandem-arcade/?relay=1) connects through the public EMQX or HiveMQ WebSocket brokers. Both peers should refresh before creating a new room. These free services have no availability guarantee. Peers and connection services can see network addresses, so share your code only with someone you trust. Room codes and standard party links have two seats. Group links have eight seats. No identity checks or anti-cheat are required. Firewalls, VPNs or the public connection service can affect connectivity. No microphone, camera or accounts are needed.

## Development

Use Node 22 and npm. Run `npm ci`, then `npm run dev` for the Vite development server. `npm test` runs the simulation and control tests. `npm run build` writes the deployable site to `docs/`, which GitHub Pages serves from main.

The browser tests require Python Playwright with Chromium. Start an HTTP server in `docs/` on port 4381 or pass the public URL as an argument.

```sh
python tests/browser.py
python tests/group_first_person.py http://127.0.0.1:4381/
python tests/rooms.py http://127.0.0.1:4381/ alibi undertow frost
python tests/trivia.py http://127.0.0.1:4381/
python tests/tables.py http://127.0.0.1:4381/
python tests/tables_online.py http://127.0.0.1:4381/
python tests/ports_online.py --build docs
python tests/party_modes.py http://127.0.0.1:4381/
python tests/hotel_sounds.py http://127.0.0.1:4381/
python tests/pair_link.py http://127.0.0.1:4397/
python tests/auto_ports.py
python tests/perf_scenes.py http://127.0.0.1:4381/ chess fleet --dpr 2
```

For a full simulated two-browser case, pass the development server URL to `python tests/case_online.py`. Add `--party` to test a fresh two-person relay link. It uses the development inspector to time real keyboard events and read the discovered evidence. `tests/render_rate.py` samples uncapped browser callbacks, which can differ substantially from displayed frame rate.

To refresh the game captures, run `python tests/capture.py` with a production preview on port 4381, and `python tests/scenes.py` with the Vite dev server on port 4397. Use `python tests/first_person.py --capture` and `python tests/recital.py --capture` for the two first-person games with that Vite server and Pillow. To check the two-browser investigation flow with travel shortcuts, run `python tests/recital_online.py`. Use `python tests/gallery.py` to check the rotating gameplay frames. Rebuild afterward. The 3D studio harness draws the same game state, scene and in-game HUD used during play. The browser menu, pause controls and shared score are outside the captured canvas.

With the development server on port 4397, use `python tests/table_gallery.py` to capture all 21 classic scenes, and `python tests/table_music.py --capture` to rebuild the MP3 with FFmpeg. Crown uses the local same-origin build in ports/greymere. Hosted Alpine requires the production origin for its private party adapter. The `--build docs` option serves local files inside the test browser at that origin while loading the actual hosted games and using a disposable encrypted group.

Third-party notices are included in [NOTICES.txt](public/NOTICES.txt).
