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
