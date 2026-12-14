# Bogmire Fen: builder's notes (newest at the bottom)

- Dec 14: started. No 3D browser here (/opt/pw-browsers empty; playwright python is present). Plan: copy Mirrormere's
  files into game/bogmire, tools/bogmire, tests/bogmire and change what is Mirrormere's own. Steps 1 to 3 only.
- Dec 14: step 1 land pieces written. tools/bogmire/cut_bogmire.py -> game/bogmire/bog_data.js (EA's regions/bogmire.js at
  a third, z south, its per-cell water levels w a third too; 102x102 cells of 13.33 m, frame 1280 m, heart site at -320, 110).
  bog_place.js (EA's own Bogmire place + Coven ground paint + Look A birches), bog_sites.js (EA's chapter sites.js at a
  third: land distances x1/3, places full size), bog_world.js (BogWorld: landSteps = sites, shapePlaces (island 36 m,
  mire, town pool), EA carveMoat, bare; then far land at a third (Mirrormere's), EA's wall kit pieces (copied from
  regions/edge.js), soft glint). bog_layout.js (placeSpots, clearings, CAMP at a third, FIRST from Mirrormere).
  tools/bogmire/node_land.mjs builds the land in node with no drawing: every site found; 7 camp spots, first 21 m from
  the landing. Other bog_* files are still Mirrormere's copies (renamed identifiers only): next marks, growth, play, build.
- Dec 14: step 2 marks (bog_marks.js: EA Landmarks with wallIn patch, Heart, RushLights, great altar, camps). Step 3 data:
  tools/bogmire/slim_items_bog.py -> /home/claude/work/bogmire/gen/items_bog.js (2.34 MB: Home Isle's 4 pieces, Reed
  Necklace, Bog Oak Knife, Eel-Skin Cord, Cast of Five Bellmaker's Sickle and Thornwood Staff with normals worked out);
  bog_tables.json, bog_levels.json (bars 6:0 7:200, barStop 7, great asks level 7 + rite 'rushlights', choir false,
  gives 8, holders 7, candleAuto 7 and 8), bog_finds.json; tools/bogmire/rules_plugin.mjs (shared + Mirrormere's + Bogmire's
  tables, layered), rules_node.mjs, arrive.mjs -> bog_arrive.json (Mirrormere's arrival played through Mirrormere with its
  own rules: level 6, 620 XP). Next: rewrite bog_growth.js, bog_rite.js, bog_cast.js, bog_under.js, bog_play.js, build.
- Dec 14: bog_growth.js, bog_rite.js (Rite of the Rush-Lights on EA's RushLights), bog_cast.js (featherfoot, EA mire
  rule, thickets diving events), bog_under.js (peat-brown water), bog_spells.js rewritten for the fen; all parse.
  Next: bog_lessons.json/.js, bog_play.js, tools/bogmire/build.mjs, tests.
- Dec 14: lessons done (bog_lessons.json: 36 lessons, 18 Home Isle's, 6 Mirrormere's, 12 the fen's own; bog_lessons.js; tests/bogmire/lessons_test.mjs 8 of 8; docs/bogmire/lessons.md). Next: bog_play.js, build.
- Dec 14: bog_play.js (current at the edge, the mire for both witches, marks.update with the witches for the thickets and web, updateWall, haze 0.75, the chapter card), page.html, tools/bogmire/build.mjs (BOG_PATCHES for landmarks.js wallIn). node tools/bogmire/build.mjs -> build/bogmire.html 22.0 MB, no warnings. Next: node tests (rules, land, journey), Playwright tests, REPORT.
- Dec 14: node tests written and passing: tests/bogmire/rules_test.mjs 26/26, land_test.mjs 22/22, journey_test.mjs 11/11, lessons_test.mjs 8/8 (results-*.json beside them). Next: a node check of the bundle's free names, Playwright tests, REPORT.
- Dec 14: tools/bogmire/bundle_plugin.mjs (the build's patches and paths, shared by build.mjs and the node walk), fake_dom.mjs
  and coven_stub.js (node only); tests/bogmire/headless_test.mjs: the fen played through in node with the real land, marks,
  growth, cast, rite and lessons (a plain walker, not the page's stepWitch): 29 of 29. bog:thickets now ends once she is in
  the dark heart (st:inHeart|ev:intoHeart). Page rebuilt 22.0 MB.
- Dec 14: Playwright page tests written, NOT RUN (no browser here): tests/bogmire/drive.py, smoke.py, switches.py,
  places.py, growth.py. Next: docs/bogmire/REPORT.md and the report to the coordinator.
- Dec 14: the write of docs/bogmire/REPORT.md was refused by the tool here (helpers may not write report files); the report
  went to the coordinator in the final message instead, for it to save. Work finished.
