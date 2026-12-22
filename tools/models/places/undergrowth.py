"""The undergrowth: fern, bush, mushrooms (shroom, cap), wheat, corn, hedgerow, scrub, willow (Dec 22, 2026).
   python places/undergrowth.py <name> [<name> ...] [--preview] [--out folder]      see GUIDE-PLACES.md
Every leaf, floret, grain and gill is modelled, photographed flat onto one picture, and put on light bent cards (fern, bush, wheat, corn, hedgerow, scrub,
willow: plants/*.plant.js) or baked (shroom, cap: kits/*.baked.js, their mask is where they glow). What the game sinks 15 cm into the ground (the valley's own kinds) has its ground at z = 0.15."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import bakekit as bk, sculptkit as sk, math, numpy as np
from PIL import Image
F = np.float32; pi = math.pi; TAU = 2 * pi
OUT = sys.argv[sys.argv.index('--out') + 1] if '--out' in sys.argv else '/home/claude/work/h/undergrowth'; SRC = 'places/undergrowth.py'
A3 = lambda *a: np.array(a, F)
def unit(v): return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
def sst(a, b, x): t = np.clip((np.asarray(x, F) - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

class Atlas(bk.Atlas):
    "the empty parts keep a trace of alpha (far under what is drawn): the page's canvas forgets the colour of clear pixels, and thin bark far off, which reads the smallest pictures, came out black"
    def finish(s): a = super().finish(); a[..., 3] = np.maximum(a[..., 3], 22 / 255); return a

# ---------------------------------------------------------------- arrays of points: a part is (points, faces (quads), colours: r = a number per leaf, g = along it, b = across it (0 the midrib, 1 the edge))
def blade(shape, nl=6, nw=2, cup=.12, curl=.1, wave=0.0, waves=3):
    "a leaf 1 long and 1 half wide, lying in the plane x (across), z (along), its face toward -y. shape(t): half width along it"
    t = np.linspace(0, 1, nl + 1); j = np.linspace(-1, 1, 2 * nw + 1); T, J = np.meshgrid(t, j, indexing='ij'); W = np.asarray(shape(T), F)
    X = W * J; Y = -cup * np.abs(X) + curl * T * T + wave * np.sin(T * waves * TAU + (J > 0) * 1.7) * np.abs(J) * W; V = np.stack([X, Y, T], -1).reshape(-1, 3).astype(F)
    m = 2 * nw + 1; f = [(i * m + k, i * m + k + 1, (i + 1) * m + k + 1, (i + 1) * m + k) for i in range(nl) for k in range(m - 1)]; C = np.stack([np.zeros_like(T), T, np.abs(J)], -1).reshape(-1, 3).astype(F); return V, np.array(f, np.int64), C
def put(T, O, D, N, L, W=None, var=None):
    "many copies of a blade: feet O, along D, faces toward N, L long, W half wide"
    V, f, C = T; O = np.atleast_2d(np.asarray(O, F)); n = len(O); D = unit(np.broadcast_to(np.asarray(D, F), (n, 3))); N = np.broadcast_to(np.asarray(N, F), (n, 3)); N = unit(N - D * (N * D).sum(1, keepdims=True)); X = np.cross(D, N) * -1.0; L = np.broadcast_to(np.asarray(L, F), (n,)); W = L if W is None else np.broadcast_to(np.asarray(W, F), (n,)); var = np.random.rand(n) if var is None else np.broadcast_to(var, (n,))
    P = O[:, None] + X[:, None] * (V[None, :, 0:1] * W[:, None, None]) - N[:, None] * (V[None, :, 1:2] * L[:, None, None]) + D[:, None] * (V[None, :, 2:3] * L[:, None, None]); c = np.broadcast_to(C, (n, *C.shape)).copy(); c[..., 0] = var[:, None]
    return P.reshape(-1, 3), (f[None] + (np.arange(n) * len(V))[:, None, None]).reshape(-1, 4), c.reshape(-1, 3)
def tube(path, r, sides=8, var=.5):
    p = np.asarray(path, F); n = len(p); r = np.broadcast_to(np.asarray(r, F), (n,)); t = unit(np.gradient(p, axis=0)); a = np.cross(t, np.where(np.abs(t[:, 2:3]) < .9, A3(0, 0, 1), A3(1, 0, 0))); a = unit(a)
    for i in range(1, n): a[i] = unit(a[i - 1] - t[i] * (a[i - 1] @ t[i]))
    b = np.cross(t, a); th = np.linspace(0, TAU, sides, endpoint=False); V = (p[:, None] + (a[:, None] * np.cos(th)[None, :, None] + b[:, None] * np.sin(th)[None, :, None]) * r[:, None, None]).reshape(-1, 3)
    f = [(i * sides + k, i * sides + (k + 1) % sides, (i + 1) * sides + (k + 1) % sides, (i + 1) * sides + k) for i in range(n - 1) for k in range(sides)]; C = np.stack([np.full(n * sides, var), np.repeat(np.linspace(0, 1, n), sides), np.tile(np.abs(np.cos(th)), n)], -1); return V, np.array(f, np.int64), C.astype(F)
def ball(o, r, var=.5, n=8, squash=(1, 1, 1)):
    u = np.linspace(0, pi, n + 1); th = np.linspace(0, TAU, 2 * n, endpoint=False); U, H = np.meshgrid(u, th, indexing='ij'); V = np.stack([np.sin(U) * np.cos(H) * squash[0], np.sin(U) * np.sin(H) * squash[1], np.cos(U) * squash[2]], -1).reshape(-1, 3) * r + np.asarray(o, F); m = 2 * n
    f = [(i * m + k, i * m + (k + 1) % m, (i + 1) * m + (k + 1) % m, (i + 1) * m + k) for i in range(n) for k in range(m)]; return V.astype(F), np.array(f, np.int64), np.stack([np.full(len(V), var), (1 - np.cos(U)).ravel() / 2, np.zeros(len(V))], -1).astype(F)
def cat(parts):
    V, f, C, n = [], [], [], 0
    for p in parts: V.append(p[0]); f.append(p[1] + n); C.append(p[2]); n += len(p[0])
    return np.concatenate(V), np.concatenate(f), np.concatenate(C)
def solid(part, mat, name='p'):
    V, f, C = cat(part) if isinstance(part, list) else part; o = bk.grid(V, f, name, mat); a = o.data.color_attributes.new(name='var', type='FLOAT_COLOR', domain='POINT'); a.data.foreach_set('color', np.concatenate([C, np.ones((len(C), 1))], 1).astype(F).ravel()); return o
def bend(part, path, side=None, twist=0.0):
    "lays a flat part (x across, z = 0..1 along, -y its face) along a path; its face turns to the outside of the curve (up)"
    V, f, C = part; p = np.asarray(path, F); d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]); Ln = d[-1]; d = d / Ln; z = np.clip(V[:, 2], 0, 1); at = lambda q: np.stack([np.interp(z, d, q[:, k]) for k in range(3)], -1); t = unit(np.gradient(p, axis=0)); sd = np.asarray(side, F); sd = unit(sd - t * (t @ sd)[:, None]); T, S = unit(at(t)), unit(at(sd)); fn = unit(np.cross(S, T))
    if twist: a = (twist * z)[:, None]; S, fn = S * np.cos(a) + fn * np.sin(a), fn * np.cos(a) - S * np.sin(a)
    return (at(p) + S * V[:, :1] * Ln - fn * V[:, 1:2] * Ln + T * (V[:, 2:3] - z[:, None]) * Ln).astype(F), f, C
def spline(pts, n):
    p = np.asarray(pts, F); q = np.concatenate([[2 * p[0] - p[1]], p, [2 * p[-1] - p[-2]]]); o = []; m = len(p) - 1
    for x in np.linspace(0, m, n): i = min(int(x), m - 1); t = x - i; a, b, c, d = q[i:i + 4]; o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array(o, F)

# ---------------------------------------------------------------- paint
_mean = {}
def grain(m, photo, size, k=.6):
    "a photo's own light and dark (its colour left out), 1 on average"
    if photo not in _mean: f = next(d + photo + '.webp' for d in bk.TEX if os.path.exists(d + photo + '.webp')); a = np.asarray(Image.open(f).convert('RGB'), F) / 255; a = np.where(a < .04045, a / 12.92, ((a + .055) / 1.055) ** 2.4); _mean[photo] = float((a @ F([.2126, .7152, .0722])).mean())
    g = m.tint(m.grey(m.photo(photo, size)), (1, 1, 1), 1 / _mean[photo]); return m.mix((1, 1, 1), g, k)
def parts3(m): s = m.N('ShaderNodeSeparateColor'); m.put(s.inputs[0], m.attr('var')); return s.outputs[0], s.outputs[1], s.outputs[2]
def leafmat(name, a, b, vein=None, tip=None, tipat=(.6, 1), photo='wick_leaf_canopy', size=.12, k=.5, edge=None, old=None, oldat=(.86, .95)):
    "a, b: two colours the leaves run between; vein: the midrib; tip: toward the point; old: a share of withered leaves"
    m = bk.Mat(name); r, t, u = parts3(m); c = m.mix(a, b, r)
    if tip: c = m.mix(c, tip, m.math('MULTIPLY', m.step(t, *tipat), .8))
    if edge: c = m.mix(c, edge, m.math('MULTIPLY', m.step(u, .55, 1.0), .7))
    if old: c = m.mix(c, old, m.step(r, *oldat))
    if vein: c = m.mix(vein, c, m.step(u, .02, .3))
    return m.done(m.mul(c, grain(m, photo, size, k)))
def plain(name, a, b=None, photo='shared_bark_pine', size=.2, k=.7): m = bk.Mat(name); r, t, u = parts3(m); return m.done(m.mul(m.mix(a, b or a, t), grain(m, photo, size, k)))
WHAT = {}
def thing(f): WHAT[f.__name__] = f; return f

# ================================================================ fern
def frond(rng, pairs=21, pin=11, width=.17, tmpl=None, gaps=0.0):
    "a frond 1 long: a stalk, pairs of leaflets, each cut again into small lobed ones"
    P = blade(lambda t: .30 * np.sqrt(np.clip(1 - (2 * t - 1) ** 2 * (.55 + .45 * (t > .5)), 0, 1)) * (1 - .12 * np.cos(t * 30)), 6, 1, .25, .12) if tmpl is None else tmpl
    q = lambda z: A3(.012 * math.sin(z * 5 + 1), 0, z); R = [tube([q(z) for z in np.linspace(0, .985, 40)], np.linspace(.0052, .0012, 40), 6, .2)]; O, D, N, L, W, U = [], [], [], [], [], []; B = []
    for i in range(pairs):
        t = .13 + .855 * (i / (pairs - 1)) ** .92; ln = width * (math.sin(pi * min(1, (.16 + .84 * t)) ** .85) ** .8) * (1 - .2 * t) + .004
        for s in (-1, 1):
            if rng.random() < gaps: continue
            z0 = t + (.006 if s > 0 else -.004) + rng.normal(0, .002); a = math.radians(74 - 22 * t + rng.normal(0, 3)); d = A3(s * math.sin(a), rng.normal(.0, .12), math.cos(a)); l = ln * rng.uniform(.92, 1.06); o = q(z0); k = 14; tt = np.linspace(0, 1, k); arc = A3(0, 0, 1) * .16 * l; ph = [o + d * l * x + arc * x * x + A3(0, .05 * l, 0) * x * x for x in tt]; R.append(tube(ph, np.linspace(.0022, .0006, k), 5, .3)); npn = max(4, int(pin * l / width + .5)); var = rng.random()
            for j in range(npn):
                x = (j + .6) / npn; c = o + d * l * x + arc * x * x + A3(0, .05 * l, 0) * x * x; dr = unit(d * l + arc * 2 * x); up = A3(-dr[2], 0, dr[0]); lw = min(l * .34, .855 / pairs * .60) * (1 - x) ** .55 * (.78 + .22 * min(1, x * 6)) + .002
                for w in (-1, 1): e = unit(up * w + dr * .42); O.append(c); D.append(e + A3(0, rng.normal(0, .1), 0)); N.append(A3(rng.normal(0, .1), -1, rng.normal(0, .1))); L.append(lw * rng.uniform(.9, 1.08)); W.append(l / npn * 1.9); U.append(np.clip(var * .7 + rng.random() * .3, 0, 1))
            O.append(o + d * l * .93); D.append(d + arc / l * 2); N.append(A3(0, -1, 0)); L.append(l * .12 + .004); W.append(l * .10 + .004); U.append(var)
    return cat(R), put(P, np.array(O), np.array(D), np.array(N), np.array(L), np.array(W), np.array(U))
def crozier(rng, h=.42):
    "a young frond still rolled up"
    turns = 2.1; n = 90; r0 = .045; p = []; s = np.linspace(0, 1, 40); p += [A3(.05 * math.sin(x * 2.2) , 0, h * x) for x in s]; c = p[-1] + A3(r0, 0, 0)
    for x in np.linspace(0, 1, n)[1:]: a = pi - x * turns * TAU; r = r0 * (1 - x) ** .8 + .004; p.append(c + A3(math.cos(a) * r, 0, math.sin(a) * r))
    p = np.array(p); m = len(p); st = tube(p, np.concatenate([np.linspace(.011, .008, 40), np.linspace(.008, .003, m - 40)]), 8, .4); sc = blade(lambda t: .35 * np.sin(np.clip(t, 0, 1) * pi) ** .7, 4, 1, .3, .3); k = 260; i = rng.integers(8, m - 1, k); t = unit(np.gradient(p, axis=0)); sd = np.stack([t[i][:, 2], np.zeros(k), -t[i][:, 0]], 1) * np.where(rng.random(k) < .5, -1, 1)[:, None]
    lf = put(sc, p[i] + rng.normal(0, .003, (k, 3)), sd * 1.0 + t[i] * .4 + rng.normal(0, .3, (k, 3)), A3(0, -1, 0), .012 + .010 * rng.random(k), .016); return st, lf
@thing
def fern():
    bk.start(7); rng = np.random.default_rng(7)
    G = leafmat('fern', (.085, .155, .040), (.150, .230, .060), vein=(.20, .27, .10), tip=(.17, .25, .07), size=1.3, k=.22); S = plain('stalk', (.075, .055, .025), (.12, .16, .05), size=.3, k=.4); G2 = leafmat('fernold', (.105, .115, .04), (.165, .15, .055), size=1.3, k=.25); SC = leafmat('scale', (.16, .19, .06), (.22, .16, .07), size=.1, k=.4)
    at = Atlas(1024); H = [frond(np.random.default_rng(20 + i), pairs=[22, 20, 19][i], width=[.15, .175, .15][i], gaps=[0, .02, .12][i]) for i in range(3)]; R = []
    for i, (s, l) in enumerate(H): o = [solid(s, S), solid(l, G2 if i == 2 else G)]; R.append(at.shoot(o, (-.215, .215), (0, 1.0), (330, 768), shade=.5)); [setattr(x, 'hide_render', True) for x in o]
    st, sc = crozier(rng); o = [solid(st, plain('young', (.12, .11, .04), (.17, .24, .07), size=.2, k=.4)), solid(sc, SC)]; C = at.shoot(o, (-.09, .16), (0, .52), (120, 250), shade=.5)
    def paths(n, seed, up, Lr, k, turn0=0.0):
        r = np.random.default_rng(seed); out = []
        for i in range(n):
            a = turn0 + (i + r.uniform(-.22, .22)) / n * TAU; L = r.uniform(*Lr); e = math.radians(r.uniform(*up)); d = A3(math.cos(a), math.sin(a), 0); p = [d * .035 + A3(0, 0, .10)]; m = 24; ang = e; bendk = r.uniform(.95, 1.35) * (.55 + .45 * e)
            for q in range(m): p.append(p[-1] + (d * math.cos(ang) + A3(0, 0, 1) * math.sin(ang)) * L / m); ang -= bendk * 2.0 * ((q + 1) / m) ** .8 / m * 1.75
            sw = r.normal(0, .06) * L; sidev = A3(-d[1], d[0], 0); p = np.array(p) + sidev * (np.linspace(0, 1, m + 1)[:, None] ** 2) * sw; out.append((p[np.linspace(0, m, k).round().astype(int)], -sidev, L, r.random()))
        return out
    def build(n, seed, up, Lr, inner):
        outer = paths(n, seed, up, Lr, 25); inn = paths(inner, seed + 1, (68, 80), (Lr[0] * .62, Lr[0] * .8), 25, .5); L = []
        for lvl, k in ((0, 5), (1, 3)):
            l = bk.Leaves()
            for i, (p, sd, ln, v) in enumerate(outer + inn):
                if lvl and i >= n + 1: continue
                w = R[2] if (i == n - 1) else R[int(v * 2)]; q = p[np.linspace(0, 24, k).round().astype(int)]; l.card(w, q, ln * .43 * (1.12 if lvl else 1), side=sd, bend=(0, .85), flutter=.5, ao=(.35, 1.0), cup=0 if lvl else ln * .025, normal=None)
            if not lvl:
                rr = np.random.default_rng(seed + 5)
                for i in range(3): a = rr.random() * TAU; h = rr.uniform(.30, .52); c = A3(math.cos(a), math.sin(a), 0) * rr.uniform(.03, .10); l.card(C, [c + A3(0, 0, .1), c * 1.2 + A3(0, 0, .1 + h)], h * .48, side=(math.cos(a + 1.3), math.sin(a + 1.3), 0), bend=(0, .3), flutter=.1, ao=(.5, .95))
            for i, a in enumerate(l.N): a[:] = unit(a * .75 + A3(0, 0, .55)); l.A[i] = l.A[i] * (.74 + .26 * ((i * .618) % 1))
            L.append(l)
        return outer, inn, L
    V = [build(10, 31, (54, 72), (1.10, 1.45), 4), build(9, 57, (62, 78), (1.0, 1.35), 4)]
    # far off: the whole plant photographed from the side and from above
    for vi, (outer, inn, L) in enumerate(V):
        if vi == 0:
            hi = []; [hi.extend([solid(bend(H[int(v * 2)][0], p, sd), S), solid(bend(H[int(v * 2)][1], p, sd), G)]) for p, sd, ln, v in outer + inn]
            SI = at.shoot(hi, (-1.2, 1.2), (.05, 1.15), (448, 206), shade=.6)
        l = bk.Leaves()
        for i in range(3): a = i * pi / 3 + .3; d = A3(math.cos(a), math.sin(a), 0); l.card(SI, [(0, 0, .05), A3(0, 0, 1.12) + A3(-d[1], d[0], 0) * .1], 2.4, side=d, bend=(0, .6), ao=(.45, 1), normal=unit(A3(0, 0, 1)))
        L.append(l)
    bk.plant('fern', at, [V[0][2], V[1][2]], OUT + '/plants/fern.plant.js', src=SRC); dump(at, 'fern')

# ================================================================ sprays of leaves on twigs (bush, hedgerow), and clumps made of them
class Clump:
    "a plant as a list of sprays: the same list gives the light cards and the high model photographed for the far level"
    def __init__(s, places, highs, wide): s.pl, s.hi, s.w, s.c, s.dark = places, highs, wide, [], .26
    def add(s, key, path, side): s.c.append((key, np.asarray(path, F), np.asarray(side, F))); return s
    def light(s, l, k=3, every=1, grow=1.0, soft=None, up=0.0, bend=(0, .5), flutter=.6, ao=None, cup=0.0, thin=None):
        for i, (key, p, sd) in enumerate(s.c):
            if i % every: continue
            ln = float(np.linalg.norm(np.diff(p, axis=0), axis=1).sum()); q = p[np.linspace(0, len(p) - 1, k).round().astype(int)]; a = ao(p, i) if ao else (.6, 1); dk = 1 - s.dark * ((i * .7548) % 1); a = (a[0] * dk, a[1] * dk); b = bend(p, i) if callable(bend) else bend
            l.card(s.pl[key], q, ln * s.w[key] * grow, side=sd, bend=b, flutter=flutter, ao=a, cup=ln * cup, soft=soft)
            if up: l.N[-1][:] = unit(l.N[-1] + A3(0, 0, up))
        return l
    def high(s):
        out = []
        for key, p, sd in s.c: out += [solid(bend(part, p, sd), mat) for part, mat in s.hi[key]]
        return out
def ovate(point=1.0, teeth=0, depth=.08): return lambda t: .40 * np.sin(pi * np.clip(t, 0, 1) ** .72) ** (.8 * point) * (1 - (depth * (np.mod(t * teeth, 1)) if teeth else 0))
def petals(o, n, r, rng, up=(0, -1, 0), var=None):
    "a small flower facing up: n petals and a yellow heart"
    P = blade(lambda t: .46 * np.sin(pi * np.clip(t, .04, 1) ** 1.4 * .93) ** .6, 5, 2, .15, -.25); up = unit(A3(*up)); a = unit(np.cross(up, A3(.3, .1, 1))); b = np.cross(up, a); th = np.arange(n) / n * TAU + rng.random() * 6; D = a * np.cos(th)[:, None] + b * np.sin(th)[:, None] + up * .25
    return put(P, np.asarray(o, F) + D * r * .08, D, up, r, None, rng.random(n) if var is None else var), ball(np.asarray(o, F) + up * r * .12, r * .2, rng.random(), 4)
def spray(rng, leaf, L, side=6, per=6, spread=.34, angle=52, twig=.006, alt=True, zstart=.12, droop=0.0, depth=.05, tipleaf=True):
    "a twig 1 long with side twigs, leaves L long on all of them. -> twigs, (leaf feet, ways, faces, lengths, numbers), the ends (for flowers)"
    q = lambda z: A3(.03 * math.sin(z * 4 + rng0), 0, z); rng0 = rng.random() * 6; T = [tube([q(z) for z in np.linspace(0, 1, 24)], np.linspace(twig, twig * .3, 24), 7, .5)]; O, D, N, Ln, U, E = [], [], [], [], [], []
    def leaves(path, n, l0):
        p = np.asarray(path, F); t = unit(np.gradient(p, axis=0)); m = len(p)
        for j in range(n):
            x = (j + .7) / (n + .2); i = min(m - 1, int(x * (m - 1))); s = -1 if j % 2 else 1; a = math.radians(rng.uniform(38, 72)); ac = A3(t[i][2], 0, -t[i][0]) * s; d = t[i] * math.cos(a) + ac * math.sin(a) + A3(0, rng.normal(-.1, .25), 0); O.append(p[i]); D.append(d); N.append(A3(rng.normal(0, .32), -1, rng.normal(.1, .32))); Ln.append(l0 * rng.uniform(.7, 1.12)); U.append(rng.random())
        if tipleaf: O.append(p[-1]); D.append(t[-1] + rng.normal(0, .1, 3)); N.append(A3(rng.normal(0, .3), -1, 0)); Ln.append(l0 * .85); U.append(rng.random())
        E.append(p[-1])
    for i in range(side):
        z = zstart + (1 - zstart) * (i + .3 * rng.random()) / side * .92; s = 1 if i % 2 else -1; a = math.radians(angle + rng.normal(0, 7)); l = spread * (1 - .55 * z) * rng.uniform(.85, 1.15) / math.sin(math.radians(angle)); d = A3(s * math.sin(a), rng.normal(0, depth * 3), math.cos(a)); k = 12; x = np.linspace(0, 1, k)[:, None]; path = q(z) + d * l * x + A3(0, 0, 1) * (.12 - droop) * l * x * x; T.append(tube(path, np.linspace(twig * .55, twig * .2, k), 6, .5)); leaves(path, per, L)
    leaves([q(z) for z in np.linspace(.3, 1, 20)], max(4, int(per * 1.4)), L); return cat(T), (np.array(O), np.array(D), np.array(N), np.array(Ln), np.array(U)), np.array(E)

def dome(cl, n, r, rad, Lr, foot, key, low=2, lean=.55, lift=(.8, .45)):
    "sprays laid like shingles over a loose dome: each climbs its side, its face turned out, its tip standing off; the outline is left uneven"
    for i in range(n):
        a = i * 2.39996 + r.normal(0, .18); e = math.radians(np.interp((i + .5) / n, [0, .3, .8, 1], [low, 24, 60, 88]) + r.normal(0, 5)); d = A3(math.cos(a) * math.cos(e), math.sin(a) * math.cos(e), math.sin(e)); k = (r.uniform(.82, 1.05) if i % 3 else r.uniform(.45, .75)) * (1 + .10 * math.sin(a * 2 + 1) + .07 * math.sin(a * 5)); L = r.uniform(*Lr); tu = unit(A3(0, 0, 1) - d * d[2] + A3(math.cos(a), math.sin(a), 0) * (.6 if e > 1.2 else 0) + r.normal(0, .22, 3)); w = unit(tu * lift[0] + d * lean * r.uniform(.6, 2.1)); c = foot + d * np.asarray(rad, F) * k; o = c - w * L * .62; o[2] = max(o[2], foot[2] - .06)
        x = np.linspace(0, 1, 9)[:, None]; path = o + w * L * x + d * L * (.10 + .10 * r.random()) * (x * x - x * .4) - A3(0, 0, .10) * L * x * x; sd = unit(np.cross(w, d + r.normal(0, .3, 3))) + r.normal(0, .28, 3); cl.add(key(e, i), path, sd)
# ================================================================ bush
@thing
def bush():
    bk.start(11); rng = np.random.default_rng(11); at = Atlas(1024)
    LF = blade(ovate(1.0, 9, .16), 27, 3, .22, .22, .05, 2); G = leafmat('leaf', (.060, .125, .036), (.120, .195, .055), vein=(.17, .23, .09), size=1.4, k=.16, old=(.20, .19, .05), oldat=(.93, .97)); TW = plain('twig', (.075, .05, .032), (.10, .085, .045), size=.12, k=.6); PT = leafmat('petal', (.62, .42, .47), (.74, .66, .64), tip=(.80, .74, .72), size=.2, k=.12); HE = plain('heart', (.50, .33, .06), k=.2); BE = plain('berry', (.30, .022, .020), (.40, .05, .03), k=.2)
    highs, places, wide = {}, {}, {}
    for key, seed, kind in (('a', 1, None), ('b', 2, None), ('c', 3, 'flower'), ('d', 4, 'berry')):
        r = np.random.default_rng(seed + 40); tw, (O, D, N, L, U), E = spray(r, LF, .165, side=7, per=6, spread=.33); H = [(tw, TW), (put(LF, O, D, N, L, L, U), G)]
        if kind == 'flower': fl = [petals(e + A3(r.normal(0, .03), -.06 - .03 * r.random(), r.normal(0, .03)), 5, r.uniform(.050, .066), r, (r.normal(0, .3), -1, r.normal(.3, .2))) for e in list(E) + [E[i % len(E)] + r.normal(0, .07, 3) * A3(1, .2, 1) for i in range(4)]]; H += [(cat([f[0] for f in fl]), PT), (cat([f[1] for f in fl]), HE)]
        if kind == 'berry': H += [(cat([ball(e + A3(r.normal(0, .035), -.05 - .03 * r.random(), r.normal(-.02, .035)), r.uniform(.017, .024), r.random(), 8) for e in list(E) for _ in range(4)]), BE)]
        o = [solid(p, m) for p, m in H]; places[key] = at.shoot(o, (-.42, .42), (0, 1.12), (336, 448), shade=.6); [setattr(x, 'hide_render', True) for x in o]; highs[key] = H; wide[key] = .84 / 1.12
        for i, (p, m) in enumerate(H): q = p[0].copy(); q[:, 2] /= 1.12; q[:, 0] /= 1.12; q[:, 1] /= 1.12; H[i] = ((q, p[1], p[2]), m)
    BK = at.shoot([bk.box((1, .1, 1), (0, 0, .5), bevel=0, mat=TW)], (.1, .9), (.1, .9), (64, 64), shade=0)
    cl = Clump(places, highs, wide); stems = []; r = np.random.default_rng(5); g = A3(0, 0, .15); n = 46
    dome(cl, n, r, (.98, .98, 1.0), (.62, .98), g, lambda e, i: 'abababcbdc'[r.integers(0, 10)] if e > .35 else 'ab'[i % 2])
    for i in range(9): a = i * 2.4; o = A3(math.cos(a) * .55, math.sin(a) * .55, .85 + .25 * r.random()); stems.append((g - A3(0, 0, .1) + A3(math.cos(a), math.sin(a), 0) * .08, o * A3(.55, .55, .5) + g * .6, o))
    cen = g + A3(0, 0, .15); ao = lambda p, i: (.32 + .22 * float(sst(.3, 1.0, p[0][2])), .72 + .28 * float(sst(.3, 1.1, p[-1][2]))); sw = lambda p, i: (.10, .55)
    near = bk.Leaves(); cl.light(near, 3, soft=cen, up=.25, ao=ao, bend=sw, cup=.05); [near.stem(BK, spline(s, 4), [.022, .018, .012, .006], 4, bend=(0, .15), ao=(.3, .6)) for s in stems]
    mid = bk.Leaves(); cl.light(mid, 2, every=2, grow=1.35, soft=cen, up=.25, ao=ao, bend=sw); hi = cl.high() + [solid(tube(spline(s, 12), np.linspace(.022, .006, 12), 8), TW) for s in stems]
    SI = at.shoot(hi, (-1.5, 1.5), (.05, 1.75), (592, 336), shade=.6); far = bk.Leaves()
    for i in range(3): a = i * pi / 3 + .2; d = A3(math.cos(a), math.sin(a), 0); far.card(SI, [(0, 0, .05), (0, 0, 1.75)], 3.0, side=d, bend=(0, .4), ao=(.5, 1), soft=(0, 0, -.6))
    bk.plant('bush', at, [[near, mid, far]], OUT + '/plants/bush.plant.js', src=SRC); dump(at, 'bush')

# ================================================================ mushrooms
def lathe(prof, seg, fr=None, wob=None, var=.5, flip=True):
    "turned shape: prof = [(r, z)...]; fr = (origin, axis) it stands on; wob(angle, v) -> (more r, more z)"
    pr = np.asarray(prof, F); n = len(pr); th = np.linspace(0, TAU, seg, endpoint=False); v = np.linspace(0, 1, n); H, Vv = np.meshgrid(th, v); R0, Z0 = np.repeat(pr[:, :1], seg, 1), np.repeat(pr[:, 1:], seg, 1)
    if wob: a, b = wob(H, Vv); R0 = R0 * (1 + a); Z0 = Z0 + b
    P = np.stack([R0 * np.cos(H), R0 * np.sin(H), Z0], -1).reshape(-1, 3)
    if fr is not None: o, ax = np.asarray(fr[0], F), unit(A3(*fr[1])); x = unit(np.cross(A3(0, 1, 0), ax)); y = np.cross(ax, x); P = o + P[:, :1] * x + P[:, 1:2] * y + P[:, 2:] * ax
    f = [(i * seg + k, i * seg + (k + 1) % seg, (i + 1) * seg + (k + 1) % seg, (i + 1) * seg + k) for i in range(n - 1) for k in range(seg)]; f = np.array(f, np.int64); f = f[:, ::-1] if flip else f
    return P.astype(F), f, np.stack([np.full(n * seg, var), Vv.ravel(), (H / TAU).ravel()], -1).astype(F)
def capshape(R, H, n, umbo=.0, roll=.06):
    v = np.linspace(0, 1, n); return [(max(R * .004, R * math.sin(x * pi / 2) ** .94), H * (math.cos(x * pi / 2) ** .85 if x < 1 else 0) + umbo * H * math.exp(-(x / .16) ** 2) - H * roll * x ** 6) for x in v]
def under(R, H, n, r0, up=.34): return [(r0 + (R * .975 - r0) * x, H * (up * (1 - x) ** 1.6 - .085)) for x in np.linspace(1, 0, n)]
def mushroom(rng, foot, top, r, R, H, seg, var, warts=0, skirt=0.0, gills=48, umbo=.06, wave=.03, light=False, axis=None, bulb=1.5, fine=1.0):
    """high: {'cap','gill','stem','wart'} parts; light=True: one plain part list with few faces"""
    foot, top = A3(*foot), A3(*top); ax = unit(top - foot) * .55 + A3(0, 0, .45) if axis is None else A3(*axis); ax = unit(ax); a1, a2, a3 = rng.random(3) * TAU
    wob = lambda h, v: (wave * v ** 3 * (np.sin(h * 3 + a1) + .7 * np.sin(h * 5 + a2)), H * .9 * wave * v ** 4 * (1.6 * np.sin(h * 2 + a3) + np.sin(h * 7 + a1)))
    mid = (foot + top) / 2 + rng.normal(0, .05, 3) * np.linalg.norm(top - foot) * A3(1, 1, 0); path = spline([foot, mid, top + ax * H * .30], 5 if light else 60); k = np.linspace(0, 1, len(path)); rad = r * (1 + (bulb - 1) * (1 - k) ** 4 - .25 * k + .15 * k ** 6)
    if light:
        sg, nc, nu, ss = seg; L = [lathe(capshape(R, H, nc, umbo), sg, (top, ax), wob), lathe([(R, -H * .06)] + under(R, H, nu, r * .72)[1:] if nu > 2 else [(R, -H * .06), under(R, H, 2, r * .72)[1]], sg, (top, ax), lambda h, v: (wob(h, 1 - v)[0], wob(h, 1 - v)[1])), tube(path[np.linspace(0, 4, 5 if skirt else 3).astype(int)], rad[np.linspace(0, 4, 5 if skirt else 3).astype(int)], ss)]
        if skirt: o = path[3]; L.append(lathe([(r * .80, .0), (r * 1.55, -skirt * .55), (r * 1.95, -skirt)], ss + 6, (o, unit(path[4] - path[2])), lambda h, v: (.10 * v * np.sin(h * 4 + a2), -.10 * skirt * v * np.sin(h * 5 + a1))))
        return L
    nr, ng = int(110 * fine), int(260 * fine); C = {}
    st = lambda h, v: (wob(h, v)[0] + .010 * v ** 5 * np.sin(h * gills), wob(h, v)[1] - H * .015 * v ** 4 * (np.abs(np.sin(h * gills / 2)) ** .5) + H * .012 * np.sin(h * 9 + v * 7 + a1) * v * (1 - v))
    C['cap'] = [lathe(capshape(R, H, nr, umbo), ng, (top, ax), st, var)]; C['flesh'] = [lathe(under(R, H, 12, r * .7, .40), 96, (top, ax), lambda h, v: wob(h, 1 - v), var)]; x = unit(np.cross(A3(0, 1, 0), ax)); y = np.cross(ax, x); G = []
    ne = max(10, int(26 * fine)); us = np.array(under(R, H, ne, r * .7), F)
    for g in range(gills * 2):
        th = g / (gills * 2) * TAU + rng.normal(0, .004); full = g % 2 == 0; m = ne if full else int(ne * .55); w = wob(np.full(m, th), 1 - np.linspace(0, 1, ne)[:m]); rr = us[:m, 0] * (1 + w[0]); zz = us[:m, 1] + w[1]; dp = H * .11 * np.sin(np.linspace(.12, 1, m) * pi * (.86 if full else .98)) ** .6; d = x * math.cos(th) + y * math.sin(th); lean = (-x * math.sin(th) + y * math.cos(th)) * rng.normal(0, .01) * R
        V = np.stack([top + d * rr[:, None] + ax * (zz + H * .05)[:, None], top + d * rr[:, None] + ax * (zz - dp * .3)[:, None] + lean * .4, top + d * rr[:, None] + ax * (zz - dp)[:, None] + lean], 1).reshape(-1, 3); f = np.array([(i * 3 + j, i * 3 + j + 1, (i + 1) * 3 + j + 1, (i + 1) * 3 + j) for i in range(m - 1) for j in range(2)]); G.append((V.astype(F), f, np.stack([np.full(len(V), var), np.repeat(1 - np.linspace(0, 1, ne)[:m], 3), np.tile([0, .5, 1], m)], -1).astype(F)))
    C['gill'] = G; S = tube(path, rad, int(90 * fine) + 8, var); th = np.tile(np.linspace(0, TAU, int(90 * fine) + 8, endpoint=False), len(path)); kk = np.repeat(k, int(90 * fine) + 8); cen = np.repeat(path, int(90 * fine) + 8, 0); rel = .05 * np.sin(th * 13 + kk * 6) * (1 - kk * .4) + .03 * np.sin(th * 29 + kk * 9) + .10 * (1 - kk) ** 3 * np.sin(th * 5 + a1) + .035 * np.sin(kk * 46 + np.sin(th * 3) * .8) * (kk < .62); C['stem'] = [(cen + (S[0] - cen) * (1 + rel)[:, None], S[1], S[2])]
    if skirt: i = 45; nn = int(300 * fine); C['skirt'] = [lathe([(r * (.80 + 1.12 * q ** .8), -skirt * q * (1 + .1 * q)) for q in np.linspace(0, 1, 26)], nn, (path[i], unit(path[-1] - path[30])), lambda h, v: (.05 * v * np.sin(h * 26) + .10 * v * np.sin(h * 4 + a2), -skirt * v ** 3 * (.12 * np.sin(h * 5 + a1) + .14 * np.abs(np.sin(h * 17 + a3)) ** .6)), var)]
    W = []
    for i in range(warts):
        v = ((i + .5) / warts) ** .62 * .93; h = i * 2.39996 + rng.normal(0, .25); pr = np.array(capshape(R, H, 200, umbo), F); j = int(v * 199); w = wob(np.array([h]), np.array([v])); p = top + (x * math.cos(h) + y * math.sin(h)) * pr[j, 0] * (1 + w[0][0]) + ax * (pr[j, 1] + w[1][0]); t = pr[min(199, j + 1)] - pr[max(0, j - 1)]; nn = unit(A3(0, 0, 0) + (x * math.cos(h) + y * math.sin(h)) * -t[1] + ax * t[0]); z = R * rng.uniform(.030, .075) * (1 - .55 * v); q = ball((0, 0, 0), 1, rng.random(), 12); P0 = q[0]; e1 = unit(np.cross(nn, A3(.1, .9, .2))); e2 = np.cross(nn, e1); ang = np.arctan2(P0[:, 1], P0[:, 0]); lum = 1 + .22 * np.sin(ang * 3 + i) + .12 * np.sin(ang * 7 + i * 2)
        W.append(((p + e1 * (P0[:, :1] * lum[:, None]) * z + e2 * (P0[:, 1:2] * lum[:, None]) * z * rng.uniform(.7, 1.1) + nn * np.sign(P0[:, 2:]) * np.abs(P0[:, 2:]) ** .6 * z * .36).astype(F), q[1], q[2]))
    if W: C['wart'] = W
    return C
def shroom_mats(caps, rims, glowk=1.0, size=1.0):
    "caps, rims: colours for the middle and the edge of the cap (a mushroom's number picks along them)"
    def ramp(m, cols, r): c = cols[0]; n = len(cols); return c if n == 1 else __import__('functools').reduce(lambda a, i: m.mix(a, cols[i], m.step(r, (i - .5) / n, (i + .5) / n)), range(1, n), c)
    M = {}; m = bk.Mat('cap'); r, t, u = parts3(m); c = m.mix(ramp(m, caps, r), ramp(m, rims, r), m.step(t, .25, 1.0)); n = m.noise(.22 * size, 6); c = m.mul(c, m.mix((.72, .72, .74), (1.22, 1.2, 1.18), m.step(n, .3, .7))); c = m.mul(c, grain(m, 'eldergrove_dead_bark', .5 * size, .28)); M['cap'] = m.done(c, mask=m.math('MULTIPLY', m.math('ADD', .10, m.math('MULTIPLY', m.step(t, .45, 1.0), .42)), glowk), height=m.noise(.03 * size, 3), bump=.004 * size)
    m = bk.Mat('gill'); r, t, u = parts3(m); c = m.mix((.26, .34, .28), (.60, .72, .58), m.step(u, 0, 1)); M['gill'] = m.done(c, mask=m.math('MULTIPLY', m.mix((.48, .48, .48), (1., 1., 1.), m.step(u, .0, .8)), glowk)); m = bk.Mat('flesh'); M['flesh'] = m.done((.20, .29, .235), mask=.40 * glowk)
    m = bk.Mat('stem'); r, t, u = parts3(m); c = m.mix((.17, .135, .09), (.30, .27, .20), m.step(t, .02, .45)); c = m.mul(c, grain(m, 'shared_bark_pine', .55 * size, .5)); c = m.mix(c, m.mul((.10, .13, .045), grain(m, 'thorn_moss_ground', .4 * size, .6)), m.math('MULTIPLY', m.step(t, .22, .05), m.step(m.noise(.2 * size), .42, .56))); M['stem'] = m.done(c, mask=m.math('MULTIPLY', m.step(t, .7, 1), .16 * glowk), height=m.noise(.05 * size, 4), bump=.006 * size)
    m = bk.Mat('skirt'); r, t, u = parts3(m); c = m.mul(m.mix((.33, .30, .22), (.42, .40, .31), t), grain(m, 'shared_bark_pine', .5 * size, .3)); M['skirt'] = m.done(c, mask=m.math('MULTIPLY', t, .3 * glowk)); m = bk.Mat('wart'); r, t, u = parts3(m); M['wart'] = m.done(m.mul(m.mix((.58, .62, .48), (.68, .74, .58), r), grain(m, 'shared_stone_wall_rough', .4 * size, .25)), mask=.85 * glowk); return M
def bake_shrooms(name, L, mats, seg, **k):
    "L: keywords of mushroom() with sg (faces near) and fg (faces far, None: left out far off). The far model is built too, not thinned: thinning breaks such thin shapes"
    hi, lo, fa = [], [], []
    for i, kw in enumerate(L):
        sg = kw.pop('sg', seg); fg = kw.pop('fg', None); sd = 100 + i; C = mushroom(np.random.default_rng(sd), seg=None, **kw); [hi.append(solid(v, mats[m])) for m, v in C.items()]; lo += mushroom(np.random.default_rng(sd), seg=sg, light=True, **kw)
        if fg: fa += mushroom(np.random.default_rng(sd), seg=fg, light=True, **{**kw, 'skirt': kw.get('skirt', 0) if fg[3] > 5 else 0})
    V, f, _ = cat(lo); near = bk.grid(V, f, 'near'); hi = [bk.join(hi)]; Vf, ff, _ = cat(fa); farm = bk.grid(Vf, ff, 'far'); farm.hide_render = True; was = bk.thin
    def mine(o, tris): o.data = farm.data.copy(); return o
    bk.thin = mine; bk.bake(name, hi, OUT + f'/kits/{name}.baked.js', near=near, src=SRC, ground=False, **k); bk.thin = was
@thing
def shroom():
    bk.start(21); r = np.random.default_rng(21); g = .15; L = []
    M = shroom_mats([(.11, .23, .21), (.17, .20, .10), (.20, .14, .22), (.10, .22, .22)], [(.20, .42, .33), (.36, .42, .17), (.34, .26, .36), (.16, .39, .38)], size=.12)
    for x, y, h, R, v, lx, ly in ((.02, .02, .40, .165, .05, .05, -.03), (-.20, -.10, .24, .125, .30, -.09, -.05), (.21, -.12, .27, .135, .95, .09, -.04), (.08, -.27, .15, .100, .1, .02, -.07), (-.10, .23, .20, .115, .6, -.05, .08), (.27, .18, .12, .080, .33, .06, .05), (-.33, .10, .10, .070, .9, -.06, .02), (-.08, -.36, .075, .052, .4, -.01, -.03)):
        L.append(dict(foot=(x, y, .02), top=(x + lx, y + ly, g + h), r=.10 * R + .012, R=R, H=R * (.80 if R > .09 else 1.05), var=v, warts=int(6 + R * 110), gills=30, umbo=.10, wave=.035, bulb=1.7, skirt=R * .30 if R > .12 else 0, fine=1.22, sg=(10, 4, 2, 4) if R > .11 else (8, 3, 2, 3), fg=(5, 3, 2, 3) if R > .11 else None))
    bake_shrooms('shroom', L, M, None, atlas=512, far=110, cage=.020, crease=60)
@thing
def cap():
    bk.start(23); r = np.random.default_rng(23); M = shroom_mats([(.17, .075, .065), (.15, .085, .085)], [(.11, .27, .22), (.14, .30, .26)], size=1.6)
    L = [dict(foot=(0, 0, -.1), top=(1.05, 0, 6.05), r=.66, R=4.15, H=1.95, var=.2, warts=64, gills=64, umbo=.05, wave=.028, bulb=1.55, skirt=.85, axis=(.10, -.05, 1), fine=2.9, sg=(36, 9, 4, 14), fg=(16, 4, 2, 6))]
    for i in range(8): a = i * 2.4 + .6; q = 1.05 + 1.25 * r.random(); h = (.95, .45, .7, .35, .85, .3, .55, .25)[i]; R = .16 + .36 * h; x, y = math.cos(a) * q, math.sin(a) * q; L.append(dict(foot=(x, y, 0), top=(x + math.cos(a) * h * .16, y + math.sin(a) * h * .16, .15 + h), r=.10 * R + .02, R=R, H=R * .85, var=float(r.random()), warts=16, gills=26, umbo=.10, wave=.03, bulb=1.8, fine=.55, sg=(12, 4, 2, 5), fg=(5, 3, 2, 3) if i < 3 else None))
    bake_shrooms('cap', L, M, None, atlas=1024, far=290, cage=.14, crease=60)

def hide(o): [setattr(x, 'hide_render', True) for x in o]; return o
def unitpart(H, k): return [((q[0] / k).astype(F), q[1], q[2]) for q, _ in H]
def scaled(H, k): return [(((p[0] / k).astype(F), p[1], p[2]), m) for p, m in H]
def crossed(l, place, w, h, n=3, z0=0.0, off=0.0, turn=.2, **k):
    for i in range(n): a = i * pi / n + turn; d = A3(math.cos(a), math.sin(a), 0); e = A3(-d[1], d[0], 0) * off; l.card(place, [A3(0, 0, z0) + e, A3(0, 0, z0 + h) + e], w, side=d, **k)
    return l
# ================================================================ wheat
def stalk(rng, x, y, h, lean, green=0.0):
    "one ear of wheat on its straw -> straw, leaves, ear"
    a = rng.random() * TAU; d = A3(math.cos(a), .4 * math.sin(a), 0); k = np.linspace(0, 1, 26); path = np.stack([x + d[0] * lean * k ** 2, y + d[1] * lean * k ** 2, h * k * (1 - .10 * lean * k)], -1); st = tube(path, np.linspace(.0050, .0032, 26), 6, rng.random()); L = []
    for j in range(3): i = int(26 * (.18 + .24 * j + .06 * rng.random())); b = rng.random() * TAU; q = A3(math.cos(b), .5 * math.sin(b), 0); ln = rng.uniform(.22, .36); t = np.linspace(0, 1, 12)[:, None]; L.append(bend(put(blade(lambda u: .035 * (1 - u ** 2.2) + .002, 14, 1, .4, 0, .3, 2), (0, 0, 0), (0, 0, 1), (0, -1, 0), 1.0, 1.0, rng.random(1)), path[i] + q * ln * (.75 * t) + A3(0, 0, ln) * (.85 * t - 1.25 * t ** 2.4 * rng.uniform(.6, 1.1)), np.cross(q, (0, 0, 1))))
    tip, t = path[-1], unit(path[-1] - path[-3]); nod = d * rng.uniform(.2, 1.0) + A3(0, 0, -.35 * rng.random()); el = rng.uniform(.085, .118); m = 13; sd = unit(np.cross(t, A3(.2, 1, .1))); fr = unit(np.cross(sd, t)); O, D, U = [], [], []
    G = blade(lambda u: .30 * np.sin(pi * np.clip(u, 0, 1) ** .8) ** .8, 5, 2, -.55, .1); aw = []
    for i in range(m):
        z = i / m; c = tip + t * el * z + nod * el * .6 * z * z
        for q in range(4): s_ = sd * math.cos(q * pi / 2 + .7 * (i % 2)) + fr * math.sin(q * pi / 2 + .7 * (i % 2)); O.append(c + s_ * .0045); D.append(t + s_ * .62 + nod * .5 * z); U.append(rng.random()); aw.append((c + s_ * .010 + t * .015, t + s_ * .42 + nod * .5 * z))
    ear = put(G, np.array(O), np.array(D), np.array([unit(q - t * (q @ t)) for q in D]) , .034, .030, np.array(U)); A = put(blade(lambda u: .012 * (1 - u) + .003, 2, 1, 0, .1), np.array([q[0] for q in aw]), np.array([q[1] for q in aw]), (0, -1, 0), .075, .075); return st, cat(L), cat([ear, A])
def poppy(rng, x, y, h, blue=False):
    st = tube(spline([(x, y, 0), (x + .02, y, h * .5), (x - .01, y, h)], 14), .0032, 6, .9); top = A3(x - .01, y - .01, h); f, c = petals(top, 5 if not blue else 9, .052 if not blue else .034, rng, (rng.normal(0, .3), -.55, .8)); return st, f, c
@thing
def wheat():
    bk.start(31); rng = np.random.default_rng(31); at = Atlas(1024)
    ST = plain('straw', (.21, .17, .055), (.42, .29, .10), photo='shared_bark_pine', size=.4, k=.3); LF = leafmat('blade', (.24, .19, .06), (.36, .25, .085), tip=(.44, .31, .12), size=.9, k=.25, old=(.13, .15, .045), oldat=(.72, .8)); ER = leafmat('ear', (.47, .30, .085), (.60, .40, .135), edge=(.34, .20, .05), size=.6, k=.2); PO = leafmat('poppy', (.42, .028, .016), (.55, .05, .025), vein=(.10, .01, .012), size=.4, k=.15); CO = leafmat('corn', (.05, .08, .36), (.08, .12, .46), size=.4, k=.15); HE = plain('heart', (.03, .028, .02), k=.2)
    def bunch(seed, n, half, flowers=0, dy=.16):
        r = np.random.default_rng(seed); S = [stalk(r, r.uniform(-half, half) * r.uniform(.7, 1), r.uniform(-dy, dy), r.uniform(.82, 1.12) * (1 - .16 * (abs(r.uniform(-1, 1)) > .8)), r.uniform(.04, .26)) for _ in range(n)]; H = [(cat([q[0] for q in S]), ST), (cat([q[1] for q in S]), LF), (cat([q[2] for q in S]), ER)]
        for i in range(flowers): p = poppy(r, r.uniform(-half * .8, half * .8), -.17, r.uniform(.62, .95), i % 3 == 2); H += [(p[0], LF), (p[1], CO if i % 3 == 2 else PO), (p[2], HE)]
        return H
    W, Hh = .84, 1.24; P = []
    for sd, fl in ((1, 0), (2, 0), (3, 3)): H = bunch(sd, 30, .26, fl); o = hide([solid(p, m) for p, m in H]); P.append(at.shoot(o, (-W / 2, W / 2), (0, Hh), (320, 472), shade=.55))
    SI = at.shoot(hide([solid(p, m) for p, m in bunch(9, 210, 1.42, 5, .5)]), (-1.6, 1.6), (0, Hh), (1016, 394), shade=.62)
    r = np.random.default_rng(4); L = [bk.Leaves(), bk.Leaves(), bk.Leaves()]; n = 330
    for lv, (cnt, w, k) in enumerate(((n, .80, 3), (64, 1.30, 2))):
        for i in range(cnt):
            q = math.sqrt((i + .5) / cnt); a = i * 2.39996; R = 2.62 * q ** (1.08); s_ = .93 - .42 * float(sst(.55, 1.0, q)) * r.uniform(.3, 1.3); x, y = math.cos(a) * R + r.normal(0, .08), math.sin(a) * R + r.normal(0, .08); t = r.random() * pi; d = A3(math.cos(t), math.sin(t), 0); ln = A3(r.normal(0, .12), r.normal(0, .12), 0); h = Hh * s_ * r.uniform(.88, 1.08); path = np.array([A3(x, y, -.06) + ln * z * z + A3(0, 0, h) * z for z in np.linspace(0, 1, k)])
            pl = P[2] if r.random() < .13 else P[i % 2]
            if lv: u0, v0, u1, v1 = SI; c = r.uniform(0, .58); pl = (u0 + (u1 - u0) * c, v0, u0 + (u1 - u0) * (c + .41), v1)
            L[lv].card(pl, path, w * s_ * r.uniform(.9, 1.12), side=d, bend=(0, .55), flutter=.35, ao=(.30, 1.0), normal=unit(A3(ln[0] * 1.5, ln[1] * 1.5, 1) + A3(-d[1], d[0], 0) * .35 * (1 if r.random() < .5 else -1)))
    for i in range(5): a = i * pi / 5 + .2; d = A3(math.cos(a), math.sin(a), 0); e = A3(-d[1], d[0], 0); o = e * (.75 * (i % 3 - 1)); L[2].card(SI, [o + A3(0, 0, -.05), o + A3(0, 0, Hh)], 4.7, side=d, bend=(0, .5), flutter=.2, ao=(.45, 1), normal=(0, 0, 1))
    bk.plant('wheat', at, [L], OUT + '/plants/wheat.plant.js', src=SRC); dump(at, 'wheat')
# ================================================================ corn
@thing
def corn():
    bk.start(33); at = Atlas(1024); TS = plain('cornstalk', (.20, .17, .07), (.34, .26, .11), photo='shared_bark_pine', size=.7, k=.35); HK = leafmat('husk', (.40, .31, .15), (.50, .39, .20), edge=(.30, .22, .09), size=.5, k=.3); GR = leafmat('grain', (.55, .33, .06), (.62, .40, .09), size=.3, k=.15); TA = plain('tassel', (.36, .26, .11), (.46, .33, .15), size=.3, k=.3)
    def leafm(n, a, b, t, o): m = bk.Mat(n); r, z, u = parts3(m); c = m.mix(a, b, m.step(m.noise(.16, 4), .35, .65)); c = m.mix(c, t, m.step(m.math('ADD', z, m.math('MULTIPLY', u, .35)), .55, 1.05)); c = m.mix(o, c, m.step(u, .03, .16)); w = m.math('SINE', m.math('MULTIPLY', u, 46.0)); c = m.mul(c, m.mix((.84, .84, .84), (1.1, 1.1, 1.1), m.step(w, -.6, .6))); return m.done(m.mul(c, grain(m, 'eldergrove_dead_bark', .5, .3)))
    M = [leafm('dry', (.30, .22, .095), (.40, .30, .14), (.46, .35, .18), (.50, .41, .23)), leafm('half', (.12, .155, .045), (.23, .21, .075), (.40, .30, .14), (.36, .35, .16))]
    def leaf(rng, tear=.5): V, f, C = put(blade(lambda t: .052 * np.sin(pi * np.clip(.10 + .90 * t, 0, 1)) ** .55 * (1 - .25 * t) + .002, 220, 14, .22, 0, .16, 3.5), (0, 0, 0), (0, 0, 1), (0, -1, 0), 1.0, 1.0, .5); z = V[:, 2]; e = C[:, 2]; cut = np.clip(np.sin(z * 37 + 5 * rng.random()) + np.sin(z * 91 + 9 * rng.random()) - (1.75 - .5 * tear), 0, 1) * 1.6; V[:, 0] *= 1 - np.clip(cut, 0, .5) * (e > .3) * e; return V, f, C
    LV = [leaf(np.random.default_rng(i), .4 + .5 * i) for i in range(2)]; LP = [at.shoot(hide([solid(LV[i], M[i])]), (-.062, .062), (0, 1), (120, 620), shade=.25) for i in range(2)]
    def tassel(o, d, rng, k=1.0): T = []; [T.append(tube(spline([o, o + d * .12 * k + e * .05 * k, o + d * .20 * k + e * .17 * k - A3(0, 0, .04)], 10), np.linspace(.004, .002, 10), 5, .6)) for e in [unit(A3(*rng.normal(0, 1, 3)) * A3(1, 1, .3)) for _ in range(11)]]; G = blade(lambda t: .3 * np.sin(pi * t), 3, 1, .3); N = [p for t in T for p in t[0][::5]]; N = np.array(N) + rng.normal(0, .004, (len(N), 3)); return cat(T + [put(G, N, d + rng.normal(0, .6, (len(N), 3)), rng.normal(0, 1, (len(N), 3)), .026, .026)])
    def cob(o, d, rng):      # an ear in its husk, the husk half peeled back
        d = unit(d); H = blade(lambda t: .20 * np.sin(pi * np.clip(.12 + .88 * t, 0, 1)) ** .7, 12, 3, -.5, .25); e1 = unit(np.cross(d, A3(.1, .9, .2))); e2 = np.cross(d, e1); th = np.arange(7) / 7 * TAU; out = e1 * np.cos(th)[:, None] + e2 * np.sin(th)[:, None]; hu = put(H, o + out * .014, d + out * rng.uniform(.05, .42, (7, 1)), out, rng.uniform(.17, .25, 7), .24); g = [ball(o + d * (.05 + .013 * i) + (e1 * math.cos(q) + e2 * math.sin(q)) * .021 * math.sin(pi * min(1, .32 + i / 20 * .75)) ** .6, .0085, rng.random(), 5) for i in range(14) for q in np.arange(9) / 9 * TAU]; return hu, cat(g)
    TP = at.shoot(hide([solid(tassel(A3(0, 0, 0), A3(0, 0, 1), np.random.default_rng(3), 1.15), TA)]), (-.22, .22), (0, .34), (200, 156), shade=.4); hu, gr = cob(A3(0, 0, 0), A3(.12, 0, 1), np.random.default_rng(5)); CP = at.shoot(hide([solid(hu, HK), solid(gr, GR)]), (-.11, .13), (0, .27), (150, 170), shade=.4); BK = at.shoot(hide([bk.box((1, .1, 1), (0, 0, .5), bevel=0, mat=plain('stalkbark', (.38, .30, .13), photo='shared_bark_pine', size=.5, k=.45))]), (.1, .9), (.1, .9), (64, 64), shade=0)
    r = np.random.default_rng(8); L = [bk.Leaves(), bk.Leaves(), bk.Leaves()]; plants = []; n = 24
    for i in range(n): q = math.sqrt((i + .4) / n); a = i * 2.39996 + r.normal(0, .15); R = 2.25 * q; plants.append((math.cos(a) * R, math.sin(a) * R, r.uniform(2.05, 2.62) * (1 - .22 * float(sst(.75, 1, q)) * r.random()), r.random() * TAU))
    def plant_(x, y, h, turn, l, hi, k):
        ln = A3(r.normal(0, .10), r.normal(0, .10), 0) * h; st = [A3(x, y, -.05) + ln * z * z + A3(0, 0, h * z) for z in np.linspace(0, 1, 4)]
        if l: l.stem(BK, st, [.021, .018, .014, .006], 3, bend=(0, .45), ao=(.55, 1)); l.N[-1][:] = unit(l.N[-1] * .7 + A3(0, 0, .6)); l.card(TP, [st[-1] - A3(0, 0, .03), st[-1] + A3(0, 0, .37) + ln * .1], .48, side=(math.cos(turn), math.sin(turn), 0), bend=(.45, .6), flutter=.5, ao=(.9, 1), normal=(0, 0, 1))
        if hi is not None: hi['st'].append(tube(spline(st, 30), np.linspace(.019, .008, 30), 8)); hi['ta'].append(tassel(st[-1], A3(0, 0, 1), r, 1.1))
        m = 8
        for j in range(m):
            z = .12 + .80 * (j + r.uniform(-.2, .2)) / m; o = A3(x, y, -.05) + ln * z * z + A3(0, 0, h * z); a = turn + (j % 2) * pi + r.normal(0, .38); d = A3(math.cos(a), math.sin(a), 0); ll = r.uniform(.62, .98) * (1 - .35 * abs(z - .5)); t = np.linspace(0, 1, 13)[:, None]; dr = r.uniform(.9, 1.75) if j > 2 else r.uniform(1.5, 2.1); path = o + d * ll * (.80 * t - .12 * t ** 3) + A3(0, 0, ll) * (.80 * t - dr * .62 * t ** 2.1); path[:, 2] = np.maximum(path[:, 2], .02); sd = np.cross(d, (0, 0, 1)); w = 1 if (z > .55 and r.random() < .5) else 0
            if l: q = path[np.linspace(0, 12, k).round().astype(int)]; l.card(LP[w], q, ll * .150, side=sd, bend=(.45 * z, .45 * z + .3), flutter=.8, ao=(.35 + .4 * z, .6 + .4 * z)); l.N[-1][:] = unit(l.N[-1] * np.sign(l.N[-1][:, 2:] + 1e-6) * .7 + A3(0, 0, .5) + d * .2)
            if hi is not None: hi['lf%d' % w].append(bend(LV[w], path, sd))
        for j in range(2 if r.random() < .5 else 1):
            z = .42 + .12 * j; a = turn + 1.2 + j * pi; d = A3(math.cos(a), math.sin(a), 0); o = A3(x, y, -.05) + ln * z * z + A3(0, 0, h * z)
            if l: l.card(CP, [o, o + d * .12 + A3(0, 0, .25)], .25, side=np.cross(d, (0, 0, 1)), bend=(.2, .3), flutter=.1, ao=(.7, 1))
            if hi is not None: hu, gr = cob(o, d * .5 + A3(0, 0, 1), r); hi['hu'].append(hu); hi['gr'].append(gr)
    for p in plants: plant_(*p, L[0], None, 4)
    from collections import defaultdict; mats = dict(st=TS, ta=TA, lf0=M[0], lf1=M[1], hu=HK, gr=GR); PP = []
    for i, wide in ((0, 380), (1, 380)): hi = defaultdict(list); r = np.random.default_rng(60 + i); plant_(0, 0, 2.45, .2 + i, None, hi, 0); PP.append(at.shoot(hide([solid(cat(v), mats[k]) for k, v in hi.items()]), (-.95, .95), (0, 2.9), (250, 382), shade=.4))
    hi = defaultdict(list); r = np.random.default_rng(77); [plant_(x, r.uniform(-.8, .8), r.uniform(2.1, 2.6), r.random() * 6, None, hi, 0) for x in np.linspace(-1.75, 1.75, 11)]; SI = at.shoot(hide([solid(cat(v), mats[k]) for k, v in hi.items()]), (-2.4, 2.4), (0, 2.95), (500, 307), shade=.6)
    for i, (x, y, h, t) in enumerate(plants): [L[1].card(PP[i % 2], [(x, y, -.05), (x, y, h * 2.9 / 2.45)], h * 1.9 / 2.45, side=(math.cos(t + e), math.sin(t + e), 0), bend=(0, .5), flutter=.3, ao=(.4, 1), normal=(0, 0, 1)) for e in (0, 1.5)]
    crossed(L[2], SI, 4.8, 2.9, 4, -.05, .5, ao=(.45, 1), bend=(0, .4), normal=(0, 0, 1)); bk.plant('corn', at, [L], OUT + '/plants/corn.plant.js', src=SRC); dump(at, 'corn')

def barkpatch(at, mat, px=(128, 256), size=(.5, 1.0)): return at.shoot(hide([bk.box((size[0] * 1.2, .1, size[1] * 1.2), (0, 0, size[1] / 2), bevel=0, mat=mat)]), (-size[0] / 2, size[0] / 2), (0, size[1]), px, shade=0)
def limb(l, place, path, rad, sides=6, rep=1, bend=(0, 0), ao=(.6, 1), flare=None, lift=.25):
    "a trunk or branch whose bark runs up and back down the picture `rep` times, so it is never stretched and shows no seam"
    n = len(path); u0, v0, u1, v1 = place; l.stem(place, path, rad, sides, bend=bend, ao=ao); m = sides + 1; k = np.linspace(0, rep, n); tri = 1 - np.abs(np.mod(k, 2) - 1); U = l.U[-1].reshape(n, m, 2); U[:, :, 1] = v0 + (v1 - v0) * tri[:, None]; w = np.linspace(0, 2, m); U[:, :, 0] = u0 + (u1 - u0) * (1 - np.abs(np.mod(w, 2) - 1))[None]
    if flare is not None: P = l.P[-1].reshape(n, m, 3); c = np.asarray(path, F)[:, None]; th = np.linspace(0, TAU, m); f = 1 + flare[:, None] * (.55 + .45 * np.cos(th * flare_n + .8))[None]; P[:] = c + (P - c) * f[..., None]
    l.N[-1][:] = unit(l.N[-1] + A3(0, 0, lift)); return l
flare_n = 5
# ================================================================ hedgerow
def hawleaf(): return blade(lambda t: (.44 * np.sin(pi * np.clip(t, 0, 1) ** .62) ** .8) * (1 - .52 * np.clip(np.sin(t * 17.5 - .6), 0, 1) ** 1.5 * (t < .86) * (t > .12)) * (t > .10) + .012, 24, 3, .22, .18)
@thing
def hedgerow():
    bk.start(41); at = Atlas(1024); HL = hawleaf(); G = leafmat('haw', (.045, .100, .028), (.100, .165, .045), vein=(.14, .19, .07), size=1.4, k=.16, old=(.19, .16, .045), oldat=(.93, .98)); BL = leafmat('bramble', (.060, .105, .036), (.115, .165, .050), vein=(.16, .20, .09), edge=(.13, .09, .03), size=1.4, k=.16, old=(.21, .055, .03), oldat=(.88, .94)); TW = plain('twig', (.070, .052, .036), (.105, .085, .055), size=.12, k=.6); CA = plain('cane', (.13, .045, .035), (.10, .085, .04), size=.2, k=.4); HA = plain('haws', (.26, .020, .014), (.36, .045, .025), k=.2); BB = plain('black', (.020, .012, .022), (.05, .022, .045), k=.2); PT = leafmat('petal', (.70, .60, .60), (.78, .75, .70), size=.2, k=.1); HE = plain('heart', (.45, .32, .08), k=.2)
    highs, places, wide = {}, {}, {}
    def add(key, H, w, h, px): o = hide([solid(p, m) for p, m in H]); places[key] = at.shoot(o, (-w / 2, w / 2), (0, h), px, shade=.62); highs[key] = scaled(H, h); wide[key] = w / h
    for key, sd, fr in (('a', 1, 0), ('b', 2, 0), ('c', 3, 1)):
        r = np.random.default_rng(sd + 10); tw, (O, D, N, L, U), E = spray(r, HL, .115, side=9, per=8, spread=.31, angle=50, twig=.007); TH = put(blade(lambda t: .06 * (1 - t) + .004, 3, 1, 0), O[::3], unit(np.cross(D[::3], A3(0, 1, 0))), (0, -1, 0), .035, .04); H = [(cat([tw, TH]), TW), (put(HL, O, D, N, L, L, U), G)]
        if fr: H.append((cat([ball(e + A3(r.normal(0, .032), -.04 - .03 * r.random(), r.normal(-.015, .03)), r.uniform(.013, .018), r.random(), 7) for e in np.concatenate([E, O[::9]]) for _ in range(4)]), HA))
        add(key, H, .80, 1.10, (250, 344))
    r = np.random.default_rng(9); path = [A3(.10 * math.sin(z * 3.2), 0, z) for z in np.linspace(0, 1.02, 40)]; T = [tube(path, np.linspace(.009, .003, 40), 7, .5)]; O, D, N, L, U, BR, FL = [], [], [], [], [], [], []
    for i in range(11):      # bramble: leaves in threes and fives along a red cane, black fruit and a few flowers
        z = .06 + .088 * i; s_ = 1 if i % 2 else -1; o = A3(.10 * math.sin(z * 3.2), 0, z); d = unit(A3(s_, r.normal(0, .2), .55)); e = o + d * .10; T.append(tube([o, o + d * .05 - A3(0, 0, .003), e], .0028, 5, .2)); v = r.random()
        for a, l in ((0, 1.0), (62, .82), (-62, .82), (118, .62), (-118, .62))[:5 if i % 3 else 3]: q = math.radians(a); O.append(e); D.append(A3(d[0] * math.cos(q) - d[2] * math.sin(q), r.normal(-.1, .2), d[0] * math.sin(q) + d[2] * math.cos(q))); N.append(A3(r.normal(0, .25), -1, r.normal(0, .25))); L.append(.145 * l * (1 - .35 * z)); U.append(np.clip(v + r.normal(0, .06), 0, 1))
        if i in (3, 5, 8, 10): c = o - d * A3(1, 0, -.4) * .07 + A3(0, -.05, 0); [BR.append(ball(c + b + A3(r.normal(0, .010), r.normal(0, .008), r.normal(0, .010)), .0068, r.random(), 4)) for b in (r.normal(0, .034, (4, 3)) * A3(1, .3, 1)) for _ in range(16)]
        if i in (2, 7): FL.append(petals(o + A3(-s_ * .08, -.06, .05), 5, .034, r, (0, -1, .3)))
    BLF = blade(ovate(1.0, 8, .2), 24, 3, .2, .2, .04, 2); add('m', [(cat(T), CA), (put(BLF, np.array(O), np.array(D), np.array(N), np.array(L), np.array(L), np.array(U)), BL), (cat(BR), BB), (cat([f[0] for f in FL]), PT), (cat([f[1] for f in FL]), HE)], .66, 1.10, (206, 344))
    # the deep of the hedge: leaves behind leaves, a full square of them
    r = np.random.default_rng(3); n = 1500; O = np.stack([r.uniform(-.65, .65, n), r.uniform(0, .5, n), r.uniform(-.15, 1.15, n)], 1); pt = put(HL, O, r.normal(0, 1, (n, 3)) * A3(1, .3, 1) + A3(0, 0, .5), r.normal(0, .35, (n, 3)) + A3(0, -1, .2), r.uniform(.09, .14, n)); CORE = at.shoot(hide([solid(pt, G), bk.box((3, .1, 3), (0, .6, .5), bevel=0, mat=leafmat('dark', (.020, .035, .014), (.02, .035, .014)))]), (-.5, .5), (0, 1), (256, 256), shade=.75); BK = barkpatch(at, plain('bark', (.11, .085, .060), photo='eldergrove_dead_bark', size=.45, k=.8), (96, 256), (.38, 1.0))
    # the shape: 11 m of hedge along x, uneven top, 1.7 m through; h(x) its height, w(x) half its depth
    X0, X1 = -5.2, 5.3; rr = np.random.default_rng(17); hx = lambda x: 2.12 + .20 * math.sin(x * 1.9 + 1) + .16 * math.sin(x * 4.3) - .55 * float(sst(4.7, 5.6, abs(x))); wx = lambda x: .62 + .07 * math.sin(x * 1.3) - .20 * float(sst(4.6, 5.5, abs(x))); yc = -.10
    cl = Clump(places, highs, wide); n = 270
    for i in range(n):
        x = X0 + (X1 - X0) * ((i * .618034) % 1); q = (i + .5) / n; k = 'ab'[i % 2] if rr.random() < .78 else 'c'; h, w = hx(x), wx(x); side = 1 if i % 2 else -1; L = rr.uniform(.62, .92)
        if q < .74: z = h * rr.uniform(.02, .86); e = .55 * (z / h) ** 2; nrm = unit(A3(rr.normal(0, .22), side, e)); y = yc + side * w * (1 - .35 * (z / h) ** 3); lean = rr.uniform(.15, .75); d = unit(A3(rr.normal(0, .35), side * lean, 1 - .3 * lean)); o = A3(x, y, z) - d * L * .5
        else: nrm = unit(A3(rr.normal(0, .3), rr.normal(0, .6), 1)); d = unit(A3(rr.normal(0, .6), side * rr.uniform(.1, .9), rr.uniform(.45, 1.1))); o = A3(x, yc + side * rr.uniform(0, w * .75), h - .10) - d * L * .35; nrm = unit(A3(0, side, .6))
        if o[2] < -.12: o[2] = -.12
        if abs(x) > 5.0: nrm = unit(nrm + A3(np.sign(x) * 1.2, 0, 0)); d = unit(d + A3(np.sign(x) * .4, 0, 0))
        t = np.linspace(0, 1, 7)[:, None]; cl.add(k, o + d * L * t + nrm * L * .16 * (t * t - t * .3) - A3(0, 0, .08) * t * t, np.cross(d, nrm) + rr.normal(0, .25, 3))
    for i in range(16):      # brambles arching out low down, and long shoots above
        x = X0 + .5 + (X1 - X0 - 1) * i / 15 + rr.normal(0, .2); side = 1 if i % 2 else -1; L = rr.uniform(.9, 1.35); a = A3(rr.normal(0, .5), side, 0); t = np.linspace(0, 1, 7)[:, None]; o = A3(x, yc + side * .42, rr.uniform(.45, 1.1)); p = o + unit(a) * L * .62 * t + A3(0, 0, L) * (.62 * t - .98 * t * t); p[:, 2] = np.maximum(p[:, 2], .03); cl.add('m', p, np.cross(unit(a), (0, 0, 1)))
    stems = []
    for i in range(12): x = -5.0 + 10 * i / 11 + rr.normal(0, .25); side = 1 if i % 2 else -1; lay = rr.choice([-1, 1]); stems.append(spline([(x, yc + side * .30, -.12), (x + lay * .28, yc + side * .60, .38), (x + lay * .95, yc + side * .66, .72), (x + lay * 1.5, yc + side * .40, 1.15)], 5))
    def core(l, seg, k, drop=.86):
        xs = np.linspace(X0 + .25, X1 - .25, seg + 1); ring = [(-.80, -.12), (-.86, .5), (-.62, .88), (0, 1.0), (.62, .88), (.86, .5), (.80, -.12)] if k else [(-.85, -.12), (-.8, .75), (0, 1.0), (.8, .75), (.85, -.12)]; m = len(ring); u0, v0, u1, v1 = CORE; P, N, U, A = [], [], [], []
        for i, x in enumerate(xs):
            for j, (a, b) in enumerate(ring): e = 1 - .25 * (i in (0, seg)); P.append((x, yc + a * wx(x) * e, max(-.12, b * hx(x) * drop * e))); N.append(unit(A3((-.8 if i == 0 else .8 if i == seg else 0), a * 1.3, .25 + b * .5))); tri = lambda q: 1 - abs(q % 2 - 1); U.append((u0 + (u1 - u0) * tri(i), v0 + (v1 - v0) * tri(j * (3 / (m - 1)) + .02))); A.append(.16 + .42 * max(b, 0))
        I = [t for i in range(seg) for j in range(m - 1) for t in ((i * m + j, (i + 1) * m + j, (i + 1) * m + j + 1), (i * m + j, (i + 1) * m + j + 1, i * m + j + 1))] + [t for i in (0, seg) for j in range(1, m - 1) for t in ((i * m, i * m + j, i * m + j + 1),)]; l.mesh(P, N, U, I, 0, 0, False, A)
    sway = lambda p, i: (.03 + .10 * float(p[0][2]) / 2.2, .10 + .26 * float(p[-1][2]) / 2.2); ao = lambda p, i: (.30 + .25 * float(sst(.2, 2.0, p[0][2])), .62 + .38 * float(sst(.3, 2.1, p[-1][2])))
    def light(l): [l.N[i].__setitem__(slice(None), unit(l.N[i] * np.sign((l.N[i] @ A3(0, 1, 0)) * np.sign(l.P[i][:, 1].mean() - yc) + 1e-6)[:, None] * .5 + unit((l.P[i] - A3(0, yc, 1.0)) * A3(.05, 1, .8)) + A3(0, 0, .25))) for i in range(len(l.N)) if l.R[i][0] > .5]; return l
    near = bk.Leaves(); cl.light(near, 3, ao=ao, bend=sway); core(near, 9, 1); light(near); [limb(near, BK, s_, [.075, .066, .05, .036, .022], 5, 2, ao=(.45, .8)) for s_ in stems]
    mid = bk.Leaves(); cl.light(mid, 2, every=3, grow=1.45, ao=ao, bend=sway); core(mid, 6, 0, .92); light(mid)
    hi = cl.high() + [solid(tube(spline(s_, 20), np.linspace(.07, .02, 20), 9), TW) for s_ in stems]; SI = at.shoot(hide(hi), (-6.0, 6.0), (-.05, 2.95), (1000, 250), shade=.66)
    far = bk.Leaves(); core(far, 3, 0, .80)
    for y, tilt in ((-.50, .30), (.42, -.30), (0, 0)): far.card(SI, [(0, yc + y, -.05), (0, yc + y + tilt, 2.95)], 12.0, side=(1, 0, 0), bend=(0, .1), flutter=.1, ao=(.5, 1), normal=unit(A3(0, np.sign(y) * .8, .7)))
    bk.plant('hedgerow', at, [[near, mid, far]], OUT + '/plants/hedgerow.plant.js', src=SRC); dump(at, 'hedgerow')
# ================================================================ desert scrub
@thing
def scrub():
    bk.start(51); at = Atlas(1024); highs, places, wide = {}, {}, {}; SG = leafmat('sage', (.105, .140, .075), (.175, .200, .110), tip=(.21, .23, .135), size=1.2, k=.18, old=(.27, .22, .12), oldat=(.9, .96)); TW = plain('twig', (.115, .090, .065), (.17, .14, .10), size=.12, k=.6); DR = plain('dry', (.21, .165, .11), (.28, .225, .15), size=.12, k=.4); GS = leafmat('dryblade', (.30, .235, .11), (.40, .32, .16), tip=(.46, .38, .21), size=.8, k=.25); SP = plain('spike', (.36, .28, .10), (.46, .36, .14), size=.2, k=.3)
    def add(key, H, w, h, px): o = hide([solid(p, m) for p, m in H]); places[key] = at.shoot(o, (-w / 2, w / 2), (0, h), px, shade=.6); highs[key] = scaled(H, h); wide[key] = w / h
    LF = blade(lambda t: (.10 + .16 * sst(.3, .95, t)) * (1 - .45 * (t > .9)) * (1 - .55 * sst(.94, 1, t)), 9, 2, .3, .15)
    for key, sd in (('a', 1), ('b', 2)):      # sagebrush: many short twigs, small grey wedge leaves in tufts, and last year's flower spikes
        r = np.random.default_rng(sd); T, O, D, N, L, U, S = [tube([(0, 0, 0), (.01, 0, .45)], [.012, .007], 7, .3)], [], [], [], [], [], []
        for i in range(17):
            z = .10 + .40 * r.random(); a = r.uniform(-1, 1) * 52; q = math.radians(a); d = A3(math.sin(q), r.normal(0, .25), math.cos(q)); l = r.uniform(.30, .52); p = [A3(0, 0, z) + d * l * t + A3(0, 0, .12) * t * t for t in np.linspace(0, 1, 14)]; T.append(tube(p, np.linspace(.006, .002, 14), 6, .6)); p = np.array(p)
            for j in range(46): t = .22 + .78 * r.random() ** .7; O.append(p[int(t * 13)] + r.normal(0, .010, 3)); D.append(d * .8 + r.normal(0, .55, 3) + A3(0, 0, .25)); N.append(A3(r.normal(0, .5), -1, r.normal(.2, .5))); L.append(r.uniform(.045, .080)); U.append(r.random())
            if i % 3 == 0: e = p[-1]; b = [e + (d + A3(0, 0, .9)) * .16 * t for t in np.linspace(0, 1, 8)]; T.append(tube(b, .0022, 5, .9)); S += [ball(np.array(b[2 + k % 6]) + r.normal(0, .009, 3), r.uniform(.006, .010), r.random(), 4) for k in range(34)]
        add(key, [(cat(T), TW), (put(LF, np.array(O), np.array(D), np.array(N), np.array(L), np.array(L), np.array(U)), SG), (cat(S), SP)], .96, 1.12, (300, 350))
    r = np.random.default_rng(6); T = []      # a dead twig, forked again and again
    def fork(o, d, l, w, k):
        e = o + d * l; T.append(tube(spline([o, (o + e) / 2 + r.normal(0, .06, 3) * l, e], 8), np.linspace(w, w * .62, 8), 6, .4 + .1 * k)); 
        if k: [fork(e if j else (o + e * 2) / 3, unit(d + r.normal(0, .55, 3) * A3(1, .4, .7) + A3(0, 0, .15)), l * r.uniform(.55, .85), w * .60, k - 1) for j in range(3)]
    fork(A3(0, 0, 0), A3(.05, 0, 1), .30, .011, 5); V = cat(T); V[0][:, 0] = np.clip(V[0][:, 0], -.46, .46); add('d', [(V, DR)], .96, 1.12, (300, 350))
    r = np.random.default_rng(8); n = 150; T = blade(lambda t: .017 * (1 - t ** 1.6) + .003, 12, 1, .4); B = [bend(put(T, (0, 0, 0), (0, 0, 1), (0, -1, 0), 1, 1, r.random(1)), spline([(r.normal(0, .022) + x * .06, r.normal(0, .03), 0), (x * .50, 0, h * .50), (x * 1.15, 0, h * r.uniform(.55, 1.0))], 10), (1, .2, 0)) for x, h in zip(r.normal(0, .26, n), r.uniform(.45, .98, n))]; add('g', [(cat(B), GS)], .96, 1.0, (200, 208)); BK = barkpatch(at, plain('bark', (.17, .135, .10), photo='eldergrove_dead_bark', size=.35, k=.85), (96, 208), (.4, .87))
    r = np.random.default_rng(12); cl = Clump(places, highs, wide); foot = A3(0, 0, .04); dome(cl, 40, r, (.68, .68, .84), (.50, .78), A3(0, 0, .22), lambda e, i: 'abaabd'[r.integers(0, 6)], low=4, lean=.7, lift=(.9, .45))
    for i in range(7): a = i * 2.4 + .4; d = A3(math.cos(a), math.sin(a), 0); o = d * r.uniform(.45, .85); h = r.uniform(.30, .52); [cl.add('g', [o - A3(0, 0, .03), o + A3(0, 0, h * .5), o + A3(0, 0, h) + d * .06], (math.cos(q), math.sin(q), 0)) for q in (a, a + 1.6)]
    stems = []
    for i in range(8): a = i * 2.39996; d = A3(math.cos(a), math.sin(a), 0); L = r.uniform(.42, .62); stems.append(spline([d * .05 - A3(0, 0, .06), d * (.12 + .12 * r.random()) + A3(-d[1], d[0], 0) * r.normal(0, .08) + A3(0, 0, .24), d * L + A3(0, 0, .52 + .30 * r.random())], 5))
    cen = A3(0, 0, .25); ao = lambda p, i: (.40 + .2 * float(sst(.1, .9, p[0][2])), .75 + .25 * float(sst(.2, .9, p[-1][2]))); sw = lambda p, i: (.03, .30 if p[-1][2] > .5 else .22); near = bk.Leaves(); cl.light(near, 3, soft=cen, up=.35, ao=ao, bend=sw); [limb(near, BK, s_, [.050, .040, .030, .021, .012], 4, 1, bend=(0, .08), ao=(.55, .85)) for s_ in stems]
    mid = bk.Leaves(); cl.light(mid, 2, every=2, grow=1.35, soft=cen, up=.35, ao=ao, bend=sw); [limb(mid, BK, s_[[0, 2, 4]], [.05, .032, .014], 3, 1, ao=(.55, .85)) for s_ in stems[:5]]
    SI = at.shoot(hide(cl.high() + [solid(tube(spline(s_, 20), np.linspace(.05, .012, 20), 9), TW) for s_ in stems]), (-1.15, 1.15), (-.04, 1.46), (512, 334), shade=.6); far = crossed(bk.Leaves(), SI, 2.3, 1.5, 3, -.04, ao=(.55, 1), bend=(0, .25), soft=(0, 0, -.5)); bk.plant('scrub', at, [[near, mid, far]], OUT + '/plants/scrub.plant.js', src=SRC); dump(at, 'scrub')
# ================================================================ weeping willow
@thing
def willow():
    bk.start(61); at = Atlas(1024); WL = blade(lambda t: .115 * np.sin(pi * np.clip(t, 0, 1) ** .8) ** .75, 9, 1, .5, .18); G = leafmat('willow', (.115, .190, .055), (.205, .285, .105), vein=(.27, .34, .17), size=1.6, k=.14, old=(.33, .31, .085), oldat=(.92, .97)); TW = plain('withe', (.20, .17, .07), (.26, .25, .10), size=.3, k=.4); BR = plain('bough', (.10, .085, .062), (.13, .115, .08), photo='eldergrove_elder_bark', size=.5, k=.6); places, highs, wide = {}, {}, {}
    def withe(r, x, y, top, ln, l0): # one hanging twig with its narrow leaves
        k = np.linspace(0, 1, 30); dr = r.normal(0, .06); p = np.stack([x + dr * k * k + .02 * np.sin(k * 7 + r.random() * 6), np.full(30, y), top - ln * k], -1); n = int(ln * 34); t = (np.arange(n) + r.random(n)) / n; s_ = np.where(np.arange(n) % 2, 1, -1); O = np.stack([np.interp(t, k, p[:, 0]), np.full(n, y), top - ln * t], -1); D = np.stack([s_ * r.uniform(.25, .75, n), r.normal(0, .3, n), np.full(n, -1.0)], -1); return tube(p, np.linspace(.0045, .0018, 30), 5, r.random()), put(WL, O, D, np.stack([r.normal(0, .5, n), np.full(n, -1.0), r.normal(0, .3, n)], -1), l0 * r.uniform(.75, 1.2, n) * (1 - .35 * t), None, np.clip(r.random() * .6 + .4 * r.random(n), 0, 1))
    H0 = 3.6
    for key, sd, n in (('a', 1, 12), ('b', 2, 10), ('c', 3, 9)):      # curtains: z = 0 the hanging tips, z = 1 where they grow
        r = np.random.default_rng(sd); S = [withe(r, r.uniform(-.40, .40) if i else 0, r.uniform(-.12, .12), H0, H0 * (1 - .52 * r.random() ** 1.2 if i else .995), .165) for i in range(n)]; H = [(cat([q[0] for q in S]), TW), (cat([q[1] for q in S]), G)]
        for p, m in H: p[0][:, 2] = H0 - p[0][:, 2]      # turned head down, so a card runs from where it grows to its tips
        places[key] = at.shoot(hide([solid(p, m) for p, m in H]), (-.55, .55), (0, H0), (232, 760), shade=.5); highs[key] = scaled(H, H0); wide[key] = 1.1 / H0
    r = np.random.default_rng(7); tw, (O, D, N, L, U), E = spray(r, WL, .21, side=9, per=11, spread=.36, angle=46, twig=.008); H = [(tw, TW), (put(WL, O, D, N, L, L, U), G)]; places['s'] = at.shoot(hide([solid(p, m) for p, m in H]), (-.5, .5), (0, 1.14), (290, 330), shade=.55); highs['s'] = scaled(H, 1.14); wide['s'] = 1 / 1.14; BK = barkpatch(at, plain('bark', (.155, .130, .100), photo='eldergrove_elder_bark', size=.8, k=.55), (124, 248), (.8, 1.6))
    r = np.random.default_rng(23); tr = spline([(0, 0, -.1), (.05, .04, .6), (.20, -.06, 1.8), (.12, .02, 3.1), (.05, .0, 4.3)], 9); trr = np.array([.62, .52, .45, .42, .40, .38, .37, .36, .34]); arms = []; cl = Clump(places, highs, wide)
    for i in range(9): a = i / 9 * TAU + r.normal(0, .14); ln = r.uniform(3.3, 4.7) * (1 if i % 2 else .72); up = r.uniform(1.3, 2.0) + (.7 if i % 2 == 0 else 0); d = A3(math.cos(a), math.sin(a), 0); z0 = r.uniform(3.1, 4.2); arms.append((spline([A3(.12, 0, z0), A3(.1, 0, z0) + d * ln * .28 + A3(0, 0, up * .72), A3(0, 0, z0) + d * ln * .66 + A3(0, 0, up * 1.05), A3(0, 0, z0) + d * ln + A3(0, 0, up * .62)], 8), d, ln))
    n = 118
    for i in range(n):      # the curtains hang from the boughs' outer two thirds and between them, long at the skirt, shorter within
        a = i * 2.39996 + r.normal(0, .12); q = math.sqrt((i + 8) / (n + 8)); lob = math.cos(a * 5 + .7 + 1.2 * math.sin(a)); R = 4.95 * q * r.uniform(.88, 1.06) * (1 + .11 * lob * q); d = A3(math.cos(a), math.sin(a), 0); top = 7.35 - 2.05 * q ** 2.0 + .50 * lob * (q * (1.35 - q)) * 2 + r.normal(0, .28); ln = min(top - .45 - 1.5 * r.random() ** 2 - .7 * (lob < -.3), r.uniform(2.7, 4.7)) * (1 if q > .55 else .66); t = np.linspace(0, 1, 9)[:, None]; o = d * R + A3(0, 0, top); p = o + d * ln * (.17 * np.sin(np.clip(t * 2.2, 0, pi / 2)) + .02 * t) + A3(0, 0, .16) * np.sin(np.clip(t * 5, 0, pi)) - A3(0, 0, ln) * t ** 1.12; cl.add('abcab'[i % 5], p, A3(-d[1], d[0], 0) + d * r.normal(0, .38)); 
    m = 50
    for i in range(m): a = i * 2.39996 + .5; q = math.sqrt((i + .5) / m); d = A3(math.cos(a), math.sin(a), 0); R = 4.5 * q; lob = math.cos(a * 5 + .7 + 1.2 * math.sin(a)); z = 7.55 - 1.95 * q ** 2.0 + .50 * lob * (q * (1.35 - q)) * 2 + r.normal(0, .18); L = r.uniform(1.25, 1.9); t = np.linspace(0, 1, 9)[:, None]; o = d * (R - .5) + A3(0, 0, z - .25); w = unit(d * (.35 + .75 * q) + A3(*r.normal(0, .3, 2), .75 - .45 * q)); cl.add('s', o + w * L * t - A3(0, 0, L) * (.62 * t ** 2.2), np.cross(w, A3(d[0] * .6, d[1] * .6, 1)) + r.normal(0, .25, 3))
    cl.dark = .36; cen = A3(0, 0, 3.6); ao = lambda p, i: ((.62 + .38 * float(sst(1.5, 4.6, np.hypot(*p[0][:2]))), .70 + .30 * float(sst(1.0, 4.6, np.hypot(*p[0][:2]))))); sw = lambda p, i: (.18, 1.0) if i < n else (.16, .42); near = bk.Leaves(); cl.light(near, 5, soft=cen, up=.15, ao=ao, bend=sw, flutter=.55)
    fl = np.array([.85, .42, .10, 0, 0, 0, 0, 0, 0]); limb(near, BK, tr, trr, 10, 3, ao=(.6, .85), flare=fl); [limb(near, BK, p, np.linspace(.24, .045, 8), 5, 3, bend=(0, .16), ao=(.8, .7)) for p, d, l in arms]
    mid = bk.Leaves(); cl.light(mid, 3, every=3, grow=1.75, soft=cen, up=.15, ao=ao, bend=sw); limb(mid, BK, tr[[0, 1, 4, 8]], trr[[0, 1, 4, 8]], 6, 3, ao=(.6, .85), flare=fl[[0, 1, 4, 8]]); [limb(mid, BK, p[[0, 3, 7]], [.24, .15, .05], 3, 2, bend=(0, .16), ao=(.8, .7)) for p, d, l in arms[::2]]
    SI = at.shoot(hide(cl.high() + [solid(tube(spline(tr, 40), np.interp(np.linspace(0, 1, 40), np.linspace(0, 1, 9), trr * (1 + .6 * fl)), 16), BR)] + [solid(tube(spline(p, 30), np.linspace(.24, .045, 30), 10), BR) for p, d, l in arms]), (-6.1, 6.1), (-.05, 8.35), (380, 252), shade=.6); far = crossed(bk.Leaves(), SI, 12.2, 8.4, 4, -.05, ao=(.62, 1), bend=(0, .15), soft=(0, 0, 1.0)); bk.plant('willow', at, [[near, mid, far]], OUT + '/plants/willow.plant.js', src=SRC); dump(at, 'willow')

def dump(at, name): a = at.finish(); os.makedirs('/tmp/undergrowth', exist_ok=True); b = np.where((((np.indices((at.S, at.S)) // 16).sum(0) % 2) > 0)[..., None], .55, .45); Image.fromarray(np.clip((a[..., :3] * a[..., 3:] + b * (1 - a[..., 3:])) * 255, 0, 255).astype(np.uint8)).save(f'/tmp/undergrowth/atlas_{name}.png')
if __name__ == '__main__':
    skip = False
    for a in sys.argv[1:]:
        if skip: skip = False
        elif a == '--out': skip = True
        elif not a.startswith('--'): WHAT[a]()
