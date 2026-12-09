# Candles job: notes (keep up to date; the machine can restart)

Brief: single, pair, remade group of three from his "Drip candles in lilac wax" picture, same method as
tools/items_01_17/item16_drip_candles.py. Write only in assets/3d/candles/, tools/candles/, /home/claude/work/candles-model/.
No git. Do not touch game/, tests/, build/, tools/home-isle/, assets/3d/items-01-17/.

## Found
- Old group GLB: one mesh, one material; emissive texture = colour x flame mask. Flames are not separate parts.
- Baked colour already matches the picture's wax: picture wax mean RGB 139,82,119 (median lum 103);
  texture wax mean 132,79,115 (median lum 101). So the darkness is mostly NOT the bake.
- Page (game/shared/items3d.js + tools/home-isle/slim_items.py): packs only meshes[0].primitives[0], colour map and
  normal map; DROPS the emissive texture. normalScale set (1,1) with no tangents; three's GLTFLoader flips y to -1
  in that case (GLTFLoader.js line ~3470), so the page shows the normal map's green upside down.
- Page lights: ACES 1.15, moon DirectionalLight #aab0ff 1.6, Hemisphere #6a58c0/#203a20 1.1. No candle light.
- Page scales ground candles by CANDLE_RING.scale = 1.5 (group 24 cm -> 36 cm); the code-built single is
  0.34 m tall x 1.5 = 51 cm. So the drip group also looks small beside them.
- Painted colour includes the painting's own light and shadow (dark left/back): counted twice under game light.
- item16 build() calls save_cutout into assets/3d/items-01-17/cutouts: must NOT call it; copy the build into tools/candles.

## Plan / choices (proposals)
- Single = tall candle (biggest, heaviest drips, reads from metres). Pair = tall + middle. Group = all three, shape kept.
- Paint all in the full group context (same occlusion as the picture), then pick parts for each model.
- Separate nodes: "wax" (body) + "flame_<name>" per flame; glow map (emissive) on wax for melted top.
- Scale: 20 cm of wax for the tall candle (same as the old group). Great altar: x3 proposal.

## Done
- (nothing yet)

## Next
- write tools/candles/candles.py
- [done] candles.py runs (25 s): one 3,946 tris / 340 KB, two 7,604 / 559 KB, three 12,168 / 724 KB; sculpts 1.29M / 2.58M / 4.49M.
- render_candles.py: playwright route handler gets (route, request): use *_a (fixed). Use timeout and small jobs.
- FOUND: item16's fold (mirror copies) looks bad on a lone candle: kaleidoscope diamonds, orange streak, block seams
  on the tall candle's lower front (hidden behind the short candle in the picture). FOLD_MIN_W=110 made it worse (patchwork).
- NEXT (doing): "quilt" step in candles.py: hidden candle sides copy seen wax by shifted tiles (no mirroring), drip zone
  keeps depth below rim, foot keeps height, body free; blended 4 deg / 12 px feathers; continue neighbour tile when possible.
- [done] quilt v1 works (no kaleidoscope). Left: dark bars at body tile edges (donors include rope shadow), an orange
  patch on the tall (the short candle's flame glow painted on it), drips cut at zone lines.
- NEXT (doing): clean donor mask (14 px away from rope/bow/sprig/charm, no flame-glow spill); two wax variants:
  "group" (keeps seen paint as is) and "bare" (single, pair: also repaint near-rope shadow and spill); body donors may
  come from 150 px below a rim down to the foot zone.
- [done] quilt v2 (clean donors + group/bare variants): single reads as drippy faceted candle all round. Good.
- NEXT: build all three into assets/3d/candles, render, check pair+group; then brightness test (page light), sheet, manifest, report.
- FOUND (numbers): wax median brightness (0-255) in the 'pic' view, group model: picture 103. Viewer light: old 76,
  new 96. Page dusk light: old 37, new 46. Normal-map flip changes <1. => main cause is the page's dim blue dusk light
  with no candle light; the model's lift helps +24% but cannot reach the picture alone.
- NEXT (doing): bake the flames' own warm light into the glow (emissive) picture per model (own flame: through-wax
  glow falling off with distance; other flames: facing light), calibrate so page-light median ~95-100.
- [done] candlelight baked into glow picture: CANDLELIGHT=1.8, tint (1,.88,.78), D0=260 px; rope and bow get facing light;
  flame emissiveStrength 1.5. Final build: one 3,946 tris 365 KB; two 7,604 / 581 KB; three 12,168 / 761 KB.
- NEXT: brightness numbers for final files; make_sheet.py (candles-sheet.jpg); manifest.json; REPORT.md.
- [done] make_sheet.py -> assets/3d/candles/candles-sheet.jpg (1080 x 5941, ~750 KB), checked by eye.
- brightness (wax median, 0-255): picture 103; page today old 37 / new group 46; page with glow: one 81, two 91, three 103;
  viewer light: old 76, new one 116, two 120, three 128.
- NEXT: make_manifest.py, REPORT.md, final check of GLB nodes.
- [done] make_manifest.py, measure_brightness.py (reproduces brightness.json), 3 m phone-view row in sheet (6461 px tall).
- Run order: candles.py -> make_manifest.py -> measure_brightness.py -> make_sheet.py
- NEXT: REPORT.md in assets/3d/candles, then hand back.
- REPORT.md write was refused by the tool (subagent rule): its whole text goes in the final hand-back message instead.
- [done] all deliverables. Nothing left except hand-back.
