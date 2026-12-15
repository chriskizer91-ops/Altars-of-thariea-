# Frostcrown Peaks: builder's notes (newest last)

Builder (helper) notes for the next helper if this one is stopped. Brief: docs/plans/finish-the-game.md, steps 1 to 3.
Own folders only: game/frostcrown/, tools/frostcrown/, tests/frostcrown/, docs/frostcrown/, /home/claude/work/frostcrown/.

- Dec 14: read the brief, HANDOFF, decisions, how-it-is-built, Mirrormere's plan and code, the level plan, EA's lore
  (Frostcrown: 2-chapters VIII, 3-places 8, 4-things-to-find, 5-encounters, 6-grey-hat). No browser that draws 3D here
  (/opt/pw-browsers empty): node checks only, page tests written for later.
- Dec 14 19:30: step 1 land cut and built in node. tools/frostcrown/cut_frostcrown.py -> game/frostcrown/frost_data.js
  (EA's regions/frostcrown.js at one third, z south; its two ruins kept full size). frost_place.js = EA's
  places/frostcrown.js copied with its across-the-land numbers at a third (crevasse field, wall crevasses 13.3 m deep).
  frost_world.js = RegionWorld + far land (as glass/mere). tools/frostcrown/node_bundle.mjs + node_stubs.mjs build the land
  in node (2 s); tools/frostcrown/survey.mjs writes gen/survey.json (+ scratch pictures via scratch/survey_pic.py).
- Dec 14 19:45: step 2 spots in game/frostcrown/frost_layout.js (rules RULES, CAMP, FIRST; all calls): landing (-31, 433)
  south, 71 m in from the wall; ice town (-107,-203) and observatory (-300,-193) from EA's cut; well (-20,-228) 5 m above
  the town; Frostmere's frozen shore (-191, 385) with a 16 m frozen inlet; hermit's cave (-87,-319) at a rock face;
  summit cairn (433,-15); crevasse bridges = crevasse piece nearest the way up (-71, 416); Rime Orrery marked over the
  town 40 m up (P.orrery; step 4). 7 camp altars found. Way out bearing 153 (Red Mesas).
  NEXT: frost_edge.js (whiteout, wall pieces), frost_marks.js (places, great altar in observatory ring), frost_play.js,
  build.mjs, page.html; then growth (copy of mere_growth.js), rite, cast, lessons, levels/tables/arrive.
- Dec 14 20:20: step 2 places built: game/frostcrown/frost_marks.js (FrostMarks): the observatory = EA's Starfall
  Observatory code (landmarks.js observatory(), copied) in Frostcrown stone without telescope/charts/mushrooms, doorway to
  the town, LOD copies; the great altar (region frostcrown) in its middle facing the door, dais solid; OrreryRings 12.5 m
  out through the door (frozen); well = Pearl Spring model dry with an ice skin; cairn = Mirrormere cairn; cave = two ice
  walls (frost_layout.js caveWalls, added in the kit scatter); every crevasse bridge solid (282); camps (7) cleared, first
  levelled. tests/frostcrown/land_check.mjs builds world+marks+Solids in node (2.8 s): all checks pass.
  Observatory is ~228k tris near (LOD copies far). NEXT: frost_play.js, page.html, tools/frostcrown/build.mjs.
- Dec 14 20:50: step 3 data: frost_levels.json (bar stopped at 15, holders 15, asks rite frozenRings, rimeOrrery false,
  gives 16), frost_tables.json (iceCandles, ringOfIcicles, rimeCrystals->rimebite, oxSkull->emberWard,
  whiteHeather->echo, all with Eleven Altars' workshop stand-ins as the later lands do; frostScythe, hoarfrostBell->toll;
  emberInHand field taught by the rite; Hearth-Warmth and Envoi left out), frost_finds.json, frost_trip.js.
  tools/frostcrown/rules_plugin.mjs (Stormwall's copy + stormwall layer), tools/frostcrown/arrive.mjs ->
  game/frostcrown/frost_arrive.json (level 15, 1410 XP, 7 great altars lit, 10 rites, nothing left out).
  frost_edge.js: `open(x,z)` hook (the way on: no whiteout, no push). Templates snapshotted to
  /home/claude/work/frostcrown/storm_snapshot/. NEXT: frost_rite.js (+ node test), frost_spells/cast, frost_growth,
  lessons, play, page, build.
- Dec 14 21:20: frost_rite.js (Rite of the Frozen Rings: rules press/answered/says/shortest + panel + rings; node test
  tests/frostcrown/rite_test.mjs 9/9 pass: 1111 states, no dead end, shortest 10 presses), frost_spells.js,
  frost_cast.js (Stormwall copy + Ember-in-Hand 45 s/60 s, edge.hold, melts icewalls within 8 m except the cave's;
  Rimebite frost ring; Toll note), frost_growth.js (Stormwall copy, Frostcrown places/finds, GEAR_GLB, dome camera,
  edge.open way on, rimeOrrery switch, Noi's line), frost_lessons.js/json (25 lessons). NEXT: frost_play.js, page.html,
  build.mjs, rules test, page tests.
- Dec 14 21:45: game/frostcrown/frost_play.js (made from the Stormwall's page storm_play.js by
  /home/claude/work/frostcrown/scratch/make_play.py: Frost world/edge/marks/growth/cast/lessons; edge.step on foot,
  edge.update after the haze, edge.updateWall with the kinds; Thistledown/Skylark/Ivyhold carried; sheer rule reads her
  feet (bridges); HAZE 0.5; card 'frostcrown'), page.html, tools/frostcrown/build.mjs (own plugin, Stormwall's copy):
  build/frostcrown.html 22.0 MB, land's own 3.23 MB, no build warnings. NEXT: headless run in node
  (tests/frostcrown/headless.mjs + dom_env.mjs, as the Stormwall's), rules test, page tests, REPORT.
- Dec 14 22:30: tools/frostcrown/plugin.mjs (bundling plugin, shared by build.mjs and the node run). The whole page runs in
  node: tests/frostcrown/headless_boot.mjs + dom_env.mjs (Stormwall's stand-in browser + every element from innerHTML,
  Image onload, MutationObserver) + headless.mjs (play-through: 35 of 35 pass, 26 s): arrival, Noi's line, walking,
  whiteout at the wall (stormT .5, pushed in), 7 places, ice wall line, 7 finds, 7 camps, great altar dark (rite line,
  15 candles stood), the rite through its own panel buttons in 10 presses, Ember-in-Hand (hold 1, an ice wall melted,
  no whiteout at the wall, comes back when it fades), great altar lit -> 16, Done, way on (no whiteout), end card, Sail on
  -> mesas, saved. Fixed in frost_growth.js: on arriving, the pieces already learned are marked told (the first XP here
  had told 17 old pieces again). NEXT: tests/frostcrown/rules_test.mjs, Python page tests, REPORT.md, handback.
- Dec 14 23:00: tests/frostcrown/rules_test.mjs 37/37; headless.mjs now 37/37 (adds the way up on foot: landing to town
  in 113.5 s game time, 22.5 s of it climbing with Ivyhold; and the lessons reached). Python page tests written, not run:
  tests/frostcrown/drive.py, smoke.py, play.py (whiteout pictures with brightness/contrast on phone and laptop).
  NEXT: docs/frostcrown/REPORT.md, then the handback.
- Dec 14 23:20: build.mjs now lists the land's own pieces honestly (gen/bundle-own.txt): 3.10 MB of 22.0 MB. Steps 1 to 3
  done. REPORT.md could not be written from this helper (the file tool refuses report files for helpers): its text went
  to the coordinator in the handback instead. Step 4 (creatures, the Rime Orrery, fights) not started.

## Wave 2 (step 4 and the browser check)
- Dec 14 (wave 2 start): browser check of steps 1-3 queued under the lock (smoke.py; log in
  /home/claude/work/frostcrown/logs/). Step 4 begun: game/frostcrown/fight_core.js = Mirrormere's fight_core.js UNCHANGED
  (one header line). Plan (calls): Gate 3 = two rime wraiths (lore: they guard the crevasse bridges) then the Rime Orrery
  (rings by spells, threads by blade, heart by a great ritual; its Freeze empties both bars); Hoarmantle calmed in the
  world, never fought; snarls of frost (icicle/frozen bell knots) as random fights; a rime wraith near the bridges;
  Wickstoats steal small lights; Orrery drops the Hoarfrost Bell. NEXT: frost_fights.json, foes rows, testers.
- Dec 14 (wave 2): fight rules side done. game/frostcrown/frost_fights.json (foes snarlFrost, rimeWraithBridge,
  rimeWraith, rimeWraithCrown, rimeOrrery in 3 parts rings/threads/heart; gate settings; encounter with bridges share;
  gateStage needs Ember-in-Hand; whiteout held at 15% in a fight), frost_tables.json foes rows (+ animals),
  frost_fight_core.js (FrostCore extends FightCore: Ember-in-Hand in a fight, Rimebite frost lock, Echo, Toll not in
  fights). Testers: tests/frostcrown/testers.js, playtest.mjs (kits A15, R15, F15), playtest_report.mjs; targets
  docs/balance/frostcrown-targets.json: 137 of 137 met at n=200; report docs/balance/frostcrown.md/.json.
  NEXT: page side (frost_kinds.js, frost_beasts.js, frost_stage.js, frost_fight.js, wiring, slim creatures, lessons).
- Dec 14 (wave 2): page side written. frost_kinds.js (5 kinds), frost_beasts.js (+ .json: where they live, Toll, Rimebite
  frost lock, Wickstoat sparks, the Hoarmantle in the road, Ember halves its blows, keepOut over crevasses),
  frost_stage.js (no water; sizes measured in node: snarl knot 0.7 m, rime wraith 8.8 m, Orrery 12.7 m / 21 m across),
  frost_fight.js (the Orrery over the town; comes down at level 15 + both know Ember-in-Hand within 60 m; How hard? card;
  3 staged fights; Freeze; whiteout held thin via frost_edge.js capT). frost_play.js wired (beasts with &creatures,
  fights with &fights). frost_levels.json asks.rimeOrrery TRUE; frost_growth.js: the Hoarfrost Bell locked until
  rimeOrreryBeaten; quickLevel sets it at Medium (tests). Plugin + node_bundle: slim creatures (gen/creatures), trees
  JSON stubbed, m7data stubbed; ptarmigan left out. Page 25.8 MB. headless 38/38, rules 37/37, rite 9/9, land_check ok.
  NEXT: tests/frostcrown/fight_page_test.mjs (node), lessons, fights_page.py (browser), part A browser checks.
- Dec 14 (wave 2): tests/frostcrown/fight_page_test.mjs 37/37 (node, stand-ins); lessons added to frost_lessons.json
  (beast, thanks, blade, hurt, fight, bossPick from Home Isle; frost:hoarmantle, frost:wickstoat, frost:wraith (Home
  Isle's thread sentences), frost:gate, frost:orrery (Mirrormere's words); frost:oneLevel names the Orrery). The fallen
  Orrery lies in the street 38 m from the middle past the last houses; the Hoarfrost Bell by it (frost_town.js fallSpot).
  Node run of the page with &creatures&fights: 30 animals (14 hares, 5 lynx, 7 goats, 5 stoats, the Hoarmantle), none
  off the ground, no errors. Browser runs queued under the lock (scratch/browser_runs.sh: fights phone, fights laptop,
  places, play laptop, play phone; logs in /home/claude/work/frostcrown/logs/). NEXT: read results, look at pictures.
- Dec 14 21:00: fights_page.py's steps run first in node on the real world (scratch/real_fights.mjs): all pass, and the
  tap player wins Gate 3 on Easy (stages rimeWraith, rimeWraithCrown, rimeOrrery; the Orrery 7 m over the snow 20 m ahead;
  it falls in the street, the bell unlocked). Fixed three faults in fights_page.py found that way (the forced "fled" was a
  string where the core wants {result, t}; "before" unset when a fight came at once; the gate's stages run in one fight,
  so play() now stops when the stage's foe changes). Browser runs still queued behind other lands.
- Dec 14 21:30: first browser run of fights_page.py (phone): animals counted and on the ground, a random snarl fight
  played by taps and won (pictures fine), a rime wraith at the bridges (picture fine), the great altar asks for the
  Orrery. Two faults were the test's own: it read the fight before its stage was ready, and moved on before the forced
  "fled" had finished, so the fight put her back at the bridges while the test waited by the town. Fixed (settle()), and
  the animal pictures now use a camera on the animal's downhill side (the first ones showed only slope). Reruns queued.
- Dec 14 22:20: fights_page.py laptop 15/15 in the browser (194 s): random snarl fight won by taps, bridge wraith,
  "How hard?", Not yet, Easy gate in order rimeWraith > rimeWraithCrown > rimeOrrery, won, Orrery fallen, bell unlocked,
  no page errors. From the pictures: the gate's first line now says "A rime wraith comes first!" (it said "The Rime
  Orrery!" over a rime wraith); the fallen-Orrery picture is now taken from above the street (a snow hill hid it).
  Reruns queued: fights phone, fights laptop, places, play laptop, play phone.
- Dec 14 22:40 (wave 2, second helper): picked up. Build 22:37 current (25.8 MB). Running in the foreground under the lock: places.py, play.py laptop, play.py phone, then fights laptop/phone again.
- Dec 14 22:55: places.py laptop passed in the browser (all 9 places stood on the ground, Orrery up over the town, no errors). play.py laptop stopped at the rite: Eleven Altars' 'At the altar' gear panel (opens at a camp altar once gear is learned) stayed open; play.py now closes it with its own Done. Rerunning.
- Dec 14 23:20: play.py split in two parts (argv 2: '1' to Ember-in-Hand at the whiteout; '2' rite done by the page's quickRites, great altar lit, way on, end card), the lighting waited on the clock, numbers saved at each picture: a whole run was ~7.5 min, too long for the shared lock. Laptop run at 23:07 reached Ember melting an ice wall before its time ran out (pictures kept).
- Dec 14 23:38: play.py laptop part 2 passed in the browser (great altar lit -> 16, way on with no whiteout, end card, no errors). Its way-on picture showed an ice block filling the way: frost_edge.js updateWall now leaves out wall pieces inside the open way on. Rebuilt 25.8 MB.
- Dec 15 00:16: play.py phone part 2 passed (lit 16, way on with no wall pieces drawn, end card). Part 1 split again (1a camp/whiteout/rite, 1b Ember). Phone 1a in the browser: camp raised, gear panel closed, whiteout stormT .33 (pictures bright 127/149, contrast 55/27), great altar line asks the rite and the Orrery, rite solved in 10 presses, both learned Ember, no errors. Its pass asked the altar set at the first camp, which the game rightly doesn't do at 15 (bar stopped): test fixed to ask the camp raised.
- Dec 15 00:30: phone part 1b passed (Ember held the whiteout off: stormT 0, hold 1; an ice wall melted; picture bright 122, contrast 54). All browser checks of steps 1-3 now run: smoke (both), places (laptop), play laptop (parts 2 pass; part 1 reached the Ember melt, pictures kept, its numbers lost to the time limit), play phone (1a, 1b, 2 all pass). fights_page.py 15/15 at both settings (22:17/22:20 runs, before the gate-line text and the fallen-Orrery camera change; node fight_page_test 37/37 after). Not re-run in the browser after the way-on wall change: fights. Known picture faults that are the test's own: whiteout-back (camera inside the wall's ice blocks at edgeD .95), places-cairn (shot from 16 m below on a steep slope). Wave 2 done; handback next.
