# Harvest Downs: builder's notes (newest last)

Builder (helper) for Christopher's Altars of Thariea, Dec 14, 2026. Brief: steps 1 to 3 of docs/plans/finish-the-game.md
for Harvest Downs (Chapter VI, The Reaping, levels 11 and 12, the Rite of the Last Sheaf), arriving from Northwood and
leaving for the Stormwall through game/shared/journey.js. Not step 4 (creatures and fights).
Write only in game/harvest/, tools/harvest/, tests/harvest/, docs/harvest/, /home/claude/work/harvest/. Never git.

- Read: finish-the-game.md, HANDOFF, decisions, how-it-is-built, mirrormere plan; Mirrormere's play/world/place code;
  EA regions/harvest.js (cut), regions/places/harvest.js (place: fields, river ring, downs), kits/farm (fields, crops,
  hedges, barn, windmill, farmhouses), edges (wall kit, far land), props/scales.js (the rite's scales: sheaf weighs 7),
  altars2/regions.js (harvest's altar colours), lore (3-places: great altar inside the chalk horse's eye on the highest
  down; Chalk Mare; the Gleaner; barrows, ford, uncut field).
- The cut: tools/harvest/cut_harvest.py (EA regions/harvest.js at one third, z south) wrote game/harvest/harvest_data.js
  (82 x 82 cells of 13.33 m, frame 1013 m; four EA sites: windmill, great barn, north farm, east farm, kept full size).
- game/harvest/harvest_place.js: EA's harvest place (fields, hedges, farms, river bowl) with Home Isle's ground textures,
  chalk on steep ground, the chalk horse mask, Coven Look A oaks/birches, downs a third as high; keeps props off the places.
- game/harvest/harvest_layout.js (pure rules): great altar (highest broad down), chalk horse (strokes fitted on the down),
  3 barrows, Chalk Mare's skyline (step 4 mark), ford toward the Stormwall, uncut field (Scythe; Gleaner's spot, step 4),
  start in a fallow field toward Northwood, camp altars by Mirrormere's CAMP rule.
- game/harvest/harvest_world.js: HarvestWorld (places found before anything grows; ground shaped under the great altar,
  barrows, ford; horse mask; camps; far land as EA's RegionFarLand at one third; the river's current; the wind starts at
  the river's inner bank, 26 m in, instead of 60 m, so the river can be reached: a call).
- tools/harvest/plugin.mjs (bundling, shared by build and node tests), tools/harvest/rules_plugin.mjs (shared tables +
  Mirrormere's + Harvest's, words, barOf patch). tests/harvest/land_node.mjs: builds the land in node, 80 checks pass
  (results-land-node.json); tools/harvest/land_picture.py draws it (/home/claude/work/harvest/scratch/land.png).
- Tables: harvest_tables.json (4 pieces, 3 gear, 8 abilities incl. Thistledown) and harvest_levels.json (bar 11 -> 12 is
  190 XP, stops at 12; great altar asks level 12 + the Rite of the Last Sheaf (+ the Gleaner from step 4), gives 13). The
  rules plugin now also lays in Bogmire's, the Heartwood's and Northwood's tables (read only) so carried saves keep items.
- harvest_finds.json: where the 7 finds and 8 places are (gear: Reaper's Scythe in the uncut field, Moth Brooch 8 m on,
  Moonpetal Staff at the Mare's skyline; pieces: Straw Star on camp 1, poppies in the great barn, crock at the mill's
  foot, flint at the first barrow's door). tools/harvest/arrive.mjs -> harvest_arrive.json (level 11, 13 pieces, 11
  candles, every earlier land's finds and rites; checked leftOut []).
- Copied and changed: harvest_spells.js, harvest_look.js (Northwood's), harvest_marks.js (great altar facing the vale,
  dolmen doors on the barrows, EA's brass scales in the great barn), harvest_rite.js (the Rite of the Last Sheaf: one
  answer, 7 + 3 = 1 + 9, settled by EA's own Scales), harvest_cast.js (Harvest Moon, Moonsteel, Poppy Sleep, Moonflower
  Garden looks), harvest_growth.js (12 holders in a ring, the Gleaner slot, XP lift on arrival, Northwood's needsSet and
  knownOnly), harvest_trip.js.
- harvest_lessons.js + .json (31 lessons; from Northwood's; every earlier land's done lessons kept), harvest_play.js (from
  Northwood's page with Mirrormere's water back; the river's current; Thistledown glide THISTLE), page.html.
- tools/harvest/build.mjs + slim_items_harvest.py (4 Home pieces + the Reaper's Scythe, pictures 384 px): build/harvest.html
  25.8 MB. The Moonpetal Staff and Moth Brooch have no 3D model (pictures only): they wait as the gold glimmer.
- tools/harvest/node_play.mjs + tests/harvest/play_test.mjs: the page's growing, rite, casting, lessons, saving and the
  journey played in node: 84 checks pass (with going out past the ford: the end card).
- tests/harvest/rules_test.mjs: the tables, XP, the bar stopping at 12, the great altar's asks, the choosers, the rite's
  pure rules (one answer), the finds and the way out, the lands between: 50 checks pass. game/shared/ hashes unchanged.
- tests/harvest/drive.py, smoke.py, places.py, play.py: Python Playwright page tests made from Northwood's, ready to run
  where a browser draws 3D (NOT RUN here: no such browser on Dec 14). Their page-side JavaScript was checked against the
  node play-through (scratch check_py_js.mjs): 20 spots found, the arrival, camp 1, the scales, level 12.
- docs/harvest/REPORT.md: not written (the file write was refused for a helper); its text went to the coordinator in the hand-off.

## Wave 2 (Dec 14, 2026): browser check of steps 1 to 3, and step 4 (creatures and fights)

- Size first (the page was 25.8 MB): tools/harvest/slim_kits.py (the barn, ruined farmhouse, windmill and hedgerow
  pictures: colour full size, the rest halved; 6.5 -> 4.2 MB), Northwood's place file cut to its one rule dryStops (its
  far land and pine kit stay out), the shared trees' fir and thorn left out of this page's copy (Harvest plants only oaks
  and birches), the M7 creatures stubbed. tools/harvest/slim_creatures.py: the Chalk Mare, crows, the mouse swarm, the
  scarecrow, the Gleaner's sails and millstone, sickle and vane (6.4 -> 3.2 MB). All in tools/harvest/plugin.mjs (game/
  shared/trees.js changed in memory only, each line found once). Page before creatures: 20.9 MB.
- Lore calls (he can overrule): the Gleaner (great Gnaw, uncut field) is the boss that guards the great altar; the Chalk
  Mare is the land's great beast, calmed not fought (5-encounters.md: "she rears and strikes and is never hurt: dodge,
  hold her, calm her"). Left out of the page for size: hare, rook, goat, wild horse, boar, the single harvest mouse.
- Fight rules done (node): game/harvest/fight_core.js (Mirrormere's, copied, + Jester's Luck and Second Wind read in
  fights), harvest_fights.json (snarls of sickle and vane: plain; the scarecrow husk: Home Isle's thread rule, 3 legs of
  thread; the Gleaner: three parts, threads/Blade, heart/spells, husk/great ritual, reaps every 3rd (Hard: 3rd, faster;
  Crazy: 2nd) turn; one boss fight, not a gate of three), harvest_tables.json foes (+ crow, harvest mice, Chalk Mare),
  rules_plugin OVERLAY foes. tests/harvest/testers.js, playtest.mjs, playtest_report.mjs; docs/balance/harvest-targets.json,
  harvest.md, harvest.json: 136 of 136 targets met (200 fights a cell). Gleaner careful/card-follower wins of 200: Easy
  200/200, Medium 200/200, Hard 167/141 (best kit 200/192), Crazy 12/0 (best kit 63/0).
- Page side of step 4 done (Dec 14, 2026, evening): game/harvest/harvest_beasts.js + harvest_beasts.json (Mirrormere's
  MereBeasts copied: crows in flocks over the stubble, every third flock already calm; swarms of harvest mice in the wheat
  and corn, made ahead from creatures2's swarm; the Chalk Mare on her skyline at places.mare, great, leash 70, calmed in
  the world for 3 calmings' XP; all animals set free when the great altar is lit); harvest_stage.js (mere_stage.js copied,
  + gateStage: the stage laid in the uncut field, facing the great altar); harvest_fight.js (MereFight copied: random
  snarl encounters; six scarecrow husks (four on Phone) standing in other fields, creeping toward her only while the
  camera is off them, a fight when one reaches 6 m; the Gleaner standing in the uncut field, turning at level 12 within
  40 m: "How hard?" Easy/Medium/Hard/Crazy capped by Journey.ceiling, recorded with Journey.beat; Not yet = it stands
  still again). harvest_play.js wires both (in ?test only with &creatures / &fights); harvest_lessons.json: lessons for
  the animals, Poppy Sleep, the Mare, the scarecrows, the scarecrow fight (staged), the Gleaner (waits, fight, lost);
  harvest_levels.json asks.gleaner = true; harvest_growth.js: lighting the great altar frees the animals, quickLevel
  counts the Gleaner beaten (tests only).
- Calls he can overrule (page): all scarecrows fall when the Gleaner is cut loose or the great altar is lit; random
  encounters are snarls only; Poppy Sleep calms a crow or a swarm at once (not the Mare); bar 12 left at 190 XP though
  fights now add XP.
- Checks (node): rules_test 50/50, play_test 85/85, land_node 80/80, fight_page_test (new) 43/43, playtest --check
  136/136. Page 24.5 MB. Browser runs queued under the lock: fights_page.py laptop/phone (new), places.py laptop,
  play.py laptop/phone (both now take the setting as an argument; play.py marks the Gleaner beaten before lighting).
- Wave 2, second helper (carry-on after the restart, 22:38): the first helper's browser runs got this far: smoke.py
  laptop+phone+ultra pass (20:38); fights_page.py laptop 14/14 (22:21, on the build after the 21:38 fix) and phone 16/16
  (22:08, earlier build); places.py laptop was cut off at the 11-minute limit; play.py not run yet. Pictures looked at:
  the random fight, the "How hard?" card and the Gleaner fight read well. The boss's line under its name said "The gate
  boss" (Mirrormere's words; Harvest has no gate of three): now "The great beastie · Medium". places.py now takes a part
  ('1/3' = every third spot from the first) so each run stays under ten minutes.
- 23:51: places.py laptop passes (20 spots, all readable, every witch on the ground; the ford knee deep, -0.43 m) and
  play.py laptop and phone pass (camp altar set, the rite solved with the real buttons, Thistledown learned, Harvest Moon
  brightens 85 -> 107, level 12, the great altar asks the Gleaner, lit -> 13, the end card, Sail writes the journey to
  the Stormwall; no page errors). play.py now steps undrawn between pictures (drive.py Mere.quick, S.noDraw) and lets
  the real clock run while the great altar lights (its candles wait 0.65 s each), so a run takes about a minute.
  places.py now settles 7 frames (the prompt refreshes every 6: "Begin the rite" had lingered on the windmill picture).
  Wrapper for the lock: /home/claude/work/harvest/scripts/locked.sh <seconds needed> <test> <args>.
- 00:06 (Dec 15): fights_page.py phone 16/16 on the current build (random snarl fight, "How hard?", Medium won, the great
  altar stops asking, every scarecrow fallen, no page errors). Node checks re-run: rules 50/50, play 85/85, land 80/80,
  fight page 43/43, play testers 136/136 targets. Page 24.5 MB. Not re-run: places.py at Phone (smoke at Phone passed),
  fights_page.py laptop on the very last build (only the boss's line changed since its 14/14 at 22:21).
  Done: wave 2 (A) and (B). Nothing of this helper's is left running.
