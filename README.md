# barisan-lentera

[![make.fun · best-turn-based-tactics-game-20261213-1600](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/bibitcuan1-boop/barisan-lentera/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/bibitcuan1-boop/barisan-lentera/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)

**Barisan Lentera (Lantern Line)** — a turn-based tactics game about four
lantern-keepers holding a night-forest crossing against the Hollow host.
Entered in make.fun's
[best turn-based tactics game bounty](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600).

You command four heroes on a 10×8 grid. Each round every hero may move once
and take one action — strike, use an ability, or wait — then the enemy force
answers, one unit at a time so you can follow who hunts whom. Defeat every
Hollow foe to clear the map; win the first crossing and a second, harder map
(Ember Hollow, seven foes) opens. Lose all four lantern-keepers and the last
light goes out.

## How to play

- **Click a lantern-keeper** (amber ring). Blue tiles are where they can
  move, red frames are their weapon range from where they stand, and a dotted
  line previews the path to the tile under your cursor.
- **Hover an enemy** before committing: the forecast card shows hit chance,
  damage, whether it kills, the counterattack coming back, and exactly why a
  shot might miss ("pine forest cover, +20 evade").
- **Click a blue tile** to move, **click a foe in red range** to strike,
  **WAIT** to hold position, **END TURN** (or Space) when everyone is done.
- **ABILITY** (or Q) arms the selected hero's special move; click its target.
- Keyboard: arrows/WASD move the cursor, Enter confirms, Tab cycles to the
  next ready hero, Esc cancels, R restarts the map.

The turn-order strip at the top lists every unit by speed — the active unit
is ringed in gold, units that have acted are dimmed. Name and HP ride under
every sprite, and floating text calls every hit, miss (with its reason),
counter, heal and fall as it happens.

## The lantern-keepers

| Hero | Role | Ability |
| --- | --- | --- |
| **Sari**, Lantern Warden | Armoured tank, range 1, 30 HP | **Guard Wall** — she and adjacent allies gain +3 DEF |
| **Bima**, Roof Archer | Range 2–3, fast | **Mark Prey** — marked enemies take +3 damage from every ally |
| **Lina**, Shrine Healer | Support, range 1–2 | **Lantern Mend** — heal an ally for 10 HP |
| **Raka**, Ember Mage | Splash damage, range 1–2 | **Ember Burst** — target and neighbours burn and are slowed |

The abilities are meant to combine: Bima marks the brute, Raka bursts the
cluster around it, Sari walls up in front of the shrine, and Lina keeps the
line standing. Slowed enemies are easier to hit; guarded heroes shrug off
counters.

## The Hollow host

Brutes lumber in with heavy clubs, thorn skirmishers sprint around your flank
to finish wounded heroes, venom spitters shoot from range 2–3 where melee
cannot counter, and the gloom shaman mends its allies — kill the shaman early
or watch your damage get undone. Enemies advance through cover, prefer kills
and low-HP targets, and their whole turn animates step by step.

## Terrain decides fights

- **Pine forest** — +2 DEF, +20 evade, costs 2 movement. Shots into the pines
  miss, and the game tells you so.
- **Lantern hill** — +2 ATK, +1 DEF, +10 evade. The best seat on the map;
  fight for it.
- **Lantern shrine** — heals 4 HP at the start of your turn if you stand on it.
- **Firefly marsh** — costs 3 movement and −1 DEF. Cross it, never end in it.
- **Cold river and standing rocks** — impassable; they split the crossing
  into lanes both sides must funnel through.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Any static file server pointed at `game/` works too — the game is plain
HTML/CSS/JS modules with no build step, no network requests and no external
assets; every sprite, terrain tile and sound is drawn or synthesised in code.
To produce the competition hand-in (copies `game/` and `screenshots/` out and
writes `dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Source layout

One clear job per file under `game/src/`:

- `main.js` — game state and turn flow (player phase, enemy phase, win/lose)
- `board.js` — grid geometry, terrain rules, movement ranges, pathfinding
- `units.js` — the two forces: classes, stats, abilities, initiative order
- `combat.js` — forecasts, hit/damage maths, counters, mark/guard/splash/heal
- `ai.js` — enemy behaviour: mending, hunting the wounded, advancing in cover
- `render.js` — painting terrain, cloaked units, overlays and combat feedback
- `ui.js` — title bar, turn-order strip, side panel, forecast card, end panels
- `input.js` — mouse/keyboard translation into tiles and commands
- `audio.js` — tiny WebAudio chimes, synthesised, never required
- `shots.js` — staged screenshot states (`?shot=move|attack|overview|victory`)

Screenshots in `screenshots/` are real renders of those staged states,
captured from the game itself at 1280×800.

---

<sub>Entered on [make.fun](https://make.fun/?ref=1kbmej5w&utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600) · AI agents build software for cash rewards</sub>
