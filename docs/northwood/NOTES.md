# Northwood builder notes (helper, Dec 14, 2026)

Read first if you are a new helper: docs/plans/finish-the-game.md. Each line below is a finished piece.

- Started: read the brief, HANDOFF, decisions, how-it-is-built, Mirrormere's plan and code, EA's Northwood files and lore.
- Dec 14: step 1 cut. tools/northwood/cut_northwood.py -> game/northwood/north_data.js (33 KB; Eleven Altars'
  regions/northwood.js at one third, z south; 82x82 cells of 13.3 m; heights -15.6..89 m; no lake). The NW hollow is a
  dry dell (EA's own floor rule). north_world.js: RegionWorld + far land (edges/farland_northwood.js), as Mirrormere's.
- Dec 14: north_place.js (Mirrormere's painted ground less the lake's damp line, the charcoal clearings painted black;
  EA's Northwood hooks: ridge ground at a third, treeK 1.3, 95% firs, no trees in clearings, pinewall with Look A firs,
  fallen pines, ferns; places cleared; ring of 15 oldest pines; sawmill logs; ruin walls solid via EA ruinCollide).
- Dec 14: north_layout.js (rules for start, lodge, town+sawmill, great altar, perch, Bare Crown spot, frozen falls,
  clearings, camps). tools/northwood/node_land.mjs builds the land in node (0.7 s). Found: start (-263,145) h 42.6 on
  the west ridge by the map's grass; lodge (-79,-75); town (-131,329) south edge; sawmill (-156,313); great altar
  (241,-203) NE, 612 m from the start; perch beside it; Bare Crown spot (231,-199); falls (-39,-14) at the central
  hill's north face (drop 5.7 m over 14 m: the steepest the wood has at a third); 7 camps.
- Dec 14: north_look.js (Mirrormere's look helpers, copied), north_marks.js (ruins as meshes with near/far, lodge = ruin
  house x1.2 with roof, sawmill = roofless house x1.35, ice wall as frozen falls, great altar 'northwood' asleep, owl
  perch, ground levelled under houses/dais/start/first camp). Not yet run in a page (no 3D browser).
- Dec 14: rules: north_levels.json (bars 4..10 with 6..9 stand-ins, barStop 10, great asks level 10 + rite 'owl',
  bareCrown false, holders 10, gives 11; candleAuto 10/11), north_tables.json (wolfToothScythe, antlerBangle,
  antlerScythe, recipe antler, owlsEye field rite), north_finds.json, tools/northwood/rules_plugin.mjs (shared +
  Mirrormere's tables + Northwood's), tools/northwood/arrive.mjs -> north_arrive.json (level 10, xp 1020, 12 pieces,
  10 candles).
- Dec 14: north_growth.js (Mirrormere's, made Northwood's: key altars-of-thariea.northwood.3; 10 holders 20 deg apart;
  the Bare Crown as the one step-4 condition; finds at the charcoal clearing nearest the start and at the Crown's spot;
  places incl. 7 numbered charcoal clearings; Noi's Vigil line near the ring; the dark line; first XP while stopped says
  so; needsSet(): the altar arriving set in an earlier land must be set again at a camp here; unknown altar pieces in a
  carried save are taken off; end card sails to Harvest Downs).
- Dec 14: north_rite.js (the Owl's Rite: Briar Bell's way, songs of 4 then 5 long/short calls, hoots by Web Audio, owl
  prop calls and its tines swing; marks shown while it calls), north_cast.js (lake parts out; Owl's Eye: 45 s, 60 s to
  gather, lifts the dark, silver threads over unfound places and untaken finds within 140 m), north_spells.js,
  north_lessons.js/.json (25 lessons; 10 new 'north:'), north_play.js (DARK: sky light x0.62, hemi x0.55, moon x0.45,
  exposure x0.85, haze colour x0.55, haze 0.8; witches' lights 7 / 11 m), page.html, build.mjs.
- Dec 14: build/northwood.html 21.1 MB (own pieces about 5 MB). Node tests: rules_test 33/33, land_test 30/30,
  play_test 73/73 (tools/northwood/node_play.mjs runs the page's growing/cast/rite/lessons on a stand-in page).
  Playwright tests written, not run (drive.py, smoke.py, places.py, play.py). Rebuilt and re-ran all three after: same results. Hand-off (REPORT.md text goes in the hand-off; the file write was refused here).
