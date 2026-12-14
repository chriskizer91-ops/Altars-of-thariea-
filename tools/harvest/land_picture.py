"""land_picture.py: a picture of Harvest Downs' land as the node test built it (tests/harvest/land_node.mjs --keep writes
/home/claude/work/harvest/scratch/land.f32 and land.json), with the places on it: heights shaded, water blue, the wall's
line (12 m in: where walking stops) red, the wind's line (60 m in) orange, the farms grey rings, the great altar gold, the
chalk horse white, the barrows brown, the ford cyan, the uncut field's middle yellow, the camp altars green (numbered),
the start magenta, the Chalk Mare's skyline (step 4) violet.
    python3 -I tools/harvest/land_picture.py [out.png]"""
import json, sys, numpy as np
from PIL import Image, ImageDraw
SCR = '/home/claude/work/harvest/scratch'
OUT = sys.argv[1] if len(sys.argv) > 1 else SCR + '/land.png'
J = json.load(open(SCR + '/land.json')); n = J['n']; half = J['half']
a = np.fromfile(SCR + '/land.f32', dtype=np.float32).reshape(n, n, 3)
h, wl, wd = a[..., 0], a[..., 1], a[..., 2]
lo, hi = np.percentile(h[wd > 0], 1), np.percentile(h[wd > 0], 99.5)
g = np.clip((h - lo) / (hi - lo), 0, 1)
dx = np.gradient(h, axis=1); dz = np.gradient(h, axis=0); shade = np.clip(0.75 + (dx - dz) * 0.35, 0.35, 1.2)
rgb = np.stack([0.30 + 0.55 * g, 0.38 + 0.45 * g, 0.22 + 0.30 * g], -1) * shade[..., None]
water = h < wl; depth = np.clip((wl - h) / 4, 0, 1)
rgb[water] = np.stack([0.15 - 0.1 * depth, 0.35 - 0.2 * depth, 0.75 - 0.3 * depth], -1)[water]
rgb[(np.abs(wd - 12) < 1.2)] = [0.9, 0.15, 0.1]; rgb[(np.abs(wd - 60) < 1.0)] = [0.95, 0.6, 0.1]
img = Image.fromarray((np.clip(rgb, 0, 1) * 255).astype(np.uint8)).resize((1024, 1024), Image.NEAREST); S = 1024 / (2 * half)
d = ImageDraw.Draw(img); P = J['places']
px = lambda x, z: ((x + half) * S, (z + half) * S)
def ring(p, r, c, w=2):
    x, y = px(p['x'], p['z']); d.ellipse([x - r * S, y - r * S, x + r * S, y + r * S], outline=c, width=w)
def dot(p, c, r=6, t=None):
    x, y = px(p['x'], p['z']); d.ellipse([x - r, y - r, x + r, y + r], fill=c, outline=(0, 0, 0))
    if t: d.text((x + r + 2, y - 6), t, fill=(255, 255, 255))
for f in P['farms']: ring(f, f['r'], (170, 170, 170)); d.text(px(f['x'], f['z']), f['name'][4:], fill=(230, 230, 230))
for L in J.get('horse') or []:
    d.line([px(x, z) for x, z in L], fill=(250, 250, 240), width=max(2, int(2.1 * S)))
dot(P['great'], (255, 200, 40), 8, 'great altar')
for i, b in enumerate(P['barrows']): dot(b, (130, 80, 40), 6, 'barrow %d' % (i + 1))
if P['ford']: dot(P['ford'], (40, 230, 240), 6, 'ford')
if P['uncut']: dot(P['uncut'], (250, 240, 60), 6, 'uncut field / Gleaner')
if P['mare']: dot(P['mare'], (170, 90, 230), 6, 'Chalk Mare (step 4)')
for i, c in enumerate(P['camps'] or []): dot(c, (60, 220, 90), 6, str(i + 1))
dot(P['start'], (240, 60, 220), 8, 'start')
d.text((8, 8), 'Harvest Downs at one third: %.0f m across, north up, east right' % (2 * half), fill=(255, 255, 255))
img.save(OUT); print('wrote', OUT)
