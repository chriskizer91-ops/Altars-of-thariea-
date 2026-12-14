#!/usr/bin/env python3
"""land_picture.py: a shaded picture of the Stormwall from above, as node built it (tests/stormwall/heights.mjs writes
/home/claude/work/stormwall/scratch/land.json), north up, with the border (the wind's line), the start, marked places
and a 100 m bar.     python3 -I tools/stormwall/land_picture.py OUT.png"""
import json, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
J = json.load(open('/home/claude/work/stormwall/scratch/land.json'))
G, half = J['G'], J['half']
h = np.array(J['h'], dtype=np.float32).reshape(G, G); wet = np.array(J['wet']).reshape(G, G); ins = np.array(J['inside']).reshape(G, G)
cell = 2 * half / G
gy, gx = np.gradient(h, cell)
n = np.sqrt(gx * gx + gy * gy + 1)
lit = np.clip((gx * 0.5 + 1 * 0.75 + gy * 0.45) / n, 0, 1)
t = np.clip((h - J['wl']) / 220, 0, 1)
col = np.stack([90 + 120 * t, 110 + 90 * t, 70 + 110 * t], -1) * (0.35 + 0.75 * lit[..., None])
steep = np.hypot(gx, gy) > 1.0
col[steep] = col[steep] * 0.6 + np.array([110, 105, 100]) * 0.4 * (0.4 + lit[steep, None])
col[wet == 1] = np.array([30, 60, 85]) * (0.8 + 0.2 * np.clip((h[wet == 1] - J['wl'] + 12) / 12, 0, 1))[:, None]
col[ins == 0] *= 0.7
S = 4
img = Image.fromarray(np.clip(col, 0, 255).astype(np.uint8)).resize((G * 2, G * 2), Image.BILINEAR)
d = ImageDraw.Draw(img); sc = G * 2 / (2 * half)
P = lambda x, z: ((x + half) * sc, (z + half) * sc)
d.line([P(x, z) for x, z in J['border']] + [P(*J['border'][0])], fill=(240, 220, 120), width=1)
f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
sp = J['spawn']; x, y = P(sp['x'], sp['z']); d.ellipse([x - 5, y - 5, x + 5, y + 5], outline=(255, 255, 255), width=2); d.text((x + 7, y - 7), 'start', fill=(255, 255, 255), font=f)
for m in J['marks']:
    x, y = P(m[1], m[2]); d.ellipse([x - 4, y - 4, x + 4, y + 4], fill=(255, 120, 60)); d.text((x + 6, y - 6), m[0], fill=(255, 235, 200), font=f)
d.line([(20, G * 2 - 20), (20 + 100 * sc, G * 2 - 20)], fill=(255, 255, 255), width=3); d.text((20, G * 2 - 40), '100 m', fill=(255, 255, 255), font=f)
if '--grid' in sys.argv:
    for v in range(-700, 800, 100):
        d.line([P(v, -half), P(v, half)], fill=(255, 255, 255, 60), width=1); d.line([P(-half, v), P(half, v)], fill=(255, 255, 255), width=1)
        d.text((P(v, -half)[0] + 2, 2), str(v), fill=(255, 255, 0), font=f); d.text((2, P(-half, v)[1] + 2), str(v), fill=(255, 255, 0), font=f)
d.text((G - 6, 6), 'N', fill=(255, 255, 255), font=f)
img.save(sys.argv[1]); print('wrote', sys.argv[1])
