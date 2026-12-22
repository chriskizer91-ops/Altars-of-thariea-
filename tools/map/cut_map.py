#!/usr/bin/env python3
"""cut_map.py: brings one land onto Christopher's Tidemark map (Dec 21, 2026: "I want that to be the source of Truth").

    node sample_map.mjs <land>                 (once: the map's own ground and water, sampled over the land's frame)
    python3 -I tools/map/cut_map.py <land> ... writes the land's *_data.js again, and its *_far.js

What it changes in a land's data file (made first by tools/<land>/cut_<land>.py, which stays the record of the frame, the
border, the start and the sites): nothing moves sideways; every height, kind of ground and water level comes from the map.
  coarse.h, coarse.k, coarse.w   the 40 m grid (13.33 m here), from lands/aethermoor/engine-*.png
  fine                           the map's ground (AETHER.groundY) every 13.3 m (4.44 m here), 2 cm steps; and its water levels
  yOffset, scale                 the water of the land stays at 3 m here, so the lift is the map's own level at that water
*_far.js: the land round the frame, in Eleven Altars' far land form (edges/farland.js), from the same two pictures.
Reads (never writes) the maps repo: lands/aethermoor/engine-height.png and engine-kinds.png.
"""
import base64, glob, io, json, os, sys
import numpy as np
from PIL import Image
MAPS = os.environ.get('THARIEA_MAPS', '/home/claude/chriskizer91-ops/thariea-system-maps') + '/lands/aethermoor/'
RAW = os.environ.get('MAP_RAW', '/home/claude/work/cut') + '/'
REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
WL, K = 3.0, 1 / 3
# the map's level (metres) that stands at 3 m in the game: the sea, or the land's own lake (None: a dry land, its old lift kept)
LEVEL = {'home-isle': 0.0, 'mirrormere': 24.1, 'bogmire': 3.0, 'heartwood': 6.0, 'northwood': None, 'harvest': None, 'stormwall': 0.0, 'frostcrown': None, 'mesas': None, 'glass': None, 'heartisle': 0.0, 'honeysuckle': 0.0}
MANY = {'bogmire', 'heartwood', 'mirrormere'}      # lands with water at several levels
SEA_AS_LAKE = {'stormwall'}                                       # Eleven Altars' cut writes this land's sea as kind 2 (swum and waded as a lake)


def pictures():
    a = np.asarray(Image.open(MAPS + 'engine-height.png').convert('RGB')).astype(float)
    return 256 * a[..., 0] + a[..., 1] - 1000 + a[..., 2] / 256, np.asarray(Image.open(MAPS + 'engine-kinds.png').convert('RGB'))[..., 0]


def b64(a): return base64.b64encode(a.tobytes()).decode()


def main(land):
    f = glob.glob(os.path.join(REPO, 'game', land, '*_data.js'))[0]; s = open(f).read(); head = s[:s.index('export default')]; D = json.loads(s[s.index('{'):s.rindex('}') + 1])
    H, KD = pictures(); C = D['coarse']; n = C['n']; cx, cy = D['atlas']['centre']
    D.setdefault('scale', {'k': K, 'flipZ': True})      # (Home Isle's own cut had none)
    if land == 'home-isle': D.pop('valley', None); C.pop('w', None)      # Eleven Altars' ten-sided valley is not on the map
    lift = -LEVEL[land] + WL if LEVEL[land] is not None else D['scale']['eaYOffset']      # game = (map + lift - 3) / 3 + 3
    here = lambda h: (h + lift - WL) * K + WL
    x = C['x0'] + np.arange(n) * C['step']; z = C['z0'] - np.arange(n) * C['step']        # row j at z0 - j * step (row 0 the south edge)
    I = np.clip(np.floor((cx * 10 + x * 3) / 40 + 1e-6).astype(int), 0, 1151); J = np.clip(np.floor((cy * 10 + z * 3) / 40 + 1e-6).astype(int), 0, 767)
    m = json.load(open(RAW + land + '.json')); fn = m['n']; g = np.fromfile(RAW + land + '.g.f32', 'f4').reshape(fn, fn); w = np.fromfile(RAW + land + '.w.f32', 'f4').reshape(fn, fn); fk = np.fromfile(RAW + land + '.k.u8', 'u1').reshape(fn, fn)
    k2 = KD[J][:, I].copy()
    if land in SEA_AS_LAKE: k2[k2 == 0] = 2
    C['h'] = [int(round(v * 10)) for v in here(H[J][:, I]).ravel()]; C['k'] = ''.join('%x' % v for v in k2.ravel())
    D['yOffset'] = here(0.0); D['scale']['eaYOffset'] = lift; D['map'] = "Christopher's Tidemark map (Dec 21, 2026)"
    fine = {'n': fn, 'step': m['st'], 'x0': m['x0'], 'z0': m['x0'], 'u': 0.02, 'h': b64(np.clip(np.round(here(g) / 0.02), -32000, 32000).astype('<i2'))}   # row j at z0 + j * step (row 0 the north edge)
    if land in MANY:
        wet = w > g - 0.3; lv = np.where(wet, w, np.nan)
        from scipy import ndimage
        idx = ndimage.distance_transform_edt(~wet, return_distances=False, return_indices=True); lv = lv[idx[0], idx[1]]
        fine['w'] = b64(np.round(here(lv) / 0.02).astype('<i2')); fine['dry'] = b64(np.packbits(~(w > g)).astype('u1'))
        jj = np.clip(np.round((z - m['x0']) / m['st']).astype(int), 0, fn - 1); ii = np.clip(np.round((x - m['x0']) / m['st']).astype(int), 0, fn - 1)
        C['w'] = [int(round(v * 10)) for v in here(lv[jj][:, ii]).ravel()]
    if LEVEL[land] is None: D['oneLevel'] = D['yOffset']; C.pop('w', None)      # no water of its own: only the map's sea, far below or at its coast
    D['fine'] = fine
    with open(f + '.new', 'w') as o: o.write((head if 'tools/map/cut_map.py' in head else head + "// Then brought onto Christopher's Tidemark map by tools/map/cut_map.py: its heights, kinds of ground and water.\n") + 'export default ' + json.dumps(D, separators=(',', ':')) + ';\n')
    os.replace(f + '.new', f)
    # the far land: 300 x 300 map pixels round the land's middle, and the whole map at 160 m
    def png(h, k): v = np.clip(np.round(h + 1000), 0, 65535).astype(int); a = np.stack([v >> 8, v & 255, k.astype(int)], -1).astype(np.uint8); b = io.BytesIO(); Image.fromarray(a).save(b, 'PNG', optimize=True); return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()
    N = 300; x0 = int(round(cx / 4)) - N // 2; y0 = int(round(cy / 4)) - N // 2; jy = np.arange(y0, y0 + N); ix = np.arange(x0, x0 + N); out = (jy < 0) | (jy > 767), (ix < 0) | (ix > 1151)
    hn = H[np.clip(jy, 0, 767)][:, np.clip(ix, 0, 1151)].copy(); kn = KD[np.clip(jy, 0, 767)][:, np.clip(ix, 0, 1151)].copy(); hn[out[0]] = -150; hn[:, out[1]] = -150; kn[out[0]] = 0; kn[:, out[1]] = 0
    hf = H.reshape(192, 4, 288, 4).mean((1, 3)); kf = KD[2::4, 2::4]
    far = {'name': land, 'atlas': [cx, cy], 'near': {'png': png(hn, kn), 'x0': x0, 'y0': y0, 'w': N, 'h': N}, 'far': {'png': png(hf, kf), 'x0': 0, 'y0': 0, 'w': 288, 'h': 192}}
    ff = f.replace('_data.js', '_far.js'); open(ff, 'w').write("// The land round this one, from Christopher's Tidemark map (tools/map/cut_map.py; the form is Eleven Altars' edges/farland.js).\nexport const FARLAND = " + json.dumps(far) + ';\n')
    print(land, 'lift %.2f' % lift, 'data %.0f KB' % (os.path.getsize(f) / 1024), 'far %.0f KB' % (os.path.getsize(ff) / 1024), 'heights here %.1f..%.1f' % (here(g.min()), here(g.max())))


for a in sys.argv[1:]: main(a)
