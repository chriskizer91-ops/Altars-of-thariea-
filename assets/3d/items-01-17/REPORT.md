# New item models, stage 1 (pilot): report

Made Dec 7, 2026, with Opus 5.5 at high effort, as Christopher approved ("Yes, Opus 5.5 set to effort high to model
these new items."). Written by the helper that built them; saved here by the coordinator, whose own check is at the end.

There are three pilot items, one of each kind: the Bog Oak Knife (a held blade), the Oakleaf Ring (a worn loop) and the
Drip Candles in Lilac Wax (an altar group). The other fourteen follow in stage 2.

## What was made

| Item | Sculpt | Game model | File | Size (proposal) | Origin |
|---|---|---|---|---|---|
| Bog Oak Knife | 2,234,582 triangles | 5,804 | 1,018 KB | 31 cm from tip to pommel. 9.6 cm across the guard. 3.9 cm deep. | Middle of the grip (this is the grip point, 0,0,0). Blade points up (+Y). The flat of the blade faces +Z and the cutting edge faces +X. |
| Oakleaf Ring | 2,756,228 | 7,394 | 1,181 KB | 17.5 mm across the inside, about a US size 7. 2.3 cm deep with the acorn. 1.1 cm tall. | Centre of the loop. The ring lies flat, so the finger goes along Y. The acorn faces +Z. |
| Drip Candles in Lilac Wax | 3,671,364 | 12,168 | 1,469 KB | The tall candle is 20 cm of wax. The group covers about 17 x 19 cm of the altar and is 24 cm to the top of the flame. | Centre of the footprint, standing on the altar top (y = 0). The bow and charm face +Z. |

All the files are in `assets/3d/items-01-17/`:
- **Game models:** `01-Worn-pieces/01-bog-oak-knife.glb`, `01-Worn-pieces/12-oakleaf-ring.glb` and
  `02-Home-altar/16-drip-candles-in-lilac-wax.glb`. They are GLB files like his older items: one mesh each, with a
  1024 px colour picture and a 1024 px normal map. The candle flames glow.
- **`manifest.json`:** names, groups, files, triangle counts, sizes, bounds and origins. It also has the knife's grip
  point and tip. Every size is marked "proposal": true.
- **`cutouts/`:** the three pictures with see-through backgrounds. Checked by eye on green: no holes and no halos. The
  middle of the ring stays open. The flame glow fades softly instead of leaving a dark ring.
- **`pilot-sheet.jpg`** (1080 x 3038 px): for each item, his picture beside the game model from the same angle. Below
  that are front, right side, back, top and three-quarter views, then the triangle counts, file size and size.
- **`items-viewer-pilot.html`** (6.2 MB, one file, works offline):
  - It uses his viewer's look. Chips pick Blades, Worn or Altar, and you turn the model with a finger or mouse. The
    name and real size are at the top.
  - Tested in Chrome at the Pixel 7a's size (412 x 915) with the network blocked. All three items load with no errors.
  - `viewer-phone-pilot.png` is the screenshot from that test.
- **Scripts:** in `tools/items_01_17/`, with a plain-words `README.md`. They are `lib17.py` (shared tools), `cutout.py`,
  one script per item, `render.py`, `make_manifest.py`, `make_sheet.py`, `build_viewer.py` with `viewer_template.html`,
  and `montage.py`. Each item rebuilds in 10 to 16 seconds.
- **Scratch:** the million-triangle sculpts live only in memory and in `/home/claude/work/items17/`; only their triangle
  counts are kept.

## How each picture was read

**Bog Oak Knife.** The picture was turned upright (35.6 degrees), then each part built:
- **Blade:** a flat-ground wedge. It is sharp along the right edge and along the clipped top-left edge, has a rounded
  5 mm spine on the lower left, and gets thinner toward the tip. The moon and cattails are cut into it.
- **Guard:** the gold cross-guard with its curled horns, a rounded bar about 1 cm thick. The faceted eight-sided gem and
  its gold ring are on both faces.
- **Collar, grip, band and pommel:** turned round the grip's own centre line, each exactly as wide as the picture shows
  it, row by row. The bark grain and the crossing cloth wraps are raised from the picture. The pommel is eight-sided
  with the moth raised.

**Oakleaf Ring.**
- **Angle and size:** the view is 27.8 degrees from above. Both the angle and the ring's size come from fitting an
  ellipse to the edge of the hole, which fits to within 1.5 px.
- **Band:** a closed loop with a rounded-rectangle cross-section.
- **Leaf wreath:** a curved shell outside the band. Its outline is read straight off the picture wherever the picture
  looks at it squarely.
- **Heart frame:** a curved plate in front of the band, slightly left of centre as painted.
- **Acorn:** a scaled cap, a faceted amber nut and a curled stem.
- **Small pieces:** two purple cords wound round the band, and five buds on stems.

**Drip Candles.**
- **Angle:** seen from 13.5 degrees above, worked out from the ellipses of the candle tops.
- **Candles:** three pillar candles, each turned round its own axis and joined at the foot by pooled wax. Each has a
  rounded rim, a melted dish, a wick and a glowing flame whose shape is read row by row from the picture. Drips and
  facets are raised from the picture's light and dark.
- **Rope:** a two-strand rope runs round all three. Its tilt is fitted to where the picture shows it.
- **Front pieces:** the bow, the lilac sprig and the crescent charm on its two little rings are shaped plates on the front.

## What still doesn't match (honest list)

**Knife**
- It looks like a line from the side. That is true to a knife with a 5 mm spine.
- The picture is a three-quarter painting, but it was treated as straight-on. So the pommel's painted end face became a
  bevelled end.
- The grip is about 3.5 cm thick, as painted, which is chunky for a real knife.

**Ring**
- The picture clearly shows only about a quarter of the wreath. Past 70 degrees round the side, and all round the back,
  the leaves are copies of the best-seen right-hand leaves (mirrored on the left side).
- The back leaves are drawn lower so they only peek over the far rim, as painted.
- A few thin leaf tips stick out like spikes.
- The acorn and frame stand well forward of the band and reach about 4 mm below it, as painted. On a finger, that would
  touch the next finger.
- The purple wraps are round cords, but the picture shows flatter bands.

**Candles**
- The painting isn't one consistent viewpoint. When the tops match, the feet of the tall and middle candles sit about
  30 px (about 7 mm) off from the picture.
- The backs and hidden sides copy seen stretches of the same wax. From behind you can see panel seams and repeated rows
  of drips.
- The rope looks darker from behind.
- The bow, sprig and charm are plates 1.5 to 3 mm thick, so they look thin from the side.
- 12,168 triangles is slightly over the "about 12,000" aim.

**File size**
- Each file is 1.0 to 1.5 MB, mostly the normal map. Seventeen of these would make a viewer of about 30 MB.

## Time per item (clock times from the files)

- Knife: about 18 minutes, including building the shared tools.
- Ring: about 11 minutes.
- Candles: about 10 minutes, plus about 5 minutes later for the soft flame glow in the cutout.
- Sheet, viewer and checks: about 10 minutes.

## What changes for the other fourteen

1. **Smaller files.** Save the normal map at JPEG quality 80, or at 512 px for the small worn pieces. That should make
   each file about 0.5 to 0.8 MB and the full viewer about 15 MB.
2. **Reuse what worked.** The acorn and sea-glass knives use the knife script almost unchanged. The First Crescent and
   both scythes use the same wedge blade and turned grip. The bangles use the ring's hole-ellipse fit and its band. The
   bell is a turned shape. The necklaces are a cord loop with a hanging pendant. The three altar groups are separate
   pieces placed as pictured.
3. **Smoother hidden sides.** Blend the copies across the seams, and choose the copied stretch so drips stay near the rim.
4. **An end-on view for blades** on the sheet, because the side view of a knife is just a line.
5. **First Crescent pommel.** Build the star from `Modeling-detail/04-First-Crescent-double-pentagram.png` as a raised
   ten-pointed double pentagram on the pommel. That reading of the detail picture is Claude's, not yet Christopher's.
6. **Kore's scythes**, sized for a 1.7 m witch, as proposals: Reaper's Scythe a full scythe about 1.5 m long; Frost
   Scythe, whose picture has a short wrapped grip, a hand scythe about 60 to 70 cm long.

## What was used

- Already installed: python3 with numpy, scipy, scikit-image, Pillow and OpenCV.
- Installed with pip: trimesh, fast-simplification, xatlas, pygltflib and manifold3d. These need reinstalling after a
  machine restart.
- For checking: headless Chrome with three.js, read from his Cast of Five repo's `lib/three`.
- No Blender. His other repos were only read.

## The coordinator's check (Dec 7, 2026)

- Looked at `pilot-sheet.jpg` and `viewer-phone-pilot.png` at full size: each model is plainly the item in his picture,
  from the picture's own angle and from the other sides.
- Opened `items-viewer-pilot.html` in a phone-shaped window: no page errors, no requests to the internet; the screen
  shows the name, the size, three chips and two arrows.
- His Cast of Five repo: no changed files.
- Not re-measured: the triangle counts and sizes. Those are the helper's numbers.
- All sizes and origins are proposals until Christopher confirms them.
