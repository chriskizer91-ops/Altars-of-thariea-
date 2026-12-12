#!/usr/bin/env python3
"""land_picture.py: a shaded picture of Mirrormere from above, as the page built it (from tests/mirrormere/landmap.py's
land.npz and land.json), north up, with the border (the wind's line), the start, the drowned island and a 100 m bar.
    python3 -I tools/mirrormere/land_picture.py OUT.png [--size 1080] [--spots spots.json]
--spots: a list of [label, x, z] to mark (the views on the sheet)."""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
SCR = os.environ.get('ALTARS_SCRATCH', '/home/claude/work/mirrormere-1/scratch').rstrip('/') + '/'      # (step 2: ALTARS_SCRATCH=/home/claude/work/mirrormere-2/scratch)
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
FONTB = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'


def picture(size=1080, spots=None):
    L = np.load(SCR + 'land.npz'); J = json.load(open(SCR + 'land.json'))
    h, w, f, r, s, ins, d = L['h'], L['w'], L['f'], L['r'], L['s'], L['i'], L['d']
    G = h.shape[0]; half = float(L['half']); cell = 2 * half / G
    gy, gx = np.gradient(h, cell)
    nx, nz = -gx, -gy; ny = np.ones_like(h); n = np.sqrt(nx * nx + ny * ny + nz * nz)
    lit = np.clip((nx * -0.5 + ny * 0.75 + nz * -0.45) / n, 0, 1)            # light from the north-west (z south: -z is north)
    grass = np.array([0.42, 0.55, 0.28]); forest = np.array([0.16, 0.30, 0.20]); rock = np.array([0.52, 0.50, 0.50]); sand = np.array([0.72, 0.66, 0.50])
    col = grass[None, None] * (1 - f[..., None]) + forest[None, None] * f[..., None]
    col = col * (1 - r[..., None]) + rock[None, None] * r[..., None]
    col = col * (1 - s[..., None] * 0.8) + sand[None, None] * s[..., None] * 0.8
    col = col * (0.35 + 0.85 * lit[..., None]) * (0.8 + 0.3 * np.clip((h - 3) / 140, 0, 1))[..., None]
    water = h < w; depth = np.clip(w - h, 0, 12) / 12
    wc = np.array([0.30, 0.46, 0.62])[None, None] * (1 - depth[..., None] * 0.55)
    col = np.where(water[..., None], wc, col)
    out = d > 1.08                                       # past the seam: the far land (Eleven Altars' map, coarser)
    col = np.where(out[..., None], col * 0.55 + 0.12, col)
    img = Image.fromarray((np.clip(col, 0, 1) * 255).astype(np.uint8)).resize((size, size), Image.BILINEAR)
    k = size / (2 * half); P = lambda x, z: ((x + half) * k, (z + half) * k)
    dr = ImageDraw.Draw(img); fnt = ImageFont.truetype(FONT, max(14, size // 50)); fb = ImageFont.truetype(FONTB, max(16, size // 42))
    b = [P(*p) for p in J['border']]; dr.line(b + [b[0]], fill=(255, 210, 90), width=max(2, size // 300))
    ix, iz, ir = J['island']; cx, cy = P(ix, iz); rr = ir * k
    dr.ellipse([cx - rr, cy - rr, cx + rr, cy + rr], outline=(255, 255, 255), width=max(2, size // 400))
    sx, sy = P(J['spawn'][0], J['spawn'][1]); dr.ellipse([sx - 9, sy - 9, sx + 9, sy + 9], fill=(255, 240, 120), outline=(0, 0, 0))
    for (lab, x, z) in (spots or []):
        px, py = P(x, z); dr.ellipse([px - 7, py - 7, px + 7, py + 7], fill=(240, 120, 200), outline=(0, 0, 0))
        dr.text((px - 10, py + 2), lab, font=fnt, fill=(255, 255, 255), stroke_width=3, stroke_fill=(0, 0, 0), anchor='rt')      # left of and below the dot
    dr.text((sx + 12, sy - 12), 'start (the landing)', font=fnt, fill=(255, 240, 160), stroke_width=3, stroke_fill=(0, 0, 0))
    dr.text((cx + rr + 8, cy - 8), 'the drowned island', font=fnt, fill=(255, 255, 255), stroke_width=3, stroke_fill=(0, 0, 0))
    # north arrow and a 100 m bar
    dr.text((size - 60, 20), 'N', font=fb, fill=(255, 255, 255), stroke_width=3, stroke_fill=(0, 0, 0)); dr.line([(size - 50, 50), (size - 50, 100)], fill=(255, 255, 255), width=3)
    dr.polygon([(size - 58, 58), (size - 50, 44), (size - 42, 58)], fill=(255, 255, 255))
    x0, y0 = 30, size - 40; dr.line([(x0, y0), (x0 + 100 * k, y0)], fill=(255, 255, 255), width=4); dr.text((x0, y0 - 28), '100 m', font=fnt, fill=(255, 255, 255), stroke_width=3, stroke_fill=(0, 0, 0))
    return img


if __name__ == '__main__':
    a = sys.argv[1:]; outp = a[0]; size = int(a[a.index('--size') + 1]) if '--size' in a else 1080
    spots = json.load(open(a[a.index('--spots') + 1])) if '--spots' in a else None
    picture(size, spots).save(outp); print('wrote', outp)
