#!/usr/bin/env python3
"""cut_glass.py: the Glass Desert at one third, taken from Eleven Altars' own cut of Christopher's map.

    python3 -I tools/glass/cut_glass.py     writes game/glass/glass_data.js (and a picture of the cut in
                                            /home/claude/work/glass/scratch/glass_cut.png)

Copied from tools/mirrormere/cut_mirrormere.py (the same rule, so every land is cut the same way). What it reads (never
writes): Eleven Altars' game/src/regions/glass.js, its own cut of the desert from the map of Aethermoor (atlas 3436, 2028;
a 4.4 km square at true size, one height and one kind of ground every 40 m, the wall of sandstorm as the border, a start).

What it writes, at ONE THIRD (Home Isle's and Mirrormere's size):
  - lengths a third: the 40 m grid becomes 13.33 m, the frame 1.467 km, the border, the start and the two sites a third
    as far out
  - heights a third, measured from Eleven Altars' water level: (h - 3) / 3 + 3 (the desert has no lake; its floor, 15 to
    92 m on the cut, becomes 7 to 33 m), so every slope keeps its steepness
  - turned the way Home Isle and Mirrormere are (x east, z SOUTH)
  - Eleven Altars' two sites (the caravan town and the dry oasis) and its Old Burn (places/glass.js BURN) at a third, for
    the layout (glass_layout.js); none is levelled by the region kit (the places level their own ground)
  - the colour-change spot (the corruption) put 100 km away, as Home Isle's step 1: none placed.
"""
import json, os
import numpy as np
from PIL import Image, ImageDraw

EA = os.environ.get('ALTARS_EA', '/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-/game/src')
SRC = os.path.join(EA, 'regions', 'glass.js')
REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
OUT = os.path.join(REPO, 'game', 'glass', 'glass_data.js')
SCRATCH = '/home/claude/work/glass/scratch'
K = 1 / 3
WL = 3.0
BURN = {'x': -700.0, 'z': 520.0, 'r': 115.0}      # Eleven Altars' places/glass.js (its own z north)


def third_h(h):
    return (h - WL) * K + WL


def main():
    s = open(SRC).read(); D = json.loads(s[s.index('{'):s.rindex('}') + 1])
    C = D['coarse']; n = C['n']
    h = np.array(C['h'], float).reshape(n, n) / 10
    k = np.array([int(c, 16) for c in C['k']]).reshape(n, n)
    h2 = third_h(h[::-1, :]); k2 = k[::-1, :]
    step = C['step'] * K; x0 = C['x0'] * K; z0 = -(C['z0'] - (n - 1) * C['step']) * K
    flip = lambda p: [round(p[0] * K, 2), round(-p[1] * K, 2)]
    sp = D['spawn']
    data = {
        'id': 'glass', 'n': 10, 'name': 'Glass Desert', 'wall': D['wall'],
        'method': "Eleven Altars' own cut of the map (regions/glass.js) at one third size, turned to z south",
        'atlas': {'centre': D['atlas']['centre'], 'metresPerPixel': D['atlas']['metresPerPixel'] * K},
        'size': D['size'] * K, 'yOffset': third_h(D['yOffset']), 'reach': D['reach'] * K,
        'scale': {'k': K, 'flipZ': True, 'eaWL': WL, 'eaYOffset': D['yOffset']},
        'coarse': {'n': n, 'step': step, 'x0': x0, 'z0': z0,
                   'h': [int(round(v * 10)) for v in h2.ravel()], 'k': ''.join('%x' % v for v in k2.ravel())},
        'border': [flip(p) for p in D['border']],
        'spawn': {'x': round(sp['x'] * K, 2), 'z': round(-sp['z'] * K, 2), 'lookX': round(sp['lookX'] * K, 2), 'lookZ': round(-sp['lookZ'] * K, 2)},
        'sites': [],
        'eaSites': [{'name': t['name'], 'r': t['r'], 'x': round(t['x'] * K, 2), 'z': round(-t['z'] * K, 2)} for t in D.get('sites', [])],
        'burn': {'x': round(BURN['x'] * K, 2), 'z': round(-BURN['z'] * K, 2), 'r': round(BURN['r'] * K, 2)},
        'mapFull': D.get('map', {}),
        'corrupt': {'x': 100000, 'z': 100000, 'r': 1, 'blend': 1},
    }
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT + '.new', 'w') as f:
        f.write("// The Glass Desert: Eleven Altars' own cut of the map (game/src/regions/glass.js) at one third size, by\n")
        f.write("// tools/glass/cut_glass.py. Do not edit by hand; cut again. x east, z south, metres, the frame's middle at (0, 0).\n")
        f.write('export default ' + json.dumps(data, separators=(',', ':')) + ';\n')
    os.replace(OUT + '.new', OUT)
    B = np.array(data['border'])
    print('wrote', OUT, '%.0f KB' % (os.path.getsize(OUT) / 1024))
    print('grid %d x %d cells of %.2f m; frame %.0f m' % (n, n, step, data['size']))
    print('border extent x %.0f..%.0f z %.0f..%.0f' % (B[:, 0].min(), B[:, 0].max(), B[:, 1].min(), B[:, 1].max()))
    print('heights %.1f..%.1f m' % (h2.min(), h2.max()))
    print('spawn', data['spawn'], 'sites', data['eaSites'], 'burn', data['burn'])
    S = 5; g = np.clip((h2 - 3) / 120, 0, 1)
    img = np.zeros((n, n, 3)); img[:] = (np.c_[g.ravel() * 200 + 40, g.ravel() * 160 + 30, g.ravel() * 90 + 20]).reshape(n, n, 3)
    img[k2 == 10] = [170, 70, 40]
    img = img[::-1]
    im = Image.fromarray(img.astype(np.uint8)).resize((n * S, n * S), Image.NEAREST); d = ImageDraw.Draw(im)
    P = lambda x, z: ((x - x0) / step * S, (z - (z0 - (n - 1) * step)) / step * S)
    b = [P(*p) for p in data['border']]; d.line(b + [b[0]], fill=(255, 210, 90), width=2)
    for t in data['eaSites'] + [{'x': data['spawn']['x'], 'z': data['spawn']['z']}, data['burn']]:
        sx, sz = P(t['x'], t['z']); d.ellipse([sx - 5, sz - 5, sx + 5, sz + 5], outline=(255, 255, 255), width=2)
    os.makedirs(SCRATCH, exist_ok=True); im.save(os.path.join(SCRATCH, 'glass_cut.png'))


if __name__ == '__main__':
    main()
