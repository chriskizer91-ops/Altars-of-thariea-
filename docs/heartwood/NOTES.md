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
- Dec 14 (wave 2): a second helper started: (A) the browser check of steps 1 to 3 (a test browser is here now:
  /usr/bin/google-chrome, software WebGL2; every run under flock /home/claude/work/browser/chrome.lock), then (B) step 4.
- Dec 14 (wave 2, step 4, the rules side, DONE): game/heartwood/fight_core.js (Mirrormere's fight rules copied, with three
  marked Heartwood additions: Bellringer (a spell that hits a Gnaw lands 15% more as a blade's work), Rootbound Return (a
  fallen witch gets up at 30%), Oakheart (blows on a witch who is not acting are cut by 20%)); game/heartwood/hw_fights.json
  (foes snarlHeart 380/17, rotwarden 840/25 with blades 1 and spells 0.35, the Knell in three parts 1260/1140/960 from
  EA's 420:380:320; the gate is the Knell alone; Easy/Medium/Hard/Crazy numbers; encounters; stage; tolls); the foes'
  rules rows in hw_tables.json 'foes' (and the animals' rows, EA curse, guard 2, ward 3); testers (tests/heartwood/
  testers.js, playtest.mjs, playtest_report.mjs: Bogmire's copied; kits A8, L9, L9best); targets docs/balance/
  heartwood-targets.json (Bogmire's; crazy-best wants +5 in 100, not +10: the wood's finds add little in a fight).
  `node tests/heartwood/playtest.mjs --check`: 142 of 142 met; report docs/balance/heartwood.md and heartwood.json.
  NEXT: the page side (slim creatures in plugin.mjs, hw_beasts.js, hw_stage.js, hw_fight.js, lessons, knell switch).
- Dec 14 (wave 2, browser): first Laptop picture taken (tests/heartwood/look.py): loads in 30 s, no page errors, the
  witches stand on grass by grey cliffs; the start view looks at a cliff, not at a lake or the giant trees (to look at).
- Dec 14 (wave 2, step 4, the page side, DONE in code; browser pictures queued):
  - game/heartwood/hw_beasts.json + hw_beasts.js (Bogmire's bog_beasts.js copied as HeartBeasts): EA's creatures2/heartwood
    animals (deer herds, badgers, sapwights, the calm four) and the Elder Hart near the bell (curse 900, never fought,
    calmed: 3 deeds and EA's kneel line). Each toll of the Knell re-curses animals within 80 m by 35% and the Hart winds
    up at the nearest witch within 90 m. Kept on their side of the ring of the oldest trees (ring.fence). Freed when the
    great altar is lit (hw_growth.js lightGreat: beasts.freeAll).
  - LEFT OUT for the page size (a call he can overrule): owls, boars, the old grey badger, martens; and in my build only,
    game/shared/trees.js's THORN tree (the Heartwood plants none; a stub in tools/heartwood/plugin.mjs; 0.63 MB).
    tools/heartwood/slim_creatures.py halves small animals' colour textures too. Page 26.1 MB (own pieces 4.87 MB).
  - game/heartwood/hw_stage.js (bog_stage.js copied): the gate stage stands the witches 15 m from the bell on the side
    they came from, facing it, turned in 15-degree steps until both stand on dry ground clear of the trunks.
  - game/heartwood/hw_fight.js (bog_fight.js copied as HeartFight): random snarls in the wood (models snarls_heart, one
    knot: handbell or candlestick), Rotwardens in and near the walled town (45%; spells only scratch it: Blade), none in
    the ring, at the landing, or after the great altar. The Knell (EA knell.js) stands in its timbers and tolls by itself
    (its own real-time fight never runs: wakeOk false); near the bell it asks the Hart be calmed first, then level 9,
    then the "How hard?" card (capped by Journey.ceiling); staged fight in three parts (roots: Blade; wrap: spells;
    heart: a great ritual); a win records bosses.knell and growth.knellCut, the bell is cut loose and never tolls again.
  - hw_levels.json asks.knell: true (the great altar asks for the Knell first). hw_lessons.json: toll, hart, warden, gate,
    knellParts, knellLost, and Home Isle's beast/thanks/blade/hurt/fight/bossPick.
  - Checks: tests/heartwood/fight_page_test.mjs 52 of 52 (new); page_check.mjs 102 of 102 (now cuts the Knell before
    lighting); lessons_test 8 of 8; rules_test 36 of 36; journey_test 14 of 14; land_check LAND OK; playtest --check
    142 of 142. Browser: tests/heartwood/fights_page.py (new; laptop and phone), growth.py (now cuts the Knell first).
  - NOT done: the Belfry Clapper and the bell's memory crystal as finds after the Knell; heals and Bramble Cradle do not
    reach animals (as in Bogmire); EA's curse glow on the ground (uSpire) not wired.
- Dec 14 (wave 2, second helper): took over after the server restart. Done before the stop: smoke.py 13 of 13 (laptop and
  phone); fights_page.py 16 of 16 laptop and phone (run 1); the wind's streaks stopped while a fight holds the world
  (hw_play.js windFx: they stood as a white bead column over Io in the Knell's fight). Left: fights_page.py laptop again
  (after that fix), places.py, growth.py laptop and phone (both were cut off by the restart), the pictures, the build.
- Dec 14 (wave 2, second helper): places.py 6 of 6 at Laptop (every place built, none floating, all on dry ground in the
  wall, every camp altar and place walked to, the ring holds her out, no errors). Fixed in the test only: the oldest oak
  stood straight in the way to the chapel (she steps 15 m aside and walks on), and the hollow giant is walked into by its
  doorway (it faces the land's middle, as Eleven Altars builds it). Browser runs go through work/heartwood/scripts/locked.sh.
- Dec 15 (wave 2, second helper): growth.py laptop 20 of 20 (camps, places, arch, the rite by its buttons, Rootway in and
  out, finds, the great altar asking for the Knell, level 10, walking out, the save, the lessons, no errors). Fixed in the
  test only: walks go as a player goes (drive.py go(): the town by its gate, the hollow giant by its doorway, a step
  aside at a trunk); the laptop's Begin-the-rite button ends with its key (E); Cast answers a press, not a click (as
  Bogmire's). Next: fights_page.py laptop again (the wind fix), growth.py phone, the pictures, the build.
- Dec 15: growth.py phone 20 of 20 (412 x 915, touch). Next: fights_page.py laptop again (after the wind fix), pictures.
- Dec 15: fights_page.py 17 of 17 at Laptop and at Phone (a new check: no wind streaks over the witches in a fight; the
  pictures now show none). FIXED a real bug the end-card picture showed: its button said "Sail on to the Heartwood"
  (Bogmire's words); now "Sail on to Northwood" (hw_growth.js endCard), with a check in page_check.mjs (103 of 103).
  The testers' words in the report no longer say "the False Moon" (Mirrormere's). Rebuilt: build/heartwood.html 26.1 MB.
  Node checks re-run: fight_page_test 52/52, page_check 103/103, rules 36/36, lessons 8/8, journey 14/14, land OK,
  playtest --check 142/142. Pictures kept: docs/heartwood/pictures/ (17 jpg, 3.8 MB). WAVE 2 DONE for this land.
  Odd, not looked into: on Hard the careful tester wins 200 of 200 with the typical kit but 171 of 200 with the best kit.
