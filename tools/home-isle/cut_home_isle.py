#!/usr/bin/env python3
"""cut_home_isle.py: cuts Home Isle out of Christopher's map of Aethermoor at Coven's size (one third).

    python3 -I tools/home-isle/cut_home_isle.py      writes game/home-isle/isle_data.js (and a picture of the cut in
                                                     /home/claude/work/home-isle/scratch/isle_cut.png)

What it reads (never writes):
  - Coven of the Moon Faire's map pictures, game/art/world/aethermoor-terrain-height.png and -kinds.png: the island's
    outline, its heights and its kinds of ground (one picture pixel = 4 atlas pixels = 40 m on the map). Decoded as
    Coven's own engine/land/atlas.js does. Eleven Altars' map (map/aethermoor-map.html) started as this same map.
  - Where the island is: Eleven Altars' docs/regions.md puts Home Isle at atlas 420, 2732 (1 atlas pixel = 10 m), and
    its tools/mapedit/patch_island.py centres the valley there (picture pixel 105, 683): the island's middle.

What it writes: the same kind of data file as Eleven Altars' region kit (tools/regionkit/cut.py) and the test meadow's
cut_meadow.py, so Eleven Altars' RegionWorld can make it playable:
  - a grid of heights, ground kinds and water levels, one cell per map pixel (40 m on the map = 13.33 m here)
  - the border (where the walk ends): the coast pushed 100 m out to sea (Altars: the swimmer's limit; see the doc)
  - the start, and the spots of Eleven Altars' landmarks (kept clear and level, built in step 2)

The Moonwood valley itself is NOT in this file: the page works it out from Eleven Altars' own valley code (its world.js
heightFn), at one third, when it starts (game/home-isle/isle_world.js). That is how its 2 km valley keeps its detail.

Frame: x east, z south (Coven's way round, as the test meadow), metres, the valley's middle at (0, 0).
Heights: a third of the map's, all lifted 2 m so the valley's lake lies at Eleven Altars' own water level (3 m) and
the sea at 2 m (on his map the valley's water sits 3 m above the sea: at one third, 1 m).
"""
import json, math, os
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
from skimage import measure

COVEN = '/home/claude/chriskizer91-ops/coven-of-the-moon-faire/game/art/world/'
REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
OUT = os.path.join(REPO, 'game', 'home-isle', 'isle_data.js')
SCRATCH = '/home/claude/work/home-isle/scratch'
K = 10 / 3                      # metres here per atlas pixel (Coven: one third size)
VK = 1 / 3                      # heights: a third too
CENTRE = (420.0, 2732.0)        # Home Isle's valley, atlas pixels (Eleven Altars' docs/regions.md)
STEP = 4 * K                    # one map pixel = 40 m on the map = 13.33 m here
SIZE = 2200.0                   # the frame (ground) is 2.2 km square round the valley's middle
LIFT = 2.0                      # the sea at 2 m, the valley's lake at 3 m (Eleven Altars' WL)
SEA_OUT = 100.0                 # Altars: the border lies this far out to sea from the island's coast
EDGE_FADE = (230.0, 70.0)       # Altars: within 230 m of the frame's edge, other land sinks under the sea (no cut faces)
# Eleven Altars' valley, as its game builds it (game/src/world.js, layout.js), at one third. Its +z is north; here z is
# south, so its z is turned round (the valley lies as Eleven Altars' own map and minimap show it).
APO = 970 / 3                   # the ten-sided rim's crest, metres from the middle to a flat side
SKIRT = 400 / 3                 # Eleven Altars' patch_island.py: the rim's outer slope runs 400 m out (at one third)


def ea_edge(x, z):
    """Eleven Altars' edgeD at one third: 0 in the middle, 1 on the rim's crest (works on arrays)."""
    s = 0.0
    for k in range(10):
        d = (x * math.cos(k * math.pi / 5) + (-z) * math.sin(k * math.pi / 5)) / APO
        s = s + np.where(d > 0, np.maximum(d, 0) ** 24, 0)
    return s ** (1 / 24)


def load():
    h = np.asarray(Image.open(COVEN + 'aethermoor-terrain-height.png').convert('RGBA')).astype(np.float64)
    k = np.asarray(Image.open(COVEN + 'aethermoor-terrain-kinds.png').convert('RGBA'))[:, :, 0].astype(np.int32)
    HT = ((h[:, :, 0] * 256 + h[:, :, 1]) / 10 - 100) * 10     # metres above the sea, as atlas.js decodes it
    return HT, k


# Eleven Altars' landmarks in its valley (game/src/layout.js and world.js at commit a04b5ed), its metres (+z north),
# and how far round each its own game keeps trees away (KEEPOUT) or levels the ground (LEVEL / FLAT). Step 2 builds them.
LANDMARKS = [
    ('Moonstair', 118, -418, 16), ('Windneedle', -255, -112, 18), ('Hidden Library (behind the falls)', -609.5, 441.7, 26),
    ('The falls (Veilfall)', -598, 432, 14), ('Elderhollow', -135, 545, 24), ('Thimble Cottage', 305, -525, 18),
    ('Wellstair', -395, -585, 16), ('Starfall Observatory (on the Low Mesa)', 512, 92, 20), ('Lantern Mesa beacon', 632, 22, 14),
    ('Sky Garden (floats above; its updraft well)', 160, -150, 8), ('Updraft well', -246, -110, 4), ('Updraft well', -261, -120, 4),
    ('Updraft well (Moonstair)', 109, -412, 4),
]
ALTARS = [   # the eleven little altars (world.js ALTARS); the Thornroot Altar is one of them
    ('Moon Circle Altar', 0, -470), ('Rootcradle Altar', -110, 300), ('Hollow Stump Altar', 250, -80), ('Glowcap Altar', -520, 80),
    ('Thornroot Altar', 470, 330), ('Borrowed Flame Altar', -40, 620), ('Briar Bell Altar', -300, -420), ('Glasswater Altar', -420, 201),
    ("Weaver's Altar", 200, -600), ('Star Orrery Altar', 300, 600), ('Alderroot Altar', -560, -470),
]
EA_SPAWN = (0, -525)            # Eleven Altars' own start in the valley (world.js SPAWN)


def here(X, Z):
    """Eleven Altars' valley metres -> this frame (one third, z turned round)."""
    return (round(X / 3, 2), round(-Z / 3, 2))


def main():
    HT, KD = load()
    Hh, Ww = HT.shape
    half = SIZE / 2 + 2 * STEP
    n = int(math.ceil(2 * half / STEP)) + 1
    x0, z0 = -half, half                  # row 0 is the largest z (RegionWorld reads row j at z0 - j * step)
    xs = x0 + np.arange(n) * STEP
    zs = z0 - np.arange(n) * STEP
    X, Z = np.meshgrid(xs, zs)            # [j, i]
    ax, ay = CENTRE[0] + X / K, CENTRE[1] + Z / K
    px = np.clip(np.round(ax / 4 - 0.5).astype(int), 0, Ww - 1); py = np.clip(np.round(ay / 4 - 0.5).astype(int), 0, Hh - 1)
    hs = HT[py, px] * VK + LIFT
    ks = KD[py, px].copy()
    # Altars: other land near the frame's edge sinks under the sea (the next island along, the mainland's tip), so the
    # ground never ends in a cut face; seen across the sea through the dusk haze they are low shapes
    edge = SIZE / 2 - np.maximum(np.abs(X), np.abs(Z))
    fk = np.clip((EDGE_FADE[0] - edge) / (EDGE_FADE[0] - EDGE_FADE[1]), 0, 1); fk = fk * fk * (3 - 2 * fk)
    hs = hs * (1 - fk) + (LIFT - 14) * fk
    ks[(fk > 0.5) & (hs < LIFT)] = 0
    # the island: the map's land joined to the cell under the valley's middle, plus the rim's outer slope (Eleven
    # Altars' skirt, which on his map reaches out over the sea north and south of the valley)
    land = (ks != 0)
    ed = ea_edge(X, Z)
    land = land | (ed < 1 + SKIRT * 0.75 / APO)
    lab, _ = ndimage.label(land)
    main = lab == lab[n // 2, n // 2]
    # the border: 100 m out to sea from the island's coast, smoothed (the swimmer's limit; Eleven Altars' edge wind still
    # blows back anyone who glides out over the sea)
    dist = ndimage.distance_transform_edt(~main) * STEP
    dist = ndimage.gaussian_filter(dist, 1.2)
    cs = measure.find_contours(dist, SEA_OUT)
    c = max(cs, key=len)
    pts = [(x0 + p[1] * STEP, z0 - p[0] * STEP) for p in c]
    # thin to about one point every 18 m
    border, acc = [pts[0]], 0.0
    for a, b in zip(pts, pts[1:]):
        acc += math.hypot(b[0] - a[0], b[1] - a[1])
        if acc >= 18: border.append(b); acc = 0.0
    border = [[round(p[0], 1), round(p[1], 1)] for p in border]
    wl = np.full_like(hs, LIFT)          # every water outside the valley is the sea (the valley's lake: isle_world.js)
    hd = [int(round(v * 10)) for v in hs.ravel()]
    wd = [int(round(v * 10)) for v in wl.ravel()]
    kk = ''.join('%x' % min(12, v) for v in ks.ravel())
    spawn = here(*EA_SPAWN)
    data = {
        'id': 'home-isle', 'n': 1, 'name': 'Home Isle', 'wall': 'The sea, with currents too strong to swim',
        'method': "Coven of the Moon Faire's map at one third size, with Eleven Altars' Moonwood valley set in at one third",
        'atlas': {'centre': list(CENTRE), 'metresPerPixel': K}, 'size': SIZE, 'yOffset': LIFT, 'island': True,
        'valley': {'scale': 1 / 3, 'flipZ': True, 'lift': LIFT, 'apo': APO, 'skirt': SKIRT, 'eaWL': 3},
        'coarse': {'n': n, 'step': STEP, 'x0': x0, 'z0': z0, 'h': hd, 'k': kk, 'w': wd},
        'border': border, 'spawn': {'x': spawn[0], 'z': spawn[1], 'lookX': 0, 'lookZ': 0},
        'sites': [],
        'landmarks': [{'name': nm, 'x': here(X_, Z_)[0], 'z': here(X_, Z_)[1], 'r': round(r / 3, 1)} for nm, X_, Z_, r in LANDMARKS],
        'altars': [{'name': nm, 'x': here(X_, Z_)[0], 'z': here(X_, Z_)[1], 'r': 2.4} for nm, X_, Z_ in ALTARS],
        # no corruption is placed in step 1: the meadow's colour-change spot is kept but put 100 km away, so nothing changes
        # colour (a radius of 0 would mean "everywhere" to the shaders)
        'corrupt': {'x': 100000, 'z': 100000, 'r': 1, 'blend': 1},
    }
    with open(OUT + '.new', 'w') as f:
        f.write("// Home Isle: cut from Christopher's map of Aethermoor at one third size by tools/home-isle/cut_home_isle.py.\n")
        f.write("// Do not edit by hand; cut again. x east, z south, metres, the Moonwood valley's middle at (0, 0).\n")
        f.write('export default ' + json.dumps(data, separators=(',', ':')) + ';\n')
    os.replace(OUT + '.new', OUT)
    # numbers
    inside = measure.points_in_poly(np.c_[X.ravel(), Z.ravel()], np.array(border)).reshape(X.shape)
    isl = main & (ks != 0) | (main & (ed < 1 + SKIRT / APO))
    bx = [p[0] for p in border]; bz = [p[1] for p in border]
    print('wrote', OUT, '%.0f KB' % (os.path.getsize(OUT) / 1024))
    print('grid %d x %d cells of %.2f m; frame %.0f m' % (n, n, STEP, SIZE))
    print('island land cells %d = %.2f km2 (map only, before the rim skirt: %.2f km2)' % (isl.sum(), isl.sum() * STEP * STEP / 1e6, (main & (ks != 0)).sum() * STEP * STEP / 1e6))
    print('island extent x %.0f..%.0f z %.0f..%.0f' % (X[isl].min(), X[isl].max(), Z[isl].min(), Z[isl].max()))
    print('border points %d, extent x %.0f..%.0f z %.0f..%.0f, inside area %.2f km2' % (len(border), min(bx), max(bx), min(bz), max(bz), inside.sum() * STEP * STEP / 1e6))
    print('map heights on the island (here): %.1f to %.1f m' % (hs[main & (ks != 0)].min(), hs[main & (ks != 0)].max()))
    print('spawn', spawn)
    # a picture of the cut: the map's heights and kinds, the border (gold), the valley's crest (white), the frame's fade
    pal = {0: (20, 40, 120), 1: (40, 90, 200), 2: (40, 80, 190), 3: (20, 80, 40), 4: (60, 130, 50), 5: (140, 190, 90), 6: (200, 190, 110), 8: (220, 210, 150)}
    S = 4; img = np.zeros((n * S, n * S, 3), np.uint8)
    for j in range(n):
        for i in range(n):
            col = np.array(pal.get(int(ks[j, i]), (150, 150, 150)), float) * (0.5 + 0.5 * np.clip((hs[j, i] - LIFT) / 110, 0, 1))
            img[(n - 1 - j) * S:(n - j) * S, i * S:(i + 1) * S] = np.clip(col, 0, 255)
    im = Image.fromarray(img); d = ImageDraw.Draw(im)
    P = lambda x, z: ((x - x0) / STEP * S, (z - (z0 - (n - 1) * STEP)) / STEP * S)
    # image row 0 = north (smallest z): row = (n-1-j) where z = z0 - j*STEP -> row = (z - zmin)/STEP
    pts2 = [P(x, z) for x, z in border]; d.line(pts2 + [pts2[0]], fill=(255, 210, 90), width=2)
    crest = []
    for t in range(200):
        a = t / 200 * 2 * math.pi; r = 1.0
        for _ in range(30): r *= 1 / float(ea_edge(np.array(math.cos(a) * r * APO), np.array(math.sin(a) * r * APO)))
        crest.append(P(math.cos(a) * r * APO, math.sin(a) * r * APO))
    d.line(crest + [crest[0]], fill=(255, 255, 255), width=1)
    os.makedirs(SCRATCH, exist_ok=True)
    im.save(os.path.join(SCRATCH, 'isle_cut.png'))


if __name__ == '__main__':
    main()
