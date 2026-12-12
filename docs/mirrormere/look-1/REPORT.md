# Mirrormere, look pass 1: making the land look right on the laptop (Dec 12, 2026)

Written by the Opus 5.5 helper (high effort) that did the pass, for the coordinator to check and save. Christopher, Dec 12: "our main focus is that it runs smoothly and looks great on the laptop", and on this pass: "any extra work you think this needs as a pass? Go ahead".

Coven of the Moon Faire and Eleven Altars were only read. Home Isle's page did not change: same bytes, sha256 starts `131a4096444d08f4`. Nothing moved: the land, the water, every place, every camp altar spot, the start and the border all stand where they stood. This pass changes only how things look.

(The helper handed this text back in its message; the coordinator saved it here unchanged. **One thing in it is no longer true: the camera rule in 6 and call 9 was switched off by the coordinator.** See "The coordinator's check" at the end.)

## Look at this first
- **`before-after-sheet.jpg`**: one tall picture for the phone.
  - 17 Laptop views, each with BEFORE above AFTER.
  - Then 4 Phone views.
  - Then the numbers.
- **`before/` and `after/`**: each picture on its own. (The `after/` pictures were retaken by the coordinator on the corrected page; the sheet is the helper's, from before the correction, and differs only in views L12 and L15 and Phone P4.)
- **`look_views.json`**: where each view stands, so the same views can be taken again (`tests/mirrormere/look_shots.py`).

## What was wrong, and what I changed

**1. Cliff faces and steep banks were big plain walls with pale streaks.**
- **The pale streaks: found and fixed at their cause.** The region kit (Eleven Altars' land maker) puts a wet shine on wet banks and stream beds. On this land the stream beds run down the gullies of every rock face. The shine reflected the moon downward to anyone below, so every face turned toward the moon showed long, milky streaks, brightest seen from the water.
  - Now the shine is kept off slopes and faces entirely.
  - On near-flat wet ground it stays at half strength (on the wet beach it shone white).
  - The streaks are gone at the lodge's bank and on the cliffs (views L02, L03, L06, L07).
- **The rock picture.** Faces now wear Coven's own "Grey rock cliff face" picture, the one Coven lays on its cliffs. It is laid on from the side, so it never smears down a slope. Rock seen from above (outcrops, ledge tops) keeps Home Isle's mossy rock picture.
- **The stone has more going on:**
  - layers that follow the height, bent a little so they are not ruled lines
  - a slow change from cool grey to warm brown-grey across a face
  - dark stains running down
  - dark damp rock along the water line
  - moss and grass on every ledge where the face turns flatter
  - hollows between the rock's ribs a little darker and the ribs a little lighter, read from the land's own heights
- **Darker and greyer.** Rock is painted at half the brightness Home Isle's ground uses, and greyer than Coven's violet-blue pictures. At Home Isle's brightness a moon-facing face went past white.
- **Far off,** from 25 m out to 90 m, the rock and the light follow the slope over 12 m instead of every small step of the ground. So a ledged hillside across the lake no longer shows as stripes of rock and moss. Close up, each ledge still shows.
- **Fallen stones.** I added 83 small ones (Eleven Altars' own rock model) at the feet of the faces, on the bank and just under the water's edge. They are not solid, so they block no way round the lake.

**2. The haze washed the far slopes pale.**
- The haze is now half as thick as Home Isle's. Its colour (Coven's dusk lilac) is unchanged. This crater is about 1 km across; Home Isle's haze was set for a valley over 2 km across that ends at open sea.
- From 60 m to 240 m out, the forest floor darkens toward the pines' own colour, so a slope across the lake reads as dark forest with the rim against the sky (L01, L05, L13).
- Real cliffs keep most of their own colour, and far rock is a quarter darker.
- Sand and gravel at the beaches are darker too; at Home Isle's brightness they shone pink at dusk.
- It is still dusk: the sky, the light and the witches are unchanged.

**3. White glare on the water.** The moon's reflection is now many small sparkles on a finer ripple. It is never brighter than the moon's own light, and it fades in over the nearest 2 to 20 m. The white blob near the camera is gone (L10, L16, and the jetty head in L02).

**4. The places sat pale on pale ground.** No change to the places' own models was needed. With the rock around them darker, the lodge, its terrace and the jetties now stand out from the bank behind them (L02, L03, Phone P2). The standing stones stand clearly against the grass (L12).

**5. The start view.** I let go the two firs on the knoll's edge whose crowns reached into the middle of the view toward the arch (within about 17 degrees either side, within 60 m). They stood 19.5 m and 20 m from the start. The first thing seen is now the lake with the arch across it: L01 and L05 on the Laptop, P1 on the Phone.

**6. At the border the camera sat inside a fir.** Two changes:
- **Fewer firs where she stands.** Where the wind holds her (about 40 m inside the ridge line, on foot or gliding), firs between 34 m and 50 m inside the line are let go: 482 firs of about 13,270. The wall of pines from 38 m outward keeps all its pines, rocks and brush. She now stands at the foot of the wall with the camera in the open (L15, P4).
- **The camera keeps out of trees everywhere in the crater.** Each tree near the line from her head to the camera counts as the shape of its crown, measured from the tree models plus 0.7 m. If the line enters a crown, the camera comes in to just before it. **(Switched off by the coordinator: see the end.)**
- The wind still turns her back exactly as before: 39.6 m on foot, 37.5 m gliding.

**7. Thin, samey planting.** Only plants the land already grows, placed by the ground itself on gentle shores, ledges and cliff tops and feet. Counts:

| Plant | Before | After |
|---|---:|---:|
| Ferns (on ledges, cliff tops and feet) | 14,164 | 16,020 |
| Reeds (thicker beds on gentle shores) | 2,271 | 2,668 |
| Lilies (still shallows off gentle shores) | 288 | 461 |
| Glowcap clusters (along gentle shores) | 2,395 | 2,420 |

- **Willows:** the rule placed 3 on low gentle banks, but all 3 were near the landing. There, Eleven Altars' own rule keeps willows off (62 m round the landing), so none were kept. Still 1 willow.

**8. Anything else I saw.**
- The wet beach shone white: halved, see 1.
- Beaches shone pink: darker, see 2.
- Ledge stripes across the lake: see 1, "far off".
- An Eleven Altars crystal near the start: none stood in the start's view in the end; the white spike left of Kore in L01 is a crag of the land itself.

## What each change costs
**Triangles:** the new plants and stones add a few; the firs let go at the border and the start take more away. On balance the Laptop's average went down by 31,000 triangles.

**Picture-drawing work for each dot of ground on the screen:**
- **Flat ground** (most of what is seen): now reads 4 pictures (grass twice, forest floor, dirt). Before it read 7, because the rock picture was read three times on every dot. Cheaper.
- **Ground that is not near flat:** 4 more reads of the land's heights (for the slope over 12 m and the hollows).
- **Rock:** 1 more picture read. **Faces:** 2 more (the cliff picture from two sides). **Moss on a face's ledges:** 1 more.
- About 7 small noise sums more on each rock dot (layers, colour, stains, damp, moss, the picture's bend).
- **Worst case,** a dot of face with moss: 12 reads, against 7 before.
- **Water:** 3 more small noise sums on each water dot; no picture reads.
- **Haze:** costs nothing. It is one number.
- **Camera keeping out of trees:** computer side only, no drawing. The test panel's "camera and light" line is 0.1 ms standing and 0.3 ms gliding after, against 0.1 and 0.2 before.
- **Planting** adds 55 to 69 ms once, while the page starts.
- **Page size:** +46 KB for the cliff picture (16.70 MB to 16.77 MB).

## The numbers: Laptop first
`measure.py`, as at steps 1 and 2: a 640 x 400 window, 30 spots on the land facing four ways (120 views).

| Triangles a frame | Laptop before | **Laptop after** | Phone before | **Phone after** |
|---|---:|---:|---:|---:|
| Average of 120 views | 2.26 M | **2.23 M** | 1.70 M | **1.67 M** |
| Heaviest view | 2.71 M | **2.70 M** | 1.88 M | **1.88 M** |
| Draw calls, average | 167 | **165** | 152 | **150** |
| Start view | 1.87 M | **1.88 M** | 1.68 M | **1.68 M** |
| From the air | 1.64 M | **1.64 M** | 1.61 M | **1.61 M** |

- The Phone's heaviest view is 1.877 M, under the 2.1 M aim.
- 10M View's start view: 2.18 M (step 2: 2.17 M).

**Starting up and smoothness on this machine** (no graphics chip, so it draws in software). Before and after were run in turns, so the comparison is fair:

| | Before | After |
|---|---:|---:|
| Laptop: starting up (3 times each, average) | 8.3 s | 8.5 s |
| Phone: starting up (3 times each, average) | 7.4 s | 7.3 s |
| Laptop: frames a second at the start (20 s each, twice) | 0.70 | 0.75 |
| Phone: frames a second at the start (20 s each, twice) | 2.00 | 2.27 |

- Single test runs gave start-up times up to 18 s on both pages. This machine varies a lot, so only the side-by-side numbers above mean anything.

**The test panel's own timing run** (`panel_run.py`, Phone setting):
- **Standing:** 2.4 frames a second, 8.5 ms thinking, 401 ms drawing before; 2.3, 8.4 ms and 406 ms after.
- **Gliding:** 2.8, 12.9 ms and 333 ms before; 2.7, 11.3 ms and 340 ms after.
- The panel's own repeat of the same setting varies by more than that, so there is no change worth reading.
- Real smoothness can only be judged on his MSI and Pixel 7a.

## Checks (all in `tests/mirrormere/`, on the new page; every run: 0 page errors, 0 requests to the internet)
- **`checks.py`** (`results-checks-look1.json`): every result identical to step 2's (only the load time differs):
  - start on level dry ground, nearest tree or rock 18.6 m
  - into the lake; to the island in 35.4 s
  - round the lake: 32 of 32 points in 254 s
  - the wind holds her at 39.6 m on foot and 37.5 m gliding
  - jump 1.39 m, Moonleap 23.1 m, rim glide 523 m
  - Talk, swap, the frame cap
- **`places.py`** (`results-places-look1.json`): identical to step 2's in all 15 sections:
  - every place there, on its ground, no overlaps
  - all 11 walked to
  - both jetties walked to the end; the dais stood on
  - every wall that should stop her stops her
  - 7 of 7 camp spots
  - Only change: "things cleared round the places" went from 112 to 152 (the new plants inside the places' own clearings).
- **`measure.py`:** the table above, 120 views each on Laptop and Phone.
- **`smoke.py`** (`results-smoke-look1.json`): Phone, Laptop and 10M View all open as a player opens them.
- **`panel_run.py`** (before and after): ran to the end; every switch, the frame cap and where the witches stood were put back.
- **`python3 -I tests/home-isle/talk_camera.py mirrormere`:** PASS on all three screens.
- **Home Isle:** the page builds byte-identical (`131a4096444d08f4`). `rules_test.mjs` 77 of 77; `playtest.mjs --check` 122 of 122. `results-rules.json` put back as it was.
- **Pictures:** I looked at every before and after picture at full size.

## Calls he can overrule
1. **Coven's "Grey rock cliff face" picture on Mirrormere's rock faces.** It is his own Coven texture, new to this game's page.
2. **Rock painted at half Home Isle's ground brightness, and greyer than Coven's violet-blue rock pictures.**
3. **The haze half as thick as Home Isle's** in this crater; its colour unchanged.
4. **The far forest floor darkens toward the pines' colour** from 60 to 240 m out.
5. **The region kit's wet shine** is off slopes and faces, and at half strength on flat wet ground.
6. **The moon's glint** is a soft glitter that fades in over the nearest 2 to 20 m.
7. **Two firs let go** on the knoll's edge so the start opens on the lake and the arch.
8. **482 firs let go** in the strip 34 to 50 m inside the ridge line, where the wind holds her. The wall itself is untouched.
9. **The follow camera keeps out of tree crowns everywhere in the crater,** not only at the border. In thick forest it comes in closer behind her. **(Switched off by the coordinator.)**
10. **The added plants** (counts above) and **83 fallen stones,** which are not solid.

## Still rough (honest: not yet as good as Home Isle or Coven)
- **Cliffs facing the moon across the lake still read fairly pale.** Seen from the island looking north (L08) or west (L11), they now have texture and layers, but are still lighter than the dark slopes above them. They are lit straight on by the low moon. A next pass could darken moon-facing faces at a distance a little more, or try a stronger hollow and rib shading.
- **The rounded crease beside the lodge still smears close up.** The ridge just right of the lodge, where step 2's bank cut meets the bluff (L02, L04), shows a streaky smear when the camera is near.
- **Coven's cliff picture has small white highlights on its ledges.** Close up they read as little white dashes (L06, L07). The painted layers show only faintly through the picture.
- **Some grass slopes on the south shore look pinkish-lilac.** Seen from the island facing the moon (L10, L16), the gentle slopes near the Pearl Spring's glade read pinkish-lilac rather than dark.
- **Planting is still mostly firs.** No new willows survived (see 7). The shores are fuller, but the lake still reads as a lake among pines. Gentle shores are rare at one third.
- **Ledge stripes can still show at middle distance (30 to 90 m),** where the near look and the far look blend.
- **The lake's surface is still a pale lilac** (it reflects the dusk sky, as Home Isle's sea does). I did not change it.
- **The camera in thick forest.** Keeping out of crowns means that in a dense stand it sits close behind her. That was seen in a test picture before the border thinning, with her hat filling the bottom of the screen. It was not watched while walking.

## Not checked
- **Nothing on a real laptop or phone.** Real frame rates, and how the camera feels moving through trees, are for the MSI and the Pixel 7a.
- **Motion:** the camera's keeping out of trees and the glitter path were judged from still pictures, not while moving or gliding.
- **10M View** was only opened (start view), not looked at view by view.
- **The test panel's "old trees" switch** was not opened with these changes. Its pine is covered in the code but not seen.
- **Not looked at:** gusts (`?gust=demo`), under the water, and the fallen stones up close.

## For step 5 (to fold into shared code for both lands later)
None of these touch `game/shared/`. Each is a Mirrormere-only override:
- **The wet-shine fix** (`mere_place.js`, terrain `lit`). It undoes the region kit's shine on slopes and faces. Home Isle's cliffs use the same region kit and may show the same streaks; the right home is one change to the shared terrain.
- **The soft glint** (`mere_world.js`, `lookWater`). It replaces one line in the region kit's water. Home Isle's water has the same original line.
- **The camera keeping out of trees** (`mere_play.js`, `treeClear` and `TREE_CROWN`). It belongs in the shared play code for every land. (Switched off; a better rule is needed first.)
- **The haze thickness** (`mere_play.js`, `lookHaze`). A per-land number that `look.js`'s Mood could take.
- **The cliff picture** (`tools/mirrormere/make_tex.py`). It could join `game/shared/make_tex.py`.
- **The rock look** (cliff picture from the side, layers, damp line, ledge moss, slope over 12 m, darker rock and sand, far forest). All of it is in Mirrormere's terrain hook; other steep lands will want it.
- **`tools/mirrormere/build.mjs`** now takes `MERE_OUT` to build a trial copy elsewhere.

## How to retake the pictures and the sheet
- `python3 -I tests/mirrormere/look_shots.py after laptop`, then `after phone`. Add `--page <file>` for another copy of the page; the before pictures used step 2's page.
- `python3 -I tools/mirrormere/make_sheet_look.py` makes the sheet.

## The coordinator's check (Dec 12, 2026)

Done by the coordinator (Fable 5.2, high) itself, on the Laptop setting first (1280 x 720). On this machine; nothing on a
real laptop or phone.

**What I confirmed by looking** (every one of the 17 Laptop pairs, before beside after, and the Phone ones):
- The pale streaks are gone, on the lodge's bank and on the cliffs. The cause the helper found is the real one.
- The white glare on the water is gone in all three views that had it (the island toward the moon, the jetty head,
  the landing beach).
- The far shore now reads as dark slopes with the rim against the sky. The start opens on the lake and the arch, on
  the Laptop and on the Phone.
- Rock faces read as rock. The lodge and its terrace stand out from the bank.
- Only Mirrormere's own files changed; the other games' copies have 0 changed files; Home Isle's page is still
  131a4096444d08f4.

**One real fault, found and corrected by me: the new camera rule.**
- The rule drew the camera in whenever the line from her head to the camera passed through any tree's crown. In a
  crater that is mostly pine forest that is nearly always. I measured it (`tests/mirrormere/coordinator_check_look1.py`:
  40 dry spots spread over the land, each facing four ways): **the camera sat within 3 m of her in 107 of 160 views
  (1.5 m in most), against 4 of 160 on step 2's page,** where it sits 6.5 m back. The helper's own view L12 (the
  standing stones) showed it: her hat filled the corner of the screen.
- I switched the rule off (one line in `mere_play.js`, with the reason beside it) and rebuilt. Measured again: 4 of
  160, as step 2. The border is still clear without it: the thinned strip of firs alone keeps the branches out of the
  camera (views L15 and P4, retaken). All `after/` pictures were retaken on the corrected page
  (sha256 starts with the value in the commit).

**What still looks weak to me (for look pass 2, which I am starting; his word of Dec 12 is to do such passes)**
1. **The crease beside the lodge** (L04): a streaky smear with a hard seam, right beside the stonework.
2. **Steep ground that is not rock still smears** (the knoll's edge at the bottom right of the start view, L01, L05).
3. **The cliff picture repeats evenly and is speckled with small white dashes** (L06, L07); moon-facing cliffs across
   the lake are still pale (L08).
4. **The lake is a flat pale lilac sheet.** It is called the Mirror; it should hold the dark shore and the rim upside
   down in it.
5. Pinkish slopes south of the lake (L10); ledge stripes at middle distance.
6. **A better camera rule** for trees than the one switched off.

**Not checked by me:** the helper's `checks.py`, `places.py`, `measure.py`, `smoke.py`, `panel_run.py` and
`talk_camera.py` were not rerun after my one-line correction (it touches only where the follow camera sits; my own
run opened the corrected page on Laptop and Phone with 0 errors and 0 requests). Nothing in motion; nothing on a real
laptop or phone.
