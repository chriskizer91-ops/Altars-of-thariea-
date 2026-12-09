# Drip candles in lilac wax: one, two and three (December 9, 2026)

Written by the Opus 5.5 helper (high effort) that made them; saved here by the coordinator, whose own check is at the
end. Christopher's words: "I think we should send. A rebuild modeling script for the other candles. ... They look low
detailed." and "You just make the 3D model, larger for the great altars, so the drip candle becomes a bigger drip
candle on the greater altar. So it's the same 3D model rendered at 2 different sizes".

Made from his picture `assets/2d/item-art-01-17/02-Home-altar/16-drip-candles-in-lilac-wax.png`, by the same method as
his group model (`tools/items_01_17/item16_drip_candles.py`, reused, not changed). Proof picture: `candles-sheet.jpg`
(1080 x 6461 px, for a phone). Everything here is a proposal until he says yes.

## What was made

| | One candle | Two candles | Three candles |
|---|---|---|---|
| File | `drip-candle-1.glb` | `drip-candles-2.glb` | `drip-candles-3.glb` |
| From his picture | the tall candle (back left) | the tall and the middle candle | all three |
| Rope, bow, sprig, charm | none: bare wax | the two-strand rope only | all of it, as painted |
| Sculpt | 1,290,400 triangles | 2,581,600 | 4,490,884 |
| Game model | 3,946 triangles | 7,604 | 12,168 |
| of which flames | 288 (one flame) | 576 (two) | 864 (three) |
| File size | 365 KB | 581 KB | 761 KB |
| Height to flame tip | 24.2 cm | 24.2 cm | 24.2 cm |
| Width x depth | 10.3 x 11.1 cm | 16.5 x 12.7 cm | 16.7 x 18.8 cm |
| Great altar (x3) | 72.5 cm | 72.5 cm | 72.5 cm |

- **Wax heights:** tall 20.0 cm, middle 15.8 cm, short 12.2 cm. The tall one is 20 cm, as in the group model.
- **Pictures in each file:** a 1024 px colour picture, a 768 px normal map (as the group has) and a 512 px glow picture.
- **Limits:** all three files are under 900 KB, and each is inside its triangle budget.
- **Manifest:** `manifest.json` has the same form as `items-01-17/manifest.json`. Every size in it is marked as a
  proposal.

**Why the tall candle for the single.** It is the biggest and has the heaviest drips, so alone on an altar it reads
best from a few metres away. Its whole top half is painted clearly in his picture.

**Why the tall and the middle for the pair.** They stand side by side in his picture, and both flames show from the
front. Their heights are clearly different: 20.0 and 15.8 cm. The short one stays for the three.

**The three: shape kept.** Its game model has the same shape and size as before (12,168 triangles, 16.7 x 24.2 x 18.8
cm). What changed: it is painted the new way behind (see below); its hidden rope copies the rope's tan colour; its wax
is brighter, and it has a glow picture; each flame is its own part; the sculpt is finer (4.49 million triangles, where
it was 3.67 million).

## How each one was made, in plain words

1. **Sculpt.** The whole group is sculpted exactly as his group model reads the picture: three turned candles, drips
   raised from the picture's light and dark, wicks, flames read row by row, the rope, the bow, the sprig and the
   crescent charm. It is only finer, so one candle alone is over a million triangles.
2. **Paint.** Everything is painted from the picture with all three standing as painted, so what hides what matches the
   picture. Then each model keeps only its own parts.
3. **The hidden sides.** His picture shows only the front of each candle, and the short candle hides the tall candle's
   lower front. Hidden wax now copies seen wax in shifted tiles, never mirrored. Drips are copied from the same depth
   below a rim, so they still hang from the rim. The foot is copied from the same height above the altar. Only clean wax
   is copied: never wax next to the rope, bow or charm, and never the glow one candle's flame throws on another. (The
   group method mirrored narrow strips. On a candle standing alone that made a kaleidoscope of diamonds; the tiles fix
   it.)
4. **Bake.** Each model is thinned to its game model. Its colour, surface detail and glow are baked into the three
   pictures.

## Why the group looked dark in the game

"Wax brightness" is the middle brightness of the wax, from 0 (black) to 255 (white).

| | Wax brightness |
|---|---|
| His picture | 103 |
| Old group, in the page's dusk light, as the page shows it today | 37 |
| New group, same page, as today | 46 |
| New group, page shows the glow picture | 103 |
| New one candle / two candles, page shows the glow picture | 81 / 91 |
| Old group in the item viewer's bright light | 76 |
| New one / two / three in the item viewer's bright light | 116 / 120 / 128 |

- **It is not the baked colour.** The baked wax matches his picture. His picture's wax averages red 139, green 82, blue
  119; the old baked colour picture averages 132, 79, 115.
- **It is not really the normal map.** The page shows the normal map's green upside down. Fixing that changes the wax
  brightness by less than 1 (37.0 against 36.5). It should still be fixed.
- **The real causes are in the page:** the dusk light is dim and blue (a blue moon light and a purple sky light, under
  film-style tone mapping); the page drops the model's glow picture; nothing lights the wax the way the flames light it
  in his picture.
- **One cause was in the model, and it is fixed.** His painting already has shadows painted into the wax, and the game
  shades it again on top. The wax's large painted shadows are now lifted toward his lit lilac. They are only ever
  lifted, by at most 1.8 times, and the fine drips and facets stay.
- **The flames' light is now in the glow picture.** Each candle's own flame shines down through its wax, fading with
  distance. The other flames light the wax that faces them. The melted tops keep the warm glow painted in his picture.
  With the glow shown, the new group in the game's dusk light measures 103, the same as his picture. The single (81) and
  the pair (91) are a little darker, because fewer flames light them.
- **Size is also set by the page.** The page shows ground candles 1.5 times bigger, so the group stands 36 cm tall
  there. The code-built single is 34 cm, which makes it 51 cm on the ground. The new candles will look smaller than the
  old code-built ones unless the page's size changes.

## What the page must do (nothing under `game/` was changed)

Each file is a scene with several parts, not one mesh:
- **`wax`** uses material `wax`: the colour picture, the normal map, and the glow picture as its emissive picture.
- **One node per flame** (`flame_tall`, `flame_middle`, `flame_short`) uses material `flame`, which glows with its own
  colour (emissive strength 1.5).
- **Each flame node's origin is the foot of the flame on the wick**, so scaling the node flickers the flame in place.
  The manifest lists each flame's base and height.

To show them:
- **Packer:** `tools/home-isle/slim_items.py` must read every node and keep the emissive picture, not only
  `meshes[0].primitives[0]`.
- **`items3d.js`:** set `emissiveMap` to the glow picture, with `emissive` white (that alone takes the group from 37 to
  103); set the normal map's `normalScale` to (1, -1), the way three.js's own glTF loader does for models without
  tangents.
- **Flames:** draw each flame with a glowing or unlit material; flicker it by scaling its node about 0.9 to 1.1, and
  swing the wax's `emissiveIntensity` by about 10% in step; add one additive soft halo sprite per flame, about 8 times
  the flame's height (the sheet's 3 m phone view shows that without the halo the flames are only a few pixels across).
- **No extra lights are needed.** The glow is tuned for dusk, so the page may turn it down in daylight.

## What does not match his picture (honest list)

- **The hidden sides are copies.** For the single and the pair, 89% of the tall candle's side is copied wax (87% for
  the middle). In the three it is 86%, 83% and 75%. From behind you can see repeated drips, and where two copied tiles
  meet the wax is a little soft. The single shows the most copied wax, because the short candle hid the tall one's lower
  front in his picture.
- **The lower bodies are drippier than he painted.** To have enough clean wax to copy from, hidden body wax may copy
  wax from as high as 150 px below a rim, where drips hang.
- **Some painted lighting is gone from the single and the pair.** The rope's shadows, and the glow of the short
  candle's flame on the tall candle, are painted out because those things are not there. So the tall candle is not
  identical between the single and the three.
- **Two faults are inherited from the group model.** When the tops match his picture, the feet of the tall and middle
  candles sit about 7 mm off. The bow, sprig and charm are thin plates, so they look like lines from the side.
- **The game models are smooth turned shapes**, 30 to 44 steps round. The drips show in the surface detail, not in the
  outline.
- **The flames are simple turned shapes.** From behind, a flame copies the front's colours, so it looks more orange.
- **The bright item viewer overshoots.** There the wax looks pinker and brighter than his picture (116 to 128 against
  103), because the glow is tuned for the game's dusk.

## Choices he can overrule

- **Which candles:** the single is the tall candle; the pair is the tall and the middle.
- **What each keeps:** the single is bare wax; the pair keeps the rope; the three keeps everything.
- **Size:** the tall candle is 20 cm of wax, 24.2 cm to the flame tip.
- **Great altars:** the same model 3 times bigger, 72.5 cm to the flame tip. If great-altar candles stand on the altar
  top and not on the ground, 2 times may suit better.
- **Brightness:** how strongly the wax glows from its flames (`CANDLELIGHT = 1.8` in `tools/candles/candles.py`), and
  how bright the flames are (1.5).

## Files

- **`assets/3d/candles/`:** `drip-candle-1.glb`, `drip-candles-2.glb`, `drip-candles-3.glb`, `manifest.json`,
  `candles-sheet.jpg`, this report.
- **`tools/candles/`:** `candles.py` (sculpts, paints, bakes and saves all three, about 40 s), `make_manifest.py`,
  `measure_brightness.py`, `render_candles.py` (headless Chrome with three.js, in the page's dusk light or the viewer's
  light), `make_sheet.py`, `NOTES.md`.

Run them in this order: `python3 -I candles.py`, `python3 -I make_manifest.py`, `python3 -I measure_brightness.py`,
`python3 -I make_sheet.py`. The million-triangle sculpts are not saved.

## The coordinator's check (Dec 9, 2026)

- **Opened each file myself and counted:** 3,946, 7,604 and 12,168 triangles; 364, 581 and 761 KB; each has a `wax`
  part and one flame part per candle (`flame_tall`, `flame_middle`, `flame_short`), a glow picture on the wax and on
  the flames, and three pictures inside. These match the report.
- **Looked at the whole sheet** in four parts. The three models read as his candles from the picture's own angle, and
  in the dusk pictures with the glow and halo they are close to his painting's brightness.
- **What I see that differs from his painting:** the single's body is busy with drip shapes from top to foot, where his
  painting has smoother faceted wax lower down; the outline is a straight cylinder with a flared foot, where his
  painting has a heavy lip of wax at the top and a spreading pool at the foot; in the bright viewer light the wax is
  pinker than his lilac.
- **Not proven yet:** these have not been seen in the game page. The "page" pictures are a stand-in scene that copies
  the page's lights; the helper says the moon's direction in it is a guess. The real proof is the candles on an altar in
  the page, which needs the small page changes listed above. Nothing under `game/` was changed.
- **The other repos have no changed files.** The helper's scripts removed one stray saved file from
  `tools/items_01_17/` that should never have been in the repo; nothing else there changed. It also ran one read-only
  git command by mistake, which changed nothing.
- **The helper could not write this file** (a rule for helpers); it handed the text over and it is saved here as given.
