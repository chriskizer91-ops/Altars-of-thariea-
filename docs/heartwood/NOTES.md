# The Heartwood: builder's notes (newest at the bottom)

- Dec 14: started (steps 1 to 3 of docs/plans/finish-the-game.md). No 3D browser here (/opt/pw-browsers holds only an
  empty .links; playwright python is present). So: node checks only, page tests written to run later. Plan: copy
  Mirrormere's files into game/heartwood, tools/heartwood, tests/heartwood and change what is Mirrormere's own.
  Bogmire Fen's builder started at the same time (game/bogmire empty): Bogmire's gear and spells that a level 8 arrival
  carries are stand-ins in my own tables until theirs exist.
- Dec 14: land cut. tools/heartwood/cut_heartwood.py (from cut_mirrormere.py) ran: game/heartwood/hw_data.js 48 KB,
  76x76 cells of 13.33 m, frame 933 m, heights -23..118 m, four lakes (levels -2.7, -0.7, 3.0, 7.0), the four ruin
  sites at full size (town r58, chapel r30, fallen belfry r32, lakeside houses r34). Picture: work/heartwood/scratch/hw_cut.png.
- Dec 14: hw_place.js (EA's Heartwood place + Coven trees + Home Isle ground look, ruins kit), hw_layout.js (EA's
  findSites with "where on the land" distances at a third, every change marked; S.knellSpot marks the Knell for step 4),
  hw_world.js (HeartWorld: RegionWorld + EA RegionEdge wall + scaled far land). Not yet checked in node.
- Dec 14: tools/heartwood/plugin.mjs (the build's resolving and patches, shared by the build and the node checks),
  slim_items_hw.py (items_hw.js 2.04 MB: four Home Isle pieces, Acorn Knife, Oakleaf Ring), tests/heartwood/land_check.mjs
  (builds the land in node, drawing left out; checks every place). Found and fixed: the Heartwood's ground is steep (EA's
  map, same slopes at a third: about a quarter of the land over 42 degrees); EA's landing search put the start in a
  small pocket ringed by slopes over 50 degrees -> hw_layout.js GENTLE (the biggest stretch of ground under 50 degrees)
  now holds the landing, the camp altars and the lakeside Rootway tree; camp altars take ground up to 0.3 steep and get a
  level pad (hw_world.js levelPads, Mirrormere's first-camp pad); 7 camp altars. LAND OK: every place dry, inside the
  wall, reachable on foot; 98% of the walkable land reached from the start without a 50-degree scramble.
- Dec 14: step 3 rules. Bogmire's own data is real now (game/bogmire/bog_tables.json, bog_levels.json, bog_finds.json,
  bog_arrive.json), so the stand-in file for Bogmire was dropped: the Heartwood layers shared -> Mirrormere's -> Bogmire's ->
  its own (tools/heartwood/rules_plugin.mjs, rules_node.mjs, as Bogmire's). game/heartwood/hw_tables.json (Acorns and oak
  leaves, Beeswax taper; Acorn Knife, Oakleaf Ring, Root Bangle, Bell Bangle, Chiming Bracers, Sapwood Staff; Bramblewhip,
  Shepherd, Bellringer, Oakheart, Rootbound Return, Rootway; recipes chime, sapwood), hw_levels.json (bars 8:0 9:220,
  barStop 9, great asks level 9 + rite 'rings' + knell false, holders 9, gives 10, candleAuto 9 and 10 with the Beeswax
  taper). xpFor: 8 = 820, 9 = 1040. tools/heartwood/arrive.mjs -> hw_arrive.json (Bogmire's arrival played through Bogmire:
  level 8, 820 XP, 6 rites, Bogmire's great altar lit; Vinecall NOT known: Home Isle's Rite of the Grafts is not on the
  shortest way, so the ring of roots is entered by the Rootway, as Eleven Altars allows). Re-run arrive.mjs whenever
  Bogmire's data changes.
- Dec 14: (correction to the step 3 rules note) the Root Bangle was taken out again: the catalog sets it aside. Nothing
  teaches Bramblewhip now (a question for Christopher).
- Dec 14: the page. hw_marks.js (HeartMarks: Eleven Altars' Landmarks, RootRing and RiteOfRings, the Heartwood's great
  altar, lights dropped, Coven's grade), hw_spells.js, hw_rite.js (the Rite of the Rings), hw_cast.js (Rootway, Vinecall
  at the arch, Rootbound Return), hw_under.js (the view under the green lakes, from Bogmire's), hw_growth.js, hw_trip.js,
  hw_lessons.js + hw_lessons.json, hw_play.js (from Bogmire's page: ring.hold, the wall and ring culled by view, haze 0.6),
  page.html, tools/heartwood/build.mjs. Kore's cloth floor under the water added to plugin.mjs (Reedbreath).
  `node tools/heartwood/build.mjs` builds clean: build/heartwood.html 21.9 MB; the Heartwood's own pieces 4.78 MB (the
  ruins kit and ruin wall, 3 MB, are shared with Bogmire, Glass and Northwood). Not yet run in node.
- Dec 14: the checks in node, all passing:
  - tests/heartwood/lessons_test.mjs (from Bogmire's): 8 of 8; 34 lessons (19 from Home Isle, 4 from Mirrormere, 11 the
    Heartwood's own), 67 steps; writes docs/heartwood/lessons.md.
  - tests/heartwood/page_check.mjs (new; the page's own modules run in node with a stand-in browser, drawing left out):
    101 of 101. It walks the whole land: arrival (level 8, 820 XP), 7 camp altars, every find (the knife high in the
    hollow giant), every place outside the ring, the ring holding her out (also at the closed arch), the Rite of the Rings
    turned from the heart out, Rootway in to the belfry and out again, Vinecall opening the arch (given to Kore for the
    check), level 9 and the bar stopping, the great altar lit without the Knell (level 10), the edge easing, walking out
    (the end card), the save and its reload, and the lessons (a player who came through the three earlier lands: the
    Heartwood's own 9 of 11 lessons shown and answered on the way). Fixes it needed in the test only: the stand-in
    browser's getElementById made the end card always "there" (hid the lessons); the level card's Done had to be pressed.
  - tests/heartwood/rules_test.mjs: 36 of 36 (tables, the arrival replayed, the bar 220 stopping at 9, the altar at 8/9/10
    with the Beeswax taper, the great altar, Rootway, the weavings chime and sapwood, the spell lists).
  - tests/heartwood/journey_test.mjs: 14 of 14 (Bogmire -> Heartwood by storage and by the address, Heartwood -> Northwood,
    the chapter table, the cap travelling on).
  - tests/heartwood/land_check.mjs re-run: LAND OK. Build re-run: 21.9 MB, own pieces 4.78 MB.
- Dec 14: page tests for a machine with Chrome (written, NOT run): tests/heartwood/drive.py, smoke.py, switches.py,
  places.py, growth.py (laptop and phone), as Bogmire's.
- Dec 14: (wording) the rite that teaches Vinecall on Home Isle is the Alderroot shrine (rules id 'graft'); hw_finds.json's
  archNoVine line says "the Alderroot Rite, on Home Isle". The step 3 rules note above called it "the Rite of the Grafts".
