# Stormwall builder notes

- 2026-12-14T18:54:07Z started: read the brief (finish-the-game.md), HANDOFF, decisions, how-it-is-built, Mirrormere plan; EA lore for the Stormwall read.
- 19:01 storm_place.js (EA's Stormwall ground/paint/side/coast scatter at 1/3, Mirrormere's terrain look) and storm_world.js (StormWorld, far land with EA's square frame seam) written; cliff texture -> work/stormwall/gen/storm_tex.js
- 2026-12-14 storm_layout.js: all places laid and checked in node (tests/stormwall/places.mjs: 15 of 15 pass). The lighthouse moved to a rock raised in the south cove (-28, 566), out of the wind band; the causeway (73 m) runs to it from the hill at the cove's head, broken 78% out; start (-15, 510) on it. Cave on the cove's west cliffs; cliff road held to 1 in 3; puffin ledge 4.5 m round. Picture: work/stormwall/scratch/land2.png. Next: storm_marks.js.
- 2026-12-14 storm_marks.js: the lighthouse (Keep tower + LensPrisms on its 22.2 m roof), the two hamlets (3 ruined houses each), the great altar asleep on the stack; solids from the far models. node tests/stormwall/marks.mjs: 5 of 5 pass (roof a floor at 29.5, wall pushes, altar on its stack, 7 solid parts, 115,920 tris). Next: rules files (storm_levels/tables/finds.json, rules_plugin.mjs).
- 2026-12-14 rules: storm_tables.json, storm_levels.json, storm_finds.json, tools/stormwall/rules_plugin.mjs (layers every earlier land's files that are there). storm_rite.js (the Lamp Room beam puzzle; node tests/stormwall/rite_test.mjs 6 of 6: 3 answers of 4096), storm_spells.js, storm_trip.js; storm_cast.js and storm_growth.js derived from Mirrormere's by /home/claude/work/stormwall/scripts/derive_*.py. Next: arrive.mjs (storm_arrive.json), lessons, play, page, build.
- 19:24 storm_lessons.js: StormLessons extends MereLessons (own list from storm_lessons.json + Home Isle's, st/point/todo for the Stormwall); old-save keys fixed (no 'found:').
- 19:29 storm_play.js (derive_play.py from mere_play.js): Thistledown sink 1.3/1.1, Skylark x1.3, sheer rock 1.5 (Ivyhold climbs at 3 m/s, walls too); the puffin ledge's face made sheer (6 m). tests/stormwall/reach.mjs 7/7 (99.7% of land still walkable; every camp/road/hamlet/wreck/cave on foot; roof and ledge by glide; stack and ledge not walkable).
- 19:31 page.html, tools/stormwall/build.mjs: build/stormwall.html builds clean, 22.6 MB (land's own pieces 5.8 MB). tests/stormwall/rules_test.mjs 43/43 (results-rules.json). storm_levels bars note: 10 places, 335 XP, bar 60%.
- 19:48 tests/stormwall/headless.mjs: the whole page run in node (fake DOM, a renderer that draws nothing), played through: 24 of 24 (landing, walk 21 m/3 s, sheer rock no climb / Ivyhold climbs 6.8 m, Thistledown sink -1.10/-2.20 and -1.29/-2.38, 7 camps, 6 finds, 10 places, the rite by its buttons, level 14, great altar lit -> 15, end card, sail stores the journey to frostcrown). Bug found and fixed: storm_rite.js never set the lens to the board's start (first press jumped). storm_growth.js: comment Bogmire -> Frostcrown. Next: rebuild, re-run node tests, Playwright tests, REPORT.
- 19:50 rebuilt build/stormwall.html (22.6 MB); places 15/15, marks 5/5, rite 6/6, reach 7/7, rules 43/43, lessons 9/9, journey 12/12, headless 24/24. Playwright tests written, not run: tests/stormwall/drive.py, smoke.py, playthrough.py, views.py. Next: REPORT.md.
- 19:51 docs/stormwall/land-map.png drawn (after the ledge change). REPORT.md could not be written here (the file tool refused a report file from a helper); the full report went to the coordinator in the hand-back. Steps 1-3 done.
- 20:07 WAVE 2 started (helper 2): brief /home/claude/work/prompt2-stormwall.txt. (A) browser check of steps 1-3, then (B) step 4 fights.
- 20:20 [B creatures] tools/stormwall/slim_creatures.py: the 13 creatures2/stormwall files 12.5 MB -> 3.0 MB (pictures packed smaller; mesh packed WITHOUT loss into 'zmesh', unpacked by a patch to a copy of creatures2/common/runtime.js in plugin.mjs RUNTIME_PATCH, three's fflate). tests/stormwall/zmesh_test.mjs 13/13 exact. plugin.mjs now bundles the slim stormwall creature files, stubs m7data.js. (smoke.py queued under the lock.)
- 20:22 [B rules] game/stormwall/fight_core.js (Mirrormere's, copied unchanged), storm_fights.json (snarlStorm plain, anchorHusk threads x4, wrecklight parts tower/knot/light; gate = the Wrecklight alone, 4 settings; first numbers, to be tuned).
- [B balance] 20:51 tests/stormwall/playtest.mjs + testers.js (Mirrormere's seven, + Blade on an anchor husk's frayed thread) +
  playtest_report.mjs; docs/balance/stormwall-targets.json (Harvest's kinds of target); docs/balance/stormwall.md/.json:
  136 of 136 targets met (200 fights a cell). fight_core.js is now Harvest's copy (reads Jester's Luck, Second Wind).
  Numbers settled (storm_fights.json): snarl 540/17; anchor husk 1100 in 4 threads, blow 23, drag 16 every 3rd; the
  Wrecklight 2300/2200/1750 (blade/spell/great), blow 60, sweep 44 every 3rd; Easy 24/15 parts 1650/1550/1200; Medium
  62/46; Hard 63/44 bar 3.3 s, retort; Crazy 66/50 every 2nd, bar 2.8 s in fits 0.7-1.35. Hard is knife-edged for the
  card-follower (Io's light ~118 vs two lashes): small changes swing it 2%..97%. husk_snarl pack dropped (packs of husks = 1).
- [A] smoke.py ran at Laptop and Phone (20 min, mostly waiting for the lock): both pass, load 34 s, no errors.
- [A] 21:04 playthrough.py laptop (in the shared browser, the page with step 4 in it): 21 of 21 (landing, walk, sheer rock
  and Ivyhold, Thistledown, 7 camps, 6 finds, 10 places, the Lamp Room by its buttons, level 14, great altar lit, end card,
  journey stored); no page errors. Pictures looked at; nothing plainly wrong. Kept in docs/stormwall/pictures/ (q85).
- [B page] 21:15 step 4 in the page:
  game/stormwall/storm_beasts.json + storm_sites.js + storm_beasts.js (gulls, puffins, sea eagles, seals, crabs, cliff
  goats cursed/calmed in real time; every third group calm; Horncliff on his ledge, great, never hurt, calmed for 3x XP;
  tests/stormwall/beast_sites.mjs 8/8: 38 animals on a laptop, 24 on a phone).
  game/stormwall/storm_stage.js (Harvest's stage + the roof: the witches on the roof's floor, camera pitch 34/28 over the
  parapet) and storm_fight.js (StormFight: snarls at random; anchor husks half the fights within 9 m of the cliff road;
  the Wrecklight rises on the lighthouse roof at level 14 (the rite's lens hidden while it is up), "How hard?" capped by
  the journey, one fight in three parts; won: light out, lens back, great altar may be lit; Not yet/lost: it sinks back).
  storm_levels.json asks.wrecklight true; storm_growth.js quickLevel cuts it (tests only, as Harvest's); storm_marks.js
  lensHidden; storm_play.js loads beasts (&creatures) and fights (&fights); lessons: beast/thanks/blade/hurt/fight/bossPick
  from Home Isle + storm:horncliff, storm:huskFight, storm:wrecklightWaits, storm:wrecklight, storm:wrecklightLost.
  build.mjs calls makeCreatures(): page 26.1 MB (26,056,337 bytes).
  Node: fight_page_test.mjs 41/41; fights_node.mjs 12/12 (whole page in node with the REAL models: snarls won, husk won
  legs 3-2-1-0, Wrecklight rises, Medium won by a careful tapper, lens back); headless 25/25 (the great altar now waits for
  the Wrecklight first); lessons 9/9; rules 43/43; playtest --check 136/136. Fixed: a frame between the card's choice and
  the fight's start could raise the Wrecklight a second time (this.pending).
  Browser fights_page.py laptop/phone and playthrough.py phone queued under the lock (page copy frozen at
  /home/claude/work/stormwall/stormwall-step4.html).
- [B page] 21:45 the roof fight's camera measured against the parapet in node (fights_node.mjs 13/13): the cast shots at 28
  degrees passed 9 cm under the parapet's top on the way to a witch's feet; now 32 (gateStage.pitchCast). Page rebuilt and
  the frozen copy for the queued browser runs refreshed. Waiting for the lock (38 runs queued by all builders at 21:35).
- [B page] 22:01 fights_page.py laptop in the shared browser: 15/16. Snarls, husk on the cliff road, Wrecklight risen on
  the roof, "How hard?" (Easy/Medium/Hard/Crazy/Not yet), Medium won by taps, great altar no longer asks, lens back, no
  page errors. One FAIL: a cliff goat stayed drawn inside the roof fight (from the roof the camera sees the whole cove).
  views.py laptop also ran (all views pictured; 1.4-1.7 M triangles, 113-131 draw calls).
  Pictures looked at; fixed after them:
  - storm_beasts.js: no animal at all is drawn while a fight is staged (the Wrecklight brings its own seabirds).
  - storm_growth.js: "Begin the rite" is no longer offered under the "How hard?" card (nor during a fight).
  - storm_stage.js: random fights on steep ground: the snarl stage by a goat crag showed only a rock slope, the husk stage
    on the cliff road put the witches against the cutting's walls. New wallsOf() (ground rising over one standing by
    2.5 m at 3 m / 4.5 m at 6 m, 8 ways) costs 6 a spot, and where nothing within 20 m is clear the search goes on to
    56 m (storm_fights.json stage.farRings). tests/stormwall/stage_probe.mjs (whole page in node): 8 spots (3 on the
    road, 3 by goats, 2 by hamlets): all now 0 walls, 0 ground in the shots, 1.1-1.5 m between highest and lowest
    standing (before: a goat crag had no good ground at all, 11.5 m spread, camera 35 m over the ground).
    The witches are put back where they stood after every fight, so a stage 40 m off is only the cutaway.
  - fights_page.py: Io parked to the side for Horncliff's picture (she stood in front of him).
  Re-run: fight_page_test 41/41, fights_node 13/13, headless 25/25, lessons 9/9, rules 43/43. Page 26.1 MB
  (26,057,543 bytes); frozen copy refreshed; fights_page.py phone, playthrough.py phone and fights_page.py laptop
  (again) queued under the lock.
- 22:38 WAVE 2 helper 2b started (carry-on after the server restart; nothing of helper 2 was still running).
  22:43 fights_page.py laptop (again, after the fixes): 16 of 16 (no animal drawn in the roof fight now). Pictures looked
  at: snarl stage on open grass, husk on the cliff road, "How hard?" on the roof, the Wrecklight fight (its violet beam
  and seabirds), all fine. The "light out" picture is 1 s after the win (its cutloose, the beam gone gold): by design.
  fights_page.py: Horncliff's picture now from a camera of its own 9 m off (he was small behind Io); a picture after
  the win with the lens back (6-lens-back). Next: fights_page.py phone, playthrough.py phone, keep pictures.
- 23:17 fights_page.py phone: 16 of 16 (load 16.6 s, Medium won in 51 taps, at most 1.61 M triangles, no page errors).
  Pictures looked at (Horncliff cursed, plain to see; the card; the roof fight; the lens back after the win): fine.
  Kept: docs/stormwall/pictures/laptop-fight-*.jpg (6) and phone-fight-*.jpg (5). Next: playthrough.py phone.
- 23:42 playthrough.py phone (first try, in the shared browser): the end card never came: playthrough.py was written
  before step 4 and never beat the Wrecklight, so the great altar (rightly) waited for it. Fixed in playthrough.py as
  headless.mjs does (a check that the altar waits, then the Wrecklight marked beaten; the fight itself is
  fights_page.py's). Re-run of phone and laptop playthrough waiting for the lock.
- 00:12 helper 2b stopping (time box). Lock tries for the fixed playthrough.py (phone, then laptop) failed for 30 min
  (the shared browser busy with other lands): NOT re-run. The first phone try got through landing, the Lamp Room panel
  (picture kept: pictures/phone-lamp-room-panel.jpg) and the rite; it stopped only at the great altar, which waited for
  the Wrecklight as it should. NEXT for whoever carries on: under the lock, playthrough.py phone and laptop (each about
  6-8 min), then look at the end-card pictures. Page unchanged: build/stormwall.html 26,057,543 bytes. Nothing of mine
  is running.
