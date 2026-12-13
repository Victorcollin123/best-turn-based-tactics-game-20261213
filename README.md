# Saltmarch Standard

[![make.fun](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/Victorcollin123/best-turn-based-tactics-game-20261213/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/Victorcollin123/best-turn-based-tactics-game-20261213/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600)

A complete turn-based tactics game for the [make.fun best turn-based tactics game bounty](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600): **12 unit classes with skills, an 8-map campaign, 7 terrains, initiative turn order, movement/attack ranges with damage forecasts, enemy AI, and a camp with 9 relics and training between maps**. Every battle frame shows the grid with reachable tiles and targets, the company roster, the turn-order queue, the selected unit and forecast, the battle log, the terrain legend and the enemy force.

## How to play

Open `game/index.html` in a desktop browser (or run `node serve.ts` and visit http://localhost:8080). No network request is made: every file the game loads lives under `game/`.

- **Select** a blue hero (click her, her roster card, or TAB). Blue tiles are where she can move — the number is the movement cost.
- **Move** by clicking a blue tile, then **strike** a red-outlined foe in range. Hovering a foe shows the damage forecast, counter and whether it is lethal.
- **Clerics** mend: click a wounded ally instead of a foe.
- **SPACE** or the END TURN button hands over to the enemy AI, which hunts the nearest hero, takes cover, focuses lethal blows and mends its wounded.
- **Terrain matters:** reedwood +2 DEF, dune hills extend archers, forts +3 DEF and heal, brine pools block, marshes cost 2, the banner tile wins banner maps.
- **Skills are real:** rogue flanks, cavalry charges, mage splash, warlock drain, spearman brace, paladin aura, golem immovable and more.
- **Camp between maps:** spend gold on 9 relics and per-unit training; kills grant XP and levels.
- **Modes:** Saltmarch Campaign (8 maps), Daily Muster (seeded), Endless Muster (waves), Free Skirmish. **H** help, **M** mute.

## What is in the game

- **12 classes** — Knight, Spearman, Archer, Crossbow, Tide Mage, Cleric, Rogue, Cavalry, Paladin, Warlock, Ranger, Salt Golem — each with HP/ATK/DEF/MOVE/RANGE/SPD and a working skill.
- **8 campaign maps** from The Salt Ford to Warlord Vess at the Standard of the Salt March, with par turns, gold rewards, a banner-hold map and a boss.
- **Initiative turn order** by SPD, shown live; a full battle log; floating damage numbers; synthesized WebAudio cues, no audio files.

## Layout

- `game/` — the playable static game (`index.html` + ES modules under `game/src/`)
- `main.ts` — hand-in program: copies `game/` and `screenshots/` to `/output`, writes `dossier.json`
- `vendor/makefun-game.ts` — the kit library, unchanged
- `screenshots/` — four real renders: title, battle, camp, victory ledger
- `serve.ts` — local static server for play-testing
