#!/usr/bin/env python3
"""cut_harvest.py: Harvest Downs at one third, taken from Eleven Altars' own cut of Christopher's map.
(Made from tools/mirrormere/cut_mirrormere.py, the same steps; what is Harvest's own is marked.)

    python3 -I tools/harvest/cut_harvest.py     writes game/harvest/harvest_data.js (and a picture of the cut in
                                                /home/claude/work/harvest/scratch/harvest_cut.png)

What it reads (never writes): Eleven Altars' game/src/regions/harvest.js, its own cut of the vale and the downs round it
(its tools/regionkit/cut.py, 'kind-patch': the map's farmland at atlas 1908, 252; a 3.04 km square at true size, one height,
one kind of ground and one water level every 40 m, the river ring just inside the border, and four sites: the windmill,
the great barn, the north farm and the east farm). Eleven Altars has no Harvest Downs chapter: its region place file
(regions/places/harvest.js) and its farm kit (kits/farm) build the land from this file, so the same file is used here.

What it writes, at ONE THIRD (Home Isle's and Mirrormere's size):
  - lengths a third: the 40 m grid becomes 13.33 m, the frame 1.013 km, the border a third as far out
  - heights a third, measured from the water: (h - 3) / 3 + 3, every slope keeps its steepness. Harvest's own: the cut
    has a water level for every cell (the river ring runs round the vale at several heights), so those levels are made a
    third the same way, so the river stays in its bed
  - turned the way Home Isle is (x east, z SOUTH)
  - the sites a third as far out, their sizes kept (the buildings are full size: Christopher, Dec 8, "landmarks should be
    full size"); the colour-change spot (the corruption) 100 km away, none placed
"""
import json, os
import numpy as np
from PIL import Image, ImageDraw

EA = os.environ.get('ALTARS_EA', '/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-/game/src')
SRC = os.path.join(EA, 'regions', 'harvest.js')
REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
OUT = os.path.join(REPO, 'game', 'harvest', 'harvest_data.js')
SCRATCH = '/home/claude/work/harvest/scratch'
K = 1 / 3
WL = 3.0


def third_h(h):
    return (h - WL) * K + WL


def main():
    s = open(SRC).read(); D = json.loads(s[s.index('{'):s.rindex('}') + 1])
    C = D['coarse']; n = C['n']
    h = np.array(C['h'], float).reshape(n, n) / 10
    k = np.array([int(c, 16) for c in C['k']]).reshape(n, n)
    w = np.array(C['w'], float).reshape(n, n) / 10                  # Harvest's own: the water level of every cell
    h2 = third_h(h[::-1, :]); k2 = k[::-1, :]; w2 = third_h(w[::-1, :])
    step = C['step'] * K; x0 = C['x0'] * K; z0 = -(C['z0'] - (n - 1) * C['step']) * K
    flip = lambda p: [round(p[0] * K, 2), round(-p[1] * K, 2)]
    data = {
        'id': 'harvest', 'n': 6, 'name': 'Harvest Downs', 'wall': D['wall'],
        'method': "Eleven Altars' own cut of the map (regions/harvest.js, kind-patch) at one third size, turned to z south",
        'atlas': {'centre': D['atlas']['centre'], 'metresPerPixel': D['atlas']['metresPerPixel'] * K},
        'size': D['size'] * K, 'yOffset': third_h(D['yOffset']), 'reach': D['reach'] * K, 'fen': False, 'edge': 'harvest',
        'scale': {'k': K, 'flipZ': True, 'eaWL': WL, 'eaYOffset': D['yOffset']},
        'coarse': {'n': n, 'step': step, 'x0': x0, 'z0': z0,
                   'h': [int(round(v * 10)) for v in h2.ravel()], 'k': ''.join('%x' % v for v in k2.ravel()),
                   'w': [int(round(v * 10)) for v in w2.ravel()]},
        'border': [flip(p) for p in D['border']],
        'spawn': None,
        'sites': [{'name': t['name'], 'r': t['r'], 'x': round(t['x'] * K, 2), 'z': round(-t['z'] * K, 2)} for t in D['sites']],
        'mapFull': D.get('map', {}),
        'corrupt': {'x': 100000, 'z': 100000, 'r': 1, 'blend': 1},
    }
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT + '.new', 'w') as f:
        f.write("// Harvest Downs: Eleven Altars' own cut of the map (game/src/regions/harvest.js) at one third size, by\n")
        f.write("// tools/harvest/cut_harvest.py. Do not edit by hand; cut again. x east, z south, metres, the frame's middle at (0, 0).\n")
        f.write('export default ' + json.dumps(data, separators=(',', ':')) + ';\n')
    os.replace(OUT + '.new', OUT)
    B = np.array(data['border'])
    print('wrote', OUT, '%.0f KB' % (os.path.getsize(OUT) / 1024))
    print('grid %d x %d cells of %.2f m; frame %.0f m' % (n, n, step, data['size']))
    print('border extent x %.0f..%.0f z %.0f..%.0f' % (B[:, 0].min(), B[:, 0].max(), B[:, 1].min(), B[:, 1].max()))
    print('heights %.1f..%.1f m; water levels %.1f..%.1f m' % (h2.min(), h2.max(), w2.min(), w2.max()))
    print('sites', data['sites'])
    S = 5; g = np.clip((h2 - h2.min()) / (h2.max() - h2.min()), 0, 1)
    img = np.zeros((n, n, 3)); img[:] = (30 + g * 200)[..., None]
    img[k2 == 1] = [60, 120, 230]; img[k2 == 6] = img[k2 == 6] * [1.0, 0.9, 0.5]
    img = img[::-1]
    im = Image.fromarray(img.astype(np.uint8)).resize((n * S, n * S), Image.NEAREST); d = ImageDraw.Draw(im)
    P = lambda x, z: ((x - x0) / step * S, (z - (z0 - (n - 1) * step)) / step * S)
    b = [P(*p) for p in data['border']]; d.line(b + [b[0]], fill=(255, 210, 90), width=2)
    for t in data['sites']:
        sx, sz = P(t['x'], t['z']); d.ellipse([sx - 4, sz - 4, sx + 4, sz + 4], fill=(255, 80, 80))
    os.makedirs(SCRATCH, exist_ok=True); im.save(os.path.join(SCRATCH, 'harvest_cut.png'))


if __name__ == '__main__':
    main()
