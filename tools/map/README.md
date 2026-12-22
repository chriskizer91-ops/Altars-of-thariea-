# The lands on Christopher's Tidemark map

Christopher, Dec 21, 2026: "I want that to be the source of Truth ... we have to make the game fit the map". One pass per land:

1. `xvfb-run -a node sample_map.mjs <land>` (with tools/headless/page.mjs beside it, and node packages gl, jsdom, @napi-rs/canvas):
   opens Aethermoor-Tidemark.html from the thariea-system-maps repo and samples its own ground, water and kinds of ground
   over the land's frame (one third size), into the folder `MAP_RAW`.
2. `python3 -I tools/map/cut_map.py <land>`: writes the land's `*_data.js` again (heights, kinds, water, plus the fine
   ground), and `*_far.js` (the land round it). Nothing moves sideways: the map already has this game's places at these spots.
3. The land's world class extends `mapWorld(RegionWorld)`, its far land is `MapFarLand`, its place's `terrain` is
   `mapTerrain(...)` (all in game/shared/mapland.js). Its own invented cliffs, shingle and stacks go.
4. Its places are found again from the new ground, near the map's own spots; then its node checks, and
   `tools/headless/walk.mjs` walks it from the start to the great altar in the real page.
