# Item models 01 to 17: the scripts

These scripts turn Christopher's pictures in `assets/2d/item-art-01-17/` into 3D game models in
`assets/3d/items-01-17/`. In plain words, each item goes through the same five steps:

1. **Cut it out.** The picture's black background is removed (`cutout.py`). Big openings, like the
   middle of a ring, stay open. The flame glow on the candles fades softly.
2. **Sculpt it in fine detail.** The item is split into its real parts (blade, guard, grip, leaf, candle,
   rope ...). Each part gets its true shape: a flat wedge for a blade, a round turned shape for a grip
   or a candle, a curved shell for leaves, a cord for rope. The sculpt has 2 to 4 million triangles.
3. **Paint it from the picture.** Every point the picture can see takes its colour from the picture.
   Points the picture can't see (the back) copy a seen point of the same part, so there are no smears.
   Fine relief (bark, wraps, drips, leaf veins, engraving) is raised from the picture's own light and dark.
4. **Make the game model.** Each part is thinned to a small mesh (about 6,000 triangles for a single
   piece, about 12,000 for a group). The sculpt's colour and its fine surface are baked into two
   1024 px pictures (colour and "normal map").
5. **Save and check.** A GLB file (the same kind as his older items), a proof sheet and a phone viewer.

## Files

| File | What it does |
| --- | --- |
| `lib17.py` | The shared tools: part builders, painting from the picture, thinning, baking, GLB writing. |
| `cutout.py` | Cuts a picture out of its black background. |
| `item01_bog_oak_knife.py`, `item12_oakleaf_ring.py`, `item16_drip_candles.py` | One script per item: how its picture was read and which parts it has. |
| `render.py` | Draws a model from set angles with headless Chrome and three.js (the viewer's engine). |
| `make_manifest.py` | Writes `manifest.json` (sizes, origins, triangle counts; all sizes are proposals). |
| `make_sheet.py` | Makes the proof sheet: his picture beside the model, then five more views. |
| `build_viewer.py`, `viewer_template.html` | Packs the viewer, three.js and the models into one HTML file that works offline. |
| `montage.py` | Puts check pictures side by side. |

## Run them

```
pip install --break-system-packages trimesh fast-simplification xatlas pygltflib   # once
cd tools/items_01_17
python3 item01_bog_oak_knife.py          # about 15 seconds each
python3 item12_oakleaf_ring.py
python3 item16_drip_candles.py
python3 make_manifest.py
python3 -I make_sheet.py ../../assets/3d/items-01-17/pilot-sheet.jpg 01-bog-oak-knife 12-oakleaf-ring 16-drip-candles-in-lilac-wax
python3 build_viewer.py ../../assets/3d/items-01-17/items-viewer-pilot.html
```

The item scripts save their numbers to `/home/claude/work/items17/<id>.json`, which `make_manifest.py`
reads. The million-triangle sculpts are never saved in the repo; only their triangle counts are kept.
three.js is read from his Cast of Five repo (`lib/three`), read only.
