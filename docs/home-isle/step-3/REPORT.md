# Home Isle, step 3: the altar (Dec 9, 2026)

Written by the Opus 5.5 helper (high effort) that built it; saved here by the coordinator, whose own check and balance
notes are at the end. Christopher's go-ahead: "Yes let's move on to step three". Coven of the Moon Faire, Eleven Altars
and the test meadow were only read.

## Look at these first
- **`home-isle-3-sheet.jpg`:** one tall picture for the phone, 1080 x 7,736: the walk from no altar to level 3 in phone
  pictures, the altar screen and the witches' screen, weaving, a map of where things are found and built, the balance
  table and the numbers.
- **`build/home-isle.html`** (top of the repo): the page. One file of 14.9 MB that needs no internet.
- **`rules-as-built.md`:** the rules in plain words, one page, with where each number lives.
- **`screenshots/`:** `phone-01` to `phone-22` (a phone-shaped window, 412 x 915, touch); `laptop-01` to `laptop-22`
  (the same walk on the Laptop setting, 960 x 540); `weave-1` to `weave-5`; `phone-panel-growing` (the test panel);
  `14` and `15` (the test panel's run).
- **Also here:** `where-map.png` (the map alone).

## What was built, and from what
**Eleven Altars' own tested rules** (`game/src/rules`) are built into the page from its clone. They read this game's
tables (`game/shared/rules/`) instead of their own. Where Christopher's decisions differ, a few small changes are made
to the copies, each found exactly once (`game/shared/growth_patches.mjs`), as with the landmarks.

- **XP and levels:** one XP total and one level for both witches.
- **Altars:** an altar for each level holds the level + 2 pieces, at most 1 + half the level of them candles. XP for a
  level is 30 x level x (level - 1). All of these are Eleven Altars' numbers.
- **Strength:** pieces add strength by their kind (Eleven Altars' table): a candle gives 2 flames, a crystal 1 magic,
  and so on.
- **The group rule:** the named altar pieces teach while they stand on a built altar (`items.json`). Which piece
  teaches what is the catalog's level plan (`docs/catalog/11-what-teaches-what.csv`).
- **Five things to wear:** blade, bangle, ring, charm, necklace. No hats or robes. Of the 12 Home Isle pieces, three
  teach (the catalog's "Teaches"): the Briar Sickle, the Leather Bracers and the Silver Thimble. The rest add strength.
- **Learning:** a spell is learned for good once enough XP is earned while its teacher is on an altar or worn (Eleven
  Altars' rule).
- **Flames:** flames switch passives on. One that costs too much is refused, in Eleven Altars' words.
- **Always known:** what the costumes taught (Green Hands, Unquiet Tongue), as decided on Dec 7.

**XP without creatures** (Eleven Altars' own amounts and lines):
- Reaching a landmark the first time: 20 XP. Nine landmarks, each with Eleven Altars' own line.
- Kindling one of the eleven little altars: 15 XP. Walk up, one prompt, "Kindle the altar". The altar wakes with smoke
  and candle flames.

**Building:**
- Eleven Altars' eight lesser altar sites and its great altar are placed full size at their one-third spots, each its
  own model. They were checked the way step 2 checked the landmarks.
- A lesser altar sleeps in the ground until "Raise the altar".
- When a level is ready there is "An altar wants to rise." and a gold dot on the Gear button. "Build the altar" at a
  raised lesser altar opens the altar screen: the altar close up; a list of what is carried, each row saying what the
  piece gives, what it teaches, to whom, and for how much XP; the count of pieces and candles, and what they give as
  they are set.
- "Raise the altar": the candles kindle, the view turns round the altar, and a card shows what grew, in numbers, and
  what each witch begins to learn.
- The altar stays in the world with its pieces on it. These are Eleven Altars' workshop pieces, and Christopher's own
  models where the piece is one of his: Little crescent knives, Brass crescents, Briar crowns, Drip candles in lilac
  wax, Lilac blossom.

**Seeing it:** the one new button, **Gear**, opens Eleven Altars' own Gear screen. It shows this game's level box at
the top (level, XP, how much more to the next altar); what each witch knows for good, and her strength numbers; what
she wears (five slots); what she is learning, with bars; the passives and their flames (switched on and off there); the
altar pieces and gear carried. Wearing a piece shows what changes before it is worn.

**Also in, from the "if it fits" list:**
- **Resting** at a raised lesser altar ("Rest"): her light comes back and Eleven Altars' altar sheet opens. Nothing is
  saved.
- **Weaving** there, with Eleven Altars' own screen: the herb knife and the Ember Bangle make the Cinder Crescent; the
  Moon Sickle and the Bone Bangle make the Ossuary Scythe.

**Left out, as the plan says:** creatures, fights, casting spells, people, a town, shops, story, the rites, the
Starfall, Noi's airship, saving, maps. The gear's own models are also left out (see below).

**Progress is not saved between visits.** Closing the page starts again from no altar. Saving is step 6.

## The numbers
Measured the step 2 way (640 x 400, 120 views, plus 70 beside landmarks). This time every lesser altar is raised and
three altars are built, and there are 18 more views beside the altars. Results:
`tests/home-isle/results-measure-step3.json`.

| | Phone, step 2 | Phone, now | Laptop, step 2 | Laptop, now |
|---|---:|---:|---:|---:|
| Start view | 1.86 M | **1.88 M** | 2.63 M | **2.76 M** |
| Average of 120 views | 1.75 M | **1.76 M** | 2.25 M | **2.27 M** |
| Heaviest of the 120 | 1.92 M | **2.00 M** | 2.77 M | **2.90 M** |
| Heaviest beside a landmark | 1.95 M | **1.99 M** | 3.00 M | **3.02 M** |
| Heaviest beside an altar | | **1.98 M** | | **2.89 M** |
| The altar screen's view (level 3's altar, 5 pieces) | | **1.84 M** | | **2.39 M** |
| From the air | 1.06 M | **1.06 M** | 1.59 M | **1.69 M** |
| Draw calls, average | 185 | **187** | 202 | **211** |
| Thinking a frame, standing (Phone) | 7.1 ms | **7.8 ms** | | |
| Thinking a frame, gliding (Phone) | 9.9 ms | **12.0 ms** | | |
| Page size | 10.9 MB | **14.9 MB** (14,854,644 bytes) | | |
| Starting up, on this machine | 15 s | **17 s** | 17 s | **18 s** |

- **Phone triangles:** the heaviest view anywhere is 2.00 million, under the 2.1 million aim. Each of the three heaviest
  views has the great altar in it: 91,000 triangles on the Phone, drawn within 200 m. A raised lesser altar is 15,000.
  Level 3's altar with its five pieces is about 37,000.
- **Thinking:** the altars and growing take 0.1 ms a frame, standing and gliding (the test panel's own line). The
  totals are higher than step 2's, but this machine wobbles: in the same run, the panel's own "as it is, again" lines
  read 10.7 ms standing and 9.7 ms gliding. Read them as no change from growing.
- **Page size:** 14.9 MB, under the 16 MB aim. The new 4.0 MB is: Christopher's five item models, 1.8 MB (packed, every
  point kept, pictures at 512 px); Eleven Altars' great altar, 1.4 MB of baked stone; its lesser altar, 0.4 MB; the
  code, about 0.3 MB.

## Checks
Every run had 0 page errors and asked nothing of the internet, on both the Phone and the Laptop settings.

- **`rules_test.mjs`** (no page; `results-rules.json`): 37 of 37.
  - XP for levels 1 to 3 is 0, 60 and 180. Every level's XP, size and candle holders match Eleven Altars'. What each
    kind gives matches too.
  - A level 1 altar takes 3 pieces and 1 candle. It refuses a fourth piece, a second candle, and a piece not carried.
  - Learned for good from an altar: Long Reach at 30 XP on the altar (Eleven Altars learns it at the same 30 XP, worn).
    Emberleaf at 40, not before. Gale Knot for Kore only.
  - Learned from worn gear: Bramble Cradle (Leather Bracers) and Eager Hands (Silver Thimble). Thorn Waltz (Briar
    Sickle): taken off at 60 of 70 it is lost but the 60 is kept; worn again it is learned at 70 and kept for good.
  - Flames: Long Reach lights with 4 flames. Unquiet Tongue is refused ("needs 5 flames; only 2 are free"), the same
    rule and words as Eleven Altars. A candle gives 2 more flames.
  - Weaving makes the Cinder Crescent.
- **`growth.py phone` and `growth.py laptop`** (`results-growth-*.json`): 30 of 30 each, every tap made on the page's
  own buttons. The walk:
  1. Starts with no altar and 0 XP.
  2. Kindles the Moon Circle Altar (+15).
  3. Walks toward the Moonstair and finds it 18 m out (+20, 35 XP).
  4. Raises three lesser altars and gets the pieces on them.
  5. Builds level 1 through its screen (three pieces; a fourth is refused). Both witches grow: magic 4 to 6, and 3 to 5.
  6. Lights Green Hands (3 of 4 flames). Unquiet Tongue is refused ("needs 5 flames; only 1 are free").
  7. Learns Emberleaf, Lunar Mend and Gale Knot from the altar.
  8. Takes the Rabbit's Tooth and the Leather Bracers and wears them.
  9. Builds level 2 (flames 4 to 8). Learns Bramble Cradle from the bracers.
  10. Finds every landmark and kindles every little altar (345 XP), then builds level 3.
- **`weave.py`** (`results-weave.json`): 9 of 9. Rest at a lesser altar, weave both level 3 blades, Kore wears the
  scythe.
- **`switches.py`** (`results-switches.json`): 6 of 6. `?xp=200`, `?level=2`, `?have=all`, and the test panel's
  "+60 XP" and "Next level now".
- **`altar_sites.py`** (`results-altar-sites.json`): the full-size check of the nine altar sites. None needed a nudge.
- **Steps 1 and 2's checks still pass on the new page** (files ending `-step3`): `checks.py` (the valley loop, the
  coast in 46.8 s, the sea and wind edges, a 1.39 m jump, the Moonleap, the 455 m glide off the rim, Talk with the veil
  at 0.5 and back to 0.25, swap, the frame cap); `landmarks.py` (sizes, walls, the three stairs, four updrafts, the Sky
  Garden in 39.6 s, all Drift landings); `smoke.py`; `panel_run.py` (Smooth 30 on, the test runs to the end, everything
  put back).
- **Every picture was looked at** in the phone-shaped window. Fixed along the way: Eleven Altars' workshop pieces were
  far too big on a lesser altar's table (the galaxy pot covered it) and are now shrunk to fit; a black picture on the
  Laptop setting, from points with no direction in the workshop pieces (step 2's fix is now applied to them too);
  messages showed through the altar screen; the Briar Sickle lay where she stands to kindle the Thornroot Altar.

## The balance table (for the coordinator; nothing tuned)
From `tests/home-isle/balance.mjs` (`results-balance.json`), worked out by the rules themselves.

**Where XP comes from on this page:** 9 landmarks x 20 = 180; 11 little altars x 15 = 165. **In all: 345.**

Not here yet: the six rites (Eleven Altars gives 30 each, 180 in all); the Islet, 20 (its ring of stones was not placed
in step 2, so its line would not be true); beasts (step 4). Eleven Altars says its valley holds about 800 XP in all.

**XP each level needs:** level 1: 0; level 2: 60; level 3: 180; level 4: 360.

| Spell or ability | Plan level | XP Io / Kore | Taught by | Found |
|---|---|---|---|---|
| Emberleaf | 1 | 40 / - | Crystal cluster | lesser altar 5 |
| Gale Knot | 1 | - / 50 | Moonstones | lesser altar 7 |
| Long Reach (passive, 2) | 1 | 30 / 30 | Briar crowns | lesser altar 6 |
| Lunar Mend | 1 | 40 / - | Lilac blossom | lesser altar 1 |
| Bramble Cradle | 2 | 50 / - | Leather Bracers (worn) | Lantern Mesa beacon |
| Hearthheart (passive, 4) | 2 | 50 / 50 | Galaxy pot | lesser altar 4 |
| Moon's Tithe (passive, 4) | 2 | 50 / 50 | Brass crescents | Starfall Observatory |
| Rootsnare | 2 | 40 / 60 | Bowl of moonstones | Wellstair |
| Thorn Waltz | 2 | - / 70 | Briar Sickle (worn) | Thornroot Altar |
| Eager Hands (passive, 3) | 3 | 60 / 60 | Silver Thimble (worn) | Elderhollow |
| Evergreen (passive, 11) | 3 | 100 / 120 | Potion bottle | Thimble Cottage |
| Last Laugh (passive, 6) | 3 | - / 70 | Splintered shards | lesser altar 3 |
| Tidewhisper | 3 | 50 / - | Galaxy jar | Hidden Library |
| Waken the Blade (passive, 3) | 3 | 50 / 40 | Little crescent knives | lesser altar 8 |

**Flames against passives:**
- Each witch starts with 4 flames. The altars of levels 1 to 3 have 5 candle holders, so at most 14 flames each.
- By level 3, the passives Io could have cost 35 flames: Green Hands 3, Unquiet Tongue 5, Long Reach 2, Hearthheart 4,
  Moon's Tithe 4, Eager Hands 3, Waken the Blade 3, Evergreen 11. Kore's cost 38: no Green Hands, but Last Laugh 6.

**A player who does everything here, no fights (345 XP), building each altar as soon as it can be:**
- **Teachers first** (11 teaching pieces and 1 candle on the 12 places of three altars): level 3, and everything
  learned: Io 11 of 11, Kore 10 of 10. But only 6 flames each, against 35 and 38 of passives.
- **Candles first** (5 candles, 14 flames): level 3, but 3 each are not learned here, because their teachers don't fit
  on an altar: Io: Tidewhisper, Waken the Blade, Evergreen. Kore: Waken the Blade, Last Laugh, Evergreen.
- **When an altar is built matters.** Only XP earned after a piece is set counts. In the phone walk-through, level 3's
  altar was built at 330 XP. Its pieces had 15 XP left to teach, and nothing on it was learned.
- Level 1's altar holds 3, but the plan has 4 level 1 teachers, so one has to wait for level 2's altar.
- 345 XP is 15 short of level 4 (360). With the six rites (+180) the witches would pass level 4 before leaving.

**The helper's suggestions, kept apart from the above (not made):**
1. Count the witches' own candles outside the pieces (Eleven Altars' candle holders as extra places), so flames don't
   take places from teachers. Or let level 1's altar hold 4.
2. If Home Isle should end at level 3 once the rites and beasts are in, raise level 4 above the island's total, or give
   the rites less XP.
3. Evergreen (11 flames) can't be lit on Home Isle alongside other passives (14 at most). That may be how Eleven Altars
   meant it.

## Calls made (Christopher can overrule any of them)
1. **The witches start before their first altar.** Level 1's altar (3 pieces) is built at 0 XP, so the altars are 3, 4
   and 5 pieces as the level plan says. In Eleven Altars they start at level 1 with no altar built, and the first one
   built is level 2's.
2. **Kindling a little altar is walking up and one prompt.** In Eleven Altars a little altar is kindled by a spell cast
   at it, or by its rite.
3. **The altar screen is a list with fixed places on the altar**, not Eleven Altars' Altar Workshop with free placing.
   The workshop opens two more drawing surfaces of its own, which is too heavy for the phone. The screen's words and
   order are Eleven Altars' level-up.
4. **Briar crowns and the Galaxy jar count as basic pieces** (a little blade, a crystal). Eleven Altars counts those
   looks as finer pieces, and finer pieces only come from level 4.
5. **The crystal cluster is shown amber** (Eleven Altars' own amber), for "the orange Amber Crystal" on the altar.
6. **The witches' own candles are always to hand**, as in Eleven Altars' workshop tray. "Drip candles in lilac wax" is
   Home Isle's own candle, found once.
7. **Where the altar pieces are found** (`game/home-isle/finds.json`, one small table). One waits at each lesser altar
   and is found when it is raised. Four are in the island's old places: Brass crescents at the observatory (Eleven
   Altars has "brass orrery rings" there); the Bowl of moonstones at the Wellstair's pool of stars; the Potion bottle
   at Thimble Cottage; the Galaxy jar in the Hidden Library. Eleven Altars says pieces are found at lesser altars, in
   ruins, and from beasts.
8. **The gear is where step 2's map put it** (still unanswered), at exact spots: the Rabbit's Tooth in front of the
   cottage; the Moon Locket on the Moonstair's top; the Silver Thimble on Elderhollow's deck; the Bone Bangle on the
   Wellstair's floor; the Briar Sickle to one side of the Thornroot Altar's front (not where she stands to kindle it).
9. **One level's altar to each lesser altar.** Eleven Altars lets a second altar be built on the same one.
10. **The great altar stands where Eleven Altars' game stands it:** 24 m from the observatory toward the valley's
    middle, at the Low Mesa's foot. It doesn't fit on the observatory's floor: the telescope is in the middle of a 7.5 m
    room, and the dais is 3.3 m across with lanterns at 3.7 m. It stays dark: in Eleven Altars it lights when the Star
    breaks.
11. **No lights added.** The altar models' own candle lights are taken out (step 2's call 9). Their candles and glows
    still kindle.
12. **Eleven Altars' workshop pieces are shrunk** to stand within 24 cm across and 36 cm tall on a lesser altar's table.
13. **The Islet is not one of the places that give XP** (its ring of stones was not placed in step 2).
14. **The Leather Bracers and the Silver Thimble add no strength:** the catalog gives them no numbers.
15. **Lunar Mend and Bramble Cradle** take the catalog's suggested XP (40 and 50). Their one-line texts are Coven's.
16. **Draw distance:** on the Phone setting a lesser altar is drawn within 140 m and the great altar within 200 m. On
    the Laptop, 300 m.
17. **The one new button is "Gear"**, Eleven Altars' own name for that screen. Its fight numbers are left out until
    there are fights. Its line "The new blade shows in her hand" is left out, since there are no blade models here yet.
18. **The prompt's words:** "Kindle the altar", "Raise the altar", "Build the altar" and "Rest" are Eleven Altars'.
    "Take the ..." is new.
19. **The lesser altars have no solid shape** (as in Eleven Altars): the witches can step into a table.

## What is rough
- A kindled little altar changes only a little on the Phone setting: smoke and candle flames, no glow, no light.
- The pieces sit in fixed places on the table and mix with the lesser altar's own candles, bowl and bottle.
- The great altar adds 91,000 triangles on the Phone within 200 m, though nothing can be done at it yet.
- Messages queue: after a burst of deeds they come one after another, quicker, for a few seconds.
- On the Laptop's altar screen, the top box covers a little of the altar.
- On this machine the Gear screen's flame mark (Eleven Altars' candle sign) shows as a box, because there is no emoji
  font here. The Pixel shows it.
- The witches can stand inside a lesser altar's table.

## What could not be checked here
Real frame rates on the Pixel 7a and the MSI; how the prompt and the list feel under a thumb; how his models and the
kindled altars look on a real screen; the chime (sound can't be heard here).

## What bringing the six rites across would take
- Eleven Altars' `rites.js`: the six puzzles and their panel, small and self-contained, on the six rite altars
  (Borrowed Flame, Briar Bell, Glasswater, Weaver's, Star Orrery, Alderroot).
- Its `fieldspells.js` for what they teach: Lantern Sight, Windcall, Moonstep, Threadbridge, Starfold, Vinecall. These
  are cast in the world, which needs a cast button on the play screen.
- Each rite gives 30 XP more (180 in all), which changes the balance above.

## The gear's models (not done)
They are Eleven Altars' blade and trinket kits (`game/src/blades`, `gear/trinkets.js`), baked as the page starts.
Bringing them in would take about 1 MB more, places on the Coven witches' hands and belts to hang them, and a swap when
the Gear screen changes a piece.

## What step 4 will need
- **XP from creatures:** Eleven Altars' deeds `calmBeast` (10), `cutThread` (4) and `cutEntity` (40) are already in
  `xp.json`. Call `growth.deed(name)`.
- **Fight rules:** already in the page with this game's tables (`fight.js`: spell and blade hits, the Witching Hour,
  statuses). The witches' numbers come from `R.stats`. Turning the Gear screen's fight numbers back on is one switch
  (`ALTARS_NO_FIGHTS` in `growth_ui.js`).
- **A witch's light:** the rules hold it (`R.stats(...).light`), but the page still keeps its own 100, as in step 1.
- **Pieces from beasts** ("dropped by freed beasts as thanks"): a row in `finds.json` can be a beast.
- **Saving (step 6):** Eleven Altars' `R.save` and `R.load` are already bundled. The altars raised, places found, altars
  kindled and what was taken are in `isle_growth.js` (`summary()`).

## How to rebuild
- Run `sh tools/home-isle/setup.sh` once, then `node tools/home-isle/build.mjs`. It runs `slim_items.py` if its file is
  missing.
- Tests with no page: `node tests/home-isle/rules_test.mjs` and `node tests/home-isle/balance.mjs`.
- Page tests: `python3 -I tests/home-isle/growth.py phone` (and `laptop`), then `weave.py`, `switches.py`,
  `altar_sites.py`, `where.py`.
- Step 1 and 2's tests: run them with `ALTARS_STEP=step-3`.
- Triangles: `measure.py <phone|laptop> <0-4> results-measure-step3.json '&level=3&have=all'`. Part 4 uses
  `'&level=2&have=all'`.
- Sheet: `python3 -I tools/home-isle/make_sheet3.py`.

## Files
- **Added:** `game/shared/rules/` (abilities, altar-pieces, foes, gear, items, levels, recipes, tuning, witches, xp);
  `game/shared/growth_patches.mjs`, `growth_ui.js`, `items3d.js`; `game/home-isle/isle_growth.js`, `finds.json`;
  `tools/home-isle/growth_plugin.mjs`, `slim_items.py`, `make_sheet3.py`; `tests/home-isle/rules_test.mjs`,
  `balance.mjs`, `growth.py`, `weave.py`, `switches.py`, `altar_sites.py`, `where.py`, and their results files; this
  folder.
- **Changed:** `game/home-isle/isle_play.js`, `isle_marks.js` (each little altar has its own light), `isle_layout.js`
  (the altar sites and their keep-outs); `game/shared/panel.js` (the growing switches, and the altars' share of the
  thinking); `tools/home-isle/build.mjs`; `tests/home-isle/measure.py`, `landmarks.py`; `docs/how-it-is-built.md`;
  `build/home-isle.html`.

## The coordinator's check (Dec 9, 2026)

- **Looked at the whole sheet** in four parts: the walk, the altar screen, the Gear screen, weaving, the map, the
  balance table and the numbers.
- **Ran the rules test and the balance script myself:** 37 of 37, and the same balance table.
- **Opened the page myself** in a phone-shaped window on the Phone setting: 0 page errors, 0 requests to the internet.
  It starts with no altar and 0 XP.
- **Walked Io to the nearest little altar myself** (the Moon Circle Altar, 18 m from the start, 2 seconds): the prompt
  "Kindle the altar" appeared, 179 by 56 pixels. I tapped it on the page: 15 XP, and the prompt went away.
- **Opened the Gear screen by tapping its button:** readable in the phone window; its smallest text is 11 pixels (the
  labels under the strength numbers).
- **Kore's walking veil** is still 0.25.
- **The changed files match the helper's list.** Coven of the Moon Faire, Eleven Altars and the test meadow's repo have
  no changed files. The `docs/decisions.md` change the helper noticed was the coordinator recording the go-ahead.
- **The helper could not write this file** (a rule for helpers); it handed the text over and it is saved here as given,
  lightly shortened in the lists.
- **Not re-run by the coordinator:** the two 30-step growth walks, weaving, the switches, the altar-site check, the
  measure, and steps 1 and 2's checks. Those are the helper's results.

## The coordinator's balance notes (proposals; nothing changed)

The plan said Fable 5.2 checks the balance. The rules work as Eleven Altars' do; three things do not fit together yet.

1. **Candles and teachers fight for the same places.** In Eleven Altars the altar's pieces only gave strength, and gear
   did the teaching, so giving a place to a candle cost a little strength. Under Christopher's group rule the altar's
   pieces also teach. Home Isle's three altars have 12 places and there are 11 teaching pieces, so there is room for
   one candle: 6 flames, against passives that cost 35 (Io) and 38 (Kore). Taking the 5 candles the altars allow means 3
   spells each are never learned here. **Proposal:** candles get their own holders beside the pieces (level 1: 1, level
   2: 2, level 3: 2, Eleven Altars' own counts), so an altar of level 3 is 5 pieces and up to 2 candles. Then every
   teacher fits with one place to spare, and the witches have 14 flames. 14 against 35 is still a real choice, which is
   what flames are for.
2. **The level plan's level 1 does not fit its altar.** It has 4 things taught by altar pieces and an altar of 3. That
   was the coordinator's mistake in the level plan, not the helper's. With proposal 1 it still does not fit by one.
   **Proposal:** move Long Reach's teacher (Briar crowns) to level 2, where the altar has a place free once the candles
   have their own holders; or let level 1's altar hold 4.
3. **The island holds more XP than three levels.** 345 XP is on the page now and level 4 opens at 360. The six rites
   (180) and any creature at all take the witches past level 3 before they leave. **Proposal, for when step 4 is
   built:** a level's altar needs its land's named altar piece, so level 4 cannot be built until Mirrormere, however
   much XP is earned. XP earned past that still teaches what is on the altars and worn.

Smaller notes:
- **Building late wastes learning** on this page, because only XP earned after a piece is set teaches it, and this page
  has a fixed 345 XP. Once creatures give XP (step 4) this stops being a dead end. Until then, build each altar as soon
  as "An altar wants to rise" appears.
- **The great altar** is the reason the heaviest phone view rose to 2.00 million triangles (aim 2.1) and is 1.4 MB of
  the page, and nothing can be done at it until the Starfall. It could be left out until step 6.
- **Page size** is 14.9 MB against a 16 MB aim the coordinator set. Step 4 brings creatures and the arena (the arena
  page alone is 8 MB), so the one file will pass 16 MB then. The aim is the coordinator's, not Christopher's; the test
  meadow page he played was 20.9 MB.

## Follow-up, Dec 9: candles and the two balance fixes

Built by the same Opus 5.5 helper after Christopher answered the balance notes above: "Yes, you can put all three to
work. I think placing candles absolutely needs to be a part of the equipment to level up with ... we need to add room so
that when someone is building their altar, like setting it up how they want, they can have a bunch of candles." and then
his rule: "each level requires a candle. So level 1, you have 1 candle. Level 2, you have 2 single candles. Level 3, you
have 3 single candles. Level 4, you get a cluster of 3 candles or a cluster of 2 candles. And then level 20 is 20
candles that could be spread out in multiple clusters of 3, maybe, or more."

Where this section and the report above differ (candles as pieces, 14 flames, the Briar crowns at level 1, level 1
ready at 0 XP), this section is the newer one. `rules-as-built.md`, the sheet and the screenshots show the new rules.

### What changed

**1. Candles: his rule.**
- An altar of level L needs exactly L candles: 1, 2 and 3 on Home Isle. They take none of the L + 2 piece places.
- From level 4 the candles may stand in clusters of 2 or 3. That is in the data for all 20 levels; Home Isle uses
  singles. All of it is in `game/shared/rules/levels.json`.
- **What a candle counts as: 1 flame** (a tall candle 2). This is the coordinator's proposal, since he said "I don't
  know what the candles will count as". It is in one place, `altar-pieces.json`.
- **Pieces stay a choice, candles are required.** An altar may be raised with fewer than L + 2 pieces. It needs at
  least one piece of its own land, and all its candles. Until then "Raise the altar" stays off and the screen says what
  is missing ("Still to set: 1 more candle."). The count reads "1 candle to set", then "1 of 1 candle set".
- **Arranging the candles is built.** The altar screen shows a small map of 8 candle spots round the altar, seen from
  above with its front at the bottom. Tap a spot to set a candle there, tap again to take it back; "Set them for me"
  does it for you. In the world the candles stand on the ground in a ring 1.2 m round the altar, each on an iron dish,
  one and a half times the size of a table candle, so they never crowd the table. A built altar now burns fully lit.
- **Drip candles in lilac wax** (his model): once found, it is a look the altar's candles can take. It is not used up
  and does not change the count. His model is three drip candles, so as the look of one counted candle it shows three;
  it would fit better as the cluster of 3 from level 4.
- **Candle looks that exist today** (`screenshots/candle-looks-beside-io.jpg`):

  | Look | Whose | Candles in it | Triangles | Could stand in for |
  |---|---|---|---|---|
  | Candle | Eleven Altars' workshop | 1 | 1,140 | a single (in use now) |
  | Candle group | Eleven Altars' workshop | 5 | 3,960 | a cluster, but of 5 |
  | Three oath lamps | Eleven Altars' workshop | 3 (brass lamps) | 1,920 | a cluster of 3 |
  | Drip candles in lilac wax | Christopher's model | 3 | 12,168 | a cluster of 3 |

  There is no cluster of 2 today. Eleven Altars builds its candles one at a time, so one can be made by standing two
  singles together.

**2. The Briar crowns (Long Reach) moved to level 2.** The three level 1 teachers wait at the three lesser altars
nearest the start: Lilac blossom at lesser altar 1 (16 m), Moonstones at 7 (145 m), Crystal cluster at 6 (189 m; it was
at 5). The Briar crowns are now at lesser altar 5 (202 m; they were at 6).

**3. A level's altar needs a named piece of its own land.**
- The land of all 20 levels is in `levels.json`. Each named piece has a land; every piece found on Home Isle counts as
  Home Isle's.
- At least one piece of the level's land must stand on the altar being built.
- **New at the start:** level 1 cannot be built until a Home Isle piece is carried. Raising the first lesser altar
  gives the Lilac blossom; then the altar can be built.
- **At level 3 with 360 XP or more:** no chime and no "An altar wants to rise". Instead, once: "Level 4's altar needs
  an altar piece from Mirrormere, another land. None is found here. XP earned now still teaches." The Gear screen's
  level box says the same. XP past that point still teaches (tested: Eager Hands learned from the thimble at 460 XP).

### The new balance (`results-balance.json`; nothing tuned)
- **XP:** 345 on this page, as before.
- **Flames:** 4 to start, then 5, 7 and 10 by levels 1, 2 and 3. Level 4 would bring 14; all 20 levels give 214.
- **A player who does everything** (345 XP, each altar built as soon as it can be, every place filled): level 3, and
  everything learned (Io 11 of 11, Kore 10 of 10), with 10 flames each against passives of 35 (Io) and 38 (Kore).
- **What 10 flames light:** at most 3 passives at once. Io: Eager Hands 3 + Waken the Blade 3 + Moon's Tithe 4. Kore:
  Moon's Tithe 4 + Last Laugh 6. Evergreen (11) cannot be lit on Home Isle at all.
- **Level 4:** refused at 400 XP; it needs a piece from Mirrormere.

### Numbers
| | Phone | Laptop |
|---|---:|---:|
| Heaviest view beside an altar (all three built) | 1.98 M | 2.89 M |
| The altar screen's view (level 3's altar, 4 pieces, 3 candles) | 1.83 M | 2.38 M |

Level 3's altar is 28,058 triangles: the altar 14,936, its pieces 9,954, its candles 3,168. The 120-view walking
figures were not measured again. The page is 14,861,280 bytes (14.9 MB).

### Checks (all pass, 0 page errors, 0 requests to the internet)
`rules_test.mjs` 49 of 49; `growth.py` 33 of 33 on the phone and 33 of 33 on the laptop; `switches.py` 10 of 10 (now
with `?level=3&xp=400`); `weave.py` 9 of 9; steps 1 and 2's `checks.py` and `landmarks.py` pass.

### Calls he can overrule
1. A candle gives 1 flame.
2. 8 candle spots on the ground round each lesser altar, 1.2 m out, the candles one and a half times table size.
3. "Set them for me" puts 1 candle at the front; 2 at the front corners; 3 at the front and the two back corners.
4. Pieces may be fewer than L + 2; candles are required.
5. A piece of the level's land must stand on the altar, not just be carried.
6. Every named piece found on Home Isle counts as Home Isle's, including Eleven Altars' plain workshop pieces.
7. Level 1 needs a Home Isle piece before it can be built.
8. Drip candles in lilac wax is a look for the candles, not counted.
9. Built altars burn fully lit.
10. The moves of the Crystal cluster and the Briar crowns.

### What is rough
- In the altar screen's close view the ground candles are mostly hidden by the list. They are arranged on the little
  map and seen in full after "Raise the altar" and in the world.
- His Drip candles model shows three candles for one counted, and its flames are painted on, so it looks dark at dusk.
- With a piece and a candle both missing, the screen can stack two messages.
- Candles on sloping ground (lesser altar 4, by the mesa) stand at slightly different heights.
- The helper ran one read-only git command by mistake; it changed nothing.

### The coordinator's check of the follow-up (Dec 9, 2026)

- **Ran the rules test myself:** 49 of 49.
- **Opened the page myself** in a phone-shaped window on the Phone setting: 0 page errors, 0 requests to the internet.
  It starts with no altar, 0 XP and no prompt.
- **Walked Io to the nearest lesser altar myself** (3.5 seconds), tapped "Raise the altar", then "Build the altar".
  The screen said "Still to set: a piece and 1 more candle." and offered the Lilac blossom.
- **With the piece set and no candle, "Raise the altar" was off** and the screen said "Still to set: 1 more candle."
  I tapped a candle spot on the little map: "1 of 1 candle set", and the altar could be raised. After raising: level 1,
  5 flames, the altar holding the Lilac blossom and its candle.
- **Looked at the helper's pictures** of level 1's and level 3's screens and level 3's altar from two sides: three
  candles stand lit on the ground round the altar, clear of the table.
- **The changed files match the helper's list**; the other four repos have no changed files.
- **Not re-run by the coordinator:** the two 33-step walks, weaving, the switches, steps 1 and 2's checks.

**Two things the coordinator noticed:**
- **A first-time player can waste level 1's altar.** After the first lesser altar the witches carry one piece, and the
  page lets level 1's altar be raised with 1 of its 3 places filled. Pieces stay for good and empty places cannot be
  filled later, so two teaching places are lost. Proposal, not built: let an altar's empty places be filled later, at
  that altar.
- The count reads "+1 flames for passives" where it should read "+1 flame".

## Follow-up 2, Dec 9: clusters

Christopher (08:32): "I know the drip candle model is 3 candles. And you can make a cluster of 2." Built by the same
helper.

- **The cluster of 2 ("Two candles")** is made from Eleven Altars' own single candle: its 34 cm and 20 cm candles in
  lilac wax on one wider iron dish. No new sculpting, no new pictures. 1,972 triangles. It counts as 2 candles.
- **The candle pieces now** (each one's count is in `game/shared/rules/items.json`):

  | Piece | Counts as | Triangles | Where it comes from |
  |---|---|---|---|
  | Candle (single) | 1 | 1,200 | always to hand |
  | Two candles | 2 | 1,972 | always to hand |
  | Drip candles in lilac wax (his model) | 3 | 12,168 | found once on Home Isle; used up when set |
  | Three oath lamps (Eleven Altars) | 3 | 1,920 | always to hand |

  The Drip candles are no longer a look for a single candle.
- **The rule:** from level 4 a cluster stands in one candle spot and fills that many of the altar's required candles;
  singles fill the rest; a cluster gives a flame for each candle it counts as.
- **Home Isle is singles only**, so the Drip candles are found and carried but cannot be set yet. Two plain lines say
  so: on the altar screen, "Single candles only here. Clusters of 2 or 3 candles can be set from level 4."; in the Gear
  screen's carried list, "A cluster of 3 candles. Clusters can be set on an altar from level 4."
- **The flame wording** now reads "+1 flame for passives" and "+2 flames for passives".
- **Checks:** `rules_test.mjs` 53 of 53 (level 4 accepts 2 + 2, 3 + 1 and 2 + 1 + 1; refuses 3 + 2; a cluster is
  refused at levels 2 and 3); `growth.py` 34 of 34 on the phone and on the laptop; `switches.py` 10 of 10; `weave.py`
  9 of 9. 0 page errors, 0 requests to the internet. Page size 14,863,424 bytes (14.9 MB).
- **Pictures:** `screenshots/candle-looks-beside-io.jpg` (all four beside Io, each labelled with its count);
  `screenshots/phone-cluster-of-2-at-a-lesser-altar.jpg`.
- **Calls he can overrule:** the pairing (34 cm and 20 cm on one dish); the Three oath lamps kept as a second cluster
  of 3; the Drip candles are used up when set, so they can be set once; from level 4 the candle piece is chosen with a
  button, then tapped onto a spot.
- **Rough:** at its true size (24 cm) the Drip candles model reads small and dark at dusk beside the others, and its
  flames are painted, so they do not glow. The level 4 candle buttons are untested on the page, since level 4 cannot be
  reached here; only the rules are tested.

**The coordinator's check:** ran the rules test (53 of 53); looked at both pictures (the pair reads as two candles of
different heights on one dish; the Drip candles are much smaller and darker than the ground candles beside them);
built level 1 again on the phone setting through the page's own buttons (0 page errors; the screen now reads
"+1 flame for passives"); the changed files match the helper's list and the other repos have no changed files. Not
re-run by the coordinator: the two 34-step walks, the switches and weaving.

**Note:** Christopher is rethinking how the altar is dressed and how levels work (see `docs/decisions.md`, Dec 9,
08:31 and 08:42). Nothing more is to be built on the altar until those rules are settled.
