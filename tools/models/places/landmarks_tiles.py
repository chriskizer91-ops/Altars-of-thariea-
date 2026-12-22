"""landmarks_tiles: the seamless stone, masonry, basalt, bark, wood, plaster and paving that the code-built landmarks wear
(Home Isle's towers, cottage, great tree; Frostcrown's observatory). Each tile is a height model of 2048 x 2048 points (8 million triangles),
its big shapes built stone by stone, its grain taken from Christopher's photos (Eleven Altars' edges/bake/tex, kits/tex), then baked to
1024: colour, slope (nx, ny) and the shadow in the cracks. Run: python places/landmarks_tiles.py <out folder> [names]"""
import numpy as np, sys, os, io, json, base64
from PIL import Image
from scipy import ndimage as ndi
from scipy.spatial import cKDTree
N = 2048; OUT = 1024; F = np.float32
EA = '/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-/game/src'; TEX = [EA + '/edges/bake/tex/', EA + '/kits/tex/']
gy, gx = np.meshgrid((np.arange(N) + .5) / N, (np.arange(N) + .5) / N, indexing='ij'); gx = gx.astype(F); gy = (1 - gy).astype(F)      # v up
fr = np.hypot(np.fft.fftfreq(N)[:, None] * N, np.fft.rfftfreq(N)[None] * N)
def noise(seed, lo, hi=1e9, beta=1.7, ax=1.0, ay=1.0):
    "seamless noise, about -1..1: waves from lo to hi to the tile; ax, ay > 1 squeeze it that way (long grain)"
    r = np.random.default_rng(seed); f = np.hypot(np.fft.fftfreq(N)[:, None] * N / ay, np.fft.rfftfreq(N)[None] * N / ax); s = np.fft.rfft2(r.standard_normal((N, N)).astype(F)); f0 = np.maximum(f, 1e-3); a = f0 ** (-beta / 2 - .5) * (1 - np.exp(-(f / lo) ** 4)) * np.exp(-(f / hi) ** 2); a[0, 0] = 0
    n = np.fft.irfft2(s * a, s=(N, N)).astype(F); return n / (n.std() * 2.2)
def sm(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def photo(name, k=2, rot=0):
    f = next(d + name + '.webp' for d in TEX if os.path.exists(d + name + '.webp')); im = Image.open(f).convert('RGB'); im = im.rotate(rot) if rot else im; s = N // k; a = np.asarray(im.resize((s, s), Image.LANCZOS), F) / 255; a = np.where(a < .04045, a / 12.92, ((a + .055) / 1.055) ** 2.4); ix = (np.arange(N) * k * s // N) % s; return a[ix][:, ix].astype(F)
def lum(a): return a @ F([.25, .6, .15])
def detail(a, s=60): g = np.log(np.maximum(lum(a), 1e-3)); g = g - ndi.gaussian_filter(g, s, mode='wrap'); return np.clip(g / (g.std() * 2.2), -1.6, 1.6).astype(F)
def blur(a, s): return ndi.gaussian_filter(a, s, mode='wrap')
def cells(seed, n, warp=0.0, sx=1.0, sy=1.0, k=2):
    "seamless scattered cells: distance to the nearest, to the next, and which"
    r = np.random.default_rng(seed); p = r.random((n, 2)); q = np.concatenate([(p + (i, j)) * (sx, sy) for i in (-1, 0, 1) for j in (-1, 0, 1)]); x, y = gx, gy
    if isinstance(warp, tuple): x = x + warp[0]; y = y + warp[1]
    d, i = cKDTree(q).query(np.stack([x.ravel() * sx, y.ravel() * sy], 1), k=k, workers=2); return d.reshape(N, N, k).astype(F), (i % n).reshape(N, N, k)
pal = lambda L, i: F(L)[i % len(L)]
WARM = [(.235, .215, .185), (.265, .235, .19), (.20, .195, .185), (.25, .245, .23), (.215, .19, .155), (.18, .185, .185), (.285, .26, .215), (.225, .205, .165)]

def rows(seed, W, H, hs, ws, r=np.random):
    "level courses of blocks: distance to the block's edge (metres), its number, place inside it (u, v in -1..1)"
    g = np.random.default_rng(seed); h = []
    while sum(h) < H - hs[0] * .5: h.append(g.uniform(*hs))
    h = np.array(h) * H / sum(h); e = np.concatenate([[0], np.cumsum(h)]); wx = noise(seed + 50, 5, 40) * .006; wy = noise(seed + 51, 3, 40) * .007; X = (gx * W + wx) % W; Y = (gy * H + wy) % H; row = np.clip(np.searchsorted(e, Y.ravel(), 'right').reshape(N, N) - 1, 0, len(h) - 1); D = np.zeros((N, N), F); ID = np.zeros((N, N), int); U = np.zeros((N, N), F); V = np.zeros((N, N), F); n0 = 0; last = np.array([])
    for k in range(len(h)):
        for _ in range(40):
            w = []
            while sum(w) < W - ws[0] * .5: w.append(g.uniform(*ws) * (.75 + .5 * h[k] / np.mean(hs)))
            w = np.array(w) * W / sum(w); c = (np.cumsum(w) + g.uniform(0, W)) % W
            if not len(last) or min(abs((a - b + W / 2) % W - W / 2) for a in c for b in last) > .1: break
        last = c; c = np.sort(c); m = row == k; x = X[m]; i = np.searchsorted(c, x) ; a = np.where(i > 0, c[i - 1], c[-1] - W); b = np.where(i < len(c), c[i % len(c)], c[0] + W); y = Y[m]; dx = np.minimum(x - a, b - x); dy = np.minimum(y - e[k], e[k + 1] - y); q = .05
        D[m] = np.where((dx < q) & (dy < q), q - np.hypot(q - dx, q - dy), np.minimum(dx, dy)); ID[m] = n0 + i % len(c); U[m] = (x - a) / (b - a) * 2 - 1; V[m] = (y - e[k]) / h[k] * 2 - 1; n0 += len(c)
    return D, ID, U, V, n0
def stones(seed, W, H, hs, ws, joint, depth, pals, grain, tone=.22, lichen=.5, mossy=.35, pillow=.03):
    D, ID, U, V, n = rows(seed, W, H, hs, ws); g = np.random.default_rng(seed + 9); rnd = g.random((n, 6)); R = rnd[ID]; ph = photo(grain, 3); d1 = detail(ph, 40); d2 = detail(photo('map_rock', 2, 90), 50)
    chip = noise(seed + 1, 12, 160, 1.4); D2 = D - joint - np.maximum(0, chip) * .02 - np.maximum(0, noise(seed + 2, 4, 30)) * .012; face = sm(0, pillow, D2)
    h = face * (.030 + .016 * (R[..., 0] - .5)) + face * ((R[..., 1] - .5) * U + (R[..., 2] - .5) * V) * .016 + face * (blur(d1, 1.5) * .0042 + blur(d2, 2) * .003 + noise(seed + 3, 30, 300, 1.7) * .0018)
    pit = sm(.55, 1.1, noise(seed + 4, 40, 300, .8)); h -= face * pit * .006; ck, _ = cells(seed + 5, 34, (noise(seed + 6, 4, 60) * .03, noise(seed + 7, 4, 60) * .03)); crack = sm(.0035, 0, ck[..., 1] - ck[..., 0]) * sm(.72, .98, R[..., 3] + noise(seed + 8, 3, 12) * .5); h -= crack * face * .014
    j = 1 - face; h += j * (noise(seed + 10, 30, 300, 1.6) * .003 - depth * .8 * (1 - .35 * sm(-.2, .5, noise(seed + 11, 3, 20))))
    c = pal(pals, (R[..., 4] * 997).astype(int)) * (1 + tone * 2 * (R[..., 5] - .5))[..., None]; c = c * (1 + .30 * d1 + .14 * d2 + .16 * noise(seed + 12, 3, 60))[..., None]; c = c * (1 - .45 * crack - .25 * pit)[..., None]
    c = c * (.80 + .20 * sm(0, .10, D2))[..., None]; c = c * (1 + .28 * sm(.012, .03, D2) * sm(.065, .03, D2) * sm(-.2, .8, chip))[..., None]      # worn pale edges
    st = sm(.25, 1.0, noise(seed + 13, 2, 80, 1.6, ax=9)); c = c * (1 - .34 * st)[..., None]                # long dark runs of rain
    mort = F([.150, .138, .115]) * (1 + .35 * noise(seed + 14, 20, 400, 1))[..., None]; c = c * face[..., None] + mort * j[..., None]
    if lichen: l = sm(.62, .85, noise(seed + 15, 9, 120, 1.5) + .25 * noise(seed + 16, 60, 500, .6)) * face; c = c + (F([.34, .345, .27]) - c) * (l * .55 * lichen)[..., None]; l = sm(.8, 1.05, noise(seed + 17, 10, 120, 1.5)) * face; c = c + (F([.34, .22, .06]) - c) * (l * .45 * lichen)[..., None]
    if mossy: m = np.clip(j * sm(-.1, .7, noise(seed + 18, 3, 30)) + .6 * sm(.7, 1.2, noise(seed + 19, 4, 60)), 0, 1) * mossy; c = c + (F([.085, .115, .035]) * (1 + .4 * noise(seed + 20, 60, 700, .7))[..., None] - c) * m[..., None]; h += m * .006
    return h, c
def T_masonry(): return stones(11, 4.8, 4.8, (.42, .78), (.62, 1.35), .010, .034, WARM, 'shared_rock_cliff') + (4.8,)
def T_paving(): return stones(31, 3.6, 3.6, (.5, .85), (.55, 1.1), .008, .022, [(.21, .20, .18), (.235, .22, .19), (.185, .18, .17), (.25, .24, .22), (.205, .185, .155)], 'map_rock', .18, .25, .5, .02) + (3.6,)
def T_rock():
    W = 2.4; p = photo('thorn_rock_mossy', 2); d = detail(photo('shared_rock_cliff', 2), 60); d2 = detail(photo('map_rock', 2, 90), 40); w = (noise(1, 3, 30) * .05, noise(2, 3, 30) * .05); a, _ = cells(3, 46, w); f1 = a[..., 1] - a[..., 0]; b, _ = cells(4, 420, w); f2 = b[..., 1] - b[..., 0]
    h = noise(5, 2, 120, 2.6) * .030 + sm(0, .05, f1) * .010 + blur(d, 3) * .005 + blur(d2, 3) * .0035 + noise(6, 40, 300, 1.8) * .0014 - (1 - np.abs(noise(7, 2, 60, 2.2))).clip(0, 1) ** 22 * .010; pit = sm(.75, 1.15, noise(10, 40, 220, .9)); h -= pit * .003
    c = F([.225, .21, .185]) * (1 + .22 * d + .14 * d2 + .22 * noise(8, 2, 40))[..., None]; o = sm(.1, .9, noise(9, 2, 60)); c = c * (1 + o[..., None] * F([.14, .02, -.18])); c *= (1 - .25 * pit)[..., None]; c *= (.8 + .2 * sm(0, .03, f1))[..., None]
    l = sm(.74, .95, noise(15, 6, 140, 1.4)); c = c + (F([.33, .34, .27]) - c) * (l * .4)[..., None]; return h, c, W
def T_basalt():
    "a cliff of basalt columns, each broken across at its own heights"
    W = 6.0; g = np.random.default_rng(5); n = 11; w = g.uniform(.38, .74, n); w = w / w.sum(); e = np.concatenate([[0], np.cumsum(w)]); x = (gx + noise(1, 1, 12, 2, ay=.6) * .006) % 1; i = np.clip(np.searchsorted(e, x.ravel(), 'right').reshape(N, N) - 1, 0, n - 1); u = (x - e[i]) / w[i]; R = g.random((n, 5)); a = np.minimum(u, 1 - u) * w[i] * W
    face = sm(0, .3, u) * .5 + .5 * sm(.72, .70, u) + 0; side = np.where(u < .28, u / .28, np.where(u > .74, (1 - u) / .26, 1.0)); h = side * .11 + (R[i, 0] - .5) * .10
    nb = 5; k = (gy * nb + R[i, 1] + .10 * (R[i, 2] - .5) * u * 4 + noise(2, 2, 20) * .05); kk = np.floor(k).astype(int) % nb; t = k - np.floor(k); G = g.random((n, nb, 3)); q = G[i, kk]; dj = np.minimum(t, 1 - t) / nb * W
    h += (q[..., 0] - .5) * .06 * side + (q[..., 1] - .5) * .05 * (t - .5); D = np.minimum(a, dj * 1.4); h -= .05 * (1 - sm(.0, .035, D)); d = detail(photo('map_cliff', 2), 50); d2 = detail(photo('shared_rock_cliff', 3), 40); h += blur(d, 1.5) * .008 + blur(d2, 1.5) * .006 + noise(3, 30, 400, 1.7) * .002
    c = F([.105, .105, .108]) * (1 + .5 * (q[..., 2] - .5) + .3 * d + .24 * d2 + .2 * noise(4, 3, 60))[..., None]; c *= (.6 + .4 * sm(0, .04, D))[..., None]; c *= (1 + .5 * sm(.02, .05, a) * sm(.10, .05, a))[..., None]
    o = sm(.5, 1.1, noise(6, 3, 60, 1.6, ax=3)); c = c + (F([.17, .115, .07]) - c) * (o * .45)[..., None]; l = sm(.72, .95, noise(7, 9, 160, 1.4)); c = c + (F([.27, .285, .235]) - c) * (l * .5)[..., None]; return h, c, W
def T_bark():
    W = 4.0; wx = noise(1, 1, 10, 2, ay=.5) * .05; X = gx + wx; n = 9; r1 = noise(2, 5, 60, 1.6, ay=.16); r2 = noise(3, 12, 120, 1.5, ay=.2); ridge = 1 - np.abs(r1).clip(0, 1); p = photo('eldergrove_dead_bark', 2); d = detail(p, 50); d2 = detail(photo('eldergrove_elder_bark', 1), 70)
    cr = noise(4, 6, 90, 1.5, ax=.35); h = np.tanh(r1 * 1.4) * .035 + np.tanh(r2 * 1.5) * .014 + blur(d, 2.5) * .015 + blur(d2, 2.5) * .013 - sm(.75, 1.0, cr) * .010 + noise(5, 60, 500, 1.6) * .001; k = sm(-.035, .045, h)
    c = (F([.050, .036, .026]) * (1 - k)[..., None] + F([.215, .165, .12]) * k[..., None]) * (1 + .3 * d + .22 * noise(6, 2, 40))[..., None]; g = sm(.3, 1.0, noise(8, 2, 70)); c = c + (F([.17, .165, .15]) * (.4 + .8 * k)[..., None] - c) * (g * .5)[..., None]
    m = sm(.55, 1.0, noise(9, 2, 90) + .25 * d) * sm(-.02, .03, h); c = c + (F([.10, .13, .045]) * (1 + .4 * noise(10, 60, 700, .7))[..., None] - c) * (m * .55)[..., None]; h += m * .004; return h, c, W
def T_wood():
    "old boards, running up the tile"
    W = 1.6; n = 7; x = gx * n + noise(1, 1, 8, 2, ay=.3) * .02; i = np.floor(x).astype(int) % n; u = x - np.floor(x); g = np.random.default_rng(3); R = g.random((n, 4)); a = np.minimum(u, 1 - u) / n * W; gr = noise(2, 14, 500, 1.1, ay=.03); g2 = noise(3, 4, 60, 1.8, ay=.08); s = sm(.75, 1.05, noise(4, 8, 120, 1.3, ay=.05))
    y = np.minimum((gy + R[i, 1]) % 1, 1 - (gy + R[i, 1]) % 1) * W; D = np.minimum(a, y); face = sm(0, .008, D); h = face * .008 + gr * .0011 + g2 * .0012 - s * .004 + (R[i, 0] - .5) * .004; c = F([.165, .118, .078]) * (1 + .5 * (R[i, 2] - .5) + .30 * gr + .25 * g2)[..., None]; c = c + (F([.17, .16, .14]) * (1 + .25 * gr)[..., None] - c) * (.45 * sm(-.3, .8, noise(5, 2, 40)))[..., None]
    c *= (.25 + .75 * face)[..., None]; c *= (1 - .5 * s)[..., None]; return h, c, W
def T_plaster():
    W = 3.0; tr = noise(1, 4, 60, 1.8, ax=.5); f = noise(2, 30, 500, 1.1); w = (noise(3, 4, 60) * .03, noise(4, 4, 60) * .03); a, _ = cells(5, 26, w); ck = sm(.0022, 0, a[..., 1] - a[..., 0]) * sm(.2, .8, noise(6, 2, 12)); h = tr * .006 + f * .0006 - ck * .004; fall = sm(1.0, 1.06, noise(7, 2, 50, 1.9)); h -= fall * .012; d = detail(photo('map_desert', 3), 40); h += fall * d * .003
    c = F([.47, .41, .315]) * (1 + .10 * tr + .06 * f + .12 * noise(8, 2, 20))[..., None]; c *= (1 - .5 * ck)[..., None]; c = c + (F([.24, .17, .105]) * (1 + .3 * d)[..., None] - c) * fall[..., None]; st = sm(.2, 1.0, noise(9, 2, 70, 1.6, ax=8)); c = c * (1 - st[..., None] * F([.22, .27, .34])); return h, c, W
TILES = dict(rock=(T_rock, .6), masonry=(T_masonry, 1.0), paving=(T_paving, .8), basalt=(T_basalt, 1.0), bark=(T_bark, 1.0), wood=(T_wood, .8), plaster=(T_plaster, .7))
def srgb(x): x = np.clip(x, 0, 1); return np.where(x < .0031308, x * 12.92, 1.055 * x ** (1 / 2.4) - .055)
def down(a): k = N // OUT; return a.reshape(OUT, k, OUT, k, *a.shape[2:]).mean((1, 3))
def webp(a, q, mode): b = io.BytesIO(); Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8), mode).save(b, 'WEBP', quality=q, method=6); return b.getvalue()
def make(name, folder):
    fn, _ = TILES[name]; h, c, W = fn(); px = W / N; dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) / (2 * px); dy = -(np.roll(h, -1, 0) - np.roll(h, 1, 0)) / (2 * px); m = np.clip(np.stack([dx, dy], -1), -2.2, 2.2); s = down(m)      # slopes, u right, v up
    ao = np.zeros((N, N), F); 
    for r, k in ((4, .5), (12, .8), (36, 1.0)): ao += np.maximum(0, blur(h, r) - h) / (r * px) * k
    ao = down(np.exp(-ao * 1.15)); C = down(c).astype(F); e = [webp(srgb(C), 82, 'RGB'), webp(np.concatenate([s[..., 0] / 3 + .5, s[..., 1] / 3 + .5, ao], 0), 46, 'L')]
    n = np.dstack([-s, np.ones((OUT, OUT))]); n /= np.linalg.norm(n, axis=-1, keepdims=True); l = np.clip(n @ F([-.45, .55, .7]), 0, 1); pic = srgb(C * (ao * (.35 + 1.1 * l))[..., None] * 1.6); Image.fromarray((np.tile(pic, (1, 1, 1)) * 255).astype(np.uint8)).save(f'{folder}/{name}.jpg', quality=88)
    json.dump(dict(size=W, mean=float(lum(C).mean()), col=base64.b64encode(e[0]).decode(), nao=base64.b64encode(e[1]).decode()), open(f'{folder}/{name}.json', 'w')); print(name, 'mean', C.mean((0, 1)).round(3), 'ao', ao.mean().round(2), 'slope', np.abs(s).mean().round(2), 'KB', len(e[0]) // 1024, len(e[1]) // 1024, flush=True)
if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    for n in [a for a in sys.argv[2:] if a in TILES] or TILES: make(n, out)
    fs = [n for n in TILES if os.path.exists(f'{out}/{n}.jpg')]; S = 640; im = Image.new('RGB', (S * 4, S * 2)); [im.paste(Image.open(f'{out}/{n}.jpg').resize((S, S)), (i % 4 * S, i // 4 * S)) for i, n in enumerate(fs)]; im.save(f'{out}/sheet.jpg', quality=88)
    # the two packs the game carries: walls (Home Isle and Frostcrown), isle (Home Isle only)
    if len(sys.argv) < 3 or '--pack' in sys.argv or True:
        kits = '/home/claude/work/h/landmarks/kits'
        for pack, L in (('walls', ('rock', 'masonry', 'paving')), ('isle', ('basalt', 'bark', 'wood', 'plaster'))):
            if all(os.path.exists(f'{out}/{n}.json') for n in L):
                d = {n: json.load(open(f'{out}/{n}.json')) for n in L}; open(f'{kits}/landstone_{pack}.js', 'w').write('// Made by tools/models/places/landmarks_tiles.py. Do not edit by hand.\nimport { register } from \'better-kits/landstone.js\';\n' + ''.join(f'register({json.dumps(n)}, {json.dumps(d[n], separators=(",", ":"))});\n' for n in L)); print(pack, os.path.getsize(f'{kits}/landstone_{pack}.js') // 1024, 'KB')
