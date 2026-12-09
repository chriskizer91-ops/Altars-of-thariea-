# Home Isle step 2: working notes (helper's, for picking up after a restart)

Scratch: /home/claude/work/home-isle-2/. Work folder for the build: /home/claude/work/home-isle/work (already set up).

## Found
- EA landmarks: game/src/landmarks.js (moonstair, needle, well, island, gardenMore, library, isletRing, beacon, elderhollow,
  cottage, wellstair, observatory; class Landmarks places them with EA layout.js coords). The 11 little altars: altars.js
  class Altars, KINDS[def.kind] from world.js ALTARS. Solids: solids.js (step 1 page already makes one, empty).
- Test meadow exported needle/well/WIND/Col by patching 'export class Landmarks {' in landmarks.js (build.mjs already
  routes landmarks.js through the patch list).
- Frame: here = (X/3, -Z/3) of EA's metres. Structures full size => relative offsets mirrored in z, full size.
- EA's only far-cheapening: Moonstair `lite` on the phone; parts hidden past r+300 m.

## Plan
1. game/home-isle/isle_marks.js: layout (from ea/layout.js + world.js ALTARS, full-size offsets, nudges) + builder.
2. Ground levelled under full-size footprints (isle_world.js), trees kept off full-size keep-outs (isle_place.js).
3. isle_play.js: build marks, solids, updrafts, update.
4. Tests (tests/home-isle/landmarks.py), pictures, measure, sheet, REPORT.

## Done (in order)
- isle_layout.js (spots, levels, holes, keep, nograss, nudges), isle_marks.js (IsleMarks: builds every landmark with EA's
  own code, colliders into Solids, 4 wells + wind columns, LOD by meshopt simplify at 3/10/30 cm, Coven colour grade),
  isle_world.js (levelling, Wellstair shaft, plateau widened + gorge head widened + cave dug, no water in shaft),
  isle_place.js (KEEP, NOGRASS via place.paint, cave shade via terrain.lit + U.uCave), isle_play.js wired (marks,
  updraft, update), ea_patches.mjs (export landmarks pieces; library lanterns under lid).
- Bugs fixed: LEVEL spread SPOTS.h (tower height) -> levelled to 34 m; library LOD distance used wrong position.
- Phone start view 1.90 M tris (step 1: 1.79 M). Page 10.9 MB. Load ~15.5 s here (step 1 ~11 s).
- Scratch scripts: /home/claude/work/home-isle-2/{probe1.py, views.py, dbg.py}; shots in shots/.

- tests/home-isle/landmarks.py passes (results-landmarks.json): walls stop her; Moonstair 34 m in 14 s; Elderhollow deck
  in 9.8 s (needed EA collider fix: trunk wall ring from 4 m up); Wellstair down 7.8 s / up 7.9 s (fix: lining collider
  stops at rim); updrafts 44-104 m in 4.5-9.8 s; start->garden by its well 39.5 s (enter the well slowly: a running
  witch coasts through, EA's own feel); Drift: Moonstair top -> 5 islands -> garden, all landed, 50 s.
- measure.py takes a 3rd arg (results file) and records what the landmarks add per view ('marks').

- Panel: new 'Landmarks' switch (game/shared/panel.js) + 'marks' stopwatch. panel_run (ALTARS_STEP=step-2): think
  7.1 ms standing / 9.9 gliding, landmarks 0.1 ms; results-panel-step2.json. checks.py all pass -> results-checks-step2.json.
  smoke ok. drive.py: ALTARS_STEP env (pictures+results tag); smoke.py: ALTARS_SCRATCH env.
- Gear find-spots decided (proposal): from EA docs/lore/4-things-to-find.md 'Where'; Leather Bracers -> Lantern Mesa
  beacon (Ash Cloak's place, guard); Silver Thimble -> top of Elderhollow (Owl-Feather Hat's place; Eager Hands moved to
  it). Woven: Cinder Crescent, Ossuary Scythe. Starting: herb knife, Moon Sickle. Item models left out (EA blade/trinket
  kits, not in assets/3d).

- measure (results-measure-step2.json): phone 120 views mean 1.75 M, heaviest 1.92 M, start 1.86 M, air 1.06 M;
  laptop mean 2.25 M, heaviest 2.77 M, start 2.63 M, air 1.59 M. Part 2 (beside every landmark, 70 views): phone mean
  1.73 M heaviest 1.95 M (Wellstair); laptop mean 2.39 M heaviest 3.00 M (Moonstair, full 0.5 M model).
- tests/home-isle/shots2.py written (laptop 17 views + 3 phone).

- FIXED: black pictures on Laptop (bloom spread NaN from zero-length normals in EA pieces): fixNormals in isle_marks.js.
- Wellstair shaft dug 1.5 m below its floor. Pictures in docs/home-isle/step-2/screenshots (01-17 laptop, phone-01/04/07,
  18/19 panel). land.npz in /home/claude/work/home-isle-2/scratch (landmap.py, ALTARS_SCRATCH).

- make_sheet2.py done: home-isle-2-sheet.jpg (1080 x 7892), landmark-map.png, sky-garden-route.png, gear-find-spots.png.
- docs/how-it-is-built.md: step 2 section added.
- REPORT.md: the Write tool refused (subagent rule); the full report text went to the coordinator in the hand-back.
- Floating overlaps checked: islands 2/1, 5/3, garden/4 overlap at edges seen from above, >= 10 m clear vertically.

## State: DONE (hand-back sent). Nothing left running.
- Look at remaining views (elder, cottage, wellstair, obs, beacon, altars), tune Coven grade (undersides too lilac).
- Tests: tests/home-isle/landmarks.py (sizes, walls, stairs, garden landing, updrafts, route), measure, panel, sheet.
