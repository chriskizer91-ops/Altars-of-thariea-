#!/usr/bin/env python3
"""cut_frostcrown.py: Frostcrown Peaks at one third, taken from Eleven Altars' own cut of Christopher's map.

    python3 -I tools/frostcrown/cut_frostcrown.py    writes game/frostcrown/frost_data.js (and a picture of the cut in
                                                     /home/claude/work/frostcrown/scratch/frost_cut.png)

Copied from tools/mirrormere/cut_mirrormere.py (Mirrormere's cut is not changed). What it reads (never writes): Eleven
Altars' game/src/regions/frostcrown.js, its own cut of the snowfield from the map of Aethermoor (atlas 3532, 796; a 3.44 km
square at true size, one height and one kind of ground every 40 m, the snow line as the border, a start on the snowfield,
and its two ruins: the ice town and the observatory).

What it writes: the same kind of data file at ONE THIRD (Home Isle's size):
  - lengths a third: the 40 m grid becomes 13.33 m, the frame 1.147 km, the border and the start a third as far out
  - heights a third, measured from Eleven Altars' water level (3 m), as Mirrormere's: every slope keeps its steepness
  - turned the way Home Isle is (x east, z SOUTH)
  - the two ruins (its "sites") a third as far out, but their size (r) kept: the places are full size (Christopher, Dec 8)
  - the colour-change spot (the corruption) put 100 km away: none placed
"""
import json, os
import numpy as np
from PIL import Image, ImageDraw

EA = os.environ.get('ALTARS_EA', '/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-/game/src')
SRC = os.path.join(EA, 'regions', 'frostcrown.js')
REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
OUT = os.path.join(REPO, 'game', 'frostcrown', 'frost_data.js')
SCRATCH = '/home/claude/work/frostcrown/scratch'
K = 1 / 3
WL = 3.0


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
    sites = [{'name': t['name'], 'r': t['r'], 'x': round(t['x'] * K, 2), 'z': round(-t['z'] * K, 2), 'eaX': t['x'], 'eaZ': t['z']} for t in D.get('sites', [])]
    data = {
        'id': 'frostcrown', 'n': 8, 'name': 'Frostcrown Peaks', 'wall': D['wall'],
        'method': "Eleven Altars' own cut of the map (regions/frostcrown.js) at one third size, turned to z south",
        'atlas': {'centre': D['atlas']['centre'], 'metresPerPixel': D['atlas']['metresPerPixel'] * K},
        'size': D['size'] * K, 'yOffset': third_h(D['yOffset']), 'reach': D['reach'] * K,
        'scale': {'k': K, 'flipZ': True, 'eaWL': WL, 'eaYOffset': D['yOffset']},
        'coarse': {'n': n, 'step': step, 'x0': x0, 'z0': z0,
                   'h': [int(round(v * 10)) for v in h2.ravel()], 'k': ''.join('%x' % v for v in k2.ravel())},
        'border': [flip(p) for p in D['border']],
        'spawn': {'x': round(sp['x'] * K, 2), 'z': round(-sp['z'] * K, 2), 'lookX': round(sp['lookX'] * K, 2), 'lookZ': round(-sp['lookZ'] * K, 2)},
        'sites': sites,
        'mapFull': D.get('map', {}),
        'corrupt': {'x': 100000, 'z': 100000, 'r': 1, 'blend': 1},
    }
    with open(OUT + '.new', 'w') as f:
        f.write("// Frostcrown Peaks: Eleven Altars' own cut of the map (game/src/regions/frostcrown.js) at one third size, by\n")
        f.write("// tools/frostcrown/cut_frostcrown.py. Do not edit by hand; cut again. x east, z south, metres, the frame's middle at (0, 0).\n")
        f.write('export default ' + json.dumps(data, separators=(',', ':')) + ';\n')
    os.replace(OUT + '.new', OUT)
    B = np.array(data['border'])
    print('wrote', OUT, '%.0f KB' % (os.path.getsize(OUT) / 1024))
    print('grid %d x %d cells of %.2f m; frame %.0f m' % (n, n, step, data['size']))
    print('border extent x %.0f..%.0f z %.0f..%.0f' % (B[:, 0].min(), B[:, 0].max(), B[:, 1].min(), B[:, 1].max()))
    print('heights %.1f..%.1f m; kinds %s' % (h2.min(), h2.max(), {int(v): int((k2 == v).sum()) for v in np.unique(k2)}))
    print('spawn', data['spawn']); print('sites', sites)
    S = 5; g = np.clip((h2 - h2.min()) / max(1, h2.max() - h2.min()), 0, 1)
    img = np.zeros((n, n, 3)); img[:] = (30 + g * 200)[..., None]
    img[k2 == 11] *= [1.0, 0.8, 0.7]
    img = img[::-1]
    im = Image.fromarray(img.astype(np.uint8)).resize((n * S, n * S), Image.NEAREST); d = ImageDraw.Draw(im)
    P = lambda x, z: ((x - x0) / step * S, (z - (z0 - (n - 1) * step)) / step * S)
    b = [P(*p) for p in data['border']]; d.line(b + [b[0]], fill=(255, 210, 90), width=2)
    sx, sz = P(data['spawn']['x'], data['spawn']['z']); d.ellipse([sx - 5, sz - 5, sx + 5, sz + 5], fill=(255, 255, 0))
    for t in sites:
        tx, tz = P(t['x'], t['z']); d.ellipse([tx - 4, tz - 4, tx + 4, tz + 4], outline=(255, 80, 80), width=2)
    os.makedirs(SCRATCH, exist_ok=True); im.save(os.path.join(SCRATCH, 'frost_cut.png'))


if __name__ == '__main__':
    main()
