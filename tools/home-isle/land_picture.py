#!/usr/bin/env python3
"""land_picture.py: a shaded picture of Home Isle from above, as the page built it (from tests/home-isle/landmap.py's
land.npz), with north up. Used for the landmark map and the sheet.
    python3 -I tools/home-isle/land_picture.py OUT.png [--labels] [--size 1080]"""
import json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
SCR = '/home/claude/work/home-isle/scratch/'
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'


def shaded(L, S):
    h, w, f, r, s = L['h'], L['w'], L['f'], L['r'], L['s']
    G = h.shape[0]; half = float(L['half']); cell = 2 * half / G
    gy, gx = np.gradient(h, cell)
    # light from the north-west
    nx, nz = -gx, -gy; ny = np.ones_like(h)
    n = np.sqrt(nx * nx + ny * ny + nz * nz); lit = np.clip((nx * -0.5 + ny * 0.75 + nz * -0.45) / n, 0, 1)
    grass = np.array([0.42, 0.55, 0.28]); forest = np.array([0.20, 0.34, 0.17]); rock = np.array([0.50, 0.47, 0.44]); sand = np.array([0.72, 0.66, 0.50])
    col = grass[None, None] * (1 - f[..., None]) + forest[None, None] * f[..., None]
    col = col * (1 - r[..., None]) + rock[None, None] * r[..., None]
    col = col * (1 - s[..., None] * 0.8) + sand[None, None] * s[..., None] * 0.8
    col = col * (0.45 + 0.75 * lit[..., None]) * (0.85 + 0.25 * np.clip((h - 2) / 60, 0, 1))[..., None]
    depth = np.clip(w - h, 0, 12) / 12
    water = (h < w)
    wc = np.array([0.16, 0.30, 0.42])[None, None] * (1 - depth[..., None]) + np.array([0.04, 0.10, 0.20])[None, None] * depth[..., None]
    col = np.where(water[..., None], wc, col)
    img = (np.clip(col, 0, 1) * 255).astype(np.uint8)          # row j = z from -half (north) down: north at the top already
    return Image.fromarray(img).resize((S, S), Image.BICUBIC)


def to_px(x, z, half, S): return ((x + half) / (2 * half) * S, (z + half) / (2 * half) * S)


if __name__ == '__main__':
    out = sys.argv[1]; S = int(sys.argv[sys.argv.index('--size') + 1]) if '--size' in sys.argv else 1080
    L = np.load(SCR + 'land.npz'); im = shaded(L, S); im.save(out); print('saved', out)
