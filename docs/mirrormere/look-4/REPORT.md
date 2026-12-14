# Mirrormere, look pass 4: the lake bed under the water (Dec 13, 2026)

Written by the Opus 5.5 helper that did the pass, for the coordinator to check and save.

- **Christopher's words that rule this:** "our main focus is that it runs smoothly and looks great on the laptop". Phone screens stay uncluttered.
- **Why this pass:** the coordinator's check of stage B found the drowned village good under the water. Everywhere else the lake bed was bare dark mud.
- **The new page:** `build/mirrormere.html`, sha256 starts `d60977a09021bead`.
- **Home Isle:** its page did not change (`131a4096444d08f4`).
- **Other games:** Eleven Altars and Coven were only read.

## Look at this first
- **`sheet.jpg`** (1600 wide). Every pair side by side, BEFORE on the left and AFTER on the right, labelled. Laptop first:
  - the coordinator's ten views under the water
  - five of my own on the bed away from the village
  - two above the water
  - the Laptop chooser
  - then the Phone: two views under the water and the first-cast line
- **`before/` and `after/`** hold each picture at full size, with the same names.
  - "Before" was taken on the page as stage B left it.
  - Both use the same cameras at the same moment of the game's clock: every frame is stepped by hand the same way, so the ripples and light match.
  - The lines at the bottom of the screen go by the wall clock, so in the coordinator's views they can differ between before and after. In my own views they are hidden.

## What changed, in plain words

**1. Light on the lake bed.**
- **What it is:** the moving net of light a rippling surface throws on the bottom of shallow water: thin pale lines that drift and change.
- **Where it shows:**
  - on the bed itself
  - on the island's slope
  - on the drowned village's six houses and the chest
  - on the new weed and stones
- **How it fades:**
  - with depth: about a third gone at 4 m, two thirds at 10 m
  - with distance: from 14 m, gone by 42 m
  - strongest on what faces up
- **Colour:** pale green-blue and gentle, a dusk light rather than a swimming pool.
- **When it is on:**
  - only while the camera is under the water
  - weaker (seven tenths) while the camera is above the water and a witch is under it, so the bed seen through the water has it too
  - at all other times it is switched off
- **No new lights, nothing drawn twice.** Each drawing that shows it does one more small sum, behind one switch.

**2. Lake weed and stones.**
- **The weed:** Eleven Altars' own reeds, the same kit as this land's shore reeds, without their brown cattail heads. Under the water they are darker and sway slowly, leaning a little as if in a current. Eleven Altars' Mirrormere speaks of "weedy shallows".
- **The stones:** this land's own fallen stones (Eleven Altars' rock), as already used at the cliff feet.
- **Where they stand:** placed once when the page opens, from the land's own heights (never from a model). Thickest round the drowned village, at the island's foot and in the shallows along the shore (1 to 4 m deep). Thin and in patches in the open.
- **Checked on the final page, every one placed:**

  | Rule | Result |
  |---|---|
  | Under the water | none on dry ground |
  | Tips under the surface | the highest weed tip or stone top is 0.3 m under it |
  | Not inside a house | 0 inside a house |
  | Not on a find | at least 2.5 m from a find under the water |
  | Not on a camp altar | at least 40 m away |
  | Not on the great altar | at least 11 m from its middle (its shelf is too shallow for them) |

- **How many:** Laptop 5,721 weeds and 1,169 stones. Phone 3,199 and 729 (thinned on purpose). Placing them takes about 30 ms while the page opens.
- **When they are drawn:** only while the camera or a witch is under the water. Then only those within 46 m of the camera (32 m on the Phone) and in its view are drawn. Near ones use the fuller model, far ones a simpler one.
- **Nothing right against the camera:** none is drawn so close that it would fill the view, as the land's own trees work. A stone filled a third of `look-03` until I added this.

**3. The camera above the water looking down at a witch under it** (`look-04`, `look-10`).
- The water there keeps its ripples' light and shade close by. It reuses the ripple sums the water already makes, so it costs almost nothing.
- With the bed's light, weed and stones showing through, the flat lilac sheet is now rippled water over a lit bed.

**4. The chooser on the Laptop.**
- When no touch buttons are on screen, the list sits just above the "F cast" line and grows. At 1280 x 720 it now shows **all 9 spells with no scrolling**: before, 6 showed whole and it scrolled.
- The Phone's list is unchanged (same box, still scrolls).

**5. The first-cast line for a spell with two forms.**

| Spell | Before | After |
|---|---|---|
| Crescent Blades, first form | "Io casts Crescent Blades (first form: moon blades: 3; full form: moon blades: 5). Five moon blades at one foe. (Coven of the Moon Faire)" | "Io casts Crescent Blades, first form: 3 moon blades (5 in full form)." |
| Crescent Blades, full form | | "Io casts Crescent Blades, full form: 5 moon blades." |
| Silverleaf Salve, first form | | "Io casts Silverleaf Salve, first form: heals 336 (560 in full form)." |
| Silverleaf Salve, full form | | "Io casts Silverleaf Salve, full form: heals 560." |

- On the Phone the Crescent Blades line went from 5 lines on the screen to 3.
- Spells with one form keep Home Isle's line as before, for example "Io casts Starbolt (hers for good). A homing bolt of moonlight."
- The catalog's own text is not changed; this line just does not show it for two-form spells.

## The pairs to look at
- **The bed away from the village:**
  - `look-05` (looking back to the island)
  - `look-06` (sideways)
  - `look-08` (the island's foot)
  - `O1`, `O2` (the open bed both ways)
  - `O3` (the weedy shallows)
  - `O4` (the island's foot from its far side)
  - `O5` (the deepest bed, about 11 m)
  - Before, all of these are bare dark mud. After, they have weed, stones and the moving light.
- **The village:** `look-01`, `look-02`, `look-07`. Same houses, now standing among weed and stones on a lit bed.
- **From above:** `look-04` (the flat lilac is gone) and `look-10`.
- **Nothing changed above the water:**
  - `L01` (the start) and `L03` (the lodge from the lake). Only fireflies and twinkling points differ; fireflies are placed at random each time the page opens.
  - The triangles are identical (1,914,282 and 1,893,464).
- **Chooser:** `K02`.
- **Phone:** `P1`, `P2`, and `T1` (the first-cast line).

## The numbers (this machine draws in software, 1 to 5 frames a second)

**Under the water** (`measure_under_3b.py`, its three spots, same session for before and after):

| | Before | After |
|---|---:|---:|
| Laptop: a frame | 695.0 ms | 693.7 ms |
| Laptop: average triangles | 1,636,526 | 1,649,775 |
| Laptop: heaviest triangles | 1,706,098 | 1,711,420 |
| Laptop: draw calls | 165 | 169 |
| Phone: a frame | 317.7 ms | 325.0 ms |
| Phone: average triangles | 1,487,876 | 1,492,821 |
| Phone: heaviest triangles | 1,514,781 | 1,520,393 |
| Phone: draw calls | 130 | 133 |

- On the Phone the frame is +7 ms (+2.3%). That is still under the 335 ms that stage B measured. My own cost run (below) found no difference on the Phone, so I did not thin the weed further.

**Each part on its own** (`look4_cost.py`). The same three spots, one frame drawn 5 times each way, two rounds in turns:

| | Laptop | Phone |
|---|---:|---:|
| As the page draws it | 705.1 ms | 333.8 ms |
| Weed and stones hidden | 699.2 ms | 341.3 ms |
| Light off | 714.0 ms | 335.6 ms |
| Both off | 685.2 ms | 339.3 ms |
| Triangles the weed and stones add (average) | 14,616 (5,238 to 21,444) | 4,638 (730 to 7,572) |
| Draw calls they add | 4 | 4 |

- **Together, on the Laptop:** about +20 ms (+3%). At the island's foot, where the weed is thickest, +41 ms (+6%).
- **Each alone:** the weed and the light are too small for this machine to tell apart. One of the two numbers comes out below zero, which is drift, not a saving. This machine drifts 10 to 30 ms between runs.
- **On the Phone:** no difference at all.
- **The camera above the water with a witch under it** now costs a little more, because the weed and the bed's light show through: 712 against 680 ms on the Laptop (+5%), 255 against 249 ms on the Phone.

**When no one is under the water:** at the start, 0 bed pieces are drawn, 0 weeds or stones are handed to the drawing, and the light switch is off. `measure.py`'s 120 views are identical to the triangle on both settings.

**Page size:** 20,428,738 bytes, now 20,437,293 (+8,555).

## Checks (all on the final page; every run 0 page errors and 0 requests to the internet)
- **`rules_test.mjs`: 81 of 81.**
- **`cast_3b.py`: 48 of 48.**
  - Its first-cast check now also accepts the new wording. It read: "Io casts Crescent Blades, first form: 3 moon blades (5 in full form)."
  - Its pictures went to my work folder; its results are `results-cast-look4.json`.
  - Stage B's pictures and results are untouched.
- **`growth.py laptop`: 69 of 69. `kore_swim.py`: 9 of 9. `switches.py`: 6 of 6.** Saved as `-look4`; the `-3b` files are untouched.
- **The coordinator's check, all five parts:** the same findings as `results-coordinator-check-3b.json` in every number. The one difference is the chooser box, now top 206 / bottom 664 / no scroll, where it was 175 / 506 / scrolls. Pictures are in `/home/claude/work/mirrormere-look4/coord/`.
- **`measure.py`:** identical, as above.
- **Home Isle:** same page (`131a4096444d08f4`); `rules_test.mjs` 77 of 77, its results file put back.
- **Placing:** checked on every weed and stone on both settings (the table under change 2).
- **Pictures:** I looked at all 21 pairs (each half at 800 wide, which is near full size), the Phone pairs at full size, and difference maps of the two above-water views.

## What got worse or stayed rough
- **The stones are low-poly** (Eleven Altars' rock, 320 triangles near), with a flat mossy-green top. Close up they read a little plastic. They are darker than the kit's colour, but the closest ones are still the plainest thing in the view.
- **Weed blades right beside a low camera are big and dark** (`look-03`, `look-06`). That is what weed near your face looks like, but it fills a corner of those two views.
- **The net of light is regular** at its brightest, close by in the shallows (`O3`, `look-08`). In motion it should drift, but I could not see motion here.
- **Seen from above** (`look-10`), the weed shows as dark blades through the clearer water near a witch. They stay at least 0.3 m under the surface, but from that angle a few look like they reach it.
- **The new line wraps on the Phone** as "...3 moon blades (5 / in full form)." A non-breaking space between the 5 and "in" would keep them together; not done.
- **The full-form line no longer says where it comes from** ("from the altar" / "from what she wears"); the chooser still says it.
- **Cost:** on the Laptop the bed adds about 3% to a frame under the water, 6% at the island's foot, and 5% while looking down at a witch under the water.

## What was not checked
- Nothing was run on a real laptop or phone, and nothing was seen in motion: how the light drifts, how the weed sways, and whether anything shimmers.
- The weed and the light could not be timed separately on this machine (above).
- `growth.py phone` was not run; nor were the older checks (`checks.py`, `places.py`, `smoke.py`, `talk_camera.py`, `coordinator_check_3a.py`), nor 10M View.
- Sound has nothing new to check.

## Calls he can overrule
1. **The light on the bed:** its strength, its pale green-blue colour, how far it reaches (gone by 42 m), how it fades with depth, and that it also shows (weaker) while looking down at a witch from above the water. These are numbers in `BED.caus`.
2. **The weed is Eleven Altars' reeds without their cattail heads,** darker and swaying slowly. **The stones are this land's fallen stones.** How thick each is near the village, at the island's foot, in the shallows and in the open; the Phone's share (55% of the weed, 60% of the stones); how far they are drawn (46 m, 32 m on the Phone). These are numbers in `BED`.
3. **The rule that nothing stands right against the camera** (as the land's trees).
4. **The Laptop chooser** sits low and shows the whole list when there are no touch buttons on screen.
5. **The first-cast wording for spells with two forms** (the table under change 5). The catalog's text, "Five moon blades at one foe. (Coven of the Moon Faire)", no longer shows in that line; it is not changed in the catalog.

## Notes for step 5 (when the two lands become one game)
- **Any land with deep water can use the bed** in `mere_under.js` (`makeBed`, `fillBed`, `CAUS_GLSL`). It needs only the land's heights, its water, its reeds and rocks, and a list of places to keep clear.
  - It patches the land's ground drawing, the plants' drawing and the baked places' drawing. Each line must be found exactly once, or the bed quietly turns itself off with a console warning.
  - It should move to `game/shared/` beside the view under the water.
- **The village's houses and chest share one baked material**, which the lodge and the jetties may also use. The light is limited to below the water line, so places above the water are not affected.
- **The chooser's "mouse" placement and the two-form line** belong in the shared casting code. Home Isle's chooser has the same short list on the Laptop and would gain from the same change.
- **The tests now take output switches:** `ALTARS_PAGE` (another copy of the page), `ALTARS_RES_TAG`, `ALTARS_SHOTS`, `ALTARS_RES`. So a later pass can rerun any of them without touching an earlier step's record.

## How to retake the pictures, the costs and the sheet
- **Pictures:**
  - After: `python3 -I tests/mirrormere/look4_shots.py after laptop`, then the same with `above`, then `phone`.
  - Before: the same three with `ALTARS_PAGE=<before page> ... before <part> --page <before page>`.
  - Each part is one Chrome, about a minute.
- **Costs:**
  - `python3 -I tests/mirrormere/look4_cost.py laptop|phone`
  - `ALTARS_RES_TAG=-look4 python3 -I tests/mirrormere/measure_under_3b.py laptop|phone`
- **Sheet:** `python3 -I tools/mirrormere/make_sheet_look4.py`.

## From the helper's hand-back note: files and test counts

**Changed**
- `game/mirrormere/mere_under.js`: the net of light, the weed and stones, and the ripples seen from above.
- `game/mirrormere/mere_cast.js`:
  - passes the finds under the water as places weed and stones must avoid
  - the chooser on mouse screens (CSS `#spellList.mouse`)
  - the new first-cast line (`firstLine`)
- `build/mirrormere.html`: rebuilt. sha256 starts d60977a09021bead and a fresh build gives the same bytes. 20,437,293 bytes, was 20,428,738 (+8,555).
- `tests/mirrormere/drive.py`: an `ALTARS_PAGE` switch to open another copy of the page, such as the saved "before".
- `tests/mirrormere/cast_3b.py`: `ALTARS_SHOTS` and `ALTARS_RES_TAG` output switches. Its check on the first-cast line now accepts the old wording or the new one ("first form: 3 moon blades (5 in full form)").
- `tests/mirrormere/growth.py`, `kore_swim.py`, `switches.py`, `measure_under_3b.py`: an `ALTARS_RES_TAG` output switch (also `ALTARS_RES` on `measure_under_3b.py`).

**Added**
- `tests/mirrormere/look4_shots.py`: the before/after pictures.
- `tests/mirrormere/look4_cost.py`: the cost of the weed and the light, each on its own.
- `tools/mirrormere/make_sheet_look4.py`: makes the sheet.
- `docs/mirrormere/look-4/before/` and `after/`: 21 pictures each, with the same names. `docs/mirrormere/look-4/sheet.jpg` is 1600 x 10445.
- `tests/mirrormere/` results:
  - `results-look4-shots.json`, `results-look4-cost.json`
  - `results-measure-under-look4.json`, `results-measure-under-look4-before.json`
  - `results-measure-look4.json`, `results-rules-look4.json`, `results-cast-look4.json`
  - `results-growth-laptop-look4.json`, `results-kore-swim-look4.json`, `results-switches-look4.json`
  - `results-coordinator-check-3b-look4.json`

**Left exactly as they were:** stage B's record (`docs/mirrormere/step-3b/`, every `results-*-3b.json`), everything under `game/home-isle/` and `game/shared/`, and Home Isle's page.

**Test counts (all on the final page)**
- `node tests/mirrormere/rules_test.mjs`: **81 of 81**. Saved as `-look4`; the `-3b` file was put back byte for byte.
- `cast_3b.py`: **48 of 48**
- `growth.py laptop`: **69 of 69**
- `kore_swim.py`: **9 of 9**
- `switches.py`: **6 of 6**
- Coordinator check, all 5 parts (`keys`, `rite`, `dive`, `look`, `phone`): **same findings as `results-coordinator-check-3b.json`**, except the chooser box in `keys`. It went from top 175 / bottom 506 / scrolls to top 206 / bottom 664 / no scroll, which is the change asked for.
- `measure.py`, 120 views: **identical**. Laptop 2,263,484 average and 2,708,179 heaviest, 169 draw calls. Phone 1,702,576 and 1,876,550, 153 draw calls.
- Home Isle: the build gives 131a4096444d08f4. `rules_test.mjs` **77 of 77**, and `results-rules.json` was put back byte for byte.
- Every run: **0 page errors, 0 requests from the page to the internet.** No `__pycache__` folders are left.

---

# The coordinator's check (Dec 13, 2026, night)

Written by the coordinator (Fable 5.2, high effort). Everything above this line is the helper's own text, word for word. Below is what I checked myself, and what I did not.

**The short of it:** the pass does what it was for. The bed away from the village went from bare mud to weed, stones and moving light, and nothing above the water changed. I am keeping it. Two small things are rough and are listed below.

## What I looked at
- 12 of the 21 before and after pairs, side by side at 800 wide each half: `coordinator/pairs-bed-away-from-the-village.jpg`, `coordinator/pairs-shallows-from-above-village.jpg`, and a third sheet with `look-10`, `O5`, the start and the chooser.
  - **Better, plainly:** `look-05`, `look-06`, `look-08`, `O1`, `O3`, `O5` (the bed), `look-04` and `look-10` (from above: the flat lilac is gone).
  - **The same above the water:** `L01` (the start). I could not tell the two apart.
  - **The chooser:** all 9 spells show at 1280 x 720, no scrolling.
- I did not open the other 9 pairs at full size, nor the helper's 1600 x 10445 sheet as one picture.

## What I ran myself
`tests/mirrormere/coordinator_check_look4.py` (new, mine): places the helper did not picture, with a player's own camera. Results in `tests/mirrormere/results-coordinator-check-look4.json`, pictures in `coordinator/other-dives-and-walking-out.jpg` and `coordinator/phone-village.jpg`. 0 page errors, 0 requests from the page.

| What I did (Laptop, 1280 x 720) | What happened |
|---|---|
| Stood at the start, no one under the water | 0 weeds and 0 stones drawn; the bed is switched off |
| Swam over the drowned village without Reedbreath (4.9 m of water) | 0 weeds and 0 stones drawn; the bed is switched off |
| Dived off the north jetty's end (3 m of water) | 169 weeds and 12 stones drawn, 9,352 triangles of them; 1.70 M triangles in the view |
| Dived 15 m out from the standing stones' shore (4 m) | 116 weeds, 26 stones, 7,494 triangles; 1.71 M in the view |
| Dived by the lodge (2.4 m) | 98 weeds, 20 stones, 7,482 triangles; 1.80 M in the view |
| Walked 12 s straight through the thick weed by the village | She went 50.5 m and was never held. **The stones are not solid: she walks through them** |
| Walked up out of the water with breath left | The weed is there while she is under, and **all of it goes at once** the moment she is back at swimming depth (129 weeds, then 0, between two steps 0.7 s apart) |
| Phone setting, one dive by the village | 0 drawn before the dive; 48 weeds and 28 stones (8,632 triangles) under; 1.48 M triangles in the view. The picture is clear and not crowded |

I also reran `node tests/mirrormere/rules_test.mjs`: 81 of 81. And I compared `results-measure-look4.json` with `results-measure-3b.json` line by line: of 2,702 numbers, 5 differ, and all 5 are load or run times. Every triangle and draw-call count above the water is the same. The page's fingerprint is d60977a09021bead and Home Isle's is still 131a4096444d08f4.

## What I found that the report does not say
1. **She walks through the stones.** They are for looking at, not for standing on or going round. With stones up to waist high beside the houses, a player will see her pass through one sooner or later.
2. **The weed and stones vanish in one frame** when the dive ends in shallow water. A short fade would be kinder. It is brief and happens as she surfaces.
3. **In water 2 to 3 m deep the camera never goes under,** because it sits about 3 m above her feet. So a shallow dive is always the "seen from above" view: clear lilac water with the bed showing through, not the green under-water view. It reads well (see the lodge and jetty pictures); it is worth knowing that the green view starts at about 4 m of water.

## What I checked and what I did not
- **Checked by me:** the list above.
- **Taken from the helper, not rerun by me:** cast_3b.py 48 of 48, growth.py 69 of 69, kore_swim.py 9 of 9, switches.py 6 of 6, my own stage B check rerun on this page (the helper ran it; I read its results file beside mine and the chooser box is the one difference I found), all the timings, the placing rules for every weed and stone, and Home Isle's 77 of 77.
- **Not checked by anyone:** a real laptop or phone; anything in motion (the light drifting, the weed swaying, shimmer); the older checks the helper lists as not rerun.

## A correction to my stage B check
In `docs/mirrormere/step-3b/REPORT.md` I wrote that my rerun of the rules check left its results file byte for byte the helper's. I had not compared them; the file carries the time of each run. The line there is corrected.

## Calls of mine, his to overrule
- The pass is kept as built. The helper's five calls stand as proposals.
- The stones stay walk-through for now, and the weed's sudden going stays, both noted for the next time this file is opened. Neither is worth a pass of its own.
