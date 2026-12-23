# How the game is built (plain words)

Altars of Thariea is built from pieces of Christopher's two older games and the test meadow. This page says what comes
from where, how to make the page again, and what the next lands will reuse. First written for Home Isle, step 1
(Dec 8, 2026).

## The folders

| Folder | What is in it |
|---|---|
| `game/shared/` | What every land will share: the witches' bridge (Coven's Io and Kore in this game), Kore's face veil, the flying pose, her cheaper cloth, the look (Coven's dusk), the four Look A trees (`trees/`), the wind and gusts (in `ea_patches.mjs`), the test panel, the frame cap (`pacer.js`), the ground textures' maker |
| `game/home-isle/` | Home Isle's own pieces: the page (`page.html`, `isle_play.js`), the land (`isle_world.js`), what grows where (`isle_place.js`), the open sea (`isle_sea.js`), the island cut from his map (`isle_data.js`, made by the cutter, never edited by hand); from step 2, where the landmarks stand (`isle_layout.js`) and the landmarks themselves (`isle_marks.js`) |
| `tools/home-isle/` | `setup.sh` (gets a work folder ready, once), `build.mjs` (makes the page), `cut_home_isle.py` (cuts the island from his map), `land_picture.py` and `make_sheet.py` (the pictures) |
| `build/home-isle.html` | The page: one file, about 14.9 MB from step 3, opens with no internet. Phone: Chrome. Laptop: Edge |
| `tests/home-isle/` | The checks, driven by hand in a browser with no screen, and their results (`results-*.json`, `results-pacer.txt`) |
| `docs/home-isle/step-1/`, `step-2/`, `step-3/` | The proof of each step: the sheet, each picture, the maps, the report |

## What comes from where

- **Eleven Altars** (his repo `Io-and-kore-lighting-the-alters-`, read at commit `a04b5ed`): the engine. The region kit
  that makes a land playable (`regions/region.js`: heights, ground, grass, flowers, the plant kits, water, sky, fireflies,
  the edge wind), the movement (walk, run, jump, glide, Moonleap, dash, the follow camera), the particles, and the
  **Moonwood valley itself**: its heights are worked out in the page from its own code (`world.js`), at one third.
- **Coven of the Moon Faire** (read at commit `0c74ab6`): the map of Aethermoor (its height and ground pictures: Home
  Isle's outline and heights), the witches (Io and Kore, full detail), the ground textures, the dusk look.
- **The test meadow** (Cast of Five repo, `experiments/test-meadow/`): how the two were joined and everything added since
  (Io's 58 cm hat, Kore's face veil, the flying pose, the cheaper cloth, the Look A trees, half the grass, one wind with
  gusts, Talk, the test panel). Its files were copied into `game/shared/` and `game/home-isle/`.
- **New for Home Isle:** the island's cut, the join between the island and the valley, the open sea, the sea as the edge,
  the frame cap ("smooth 30"), and the planting rule that follows Eleven Altars' valley.

## The older games' files are still read at build time

The build reads Eleven Altars' engine and Coven's witch files **from their clones** each time it runs (as the test
meadow's build did). They are never written to. The few changes this game needs are made to copies while building:

- `game/shared/ea_patches.mjs`: changes to Eleven Altars' `world.js` (the dusk light, the colour-change spot, the wind and
  gusts, and letting its valley's height function out for Home Isle)
- `game/shared/glide_patches.mjs`, `cloth_patches.mjs`, `panel_patches.mjs`: changes to Coven's witch files

Each change must be found exactly once, or the build stops and says which. Each is marked with a comment starting
"Altars:" (the older "Altars (glide)", "(cloth)", "(panel)", "(step 3)" marks are the meadow's own steps, renamed).

**Bringing those files into this repo for good is a later decision for Christopher.** Until then, a newer copy of either
game could change what is built (the build will stop if a change no longer fits).

What belongs to this repo already: the Look A tree models (`game/shared/trees/`), every file in `game/`, the cutter.

## The landmarks (Home Isle, step 2)

- **Where:** `isle_layout.js` reads Eleven Altars' own `layout.js` (the Moonstair, the Windneedle, the wells, the Drift,
  the falls and the cave, Elderhollow, Thimble Cottage, the Wellstair, the observatory, the mesas) and `world.js` (the
  eleven little altars) at build time and puts each at its one-third spot. Pieces of one structure keep their full-size
  distances from it. A few spots are nudged so full-size pieces fit; the list is `NUDGES` in that file.
- **What:** `isle_marks.js` builds each landmark with Eleven Altars' own code (`landmarks.js`, and `altars.js` for the
  little altars), full size, with its own solid shapes for walking, climbing and standing. `ea_patches.mjs` lets
  `landmarks.js`'s pieces out and fixes two of its solid shapes that blocked its own stairs (marked "Altars:").
- **The ground:** `isle_world.js` levels the ground under each full-size structure, digs the Wellstair's shaft and the
  Hidden Library's cave at full size, widens the falls' plateau and the gorge's head, and keeps the shaft dry.
- **Cheaper far off:** each landmark has three simpler copies made when the page starts (meshoptimizer, already in
  Coven's files for the witches' lighter levels), shown from where their error is under about one dot on the screen.
- **The look:** a colour grade on Eleven Altars' own landmark material (`covenMat` in `isle_marks.js`).

## Growing (Home Isle, step 3)

- **The rules are Eleven Altars' own** (`game/src/rules/`: XP, levels, altars, learning, flames and passives, weaving),
  bundled from its clone with this game's tables instead of its own: `game/shared/rules/*.json` (witches, abilities, gear,
  altar-pieces, items, levels, xp, recipes, tuning, foes). Every number a person might change is in those tables.
  `tools/home-isle/growth_plugin.mjs` does the swap; `game/shared/growth_patches.mjs` holds the few changes to the copies
  (each found exactly once, marked "Altars:"): named altar pieces (`items.json`) teach while they stand on a built
  altar; carried pieces are used up when an altar is built; the game starts at level 0 so level 1's altar is the first
  one built; five slots; no fight numbers on the Gear screen yet; an amber colour for the crystal cluster.
  Dec 9 follow-up: a level's altar needs its level's candles (set apart from the pieces, in spots of their own) and a
  named piece of its own land (`levels.json`: `candlesPerLevel`, `candlesRequired`, `clustersFrom`, `clusterSizes`, `lands`).
- **The screens**: Eleven Altars' Gear screen (`game/src/gear/screens.js`, `logic.js`) with two hooks for the level and
  the altar pieces carried; the prompt, the Gear button and the altar screen are `game/shared/growth_ui.js`.
- **On the island**: `game/home-isle/isle_growth.js` (Eleven Altars' lesser altars and great altar, its altar models,
  kindling the little altars, finding landmarks, taking what is found, building, resting, the test switches);
  `game/home-isle/finds.json` (where things are found: one small table); `isle_layout.js` `SITE_SPOTS` (where the
  altars stand, with their keep-outs).
- **Christopher's item models**: `tools/home-isle/slim_items.py` packs the five Home Isle altar-piece models small
  (`<work>/gen/items_home.js`, made by the build if missing); `game/shared/items3d.js` makes them back into meshes.
- **Tests**: `tests/home-isle/rules_test.mjs` and `balance.mjs` run with node and no page; `growth.py`, `weave.py`,
  `switches.py`, `altar_sites.py`, `where.py` drive the page.

## The staged fights and the virtual play testers (Home Isle, step 4)

- **One rules file for the fights**: `game/home-isle/fight_rules.js` holds the staged fight's rules with no drawing in
  them (turns, choices, blows, the wraith's threads, the end, luck from one seed). The page (`isle_fight.js`) runs every
  fight through it and only draws what it says; `game/home-isle/spell_list.js` gives her menu to both.
- **The virtual play testers**: `tests/home-isle/testers.js` (one plain rule per player: the card-follower, the Blade
  masher, the one-spell player, the one who never heals or guards, the careful player, the random tapper, the runner).
  `node tests/home-isle/playtest.mjs` plays every fight x kit x tester 200 times in node and writes
  `docs/balance/home-isle.md` and `.json`; the targets are `docs/balance/home-isle-targets.json`.
- **Tests to run after every change** (one at a time): `node tests/home-isle/rules_test.mjs`;
  `node tests/home-isle/playtest.mjs --check` (fails when a fight leaves its targets); and on the page `fights.py`,
  `wraith.py`, `wraith_walk.py`, `wraith_balance.py`, `fight_view.py`, `fight_animals.py`, `fight_dark.py`,
  `beasts_walk.py`, `lesson_pics.py`, `playtest_page.py` (the page and the node runner agree, fight by fight), and the
  earlier ones (`growth.py`, `switches.py`, `walk.py`, `save_load.py`, ...).

## Making the page again

```
sh tools/home-isle/setup.sh                 # once: copies Coven's witch files, installs three.js r187 and esbuild
python3 -I tools/home-isle/cut_home_isle.py # only if the cut changes (writes game/home-isle/isle_data.js)
node tools/home-isle/build.mjs              # writes build/home-isle.html (under a second)
```

Setup needs the clones at `/home/claude/chriskizer91-ops/` (Eleven Altars, Coven) and the Cast of Five repo (for Coven's
make-io and Io's brim). Other places can be given with `ALTARS_EA`, `ALTARS_COVEN`, `ALTARS_VB`, `ALTARS_WORK`.

**On a fresh machine** (done this way on Dec 11, night; all four are read-only copies, never written to):

| Copy | Where | Branch and commit |
|---|---|---|
| Eleven Altars (`Io-and-kore-lighting-the-alters-`) | `/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-` | `main`, `a04b5ed` |
| Coven of the Moon Faire | `/home/claude/chriskizer91-ops/coven-of-the-moon-faire` | `main`, `0c74ab6` |
| The Cast of Five, for setup (Io's brim, make-io) | `/home/claude/the-cast-of-five-on-thariea-` | **`experiment/veil-and-brim`**, `f43624e` (the folder `experiments/` is not on `main`) |
| The Cast of Five, for the item and candle tools (`lib/three/`) | `/home/claude/chriskizer91-ops/the-cast-of-five-on-thariea-` | `main`, `7ae3b28` |

Then `sh tools/home-isle/setup.sh` and `node tools/home-isle/build.mjs`. The page that comes out should be the saved one
byte for byte (`git status` shows `build/home-isle.html` unchanged). On Dec 11 it differed by one character until
`three-mesh-bvh` was held at exactly 0.10.0 (a newer 0.10.1 had come out; the setup script now asks for 0.10.0).

## How the land is made (Home Isle)

1. **The cutter** (`cut_home_isle.py`) reads Coven's map pictures round atlas spot 420, 2732 (one picture pixel = 40 m on
   the map) and writes the island at one third: heights (a third, lifted 2 m), kinds of ground, the border (the coast
   pushed 100 m out to sea), the start, and the spots of Eleven Altars' landmarks and altars. Other land near the frame's
   edge (the next island along) is sunk under the sea, so the ground never ends in a cut face.
2. **The page** (`isle_world.js`) asks Eleven Altars' own valley code for the Moonwood's heights at every point inside the
   rim (about 0.4 million points when it starts). Past the crest, the rim's outer slope falls away as Eleven Altars' own
   map edit has it (`tools/mapedit/patch_island.py`); where his map's ground is higher, the map's ground is kept, rising
   from the crest over 40 m. That join is the one made-up part, and it is marked "Altars:".
3. **Eleven Altars' region kit** then makes it playable, unchanged: smooth heights with detail, ground drawn fine near you
   and coarse far off, the grass, flowers, plants and trees, the water.
4. **What grows** (`isle_place.js`): inside the rim, Eleven Altars' valley's own rule (its forest pattern; pines on the
   rim; willows by its lake; giant glowcaps in its glades; oaks and birches elsewhere), with Coven's Look A trees standing
   in for its oaks, pines and birches. Outside, his map's kinds of ground; the thorny trees on the windy coast.

## What a later land reuses

Everything in `game/shared/` as it is. A new land needs its own folder like `game/home-isle/`: a cut of the map (a copy
of the cutter, with its own spot and size), a "place" file (what grows), and a page file (copy `isle_play.js`: it is the
part that will become the game's one shared page once there are two lands). The build script takes a land's folder;
`tools/home-isle/build.mjs` is the one to copy until then.

## The soundtrack (Dec 23, 2026)

`game/shared/music.js` is kept in the whole game's loader, not in the lands, so a song plays on while a land opens. It reads what is
happening from `window.__M` four times a second; no land's code was changed for it. How a song goes in: `tools/music/README.md`.
The loader's Chapters list was empty until now (its list of lands was never filled in); `build_game.py` and `add_music.py` fill it.
