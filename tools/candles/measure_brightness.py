"""Measure how bright the wax looks: the old group and the three new models, drawn from his picture's angle in
  - the page's dusk light as the page shows models today (no glow picture, normal map green upside down): *_today
  - the page's dusk light with the glow picture shown: *_fixed
  - the item viewer's light: *_viewer
Wax brightness = the median brightness (0 black .. 255 white, 0.3 R + 0.55 G + 0.15 B) of the lilac pixels.
His picture, measured the same way: 103.3. Writes /home/claude/work/candles-model/brightness.json.

Run after candles.py:   python3 -I measure_brightness.py
"""
import sys as _s; _s.dont_write_bytecode = True  # never leave caches in his other tool folders
import os, sys, glob, json
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from render_candles import run

REPO = os.path.dirname(os.path.dirname(HERE))
A = os.path.join(REPO, "assets", "3d", "candles")
OLD = os.path.join(REPO, "assets", "3d", "items-01-17", "02-Home-altar", "16-drip-candles-in-lilac-wax.glb")
PIC = os.path.join(REPO, "assets", "2d", "item-art-01-17", "02-Home-altar", "16-drip-candles-in-lilac-wax.png")
B = "/home/claude/work/candles-model/b2/"


def wax_median(a):
    hsv = np.asarray(Image.fromarray(a).convert("HSV")).astype(float)
    h, v = hsv[..., 0] * 360 / 255, hsv[..., 2] / 255
    wax = (h > 250) & (h < 345) & (v > 0.06)
    return round(float(np.median((a.astype(float) @ [.3, .55, .15])[wax])), 1)


if __name__ == "__main__":
    os.makedirs(B, exist_ok=True)
    jobs = [dict(glb=OLD, views=["pic"], out=B + "old_today", opts=dict(size=512, light="page", pagefix=False, bg="#000000")),
            dict(glb=OLD, views=["pic"], out=B + "old_viewer", opts=dict(size=512, bg="#000000"))]
    for n in ["drip-candle-1", "drip-candles-2", "drip-candles-3"]:
        g = os.path.join(A, n + ".glb")
        jobs.append(dict(glb=g, views=["pic"], out=B + n + "_today", opts=dict(size=512, light="page", pagefix=False, bg="#000000")))
        jobs.append(dict(glb=g, views=["pic"], out=B + n + "_fixed", opts=dict(size=512, light="page", bg="#000000")))
        jobs.append(dict(glb=g, views=["pic"], out=B + n + "_viewer", opts=dict(size=512, bg="#000000")))
    run(jobs)
    res = {os.path.basename(f)[:-8]: wax_median(np.asarray(Image.open(f).convert("RGB"))) for f in sorted(glob.glob(B + "*_pic.png"))}
    res["picture"] = wax_median(np.asarray(Image.open(PIC).convert("RGB")))
    json.dump(res, open("/home/claude/work/candles-model/brightness.json", "w"), indent=1)
    print(json.dumps(res, indent=1))
