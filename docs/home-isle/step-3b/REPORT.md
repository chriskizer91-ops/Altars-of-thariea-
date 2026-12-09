# Home Isle, step 3b, stage A: one altar, from the first camp altar to leaving (Dec 9, 2026)

Written by the Opus 5.5 helper (high effort) that built it; saved here by the coordinator, whose own check is at the
end. Christopher, after reading the rules proposal (`docs/plans/leveling-rules.md`): "I want to go ahead with one altar
that grows with Io and Kore. ... Go ahead and build the progression from the first camp altar through leaving Home
Isle." This replaces most of what step 3 built. Stage B (casting in the world, the central rites, Kore's own problem,
first and full forms of spells) is not started.

## Look at these first
1. `home-isle-3b-sheet.jpg` (1080 x 6,813): the walk in 28 phone pictures with captions, the pace table, the numbers.
2. `rules-as-built.md`: one page: each rule, its number, the file it lives in, and which numbers to turn for pace.
3. `screenshots/`: the phone (`phone-01...27`) and laptop (`laptop-01...27`) walks, plus save, weave and panel pictures.
4. `build/home-isle.html` (top of the repo): 15.7 MB, one file, no internet requests.

## What was built
- **Names.** Little altars are now **shrines** ("Kindle the shrine"). Lesser altars are now **camp altars** ("Raise the
  camp altar", "Set my altar", "Rest"). The great altar keeps its name. The hidden test panel's words were changed too.
  Data and file names stay as they were.
- **One altar, the witches' own** (`game/shared/altar_rules.js`). At level L it holds L + 2 pieces and exactly L
  candles. Only the last-set altar counts, and nothing is used up.
  - Pieces come off and go back freely, and XP earned toward a half-learned spell is kept.
  - A set piece's spell can be used at once. The Gear list says "from the altar" (or "from what she wears") until it
    shows "hers for good".
  - When a spell is learned there is one plain line, once ("Io has learned Lunar Mend for good."). The piece is then
    marked "Learned: keep it for its strength, or make room", with its strength shown beside its teaching.
- **Planned in the menu, set at camp.**
  - The Gear screen gains a "Your altar" button. It opens the altar view: the altar drawn close in its own small scene
    (41,264 triangles), its 8 candle spots, its places, and the pieces carried with what each gives and teaches. There
    is no new play-screen button.
  - When the plan is not set, the Gear button shows a small dot and the line reads "Not set yet. Set it at a camp
    altar."
  - At a raised camp altar, "Set my altar" sets a ready plan straight away: the candles kindle, the view turns, and a
    card shows what grew. If nothing is planned yet, it opens the altar view there with "Set my altar here".
  - The set altar is drawn on the camp altar nearest the witches. Raising a camp altar still gives its waiting piece.
  - An opening tip shows once. If the altar is still not built, a reminder comes at the first camp altar.
- **His drip candles** (`tools/home-isle/slim_candles.py` packs them, `game/shared/candles3d.js` draws them, as the
  candle report asks): the glow picture lights the wax, the normal map is the right way up, each flame is its own
  glowing part that flickers, the wax glow moves about 10% with the flames, and each flame has one soft halo 8 times
  its height. One candle, the pair and the three use his three models. The code-built candles stay behind
  `?candles=old`.
- **Levels.** Each level has a bar: 60 XP to level 2 and 120 more to level 3 (`levels.json`). The level is theirs at
  once, the plan gets its extra candle automatically, and the candle and place count from the next set. At level 3 the
  bar stops and reads "the great altar must be lit to grow". XP still teaches, but XP past the stop is not kept.
- **The great altar** (24 m from the Starfall Observatory).
  - It has three dark iron candle holders. Below level 3, "Stand your candles" stands the ones they have, with one
    line: "It asks for level 3. 1 holder stands empty."
  - At level 3, "Light the great altar": the candles light one by one, the altar wakes with Eleven Altars' lit look,
    and the view turns.
  - It gives level 4. The altar grows there and then to 6 places and 4 candles (his cluster of 3 plus a single), and
    the great altar then works as a camp altar.
  - What it asks is a small table in `levels.json` that can also hold rites and shrines; a test row checks this.
- **The wind eases, and leaving.**
  - Once the great altar is lit, the sea wind stops in the north-east sector: the wind's push and the hold at the edge
    both turn off there.
  - The plants round the north-east shore move 0.15 times as much as elsewhere (1.6 times before).
  - Going 4 m past the border there ends the build with one plain card: level, pieces found, shrines kindled, camp
    altars raised, time played, "This is as far as the build goes." A "Back to the island" button returns to play.
- **Saving.**
  - The game saves to the browser's storage when the altar is set, when a camp altar is raised or rested at, and when
    the great altar is lit. It loads on opening, with the witches at the altar they last used and the line "Welcome
    back. Level N."
  - `?fresh` and the panel's "Start over" forget the save. Any other test switch starts a game that is not saved.
  - If storage is refused, the game still plays and says once: "This browser will not let the game save, so progress
    will not be kept after closing."
  - Tested with the page opened as a file.
- **Kept:** XP from landmarks (20) and shrines (15), the five things to wear and what worn gear teaches, flames and
  passives, rest and weave at a camp altar, and everything from steps 1 and 2. The test switches are updated: `?xp=`,
  `?level=1..4` (4 lights the great altar), `?have=all`.

## What was taken out
- The old "Build the altar" level-up screen, one altar per level, older altars adding up, pieces being used up, the
  land rule (`lands` removed from `levels.json`), and the one-level-per-camp-altar rule.
- Drip candles in lilac wax is no longer a find (it was at camp altar 2, which now holds nothing). It is always to hand
  as the look of a cluster of 3. The oath lamps are hidden.
- The old drip candle item model (16) is no longer packed, saving 0.43 MB.
- Eleven Altars' small worn-gear growth mark that came with each altar build is gone. Setting the altar again and again
  would have kept adding it.

## The pace table: the shortest sensible path
Real positions from the page, straight lines, running at 7 m a second, with set times for each action (the helper's
proposals). This is a lower bound on time.

| min | XP | Lv | where | what happened | altar (pieces, candles) |
|---|---|---|---|---|---|
| 0.1 | 15 | 1 | Moon Circle shrine | kindled | 0, 0 |
| 0.6 | 15 | 1 | camp altar 1 | raised, Lilac blossom | **SET 1, 1 (1 changed)** |
| 0.7 to 1.2 | 50 | 1 | Moonstair, Moon Locket, Weaver's shrine, Potion bottle, Rabbit's Tooth | found, took, kindled | 1, 1 |
| 1.3 | 70 | 2 | Thimble Cottage | Io learns Lunar Mend; **LEVEL 2** | 1, 1 |
| 2.1 | 70 | 2 | camp altar 7 | Moonstones | **SET 3, 2 (2 changed)** |
| 3.2 | 85 | 2 | camp altar 5 | Briar crowns | **SET 4, 2 (1 changed)** |
| 3.6 | 120 | 2 | Elderhollow | Long Reach (both), Gale Knot | 4, 2 |
| 3.8 to 5.1 | 165 | 2 | Silver Thimble, 3 shrines, camp altar 2, Briar Sickle, Brass crescents | | 4, 2 |
| 5.1 | 180 | 3 | Starfall Observatory | Eager Hands, Evergreen; **LEVEL 3, the bar stops** | 4, 2 |
| 5.4 | 180 | 4 | the great altar | lit, LEVEL 4 | **SET 5, 4 (1 changed)** |
| 6.5 | 180 | 4 | out over the north-east edge | the end card | |

- **Shortest path:** the great altar lit at 5.4 minutes, the end card at 6.5 minutes, 1,157 m, 3 sets of the altar.
- **Doing everything first:** the great altar at 13.7 minutes, out at 14.7 minutes, 2,473 m, 7 sets. The sets change
  1, 2, 1, 3, 4, 2, 4 and 1 pieces.
- **The answer to his question, on paper:** only one moment has a bar filling and 3 or more pieces changing together
  (6.4 minutes, 3 pieces, when doing everything). The 4-piece swaps come from finding new pieces, not from bars
  filling.
- The bar stops at 180 XP of the island's 345, so about half the XP is earned with the bar stopped (it still teaches).
- Full rows: `tests/home-isle/results-pace-step3b.json`; the player model: `tests/home-isle/pace_policy.js`.

## The numbers (Phone setting, 640 x 400 views, as in step 3)

| | Step 3 | Now |
|---|---|---|
| Average of 120 views | 1.76 M | 1.76 M |
| Heaviest of the 120 (aim: under 2.1 M) | 2.00 M | 2.02 M |
| Heaviest beside an altar | 1.98 M | 1.99 M |
| Great altar lit, 3 candles, level 4 altar | | 1.97 M |
| Candles at the great altar (holders / set altar) | | 11,838 / 26,068 triangles |
| The altar view in the menu | 1.83 M (the build screen) | 41,264 triangles |
| Page size | 14.9 MB | 15.7 MB |
| Phone thinking time, standing / gliding | 7.8 / 12.0 ms | 8.2 / 12.4 ms |

His candle models add 1.21 MB to the page. Altars and growing take 0.1 ms of the thinking time. This machine has no
graphics chip, so it gives no real frame rates.

## Checks (all on the final build, 0 page errors and 0 requests to the internet)
- `rules_test.mjs` 57 of 57. `balance.mjs` rewritten and runs.
- `growth.py` 52 of 52 on the phone and 52 of 52 on the laptop.
- `switches.py` 12 of 12. `weave.py` 9 of 9. New `save_load.py` 9 of 9.
- New `pace.py`. `measure.py` parts 0, 1, 3 and a new part 4 (the great altar and the altar view). The panel's timing
  run passes.
- Steps 1 and 2: `checks.py` passes (the witches are still held at the coast in the swim and glide tests);
  `landmarks.py` passes (the stairs, the Sky Garden and the Drift routes all land).

## Calls he can overrule
- A candle gives **2 flames**, so flames are 6, 8, 10 and 12 at levels 1 to 4.
- The bars stay at 60 and 120, the bar stops at level 3, and the great altar gives level 4.
- **The way out is the north-east edge.** Eleven Altars' notes put Home Isle "off the south-west coast of Aethermoor",
  so the mainland lies north-east. The eased sector is 25 degrees either side of north-east, and the build ends 4 m
  past the border.
- Candle sizes: candles on the ground stand **2 times his size (48 cm)** so they read on a phone; the great altar's
  candles stand **3 times (72.5 cm)**. The holders are plain iron stands made by the helper, 0.55 m tall, 3 m in front
  of the altar.
- Drip candles are always to hand, not found, and the oath lamps are hidden.
- Where the game stands candles for you: one more each level, and at level 4 the cluster at the front spot and the
  single at the back spot.
- The plants near the north-east shore move 1.6 times as much before the wind eases. This slightly changes how that
  shore looked in steps 1 and 2.
- Saving also happens when a camp altar is raised. On loading, the witches start at the last altar they used.
- All new wording is the helper's: the opening tip, "Stand your candles", "Welcome back", the end card and its button.
- The action times in the pace table are guesses.

## What is rough
- The easing is mostly visible over the water. The land along that bearing ends about 90 m before the wind zone, and
  the calmer plants are hard to see in a still picture.
- The menu shows a generic camp altar, not the one she stands at.
- Eleven Altars' rest sheet still says "the game is saved" even when storage was refused or in a test run.
- In the reopened-save picture, the witch hides much of the altar.
- Pace times are straight lines; paths, walls and water are not counted.

## What could not be checked here
- A real Pixel 7a: frame rate and touch feel. Sound.
- Loading saves from older builds (there is only version 1).
- The older step 3 tests (`clusters.py`, `altar_sites.py`, `where.py`, `smoke.py`, `shots*.py`) were not run again.
  Some use the removed build screen or the Drip candles' old find spot.

## What stage B needs
- Rite ids and a record of which rites are done, passed to the great altar's check (the table and code already take
  them).
- What casting in the world is: which spells act on what, and where in the page.
- Kore's problem-solving piece.
- Data for each spell's first and full forms.
- How rite XP (30 each) should work with the bar's stop.

## Files
- **Added:** `game/shared/altar_rules.js`, `game/shared/candles3d.js`; `tools/home-isle/slim_candles.py`,
  `make_sheet3b.py`; `tests/home-isle/pace_policy.js`, `pace.py`, `save_load.py`, `retake3b.py`, and the
  `results-*-step3b.json` files; this folder.
- **Changed:** `game/home-isle/isle_growth.js` and `game/shared/growth_ui.js` (both rewritten);
  `game/home-isle/isle_play.js`, `finds.json`; `game/shared/rules/levels.json`, `altar-pieces.json`, `items.json`;
  `game/shared/growth_patches.mjs`, `ea_patches.mjs`, `trees.js`, `look.js`, `panel.js`;
  `tools/home-isle/build.mjs`, `slim_items.py`; `tests/home-isle/growth.py`, `rules_test.mjs`, `balance.mjs`,
  `switches.py`, `weave.py`, `measure.py` and their results; `build/home-isle.html`.

## The coordinator's check (Dec 9, 2026)

- **Looked at the whole sheet** in four parts.
- **Ran the rules test myself:** 57 of 57.
- **Opened the page myself** in a phone-shaped window on the Phone setting, fresh: 0 page errors, 0 requests to the
  internet. The Gear button shows its dot from the start.
- **Walked Io to the nearest camp altar myself** (3.5 seconds), tapped "Raise the camp altar", then "Set my altar". The
  altar view opened with the Lilac blossom offered ("Teaches Lunar Mend (Io 0 of 40 XP)"), one candle already standing
  on the little map, and "Not set yet. Set it at a camp altar." I tapped the piece, then "Set my altar here". The card
  read: flames 4 to 6 for both witches, heals 0% to 4%, "Io begins to learn Lunar Mend (0 of 40 XP)."
- **The set altar and the save:** after setting, the page held level 1, 6 flames, the altar set at camp altar 1 with
  the Lilac blossom and one candle, and a save in the browser's storage.
- **Readable on the phone:** the smallest text in the altar view is 11.5 pixels (the line naming a piece's kind and
  strength). His drip candle stands lit on the ground in front of the altar, glowing, in the altar view and in the
  world.
- **The changed files match the helper's list**; the other four repos have no changed files.
- **Not re-run by the coordinator:** the two 52-step walks, saving and loading, weaving, the switches, the pace model,
  the measure, and steps 1 and 2's checks. Those are the helper's results.

**What the coordinator wants Christopher to know before he plays:**

- **Home Isle is short as it stands.** The shortest path lights the great altar in about 5 minutes and doing everything
  takes about 15, by the helper's model (a lower bound: straight lines at a run). His aim of 10 to 15 hours over eleven
  lands is about an hour a land. The rites, casting and creatures of later stages will add time, but the bars (60 and
  120 XP) are also low for an island that will hold more. This is the first thing to tune once he has felt it.
- **Level 2 arrives early.** On the shortest path the second level comes at 1.3 minutes, before the second camp altar.
- **Saving on his phone is not proven.** It works when the page is opened as a file on this machine. A page opened from
  a phone's downloads may be refused storage by the browser; the page then says so once and plays on. If he sees that
  line on the Pixel, the page needs to be put somewhere it can be opened by a web address.
