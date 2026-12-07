[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/seventhflooroffice-beep/point-and-click-20261207/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/seventhflooroffice-beep/point-and-click-20261207/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

# The Lantern Keeper's Last Night

An entry for the make.fun bounty **"Make the best point and click game"**
(`best-point-and-click-game-20261206-2000`).

A storm has put out the lighthouse lamp, and a ship is feeling for the
rocks. You are Elias, the keeper. Find the oil can and the matches in the
cottage, climb to the lamp room, fill the great lamp, light it, and crank
the lens so the beam sweeps the water. Biscuit the cat supervises, and
remembers everything you do.

## How to play

- Click a hotspot and Elias walks to it and uses it. Click the floor to walk.
- Arrow keys walk, `E` uses the nearest thing, `Tab` highlights hotspots.
- The ship creeps closer until the lamp is lit. There is no way to lose;
  there is only the light, kept or not kept.

## Running it

The game is static files under `game/` with no build step and no network
request: serve that folder with any static server, or run `node serve.ts`
and open http://localhost:8080. `main.ts` is the hand-in program: it copies
`game/` and `screenshots/` to `/output` and writes the dossier with the
kit's vendored library.

Every scene is painted in code (`game/src/art.js`) — no image files, no
libraries, no fonts to load. Story and puzzle logic live in
`game/src/story.js`; the loop, input and interface in `game/src/main.js`.
