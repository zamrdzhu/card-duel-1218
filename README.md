# card-duel-1218

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/zamrdzhu/card-duel-1218/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/zamrdzhu/card-duel-1218/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**Emberfall Duels** — an original three-lane card battler for the desktop
browser. Play beasts and spells from a 24-card deck into the Ember, Tide and
Thorn lanes; ready beasts strike down their lane, through Warden Vex's beast
or straight at her life total. Swift strikes at once, Guard soaks a point,
Pierce spills overflow onto the hero, and burn spells let you answer a lane
you cannot trade with. Four suits told apart by colour and shape, energy
that grows each round, three difficulties, full keyboard and mouse play, no network
and no build step: `game/index.html` is the whole game.

## Run it

```sh
node serve.ts
# then open http://localhost:8080 — or serve game/ with any static server
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## How it is built

- `game/src/cards.js` — the card pool, suits and both decks
- `game/src/state.js` — duel state and rules: dealing, playing, combat
- `game/src/ai.js` — Warden Vex, the readable opponent
- `game/src/render.js` — the table, cards and title / victory / defeat screens
- `game/src/audio.js` — WebAudio card snaps, hits and fanfares, no files
- `game/src/main.js` — input, the turn loop, seeded screenshot states
- `main.ts` — hands `game/` and `screenshots/` in with a dossier

---

<sub>Entered on [make.fun](https://make.fun/?ref=ta9jpaag&utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
