# Item models 01 to 17: the scripts

These scripts turn Christopher's pictures in `assets/2d/item-art-01-17/` into 3D game models in
`assets/3d/items-01-17/`. In plain words, each item goes through the same five steps:

1. **Cut it out.** The picture's black background is removed (`cutout.py`). Big openings, like the
   middle of a ring, stay open. The flame glow on the candles fades softly.
2. **Sculpt it in fine detail.** The item is split into its real parts (blade, guard, grip, leaf, candle,
   rope ...). Each part gets its true shape: a flat wedge for a blade, a round turned shape for a grip
   or a candle, a curved shell for leaves, a cord for rope. The sculpts have 1.2 to 3.7 million triangles.
3. **Paint it from the picture.** Every point the picture can see takes its colour from the picture.
   Points the picture can't see (the back) copy a seen point of the same part, so there are no smears.
   Fine relief (bark, wraps, drips, leaf veins, engraving) is raised from the picture's own light and dark.
4. **Make the game model.** Each part is thinned to a small mesh (about 2,500 to 7,600 triangles,
   12,000 for the candles). The sculpt's colour and its fine surface are baked into two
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
| `kit.py` | Stage 2 shortcuts built from the pilots: turn a picture upright, read widths row by row, turned parts, shaped plates, bands, loops, sleeves, curved shells, hanging pendants, and `finish` (paint, thin, bake, save). |
| `ellfit.py` | Fits an ellipse to a loop's opening, which gives the angle the picture was seen from. |
| `item02_...py` to `item17_...py` | One script per item, each saying in plain words how its picture was read. |
| `check.py` | Quick check of one item: his picture, the model from the same angle, five more views. |
| `run_all.sh` | Rebuilds all seventeen and the manifest (about 4 minutes). |
| `sculpt_size_test.py`, `make_size_sheet.py` | Chris's sculpt-size test: the same game model baked from 2+ million, 300,000 and 100,000 triangle sculpts (`SCULPT_LIN` sets the density). Test builds stay in the scratch folder. |

## Run them

```
pip install --break-system-packages trimesh fast-simplification xatlas pygltflib   # once
cd tools/items_01_17
python3 item01_bog_oak_knife.py          # about 15 seconds each
python3 item12_oakleaf_ring.py
python3 item16_drip_candles.py
python3 make_manifest.py
./run_all.sh                                                         # all seventeen + manifest
python3 -I make_sheet.py ../../assets/3d/items-01-17/items-sheet --all    # items-sheet-1.jpg, -2, -3
python3 build_viewer.py ../../assets/3d/items-01-17/items-viewer.html     # all seventeen, one file
```

The item scripts save their numbers to `/home/claude/work/items17/<id>.json`, which `make_manifest.py`
reads. The million-triangle sculpts are never saved in the repo; only their triangle counts are kept.
three.js is read from his Cast of Five repo (`lib/three`), read only.
