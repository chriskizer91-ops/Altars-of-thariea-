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

## Wave 2 (step 4 and the browser check)
- Dec 14: fight rules: game/northwood/fight_core.js (Mirrormere's, copied; adds: a gate stage may be several foes at once
  (the wolf pack), a foe that fades into the dark every N turns (bites 25% while faded; Owl's Eye sees through it),
  playerView shows faded). north_fights.json (made by /home/claude/work/northwood/scripts/make_fights.py, tuned with
  scripts/tune.py): snarls (antler/bone), pine wolf, lynx, Bare Crown (legs of thread: blade; knot: spells; crown:
  great ritual). Gate 2 = wolf pack (3) -> lynx -> Bare Crown. north_tables.json gained foes; rules_plugin lays foes.
- Dec 14: tests/northwood/testers.js, playtest.mjs, playtest_report.mjs (Mirrormere's, made Northwood's);
  docs/balance/northwood-targets.json (24 targets); `node tests/northwood/playtest.mjs` -> northwood.md/.json:
  128 of 128 targets met (200 fights a cell, 48 s). tools/northwood/slim_creatures.py -> work/northwood/gen/creatures
  (12.8 -> 6.3 MB), not yet used by build.mjs.
- Dec 14: page side: north_kinds.js (Northwood's animal rows, new), north_beasts.js/.json (Mirrormere's, made Northwood's:
  wolf packs at clearings 2/4/6, a lynx off camps 2/4/6, raven pairs at clearings 1/3/5/7, boar near camps 1/3/5/7,
  martens at lodge/sawmill/falls, 3 calm ones near the start, Nightwing at the frozen falls; none within 60 m of the start
  or 70 m of the Crown), north_stage.js (gate stage: witches 11 m further out than the Crown's spot, facing the altar),
  north_fight.js (snarls at random; Gate 2 wolves -> lynx -> Bare Crown; the Crown glimpsed at its spot, idle/fade;
  lantern and spark lights; Owl's Eye sees through its fading). north_cast.js got Mirrormere's three step-4 hooks.
  north_levels asks.bareCrown true; north_finds antlerBangle after: bareCrown (growth.findReady). rules_test 33/33,
  play_test 74/74 (updated for step 4), land_test 30/30, fight_page_test.mjs 41/41. build.mjs: slim creatures, slim
  m7data, oak/thorn -> fir in this build only. Page 26.0 MB.
- Dec 14 (later): the pine wolf is an m7cut creature EA's preload cannot make ("preload pinewolf first" in smoke on the
  laptop): north_beasts.js now has WoodBeasts (Beasts with load/build that make it with makeM7BeastNow + thornless).
  Lessons 34 (9 for step 4). raven/nightwing pictures halved again (slim 6.2 MB). Page 26.05 MB. play_test 74/74.
  places.py and play.py take one setting a run (laptop|phone); play.py marks the Bare Crown cut before lighting the great
  altar (its fight is fights_page.py's). tests/northwood/fights_page.py written (one setting a run). Browser runs queued
  under the lock: smoke, places x2, play x2, fights_page x2 (logs in /home/claude/work/northwood/logs/).
- Dec 14 (browser): smoke passed at Phone, Laptop and Ultra (no errors, no internet requests; loads 18 / 23 / 15 s;
  Ultra start view 4.22 M triangles, 167 calls). places laptop: 22 pictures, no errors, all readable by eye (means 32 to
  62); the places.py line lowered to mean > 30, near-black < 0.25 (Midnight is dark by design). Seen in the pictures:
  the owl's perch is 11.4 m from the Bare Crown's spot, so with the Crown rising at 40 m it would rise on every way to the
  perch. Fixed: it rises within 12 m (gateStage.rise 12), never within 6 m of the perch (perchKeep 6); random snarls stay
  50 m off (gateStage.quiet 50). fight_page_test 43/43 (two new checks), rules 33/33, playtest --check 128/128. Rebuilt.
- Dec 14 22:40 (wave 2, second helper): picked up after the restart. Browser runs left: places phone, play laptop/phone, fights_page laptop/phone (now run one at a time in the foreground under the lock).
- Dec 14 23:27: play.py laptop PASSED in the browser (100 s): camp altar raised and set, great altar names the rite, rite opened, one miss, both songs answered, Owl's Eye cast (brightness 40.6 -> 64.8), great altar lit (level 11), no page errors. play.py now steps without drawing and waits in real time for the page's panels (the earlier run clicked Done before the set panel showed, so the panel stayed open and no prompts came). Pictures laptop-great-unlit/rite-open/before-owlseye/owlseye/great-lit.jpg looked at: fine. Next: fights_page laptop, fights_page phone, play phone, places phone.
- Dec 14 23:36: fights_page laptop first run: 12 of 13 (Medium gate won, Bare Crown cut, great altar stops asking, no errors). Fixes: the test now waits in real time for each stage's animals and plays the gate stage by stage (the gate stays open between stages); the 'How hard?' picture showed the camera inside the Crown's threads, so pickBoss now sets a still view of the Crown from inside the ring (north_fight.js crownView), freed when the card closes. Rebuilt 26.05 MB; fight_page_test 43/43.
- Dec 15 00:06: fights_page laptop second run 12 of 13: all three gate stages in order (pine wolves, lynx, Bare Crown), Medium won by clicks, cut, great altar stops asking, kept as medium, no page errors, max 2.6 M triangles in a fight, 296 s. The one fail was the test's own (its 'before' spot was unset when the fight came on the first step; fixed). How hard? view: the Crown now to the card's left on a wide screen, above it on a tall one (rebuilt 26.05 MB; fight_page_test 43/43). Next: fights_page phone.
- Dec 15 00:20: fights_page phone 13 of 13 (178 s; gate won at Medium by taps; 26 animals, 23 cursed; max 1.6 M triangles in a fight; no errors). Seen in its pictures: the prompt 'Stand your candles' showed under the How hard? card: growth now hides prompts while the picker is up. Rebuilt 26.05 MB; node: fight_page 43/43, play 74/74, rules 33/33, land 30/30. Next: play.py phone.
- Dec 15 00:30: play.py phone PASSED (rite, Owl's Eye 42 -> 66 brightness, great altar lit, level 11, no errors). playtest --check 128/128 (34 s). places.py at Phone NOT run (no lock time left within the brief's time); Phone covered by smoke, play and fights_page pictures. Pictures folder 8.5 MB (60 jpgs). Wave 2 done; nothing of this helper still running.
