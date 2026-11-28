# Gobble Dash — The Great Turkey Escape

[![make.fun bounty](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/c/turkey-run-game-01)
[![entry rank](https://make.fun/badge/turkey-run-game-01/yiw8551/turkey-run-game-01/rank.svg)](https://make.fun/c/turkey-run-game-01)
[![entry reward](https://make.fun/badge/turkey-run-game-01/yiw8551/turkey-run-game-01/reward.svg)](https://make.fun/c/turkey-run-game-01)

An original turkey escape game for the [make.fun turkey-run-game-01 bounty](https://make.fun/c/turkey-run-game-01). Thanksgiving morning: the oven is hot, the carving knife is sharp, and Farmer Brown is lacing his boots. You are the turkey. Dodge hay bales, fences, mud, falling carving knives and ovens across three stages — Sunny Farmyard, Harvest Lane and The Kitchen Door — grab corn to keep the farmer off your tail, and reach the Pardon Gate at 2,000 m to escape dinner.

## Play it

The game is plain static files with no build step and no network requests. Serve the folder and open it in a desktop browser:

```
node serve.ts        # then open http://localhost:8080
```

or serve `game/` with any static file server and open `game/index.html`.

**Controls** — Space / ↑ / W or click: jump (press again mid-air for a double jump) · ↓ / S: duck and dive · P: pause · M: sound on/off · Enter: start and restart. Touch works too: tap to jump, swipe down to duck.

You have 3 lives. Every stumble costs one and lets the farmer lunge closer; his pressure bar sits at the bottom left, and if it empties — or your lives run out — you are caught. Corn and pumpkins push him back and add to your score.

## Layout

- `game/` — the game itself: `index.html`, `style.css`, and ES modules in `game/src/`, one job each (`config` tuning, `random` seeded RNG, `audio` WebAudio sounds, `input`, `sprites` canvas art, `world` simulation, `render` scenery and HUD, `screens` title/end screens, `shots` screenshot staging, `main` the loop). No libraries, no assets: every picture is drawn in code and every sound is synthesised.
- `screenshots/` — four real renders of the game in a browser (title, farmyard run, kitchen dash, the Pardon Gate ending), staged with the `?shot=` scenes in `shots.json`.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library in `vendor/`.

## Hand it in

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed — see `LICENSE`.
