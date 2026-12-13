# Mirrormere, look pass 3: the arch from the start, a smooth reflection, a cheaper Mirror, the lodge's bank, the lily pads (Dec 12 to 13, 2026)

Written by the Opus 5.5 helper that did the pass, for the coordinator to check and save.

- **Christopher, Dec 12:** "our main focus is that it runs smoothly and looks great on the laptop".
- **Other games:** Coven of the Moon Faire and Eleven Altars were only read.
- **Home Isle:** its page did not change (sha256 still starts `131a4096444d08f4`).
- **The new page:** `build/mirrormere.html`, sha256 starts `8633ab999736dff0`.
- **The restart:** the server restarted at about 20:45 on Dec 12 and stopped this pass during its timing runs. It was resumed on Dec 13 and finished. Which runs this affected is said below.

(The helper handed this text back in its message; the coordinator saved it here unchanged. The coordinator's own check is at the end.)

## Look at this first
- **`before-after-sheet.jpg`** is one tall picture for the phone, BEFORE (pass 2) above AFTER (pass 3), Laptop first:
  - the start, with the arch cut out and enlarged 3 times;
  - the views this pass is about, full width;
  - every other Laptop view, two to a row;
  - the 7 Phone views;
  - then the numbers.
- **`before/` and `after/`** hold each picture on its own. The 34 "before" pictures from pass 2 are pass 2's own "after" pictures. Seven views are new; their "before" was taken on pass 2's page:
  - **N01:** the start, zoomed on the arch (a telephoto from the start's own camera)
  - **N03, N04, N05:** the water at the foot of three more cliffs
  - **N06:** lily pads close
  - **Q4:** the start zoomed, on the Phone
  - **Q5:** the cliff face from 10 m, on the Phone
- **`tests/mirrormere/look3_views.json`** says where each view stands.

## What I changed, and what each costs

**1. The arch is seen from the start again.** (`mere_world.js`)
- **What I chose:** a thin pale evening mist lying on the far water.
- **How it works:** beyond about 80 m from the camera, the water slowly takes on the haze's own colour, up to 40% of it by 300 m.
- **Why this one:**
  - Still lakes at dusk do get this.
  - It uses the colour the sky already has, so the dusk palette is unchanged.
  - It lifts the whole far lake, not only the water round the island, so it does not look like a spotlight on the arch.
  - The island's pale shelf and the moon on the stone would only have helped from close by.
- **What you see** (the enlarged start view at the top of the sheet; L01, N01, M01, P1, Q1, Q4):
  - Before, the arch and its pillars were dark on dark water; only two pale dots marked the island.
  - Now the arch and the ring of broken pillars stand dark and clear against pale water, with a faint reflection under them.
- **Nearer views keep their dark mirror:** from the dais (M06), the jetty (M03, L17) and the standing stones (M04) the near water is unchanged. Only the far reflections are a little paler.
- **Cost:** one small sum per dot of water. No lights, no triangles.

**2. The reflection beside cliffs is smooth.** (`mere_world.js`)
- **What was wrong:** pass 2 followed each mirrored line in only 16 steps, each 1.42 times longer than the last. Beside a cliff those few long steps cut the reflected rock into big flat terraces.
- **What follows the line now:** small steps of 0.7 m near the water, growing slowly, wherever the line is low among the land. Once it goes under the land, the meeting point is halved 3 times, so it is found to within a few centimetres.
- **The land's heights between its grid points** are read smoothly, as the page already holds them.
- **Close by (3 to 25 m):** the ripples break the reflection up more. The rock in the water is darker (before, its reflection was brighter than the cliff itself). It keeps the rock's layers and a damp dark band at the water line, as on the cliff.
- **The skyline in the water:** where a line only just clears the land, the line between reflected land and reflected sky is softened.
- **What you see:**
  - **L06 and L07:** wide flat steps in pass 2; now dark rippled water under the cliff.
  - **N03, N04, N05:** the three new cliff feet, the same.
  - **L03, L14, M06:** much milder edges.
- **Cost:** see 3. Close to a cliff the water costs more than before. Over open water it costs much less.

**3. The Mirror is cheaper while gliding.** (`mere_world.js`)
- **A small map of the land:** squares of 12.5 m. For each square it holds the highest point (with the pines) and how steeply the land round it rises from three heights.
- **It is made once** when the land is ready, in about half a second on this machine.
- **While the line is above a square's highest point,** it jumps to the square's edge, or as far as the land round it allows.
- **If the line climbs faster than any land round it can rise,** it is sky at once, with no more steps. Over open water this is most of what is seen while gliding.
- **Small steps happen only low among the land.** Each square's numbers are read once.
- **Up to 32 steps on the Laptop, up to 18 on the Phone.** Most dots use far fewer.
- **The timing numbers are below.**

**4. The lodge's bank is shaped as a natural bank.** (`mere_marks.js`, the new `lodgeBankShape`; the coordinator allowed the ground to be shaped)
- **Where the crease came from:** Eleven Altars' lodge cuts the bank as flat planes rising 1.1 m per metre from a rectangle. These met in straight creases up from the terrace's corners, and met the bluff in a long straight ridge.
- **Now, once the lodge is built,** the bank is shaped again from the ground as it first was:
  - the distance is measured round the corners, so there are no corner creases;
  - the bank steepens as it rises (1.1 at the terrace, about 1.6 at 3 m out, 2.2 at 6 m), so it reads as rock cut from the bluff;
  - it is roughened by soft bumps 3 to 12 m across, up to a metre or two;
  - where it meets the bluff it is rounded over 4 m near the terrace and 10 m higher up.
- **Kept as it was:**
  - the terrace and the first metre round it are untouched;
  - no ground is raised above where it first was;
  - only ground within 40 m of the lodge changes.
- **What you see:**
  - **L02 (from the north jetty):** the long straight pale band up the bluff is gone; the bank now reads as dark rock.
  - **L03 (from the lake):** about the same.
  - **L04 (inside the lodge):** the ridge is broken and rougher, but a lighter diagonal band still runs up the bluff behind the bank. Better, not natural. See "Still rough".
- **Results that changed in `places.py`, against pass 2:**

  | Result | Pass 2 | Pass 3 |
  |---|---:|---:|
  | Fallen-end wall test: how much she rose | 0.70 m | 0.64 m |
  | South jetty walk, where she ended | (292.0, -39.5) | (292.1, -39.8) |
  | South jetty walk, distance left | 2.8 m | 3.0 m |
  | South jetty walk, time | 15.8 s | 15.7 s |
  | South jetty walk, ground under her | 4.49 m | 4.46 m |

  - The fallen-end wall test still stopped her 1.75 m from the middle, as before.
  - Everything else is identical: the lodge walk (she arrives on the floor), every place on its ground (0 floating, 0 buried), and both jetties over water all the way.
  - `checks.py` is identical.
  - The coordinator's straight walk to the lodge arrives in 13.4 s as before; she ends 0.1 m from where she ended before.
- **Cost:** none while playing (done once while loading).

**5. The lily pads are at dusk.** (`mere_world.js`, `lookLilies`)
- **The change:** the pads get their own copy of the plants' material. They are darker and greyer (their colour times about 0.45), with a soft sheen of the moon off their tops. The flowers are not changed.
- **What you see:** in N06, L06 and L17 the pads are dark green and sit on the water.
- **What is left:** the flower cups still read pale.
- **Cost:** a few sums on the lily pads only.

**Worse in pass 2 than in pass 1?**
- I compared pass 1's pictures with pass 3's for all 17 L views.
- Pass 2 made the water dark, which took the arch away at the start; that is fixed now (thing 1).
- Pass 2's coarse terraces at cliff feet are fixed (thing 2).
- I found nothing else that got worse.

## The numbers: Laptop first

Everything is measured on this machine. It has no graphics chip, so Chrome draws in software and every dot's work shows. The pages: **before** = the page before the Mirror (pass 1), **pass 2**, **now** = pass 3.

**My gliding measure (`look3_cost.py`):**
- She glides the test panel's circle (24 m round, 12 m up) in 3 places: from the start, over the open lake, and in the jetties' bay.
- At 4 stops on each circle, the frame is drawn N times with the water and N times without, in turns. The middle time is kept.
- **Laptop:** N = 5, two full rounds in turns.

  | Laptop, gliding | Before the Mirror | Pass 2 | Now |
  |---|---:|---:|---:|
  | A frame, round 1 | 1266 ms | 1410 ms | 1273 ms |
  | A frame, round 2 | 1229 ms | 1245 ms | 1224 ms |
  | The water's own share, round 1 | 29 ms | 107 ms | 77 ms |
  | The water's own share, round 2 | 23 ms | 98 ms | 78 ms |
  | Average frame against before the Mirror | – | +6.4% | +0.1% |
  | The Mirror's share of a frame | – | +6.1% | +4.3% |

  - The water's share is about 25% smaller than in pass 2.
  - Both pass 2 and now are under the 10% aim on this measure.
  - On fixed views (start, cliff from 10 m, island north, jetty end, dais) the water's share is 18 / 76 / 78 ms (before / pass 2 / now, average of both rounds). At the cliff foot (L06) the water now costs more than in pass 2 (108 against 19 ms), because the small steps there are what makes it smooth.
- **Phone:** N = 3, ONE round only, taken on Dec 12 on this same final page. It was not repeated because of the restart.

  | Phone, gliding | Before the Mirror | Pass 2 | Now |
  |---|---:|---:|---:|
  | A frame | 413 ms | 427 ms | 433 ms |
  | The water's own share | 11 ms | 22 ms | 18 ms |
  | Average frame against before the Mirror | – | +3.4% | +4.8% |
  | The Mirror's share of a frame | – | +2.6% | +1.6% |

  The frame differences on the Phone are within this machine's drift.

**The test panel's own run (`panel_run.py`), "chip" time in ms:**
- **Laptop, gliding** (the first "As it is" row):

  | Laptop panel | Before the Mirror | Pass 2 | Now |
  |---|---:|---:|---:|
  | Gliding, round 1 | 1314 | 1437 | 1452 |
  | Gliding, round 2 | 1264 | 1320 | 1113 |
  | Standing, round 1 | 1255 | 1246 | 1196 |
  | Standing, round 2 | 1228 | 927 | 896 |

  - **Round 2 is not a fair comparison.** "Before" round 2 ran on Dec 12 evening. "Pass 2" and "now" round 2 ran on Dec 13 morning after the restart, when the machine was faster (standing fell from about 1240 to about 910 ms on both pages).
  - **Round 1 against round 1:** pass 2 +9%, now +10.5%, so the panel does not show the saving.
  - The panel's "As it is, again" rows in round 1 (1159 / 1257 / 1232) put pass 2 at +8.5% and now at +6.3%.
  - The panel's run varies by 10 to 20% from one run to the next, as pass 1 found too.
- **Phone, once each:**

  | Phone panel | Before the Mirror | Pass 2 | Now |
  |---|---:|---:|---:|
  | Gliding | 255 | 280 | 256 |
  | Gliding again | 257 | 273 | 278 |
  | Both rows averaged, against before | – | +7.8% | +4.3% |
  | Standing | 356 | 327 | 335 |

  Both pass 2 and now are under the 10% aim on the Phone.

**Triangles (`measure.py`):** unchanged from pass 2.

| | Average | Heaviest | Draw calls |
|---|---:|---:|---:|
| Laptop | 2.26 M | 2.70 M | 167 |
| Phone | 1.70 M | 1.88 M | 152 |

No triangles were added.

## Checks (all on the new page; every run: 0 page errors, 0 requests to the internet)
- **checks.py:** identical to pass 2 apart from the load time and the date.
- **places.py:** only the small changes listed under thing 4. 11 of 11 places walked to; both jetties walked to their ends, over water the whole way; 0 places floating, 0 buried.
- **measure.py:** Laptop and Phone, identical to pass 2.
- **smoke.py:** Phone, Laptop and 10M View open. 10M View's start view: 2.18 M.
- **panel_run.py:** Laptop twice per page, Phone once per page. Every switch and the frame cap were put back each time.
- **talk_camera.py mirrormere:** PASS on all three screens.
- **coordinator_check_look1.py:** 4 of 160 views have the camera within 3 m of her.
- **coordinator_check2.py:** the straight walk from the start reaches the lodge, standing on its floor, in 13.4 s with no swimming.
- **Home Isle:**
  - page byte-identical (`131a4096444d08f4`)
  - `rules_test.mjs` 77 of 77
  - `playtest.mjs --check` 122 of 122
  - `results-rules.json` put back
- **Pictures:** I looked at all 32 Laptop pairs and all 7 Phone pairs, and compared pass 1 with pass 3 for the 17 L views.

## Calls he can overrule
1. **The evening mist on the far water,** 40% at most from 80 to 300 m. It also makes far reflections from the island a little paler.
2. **The Mirror's steps:** up to 32 on the Laptop and 18 on the Phone. The Phone keeps the Mirror. It could still go back to plain water with one line.
3. **The lodge's bank** is shaped steeper and rockier than Eleven Altars cut it. Two `places.py` results moved slightly (listed under thing 4).
4. **Lily pads darker** (about 0.45 of their colour), with a moon sheen.
5. **Near rock in the water is darker** than pass 2's, with a damp band at the water line.

## Still rough (honest)
- **The lodge's bank from inside the lodge (L04):** the straight creases are gone, but a lighter diagonal band still runs up the bluff behind it. It is better, not natural. From the north jetty (L02) it reads well now.
- **The panel does not show the saving on the Laptop.** My gliding measure puts the Mirror at +4.3% of a frame now against +6.1% in pass 2. The panel's round 1 still puts now at +10.5%. Real smoothness can only be judged on his MSI.
- **At a cliff's foot the water costs more than in pass 2** (L06: 108 against 19 ms on this machine), because that is where the small steps are.
- **The mist** makes the far water read a little milky from the standing stones (M04).
- **Lily flower cups** still read pale.
- **The arch's reflection** is still the flat shape from pass 2.

## Not checked
- Nothing on a real laptop or phone.
- Nothing in motion: whether the reflection shimmers or crawls while gliding.
- **Cut short by the restart:**
  - The Phone gliding measure ran once with 3 draws per stop. It is the Dec 12 trial run on this same final page; it was not repeated.
  - The Phone panel ran once per page, not twice.
  - The Laptop panel's second round for pass 2 and now ran the next morning on a faster machine, so it does not compare with "before" round 2.
- 10M View was only opened (its start view).

## For step 5 (to fold into shared code later)
- **The Mirror with its land map** (`mere_world.js`: `mirrorGLSL`, `mirrorCone`) suits any still lake with land round it, in the region kit's water.
- **The mist on far water** belongs beside it.
- **The lily pads' dusk material** (`lookLilies`) suits any land at dusk.
- **The bank shaping after a place is built** (`mere_marks.js`, `lodgeBankShape`) is a pattern for any cut made by Eleven Altars' landmarks.

## How to retake the pictures and the sheet
- **Pictures:** `python3 -I tests/mirrormere/look3_shots.py after laptop`, then `after phone`. Add `--page <file>` to use another copy of the page.
- **Timing:** `python3 -I tests/mirrormere/look3_cost.py laptop|phone out.json --page <file>`. Then `python3 -I tests/mirrormere/look3_timing.py <runs folder>` gathers the runs into `results-look3-timing.json`.
- **Sheet:** `python3 -I tools/mirrormere/make_sheet_look3.py`.

## The coordinator's check (Dec 13, 2026)

Done by the coordinator (Fable 5.2, high) itself, by looking at before beside after on the Laptop pictures (12 pairs
at full size and a zoom of the start view) and reading the results files. I did not rerun the helper's tests on this
page. On this machine; nothing on a real laptop or phone.

**What I confirmed by looking**
- **The arch is back in sight from the start** (the zoom in `coordinator/arch-from-the-start-zoom.jpg`): dark and clear
  against pale water, with its pillars.
- **The blocky steps beside cliffs are gone** (L06, N03, N06): dark rippled water, no terraces.
- **The lodge's bank** reads as a rocky bluff from the lake (L03) and no longer as a cut wedge; from inside (L04) it
  is rounder, with a paler band left on the bluff, as the helper says.
- **Lily pads** are dark green and sit on the water (N06).
- Only `mere_world.js`, `mere_marks.js` and the page changed in the game's code; the other games' copies have 0
  changed files; Home Isle's page is still 131a4096444d08f4.

**What I would tell him plainly**
1. **The cost is not settled by these numbers.** The helper's own gliding measure says a frame is back to what it was
   before the Mirror (+0.1%); the game's own test panel, in the one fair round, says +10.5%. Both were run on a machine
   with no graphics card that varies 10 to 20% from run to run and was restarted in the middle. Only his MSI can say.
2. **The mist has a price:** from the standing stones (M04) the far end of the lake is now milky and holds less of
   the shore than it did after pass 2. That view matters for the rite in step 3. The mist's strength is one number.
3. Three look passes have taken the land from plain grey walls and a flat pale lake to rock, dark slopes and a
   mirror. What is left (the pale band behind the lodge, the flat arch reflection, pale lily flowers) is small. I am
   stopping the passes on the land here and asking him to look at it on the MSI.

**Not checked by me:** the helper's tests were not rerun; the Phone pairs were not looked at one by one; nothing in
motion; nothing on a real laptop or phone.
