# Salt & Cinders — The Drowned Deck

[![make.fun bounty](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Hagai17/salt-and-cinders-deck/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Hagai17/salt-and-cinders-deck/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

A roguelike deckbuilder about keeping the last lighthouse in a drowning
tower. Climb three acts of branching rooms, draft tide-and-ember cards,
read every wraith's telegraphed intent, and sink **The Keeper Below**
before the water takes the light.

## How to play

Serve the `game/` folder with any static HTTP server and open
`game/index.html` in a desktop browser. No build step, no network, no
external assets — art is inline SVG/CSS, sound is synthesized WebAudio.

- **Combat:** you have 3 Energy and draw 5 cards a turn. Click a card,
  then click its target (self/AoE cards play on click). Keys `1`–`5`
  select cards, `E` / `Space` ends the turn, `D` views your deck,
  `H` help, `M` mute, `Esc` deselects.
- **Intents:** the pill above each enemy shows exactly what it does
  next — ⚔ attack (with damage), ⛨ block, ✦ buff, ⌄/◇ debuff. Plan
  around the big numbers.
- **Statuses:** ♨ Burn ticks at turn start · ≋ Soaked takes +50%
  attack damage · ⌄ Weak deals −25% · ◇ Frail blocks −25% ·
  ✦ Ember adds damage per hit · ♆ Brass Spikes reflect attacks.
  Soak first, then strike; stack Ember behind multi-hit cards.
- **The map is the run:** seven columns of branching rooms per act —
  fights draft 1 of 3 cards, ☠ elites drop relics, ☾ lantern rests
  heal or upgrade a card, ⚖ the brass merchant sells cards/relics and
  thins your deck, ? strange tides offer choices, ◆ caches pay out,
  and a ♛ boss ends each act. Three acts, then victory — or the tide.
- **Cards:** 26 original cards across starter/common/uncommon/rare,
  every one with an upgraded `+` form; 10 relics and 3 potions bend
  the rules. Add `?seed=anything` for a different tower — runs are
  fully deterministic per seed.

## Modules

| File | Job |
| --- | --- |
| `game/index.html` | Page shell + painted SVG backdrop (moon, tower, waves) |
| `game/style.css` | Deep-teal/ember/brass look, fanned hand, map, cards |
| `game/src/config.js` | Tuning constants, status & node vocabulary |
| `game/src/random.js` | Seeded RNG — same seed, same tower |
| `game/src/cards.js` | Card library + upgrades, relics, potions, drafts |
| `game/src/enemies.js` | Tide-wraith roster, elites, bosses, intent patterns |
| `game/src/combat.js` | Turn engine: playCard, endTurn, enemy intents, statuses |
| `game/src/map.js` | Branching act maps and reachable-room logic |
| `game/src/run.js` | Run structure: rewards, shop, rest, events, act flow |
| `game/src/render.js` | All screens as HTML; creature SVG silhouettes |
| `game/src/input.js` | Mouse/keyboard → named actions, aim arrow |
| `game/src/audio.js` | Synthesized WebAudio blips, no audio files |
| `game/src/shots.js` | Deterministic `?shot=` screenshot scenes |
| `game/src/main.js` | Boot, dispatch, settle fights into rewards |

Hand-in: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` copies
`game/` and `screenshots/` to `out/` and writes `out/dossier.json`.
