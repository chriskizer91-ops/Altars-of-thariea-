#!/usr/bin/env python3
"""cut_heartisle.py: the Heartisle at one third, taken from Eleven Altars' own cut of Christopher's map.
(Copied from tools/mirrormere/cut_mirrormere.py; what is the Heartisle's own is marked "Heartisle:".)

    python3 -I tools/heartisle/cut_heartisle.py     writes game/heartisle/heart_data.js (and a picture of the cut in
                                                    /home/claude/work/heartisle/scratch/heart_cut.png)

What it reads (never writes): Eleven Altars' game/src/regions/heartisle.js. That file is Eleven Altars' own cut of the
island in the Hearthsea from the map of Aethermoor (its tools/regionkit/cut.py and island.py, at atlas 2336, 1216; a
3.28 km square at true size, one height and one kind of ground every 40 m, a border out in the sea round the island, the
start at the causeway's foot, and one kept site: Hearthstone Keep, levelled out to 122 m).

What it writes: the same kind of data file at ONE THIRD (Home Isle's size):
  - lengths a third: the 40 m grid becomes 13.33 m, the frame 1.227 km, the border and the start a third as far out
  - heights a third, measured from the lake: (h - 3) / 3 + 3, so the lake stays at Eleven Altars' own water level (3 m),
    as Home Isle's valley lake does, and every slope keeps its steepness
  - turned the way Home Isle is (x east, z SOUTH), so north is ahead when you face north. Eleven Altars' file has z north,
    and its 3D world shows the land as a mirror image of its map; this way round matches the map (as Home Isle's call 1).
  - the colour-change spot (the corruption) put 100 km away, as Home Isle's step 1: none placed.
"""
import json, os
import numpy as np
from PIL import Image, ImageDraw

EA = os.environ.get('ALTARS_EA', '/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-/game/src')
SRC = os.path.join(EA, 'regions', 'heartisle.js')
REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
OUT = os.path.join(REPO, 'game', 'heartisle', 'heart_data.js')
SCRATCH = '/home/claude/work/heartisle/scratch'
K = 1 / 3            # lengths and heights: one third
WL = 3.0             # Eleven Altars' water level (world.js WL): the sea stays here (Heartisle: waterLevelMap 0, yOffset 3)


def third_h(h):     # a height in metres, from the lake: a third as high above (or below) it
    return (h - WL) * K + WL


def main():
    s = open(SRC).read(); D = json.loads(s[s.index('{'):s.rindex('}') + 1])
    C = D['coarse']; n = C['n']
    h = np.array(C['h'], float).reshape(n, n) / 10          # row 0 = the north edge (Eleven Altars: z north)
    k = np.array([int(c, 16) for c in C['k']]).reshape(n, n)
    # Altars: z south here, so row 0 must be the SOUTH edge (RegionWorld reads row j at z = z0 - j * step)
    h2 = third_h(h[::-1, :]); k2 = k[::-1, :]
    step = C['step'] * K; x0 = C['x0'] * K; z0 = -(C['z0'] - (n - 1) * C['step']) * K
    flip = lambda p: [round(p[0] * K, 2), round(-p[1] * K, 2)]
    sp = D['spawn']
    data = {
        'id': 'heartisle', 'n': 11, 'name': 'The Heartisle', 'wall': D['wall'],
        'method': "Eleven Altars' own cut of the map (regions/heartisle.js) at one third size, turned to z south",
        'island': True,
        'atlas': {'centre': D['atlas']['centre'], 'metresPerPixel': D['atlas']['metresPerPixel'] * K},
        'size': D['size'] * K, 'yOffset': third_h(D['yOffset']), 'reach': D['reach'] * K,
        'scale': {'k': K, 'flipZ': True, 'eaWL': WL, 'eaYOffset': D['yOffset']},
        'coarse': {'n': n, 'step': step, 'x0': x0, 'z0': z0,
                   'h': [int(round(v * 10)) for v in h2.ravel()], 'k': ''.join('%x' % v for v in k2.ravel())},
        'border': [flip(p) for p in D['border']],
        'spawn': {'x': round(sp['x'] * K, 2), 'z': round(-sp['z'] * K, 2), 'lookX': round(sp['lookX'] * K, 2), 'lookZ': round(-sp['lookZ'] * K, 2)},
        # Heartisle: the keep's site. Its place a third as far out, its radius NOT a third: Hearthstone Keep is a landmark
        # and stands at its full size (the ring wall 105 m round), so the ground is levelled for the whole keep
        'sites': [{'name': t['name'], 'r': t['r'], 'x': round(t['x'] * K, 2), 'z': round(-t['z'] * K, 2)} for t in D.get('sites', [])],
        'mapFull': D.get('map', {}),
        'corrupt': {'x': 100000, 'z': 100000, 'r': 1, 'blend': 1},
    }
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT + '.new', 'w') as f:
        f.write("// The Heartisle: Eleven Altars' own cut of the map (game/src/regions/heartisle.js) at one third size, by\n")
        f.write("// tools/heartisle/cut_heartisle.py. Do not edit by hand; cut again. x east, z south, metres, the frame's middle at (0, 0).\n")
        f.write('export default ' + json.dumps(data, separators=(',', ':')) + ';\n')
    os.replace(OUT + '.new', OUT)
    B = np.array(data['border'])
    print('wrote', OUT, '%.0f KB' % (os.path.getsize(OUT) / 1024))
    print('grid %d x %d cells of %.2f m; frame %.0f m' % (n, n, step, data['size']))
    print('border extent x %.0f..%.0f z %.0f..%.0f' % (B[:, 0].min(), B[:, 0].max(), B[:, 1].min(), B[:, 1].max()))
    print('heights %.1f..%.1f m; dry cells %d (%.3f km2 at a third)' % (h2.min(), h2.max(), (h2 > WL).sum(), (h2 > WL).sum() * step * step / 1e6))
    print('sites', data['sites'])
    print('spawn', data['spawn'])
    # a picture: heights, water, border (north up, east right)
    S = 5; g = np.clip((h2 - 3) / 60, 0, 1)
    img = np.zeros((n, n, 3)); img[:] = (30 + g * 200)[..., None]
    img[h2 <= WL] = [20, 40, 120]
    img = img[::-1]                       # image row 0 = north = the largest row index here
    im = Image.fromarray(img.astype(np.uint8)).resize((n * S, n * S), Image.NEAREST); d = ImageDraw.Draw(im)
    P = lambda x, z: ((x - x0) / step * S, (z - (z0 - (n - 1) * step)) / step * S)
    b = [P(*p) for p in data['border']]; d.line(b + [b[0]], fill=(255, 210, 90), width=2)
    sx, sz = P(data['spawn']['x'], data['spawn']['z']); d.ellipse([sx - 5, sz - 5, sx + 5, sz + 5], fill=(255, 255, 0))
    for t in data['sites']:
        tx, tz = P(t['x'], t['z']); r = t['r'] / step * S; d.ellipse([tx - r, tz - r, tx + r, tz + r], outline=(255, 120, 90), width=2)
    os.makedirs(SCRATCH, exist_ok=True); im.save(os.path.join(SCRATCH, 'heart_cut.png'))


if __name__ == '__main__':
    main()
