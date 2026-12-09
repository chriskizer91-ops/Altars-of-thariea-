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
