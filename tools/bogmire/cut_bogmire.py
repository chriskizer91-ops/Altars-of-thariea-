#!/usr/bin/env python3
"""cut_bogmire.py: Bogmire Fen at one third, taken from Eleven Altars' own cut of Christopher's map.

    python3 -I tools/bogmire/cut_bogmire.py        writes game/bogmire/bog_data.js (and a picture of the cut in
                                                      /home/claude/work/bogmire/scratch/bog_cut.png)

What it reads (never writes): Eleven Altars' game/src/regions/bogmire.js, Eleven Altars' own cut of the fen from the map
of Aethermoor (atlas 1896, 2352; a 3.84 km square at true size, one height, one kind of ground and one water level every
40 m, the wall of deep black water and drowned thickets as the border, and the dark heart (the great altar's peat
island) as its one kept site). Made the way Mirrormere's cut is (tools/bogmire/cut_bogmire.py):
  - lengths a third: the 40 m grid becomes 13.33 m, the frame 1.28 km
  - heights a third, measured from the water (h - 3) / 3 + 3; the fen's own water levels (coarse.w: each pool and channel
    at its own height) a third the same way, so the water stays where the map has it
  - turned to x east, z SOUTH (north ahead when facing north), as Home Isle and Mirrormere
  - no colour-change spot (none placed), as Mirrormere
"""
import json, os
import numpy as np
from PIL import Image, ImageDraw

EA = os.environ.get('ALTARS_EA', '/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-/game/src')
SRC = os.path.join(EA, 'regions', 'bogmire.js')
REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
OUT = os.path.join(REPO, 'game', 'bogmire', 'bog_data.js')
SCRATCH = '/home/claude/work/bogmire/scratch'
K = 1 / 3            # lengths and heights: one third
WL = 3.0             # Eleven Altars' water level (world.js WL): the lake stays here


def third_h(h):     # a height in metres, from the lake: a third as high above (or below) it
    return (h - WL) * K + WL


def main():
    s = open(SRC).read(); D = json.loads(s[s.index('{'):s.rindex('}') + 1])
    C = D['coarse']; n = C['n']
    h = np.array(C['h'], float).reshape(n, n) / 10          # row 0 = the north edge (Eleven Altars: z north)
    k = np.array([int(c, 16) for c in C['k']]).reshape(n, n)
    w = np.array(C['w'], float).reshape(n, n) / 10          # the water's own level in each cell (metres)
    # Altars: z south here, so row 0 must be the SOUTH edge (RegionWorld reads row j at z = z0 - j * step)
    h2 = third_h(h[::-1, :]); k2 = k[::-1, :]; w2 = third_h(w[::-1, :])
    step = C['step'] * K; x0 = C['x0'] * K; z0 = -(C['z0'] - (n - 1) * C['step']) * K
    flip = lambda p: [round(p[0] * K, 2), round(-p[1] * K, 2)]
    sp = D['spawn']
    data = {
        'id': 'bogmire', 'n': 3, 'name': 'Bogmire Fen', 'wall': D['wall'],
        'method': "Eleven Altars' own cut of the map (regions/bogmire.js) at one third size, turned to z south",
        'atlas': {'centre': D['atlas']['centre'], 'metresPerPixel': D['atlas']['metresPerPixel'] * K},
        'size': D['size'] * K, 'yOffset': third_h(D['yOffset']), 'reach': D['reach'] * K,
        'scale': {'k': K, 'flipZ': True, 'eaWL': WL, 'eaYOffset': D['yOffset']},
        'coarse': {'n': n, 'step': step, 'x0': x0, 'z0': z0,
                   'h': [int(round(v * 10)) for v in h2.ravel()], 'k': ''.join('%x' % v for v in k2.ravel()),
                   'w': [int(round(v * 10)) for v in w2.ravel()]},
        'fen': True, 'edge': 'bogmire',
        'border': [flip(p) for p in D['border']],
        'spawn': None,      # (Eleven Altars' cut gives none: the chapter finds the landing; bog_layout.js does here)
        'sites': [{'name': t['name'], 'r': round(t['r'] * K, 2), 'x': round(t['x'] * K, 2), 'z': round(-t['z'] * K, 2)} for t in D['sites']],
        'mapFull': D.get('map', {}),
        'corrupt': {'x': 100000, 'z': 100000, 'r': 1, 'blend': 1},
    }
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT + '.new', 'w') as f:
        f.write("// Bogmire Fen: Eleven Altars' own cut of the map (game/src/regions/bogmire.js) at one third size, by\n")
        f.write("// tools/bogmire/cut_bogmire.py. Do not edit by hand; cut again. x east, z south, metres, the frame's middle at (0, 0).\n")
        f.write('export default ' + json.dumps(data, separators=(',', ':')) + ';\n')
    os.replace(OUT + '.new', OUT)
    B = np.array(data['border'])
    print('wrote', OUT, '%.0f KB' % (os.path.getsize(OUT) / 1024))
    print('grid %d x %d cells of %.2f m; frame %.0f m' % (n, n, step, data['size']))
    print('border extent x %.0f..%.0f z %.0f..%.0f' % (B[:, 0].min(), B[:, 0].max(), B[:, 1].min(), B[:, 1].max()))
    print('heights %.1f..%.1f m; cells under their water %d (%.3f km2 at a third)' % (h2.min(), h2.max(), (h2 < w2).sum(), (h2 < w2).sum() * step * step / 1e6))
    print('sites', data['sites'])
    print('water levels %.1f..%.1f m' % (w2.min(), w2.max()))
    # a picture: heights, water, border (north up, east right)
    S = 5; g = np.clip((h2 - 3) / 150, 0, 1)
    img = np.zeros((n, n, 3)); img[:] = (30 + g * 200)[..., None]
    wet = h2 < w2 + 0.05; img[wet] = [40, 80, 200]; img[(k2 == 7) & ~wet] = img[(k2 == 7) & ~wet] * [0.7, 1.0, 0.6]; img[k2 == 0] = [20, 40, 120]
    img = img[::-1]                       # image row 0 = north = the largest row index here
    im = Image.fromarray(img.astype(np.uint8)).resize((n * S, n * S), Image.NEAREST); d = ImageDraw.Draw(im)
    P = lambda x, z: ((x - x0) / step * S, (z - (z0 - (n - 1) * step)) / step * S)
    b = [P(*p) for p in data['border']]; d.line(b + [b[0]], fill=(255, 210, 90), width=2)
    for t in data['sites']: sx, sz = P(t['x'], t['z']); d.ellipse([sx - 5, sz - 5, sx + 5, sz + 5], fill=(255, 255, 0))
    os.makedirs(SCRATCH, exist_ok=True); im.save(os.path.join(SCRATCH, 'bog_cut.png'))


if __name__ == '__main__':
    main()
