# Home Isle, step 2: the landmarks and the sky (Dec 8, 2026)

Written by the Opus 5.5 helper (high effort) that built it; saved here by the coordinator, whose own check is at the
end. Christopher's go-ahead: "Start home island. Step 2." On size: "I think full size the landmark should be full
sized." Coven of the Moon Faire, Eleven Altars and the test meadow were only read.

## Look at these first
- **`home-isle-2-sheet.jpg`:** one tall picture for the phone, 1080 x 7,892. It has the landmark map with sizes, every
  landmark with a witch beside it, the eleven little altars, the two ways up to the Sky Garden, where the gear could be
  found, and the numbers.
- **`build/home-isle.html`** (at the top of the repo): the page. One file of 10.9 MB that needs no internet.
- **`screenshots/`:** each picture on its own. 01 to 17, and the altars 20-01 to 20-11, are on the Laptop setting.
  Three `phone-` pictures were taken in a phone-shaped window. 18 and 19 are the test panel.
- **Also here:** `landmark-map.png`, `sky-garden-route.png`, `gear-find-spots.png`.

## What was built, and from what
Every landmark is Eleven Altars' own model, made by its own code and read from its clone when the page is built. It
works the way step 1 brought in the land and plants: copies, with small changes that must each be found exactly once.
Each landmark is full size and stands at its spot on the landmark map:

- **The Moonstair**, with its stair wound round the outside, and its updraft well. On the Phone setting it is Eleven
  Altars' own lighter Moonstair, the one made for his Pixel.
- **The Windneedle** and its two updraft wells.
- **The Drift** (five floating islands) and **the Sky Garden**, with its well beside it, its pavilion, pond and stream.
- **The Veilfall and the Hidden Library** behind it: the cave, shelves, desk, crystals, lanterns and glow-worms.
- **Elderhollow**, with its shelf-fungus steps inside, up to its crown deck.
- **Thimble Cottage** and its garden.
- **The Wellstair**, with its stair winding down to the pool of stars.
- **The Starfall Observatory** on the Low Mesa, and **the Lantern Mesa beacon**.
- **The eleven little altars**, the Thornroot Altar among them, each Eleven Altars' own kind of altar. They are asleep,
  unlit as in Eleven Altars before they are kindled. You can look at them and walk round them. Nothing about building
  them is here.

How they work and look:

- **Solid shapes:** each landmark hands in Eleven Altars' own simple shapes. She stands on floors and stairs and is
  stopped by walls. Each little altar is one solid post she walks round.
- **Four updraft wells**, all the ones Eleven Altars has in the valley. They work with the glide and Moonleap already in
  the page, with one shared wind as before.
- **Coven's look:** the same shapes and painted colours, seen through a colour grade so they sit in Coven's dusk. Stone
  is a third less coloured and a little warmer. Moss and leaves move toward the dusk greens the plants already have.
  Glows are a little softer.
- **The test panel** (behind the corner numbers) has one new switch, "Landmarks". Its thinking line now shows the
  landmarks' own share. Nothing new is on the play screen.

Left out, as the plan says: creatures, fights, the arena, people, a town, story, the Starfall, Noi's airship, saving,
maps, corruption, and picking things up.

## Sizes
Each landmark here next to the same model built with Eleven Altars' own settings (from
`tests/home-isle/results-landmarks.json`). Every one is at its own full size, not shrunk.

| Landmark | Here (across x across x tall, metres) | Eleven Altars |
|---|---|---|
| Moonstair | 13.7 x 13.8 x 42.0 (34 m to the top; the moon floats above) | 13.8 x 13.7 x 42.0 |
| Windneedle | 13.9 x 13.8 x 75.5 (64 m to its crown) | 14.0 x 13.1 x 75.5 |
| Each updraft well | 5.8 x 5.8 x 1.8 | the same |
| The Drift, islands 1 to 5 | 19.1, 17.1, 21.8, 17.6, 19.2 across | the same |
| Sky Garden | 45.5 x 46.9 across, 39.8 tall with its roots and stream | the same |
| Hidden Library | 45.6 x 46.0 x 12.0 | 45.6 x 46.0 x 34.0 (see below) |
| Elderhollow | 35.9 x 38.2 x 49.7 (34 m to its crown deck) | the same |
| Thimble Cottage | 16.1 x 12.8 x 9.4 | the same |
| Wellstair | 20.8 x 20.8 x 15.9 (12 m deep) | the same |
| Starfall Observatory | 26.0 x 25.5 x 11.6 | 26.1 x 25.5 x 11.6 |
| Lantern Mesa beacon | 2.2 x 1.9 x 7.6 | the same |
| The eleven little altars | 6.8 to 8.9 across, 3.2 to 4.8 tall | the same, each |

The small differences (a few centimetres) are only which way a stair or doorway faces. The Hidden Library's cave is the
same size, 28 m across. Its rock roof is lower, because the plateau over it stays at one third (see call 4).

**Heights.** The land is at one third, so the ground under each landmark is a little lower than in Eleven Altars. What
floats, and the tops of the winds, keep Eleven Altars' own heights above the Moonstair's foot:

| | Above the sea here | Above the Moonstair's foot (same as Eleven Altars) |
|---|---|---|
| Moonstair's top | 40.5 m | 34 m |
| The Drift, islands 1 to 5 | 38, 49, 58, 68, 78 m | 32, 43, 52, 62, 72 m |
| Sky Garden | 90.1 m | 83.6 m |
| The Windneedle's winds | up to 80.3 m (12 m over its crown) | |
| The Moonstair's wind | up to 50.1 m (10 m over its top) | 43.6 m |
| The Sky Garden's wind | up to 110.1 m (20 m over the garden) | 103.6 m |

**Nudges.** A spot was moved where a full-size landmark would not fit. They are pink on the map:

| What | Moved | Why |
|---|---|---|
| The Drift, island 1 | 4.0 m | At its one-third spot it touched the Moonstair's top. It is now 20 m from the tower's middle. |
| The Drift, island 5 | 16.6 m | At its one-third spot it sat inside the Sky Garden's rock. It is now 34 m from the garden's middle. |
| The Windneedle's two wells | 6.1 m and 6.7 m | They keep their full-size distance from the spire. At one third they stood inside it. |
| The Moonstair's well | 7.2 m | The same, from the tower. |
| The Sky Garden's well | 31.0 m | It stays 46 m from the garden's middle, as in Eleven Altars. At one third it stood under the garden. |
| The Hidden Library's cave | 10.0 m | Its middle stays 15 m behind the falls, as in Eleven Altars. |

**What was checked for overlaps.** Every landmark was checked against every other, against the rim and against the
water.
- Nothing else needed moving.
- Seen from above, three pairs of floating things overlap at their edges: island 2 over island 1, island 5 over island
  3, and the garden over island 4. Each upper one is at least 10 m above the lower island's ground, so nothing touches.
- The closest pair on the ground is the Hollow Stump Altar and the Sky Garden's well, 10 m apart.
- The Windneedle's wells stand right at the foot of its buttresses, as they do in Eleven Altars.

**Ground fixes** (all in `game/home-isle/isle_world.js`, using spots from `isle_layout.js`):
- **Levelled under each full-size structure.** These are Eleven Altars' own levelling sizes, at full size (flat out to
  the first number, blending out by the second):

  | Where | Flat to | Blends out by |
  |---|---|---|
  | Moonstair | 12 m | 28 m |
  | Windneedle | 14 m | 32 m |
  | Elderhollow | 14 m | 30 m |
  | Thimble Cottage | 13 m | 28 m |
  | Wellstair | 14 m | 30 m |
  | Each well | 4 m | 9 m |

- **The Low Mesa's top** is widened from about 12 m round to 15 m, so the observatory and its fallen stones stand on it.
- **The Wellstair's shaft** is dug full size: 6 m round and 12 m deep, plus 1.5 m more under its floor. There is no
  water in it.
- **Behind the falls:** the plateau is widened, at its own one-third height (14 m), to cover the full-size cave. The
  gorge's head is widened to the falls' full width; it is 18 m at the falls and narrows to the island's 6 m over 30 m.
  The cave is dug 14 m round, the way Eleven Altars digs it. The ground under its roof is shaded, as in Eleven Altars.
- **Nothing grows into the landmarks:** no trees, rocks, bushes, ferns or mushrooms grow within Eleven Altars' own
  keep-out round each structure (at full size), and no grass grows through their floors.

## The numbers
Measured the meadow's way, as in step 1: a 640 x 400 window, 30 spots each facing four ways, 120 views. New this step:
70 views beside the landmarks. Those are 8 m out from each one, once facing it and once facing the valley, plus views on
the tops of the Moonstair, Elderhollow and the Sky Garden.

| | Phone, step 1 | Phone, now | Laptop, step 1 | Laptop, now |
|---|---:|---:|---:|---:|
| Start view | 1.79 M | **1.86 M** | 2.51 M | **2.63 M** |
| Average of 120 views | 1.74 M | **1.75 M** | 2.24 M | **2.25 M** |
| Heaviest of the 120 | 1.91 M | **1.92 M** | 2.72 M | **2.77 M** |
| Heaviest beside a landmark | | **1.95 M** | | **3.00 M** |
| From the air | 1.03 M | **1.06 M** | 1.55 M | **1.59 M** |
| Draw calls, average | 171 | **185** | 187 | **202** |
| Thinking a frame, standing (Phone) | 7.4 ms | **7.1 ms** | | |
| Thinking a frame, gliding (Phone) | 13.4 ms | **9.9 ms** | | |
| Page size | 9.5 MB | **10.9 MB** | | |
| Starting up, on this machine | 12 s | **15 s** | 12 s | **17 s** |

- **Phone triangles:** the heaviest view anywhere is 1.95 million triangles, under the aim of 2.1 million. It stands
  beside the Wellstair, and the landmarks are 0.15 million of it. At the start the landmarks add 0.07 million. The most
  they add to any one view is 0.25 million, looking across the valley from the Lantern Mesa; that whole view is 1.13
  million.
- **Laptop triangles:** the heaviest is 3.00 million, beside the Moonstair. Its full model is half a million triangles
  up close.
- **Thinking time:** the landmarks' own share is 0.1 ms a frame on this machine. The gliding number came out lower than
  step 1's, but that is this machine wobbling: the panel's own "as it is, again" lines read 8.7 and 9.4 ms. Read both
  rows as "no change". Switching "Landmarks off" in the panel gained 0.6 frames a second standing and 0.3 gliding,
  against this machine's 2.7 frames a second.
- **Page size:** 10.9 MB (10,883,186 bytes), under the 16 MB aim. Most of the new 1.4 MB is the little altars' shared
  skull, 1.2 MB of Eleven Altars' baked data.
- **Starting up** takes about 3 to 4 seconds longer on this machine, for building the landmarks and their cheaper
  copies.
- **Cheaper copies far away:** on the Phone setting the Moonstair is Eleven Altars' own lighter one: 99,000 triangles
  up close, against 504,000 on the Laptop. Each landmark also has three simpler copies, off by at most 3 cm, 10 cm and
  30 cm. On the Phone they take over from 16 m, 52 m and 156 m away; on the Laptop from 24, 80 and 240 m. For example,
  the Starfall Observatory is 250,000 triangles up close, then 27,000, 3,000 and 700. All the landmarks together are
  1.7 million triangles at full detail. From the start, only 0.07 million of that is drawn.

## Checks
All the tests are kept in `tests/home-isle/`. Every run had 0 page errors and asked nothing of the internet, on both
the Phone and Laptop settings.

**`landmarks.py`** (`results-landmarks.json`), on the Phone setting:
- **Sizes:** as in the table above.
- **Walls:** for each one she walked straight at it from 14 m out for 6 seconds, and never climbed it. Where she was
  stopped, measured from its middle:

  | Landmark | Stopped at | For comparison |
  |---|---|---|
  | Moonstair | 6.8 m | its footing is 6.6 m out |
  | Windneedle | 6.5 m | |
  | Elderhollow (side away from its door) | 7.2 m | |
  | Thimble Cottage | 3.4 m | its wall is 2.8 m out |
  | Starfall Observatory | 8.3 m | its wall is 7.5 m out |
  | Wellstair | 7.3 m | its low wall is 6.5 m out |
  | Moon Circle Altar | 1.9 m | |
  | Thornroot Altar | 1.7 m | |

- **Stairs:**
  - **The Moonstair:** a hop onto its 0.65 m footing (as in Eleven Altars), then the stair to the top, 34.0 m up, in
    14 s.
  - **Elderhollow:** in at its door and up its 104 fungus steps to its crown deck, 34.1 m up, in 9.8 s. The last step is
    0.8 m under the deck, so the last move is a hop.
  - **The Wellstair:** down its stair to the floor, 11.95 m down, in 7.8 s, and back up in 7.9 s.
- **Updrafts:** standing in each well, the wind lifted her as follows. Each stops just over its wind's top.

  | Well | Rise | Time |
  |---|---|---|
  | Windneedle, first | 76.6 m | 7.4 s |
  | Windneedle, second | 77.4 m | 7.4 s |
  | Moonstair | 44.0 m | 4.5 s |
  | Sky Garden | 104.5 m | 9.8 s |

- **To the Sky Garden from the start, by its well:** 39.5 s. She walks there (about 24 s), steps in, rides up, then
  holds jump and glides over. She landed on the garden 17 m from its middle, 90.6 m up.
- **By the Moonstair and the Drift:** from the Moonstair's top, a Moonleap up and a glide down onto each island in
  turn. All six landings worked: islands 1 to 5, then the garden. That took 50 s, or 64 s counting from the foot of the
  stair.

**Step 1's checks still pass on the new page.** Their results are in files ending `-step2`, so step 1's files stay as
they were.
- **`checks.py`:** the valley loop, the coast in 46.8 s, the sea and wind edges, a 1.39 m jump, a 23 m Moonleap, the
  454 m glide off the rim, Talk with the veil at 0.5 and back to 0.25, swap, and the frame cap at 30 / 60 / no cap.
- **`smoke.py`**.
- **`panel_run.py`:** the panel opens, Smooth 30 is on, "Run the test" runs to the end, and everything is put back.

**`measure.py`:** gives the numbers table (`results-measure-step2.json`; step 1's file is kept).

**`shots2.py`:** every picture was looked at. Problems fixed along the way:
- **Black pictures on the Laptop setting.** A few points in Eleven Altars' own shapes have no direction. When lit, they
  gave "not a number", and the Laptop's glow spread that over the whole picture. Those points now face straight up. This
  may also have shown on his MSI.
- **The Hidden Library's shelves vanished.** Its cheaper copy was being chosen using the wrong distance.
- **The Wellstair's ground showed through its floor.** The shaft is now dug 1.5 m below the floor.
- **The ground at the Moonstair was first levelled to 34 m**, a mix-up with the tower's height.

In the final pictures, nothing that should stand is floating and nothing is buried. No trees or rocks grow through a
landmark, and there are no holes in the ground. Water is in the lake, the ponds, the gorge and the sea, and none is in
the well.

## Calls made (Christopher can overrule any of them)
1. **How high things float.** Eleven Altars' own heights above the Moonstair's foot. The Sky Garden is 90 m over the
   sea, about as high as the rim's crest (53 to 100 m), so it can be seen from all over the valley. It does not break
   play: both ways up were flown in the tests. At one third it would have been 33 m, below the rim.
2. **The Drift stays at its one-third spots**, nudged only where it touched the Moonstair or the garden. So the five
   islands make a tight spiral of stepping stones beside the Moonstair, their edges nearly touching from above. In
   Eleven Altars they were a long chain across the valley.
3. **The nudges** in the table above.
4. **The Hidden Library's roof** sits on the plateau, which stays at one third (14 m). So the full-size cave has a rock
   roof about 7 m over its floor here, not 29 m as in Eleven Altars. The two higher hanging lanterns were brought down
   under it. The alternative is a full-height plateau (36 m), which would stand far above the one-third land around it.
5. **The falls are full width (9 m)**, with the gorge's head widened to fit, so they hide the full-size cave as in
   Eleven Altars. They are 11 m tall, because the land is at one third.
6. **Two of Eleven Altars' own solid shapes were fixed**, because they blocked its own stairs: Elderhollow's trunk shape
   stood across its first twelve steps (it now starts 4 m up), and the Wellstair's shaft shape stood 1.1 m above the
   rim, an invisible wall across the gap where its stair begins (it now stops at the rim).
7. **Coven's look** is a colour grade on Eleven Altars' own colours, matched by eye. Adding `?eacolours` to the page
   address shows Eleven Altars' own colours for one visit.
8. **The cheaper copies far away** (3, 10 and 30 cm) are new. Eleven Altars itself only has the lighter Moonstair.
9. **No extra lights.** Eleven Altars' two cave lights and eleven altar lights are left out, because every extra light
   costs every surface on the phone. The cave is lit by its own crystals, lanterns and glow-worms.
10. **The little altars are asleep** (Eleven Altars' unlit look). Lighting them belongs to step 3.
11. **The wells are Eleven Altars' own.** A witch who runs into one at full speed is carried through it and drops out
    the far side. Walking in gently, or stopping in it, works every time. That is Eleven Altars' feel, left alone.
12. **Where the gear is found** (part 4 of the sheet) is a proposal. Ten places are Eleven Altars' own. Leather Bracers
    and the Silver Thimble had no place in Eleven Altars. They take the places of two pieces that were set aside: the
    Ash Cloak's place, the Lantern Mesa beacon (it gave guard, as the bracers do), and the Owl-Feather Hat's place, the
    top of Elderhollow (its Eager Hands moved to the thimble). Cinder Crescent and the Ossuary Scythe are woven, so
    they are not found.
13. **The gear's models are left out.** The twelve pieces are not in `assets/3d/`. Their models are Eleven Altars'
    blade and trinket kits, which bake their pictures as the page starts. Bringing them in is its own job (about 1 MB
    more, and new code), so it is not cheap and safe in this step.
14. **The Islet's ring of stones**, which Eleven Altars has on the lake's little island, is not on this step's list and
    is not placed. It is cheap to add if he wants it. Eleven Altars' three Spires are left for the corruption step.

## What is rough
- The Drift crowds the Moonstair's top: seen from below, the islands hang close over it (call 2).
- The Moonstair's column looks very dark, nearly black-blue, in the dusk light.
- The floating islands' undersides stay lilac with glowing veins. That is Eleven Altars' look, softened by the grade.
- From above, the Wellstair's stone ring is a large, flat, pale disc.
- From outside, the Hidden Library's plateau is two rock shoulders under a flat lid, not one tall cliff.
- Inside the cave the witches are lit as if they were outside, because the page draws no shadows.
- Starting up takes about 3 to 4 s longer on this machine.
- In the Wellstair floor picture, Kore stands half inside a step. That is only where the picture put her.

## What could not be checked here
This machine has no graphics chip and draws about one frame a second. These are for Christopher to judge on the Pixel 7a
and the MSI: real frame rates; how the simpler copies look as they swap in while moving; touch on the wells and glides;
how the colour grade reads on a real screen. The test panel's new "Landmarks" switch shows what the landmarks cost
there.

Also not proven: the black-screen fix (points with no direction in Eleven Altars' shapes) is proven on this machine's
software drawing. The helper expects it also mattered on a real graphics chip, but that is not proven.

## What step 3 will need
- **The eleven little altars** are placed and asleep (`isle_marks.js`: `marks.altars`; their light is `marks.sleep`).
  Lighting them, building, placing pieces, learning and levels are all step 3.
- **The witches' own altar spots** from Eleven Altars are not placed yet: its eight lesser altar sites, and the great
  altar on the Starfall Observatory's floor. At one third, their spots need the same full-size check.
- **The gear find-spots**, once he has said yes or changed them, and the gear's models if he wants them shown in the
  world.
- **His answers** to the plan's open questions.

## How to rebuild
- Run `sh tools/home-isle/setup.sh` once, then `node tools/home-isle/build.mjs`.
- Pictures, in order: `tests/home-isle/shots2.py`; `tests/home-isle/landmap.py` for the map grid (with `ALTARS_SCRATCH`
  set to a scratch folder); `tools/home-isle/make_sheet2.py`.
- Step 1's tests write step 2 results when run with `ALTARS_STEP=step-2`.

## Files
- **Added:** `game/home-isle/isle_layout.js` (where the landmarks stand, levelling, holes, keep-outs, no-grass floors,
  nudges); `game/home-isle/isle_marks.js` (builds every landmark, their solid shapes, wells and wind, cheaper copies,
  colour grade, and the size check against Eleven Altars); `tests/home-isle/landmarks.py`, `shots2.py` and their
  results files; `tools/home-isle/make_sheet2.py`; this folder.
- **Changed:** `game/home-isle/isle_play.js`, `isle_world.js`, `isle_place.js`; `game/shared/ea_patches.mjs` (four new
  changes to Eleven Altars' `landmarks.js`); `game/shared/panel.js` (the "Landmarks" switch);
  `tests/home-isle/drive.py`, `measure.py`, `checks.py`, `panel_run.py`, `smoke.py`, `landmap.py`;
  `docs/how-it-is-built.md`; `build/home-isle.html`.

## The coordinator's check (Dec 8, 2026)

- **Looked at the whole sheet** in four parts: the map, every landmark picture, the eleven altars, the two routes, the
  gear proposal and the numbers. Each landmark is there and stands on the ground or floats where it should.
- **Opened the page myself** in a phone-shaped window on the Phone setting: 0 page errors, 0 requests to the internet.
  The play screen still shows only the corner numbers, Io, Talk, Dash and Jump.
- **Walked Io at Thimble Cottage's wall myself**, pushing west for 6 seconds from 13 m away: she stopped at the wall,
  at the same spot the helper's test reports, standing on the ground.
- **Rode the Moonstair's well myself:** from 6.7 m she rose to 50.7 m, the same top the helper reports. Kore followed
  her up.
- **Kore's walking veil** is still 0.25 on the new page.
- **The eleven altars' names** (Moon Circle, Rootcradle, Hollow Stump, Glowcap, Thornroot, Borrowed Flame, Briar Bell,
  Glasswater, Weaver's, Star Orrery, Alderroot) are all found in Eleven Altars' own files; none is new.
- **The changed files match the helper's list.** Coven of the Moon Faire, Eleven Altars and the test meadow's repo have
  no changed files.
- **The helper could not write this file** (a rule for helpers); it handed the text over and it is saved here as given,
  with the file list shortened.
- **Not re-run by the coordinator:** the 190-view measure, the stair climbs, the Sky Garden routes, step 1's checks and
  the panel run. Those are the helper's results.
- **What I noticed in the pictures:** the Moonstair's column is nearly black against the dusk; the Drift's islands hang
  very close together beside the tower; the Wellstair's stone ring is a pale flat disc from above; the falls' mist is a
  bright white patch at the gorge's head.
