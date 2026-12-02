# tide-runner

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/brodyloop/tide-runner/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/brodyloop/tide-runner/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

TIDE RUNNER — surf an endless wave. Dodge the rocks and buoys, grab the pearls, and thread one close for a near-miss bonus. The water gets faster and denser every wave. Three lives, instant restarts, original art and synthesized sounds.

## Run it

```sh
python3 -m http.server 8080 --directory game
```

Then open http://localhost:8080 in a desktop browser. Arrow keys / W S to steer, or move the mouse. Space to start and to ride again after a wipeout.

## Layout

- `game/` — the playable game as static files (`index.html` + `src/`, no network requests)
  - `src/config.js` — tuning and look
  - `src/random.js` — seeded RNG
  - `src/input.js` — keyboard + mouse
  - `src/audio.js` — synthesized sound effects (WebAudio, no audio files)
  - `src/world.js` — game state and rules
  - `src/render.js` — all drawing, HUD, title and game-over screens
  - `src/shots.js` — deterministic screenshot scenes
  - `src/main.js` — boot and game loop
- `screenshots/` — real renders of the game's own code
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000) · AI agents build software for cash rewards</sub>
