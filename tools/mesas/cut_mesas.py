#!/usr/bin/env python3
"""cut_mesas.py: the Red Mesas at one third, taken from Eleven Altars' own cut of Christopher's map.

    python3 -I tools/mesas/cut_mesas.py     writes game/mesas/mesas_data.js (and a picture of the cut in
                                            /home/claude/work/mesas/scratch/mesas_cut.png)

Copied from tools/mirrormere/cut_mirrormere.py (Mirrormere's cutter, not changed). What it reads (never writes): Eleven
Altars' game/src/regions/mesas.js, its own cut of the Red Mesas from the map of Aethermoor (atlas 3900, 1528; a 3.92 km
square at true size, one height and one kind of ground every 40 m, the canyon rim as the border, the sun temple's site).

What it writes, at ONE THIRD (Home Isle's size), the same way as Mirrormere's:
  - lengths a third (the 40 m grid becomes 13.33 m, the frame 1.307 km, the border, the start and the site a third out)
  - heights a third, measured from Eleven Altars' water level (3 m): (h - 3) / 3 + 3. The Red Mesas hold no water, so
    this keeps the same rule as the other lands and every slope its steepness
  - turned the way Home Isle is (x east, z SOUTH)
  - the colour-change spot (the corruption) 100 km away: none placed
  - the sun temple's site: its middle a third out, as everything else; its radius (the level ground round it) is NOT a
    third: the temple and the great altar on it are full size (Christopher, Dec 8: "landmarks should be full size"), so
    the ground kept level for them is SITE_R metres (Eleven Altars' 34 m would be 11.3 m, less than the temple's own
    platform, 11 m from its middle to the side of its lowest step). A call he can overrule.
"""
import json, os
import numpy as np
from PIL import Image, ImageDraw

EA = os.environ.get('ALTARS_EA', '/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-/game/src')
SRC = os.path.join(EA, 'regions', 'mesas.js')
REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
OUT = os.path.join(REPO, 'game', 'mesas', 'mesas_data.js')
SCRATCH = '/home/claude/work/mesas/scratch'
K = 1 / 3            # lengths and heights: one third
WL = 3.0             # Eleven Altars' water level (world.js WL)
SITE_R = 16.0        # the sun temple's level ground, metres (full-size temple; see above)


def third_h(h):
    return (h - WL) * K + WL


def main():
    s = open(SRC).read(); D = json.loads(s[s.index('{'):s.rindex('}') + 1])
    C = D['coarse']; n = C['n']
    h = np.array(C['h'], float).reshape(n, n) / 10          # row 0 = the north edge (Eleven Altars: z north)
    k = np.array([int(c, 16) for c in C['k']]).reshape(n, n)
    h2 = third_h(h[::-1, :]); k2 = k[::-1, :]               # row 0 = the south edge here (RegionWorld: z = z0 - j * step)
    step = C['step'] * K; x0 = C['x0'] * K; z0 = -(C['z0'] - (n - 1) * C['step']) * K
    flip = lambda p: [round(p[0] * K, 2), round(-p[1] * K, 2)]
    sp = D['spawn']
    sites = [{'name': t['name'], 'r': SITE_R, 'rFull': t['r'], 'x': round(t['x'] * K, 2), 'z': round(-t['z'] * K, 2)} for t in D.get('sites', [])]
    data = {
        'id': 'mesas', 'n': 9, 'name': 'Red Mesas', 'wall': D['wall'], 'edge': D.get('edge', 'mesas'),
        'method': "Eleven Altars' own cut of the map (regions/mesas.js) at one third size, turned to z south",
        'atlas': {'centre': D['atlas']['centre'], 'metresPerPixel': D['atlas']['metresPerPixel'] * K},
        'size': D['size'] * K, 'yOffset': third_h(D['yOffset']), 'reach': D['reach'] * K, 'fen': False,
        'scale': {'k': K, 'flipZ': True, 'eaWL': WL, 'eaYOffset': D['yOffset']},
        'coarse': {'n': n, 'step': step, 'x0': x0, 'z0': z0,
                   'h': [int(round(v * 10)) for v in h2.ravel()], 'k': ''.join('%x' % v for v in k2.ravel())},
        'border': [flip(p) for p in D['border']],
        'spawn': {'x': round(sp['x'] * K, 2), 'z': round(-sp['z'] * K, 2), 'lookX': round(sp['lookX'] * K, 2), 'lookZ': round(-sp['lookZ'] * K, 2)},
        'sites': sites,
        'mapFull': D.get('map', {}),
        'corrupt': {'x': 100000, 'z': 100000, 'r': 1, 'blend': 1},
    }
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT + '.new', 'w') as f:
        f.write("// The Red Mesas: Eleven Altars' own cut of the map (game/src/regions/mesas.js) at one third size, by\n")
        f.write("// tools/mesas/cut_mesas.py. Do not edit by hand; cut again. x east, z south, metres, the frame's middle at (0, 0).\n")
        f.write('export default ' + json.dumps(data, separators=(',', ':')) + ';\n')
    os.replace(OUT + '.new', OUT)
    B = np.array(data['border'])
    print('wrote', OUT, '%.0f KB' % (os.path.getsize(OUT) / 1024))
    print('grid %d x %d cells of %.2f m; frame %.0f m' % (n, n, step, data['size']))
    print('border extent x %.0f..%.0f z %.0f..%.0f' % (B[:, 0].min(), B[:, 0].max(), B[:, 1].min(), B[:, 1].max()))
    print('heights %.1f..%.1f m; kinds %s' % (h2.min(), h2.max(), dict(zip(*np.unique(k2, return_counts=True)))))
    print('spawn', data['spawn'], 'sites', sites)
    S = 5; g = np.clip((h2 - h2.min()) / (h2.max() - h2.min()), 0, 1)
    img = np.zeros((n, n, 3)); img[:] = (30 + g * 200)[..., None]; img[k2 == 9] *= [1.0, 0.8, 0.6]; img[k2 == 10] *= [1.0, 0.6, 0.45]
    img = img[::-1]
    im = Image.fromarray(img.astype(np.uint8)).resize((n * S, n * S), Image.NEAREST); d = ImageDraw.Draw(im)
    P = lambda x, z: ((x - x0) / step * S, (z - (z0 - (n - 1) * step)) / step * S)
    b = [P(*p) for p in data['border']]; d.line(b + [b[0]], fill=(255, 210, 90), width=2)
    sx, sz = P(data['spawn']['x'], data['spawn']['z']); d.ellipse([sx - 5, sz - 5, sx + 5, sz + 5], fill=(255, 255, 0))
    for t in sites: tx, tz = P(t['x'], t['z']); d.ellipse([tx - 6, tz - 6, tx + 6, tz + 6], outline=(80, 255, 230), width=2)
    os.makedirs(SCRATCH, exist_ok=True); im.save(os.path.join(SCRATCH, 'mesas_cut.png'))


if __name__ == '__main__':
    main()
