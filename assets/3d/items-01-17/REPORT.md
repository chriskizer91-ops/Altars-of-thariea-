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

---

# New item models, stage 2: all seventeen (Dec 7, 2026)

Written by the same helper (Opus 5.5, high effort); saved here by the coordinator, whose check is at the end.

## What was delivered (all in `assets/3d/items-01-17/`)

- **17 GLB files:** `01-Worn-pieces/` items 01 to 12, `02-Home-altar/` items 13 to 17. The three pilots were rebuilt
  the same way as the rest (smaller files, smoother hidden sides) and look the same as before.
- **`manifest.json`:** all 17, each with sculpt and game triangle counts, KB, size, bounds, an origin note, the angle of
  his picture, and a grip point for the blades. Every size is marked "proposal": true.
- **`cutouts/`:** 17 cut-out pictures.
- **`items-sheet-1.jpg`, `-2.jpg`, `-3.jpg`:** his picture beside the model from the same angle, then front, side, back,
  top and three-quarter views, with the numbers. Blades get an end-on view from the tip in place of "top".
- **`items-viewer.html`:** 15.1 MB, one self-contained file, all 17, chips for Blades (6), Worn (6) and Altar (5).
  Tested offline at the Pixel 7a's size: no errors. `viewer-phone.png` is the screenshot.
- **`sculpt-size-test.jpg`:** Christopher's test (below).
- Kept as they were: `pilot-sheet.jpg` and `items-viewer-pilot.html`.

## Numbers per item

| Item | Sculpt triangles | Game triangles | KB | Size (proposal) |
|---|---:|---:|---:|---|
| 01 Bog Oak Knife | 2,234,582 | 5,804 | 640 | 31 cm |
| 02 Acorn Knife | 2,224,576 | 5,458 | 621 | 30 cm |
| 03 Sea-Glass Knife | 2,254,886 | 5,154 | 559 | 30 cm |
| 04 First Crescent | 1,974,582 | 4,960 | 613 | 43 cm one-hand sickle, 19.5 cm blade |
| 05 Reaper's Scythe | 2,408,636 | 4,994 | 616 | 1.5 m |
| 06 Frost Scythe | 2,448,234 | 4,644 | 590 | 65 cm hand scythe |
| 07 Eel-Skin Cord | 1,329,008 | 4,698 | 373 | bangle, 65 mm inside |
| 08 Astrolabe Bangle | 1,833,036 | 4,601 | 434 | bangle, 65 mm inside |
| 09 Hoarfrost Bell | 1,366,296 | 5,230 | 482 | 3.5 cm mouth, 8 cm with cord |
| 10 Reed Necklace | 1,444,880 | 5,334 | 468 | loop 12 cm inside, pendant hangs 6.5 cm |
| 11 Gull-Wing Necklace | 2,608,962 | 5,268 | 585 | loop about 14 cm, wings 9 cm |
| 12 Oakleaf Ring | 2,756,228 | 7,394 | 585 | 17.5 mm inside (about US size 7) |
| 13 Little Crescent Knives | 3,517,072 | 6,132 | 699 | 3 knives of 17 cm; covers about 15 x 21 cm |
| 14 Brass Crescents | 3,234,762 | 2,498 | 459 | 11, 7 and 5 cm, 6 mm thick |
| 15 Briar Crowns | 1,284,286 | 7,610 | 785 | about 28 cm across with thorns |
| 16 Drip Candles | 3,671,364 | 12,168 | 795 | 20 cm tall candle; group about 17 x 19 x 24 cm |
| 17 Lilac Blossom | 3,677,770 | 6,498 | 865 | 30 cm sprig |

- **Totals:** 10.2 MB of GLBs and a 15.1 MB viewer. Every sculpt is over 1 million triangles (1.28 to 3.68 million).
- **Textures:** colour 1024 px at JPEG quality 85. Normal map at JPEG quality 80: 1024 px for blades, 512 px for the
  small worn pieces, 768 px for the candles and lilac.
- **Origins:** blades at the grip, blade pointing up (+Y); the Reaper's Scythe's origin is the lower hand on the staff.
  Bangles and ring centred on the loop, lying flat. Bell at the top of its cord loop. Necklaces as worn, pendant at the
  front (+Z). Altar pieces resting on y = 0: items 13, 14 and 17 lie flat, so his picture is their view from above; the
  candles stand; the crown lies flat.

## The changes asked for

1. **Smaller files:** done.
2. **Pilot scripts reused:** what worked became `kit.py` (turned parts, shaped plates, bands, loops, sleeves, curved
   shells, hanging pendants). `ellfit.py` reads the viewing angle from a loop's opening.
3. **Smoother hidden sides:** colour and relief are blended across the seams. On the candles, drips are copied only near
   the rim; the plain wax body and the foot copy the longest stretch the picture shows, mirrored.
4. **End-on view for blades:** on the sheets.
5. **First Crescent pommel:** a raised ten-pointed star made of two pentagrams. **This is Claude's reading of
   `Modeling-detail/04-First-Crescent-double-pentagram.png`, not yet confirmed by Christopher.** His painting shows a
   layered star with fewer points, so from his picture's angle the pommel outline differs.
6. **Scythes, necklaces, altar groups:** Reaper's Scythe 1.5 m; Frost Scythe a 65 cm hand scythe (its painted grip is
   only about 28 cm). Necklace loops sized for a neck. Altar pieces stand or lie as pictured. All proposals.

## What still doesn't match (honest list per item)

Only one side of each item is painted; the three-quarter views, backs and sides are worked out.

- **All items:** the viewer's warm light makes pale silver, ice and white areas look a little tan beside his pictures.
  The shipped GLBs were rebuilt after one last fix to the flat-piece builder, and all 17 sheets re-checked.
- **01 Bog Oak Knife:** as the pilot. The grip is chunky, as painted.
- **02 Acorn Knife:** the blade reads a little more tan than his lilac-grey. The root guard is round cords, flat-ish
  from the side.
- **03 Sea-Glass Knife:** the glass is painted on, not see-through. The rope wraps are raised relief, not separate
  cords. The driftwood grip looks darker than in his picture.
- **04 First Crescent:** the pommel star (above). The blade reads more golden than his pale silver.
- **05 Reaper's Scythe:** the wheat, bow and ribbon tails are a shaped plate, thin from the side. The staff is about
  6 cm thick, as painted.
- **06 Frost Scythe:** the three fur wraps are rings; the picture shows them spiralling. The ice crystals are one
  faceted plate.
- **07 Eel-Skin Cord:** the braid is raised relief on a round cord, not separate strands. The bronze bands are plain
  sleeves with painted rivets. The eel knot is a rounded plate.
- **08 Astrolabe Bangle:** his painting draws the near side taller than the far side; the front was matched, so the far
  rim stands higher than painted. A few streaks remain on the inside face.
- **09 Hoarfrost Bell:** the icicles are 28 even cones all round; his picture shows bigger crystal clusters at the
  front. The bell reads less frosty-white.
- **10 Reed Necklace:** the braid looks softer than his crisp strands. The leaves are one plate at the front.
- **11 Gull-Wing Necklace:** the rope loop sits on a tilted plane, a straight slant from the side. One pale patch where
  the rope passes behind the bail.
- **12 Oakleaf Ring:** as the pilot.
- **13 Little Crescent Knives:** the knives lie flat, each tipped 6 degrees. The first knife's charm is a lumpy plate.
- **14 Brass Crescents:** flat plates with bevels; from the side each is a 6 mm slab.
- **15 Briar Crowns:** one thick round loop with the woven stems raised in relief, not separate branches. Thorns are
  real cones; the back half carries mirrored copies. The left blossoms sit slightly low. Looks a little flatter than
  his oval.
- **16 Drip Candles:** as the pilot; some kaleidoscope pattern remains on the tall candle's lower back.
- **17 Lilac Blossom:** the flower head is a mound with florets raised from the picture, not separate florets. Leaves
  are thin plates. 865 KB, just over the aim.

## Time

Stage 2 ran about 37 minutes: 2 to 6 minutes of the helper's work per item, about 5 for the sculpt-size test, then a
4-minute rebuild of all 17 and about 5 minutes for the sheets and viewer. Each item builds in 8 to 17 seconds of
computer time, under 1 GB of memory.

## Sculpt-size test (Christopher's question)

"I had a highly detailed car model that was only 1.2 million triangles I wonder if you could get it to look just as good
with like a 100k-300k model baked onto the 5k-10k model."

**Method.** The Bog Oak Knife and the Oakleaf Ring were each sculpted at three sizes with the same scripts, only fewer
points along every direction. All three were baked onto the same game model with the same 1024 px maps. The test files
are in the scratch folder and are not shipped.

| Build | Sculpt triangles | Build time | Peak memory | Detail map vs full | Colour vs full |
|---|---:|---:|---:|---|---|
| Knife, full | 2,234,582 | 13.9 s | 923 MB | (reference) | (reference) |
| Knife, 300k | 301,012 | 5.0 s | 585 MB | 4.9 degrees on average; 26.9% of pixels off by more than 5 | 6.4 levels on average |
| Knife, 100k | 100,870 | 4.4 s | 551 MB | 7.7 degrees; 39.8% over 5 | 9.9 levels |
| Ring, full | 2,756,228 | 18.1 s | 994 MB | (reference) | (reference) |
| Ring, 300k | 307,260 | 3.7 s | 458 MB | 7.7 degrees; 46.5% over 5 | 15.5 levels |
| Ring, 100k | 103,440 | 3.4 s | 425 MB | 10.5 degrees; 60.2% over 5 | 23.5 levels |

**What the sheet shows:**
- From his picture's angle in normal light, the three versions of each item look almost the same.
- In close-ups lit from the side: at **300k** edges are slightly softer (the knife's engraved moon and cattails, the
  acorn's scales, the leaf veins); you notice it only side by side. At **100k** detail is visibly lost: the engraving's
  edges blur, the acorn cap's scales fade, the leaf's fine veins mostly go. The knife grip's wraps survive at every size.
- Colour blurs too, because in this method the paint is stored on the sculpt's points.
- **A variant not yet tested:** bake the colour straight from his picture and use the sculpt only for surface detail.
  Then about 300k would very likely match the full sculpt for both.

**Where an item's time goes:** working out the picture (the parts, the viewing angle, which edges are sharp, the hidden
sides, checking the views), not the sculpt's size. The million-triangle sculpt costs 10 to 15 seconds of computer time
and about 0.5 GB more memory than a 300k one.

This was a test for Christopher to look at. Every shipped model follows his standing rule of a million or more.

## Scripts (`tools/items_01_17/`, README updated)

One script per item (`item01_...` to `item17_...`); shared `kit.py`, `lib17.py`, `ellfit.py`; `check.py`, `run_all.sh`
(rebuilds all 17 and the manifest in about 4 minutes), `make_manifest.py`, `make_sheet.py`, `build_viewer.py`; the test:
`sculpt_size_test.py`, `make_size_sheet.py`; `render.py` (close-ups and side lighting).

## The coordinator's check of stage 2 (Dec 7, 2026)

- Looked at all three sheets and the sculpt-size test. All seventeen are plainly the items in his pictures. The
  weakest three, to my eye: the **Eel-Skin Cord** (its braid is smeared where his is crisp), the **Hoarfrost Bell** (a
  row of big even teeth where his has small frosty icicles) and the **Briar Crowns** (thinner and less woven than
  painted). The First Crescent's pommel star differs from the painting, pending his word on the detail picture.
- Opened `items-viewer.html` in a phone-shaped window: no page errors, no requests to the internet.
- 17 GLBs and 17 manifest entries counted. His Cast of Five repo: no changed files.
- Not re-measured: triangle counts, sizes and the test's numbers. Those are the helper's.
- My guess before the test was that 300k would show no difference. The test shows a small softening at 300k in
  close-up, and softer colour, so that guess was a little too rosy.
