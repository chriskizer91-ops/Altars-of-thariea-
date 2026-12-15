# Red Mesas (Chapter IX, The Third Sun): builder's notes (newest at the bottom)

- Dec 14: started. No 3D browser here (/opt/pw-browsers empty; Python Playwright present). Plan: copy Mirrormere's files
  into game/mesas, tools/mesas, tests/mesas and change what is Mirrormere's own. Steps 1 to 3 only (no creatures/fights).
- Dec 14: tools/mesas/cut_mesas.py written and run: game/mesas/mesas_data.js (60 KB), 104x104 cells of 13.33 m, border
  about 580 m round, heights -1.7..232 m, spawn on the big mesa top (16.7,-193.3), sun temple site (113.3,-300), r 16.
- Dec 14: tools/mesas/rules_plugin.mjs written (shared tables + Mirrormere's tables read only + game/mesas/mesas_*.json).
  Not yet run. Next: mesas_levels.json, mesas_tables.json, build.mjs, world/place/play, then growth, rite, lessons.
- Dec 14: game/mesas/mesas_levels.json (placeholder bars 6..15, 16:0, 17:170, barStop 17, greatAltars.mesas asks level
  17 + rite 'echoes' + thirdSun false, gives 18, candleAuto 16/17/18) and mesas_tables.json (turquoise, cattleSkull,
  sunBronzeKnife, hollowmark, brightTithe (no teacher: a question), fatesThread, moonWard, stonesong field rite).
- Dec 14: tools/mesas/arrive.mjs written and run -> game/mesas/mesas_arrive.json (level 16, xp 1420, Mirrormere's gifts,
  between-lands great altars marked lit, altar set at 16 with 12 pieces + 16 candles). Rules plugin works (arrive ran).
- Dec 14: game/mesas/mesas_place.js (EA mesas place at one third: canyon 60 m, scatter distances /3, world.dwellingsAt),
  mesas_world.js (MesasWorld: RegionEdge rock wall + one-third far land), tools/mesas/node_land.mjs (builds the land in
  node with stand-ins, 1.6 s) and mesas_layout.js written. Spots found in node: landing (23.3,-190.7) h 231; temple
  (113.3,-300); singing stones (159.5,-408.4) on the rim, drop 69; slot canyon mouth (-35.3,450.7); dry falls lip
  (-251.3,-287.3), foot (-333.4,-205.3); Third Sun (157.6,-354.2), 70 m from the altar; 7 cliff dwellings; 7 camps.
  Places to find 11 x 20 + camps 7 x 15 + rite 30 = 355 XP in the land. Next: bar 17, marks, play, page, build.mjs.
- Dec 14: bar 17 = 235 XP (two thirds of the 355-XP pool), arrive.mjs rerun OK. Written (not yet built): mesas_look.js (look helpers from mere_marks), mesas_marks.js (slot, falls, altar, singing stones, solid dwellings), mesas_finds.json, mesas_growth.js, mesas_spells.js, mesas_trip.js, mesas_cast.js (Stonesong + Brass Flare), mesas_rite.js (Rite of Echoes: sing Middle, Low, High; the echo comes back last note first), mesas_lessons.json (26 lessons) + mesas_lessons.js (subclass of MereLessons). Next: mesas_play.js, page.html, tools/mesas/build.mjs.
- Dec 14: mesas_play.js, page.html, tools/mesas/build.mjs (+ slim_items_mesas.py -> /home/claude/work/mesas/gen/items_mesas.js) written; build/mesas.html builds: 18.5 MB (land's own ~3.7 MB). Tests in node: tests/mesas/lessons_test.mjs 8/8, rules_test.mjs 30/30, marks_test.mjs 18/18 (places built in node with EA's real models; node_land.mjs takes {extra, keepBaked}).
- Dec 14 (later): play_test.mjs (the whole visit in node on a stand-in page, tests/mesas/fake_dom.mjs) 37/37;
  journey_test.mjs 8/8; marks_test.mjs 20/20 (+ the canyon walls: 1750 rock faces). Fixed on the way: the wall's
  updateWall gets camera.position (EA's own call); the baked arrival's lands list names every land before; the stones'
  lesson no longer waits in the lessons' line once the rite is done (mesas_lessons.js update). Mirrormere's lesson runner
  and spell looks are now COPIED into mesas_lessons.js / mesas_spells.js (another session is editing Mirrormere now).
  The build still reads Mirrormere's tables and bars (rules_plugin.mjs); if its bars change, rerun tools/mesas/arrive.mjs
  (rules_test.mjs says so: "the arrival loads at level 16 with the bar at its start"). tests/mesas/drive.py and
  page_check.py are written for a machine with a 3D browser, NOT RUN. Next: docs/mesas/REPORT.md and the hand-back.

- Dec 14 (end): all node tests pass (rules 30/30, marks 20/20, play 37/37, lessons 8/8, journey 8/8); build/mesas.html 18.5 MB. REPORT.md could not be written from this session (the tool refused a report file); the full report went to the coordinator in the hand-back. Work for steps 1 to 3 is finished.

## Wave 2 (Dec 14, later): browser check of steps 1 to 3, then step 4 (Mirrormere's step 4 copied)
- tests/mesas/drive.py: pictures as jpg 85 with a 180 s timeout (SwiftShader is slow); page_check.py writes
  tests/mesas/results-page.json after each preset. Run under the shared lock (flock /home/claude/work/browser/chrome.lock);
  first run queued behind other builders.
- Fight rules: game/mesas/fight_core.js (Mirrormere's, one change: the table's 'around' spells, Brass Flare, hit every foe
  standing); game/mesas/mesas_fights.json (snarlMesa, mirrorHusk (threads 3, Flash), thirdSun (parts: threads/blade,
  wrap/spell, disc/great; Gnaw the light every 5th turn); gate = the Third Sun alone; encounters; stage); foes in
  mesas_tables.json, overlaid by tools/mesas/rules_plugin.mjs ('foes').
- Testers: tests/mesas/testers.js (Mirrormere's + Blade on a husk's frayed leg), playtest.mjs (kits A16, L17, L17best),
  playtest_report.mjs; docs/balance/mesas-targets.json; `node tests/mesas/playtest.mjs --check`: 148 of 148 met
  (200 fights a cell). Tuned: snarl blow 19; husk curse 480, blow 24, Flash 14, bar 4 s; Third Sun Hard 64/52/3.2 s,
  Crazy 96/80/2.6 s (careful wins 2 in 100, bosses.json crazyGrowth land 9). Report: docs/balance/mesas.md + .json.
  Known: on Crazy, once Kore falls, the careful tester's Io heals for ever (a stall, counted as not won).
- Page side (done): game/mesas/mesas_kinds.js (the seven animals' kinds; Old Shellback great, calmed not fought),
  mesas_layout.js beastSites (34 animals by ground kind: plain, mesa top, ledge, canyon; Shellback on the plain),
  mesas_beasts.json/.js (Mirrormere's MereBeasts as MesasBeasts; Brass Flare calms animals within 8 m), mesas_stage.js
  (gateStage: 16 m from the Third Sun's spot toward the great altar), mesas_fight.js (MesasFight: snarls, mirror husks near
  cliffs (40 in 100 there, alone 7 in 10 or with a snarl), the Third Sun coming down within 46 m at level 17, "How hard?",
  Gnaw the light, falls on the mesa when won), wired in mesas_play.js as Mirrormere's (&creatures, &fights, &encounters in
  tests). mesas_levels.json asks.thirdSun true. Lessons: Home Isle's beast/thanks/blade/hurt/fight/bossPick, new
  mesas:gate and mesas:sunParts. tools/mesas/slim_creatures.py (small animals' normals halved too); page 25.5 MB.
- Node checks: rules 30/30, marks 20/20, play 38/38 (the altar refuses until the Third Sun is cut), lessons 8/8 (34
  lessons), journey 8/8, fight_page_test 41/41, playtest --check 148/148.
- Browser (under the lock): page_check.py ran (Laptop 17.5 s load, 2.84 M triangles at the start; Phone 25.8 s, 1.66 M;
  no errors, no requests out; pictures in docs/mesas/pictures/). fights_page.py laptop|phone (one setting per run): the
  first laptop run showed the husk fight never ending by taps: the page never said a leg was frayed, so a player could
  not know to Blade it. Fixed in mesas_fight.js with Home Isle's Blight Wraith words ('legs 3 · spells fray' /
  'frayed: Blade' on its bar, 'A leg frays: cut it with Blade!'), and the test's tapper Blades a frayed leg.
- fights_page.py after the fix: Laptop 13 of 13 (131 s), Phone 13 of 13 (89 s), no page errors: the animals (Old
  Shellback cursed on the plain), a mirror husk with a snarl won by taps (22 taps), "How hard?", Not yet, Medium won by
  taps (23 to 24 taps), the great altar then no longer asks for the Third Sun, Medium kept for the journey. Most
  triangles in a fight: Laptop 2.48 M, Phone 1.62 M. Pictures fight-<setting>-*.jpg in docs/mesas/pictures/ (3.1 MB).
- Seen in the pictures, not fixed: page_check's cliff-dwelling picture is badly framed (the camera, parked with the
  dwelling's cliff behind it, rises to the mesa top and looks down through the rim); on Laptop the Third Sun's disc sits
  under the foe bar at the top of the gate's wide shot; Laptop starts at 2.84 M triangles (Phone 1.66 M).
- Dec 14 (wave 2, second helper, carried on after the server restart): page_check.py's cliff-dwelling picture fixed: the
  dwelling's rot points INTO its wall (found in node: the ground rises about 30 m that way), so the witches now stand on
  the canyon floor 26 m out in front and a fixed camera looks at the dwelling (laptop-dwelling.jpg: the dwelling in the
  red wall, plain). page_check.py takes place names to retake only those pictures (`page_check.py dwelling`, Laptop).
  The fight camera's free box top is now 0.74 (was 0.8) in mesas_fights.json, so on Laptop the Third Sun sits lower,
  under the foes' bar and the gate line. Rebuilt: build/mesas.html 25.5 MB. Node: rules 30/30, marks 20/20, play 38/38,
  lessons 8/8, journey 8/8, fight_page_test 41/41, playtest --check 148/148. Browser (under the lock): page_check
  dwelling (no errors), fights_page laptop 13/13 (109 s, husk 22 taps, Third Sun Medium won in 23 taps, most triangles
  2.48 M), phone 13/13 (85 s, 19 and 25 taps, 1.62 M), no page errors. Work for (A) and (B) is finished.
- Still open (not fixed): Laptop starts at 2.84 M triangles (Phone 1.66 M); on Laptop the Third Sun's top spikes still
  touch the gate line under the foes' bar (the disc itself is clear).
