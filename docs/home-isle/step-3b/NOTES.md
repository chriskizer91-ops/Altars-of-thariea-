# Home Isle step 3b (stage A): working notes (helper's, for picking up after a restart)

Scratch: /home/claude/work/home-isle-3/ (3b files prefixed b_). Build work folder: /home/claude/work/home-isle/work.
Brief: coordinator message Dec 9 afternoon (one altar, levels by bars, great altar with 3 holders, wind eases, leaving,
saving, his new drip candle models). Read docs/decisions.md (afternoon) and docs/plans/leveling-rules.md.

## Plan (order)
A. tools/home-isle/slim_candles.py -> gen/candles_home.js; game/shared/candles3d.js (wax with glow map, normal (1,-1),
   flames unlit + flicker + additive halo). ?candles=old keeps the code-built ones.
B. Rules: game/shared/altar_rules.js on top of EA rules: st.plan, st.altars=[the set altar], bars (levels.json bars,
   landTop), great altar table (levels.json greatAltars), setAltar/validate, gainXP with bar stop, lightGreat; candle
   2 flames; drop land rule (data), nothing used up.
C. UI: Gear header "Your altar" -> altar view (menu 3D scene + sheet = plan editor); prompt words shrine/camp altar;
   "Set my altar"; opening tip; Gear mark when plan differs; learned-keep-or-make-room mark.
D. World: set altar on nearest raised camp altar; great altar 3 holders, light moment, level 4 set.
E. Wind eases at the NE edge (toward Aethermoor; proposal). F. Leaving card. G. Saving (localStorage), ?fresh, panel.
H. Switches. I. Tests. J. Pace table. K. Sheet, rules-as-built, report text.

## Done
- A1 tools/home-isle/slim_candles.py -> work/gen/candles_home.js (1.15 MB; 512 px pictures); build.mjs resolves ./candles_home.js.
- B game/shared/altar_rules.js (newGame, xpFor from levels.json bars, topLevel/barOf, allows, fillCandles, checkPlan,
  setPlan, planDiffers, gain (bar stop), teaching, pieceLearned, greatState/lightGreat, save/load). Tried in node
  (scratch b_try.mjs): works. Data: levels.json (startLevel 1, bars 60/120, barStop 3, greatAltars.home, candleAuto,
  candleFill; lands removed), altar-pieces candle flames 2, items.json (candleModel; dripCandles always, oathLamps hidden),
  finds.json (dripCandles no longer found). Old copies in scratch.

- A2 game/shared/candles3d.js (wax glow map, normal 1,-1, flames flicker, halo sprite 8x). Ground size 2x (48 cm), great 3x.
  slim_items.py now leaves out item 16 (old drip candles GLB).
- C growth_ui.js rewritten (altar view #gv from Gear header "Your altar"; camp "Set my altar here"; setAt ritual + card;
  Gear mark when plan differs; learnNote "from the altar"/"from what she wears"; patch in growth_patches for learnNote).
- D/E/F/G isle_growth.js rewritten (menu 3D view own scene; set altar on nearest raised camp altar; great altar holders
  (iron stands r 3 m, 30 deg apart), Stand your candles / Light the great altar; lightGreat moment; wayOut NE sector
  (finds.json wayOut) with windAt/holdInside wrappers + uEdge shader uniform (ea_patches edgeK, trees.js, look.js);
  endCard; saving localStorage key altars-of-thariea.home-isle.3b; ?fresh; test switches -> fresh and unsaved;
  panel Start over). Old isle_growth in scratch b_isle_growth_step3.js.
- Page builds (15.7 MB); phone smoke: 0 errors, altar view 19,136 triangles. Scratch smoke: b_smoke.py.
NEXT: write tests/home-isle/growth.py (3b walk), then other tests, pace table, sheet.
- I tests: rules_test.mjs rewritten (57/57 pass); balance.mjs rewritten (one altar; standard player in fixed order);
  pace_policy.js + pace.py (standard path with real distances; results-pace-step3b.json: shortest 6.5 min / great
  altar at 5.4 min; everything 14.7 min, 2,473 m, 7 sets). growth.py rewritten for 3b walk (phone ran 50/51; fixes
  made: toast wait, HUD after view, camp pictures freeCam, wind pictures from the water 30 m inside the wall).
  Calm uEdge centred on the north-east shore (edge.shore), since the sea wind is all over water there.
NEXT: rerun growth.py phone + laptop; switches.py, weave.py, save test; measure numbers; sheet; rules-as-built; report.
- Phone walk growth.py: 52/52. switches.py (rewritten) 12/12. weave.py (paths to step-3b) 9/9. save_load.py new.
  docs/home-isle/step-3b/rules-as-built.md written. tools/home-isle/make_sheet3b.py written (needs measure + pace).
  measure.py part 4 now = great altar lit + altar view (run with '&level=4&have=all', results-measure-step3b.json).
NEXT: laptop walk result; measure phone 0,1,3,4; ALTARS_STEP=step-3b panel_run.py; checks.py/landmarks.py (steps 1-2);
  rerun growth phone for final pictures; sheet; report.
- Results: laptop walk 52/52; save_load 9/9; measure phone (level=4&have=all): mean 1.757 M, heaviest 2.015 M, altar
  sites heaviest 1.990 M, great altar lit 1.972 M (holders 11,838; set altar 26,068), altar view 41,264; panel thinking
  8.2 ms standing / 12.4 gliding (step 3: 7.8 / 12.0); checks.py and landmarks.py (steps 1-2): no errors, still held at
  the coast. Page 15.7 MB. Saves on raising a camp altar too now (rebuilt).
- Final phone walk rerunning for pictures (I deleted phone-*/laptop-* pictures first: rerun laptop walk and switches.py
  after, for laptop pictures and phone-panel-growing.jpg).
NEXT: sheet (make_sheet3b.py), look at it, report.
- FINAL: phone walk 52/52, laptop 52/52, switches 12/12, weave 9/9, save_load 9/9, rules 57/57; steps 1-2 checks.py
  and landmarks.py: no errors. Sheet home-isle-3b-sheet.jpg 1080 x 6813. tests/home-isle/retake3b.py took three sheet
  pictures. Stage A done; report handed back. Stage B not started.
