#!/usr/bin/env python3
"""cut_heartwood.py: the Heartwood at one third, taken from Eleven Altars' own cut of Christopher's map.

    python3 -I tools/heartwood/cut_heartwood.py     writes game/heartwood/hw_data.js (and a picture of the cut in
                                                    /home/claude/work/heartwood/scratch/hw_cut.png)

Made from tools/mirrormere/cut_mirrormere.py (the same rules), for Eleven Altars' game/src/regions/heartwood.js (read,
never written): its own cut of the old forest and its four green lakes from the map of Aethermoor (atlas 1532, 1496; a
2.8 km square at true size, one height and one kind of ground every 40 m, the border, a start on a lake shore, and the
four ruin sites its region kit keeps: the walled town, the chapel, the fallen belfry, the lakeside houses).

What it writes, at ONE THIRD (Home Isle's and Mirrormere's size):
  - lengths a third: the 40 m grid becomes 13.33 m, the frame 933 m, the border, the start and the sites' middles a
    third as far out. The sites' sizes (r) stay FULL size: the ruins on them are full size (Christopher, Dec 8:
    "landmarks should be full size")
  - heights a third, measured from Eleven Altars' water level (3 m): (h - 3) / 3 + 3, every slope keeping its steepness.
    The Heartwood's lakes each stand at their own height (the cut's per-cell water level, coarse.w): those levels are
    taken the same way, so each lake keeps its place above or below the others
  - turned the way Home Isle is (x east, z SOUTH)
  - the colour-change spot (the corruption) put 100 km away: none placed
"""
import json, os
import numpy as np
from PIL import Image, ImageDraw

EA = os.environ.get('ALTARS_EA', '/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-/game/src')
SRC = os.path.join(EA, 'regions', 'heartwood.js')
REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
OUT = os.path.join(REPO, 'game', 'heartwood', 'hw_data.js')
SCRATCH = '/home/claude/work/heartwood/scratch'
K = 1 / 3
WL = 3.0


def third_h(h):
    return (h - WL) * K + WL


def main():
    s = open(SRC).read(); D = json.loads(s[s.index('{'):s.rindex('}') + 1])
    C = D['coarse']; n = C['n']
    h = np.array(C['h'], float).reshape(n, n) / 10          # row 0 = the north edge (Eleven Altars: z north)
    k = np.array([int(c, 16) for c in C['k']]).reshape(n, n)
    w = np.array(C['w'], float).reshape(n, n) / 10
    h2 = third_h(h[::-1, :]); k2 = k[::-1, :]; w2 = third_h(w[::-1, :])
    step = C['step'] * K; x0 = C['x0'] * K; z0 = -(C['z0'] - (n - 1) * C['step']) * K
    flip = lambda p: [round(p[0] * K, 2), round(-p[1] * K, 2)]
    sp = D['spawn']
    data = {
        'id': 'heartwood', 'n': 4, 'name': 'The Heartwood', 'wall': D['wall'],
        'method': "Eleven Altars' own cut of the map (regions/heartwood.js) at one third size, turned to z south",
        'atlas': {'centre': D['atlas']['centre'], 'metresPerPixel': D['atlas']['metresPerPixel'] * K},
        'size': D['size'] * K, 'yOffset': third_h(D['yOffset']), 'reach': D['reach'] * K,
        'scale': {'k': K, 'flipZ': True, 'eaWL': WL, 'eaYOffset': D['yOffset']},
        'fen': False, 'edge': D.get('edge', 'heartwood'),
        'coarse': {'n': n, 'step': step, 'x0': x0, 'z0': z0,
                   'h': [int(round(v * 10)) for v in h2.ravel()], 'k': ''.join('%x' % v for v in k2.ravel()),
                   'w': [int(round(v * 10)) for v in w2.ravel()]},
        'border': [flip(p) for p in D['border']],
        'spawn': {'x': round(sp['x'] * K, 2), 'z': round(-sp['z'] * K, 2), 'lookX': round(sp['lookX'] * K, 2), 'lookZ': round(-sp['lookZ'] * K, 2)},
        'sites': [{'name': t['name'], 'r': t['r'], 'x': round(t['x'] * K, 2), 'z': round(-t['z'] * K, 2)} for t in D['sites']],
        'mapFull': D.get('map', {}),
        'corrupt': {'x': 100000, 'z': 100000, 'r': 1, 'blend': 1},
    }
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT + '.new', 'w') as f:
        f.write("// The Heartwood: Eleven Altars' own cut of the map (game/src/regions/heartwood.js) at one third size, by\n")
        f.write("// tools/heartwood/cut_heartwood.py. Do not edit by hand; cut again. x east, z south, metres, the frame's middle at (0, 0).\n")
        f.write('export default ' + json.dumps(data, separators=(',', ':')) + ';\n')
    os.replace(OUT + '.new', OUT)
    B = np.array(data['border'])
    print('wrote', OUT, '%.0f KB' % (os.path.getsize(OUT) / 1024))
    print('grid %d x %d cells of %.2f m; frame %.0f m' % (n, n, step, data['size']))
    print('border extent x %.0f..%.0f z %.0f..%.0f' % (B[:, 0].min(), B[:, 0].max(), B[:, 1].min(), B[:, 1].max()))
    print('heights %.1f..%.1f m; water levels %s' % (h2.min(), h2.max(), sorted(set(np.round(w2[k2 == 2], 2)))))
    print('spawn', data['spawn']); print('sites', data['sites'])
    S = 6; g = np.clip((h2 - h2.min()) / (h2.max() - h2.min()), 0, 1)
    img = np.zeros((n, n, 3)); img[:] = (30 + g * 200)[..., None]
    img[k2 == 2] = [40, 120, 90]; img[k2 == 1] = [60, 140, 200]
    img = img[::-1]
    im = Image.fromarray(img.astype(np.uint8)).resize((n * S, n * S), Image.NEAREST); d = ImageDraw.Draw(im)
    P = lambda x, z: ((x - x0) / step * S, (z - (z0 - (n - 1) * step)) / step * S)
    b = [P(*p) for p in data['border']]; d.line(b + [b[0]], fill=(255, 210, 90), width=2)
    for t in data['sites']:
        cx, cz = P(t['x'], t['z']); r = t['r'] / step * S; d.ellipse([cx - r, cz - r, cx + r, cz + r], outline=(255, 90, 90), width=2)
    sx, sz = P(data['spawn']['x'], data['spawn']['z']); d.ellipse([sx - 5, sz - 5, sx + 5, sz + 5], fill=(255, 255, 0))
    os.makedirs(SCRATCH, exist_ok=True); im.save(os.path.join(SCRATCH, 'hw_cut.png'))


if __name__ == '__main__':
    main()
