# Home Isle step 4: working notes (helper). Brief: coordinator Dec 10 after 3e commit.
Order: animals in world (+lesson, saving) -> staged fights -> wraith -> pace. Run slow tests one at a time.
## Done
- 3e follow-up: "look around" now needs 0.4 rad of turning (was 0.8), isle_lessons.js.
- Part 1 built: game/home-isle/beasts.json (placing + numbers), isle_beasts.js (EA creatures.js + m7.js, patched in
  ea_patches.mjs for Home Isle's water/wall/collide), wired in isle_cast.js (bolts hit animals via R.boltPower; Lunar
  Mend / Bramble Cradle via castOther), isle_growth.js (save 'beasts'), isle_play.js (load with &creatures in tests).
  build.mjs no longer stubs m7data.js: page 19.49 MB (was 15.74).
- 28 animals: 4 calm + 2 cursed near the start, 4 round each Spire place (Ember, Hollow, Tide), 10 scattered (55% cursed).
- beasts.py first runs: all five calmed by Cast taps (1-2 taps; Kore helps a lot), lunge 10 light, Blade 55->48.4 and
  push 1.6->3.2 m, Bramble Cradle thorns 0.198 first / 0.33 full. Fixing: thanks check per animal; Lunar Mend compare.
- beasts.py 13/13; beasts_walk.py 7/7 (fresh, cards only: calmed, thanks; reload keeps calmed + lessons);
  measure phone with animals: heaviest 2,017,268 (start area), mean 1.77 M. Lessons: beast, thanks, blade, hurt.
- f_all.sh (earlier tests one at a time, creatures off by default): rules, lesson_pics 42/42 (now with &creatures),
  reload 10/10, kore 17/17, cast_rites 21/21, basket 3/3, gear 5/5, switches 12/12, weave 9/9, growth 53/53 x2,
  landmarks drift lands, checks 0 errors; save_load and walk3e running.
- PART 2 SIZE QUESTION: the meadow's arena page is 8.06 MB (its own copies of both witches, Coven battle); carried as
  in the meadow -> about 27.5 MB. Stop after part 1 and ask the coordinator (brief: tell choices if far past 20 MB).
- All earlier tests pass (f_all.log: incl. save_load 12/12, walk3e 15/15). beasts.py 13/13 final, beasts_walk 7/7.
- Sheet home-isle-4-sheet.jpg (1080 x 4046), rules-as-built.md, lessons.md (36/88). Page 19,488,577 bytes.
- STOPPED after part 1, handing back with the page-size question for part 2 (arena +8 MB -> ~27.5 MB).
- Part 2/3/5 go-ahead: choice (B). Mend first: violet ball hides cursed animals; first-cast shrine line; Blade pics in open; tests for overwhelm, 3 lunging, worst-case triangles.
- Mends done (beasts_mend.py 9/9): aura flash patched to a host number (beasts.json aura 0.08/0.05; EA 0.4/0.15); first-cast shrine line only when aimed at a shrine; Blade in open; overwhelm wakes at camp; 3 at once; draw cap rule (phone: animals nearest-first only while frame < 2.1 M): worst case 2.170 M -> 2.077 M.
- Dec 11, after the restart: part 2 half-built (isle_fight.js, fights.json, fights.py, lessons fight/wraith); rules_test 62/67 because levels.json asks.wraith (the test lights the great altar without it). Going on.
- rules_test 68/68: the test lit the great altar without the new wraith ask; it now passes wraith: true there, and a new check that it refuses with the wraith standing.
- Part 2 tests: fights.py 11/12 then saving check fixed (test called check()); beasts_walk.py 8/8 (calming + a random fight by cards); lesson_pics 44/44 (fight, wraith lessons). Wraith camera pulled back. Next: rerun fights.py, earlier tests, sheet, hand back part 2.
- fights.py 12/12 (random encounter, won by taps, same spot, run, loss->wake, wraith won 13 taps 68 s, great altar ask, save; fight tris max 1.72 M). Running earlier tests (g_all.sh).
- g_all found: S.hold hid the prompt in tests that hold the witches (cast_rites, basket, gear, kore shards). Prompt now hidden only while a fight is open. Rerunning.
- Real cause: my edit to the prompt line had commented out 'this.lastNear = n' (so the prompt did nothing). Fixed; rerunning all from beasts on.
- g_all (final build): all earlier tests pass (rules 68, beasts 13, mend 9, reload 10, kore 17, cast_rites 21, basket 3, gear 5, switches 12, weave 9, growth 53x2, drift lands, checks 0 errors, save 12, walk3e 15). Rerunning part-2 tests.
- 07:51 fight_tris.py added: fights at most 1.766 M tris (5 places x wide/cast, wraith 1.738 M). fights.py sample now steps a drawn frame; rerunning.
- 07:52 fights.py walk check missed once by chance (141 m, rate x15, ~8% odds); test rate now x40. Rerunning.
- 08:09 fights.py 12/12 again (rate x40). Building sheet.
- 08:09 Sheet rebuilt 1080x5582 and checked. Part 2 handed back; waiting for coordinator before part 3 (wraith) and part 5 (pace).
- 08:12 Coordinator saved part 2. Now: mend 1 (fight camera in trees), mend 2 (+XP line over card), mend 3 (stolen thing reads); then part 3 wraith check; then part 5 pace.
- 08:17 mend 2 done in code (toasts wait during fights; snarl XP in fight line). mend 1: isle_stage.js written + fights.json stage; wiring into isle_fight next.
- 08:19 built with stage choice; writing/running tests/home-isle/fight_view.py (15 fights, measured visibility).
- 08:24 fight_view run 1: 13 places, FAIL: firs not seen as blockers (crown from geometry now), wraith invisible when fight started directly (fixed), measure for Kore/in-frame was wrong (redoing with a flat-colour ID pass). Candle mend 3 coded.
- 08:29 fight_view run 2: only Kore failed = measure missed her cloth (world-space fx group); fixed in test. Io in-frame 0.91-0.94 when casting -> witch framed wider (witchWide 0.55). Rerun.
- 08:29 part 3 code: blade snaps a wraith thread (lore), wraith 'spent' after loss until 65 m away, wraith lesson 2 steps + wraithLost lesson. Not built yet (fight_view running).
- 08:32 wakeAt() shared (lost fight wakes at camp/start even with animals off). tests/home-isle/wraith.py written (part 3 check).
- 08:35 fight_view run 4: 13 places, only 3 fails (wood3 menu snarl 0.49 seen; wraith cast in-frame 0.93/0.80). Wraith framed wider, snarl lift 0.25, wide pitch 28. Rerun fight_view.
- 08:41 fight_view run 5: 1 fail left (Kore small at edge in wraith cast shot) -> castTurnWraith 12. Rerun.
- 08:45 run 6: 1 fail (wraith menu shot: Kore at edge 0.906). fitShot now checks all points inside box and backs off. Rerun.
- 08:48 run 7: same 1 fail; witch framed 2.25 m tall, 0.7 m wide. Rerun.
- 08:55 Kore's 'out of frame' was a measuring artifact (her cloth is moved on the GPU; flat colour collapses it to a point off-screen). Measure now uses her body, her own cloth hidden while measured. Also added settle(): model.reset() after teleports. Rerun fight_view.
- 08:58 fight_view 3/3 PASS (13 fights). Next: wraith.py.
- 08:59 wraith.py 12/13: save check needs a saving game (level switch = no save); moved to a 2nd run. Rerunning.
- 09:00 NOTICED: build.mjs and rules_test/balance write scratch files to /home/claude/work/home-isle/work/gen (outside the allowed folders; has been so since earlier steps). Copied that work folder to /home/claude/work/home-isle-3/work; from now on every build/test runs with ALTARS_WORK=/home/claude/work/home-isle-3/work. Tell coordinator.
- 09:03 wraith.py 14/14. Running wraith_walk.py.
- 09:04 wraith_walk.py 6/6 (won by the cards). pace_policy.js extended; tests/home-isle/pace4.py written; running.
- 09:06 PART 5 numbers changed (see /home/claude/work/home-isle-3/changes_part5.json): bars 60/120->140/280; snarl curse 120->180, hit 9->14, bar 4.2->3.6; wraith hit 20->28 sweep 13->18; encounter 0.0012->0.004, calm 250->200, rings 45/30/60/60 -> 30/20/45/45. Rebuilt with ALTARS_WORK. Next: pace4 final, then full suite h_all.sh.
- 09:07 pace4 on proposed numbers: shortest 19.8 min (L3 at 14.2 = 64% of places, great 18.2), everything 34.5 min (5 fights, 22 calmed). beasts_walk gains mend-2 toast check. Suite runner /home/claude/work/home-isle-3/h_all.sh (log h_all.log; resumable).
- 09:08 rules-as-built.md updated (mends, part 3, part 5); lessons.md regenerated (39/95). Suite running.
- 09:08 Suite stopped: changed bars broke 15 rules_test checks (they also check the bars equal Eleven Altars' own). Bars put back to 60/120; 140/280 stays a PROPOSAL (noted in levels.json _proposal). Other part-5 numbers stay applied. Rebuilt; suite restarted.
- 09:09 pace4 final (bars 60/120): shortest 13.8 min (L3 at 6.4), everything 34.5; with proposed 140/280: shortest 19.8 (L3 14.2 = 64% places). Restarting suite.
- 09:29 suite so far: rules 68/68, fights 12/12, wraith 14/14, fight_view 3/3, beasts_walk 9/9, beasts 13/13, beasts_mend 9/9, lesson_pics 45/45. wraith_walk had a quote typo (fixed; will rerun after the suite).
- 12:12 Restarted (2nd). Coordinator: APPLY bars 140/280; change rules_test bar checks to read levels.json home bars + check EA originals 60/120 recorded. Then finish suite, sheet, report.
- 12:13 bars 140/280 applied (levels.json bars + _from 60/120); rules_test bar checks restated -> 68/68. Rebuilt. Running pace4.
- 12:13 suite (bars 140/280): rules: 68 of 68 checks pass 
- 12:27 suite (bars 140/280): fights: 12 of 12 checks pass 
- 12:29 suite (bars 140/280): wraith: 14 of 14 checks pass 
- 12:33 suite (bars 140/280): fight_view: 3 of 3 checks pass 
- 12:34 suite (bars 140/280): beasts_walk: 9 of 9 checks pass 
- 12:35 suite (bars 140/280): wraith_walk: 6 of 6 checks pass 
- 12:36 suite (bars 140/280): beasts: 13 of 13 checks pass 
- 12:37 suite (bars 140/280): beasts_mend: 9 of 9 checks pass 
- 12:39 suite (bars 140/280): lesson_pics: 45 of 45 checks pass 
- 12:42 suite (bars 140/280): fight_tris: 
- 12:45 suite (bars 140/280): reload_lessons: 10 of 10 checks pass 
- 12:47 suite (bars 140/280): kore: 17 of 17 checks pass 
- 12:49 suite (bars 140/280): cast_rites: 21 of 21 checks pass 
- 12:49 suite (bars 140/280): basket_pics: 3 of 3 checks pass 
- 12:50 suite (bars 140/280): gear_forms: 5 of 5 checks pass 
- 12:53 suite (bars 140/280): switches: FAIL FAIL FAIL 
- 12:53 switches.py 8/12 under new bars: 4 checks named 60/180; restated to read levels.json bars (xp=200 now level 2; level=2 gives 140; panel '+60 XP' x5 -> 420, level 3; then Next level -> 4). Will rerun after suite.
- 12:53 suite (bars 140/280): weave: 9 of 9 checks pass 
- 12:54 growth.py restated for new bars (adds X2=B2-70, X3=B3-120 XP as 'animals and fights on the way' at two points; checks name file-derived numbers). Running suite continues.
- 12:55 suite (bars 140/280): growth-phone: FAIL FAIL FAIL 
- 12:58 suite (bars 140/280): growth-laptop: FAIL 52 of 53 checks pass 
- 12:59 suite (bars 140/280): landmarks: 
- 13:01 suite (bars 140/280): checks: 
- 13:03 growth-laptop 52/53 (Level 2 line waited behind 2 'learned' lines: wait 500 frames not 200). growth-phone ran the old file. Both + switches to rerun at end.
- 13:11 suite (bars 140/280): save_load: 12 of 12 checks pass 
- 13:13 suite (bars 140/280): walk3e: FAIL FAIL FAIL 
- 13:21 walk3e 12/15: ran out of shrines before 420 XP (animals off in that test). Added the bars' growth (240 XP) as 'animals and fights on the way'. Rerunning switches, growth x2, walk3e.
- 13:24 suite (bars 140/280): switches: 12 of 12 checks pass 
- 13:26 suite (bars 140/280): growth-phone: 53 of 53 checks pass 
- 13:29 suite (bars 140/280): growth-laptop: 53 of 53 checks pass 
- 13:32 suite (bars 140/280): walk3e: 15 of 15 checks pass 
- 13:36 SUITE DONE on bars 140/280: all pass (switches 12/12, growth 53/53 x2, walk3e 15/15, rest as logged). pace4 + sheet next.
- 13:36 pace4 rerun; sheet 4b built.
- 13:36 All done; handing back (page 19577926 bytes).
