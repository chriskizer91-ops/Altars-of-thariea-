# Home Isle step 3: working notes (helper's, for picking up after a restart)

Scratch: /home/claude/work/home-isle-3/. Build work folder: /home/claude/work/home-isle/work (set up in step 1/2).

## Plan (decided at the start, Dec 9)
- Rules: Eleven Altars' own rules code (ea/rules/*.js) bundled with patches (game/shared/growth_patches.mjs, each found
  once), its ./data/*.json redirected to this game's data in game/shared/rules/*.json (catalog numbers).
  Patches: named altar pieces (items.json) on built altars teach (wornAbilities), held pieces checked/used up when
  building, start level 0 (level 1's altar of 3 pieces is built at 0 XP), starting gear from data.
- Screens: Eleven Altars' Gear screen (ea/gear/screens.js + logic.js) with patches (five new slots, no fight rows, level
  and XP header, "knows" list, no saving words). Opened by ONE new corner button "Gear".
- Building: my own close view in the main renderer (EA's level-up panel words and layout, tap-to-place in fixed spots),
  not EA's workshop bench (it makes two more WebGL renderers: too heavy for the phone). Call.
- World: EA's 8 lesser altar sites + great altar (dark: lights when the Star breaks: not in this step), little altars
  wake with a prompt (EA kindles them by a spell bolt / rites: call), landmarks discovered for XP (EA findPlace 20 each,
  lightAltar 15 each; Islet left out: its ring of stones is not placed; Hidden Library gives no XP in EA).
- Finds: game/home-isle/finds.json (one small table): gear (step 2's map) and altar pieces (proposal).
- His 5 home altar models (assets/3d/items-01-17/02-Home-altar) slimmed (512 px textures) at build time.

## Done
- game/shared/rules/*.json (this game's tables), game/shared/growth_patches.mjs (EA rules/gear/workshop changes),
  tools/home-isle/growth_plugin.mjs (data redirect + patches), tests/home-isle/rules_test.mjs: 37/37 pass
  (results-rules.json).
- tools/home-isle/slim_items.py -> work/gen/items_home.js (1.82 MB, packed own format), game/shared/items3d.js.
- game/shared/growth_ui.js (prompt, Gear screen glue, build view), game/home-isle/isle_growth.js (sites, finds, kindle,
  discover, test switches, panel box), game/home-isle/finds.json, isle_layout.js SITE_SPOTS (+KEEP, NOGRASS),
  isle_marks.js (per-altar lit), isle_play.js wired, panel.js G.extra, build.mjs. Page builds: 14.9 MB, 0 errors.
- tests/home-isle/altar_sites.py: all 9 sites fit, no nudges (results-altar-sites.json; pictures in scratch sites/).
  lesser-5 is 0.46 m above the lake; great altar stands at the Low Mesa's foot, 24 m from the observatory (EA main.js).

- tests/home-isle/growth.py phone: 30/30 pass (results-growth-phone.json, 22 phone pictures in screenshots/).
  Fixes on the way: EA workshop pieces shrunk to fit a lesser table (24 cm x 36 cm), toasts combined (+XP in the
  line) and held while building, briar sickle find moved aside of the Thornroot's front, potion bottle 3.5 m from the
  rabbit's tooth. Kindled little altar: smoke + candle flames, subtle on Phone (no bloom, no lights).

- growth.py laptop 30/30. fixNormals applied to EA pieces (Laptop black picture). Culling: Phone lesser 140 m, great 200 m.
- measure.py part 3 (altar views + build view); phone part 3: heaviest 1.98 M, build view 1.83 M. Running all parts in
  background: /home/claude/work/home-isle-3/measure_all.sh -> results-measure-step3.json (log measure_all.log).
- tests/home-isle/balance.mjs -> results-balance.json: 345 XP on the page; A (teachers first, 1 candle): all 11 Io /
  10 Kore learned, 6 flames; B (all candles, 14 flames): 3 each not learned.

- weave.py 9/9 (rest at lesser-2 -> EA altar sheet -> weave both blades; Kore wears the scythe). Patched out EA's
  'The new blade shows in her hand' line. Panel shows 'altars and growing' share; Landmarks switch hides altars too.
- rules-as-built.md written. tools/home-isle/make_sheet3.py written (needs results-where.json (done), measure-step3,
  panel-step3). Background: checks_all.sh waits for measure then runs smoke/checks/landmarks/panel with ALTARS_STEP=step-3
  (log checks_all.log). landmarks.py now writes results-landmarks-step3.json with step-3.
- Queued: final_all.sh (after checks): switches.py, growth.py phone + laptop, weave.py (log final_all.log).
  Then: make_sheet3.py, REPORT.md. Measure phone done: 120 views mean 1.757 M, heaviest 2.00 M (great altar 91 K in
  it), landmark views heaviest 1.99 M, altar views heaviest 1.98 M, build view 1.83 M.
- TODO at the end: rebuild, rerun growth.py phone+laptop and weave.py (code changed since), make_sheet3, REPORT.md.

## Next
2. (done) drive the flow on the page (kindle, take, raise, build L1 via the UI, gear wear, passive) and look at phone shots
3. tests/home-isle/growth.py (phone + laptop), measure (triangles), panel, steps 1-2 checks, balance table, sheet, docs

## State: DONE (Dec 9). All tests pass on the final page (14,854,644 bytes):
rules 37/37, growth phone 30/30, growth laptop 30/30, weave 9/9, switches 6/6, altar sites ok, step 1-2 checks ok
(-step3 files), panel put back. Sheet home-isle-3-sheet.jpg 1080 x 7736. measure part 4 = build view (5 pieces):
phone 1.84 M, laptop 2.39 M. REPORT.md: the Write tool refused it (subagent rule, as in step 2); the full text went to
the coordinator in the hand-back. Nothing left running.

# FOLLOW-UP (Dec 9, coordinator): candles own room, Briar crowns to level 2, land rule
Plan: levels.json candlesPlus 2 (holders = L+2) + lands per level (from 10-level-plan.csv); altar-pieces candle 1 /
tall 2 flames (proposal); growth_patches: altarAllows candles, pieces count excludes candles, land rule in checkAltar
(a piece of the level's land ON the altar) and levelReady (one carried); items.json land "Home Isle" for found pieces.
finds: crystalCluster -> lesser-6, briarCrowns -> lesser-5 (level 2). UI: candle counts, candles on the ground in an arc
round the altar (own spots), land line once + Gear box. Tests: rules_test, balance, growth.py, switches (?xp=400&level=3).
Done so far: (nothing)
- Done: data (levels candlesPlus+lands, candle 1/tall 2, items land, finds crystal->lesser-6, briar->lesser-5 L2),
  growth_patches (altarAllows, landMissing/levelReady/nextLevel.needsLand, piece count excl candles, land on altar,
  XP msg), growth_ui (two counts, candle rows, land line + Gear box; own land: no toast), isle_growth (candle ring on
  the ground CANDLE_RING, built altar lit 1.0, witches at +-1.9, quickLevel candles). rules_test 44/44.
  growth.py updated (candle counts, flames 7/11/16, two views of level 3 altar).
- Next: growth phone/laptop, switches (+?xp=400&level=3 line pictures), balance.mjs, measure parts 3/4, weave, step1-2
  checks, sheet, rules-as-built, report text.
- (07:33) COORDINATOR CORRECTION: Christopher decided: level L altar needs L candles (required), singles on 1-3,
  clusters of 2/3 allowed from level 4 (data only), 1 flame a candle (proposal). Holders-per-piece proposal withdrawn.
  State when switching: measure part 4 with optional candles done (phone 1.84 M / laptop 2.39 M; will be redone);
  part 3 errored (not looked at). Plan: candlesPerLevel 1 required (patch), candles as {kind candle, item candle, spot, look};
  drip candles = a look once found (not consumed, not a piece); UI: ring of spot buttons (tap a spot), "Set them for me";
  dress(site, {pieces, spots, look}).
- Required candles done: patches, data, UI (spot ring, Set them for me, look), dress, rules_test 49/49, balance (10
  flames; Evergreen 11 cannot be lit), growth phone 33/33, measure parts 3/4 (phone altar views 1.98 M, build view
  1.83 M; level 3 altar 14,936 + 9,954 + 3,168 = 28,058). Candle looks picture: screenshots/candle-looks-beside-io.jpg
  (EA Candle 1,140 tris; Candle group = 5 candles 3,960; Three oath lamps 1,920; his Drip candles = a cluster of 3, 12,168).
- Next: final_all2.sh (growth laptop, switches, weave, checks, landmarks) then sheet, rules-as-built, hand-back.
- FOLLOW-UP DONE: growth phone 33/33, laptop 33/33, switches 10/10, weave 9/9, rules 49/49, checks + landmarks (-step3)
  pass, sheet 1080 x 7742, page 14,861,280 bytes. Hand-back sent. Nothing running.

# FOLLOW-UP 2 (Dec 9, 08:32 "I know the drip candle model is 3 candles. And you can make a cluster of 2.")
Plan: items.json count (candle 1, candlePair 2 built from EA candle x2 on one iron dish, dripCandles 3 (no look),
oathLamps 3 always); patches: piecesGive x count, candles counted by count, clusters only from level clustersFrom and
sizes in clusterSizes; UI: B.spotItem, kind buttons from level 4, plain line on Home Isle; "+1 flame" wording;
tests/home-isle/clusters.py for pictures + tris. Status: starting.
- FOLLOW-UP 2 DONE: rules 53/53, growth phone 34/34, laptop 34/34, switches 10/10, weave 9/9, clusters.py pictures
  (candle-looks-beside-io.jpg, phone-cluster-of-2-at-a-lesser-altar.jpg; results-clusters.json). Sheet remade 7742.
  Hand-back sent. Nothing running.
