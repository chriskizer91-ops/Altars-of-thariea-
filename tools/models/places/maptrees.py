"""The two trees of Christopher's own Tidemark map that the game did not have: the honeysuckle tree in pink and purple blossom, and the tall teal pine (Dec 22, 2026).
   python places/maptrees.py blossom|tealpine [--preview] [--out folder]      writes <folder>/trees/<name>.json, the layout of game/shared/trees/*.json (read by game/shared/trees.js)
Every petal, leaf, needle and twig is modelled, photographed flat onto one picture (each cluster from the front, the side, above and below; each whole tree for far off), and put on the same kind of
light crossed cards as the four trees he chose ("Look A"). Colours are the map's own (its shades 0 and 3, its blush, ivory and mauve, its needle paints). The bark is his own pictures' grain
(eldergrove_elder_bark, shared_bark_pine) in the map's bark brown."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import bakekit as bk, sculptkit as sk, math, io, json, base64, numpy as np
from PIL import Image
F = np.float32; pi = math.pi; TAU = 2 * pi; A3 = lambda *a: np.array(a, F)
OUT = sys.argv[sys.argv.index('--out') + 1] if '--out' in sys.argv else '/home/claude/work/h/maptrees'
GAIN = 1.9                                                       # trees.js multiplies the pictures by this
def unit(v): v = np.asarray(v, F); return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
def sst(a, b, x): t = np.clip((np.asarray(x, F) - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def hexl(h): c = np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], F) / 255; return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4).astype(F)
def rot(a, k):                                                   # turn points about the up axis
    c, s = math.cos(k), math.sin(k); a = np.asarray(a, F); return np.stack([a[..., 0] * c - a[..., 1] * s, a[..., 0] * s + a[..., 1] * c, a[..., 2]], -1)
def frame(d, roll):                                              # two sides square to the directions d (n, 3)
    d = unit(d); a = np.where(np.abs(d[:, 2:3]) < .9, A3(0, 0, 1), A3(1, 0, 0)); x = unit(np.cross(a, d)); y = np.cross(d, x); c, s = np.cos(roll)[:, None], np.sin(roll)[:, None]; return x * c + y * s, y * c - x * s, d

# ---------------------------------------------------------------- high models: many small pieces with a colour per corner
class Heap:
    def __init__(s): s.V, s.T, s.C, s.n = [], [], [], 0
    def add(s, V, T, C):
        V = np.asarray(V, F).reshape(-1, 3); s.V.append(V); s.T.append(np.asarray(T, np.int64).reshape(-1, 3) + s.n); s.C.append(np.broadcast_to(np.asarray(C, F), (len(V), 3)).copy()); s.n += len(V); return s
    def many(s, tv, tt, at, X, Y, Z, size, col, shade=None):
        "copies of a small shape (tv points, tt triangles): x along X, y along Y, z along Z; col (n, 3), shade a number per point of the shape"
        n = len(at); k = len(tv); size = np.broadcast_to(np.asarray(size, F), (n,))[:, None, None]
        P = at[:, None] + size * (X[:, None] * tv[None, :, :1] + Y[:, None] * tv[None, :, 1:2] + Z[:, None] * tv[None, :, 2:]); c = np.repeat(np.asarray(col, F)[:, None], k, 1)
        if shade is not None: c = c * np.asarray(shade, F)[None, :, None]
        return s.add(P, tt[None] + (np.arange(n) * k)[:, None, None], c.reshape(-1, 3))
    def tube(s, path, r, sides, col):
        P, _, _, I = tube(path, r, sides); return s.add(P, I, col)
    def out(s): return np.concatenate(s.V), np.concatenate(s.T), np.concatenate(s.C)
MAT = None
def mesh(V, T, C, name='heap'):
    global MAT
    if MAT is None: m = bk.Mat('painted'); MAT = m.done(m.attr('Paint'))
    o = bk.grid(V, T, name, MAT, smooth=False); a = o.data.color_attributes.new('Paint', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.concatenate([C, np.ones((len(C), 1), F)], 1).astype(F).ravel()); return o

def tube(path, r, sides, tile=1.0, lobes=0.0):
    "a round limb along a path: points, normals, places on the bark (twice round, 1 = `tile` metres along) and triangles"
    p = np.asarray(path, F); n = len(p); r = np.broadcast_to(np.asarray(r, F), (n,)); t = unit(np.gradient(p, axis=0)); a = np.zeros((n, 3), F); a[0] = unit(np.cross(t[0], A3(1, .3, 0) if abs(t[0][2]) > .5 else A3(0, 0, 1)))
    for i in range(1, n): a[i] = unit(a[i - 1] - t[i] * (a[i - 1] @ t[i]))
    b = np.cross(t, a); th = np.arange(sides + 1) / sides * TAU; L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]) / tile; q = a[:, None] * np.cos(th)[None, :, None] + b[:, None] * np.sin(th)[None, :, None]
    k = np.ones((n, sides + 1), F); k[0] += lobes * np.cos(th * 5 + .7); k[1 % n] += lobes * .35 * np.cos(th * 5 + .7) if n > 2 else 0
    P = p[:, None] + q * (r[:, None] * k)[..., None]; U = np.stack(np.broadcast_arrays(np.linspace(0, 2, sides + 1)[None], L[:, None]), -1); m = sides + 1
    I = [(i * m + j, i * m + j + 1, (i + 1) * m + j) for i in range(n - 1) for j in range(sides)] + [(i * m + j + 1, (i + 1) * m + j + 1, (i + 1) * m + j) for i in range(n - 1) for j in range(sides)]
    if r[-1] < .02: I = [t_ for t_ in I if not (t_[0] // m == n - 2 and t_[1] // m == n - 1 and t_[2] // m == n - 1)]          # the tip needs one triangle, not two
    return P.reshape(-1, 3), q.reshape(-1, 3).copy(), U.reshape(-1, 2).astype(F), np.asarray(I, np.int64)

# ---------------------------------------------------------------- the picture: cells put where I want them
class Sheet:
    "(alpha stops at 0.9: trees.js asks 0.98 of a card seen nearly edge on, so such a card is left out whole, with no bright streak across the tree)"
    def __init__(s, w, h): s.w, s.h = w, h; s.k = .5 if bk.PREVIEW else 1.0; s.im = np.zeros((int(h * s.k), int(w * s.k), 4), F); s.hi = 0
    def shoot(s, objs, x, y, size, xr, zr, axis='-y', shade=.6, flip=False, samples=20, dense=1.0):
        a = bk.Atlas(2 * max(size)); a.shoot(objs, xr, zr, size, axis, samples, shade); w, h = [int(q * s.k) for q in size]; c = np.dstack([a.rgb[:h, :w], np.clip(a.a[:h, :w] * dense, 0, .9)]); s.hi += a.hi
        if flip: c = c[::-1]
        X, Y = int(x * s.k), int(y * s.k); s.im[Y:Y + h, X:X + w] = c; e = 1.0; return ((x + e) / s.w, 1 - (y + size[1] - e) / s.h, (x + size[0] - e) / s.w, 1 - (y + e) / s.h)
    def webp(s, q):
        rgb, a = s.im[..., :3].copy(), s.im[..., 3]; u = a < .03; j = sk.ndi.distance_transform_edt(u, return_distances=False, return_indices=True); rgb[u] = rgb[j[0][u], j[1][u]]
        pic = np.dstack([bk.srgb(rgb), np.maximum(a, 22 / 255)]); return uri(Image.fromarray(np.clip(pic * 255 + .5, 0, 255).astype(np.uint8), 'RGBA'), q)
def uri(im, q): b = io.BytesIO(); im.save(b, 'WEBP', quality=q, alpha_quality=75, method=6, exact=True); return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
def bark(photo, rgb, contrast=1.0, keep=.25, q=80):
    "his bark picture's grain in the map's colour (the picture itself is purple): grey + tint, a little of its own colour kept"
    p = next(d + photo + '.webp' for d in bk.TEX if os.path.exists(d + photo + '.webp')); a = np.asarray(Image.open(p).convert('RGB').resize((512, 512), Image.LANCZOS), F) / 255; a = np.where(a <= .04045, a / 12.92, ((a + .055) / 1.055) ** 2.4)
    L = a @ A3(.3, .5, .2); L = (L / L.mean()) ** contrast; own = a / a.mean((0, 1)); c = L[..., None] * (1 - keep) + own * keep; c = c / c.mean() * rgb / (GAIN * 1.1); return uri(Image.fromarray((np.clip(bk.srgb(c), 0, 1) * 255 + .5).astype(np.uint8)), q)

# ---------------------------------------------------------------- the light tree: bark and cards in one shape, as the four trees have it
class Tree:
    def __init__(s, sway): s.a = [[] for _ in range(7)]; s.n = 0; s.sway = sway
    def put(s, P, N, U, I, part, bk_=(0, 0), wind=None):
        P = np.asarray(P, F); n = len(P); S = np.stack([s.sway(P) if wind is None else np.broadcast_to(np.asarray(wind, F), (n,)), np.full(n, float(part), F)], 1)
        for l, v in zip(s.a, (P, unit(N), np.asarray(U, F), S, np.broadcast_to(np.asarray(bk_, F), (n, 2)), np.full((n, 1), float(part), F), np.asarray(I, np.int64).reshape(-1, 3) + s.n)): l.append(np.asarray(v))
        s.n += n
    def limb(s, path, r, sides, tile=1.0, lobes=0.0): P, N, U, I = tube(path, r, sides, tile, lobes); s.put(P, N, U, I, 0)
    def quad(s, P4, cell, N, bk_=(0, 0)):
        u0, v0, u1, v1 = cell; s.put(P4, N, [(u0, v0), (u1, v0), (u0, v1), (u1, v1)], [(0, 1, 2), (1, 3, 2)], 1, bk_)
    def pack(s):
        P, N, U, S, B, Q, I = [np.concatenate(l) for l in s.a]; assert len(P) < 65536 and np.isfinite(P).all() and (np.linalg.norm(N, axis=1) > .9).all()
        j = lambda a, t: [t, list(a.shape), base64.b64encode(np.ascontiguousarray(a, dtype=t)).decode()]; r = lambda a, k: np.round(np.asarray(a, F) * k) / k      # (rounded: packs smaller)
        return dict(V=j(r(bk.game(P), 1024), 'float32'), N=j(r(bk.game(N), 128), 'float32'), UV=j(r(U, 8192), 'float32'), F=j(I.ravel(), 'uint16'), S=j(r(S, 256), 'float32'), BK=j(r(B, 8192), 'float32'), P=j(Q, 'float32')), len(I)
def write(name, solid, tex, variants, hi):
    d = dict(name=name, solid=solid, tex=tex, variants=[dict(H=float(H), levels=[l.pack()[0] for l in ls]) for H, ls in variants]); p = os.path.join(OUT, 'trees', name + '.json'); os.makedirs(os.path.dirname(p), exist_ok=True)
    t = json.dumps(d, separators=(',', ':')); open(p, 'w').write(t); bk.log('wrote', p, '%.2f MB' % (len(t) / 1e6), 'triangles', [[l.pack()[1] for l in ls] for _, ls in variants], 'photographed %.1f million triangles' % (hi / 1e6), 'atlas %d KB bark %d KB' % (len(tex['atlas']) / 1e3, len(tex['bark']) / 1e3))
def bez(a, b, c, d, n): t = np.linspace(0, 1, n)[:, None]; return (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c + t ** 3 * d
def az(a, l, z=0.0): return A3(math.cos(a) * l, math.sin(a) * l, z)
def spot(cell_xz, cell):                                          # the part of a cell's picture for a share of its width and height
    (a, b, c, d), (u0, v0, u1, v1) = cell_xz, cell; return (u0 + (u1 - u0) * a, v0 + (v1 - v0) * b, u0 + (u1 - u0) * c, v0 + (v1 - v0) * d)

# ================================================================ the honeysuckle tree in blossom
# (the map's paints; the violet night takes the red out of them, so a little of their blue is given back to red and green: they read pink and mauve there)
NIGHT = A3(1.05, 1.16, .80) * .88; PINK, BLUSH, MAUVE, IVORY = [hexl(h) * NIGHT for h in ('#e39dcd', '#f4c8c5', '#c675a7', '#ffe8c6')]; IVORY = IVORY * A3(.95, .84, 1.15); DEEP = A3(.565, .179, .386) * NIGHT; GREEN, YOUNG = A3(.115, .185, .085), A3(.21, .28, .13)
def flower_shape():
    "five notched petals, cupped, and a small heart: 1 = its half width"
    V, T, S = [], [], []
    for i in range(5):
        a = i * TAU / 5; c, s = math.cos(a), math.sin(a); k = len(V)
        for x, y, z, sh in ((.06, 0, -.10, .62), (.52, -.34, .10, .92), (.52, .34, .10, .92), (.55, 0, .02, .86), (.98, -.20, .26, 1.08), (.98, .20, .26, 1.08), (.88, 0, .20, 1.0)): V.append((x * c - y * s, x * s + y * c, z)); S.append(sh)
        T += [(k, k + 1, k + 3), (k, k + 3, k + 2), (k + 1, k + 4, k + 6), (k + 1, k + 6, k + 3), (k + 2, k + 3, k + 6), (k + 2, k + 6, k + 5)]
    return np.array(V, F), np.array(T), np.array(S, F)
def leaf_shape(): return np.array([(0, 0, 0), (-.27, .38, .07), (.27, .38, .07), (0, .42, 0), (-.18, .75, .03), (.18, .75, .03), (0, 1, -.08)], F), np.array([(0, 3, 1), (0, 2, 3), (1, 3, 4), (3, 2, 5), (3, 5, 4), (4, 5, 6)]), np.array([.8, 1.06, .94, .82, 1.04, .94, 1.0], F)
def cluster(R, green=False):
    "one bough's cloud of blossom, about 1 m from its middle to its rim: heaped puffs, bunches of flowers on them, leaves between, and tails of mauve flowers hanging under it"
    h = Heap(); fv, ft, fs = flower_shape(); lv, lt, ls = leaf_shape(); B = A3(.055, .036, .032) / GAIN
    n = 9; g = np.arange(n) * 2.39996 + R.random() * 6; rr = np.sqrt((np.arange(n) + .3) / n) * .66; C = np.stack([np.cos(g) * rr, np.sin(g) * rr, .30 - .62 * rr ** 1.5 + R.normal(0, .07, n)], 1).astype(F); rad = R.uniform(.27, .40, n)
    for c, q in zip(C, rad):      # the twigs that carry it
        h.tube(bez(A3(0, 0, -.30), A3(0, 0, -.18), c * A3(.6, .6, 0) - A3(0, 0, .1), c, 6), np.linspace(.024, .011, 6), 5, B)
        for _ in range(5): e = c + unit(R.normal(size=3)) * q * .95; h.tube(bez(c * .8, (c + e) / 2 + A3(0, 0, .04), (c + e) / 2, e, 4), np.linspace(.012, .005, 4), 3, B)
    nb = 250; w = R.choice(n, nb, p=rad ** 2 / (rad ** 2).sum()); d = unit(R.normal(size=(nb, 3)) + A3(0, 0, .35)); at = C[w] + d * (rad[w] * R.uniform(.72, 1.08, nb))[:, None]
    ins = np.min([np.linalg.norm(at - C[i], axis=1) / rad[i] + (w == i) * 9 for i in range(n)], axis=0) < .7; at, d = at[~ins], d[~ins]; nb = len(at)
    top = sst(-.45, .55, at[:, 2]); pick = R.random(nb); base = np.where((pick < .52)[:, None], PINK, np.where((pick < .74)[:, None], BLUSH, np.where((pick < .95)[:, None], MAUVE, IVORY * .9))); base = base * (.50 + .62 * top)[:, None] * R.uniform(.82, 1.16, nb)[:, None]; base = base * (1 - .34 * (1 - top)[:, None] * A3(.35, 1, .25))
    if green: keep = R.random(nb) < .13; gat, gd, gt = at[~keep], d[~keep], top[~keep]; at, d, base = at[keep], d[keep], base[keep]; nb = len(at)
    m = 6; o = (R.normal(size=(nb, m, 3)) * .052); o -= d[:, None] * (o * d[:, None]).sum(-1, keepdims=True) * .55; p = (at[:, None] + o).reshape(-1, 3); fd = unit(np.repeat(d, m, 0) + R.normal(size=(nb * m, 3)) * .42); X, Y, Z = frame(fd, R.random(nb * m) * TAU)
    h.many(fv, ft, p, X, Y, Z, R.uniform(.043, .070, nb * m), np.repeat(base, m, 0) * R.uniform(.86, 1.14, (nb * m, 1)) / GAIN, fs)
    def leaves(at, d, t, k, size, c0, c1):
        n = len(at) * k; D = np.repeat(d, k, 0); g = unit(R.normal(size=(n, 3)) + D * .35 - A3(0, 0, .25)); y = unit(g - D * (g * D).sum(1, keepdims=True) * .6); z = unit(D + R.normal(size=(n, 3)) * .35); z = unit(z - y * (z * y).sum(1, keepdims=True)); x = np.cross(y, z)
        q = R.random((n, 1)); c = (c0 * (1 - q) + c1 * q) * (.42 + .62 * np.repeat(t, k)[:, None]) * R.uniform(.8, 1.2, (n, 1)); h.many(lv, lt, np.repeat(at, k, 0) + R.normal(size=(n, 3)) * .05, x, y, z, R.uniform(size[0], size[1], n), c / GAIN, ls)
    if green: leaves(gat, gd, gt, 7, (.12, .19), GREEN, YOUNG)
    else: leaves(at, d, top, 1, (.09, .16), GREEN * .9, YOUNG)
    # the tails: strings of small flowers, wide at the top, one bud at the end
    nt = 5 if green else 15
    for i in range(nt):
        k = i % n; a = R.random() * TAU; s = C[k] + az(a, rad[k] * R.uniform(.2, .75), -rad[k] * R.uniform(.35, .6)); L = R.uniform(.30, .60); path = bez(s, s + az(a, .07, .02), s + az(a, .10, -L * .5), s + az(a, .06, -L), 8); h.tube(path, np.linspace(.009, .004, 8), 3, B); k = int(54 * L / .4); t = R.random(k) ** .8
        q = path[np.clip((t * 7).astype(int), 0, 6)] + (path[1] - path[0]) * 0 + (path[np.clip((t * 7).astype(int) + 1, 0, 7)] - path[np.clip((t * 7).astype(int), 0, 6)]) * (t * 7 % 1)[:, None]; dr = unit(R.normal(size=(k, 3)) * A3(1, 1, .3) - A3(0, 0, .25)); q = q + dr * (.062 * (1 - .75 * t))[:, None]; X, Y, Z = frame(dr, R.random(k) * TAU)
        c = MAUVE * (1 - t[:, None]) * .78 + DEEP * t[:, None] * .95 + BLUSH * .08; h.many(fv, ft, q, X, Y, Z, (.052 - .026 * t) * R.uniform(.85, 1.15, k), c * R.uniform(.8, 1.18, (k, 1)) / GAIN, fs)
    return h.out()
def wood(seed, H, wide, limbs, lean):
    "the bones: trunk, limbs, boughs (paths with thickness) and where the clusters sit (middle, size)"
    R = np.random.default_rng(seed); bones, puffs = [], []; r0 = .031 * H; la = R.random() * TAU; hf = .27 * H
    top = az(la, lean * hf, hf); trunk = bez(A3(0, 0, -.5), A3(0, 0, .28 * hf), az(la + 1.1, -.10 * H * lean * 1.4, .55 * hf), top, 7); bones.append((trunk, r0 * np.array([1.75, 1.28, 1.05, .95, .9, .88, .84]), 0))
    a0 = R.random() * TAU
    for i in range(limbs):
        a = a0 + i * TAU / limbs + R.normal(0, .16); lead = i == 0; D = wide * (.16 if lead else R.uniform(.56, .76)); z1 = H * (.86 if lead else R.uniform(.60, .78)); s = trunk[-1 if i % 2 else -2] - A3(0, 0, .05); e = top * A3(1, 1, 0) + az(a, D, z1)
        path = bez(s, s + az(a, D * .30, (z1 - s[2]) * .20), s + az(a + .28, D * .80, (z1 - s[2]) * .45), e, 7); r = r0 * (.66 if lead else .56) * np.linspace(1, .30, 7) ** 1.1; bones.append((path, r, 1)); puffs.append((e + A3(0, 0, .15), R.uniform(.96, 1.12)))
        for j, t in enumerate((.42, .58, .74, .88)):
            f = t * 6; k = int(f); p = path[k] + (path[k + 1] - path[k]) * (f - k); b = a + (1 if (j + i) % 2 else -1) * R.uniform(.75, 1.25); l = wide * R.uniform(.28, .42) * (1.1 - .3 * t); q = p + az(b, l, H * R.uniform(.03, .15)); q[2] = min(q[2], H * .88)
            br = bez(p, p + az(b, l * .35, .02 * H), p + az(b - .2, l * .75, .035 * H), q, 4); bones.append((br, np.linspace(r[k] * .55, .035, 4), 2)); puffs.append((q + A3(0, 0, .1), R.uniform(.72, .98)))
    lead = bones[1][0]      # the crown's middle, so that no hole shows through it from above
    for j in range(limbs + 1):
        a = a0 + .5 + j * 2.39996; p = lead[3 + j % 3]; q = p * A3(1, 1, 0) + az(a, wide * (.14 + .05 * j), H * (.88 - .035 * j)); bones.append((bez(p, p + (q - p) * .4 + A3(0, 0, .1), p + (q - p) * .75 + A3(0, 0, .1), q, 4), np.linspace(r0 * .2, .03, 4), 2)); puffs.append((q, R.uniform(.72, .92)))
    return bones, puffs, trunk, R
def blossom():
    A = Sheet(1536, 1344); R = np.random.default_rng(5); K = 256; fr = ((-1.22, 1.22), (-1.36, 1.08)); cells = []; bk.start(3)
    kinds = [mesh(*cluster(R, i >= 4)) for i in range(6)]
    for i, o in enumerate(kinds):
        P0 = bk.points(o); f = A.shoot([o], i * K, 0, (K, K), *fr); bk.move(o, rot(P0, -pi / 2)); s = A.shoot([o], i * K, K, (K, K), *fr); bk.move(o, P0); t = A.shoot([o], i * K, 2 * K, (K, K), fr[0], fr[0], 'z')
        bk.move(o, P0 * A3(1, -1, -1)); A.shoot([o], i * K, 3 * K, (K, K), fr[0], fr[0], 'z', shade=.75, flip=True); bk.move(o, P0); cells.append((f, s, t))
    under = (0, -K / A.h); variants = []; bm = bk.Mat('bark'); BM = bm.done(tuple(A3(.105, .072, .062) / GAIN))
    for v, (seed, H, wide, limbs, lean) in enumerate(((11, 11.4, 5.3, 5, .16), (29, 9.6, 4.8, 4, .32))):
        bones, puffs, trunk, Q = wood(seed, H, wide, limbs, lean); sz = .235 * wide; Pm = np.array([p for p, _ in puffs]); mid = Pm.mean(0) - A3(0, 0, .8)
        sway = lambda P, H=H: .85 * np.clip(P[:, 2] / H, 0, 1.1) ** 1.6 + .012 * np.hypot(P[:, 0], P[:, 1]) * np.clip(P[:, 2] / H, 0, 1)
        near, mid_, far, last = [Tree(sway) for _ in range(4)]
        for path, r, o in bones:
            near.limb(path, r, (10, 7, 5)[o], 1.5, .16 if o == 0 else 0)
            if o < 2: mid_.limb(path[[0, 3, 6]], r[[0, 3, 6]], (5, 3)[o], 1.5)
        far.limb(trunk[[0, -1]], bones[0][1][[1, -1]], 3, 1.5)
        def cloud(T, c, s, i, turn, cards=3, sq=1.0):
            f, sd, t = cells[i]; X, Y = az(turn, 1), az(turn + pi / 2, 1); n = lambda P: unit(unit(P - c) * .62 + unit(P - mid) * .55 + A3(0, 0, .12)); sx, sz_ = s * 1.22, s * sq
            P = np.array([c - X * sx + A3(0, 0, -1.36 * sz_), c + X * sx + A3(0, 0, -1.36 * sz_), c - X * sx + A3(0, 0, 1.08 * sz_), c + X * sx + A3(0, 0, 1.08 * sz_)], F); T.quad(P, f, n(P))
            P = np.array([c - Y * sx + A3(0, 0, -1.36 * sz_), c + Y * sx + A3(0, 0, -1.36 * sz_), c - Y * sx + A3(0, 0, 1.08 * sz_), c + Y * sx + A3(0, 0, 1.08 * sz_)], F); T.quad(P, sd, n(P))
            if cards > 2: e = A3(0, 0, .04 * s); P = np.array([c - X * sx - Y * sx + e, c + X * sx - Y * sx + e, c - X * sx + Y * sx + e, c + X * sx + Y * sx + e], F); T.quad(P, t, n(P), under)
        greens = (np.arange(len(puffs)) + 1) % 4 == 0; high = []      # (the map: three boughs in four are in flower)
        for q, (c, s) in enumerate(puffs):
            i = (4 + q % 2) if greens[q] else q % 4; turn = Q.random() * TAU; S = s * sz * 1.18; cloud(near, c, S, i, turn); high.append((i, c, S, turn))
            for e in range(4):
                a = turn + e * 1.62 + Q.normal(0, .2); d = c + az(a, S * Q.uniform(.62, .92), S * Q.uniform(-.38, .42)); s2 = S * Q.uniform(.50, .70); i2 = i if Q.random() < .8 else int(Q.integers(0, 6)); t2 = Q.random() * TAU; cloud(near, d, s2, i2, t2, 3 if e < 2 else 2); high.append((i2, d, s2, t2))
            cloud(mid_, c + A3(0, 0, .05), S * 1.36, i, turn, 3 if q % 2 else 2, .95)
        # the whole tree, photographed from three sides
        data = [o.data for o in kinds]; objs = []
        for i, c, s, t in high: o = bk.link(bk.bpy.data.objects.new('c', data[i])); o.location = tuple(map(float, c)); o.rotation_euler = (0, 0, t); o.scale = (float(s),) * 3; objs.append(o)
        hb = Heap(); [hb.tube(p, r, 10, (1, 1, 1)) for p, r, _ in bones]; bo = bk.grid(*hb.out()[:2], 'bones', BM); bk.bpy.context.view_layer.update()
        HH = float(max(c[2] + 1.0 * s for _, c, s, _ in high)); WW = float(max(np.abs(c[:2]).max() + 1.05 * s for _, c, s, _ in high)); al = objs + [bo]; x = v * 3 * K; fw, fh = 288, 320; q = max(2 * WW / fw, (HH + .5) / fh); W2, H2 = q * fw / 2, q * fh - .5      # (square points: Blender wants them)
        f = A.shoot(al, x, 4 * K, (fw, fh), (-W2, W2), (-.5, H2), shade=.72, dense=1.15)
        tp = A.shoot(al, x + 2 * fw, 4 * K, (192, 192), (-WW, WW), (-WW, WW), 'z', shade=.6, dense=1.15)
        [setattr(o, 'location', tuple(map(float, rot(A3(*o.location), -pi / 2)))) for o in objs]; [setattr(o, 'rotation_euler', (0, 0, o.rotation_euler[2] - pi / 2)) for o in objs]; bk.move(bo, rot(bk.points(bo), -pi / 2)); bk.bpy.context.view_layer.update()
        s = A.shoot(al, x + fw, 4 * K, (fw, fh), (-W2, W2), (-.5, H2), shade=.72, dense=1.15)
        [bk.bpy.data.objects.remove(o) for o in al]
        def tall(T, turn, cell):
            X = az(turn, W2); P = np.array([-X + A3(0, 0, -.5), X + A3(0, 0, -.5), -X + A3(0, 0, H2), X + A3(0, 0, H2)], F); T.quad(P, cell, unit(P - A3(0, 0, .50 * H)) + A3(0, 0, .2))
        for T in (far, last): tall(T, 0, f); tall(T, pi / 2, s)
        z = .70 * H; P = np.array([(-WW, -WW, z), (WW, -WW, z), (-WW, WW, z), (WW, WW, z)], F); far.quad(P, tp, unit(P - A3(0, 0, .3 * H)))
        variants.append((H, [near, mid_, far, last])); bk.log('tree', v, 'H', H, 'top', round(HH, 1), 'half width', round(WW, 1), 'picture', round(W2, 1), round(H2, 1), 'clusters', len(high), 'puffs', len(puffs))
    write('blossom', .42, dict(bark=bark('eldergrove_elder_bark', A3(.115, .080, .070), 1.0), atlas=A.webp(78)), variants, A.hi + sum(len(o.data.polygons) for o in kinds)); preview(A, 'blossom')

# ================================================================ the tall teal pine
TEAL = hexl('#367169'); PAINT = [hexl(h) for h in ('#123735', '#286052', '#4f9084', '#a5ca9d')]; TWIG = hexl('#684d30') * .8; PNIGHT = A3(.90, .60, .52)      # (the violet night turns its teal to bright turquoise: darker, greyer and less blue, it reads as the map's)
def bough(R):
    "one bough 1 long, lying along x: a bent copper stem, side twigs both ways, each a brush of long needles"
    h = Heap(); stem = lambda t: np.stack([t, .045 * np.sin(t * 5 + w0) * t, .05 * np.sin(t * 3.0)], -1); w0 = R.random() * 6; t = np.linspace(0, .97, 14); h.tube(stem(t), np.linspace(.017, .004, 14), 6, TWIG * .8 / GAIN)
    br = [(stem(np.linspace(.30, 1.0, 9)), 1.0, .5)]; n = 15
    for i in range(n):
        f = .13 + .82 * (i + R.uniform(-.25, .25)) / n; f = min(max(f, .1), .96); s = 1 if i % 2 else -1; L = (.10 + .225 * (1 - f) ** .75 * min(1, f / .24)) * R.uniform(.74, 1.12); a = s * R.uniform(.68, .98); o = stem(np.array([f]))[0]; e = o + A3(math.cos(a) * L, math.sin(a) * L, R.uniform(-.01, .05)); br.append((bez(o, o + (e - o) * .35 + A3(-.01, 0, 0), o + (e - o) * .7 + A3(.012, 0, .006), e + A3(.03, 0, .012), 7), .92, f))
        if L > .2: g = o + (e - o) * .5; q = g + A3(math.cos(a - s * .75) * L * .45, math.sin(a - s * .75) * L * .45, .01); br.append((bez(g, g + (q - g) * .4, g + (q - g) * .7, q, 5), .85, f))
    nv = np.array([(-1, 0, 0), (1, 0, 0), (-.8, .55, .02), (.8, .55, .02), (0, 1, .05)], F); nt = np.array([(0, 1, 3), (0, 3, 2), (2, 3, 4)]); sh = np.array([.62, .7, .95, 1.0, 1.18], F)
    for path, k, f in br:
        h.tube(path, np.linspace(.0065, .0025, len(path)), 4, TWIG / GAIN); L = np.linalg.norm(np.diff(path, axis=0), axis=1).sum(); m = int(L * 1050); u = R.random(m) ** .85; i = np.clip((u * (len(path) - 1)).astype(int), 0, len(path) - 2); w = (u * (len(path) - 1) - i)[:, None]; p = path[i] * (1 - w) + path[i + 1] * w; tn = unit(path[i + 1] - path[i])
        side = unit(np.cross(tn, unit(R.normal(size=(m, 3)) * A3(1, 1, .8)))); y = unit(tn * R.uniform(.55, 1.25, (m, 1)) + side + A3(0, 0, .16)); x = unit(np.cross(y, A3(0, 0, 1) + R.normal(size=(m, 3)) * .35)); z = np.cross(x, y); l = R.uniform(.046, .084, m) * k * (1 - .25 * u)
        c = R.random(m) * 1.25 + u * 1.35 + y[:, 2] * .7 + .10; c = np.clip(c, 0, 2.99); j = c.astype(int); w = (c - j)[:, None]; P4 = np.array(PAINT); col = P4[j] * (1 - w) + P4[np.minimum(j + 1, 3)] * w; col = (col * .55 + TEAL * .55 * (.6 + .6 * u[:, None])) * PNIGHT; col = col * .84 + (col @ A3(.3, .5, .2))[:, None] * .16; needles(h, nv, nt, sh, p, x, y, z, l, col / GAIN)
    return h.out()
def needles(h, nv, nt, sh, p, x, y, z, l, col):
    n, k = len(p), len(nv); P = p[:, None] + x[:, None] * (nv[None, :, :1] * .0042) + (y[:, None] * nv[None, :, 1:2] + z[:, None] * nv[None, :, 2:]) * l[:, None, None]; h.add(P, nt[None] + (np.arange(n) * k)[:, None, None], (col[:, None] * sh[None, :, None]).reshape(-1, 3))
def tealpine():
    R = np.random.default_rng(8); A = Sheet(1024, 1460); bk.start(4); BW, BH = 512, 256; bx, by = (-.02, 1.10), (-.28, .28); cells = []
    kinds = [mesh(*bough(R)) for _ in range(4)]
    for i, o in enumerate(kinds): cells.append((A.shoot([o], (i % 2) * BW, (i // 2) * BH, (BW, BH), bx, by, 'z', shade=.55, dense=1.25), A.shoot([o], (i % 2) * BW, 2 * BH + (i // 2) * 114, (BW, 114), bx, (-.07, .17938), shade=.55, dense=1.25)))
    y0 = 2 * BH + 228; m = bk.Mat('bark'); BM = m.done(tuple(A3(.10, .064, .048) / GAIN)); variants = []
    for v, (seed, H, whorls, width) in enumerate(((3, 17.2, 15, 1.02), (17, 14.8, 14, 1.06))):
        Q = np.random.default_rng(seed); la = Q.random() * TAU; line = lambda z, H=H, la=la: az(la, .018 * H * math.sin(z / H * 2.6), z); r0 = .0138 * H; zs = np.array([-.5, .05, .06 * H, .22 * H, .45 * H, .70 * H, .90 * H, .985 * H]); rs = r0 * np.array([1.9, 1.45, 1.06, .95, .74, .45, .20, .05]); trunk = np.array([line(z) for z in zs])
        sway = lambda P, H=H: .9 * np.clip(P[:, 2] / H, 0, 1.1) ** 1.7 + .02 * np.hypot(P[:, 0], P[:, 1]) * np.clip(P[:, 2] / H, 0, 1); near, mid_, far, last = [Tree(sway) for _ in range(4)]; near.limb(trunk, rs, 8, 1.0, .14)
        mid_.limb(trunk[[0, 3]], [r0 * 1.35, r0 * .9], 3, 1.0); high = []; nb = 0
        for w in range(whorls):
            f = w / (whorls - 1); z = H * (.18 + .765 * f ** .95); n = 5 if f < .45 else 4 if f < .9 else 3; a0 = w * 2.39996 + Q.random() * .5
            for b in range(n):
                a = a0 + b * TAU / n + Q.normal(0, .14); zz = z + Q.normal(0, .16) * (1 - .6 * f); L = width * H * (.205 * (1 - .82 * f) * (.80 + .20 * math.sin(min(1, f / .25) * pi / 2))) * Q.uniform(.80, 1.16); s = line(zz); up = .04 + .30 * f + Q.normal(0, .05); i = int(Q.integers(0, 4)); X = az(a, 1); Y = az(a + pi / 2, 1)
                # out a little drooping, its end lifting (the map's boughs lean up toward the crown's top)
                pt = lambda t: s + X * (L * t * (1 - .06 * t)) + A3(0, 0, L * (up * t - .30 * (1 - f) * math.sin(pi * min(1, t)) * .8 + .16 * t * t)); wd = L * .56 * 1.14; ts = np.array([-.02, .36, .72, 1.10]); p = np.array([pt(t) for t in ts]); d = unit(np.gradient(p, axis=0)); top = unit(np.cross(d, Y[None])); top *= np.sign(top[:, 2:3]) + (top[:, 2:3] == 0)
                hw = wd / 2 * (1.05 + .1 * Q.random()); sag = .10 * hw; u0, v0, u1, v1 = cells[i][0]; P, U, N = [], [], []
                for k, t in enumerate(ts):
                    for sd in (-1, 1): q = p[k] + Y * sd * hw - A3(0, 0, sag); P.append(q); U.append((u0 + (u1 - u0) * k / 3, v0 + (v1 - v0) * (sd + 1) / 2)); N.append(unit(top[k] * .55 + unit(q - line(zz) * A3(1, 1, 1) + A3(0, 0, .25 * L)) * .65))
                near.put(P, N, U, [(0, 2, 1), (1, 2, 3), (2, 4, 3), (3, 4, 5), (4, 6, 5), (5, 6, 7)], 1)
                u0, v0, u1, v1 = cells[i][1]; P, U, N = [], [], []; hh = L * .24938 * 1.12
                for k, t in ((0, -.02), (1, .54), (2, 1.10)):
                    for e, c in ((-.30, 0), (.70, 1)): q = pt(t) + A3(0, 0, e * hh); P.append(q); U.append((u0 + (u1 - u0) * k / 2, v0 + (v1 - v0) * c)); N.append(unit(unit(q - s + A3(0, 0, .1)) * .8 + A3(0, 0, .35)))
                near.put(P, N, U, [(0, 2, 1), (1, 2, 3), (2, 4, 3), (3, 4, 5)], 1); high.append((i, s, a, L, up, f)); nb += 1
        for k in range(3):      # the leader: three upright brushes at the very top
            c = cells[k][0]; X = az(k * 1.05 + .3, 1); b, l, w = line(H * .905), H * .112, H * .0155; P = np.array([b - X * w, b + X * w, b - X * w + A3(0, 0, l), b + X * w + A3(0, 0, l)], F); u0, v0, u1, v1 = c; near.put(P, unit(P - b + A3(0, 0, .3)), [(u0, v0), (u0, v1), (u1, v0), (u1, v1)], [(0, 1, 2), (1, 3, 2)], 1)
        for k in range(3): a = Q.random() * TAU; z = H * Q.uniform(.08, .18); s = line(z); near.limb(np.array([s, s + az(a, .45, .06), s + az(a, .8, -.05)]), [.035, .022, .008], 3)      # snapped dead boughs under the crown
        # the whole tree: the same boughs as real models, bent the same way
        objs = []; base = [bk.points(o) for o in kinds]
        for i, s, a, L, up, f in high:
            V = base[i]; t = V[:, 0]; z = L * (up * t - .30 * (1 - f) * np.sin(pi * np.clip(t, 0, 1)) * .8 + .16 * t * t) + V[:, 2] * L * 1.1; P = np.stack([L * t * (1 - .06 * t), V[:, 1] * L * 1.12, z], 1); objs.append((rot(P, a) + s, i))
        hv = np.concatenate([p for p, _ in objs]); off = np.cumsum([0] + [len(p) for p, _ in objs]); tri, col = [], []
        for (p, i), o0 in zip(objs, off): me = kinds[i].data; T = np.empty(len(me.polygons) * 3, np.int32); me.loops.foreach_get('vertex_index', T); C = np.empty(len(me.vertices) * 4, F); me.color_attributes['Paint'].data.foreach_get('color', C); tri.append(T.reshape(-1, 3) + o0); col.append(C.reshape(-1, 4)[:, :3])
        crown = mesh(hv, np.concatenate(tri), np.concatenate(col), 'crown'); hb = Heap(); hb.tube(trunk, rs, 16, (1, 1, 1))
        l = np.linspace(0, 1, 8)[:, None]; V, T, C = bough(Q); V = np.stack([V[:, 1] * H * .055, V[:, 2] * H * .055, V[:, 0] * H * .108], 1) + line(H * .895); ld = mesh(V, T, C, 'leader'); bo = bk.grid(*hb.out()[:2], 'bones', BM); al = [crown, ld, bo]; keep = [bk.points(o) for o in al]
        WW = float(np.abs(hv[:, :2]).max()) + .1; HH = H * 1.005; pw = 170; pics = []
        for k in range(3):
            for o, p in zip(al, keep): bk.move(o, rot(p, -k * pi / 3))
            pics.append(A.shoot(al, (v * 3 + k) * pw, y0, (pw, 512), (-WW, WW), (-.5, HH), shade=.72, dense=1.35))
        for o, p in zip(al, keep): bk.move(o, p)
        tp = A.shoot(al, v * 260, y0 + 512, (208, 208), (-WW, WW), (-WW, WW), 'z', shade=.6, dense=1.2); [bk.bpy.data.objects.remove(o) for o in al]
        def tall(T, k):
            X = az(k * pi / 3, WW); P = np.array([-X + A3(0, 0, -.5), X + A3(0, 0, -.5), -X + A3(0, 0, HH), X + A3(0, 0, HH)], F); T.quad(P, pics[k], unit(unit(P * A3(1, 1, 0)) * .8 + A3(0, 0, .45)))
        def disc(T, z, k):
            w = WW * k; q = np.array([(-w, -w), (w, -w), (-w, w), (w, w)], F); P = np.concatenate([q, np.full((4, 1), z, F)], 1); T.quad(P, tp, unit(P * A3(1, 1, 0) * .7 / w + A3(0, 0, .7)))
        for T in (mid_, far): [tall(T, k) for k in range(3 if T is mid_ else 2)]
        disc(mid_, .36 * H, .9); disc(far, .36 * H, .9); tall(last, 0); tall(last, 1); variants.append((H, [near, mid_, far, last])); bk.log('pine', v, 'H', H, 'half width', round(WW, 2), 'boughs', nb)
    write('tealpine', .42, dict(bark=bark('shared_bark_pine', A3(.115, .072, .054), 1.0), atlas=A.webp(82)), variants, A.hi); preview(A, 'tealpine')
def preview(A, name):
    a = A.im; g = .22; c = a[..., :3] * GAIN * a[..., 3:] + g * (1 - a[..., 3:]); os.makedirs(OUT + '/t', exist_ok=True); Image.fromarray((np.clip(bk.srgb(c), 0, 1) * 255).astype(np.uint8)).save(f'{OUT}/t/{name}_atlas.jpg', quality=90)

for n in [a for a in sys.argv[1:] if a in ('blossom', 'tealpine')]: MAT = None; globals()[n]()
