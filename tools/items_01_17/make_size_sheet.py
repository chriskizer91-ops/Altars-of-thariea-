"""Sheet for the sculpt-size test: the same game model baked from three sculpt sizes."""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from render import render
from make_sheet import font, BG, INK, SOFT, GOLD, matched, ART

T = "/home/claude/work/items17/sizetest/"
OUTF = "/home/claude/altars-of-thariea-/assets/3d/items-01-17/sculpt-size-test.jpg"
ITEMS = [
    ("knife", "Bog Oak Knife", "01-Worn-pieces/01-bog-oak-knife.png", dict(roll=35.62),
     [("moon and cattails cut into the blade", dict(center=[0.012, 0.095, 0.0], half=0.03), "front"),
      ("cloth wraps and bark on the grip", dict(center=[0.0, -0.005, 0.0], half=0.035), "front")]),
    ("ring", "Oakleaf Ring", "01-Worn-pieces/12-oakleaf-ring.png", dict(tilt=27.82),
     [("scales of the acorn cap", dict(center=[-0.0029, 0.0012, 0.0108], half=0.0032), [0, 0.35, 1]),
      ("veins of a leaf", dict(center=[0.0064, -0.0004, 0.0074], half=0.0042), [0.64, 0.15, 0.75])]),
]
LABELS = ["full", "300k", "100k"]
W = 1080; tile = 352
blocks = []
diffs = json.load(open(T + "diffs.json"))
for key, title, art, pv, closes in ITEMS:
    info = {lb: json.load(open(f"{T}{key}_{lb}.json")) for lb in LABELS}
    B = Image.new("RGB", (W, 60 + (tile + 40) * 3 + 120), BG); d = ImageDraw.Draw(B)
    d.text((12, 10), title + ": same game model, three sculpt sizes", font=font(26, True), fill=INK)
    pic = Image.open(os.path.join("/home/claude/altars-of-thariea-/assets/2d/item-art-01-17", art)).convert("RGB")
    y = 56
    rowsets = [("from his picture's angle, normal light", None, None)] + [(c[0], c[1], c[2]) for c in closes]
    for ri, (cap, zoom, vdir) in enumerate(rowsets):
        d.text((12, y), cap + (", lit from the side" if zoom else ""), font=font(17), fill=SOFT); y += 24
        for k, lb in enumerate(LABELS):
            glb = f"{T}{key}_{lb}.glb"
            if zoom is None:
                f = render(f"{T}r_{key}_{lb}", glb, ["pic"], size=700, **pv)[0]
                im = matched(pic, Image.open(f).convert("RGB"), tile)
            else:
                f = render(f"{T}z{ri}_{key}_{lb}", glb, [vdir], size=tile, raking=True, **zoom)[0]
                im = Image.open(f).convert("RGB")
            B.paste(im, (6 + k * (tile + 8), y))
            tri = info[lb]["sculpt_triangles"]
            d.text((6 + k * (tile + 8) + 6, y + 6), f"sculpt {tri:,} triangles", font=font(16, True), fill=GOLD)
        y += tile + 16
    lines = []
    for lb in LABELS:
        i = info[lb]
        t = f"{lb}: sculpt {i['sculpt_triangles']:,} tri, built in {i['seconds_total']} s, peak memory {i['peak_mb']} MB"
        if lb != "full":
            df = diffs[f"{key}_{lb}"]
            t += (f"; detail map differs from full by {df['normal_mean_deg']} deg on average, "
                  f"{df['normal_share_over5deg']}% of pixels by more than 5 deg; colour by {df['colour_mean']} levels on average")
        lines.append(t)
    import textwrap
    for ln in lines:
        for part in textwrap.wrap(ln, 120):
            d.text((12, y), part, font=font(14), fill=INK); y += 19
    blocks.append(B.crop((0, 0, W, y + 10)))
H = sum(b.height + 14 for b in blocks)
S = Image.new("RGB", (W, H), BG); y = 0
for b in blocks:
    S.paste(b, (0, y)); y += b.height + 14
assert S.height <= 7900
S.save(OUTF, quality=88); print(OUTF, S.size)
