# Glass Desert helper notes (finish-the-game, Dec 14, 2026)

Brief: steps 1 to 3 for the Glass Desert (Chapter X "The Hourglass", levels 18 and 19, the Rite of the Glass), arriving
and leaving through game/shared/journey.js. Not step 4 (creatures and fights): slots kept empty; the great beastie's
spot chosen and marked. No 3D browser here (/opt/pw-browsers missing): node checks only; page tests written for later.

- [start] read finish-the-game.md, HANDOFF, decisions, how-it-is-built, plans/mirrormere.md, journey.js, EA's glass
  region, place, kits, props (hourglasses), lore. Snapshot of Mirrormere's files at /home/claude/work/glass/snap/ (the
  Mirrormere helper is changing them at the same time).
- [step 1, land] tools/glass/cut_glass.py -> game/glass/glass_data.js (EA regions/glass.js at a third, z south; eaSites and
  burn kept). game/glass/glass_place.js (EA places/glass.js wrapped: dunes/ripples a third, Old Burn half size, own
  where()), glass_world.js (GlassWorld: far land from EA edges/farland_glass.js at a third, adaptRegion, storm haze).
  tools/glass/node_land.mjs builds the land in node (no drawing). Probe: land 7..102 m, built in 1.8 s.
- [step 2, layout] game/glass/glass_layout.js: town and oasis = EA sites at a third; Old Burn = EA BURN; glass fields =
  most glass within 40 m (found 46.7, 506.7); buried caravan = farthest open sand (226.7, -403.3); landing 42 m out from
  the town away from the oasis; Hourglass (step 4) marked on the Old Burn's floor; camps: Mirrormere's rule on dry clear
  ground, 7 found.
- [step 2, places] game/glass/glass_marks.js (GlassMarks): caravan town = 6 EA ruin houses (3 roofed) round a square on ground levelled 30 m (eased 22), doors to the square, street toward the oasis, window light, walls solid (ruinCollide copied; W.place.collide); great altar 'glassdesert' at the oasis on levelled ground (13 m, eased 18) facing the town, daisSolids, dark fused-glass disc r 7.5, LOD copies; hourglasses table 9.5 m in front (solid post); buried caravan = stand-in ruin roof sunk 4.6 m; start at landing levelled 3.5/7; 7 camps levelled 3.5/7 and cleared 8 m. Node check (tools/glass/node_land.mjs marksInNode): town 51x47 m, 30.7k tris; altar 73.8k tris top 31.1; table 9.4k tris; oasis y 23.52 = table y; no grade warnings.
- [step 3, tables] game/glass/glass_levels.json (bars 4..19 with placeholders 200/0 for lands not built; 19: 160; barStop 19; greatAltars.glass asks level 19 + rite 'glass' + hourglass false, 19 holders, gives 20; candleAuto 18/19/20), glass_tables.json (5 items with EA workshop stand-ins, 4 gear, 5 abilities incl. sandglass field, recipe noon), glass_finds.json (2 gear, 5 pieces, 5 places, wayOut bearing 305 toward the Heartisle, testPlan 19), tools/glass/rules_plugin.mjs (copy of Mirrormere's), tools/glass/arrive.mjs -> glass_arrive.json (level 18, 1620 XP, bar to 1780, plan ok, Sun-Bronze Knife carried).
- [step 3, spells] game/glass/glass_spells.js (castable list: Home Isle's + Shardstep cut in the world; look of Glasswind, Brass Flare, Shardstep, Sandglass), game/glass/glass_trip.js (copy of Mirrormere's tripOf).
- [step 3, growth] game/glass/glass_growth.js (GlassGrowth, copied from mere_growth.js: desert key/save, glassdesert altars, 19 holders in a ring on the fused glass with the front open, finds by from/toward/away spots, Astrolabe Bangle model, rite 'glass', asks.hourglass switch, glass fields ringing, way out NW to the Heartisle, Journey.leave('heartisle')).
- [step 3, rite] game/glass/glass_clock.js (the Rite of the Glass's sums, pure: turn/wait/answer; one way = 9 checked in node) and glass_rite.js (GlassRite: EA's rite panel, SVG glasses, buttons Turn the seven/four, Wait for the sand, Nine minutes now, Start again; drives EA's hourglasses prop on the table; teaches Sandglass; camera from the table's far side).
- [step 3, cast] game/glass/glass_cast.js (GlassCast from mere_cast.js: no water; Glasswind cone, Brass Flare ring, Shardstep dash, Sandglass made here (6 s / 9 with Starwise at a third, 30 s), worldPace(); Lantern Sight to the rite table; Mirrormere's carried spells kept). tools/glass/rules_plugin.mjs now also adds, read only, the earlier lands' own items/gear/spells/weavings (keys the shared table lacks) so a carried save keeps them; glass_spells.js LOOK adds Mirrormere's carried spells (not Reedbreath).
- [step 3, lessons] game/glass/glass_lessons.json + glass_lessons.js (GlassLessons from Mirrormere's: Home Isle's lessons carried word for word, the desert's own: arrive with the Sun-glass, bar stops at 19, sandstorm, what the great altar asks, the two hourglasses, Sandglass, great altar lit, way on; no water lessons; lessons done on Home Isle or Mirrormere in this browser kept). growth now sends 'tablePrompt'.
- [step 3, page] game/glass/glass_play.js (copied from mere_play.js: GlassWorld+landEdge, GlassMarks, growth/cast/lessons; storm at the wall each frame; Sandglass world pace for wind fx, sparks, marks (hourglasses) and uTime; sand-coloured wind grit; 'The sandstorm walks you back out.'; Journey.card('glass')), game/glass/page.html, tools/glass/slim_items_glass.py (4 Home pieces + Astrolabe Bangle, 1.66 MB -> /home/claude/work/glass/gen/items_glass.js), tools/glass/build.mjs. BUILT: build/glass.html 19.7 MB (land's own pieces 5.05 MB); sizes in /home/claude/work/glass/gen/build-sizes.json.
- [step 3, checks] node tests, all passing: tests/glass/rules_test.mjs (58 of 58: bars, great altar asks and gives 20,
  candles 18/19/20, altar pieces' stand-in models exist, gear, Noon Crescent weaving, baked arrival, a carried Mirrormere
  piece kept, what teaches what, choosers, the rite's sums over all 29,523 ways of pressing up to 9 buttons (shortest right
  answer: 9 presses), the journey in and out by storage and by address), tests/glass/land_test.mjs (44 of 44: start,
  places, table, 7 camps, every find on walkable ground inside the sandstorm at the page's heights; holder ring and
  witches' spots flat; the way on NW reaches the wall in 810 m, steepest 0.42), tests/glass/lessons_test.mjs (9 of 9:
  26 lessons, 52 steps). The page's script parses (node --check). Playwright tests written, NOT RUN (no browser):
  tests/glass/drive.py, smoke.py, places.py, growth.py. Rebuilt with Frostcrown's tables now present: 19.75 MB page,
  own 5.05 MB. Next: docs/glass/REPORT.md and the hand-back.
- [hand-back] docs/glass/REPORT.md was refused by the tool here (a helper may not write report files); its words go in
  the hand-back to the coordinator instead. Steps 1 to 3 done; step 4 not started.
- [wave 2, start] 20:07 UTC: wave-2 helper (brief /home/claude/work/prompt2-glass.txt): (A) browser check of steps 1-3 under the lock, then (B) step 4 (creatures and fights).
- [wave 2, step 4 rules] 20:35 UTC: game/glass/fight_core.js (Mirrormere's, plus the desert's Turn: a husk or the Hourglass turns over instead of striking and the witches' bars run slow; Sandglass in a fight: ends the slow, holds off the next Turn, slows the foes' bars to a third for 6 s (9 with Starwise), then gathers 2 turns; Heat-Shimmer: the first blow misses), game/glass/glass_fights.json (made by /home/claude/work/glass/tools/make_fights.py, then tuned), foes in glass_tables.json. Testers: tests/glass/testers.js (+ Sandglass, + a new tester 'noSand'), tests/glass/playtest.mjs (kits A18, L19, L19rite, L19best), docs/balance/glass-targets.json (new kind 'moreThanTester': Sandglass must matter), report docs/balance/glass.md + glass.json: 152 of 152 targets met at 200 fights a cell. Finding: the careful player never picks Kore's Glasswind though it hits harder than Jest Sparks (its card's power 15 undersells it).
- [wave 2, step 4 page] 20:50 UTC: the page side is written and wired: game/glass/glass_beasts.js + glass_beasts.json (the
  desert's animals from Eleven Altars' creatures2/desert: fennecs, an oryx herd at the glass fields, vipers round the town,
  glass scorpions round the Old Burn, two swarms of desert moths, two calm ones at the landing, Old Sounding in the open
  dunes; Sandglass slows them all to a third; Old Sounding calmed only here, 3x calmBeast), game/glass/glass_fight.js
  (random snarls 1-3 and hourglass husks; the Hourglass rises on the Burn's floor at level 19 after the Rite of the Glass;
  "How hard?" card; one fight in three parts; Turn / Sandglass / Heat-Shimmer drawn and said), glass_stage.js (gateStage on
  the Burn's floor), glass_play.js (&creatures, &fights, &encounters as Mirrormere's), 10 lessons added (6 Home Isle's,
  4 new: Old Sounding, the husk, the Turn, the Hourglass), build.mjs (slim desert creatures 6.2 MB; m7data and the home
  valley's four tree files left out, 3.4 MB). Page 22.8 MB. Node: fight_page_test 41/41, rules 58/58, land 44/44,
  lessons 9/9 (36 lessons). Browser: smoke queued under the lock since 20:17 (long queue); fights_page.py next.
- [wave 2, browser] 21:35 UTC: FIRST REAL BROWSER RUNS. Found and fixed: the ground shader never compiled (Eleven Altars'
  glass terrain names its ripple direction uWind, a vec2; the shared ground shader already has uWind, a vec4) -> renamed
  to uRipple in glass_place.js (same picture). smoke.py's card check was case-wrong ("CHAPTER X" is upper case) -> fixed.
  smoke 9/9 (phone 18.6 s load, laptop 20.6 s, 10M view 3.9 M triangles, no errors, no requests). fights_page laptop
  15/15 (random fight, How hard?, Not yet, Medium won by taps, Turn + Sandglass seen, altar no longer asks, Medium kept).
  Finds on a fight's stage are now hidden during the fight (glass_growth.js). Pictures in docs/glass/pictures/.
