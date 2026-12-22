"""keep_tiles: the seamless stone Hearthstone Keep wears (heart_keep.js): dressed courses, one block's own face, flagstones, the rubble core of a broken wall.
Each is a height model of 2048 x 2048 points (8 million triangles), stone by stone, its grain from Christopher's photos, drawn down to 1024: colour, slope, the shadow in
the cracks, and one number a stone (so the same stone comes back in another shade each time the tile is laid). python places/keep_tiles.py [names]  -> work/h/causeway/kits/keep_tiles.js
Uses the noise, photo and course tools of landmarks_tiles.py."""
import sys, os, io, json, base64; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image
import landmarks_tiles as lt
from landmarks_tiles import N, F, gx, gy, noise, sm, photo, detail, blur, cells, pal, rows, lum, srgb
OUT = 1024; TMP = '/tmp/causeway/keep/'; KITS = '/home/claude/work/h/causeway/kits/'
STONE = [(.215, .205, .19), (.24, .225, .20), (.19, .186, .18), (.225, .218, .206), (.20, .182, .158), (.172, .172, .172), (.262, .248, .222), (.21, .196, .172), (.235, .205, .17)]
def edges(seed, H, hs):
    "the same course lines as landmarks_tiles.rows draws for this seed"
    g = np.random.default_rng(seed); h = []
    while sum(h) < H - hs[0] * .5: h.append(g.uniform(*hs))
    h = np.array(h) * H / sum(h); return np.concatenate([[0], np.cumsum(h)])
ASH = dict(seed=23, W=6.4, hs=(.36, .56), ws=(.62, 1.30))
def skin(seed, a, b, k=1.0):
    d1 = detail(photo('shared_rock_cliff', a), 40); d2 = detail(photo('map_rock', b, 90), 50); d3 = detail(photo('thorn_rock_mossy', a), 40); h = (blur(d1, 1.6) * .0042 + blur(d2, 2) * .0030 + blur(d3, 1.6) * .0022 + noise(seed, 40, 320, 1.7) * .0015) * k; return h, d1, d2, d3
def coursed(seed, W, H, hs, ws, joint, depth, tone=.2, wonk=.012, crackk=1.0, pillow=.028):
    D, ID, U, V, n = rows(seed, W, H, hs, ws); g = np.random.default_rng(seed + 9); R = g.random((n, 7)).astype(F)[ID]; hs_, d1, d2, d3 = skin(seed + 3, 3, 2); chip = noise(seed + 1, 14, 180, 1.4); big = noise(seed + 2, 5, 40)
    d = D - joint - np.maximum(0, chip - .1) * .013 - np.maximum(0, big - .35) * .045; face = sm(0, pillow, d); h = face * (.030 + .013 * (R[..., 0] - .5)) + face * ((R[..., 1] - .5) * U + (R[..., 2] - .5) * V) * wonk + face * hs_
    old = sm(.62, .9, R[..., 6] + .25 * noise(seed + 21, 6, 60)); h -= face * old * (.010 + .008 * noise(seed + 22, 20, 200, 1.3))                      # a stone here and there whose face has flaked away
    pit = sm(.6, 1.1, noise(seed + 4, 50, 320, .8)); h -= face * pit * .005; ck, _ = cells(seed + 5, 40, (noise(seed + 6, 4, 60) * .03, noise(seed + 7, 4, 60) * .03)); crack = sm(.0024, 0, ck[..., 1] - ck[..., 0]) * sm(.80, 1.0, R[..., 3] + noise(seed + 8, 3, 12) * .4) * crackk; h -= crack * face * .012
    lost = sm(-.3, .7, noise(seed + 11, 3, 24)); j = 1 - face; h += j * (noise(seed + 10, 40, 320, 1.6) * .003 - depth * (.35 + .65 * lost))
    c = pal(STONE, (R[..., 4] * 997).astype(int)) * (1 + tone * 2 * (R[..., 5] - .5))[..., None]; c = c * (1 + .27 * d1 + .15 * d2 + .10 * d3 + .13 * noise(seed + 12, 4, 60))[..., None]; c = c * (1 - .42 * crack - .25 * pit)[..., None]; c = c * (1 - .20 * old)[..., None]
    c = c * (.78 + .22 * sm(0, .09, d))[..., None]; c = c * (1 + .26 * sm(.004, .018, d) * sm(.05, .018, d) * sm(-.3, .7, chip))[..., None]; mort = F([.185, .172, .148]) * (1 + .3 * noise(seed + 14, 30, 400, 1) - .55 * lost)[..., None]; c = c * face[..., None] + mort * j[..., None]
    l = sm(.70, .90, noise(seed + 15, 10, 140, 1.5) + .25 * noise(seed + 16, 60, 500, .6)) * face; c = c + (F([.37, .37, .31]) - c) * (l * .42)[..., None]; l = sm(.88, 1.05, noise(seed + 17, 12, 140, 1.5)) * face; c = c + (F([.34, .215, .07]) - c) * (l * .38)[..., None]
    return h, c, R[..., 5] * .5 + R[..., 0] * .5
def T_ashlar(): a = ASH; return coursed(a['seed'], a['W'], a['W'], a['hs'], a['ws'], .007, .026) + (a['W'],)
def T_paving(): h, c, i = coursed(61, 4.8, 4.8, (.55, .95), (.6, 1.2), .008, .020, .16, .008, 1.0, .02); return h, c, i, 4.8
def T_block():
    "one dressed stone's face with no joint in it: the mason's strokes nearly worn away"
    W = 2.4; h, d1, d2, d3 = skin(5, 2, 1, 1.35); t = np.sin((gx * 61 + gy * 19 + .02 * noise(9, 3, 40) * 60) * 2 * np.pi) * sm(.2, .9, noise(8, 3, 30)); h = h + t * .0011 + noise(7, 2, 30, 2.2) * .008; pit = sm(.55, 1.05, noise(4, 30, 260, .8)); h -= pit * .006
    c = F([.215, .206, .19]) * (1 + .30 * d1 + .17 * d2 + .12 * d3 + .20 * noise(12, 2, 40))[..., None]; c *= (1 - .3 * pit)[..., None]; o = sm(.2, 1.0, noise(13, 2, 50)); c = c * (1 + o[..., None] * F([.10, .0, -.16])); l = sm(.66, .88, noise(15, 6, 120, 1.5)); c = c + (F([.37, .37, .31]) - c) * (l * .45)[..., None]; return h, c, np.full((N, N), .5, F), W
def T_core():
    "the inside of a thick wall where it is broken: small rough stones of every size in crumbled mortar"
    W = 2.4; w = (noise(1, 4, 60) * .012, noise(2, 4, 60) * .012); a, ia = cells(3, 95, w); b, ib = cells(6, 420, w); h1, d1, d2, d3 = skin(8, 2, 1, 1.5); g = np.random.default_rng(2); R = g.random((95, 5)).astype(F)[ia[..., 0]]; d = (a[..., 1] - a[..., 0]) / 2 * W - .012 - np.maximum(0, noise(5, 12, 120)) * .014; f = sm(0, .05, d) * sm(.12, .3, R[..., 4]); R2 = g.random((420, 3)).astype(F)[ib[..., 0]]; d2_ = (b[..., 1] - b[..., 0]) / 2 * W - .008; f2 = sm(0, .03, d2_) * sm(.35, .5, R2[..., 2])
    h = f * (.045 + .05 * R[..., 0]) + f * h1 + (1 - f) * (f2 * (.018 + .016 * R2[..., 0]) + noise(9, 20, 300, 1.7) * .006); c = pal(STONE, (R[..., 1] * 997).astype(int)) * (.75 + .5 * R[..., 2])[..., None]; c2 = pal(STONE, (R2[..., 1] * 997).astype(int)) * .85; m = F([.205, .18, .145]) * (1 + .25 * noise(10, 20, 400, 1))[..., None]
    c = c * f[..., None] + (1 - f)[..., None] * (c2 * f2[..., None] + m * (1 - f2)[..., None]); c = c * (1 + .28 * d1 + .15 * d2)[..., None] * (.62 + .38 * np.maximum(sm(0, .03, d), .55))[..., None]; return h, c, R[..., 3], W
TILES = dict(ashlar=T_ashlar, block=T_block, paving=T_paving, core=T_core)
def down(a): k = N // OUT; return a.reshape(OUT, k, OUT, k, *a.shape[2:]).mean((1, 3))
def webp(a, q, mode): b = io.BytesIO(); Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8), mode).save(b, 'WEBP', quality=q, method=6); return b.getvalue()
def make(name):
    h, c, i, W = TILES[name](); px = W / N; dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) / (2 * px); dy = -(np.roll(h, -1, 0) - np.roll(h, 1, 0)) / (2 * px); s = down(np.clip(np.stack([dx, dy], -1), -2.2, 2.2)); ao = np.zeros((N, N), F)
    for r, k in ((4, .5), (12, .8), (36, 1.0)): ao += np.maximum(0, blur(h, r) - h) / (r * px) * k
    ao = down(np.exp(-ao * 1.15)); C = down(c).astype(F); e = [webp(srgb(C), 84, 'RGB'), webp(np.concatenate([s[..., 0] / 3 + .5, s[..., 1] / 3 + .5, ao, down(i)], 0), 30, 'L')]; l = np.clip(np.dstack([-s, np.ones((OUT, OUT))]) @ F([-.45, .55, .7]) / np.sqrt(1 + (s ** 2).sum(-1)), 0, 1); Image.fromarray((srgb(C * (ao * (.35 + 1.1 * l))[..., None] * 1.6) * 255).astype(np.uint8)).save(TMP + name + '.jpg', quality=88)
    json.dump(dict(size=W, mean=float(lum(C).mean()), col=base64.b64encode(e[0]).decode(), nao=base64.b64encode(e[1]).decode()), open(TMP + name + '.json', 'w')); print(name, 'mean', C.mean((0, 1)).round(3), 'ao', ao.mean().round(2), 'KB', len(e[0]) // 1024, len(e[1]) // 1024, flush=True)
if __name__ == '__main__':
    os.makedirs(TMP, exist_ok=True)
    for n in [a for a in sys.argv[1:] if a in TILES] or TILES: make(n)
    if all(os.path.exists(TMP + n + '.json') for n in TILES):
        js = '// Made by tools/models/places/keep_tiles.py. Do not edit by hand. Hearthstone Keep\'s stone, four seamless tiles.\nexport default ' + json.dumps([dict(name=n, **json.load(open(TMP + n + '.json'))) for n in TILES], separators=(',', ':')) + ';\n'; open(KITS + 'keep_tiles.js', 'w').write(js); print('keep_tiles.js %.2f MB' % (len(js) / 1e6))
        S = 700; im = Image.new('RGB', (S * 2, S * 2)); [im.paste(Image.open(TMP + n + '.jpg').resize((S, S)), (i % 2 * S, i // 2 * S)) for i, n in enumerate(TILES)]; im.save(TMP + 'sheet.jpg', quality=90)
