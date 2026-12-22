"""The blocky red sandstone ledges of Christopher's map, for the cliffs of the Stormwall and the Red Mesas.
  ./slot.sh <python> places/ledges.py <shelf|cap|corner|stack|apron> ... [--preview]      writes work/h/ledges/kits/ledge_<name>.baked.js
Each piece is built of separate beds, each bed of separate blocks with split joints, chipped edges and some fallen out. A piece stands IN a slope of 50 to 75
degrees (the slope runs through its middle, the hill behind it along +y): the parts that lie inside the hill are left out of the light models. The pictures hold
only light and dark (cracks, worn edges, stains) round one red (REF): the game gives every spot the ground's own red for its height (better/kinds/ledges.js)."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import stones as st, bakekit as bk, sculptkit as sk, math, numpy as np, bpy
from stones import F, PRE, fb, ss, mixc, rng, ico, unit, vnormals, cavity, turn, cracks, make, info
OUT = '/home/claude/work/h/ledges/kits/'; REF = F([.400, .158, .062])      # the middle red (linear); kinds/ledges.js divides by it

def slab(half, at, yaw=0, seed=1, res=6, tilt=(0, 0), chips=7, rough=1.0, tone=1.0, soft=False):
    "one squared block, half = half sizes (across, deep, up) in metres: split faces, laid in thin layers, its corners and edges broken. soft: crumbly thin-bedded shale"
    U, T = ico(res - 1 if PRE else res + 1); R = rng(seed); h = F(half); D = []; d = []
    for ax in range(3):
        for s in (-1, 1): n = R.normal(0, .035 if ax < 2 else .015, 3); n[ax] = s; D.append(unit(n)); d.append(R.uniform(.93, 1.0))
    for _ in range(chips):      # a broken edge or corner: mostly the upright edges
        s = R.choice([-1, 1], 3).astype(float); k = R.random()
        if k < .55: s[2] *= .12
        elif k < .75: s[int(R.integers(2))] *= .15
        n = unit(s * R.uniform(.55, 1.45, 3)); D.append(n); d.append(float(np.abs(n).sum()) * R.uniform(.80, .97))
    S = np.maximum(U @ np.asarray(D, F).T, 0) / F(d); p = 84; r = np.power(np.power(S, p).sum(1), -1 / p); two = np.partition(S, -2, axis=1)[:, -2:]; edge = ss(.16, .01, (two[:, 1] - two[:, 0]) / two[:, 1])
    P = (U * r[:, None] * h).astype(F); N = vnormals(P, T); W = P + F(at) * 1.7 + seed; side = ss(.85, .45, np.abs(N[:, 2])); B = st.Beds(seed + 5, -h[2] * 1.1, h[2] * 1.1, .05 if soft else .13, [REF], .3); zz = P[:, 2] + .03 * fb(W, .8, 2, 1); pr, k, f, t = B.profile(zz, .1)
    brk = .3 + .7 * ss(-.2, .25, fb(np.concatenate([W[:, :2], (k * .31)[:, None]], 1), (.5, .5, .6), 3, seed + 9)); g = rough
    c1, c2, cid = sk.cells(W + .1 * np.stack([fb(W, .4, 2, 7), fb(W, .4, 2, 8), fb(W, .4, 2, 9)], 1), .62); flake = (cid - .55) * ss(0, .06, c2 - c1)
    d_ = (.075 if soft else .034) * g * pr * brk * side + .055 * g * flake + .05 * g * fb(W, .9, 3, 2) + .016 * g * fb(W, .16, 3, 3) + .006 * fb(W, .05, 2, 4) - .26 * edge * ss(.06, .34, fb(W, .42, 3, 5)) * min(1, float(h.min()) * 1.6) - .012 * edge
    ck, cm = cracks(P, seed + 6, 2 if h.max() < .8 else 4, .05, .016, .06, .10); P = P + N * (d_ + ck)[:, None]
    cv = cavity(P, T, 8); N = vnormals(P, T); c = np.broadcast_to(REF, P.shape).copy() * (tone * R.uniform(.88, 1.12)); lam = .5 + .5 * np.sin(zz * 48 + 4 * np.sin(zz * 13 + seed)); c *= (.92 + .13 * lam)[:, None]
    line = B.thin[k] * np.exp(-((f * t - t * .5) / .022) ** 2) * side; c = mixc(c, REF * F([.45, .38, .42]), .55 * line); c *= (1 + .26 * fb(W, 1.1, 4, 21) + .16 * fb(W, .28, 3, 22))[:, None]
    c *= (1 - .62 * ss(.003, .028, cv) - .45 * cm)[:, None]; c = mixc(c, c * F([1.32, 1.42, 1.5]), ss(.002, .02, -cv) * .9)      # dark cracks, pale fresh edges
    if soft: c = mixc(c, REF * F([.52, .42, .44]), .75)
    a = math.radians; P = turn(P, yaw); cx, sx, cy, sy = math.cos(tilt[0]), math.sin(tilt[0]), math.cos(tilt[1]), math.sin(tilt[1]); P = P @ F([[1, 0, 0], [0, cx, sx], [0, -sx, cx]]) @ F([[cy, 0, -sy], [0, 1, 0], [sy, 0, cy]]); return P + F(at), T, c
class Pile:
    def __init__(s): s.P, s.T, s.C, s.n = [], [], [], 0
    def add(s, PTc): P, T, c = PTc; s.P.append(P); s.T.append(T + s.n); s.C.append(c); s.n += len(P)
    def paint(s, stain=.55, dust=.4, foot=None):
        "over the whole piece: dark stains hanging from the ledges, dust on the tops. -> one object"
        P, T, c = np.concatenate(s.P).astype(F), np.concatenate(s.T), np.concatenate(s.C); N = vnormals(P, T); Q = P + 31.7
        v = ss(.0, .26, fb(Q, (.34, .34, 5.0), 4, 31) + .25 * fb(Q, (2.4, 2.4, 4), 2, 32)) * ss(.7, .3, np.abs(N[:, 2])); c = mixc(c, c * F([.40, .33, .36]), stain * v)
        p = ss(.16, .32, fb(Q, (.26, .26, 4.2), 3, 33)) * ss(.6, .2, np.abs(N[:, 2])); c = mixc(c, c * F([1.22, 1.4, 1.6]), .4 * p); u = ss(.6, .95, N[:, 2] + .25 * fb(Q, .5, 3, 35)); c = mixc(c, REF * F([1.30, 1.45, 1.5]), dust * u)
        o = make(P, T, st.stone_mat('sandstone', [('map_rock', 2.4, .45), ('shared_rock_cliff', 3.6, .28), ('map_sand', 1.6, .22)], None, bump=.02), c); return [o]
def bed(pile, R, x0, x1, z0, z1, front, w=(1.3, 2.6), deep=1.5, back=1.5, miss=.12, jut=.11, ends=1.5, res=6, soft=False, gap=.012, tone=1.0, seed=0, yawj=.06):
    "a course of blocks from x0 to x1: front(x) = how far out its face stands (y, less is further out)"
    x = x0 + R.uniform(-.2, .2); i = 0
    while x < x1 - .3:
        ww = min(w[0] * .75 + (w[1] * 1.7 - w[0] * .75) * R.uniform() ** 1.3, x1 - x + .25); ww = x1 - x if x1 - x - ww < .45 else ww; m = x + ww / 2; y = front(m) + R.uniform(-jut, jut); s = seed + i * 7
        if R.random() < miss: y += R.uniform(.5, .9)                                     # fallen out: a square dark hollow
        zc = (z0 + z1) / 2; hz = (z1 - z0) / 2 + (0 if soft else R.uniform(-.09, .05)); zc += 0 if soft else R.uniform(-.04, .05); dd = min(deep, max(.5, (back + 1.0 - y) / 2))
        pile.add(slab((ww / 2 - gap, dd, hz), (m, y + dd, zc), R.normal(0, yawj), 11 + s, res, tilt=(R.normal(0, .012), R.normal(0, .012)), soft=soft, tone=tone, chips=4 if soft else 7)); x += ww; i += 1
def skin(O, voxel, cut=1.2, lean=.95, floor=None):
    "a light skin wrapped round the high model (stones.py wrap), without what lies in the hill behind it whatever the slope (50 to 90 degrees), nor loose crumbs"
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    def parts(P, T): n, lab = connected_components(coo_matrix((np.ones(len(T) * 2), (np.concatenate([T[:, 0], T[:, 1]]), np.concatenate([T[:, 1], T[:, 2]]))), shape=(len(P), len(P))), directed=False); return n, lab[T[:, 0]]
    o = bk.low_from(O, 10 ** 9, voxel); P, T = bk.mesh_arrays(o); P, T = P.copy(), T.copy(); n, lab = parts(P, T); vol = np.bincount(lab, (P[T[:, 0]] * np.cross(P[T[:, 1]], P[T[:, 2]])).sum(1) / 6, n); T = T[(vol > max(vol.max() * 1e-5, (voxel * 2.5) ** 3))[lab]]
    if cut is not None: Q = P[T]; y = Q[:, :, 1].min(1); z = Q[:, :, 2].mean(1); nn = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); nn /= np.linalg.norm(nn, axis=1)[:, None] + 1e-12; T = T[(y < np.maximum(z, 0) * lean + cut) & ~((nn[:, 1] > .75) & (y > .4))]
    if floor is not None: T = T[P[T][:, :, 2].max(1) > floor]
    n, lab = parts(P, T); ar = np.bincount(lab, np.linalg.norm(np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]), axis=1) / 2, n); T = T[(ar > .12)[lab]]
    bpy.data.objects.remove(o); u, i = np.unique(T, return_inverse=True); bk.log('  skin', len(T), 'triangles before thinning,', int((ar > .12).sum()), 'parts'); return bk.grid(P[u], i.reshape(-1, 3), 'low')
_thin = bk.thin
def finish(name, O, tris, far, atlas=640, cut=1.2, lean=.95, ground=False, floor=None, **k):
    A = bk.points(O[0]); bk.log(name, info(A)); size = float(np.ptp(A, 0).max()); os.makedirs(OUT, exist_ok=True)
    near = _thin(skin(O, size / 120, cut, lean, floor), tris); coarse = skin(O, size / 34, cut, lean, floor)
    def thin(o, n):      # the far model comes from a coarser skin, not from the near one's thinned corners
        if n == far: o.data = coarse.data.copy(); o.matrix_world = coarse.matrix_world
        return _thin(o, n)
    bk.thin = thin; coarse.hide_render = True
    st.bake('ledge_' + name, O, OUT + f'ledge_{name}.baked.js', soft=.19, own=False, **{**dict(near=near, far=far, atlas=atlas, cage=size * .032, ground=ground, det=('map_mesa', 1.5), crease=40, far_size=.36, q=(58, 46, 56, 20), src='places/ledges.py'), **k})
    calm(OUT + f'ledge_{name}.baked.js')

def calm(f):
    "the finished file's normal pictures, their finest speckle smoothed (close up it showed as rows of black dots)"
    import json, base64, io; from PIL import Image
    s = open(f).read(); i = s.index('export default ') + 15; d = json.loads(s[i:].rstrip().rstrip(';'))
    for k in ('nx', 'ny'): a = np.asarray(Image.open(io.BytesIO(base64.b64decode(d[k].split(',')[1]))).convert('L'), F) / 255; d[k] = bk._webp(sk.ndi.gaussian_filter(a, 1.15), 62)
    open(f, 'w').write(s[:i] + json.dumps(d, separators=(',', ':')) + ';\n')
def taper(y0, W, k=1.7, flat=.62): return lambda x: y0 + k * float(ss(flat, 1.0, abs(x) / W))      # a ledge dies away into the slope at both ends
def shelf():
    "a long ledge of three hard beds with soft seams between"
    p = Pile(); R = rng(3); W = 4.7
    bed(p, R, -4.1, 4.3, -2.7, -1.65, taper(-1.45, 4.6), w=(1.5, 2.9), seed=100); bed(p, R, -4.2, 4.2, -1.70, -1.30, taper(-.80, W), w=(2.4, 3.6), soft=True, miss=0, seed=200, gap=-.1)
    bed(p, R, -4.7, 4.5, -1.32, -.22, taper(-1.50, W + .1), w=(1.2, 2.5), seed=300, miss=.2); bed(p, R, -4.4, 4.4, -.26, .14, taper(-.70, W), w=(2.4, 3.6), soft=True, miss=0, seed=400, gap=-.1)
    bed(p, R, -4.4, 4.7, .10, .72, taper(-1.25, W, 1.9), w=(1.1, 2.2), seed=500, miss=.15, res=6); bed(p, R, -3.7, 3.9, .70, 1.45, taper(-.75, W - .5, 1.9), w=(1.4, 2.8), seed=600, miss=.1, jut=.3)
    p.add(slab((.42, .34, .26), (1.0, -.95, .98), .5, 901, 5, (.1, .05))); p.add(slab((.26, .22, .17), (-2.3, -1.0, .88), 1.2, 902, 5)); p.add(slab((.2, .2, .13), (2.5, -1.1, .84), .2, 903, 5))
    finish('shelf', p.paint(), 1500, 140, 704)
def cap():
    "a thick pale cap standing far out over a cut-back seam"
    p = Pile(); R = rng(8); W = 3.7
    bed(p, R, -3.5, 3.6, -2.9, -1.9, taper(-1.35, W), w=(1.5, 2.7), seed=100); bed(p, R, -3.6, 3.4, -1.92, -1.2, taper(-1.05, W), w=(1.3, 2.3), seed=200, miss=.2)
    bed(p, R, -3.3, 3.3, -1.24, .02, taper(-.12, W, 1.2), w=(2.2, 3.4), soft=True, miss=0, seed=300, gap=-.12, jut=.12)
    bed(p, R, -3.7, 3.8, -.02, 1.02, taper(-2.15, W + .2, 2.2, .7), w=(1.9, 3.1), seed=430, miss=0, jut=.28, deep=2.0, back=2.2, res=7); bed(p, R, -2.7, 3.0, 1.0, 1.52, taper(-1.15, W - .6, 1.6), w=(1.5, 2.6), seed=500, miss=.1, jut=.3, deep=1.6, back=2.2)
    p.add(slab((.85, .55, .34), (1.5, -1.25, -1.0), .5, 901, 6, (.35, .12))); p.add(slab((.4, .34, .25), (-.9, -1.1, -1.02), 1.1, 902, 5, (.1, 0))); p.add(slab((.25, .2, .18), (.2, -1.2, -1.08), .3, 903, 5))      # what has fallen from the cap
    finish('cap', p.paint(.6), 1350, 130, 640)
def corner():
    "a squared buttress of many beds, a capstone on its head"
    p = Pile(); R = rng(21); z = -4.6; i = 0; out = [-1.75, -1.25, -1.70, -1.05, -1.6, -1.35, -.75, -1.25, -.95]
    for i, y in enumerate(out):
        t = [1.25, .5, 1.15, .4, 1.3, .95, .42, 1.2, .62][i]; soft = i in (3, 6); hw = 2.25 - .055 * i - (.25 if soft else 0) + (.18 if i == 7 else 0)
        bed(p, R, -hw, hw, z - .02, z + t + .02, lambda x, y=y: y + .35 * float(ss(.75, 1, abs(x) / hw)), w=(1.1, 2.6) if not soft else (2.2, 4.0), seed=100 * (i + 1), soft=soft, miss=.10 if 0 < i < 7 else 0, jut=.14, deep=2.4, back=2.8, gap=-.1 if soft else .012, res=6); z += t
    p.add(slab((.5, .42, .3), (.6, -.75, z + .22), .7, 901, 5, (.08, .1)))
    finish('corner', p.paint(.6), 1450, 140, 640, cut=2.6, lean=.9)
def stack():
    "loose blocks fallen in a heap on a ledge"
    p = Pile(); R = rng(5)
    for i, (x, y, zz, hx, hy, hz, yaw, tx, ty) in enumerate([(-.75, .15, .38, .85, .62, .45, .2, 0, .04), (.85, .1, .30, .62, .55, .36, -.5, .06, -.05), (.0, .3, 1.02, .72, .52, .32, .75, .10, .08), (1.75, -.1, .20, .42, .36, .26, .9, .1, .2), (-1.85, -.05, .24, .44, .4, .3, -.3, -.12, .1), (.15, -.65, .2, .4, .3, .24, .3, .3, 0), (-.95, -.72, .13, .28, .22, .17, 1.3, 0, .1), (1.2, -.75, .12, .24, .2, .15, .2, .2, 0), (-.35, .2, 1.45, .34, .3, .18, 1.6, .15, .2), (2.35, .25, .12, .22, .2, .15, .5, 0, 0), (-2.45, .2, .12, .24, .18, .15, 2.1, 0, 0), (-1.5, -.8, .09, .16, .14, .1, .4, 0, 0), (.62, -1.05, .08, .15, .13, .1, 1.0, 0, 0)]): p.add(slab((hx, hy, hz), (x, y, zz - .06), yaw, 40 + i * 3, 7 if hx > .5 else 6, (tx, ty)))
    finish('stack', p.paint(.35), 620, 70, 448, cut=None, ground=True)
def apron():
    "rubble at a cliff's foot: grit and stones sloping up against the face"
    p = Pile(); R = rng(9); n = 420 if not PRE else 260; x, y = np.meshgrid(np.linspace(-4.6, 4.6, n), np.linspace(-3.0, 2.2, int(n * .6))); q = np.stack([x, y, 0 * x], -1).reshape(-1, 3).astype(F)
    H = lambda q: (.62 * np.maximum(0, q[:, 1] + 2.35) ** 1.12) * np.clip(1.12 - (np.abs(q[:, 0]) / 4.5) ** 2.6, -.4, 1) * (.80 + .5 * fb(q, (1.7, 4, 9), 2, 3)) - .40 + .16 * fb(q, .7, 3, 4) - 1.1 * ss(-1.7, -3.0, q[:, 1] + .7 * fb(q, 1.3, 2, 8)) - 1.0 * ss(3.3, 4.6, np.abs(q[:, 0]) + .8 * fb(q, 1.2, 2, 9))      # its rim dives under the ground, never a kerb

    z = H(q) + .03 * fb(q, .16, 3, 5); m, k = x.shape; rim = np.zeros((m, k), bool); rim[[0, -1]] = 1; rim[:, [0, -1]] = 1; rim = rim.ravel(); P = q.copy(); P[:, 2] = np.where(rim, -1.4, z); D = q.copy(); D[:, 2] = -1.4
    i = (np.arange(m - 1)[:, None] * k + np.arange(k - 1)[None]).ravel(); T = np.concatenate([np.stack([i, i + 1, i + k + 1], 1), np.stack([i, i + k + 1, i + k], 1)]).astype(np.int32); j = np.arange(len(q)) + len(q); j[rim] = np.nonzero(rim)[0]; T = np.concatenate([T, j[T[:, ::-1]].astype(np.int32)])
    P = np.concatenate([P, D]); c = np.broadcast_to(REF * F([1.0, 1.12, 1.1]), P.shape) * (1 + .3 * fb(P, .5, 4, 6) + .25 * fb(P, .1, 3, 7))[:, None]; p.add((P, T, c.astype(F)))
    S = []
    for j in range(150):
        s = float(np.exp(R.normal(math.log(.17), .62))); s = min(s, .82) if j > 5 else [.95, .8, .74, .7, .62, .6][j]; a = R.uniform(-4.2, 4.2) * (1 - .25 * R.random()); b = R.uniform(-2.7, 1.5) if s < .4 else R.uniform(-1.7, 1.0)
        if any((a - u) ** 2 + (b - v) ** 2 < (.8 * (s + w)) ** 2 for u, v, w in S): continue
        S.append((a, b, s)); zc = float(H(F([[a, b, 0]]))[0]); p.add(slab((s, s * R.uniform(.62, .95), s * R.uniform(.45, .75)), (a, b, zc + s * .22), R.uniform(0, 6.3), 60 + j * 3, 6 if s > .6 else 5 if s > .25 else 4, (R.normal(0, .18) + .2, R.normal(0, .18)), chips=9))
    bk.log('stones', len(S)); finish('apron', p.paint(.2, .5), 1000, 110, 576, cut=1.6, lean=.4, floor=-1.15)
if __name__ == '__main__':
    for j in [a for a in sys.argv[1:] if not a.startswith('--')]: bk.start(5); dict(shelf=shelf, cap=cap, corner=corner, stack=stack, apron=apron)[j]()
