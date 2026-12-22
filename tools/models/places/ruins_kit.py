"""The ruins, remade stone by stone: ruinwall, ruinhouse, ruinroof, barn, windmill (GUIDE-PLACES.md).
   the tools for places/ruins.py (which holds the five pieces)
Walls are laid by code along the game's own plans (kits/ruins/layout.mjs, kits/farm/layout.mjs): courses, quoins at corners and openings, lintels, sills, rubble core, mortar, fallen stones, ivy
leaf by leaf. The light model is built from the same plan: straight faces, true thickness, the stepped broken top, and the stones that stand proud, each as its own small block."""
import sys, os, json, subprocess, math; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import bakekit as bk, sculptkit as sk, numpy as np, bpy
from mathutils import Vector, geometry as mgeo
from PIL import Image
F = np.float32; TAU = 2 * math.pi; ZG = -.03
def cr2(a, b): return a[0] * b[1] - a[1] * b[0]
def arr(*a): return np.array(a, float)
def sst(a, b, x): t = np.clip((np.asarray(x, float) - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def nz(P, size, seed=0, o=3): return np.asarray(sk.fbm(np.asarray(P, float), 1 / size, o, seed), float)
def h1(*k):
    v = math.sin(sum(x * c for x, c in zip(k, (12.9898, 78.233, 37.719, 94.673))) + 4.1) * 43758.5453; return v - math.floor(v)

# ---------------------------------------------------------------- materials (one for stone and mortar, timber, leaves, slates, hay): tint, photo place and moss come from the points
def lum(name): p = next(d + name + '.webp' for d in bk.TEX if os.path.exists(d + name + '.webp')); a = np.asarray(Image.open(p).convert('RGB'), float) / 255; a = np.where(a < .04045, a / 12.92, ((a + .055) / 1.055) ** 2.4); return float((a @ [.2126, .7152, .0722]).mean())
class M2(bk.Mat):
    def vec(s, name): n = s.t.nodes.new('ShaderNodeAttribute'); n.attribute_name = name; return n.outputs['Vector']
    def chan(s, v, i): n = s.N('ShaderNodeSeparateXYZ'); s.put(n.inputs[0], v); return n.outputs[i]
    def scale(s, v, k): n = s.N('ShaderNodeVectorMath', operation='MULTIPLY'); s.put(n.inputs[0], v); n.inputs[1].default_value = k if isinstance(k, tuple) else (k,) * 3; return n.outputs[0]
    def grain(s, name, size, at, k=.7, flat=False):
        "the photo's light and dark only, about 1"
        if flat:
            im = bpy.data.images.load(next(d + name + '.webp' for d in bk.TEX if os.path.exists(d + name + '.webp')), check_existing=True); n = s.t.nodes.new('ShaderNodeTexImage'); n.image = im; s.put(n.inputs['Vector'], s.scale(at, 1 / size)); c = n.outputs['Color']
        else: c = s.photo(name, size, at=at, random=False)
        g = s.chan(s.grey(c), 0); return s.math('ADD', s.math('MULTIPLY', g, k / lum(name)), 1 - k)
    def nse(s, size, detail=2, seed=0.0, rough=.55):
        "plain noise by place: quicker than the kit's own"
        n = s.t.nodes.new('ShaderNodeTexNoise'); s.put(n.inputs['Vector'], s.N('ShaderNodeVectorMath', operation='ADD', **{'0': s.co.outputs['Object'], '1': (seed, seed * 1.7, seed * .6)}).outputs[0]); s.put(n.inputs['Scale'], 1 / size); s.put(n.inputs['Detail'], detail); s.put(n.inputs['Roughness'], rough); return n.outputs[0]
def moss_colour(m, at):
    g = m.grain('thorn_moss_ground', .7, at, .9); n = m.nse(.3, 1, 3.); c = m.mix((.038, .05, .017), (.078, .09, .030), m.step(n, .35, .65)); return m.mul(c, m.N('ShaderNodeCombineXYZ', **{'0': g, '1': g, '2': g}).outputs[0])
def mat_stone(name='stone', lichen=1.0, ga='thorn_rock_mossy', gb='shared_rock_cliff'):
    m = M2(name); at = m.vec('C'); T = m.attr('T'); M = m.vec('M'); g1 = m.grain(ga, .8, at, .5); g2 = m.grain(gb, 1.3, at, .38); g = m.math('MULTIPLY', g1, g2); g = m.math('MINIMUM', g, 1.7); G = m.N('ShaderNodeCombineXYZ', **{'0': g, '1': g, '2': g}).outputs[0]; c = m.mul(T, G)
    c = m.mix(c, m.mul(c, (1.45, 1.42, 1.36)), m.math('MULTIPLY', m.edge(.52, .62), .55)); c = m.mix(c, m.mul(c, (.45, .44, .42)), m.math('MULTIPLY', m.edge(.47, .38), .6))
    if lichen:      # pale grey-green crusts and a few ochre ones, in patches
        l1 = m.step(m.nse(.085, 2, 5., .6), .56, .62); c = m.mix(c, m.mul((.27, .28, .215), G), m.math('MULTIPLY', m.math('MULTIPLY', l1, .55 * lichen), m.chan(M, 1)))
        l2 = m.step(m.nse(.05, 1, 25., .6), .57, .63); c = m.mix(c, m.mul((.28, .165, .04), G), m.math('MULTIPLY', m.math('MULTIPLY', l2, .6 * lichen), m.chan(M, 2)))
    k = m.step(m.math('ADD', m.chan(M, 0), m.math('MULTIPLY', m.math('SUBTRACT', m.nse(.09, 3, 7., .7), .5), 1.1)), .42, .62); c = m.mix(c, moss_colour(m, at), k)
    return m.done(c, mask=k, height=g, bump=.004)
def mat_wood():
    m = M2('wood'); at = m.vec('C'); g = m.math('MINIMUM', m.grain('eldergrove_dead_bark', 1.0, at, .5, flat=True), 1.6); G = m.N('ShaderNodeCombineXYZ', **{'0': g, '1': g, '2': g}).outputs[0]; c = m.mul(m.attr('T'), G); M = m.vec('M')
    c = m.mix(c, m.mul(c, (1.5, 1.5, 1.5)), m.math('MULTIPLY', m.edge(.52, .6), .5)); k = m.step(m.math('ADD', m.chan(M, 0), m.math('MULTIPLY', m.math('SUBTRACT', m.nse(.08, 3, 7., .7), .5), 1.0)), .45, .65); c = m.mix(c, moss_colour(m, m.co.outputs['Object']), k); return m.done(c, mask=k, height=g, bump=.003)
def mat_plain(name, photo, size, k=.6, bump=.003):
    m = M2(name); at = m.vec('C'); g = m.grain(photo, size, at, k); G = m.N('ShaderNodeCombineXYZ', **{'0': g, '1': g, '2': g}).outputs[0]; c = m.mul(m.attr('T'), G); return m.done(c, mask=m.chan(m.vec('M'), 0), height=g, bump=bump)
def mesh(P, Q, mat, T, C, M, smooth=True):
    "a high mesh with its paint: T tint (linear), C photo place, M (moss, lichen allowed, -)"
    o = bk.grid(P, Q, 'hi', mat, smooth); n = len(P); M = np.array(np.broadcast_to(np.asarray(M, float), (n, 3))); k = M[:, 1].copy(); M[:, 1] = k * sst(.0, .35, nz(P, 1.3, 91)); M[:, 2] = k * sst(.12, .4, nz(P, .9, 92))
    for name, a in (('T', T), ('C', C), ('M', M)):
        a = np.broadcast_to(np.asarray(a, F), (n, 3)) if np.ndim(a) < 2 else np.asarray(a, F)
        if name == 'C': at = o.data.attributes.new(name, 'FLOAT_VECTOR', 'POINT'); at.data.foreach_set('vector', a.ravel())
        else: at = o.data.color_attributes.new(name, 'FLOAT_COLOR', 'POINT'); at.data.foreach_set('color', np.concatenate([a, np.ones((n, 1), F)], 1).ravel())
    return o

# ---------------------------------------------------------------- the warp: old walls lean and wobble a little (high and light model alike), less at the openings
class Warp:
    def __init__(s, amp=.035, size=.75, calm=(), lean=None): s.amp, s.size, s.calm, s.lean = amp, size, calm, lean      # calm: boxes (centre, half size) that must stay put
    def __call__(s, P):
        P = np.asarray(P, float); k = np.ones(len(P))
        for c, h in s.calm: d = np.linalg.norm(np.maximum(np.abs(P - c) - h, 0), axis=1); k = np.minimum(k, .2 + .8 * sst(.05, .5, d))
        W = np.stack([sk.noise(P / s.size + 7.3 * i, 1.0, 40 + i) for i in range(3)], 1); B = np.stack([sk.noise(P / 3.1 + 3.3 * i, 1.0, 50 + i) for i in range(2)], 1)
        O = P + W * s.amp * k[:, None]; O[:, :2] += B * s.amp * 1.1 * k[:, None]
        if s.lean: O = s.lean(O)
        return O
# ---------------------------------------------------------------- one stone's shape, for thousands at once
def _template(ts):
    n = len(ts); V, Q, ix = [], [], {}
    def v(p):
        k = tuple(np.round(p, 5))
        if k not in ix: ix[k] = len(V); V.append(p)
        return ix[k]
    for ax in range(3):
        for sg in (-1, 1):
            for i in range(n - 1):
                for j in range(n - 1):
                    q = []
                    for a, b in ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)): p = [0, 0, 0]; p[ax] = sg; p[(ax + 1) % 3] = ts[a]; p[(ax + 2) % 3] = ts[b]; q.append(v(tuple(p)))
                    Q.append(q if sg > 0 else q[::-1])
    return np.array(V, float), np.array(Q)
TPL = {3: _template([-1, -.97, -.8, -.45, -.12, .12, .45, .8, .97, 1]), 2: _template([-1, -.84, -.3, .3, .84, 1]), 0: _template([-1, -.9, -.7, -.25, .25, .7, .9, 1]), 1: _template([-1, -.8, 0, .8, 1])}
def shapes(H, rng, round=(.018, .045), chip=(.80, .97), rough=.011, wonk=.06, lod=0, nchip=3):
    "n stones of half sizes H (n, 3) about their own middles: rounded, askew, corners knocked off, uneven faces -> (n, V, 3)"
    V, Q = TPL[lod]; n = len(H); H = np.asarray(H, float); r = np.minimum(rng.uniform(*round, n), H.min(1) * .7)[:, None, None]; q = V[None] * H[:, None]; I = H[:, None] - r; inner = np.clip(q, -I, I); d = q - inner; l = np.linalg.norm(d, axis=2, keepdims=True); p = inner + r * d / np.maximum(l, 1e-9)
    u = p / H[:, None]; a, b, c, e = [rng.uniform(-wonk, wonk, n)[:, None] for _ in range(4)]; P = p.copy(); P[..., 0] = p[..., 0] * (1 - np.abs(a) + a * u[..., 2]) + c * p[..., 2]; P[..., 2] = p[..., 2] * (1 - np.abs(b) + b * u[..., 0]) + e * .5 * p[..., 0]; p = P
    for _ in range(nchip):
        nr = rng.choice([-1, 1], (n, 3)) * rng.uniform(.25, 1, (n, 3)) / H ** .7; nr /= np.linalg.norm(nr, axis=1, keepdims=True); lim = (np.abs(nr) * H).sum(1) * rng.uniform(*chip, n); k = np.maximum((p * nr[:, None]).sum(2) - lim[:, None], 0); p = p - nr[:, None] * k[..., None] * .9
    if rough:
        off = rng.uniform(-50, 50, (n, 1, 3)); s = (p + off).reshape(-1, 3); w = np.stack([sk.fbm(s, 1 / .13, 3, 3 + i) for i in range(3)], 1) * rough + np.stack([sk.noise(s, 1 / .4, 13 + i) for i in range(3)], 1) * rough * 1.2; p = p + w.reshape(p.shape)
    return p, Q
def many(P, Q): n, v = P.shape[:2]; return P.reshape(-1, 3), (Q[None] + np.arange(n)[:, None, None] * v).reshape(-1, Q.shape[1])
PAL = np.array([(.165, .155, .137), (.125, .12, .112), (.205, .192, .168), (.222, .183, .128), (.182, .142, .098), (.082, .081, .079), (.155, .112, .078), (.26, .245, .21)])
PALW = np.array([.25, .19, .16, .14, .08, .08, .05, .05])
def base0(n, rng, pal, w): return pal[rng.choice(len(pal), n, p=w / w.sum())]
def colours(n, rng, pal=PAL, w=PALW): c = pal[rng.choice(len(pal), n, p=w / w.sum())]; o = pal[rng.choice(len(pal), n, p=w / w.sum())]; k = rng.uniform(0, .35, (n, 1)); return (c * (1 - k) + o * k) * rng.uniform(.74, 1.2, (n, 1))

# ---------------------------------------------------------------- a wall
class Wall:
    """a straight wall: `at` its middle (x, y), `d` the way it runs, `n` the way its outer face looks, T half its thickness. sections [s0, s1, bottom, top, breaks] are the game's own plan
    (breaks: [s, height, slope]). openings [s0, s1, z0, z1] with a lintel over and a sill under them. abut: the ends (s) that stand against another wall's inside."""
    def __init__(s, name, at, d, n, T, sections, openings=(), corners=(), abut=(), faces=(1, -1), own=None, curve=None):
        s.name, s.O, s.D, s.N, s.T, s.sections, s.openings, s.corners, s.abut, s.faces, s.own = name, arr(*at), arr(*d), arr(*n), T, sections, openings, corners, abut, faces, own; s.flip = s.D[0] * s.N[1] - s.D[1] * s.N[0] < 0; s.curve = curve; s.zcuts = s.scuts = ((), ()); s.lod = 0; s.holes = {1: [], -1: []}; s.lows = []; s.timber = []
    def map(s, q):
        q = np.asarray(q, float); r = np.empty(q.shape); 
        if s.curve: return s.curve(q)
        r[..., :2] = s.O + q[..., 0:1] * s.D + q[..., 1:2] * s.N; r[..., 2] = q[..., 2]; return r
    def dirs(s, q): r = np.empty(np.shape(q)); r[..., :2] = q[..., 0:1] * s.D + q[..., 1:2] * s.N; r[..., 2] = q[..., 2]; return r
    def top(s, x):
        x = np.asarray(x, float); t = np.full(x.shape, -9.)
        for a, b, lo, hi, br in s.sections:
            y = np.full(x.shape, float(hi))
            for q in br: y = np.minimum(y, q[1] - q[2] * (x - q[0]))
            t = np.where((x >= a - 1e-6) & (x <= b + 1e-6), np.maximum(t, y), t)
        return t
    def plan(s, Z, rag=.16, seed=0, clean=()):
        "which stretches of each course still stand"
        s.Z = Z; s.occ = []; x = np.arange(min(q[0] for q in s.sections) + .01, max(q[1] for q in s.sections), .02); prev = None
        for k in range(len(Z) - 1):
            zm = (Z[k] + Z[k + 1]) / 2; o = np.zeros(len(x), bool)
            for a, b, lo, hi, br in s.sections:
                y = np.full(len(x), float(hi))
                for q in br: y = np.minimum(y, q[1] - q[2] * (x - q[0]))
                r = rag * sk.noise(np.stack([x / .5, np.full(len(x), k * 1.7), np.full(len(x), seed + 3.)], 1).astype(float), 1.0, 5) * (1 if hi > .6 else .5); o |= (x > a) & (x < b) & (lo <= zm + 1e-6) & (zm <= y + r)
            if s.own is not None: o &= s.own(x, k, zm)
            if prev is not None and not (s.curve and len(s.faces) > 1): o &= prev | (zm < 0) | s._over(x, zm)      # nothing stands on air (but on a lintel)
            I = []; e = np.flatnonzero(np.diff(np.concatenate([[0], o.astype(int), [0]])))
            for a, b in zip(e[::2], e[1::2]):
                a, b = x[a] - .01, x[min(b, len(x)) - 1] + .01
                if b - a < .22: continue
                I.append([s.snap(a, k), s.snap(b, k)])
            s.occ.append(I); prev = np.zeros(len(x), bool)
            for a, b in I: prev |= (x > a - .06) & (x < b + .06)
            if s.own is not None and s.abut: prev |= ~s.own(x, k, zm)      # where the other wall holds the corner
        return s
    def _over(s, x, z): r = np.zeros(len(x), bool); [r.__ior__((x > a - .01) & (x < b + .01) & (z > z1) & (z < z1 + .6)) for a, b, z0, z1, *_ in s.openings]; return r
    def snap(s, v, k):
        "ends stay on the plan's own corners and openings, and over the course below's end where they nearly meet"
        for e in [q for a in s.sections for q in a[:2]] + list(s.abut):
            if abs(v - e) < .035: return e
        if k:
            for I in s.occ[k - 1]:
                for e in I:
                    if abs(v - e) < .08: return e
        return round(v, 3)
    def firm(s, e): return any(abs(e - q) < .002 for a in s.sections for q in a[:2]) and not any(abs(e - q) < .002 for q in s.abut)
    def blocked(s, k):
        z = (s.Z[k] + s.Z[k + 1]) / 2; return [(a, b) for a, b, z0, z1 in s.block if z0 < z < z1]
    def lay(s, rng, size=(.24, .62), quoin=(.56, .32), depth=(.2, .3), lintel='stone', jump=.2, proud=.012, hole=.02, holeface=(1,), putlog=()):
        """lays the stones: fills s.stones = [s0, s1, n0, n1, z0, z1, kind (0 rubble, 1 dressed, 2 lintel or sill, 3 core)], s.beams, s.holes, s.proud"""
        S, T, Z = [], s.T, s.Z; s.block = []; s.lows = []; s.timber = []; s.holes = {1: [], -1: []}; K = len(s.occ); standing = lambda k, a, b: k < K and any(i[0] - .01 <= a and i[1] + .01 >= b for i in s.occ[k])
        for a, b, z0, z1, *o in s.openings:
            k = next((i for i in range(K) if Z[i] >= z1 - .02), None); over = k is not None and standing(k, a, b)
            if over:
                ka = k; l0 = max(a - .24, min(i[0] for i in s.occ[k] if i[1] > a)); l1 = min(b + .24, max(i[1] for i in s.occ[k] if i[0] < b)); zt = Z[k + 1] if Z[k + 1] - Z[k] > .19 or k + 2 >= len(Z) or not standing(k + 1, l0, l1) else Z[k + 2]
                s.block.append((l0, l1, z1, zt)); big = o[0] if o else None
                for f in s.faces:
                    if (big or lintel) == 'oak' or f < 0: s.timber.append(((l0 - .02, l1 + .02), f * T * .5, z1, zt, f))
                    else: S.append([l0, l1, f * (T - .3), f * (T + .02), z1, zt, 2]); s.lows.append(len(S) - 1)
            if z0 > .2:
                ks = next(i for i in range(K) if Z[i + 1] >= z0 - .02); s0, s1 = a - .1, b + .1; s.block.append((s0, s1, Z[ks], z0))
                S.append([s0, s1, -T, T + .05, max(Z[ks], z0 - .2), z0 + .012, 2]); s.lows.append(len(S) - 1)
                if z0 - .2 > Z[ks] + .05: S.append([s0, s1, -T + .02, T, Z[ks], z0 - .2, 1])
        used = [[] for _ in range(K)]
        for k in range(K): used[k] += s.blocked(k)
        # quoins: at corners, jambs: two courses high, long and short by turns
        ends = sorted({(round(e, 3), i) for I in s.occ for iv in I for i, e in enumerate(iv) if s.firm(e)})
        for e, side in ends:
            k = 0; j = int(h1(e, side) * 7)
            while k < K:
                have = lambda k: k < K and any(abs(iv[side] - e) < .002 for iv in s.occ[k]) and not any(a < e + (.1 if side == 0 else -.1) < b for a, b in s.blocked(k))
                if not have(k): k += 1; continue
                two = have(k + 1) and Z[k + 2] - Z[k] < .56 and h1(e, k, 3) < .85; k1 = k + 2 if two else k + 1
                for f in s.faces:
                    L = quoin[(j + (f < 0)) % 2] * (.88 + .24 * h1(e, k, f)); iv = [q for q in s.occ[k] if abs(q[side] - e) < .002][0]; L = min(L, (iv[1] - iv[0]) * (.5 if s.firm(iv[1 - side]) else 1.)); lim = [b if side else a for a, b in s.blocked(k) + (s.blocked(k + 1) if two else [])]
                    a, b = (e, e + L) if side == 0 else (e - L, e)
                    for q in lim: a, b = (a, min(b, q)) if side == 0 and q > e else (max(a, q), b) if side and q < e else (a, b)
                    D = min(T * 2 - .02, quoin[(j + 1 + (f < 0)) % 2] * .92) if len(s.faces) > 1 else T * 1.6; D = min(D, T * 2 - .02 - (.18 if T < .4 else 0)); jut = .022 if s.isc(e) else .012
                    ea, eb = (a - (jut if side == 0 else 0), b + (jut if side else 0)); S.append([ea, eb, f * (T - D), f * (T + jut), Z[k], Z[k1], 1]); s.lows.append(len(S) - 1) if s.isc(e) and Z[k1] > .02 else None
                    for q in range(k, k1): used[q].append((a, b, f))
                k = k1; j += 1
        # the rubble between, face by face; now and then a stone two courses high
        for f in s.faces:
            up = [[] for _ in range(K + 1)]
            for k in range(K):
                busy = sorted([(u[0], u[1]) for u in used[k] if len(u) == 2 or u[2] == f] + up[k]); 
                for a, b in s.occ[k]:
                    free, x = [], a
                    for p, q in busy:
                        if q <= a or p >= b: continue
                        if p > x + .03: free.append((x, p))
                        x = max(x, q)
                    if x < b - .03: free.append((x, b))
                    for p, q in free:
                        x = p
                        while q - x > .02:
                            h = Z[k + 1] - Z[k]; L = rng.uniform(*size) * (.75 + h); L = q - x if q - x < L + size[0] * .7 else L; z1 = Z[k + 1]
                            if rng.random() < jump and L < .5 and k + 1 < K and standing(k + 1, x - .02, x + L + .02) and z1 + Z[k + 2] - 2 * Z[k] and Z[k + 2] - Z[k] < .52 and not any(u[0] < x + L and u[1] > x for u in used[k + 1] if len(u) == 2 or u[2] == f) and not any(u[0] < x + L and u[1] > x for u in up[k + 1]): z1 = Z[k + 2]; up[k + 1].append((x, x + L))
                            pr = rng.normal(0, proud); D = rng.uniform(*depth); top = not standing(k + 1, x, x + L)
                            zc = (Z[k] + z1) / 2
                            if f in holeface and not top and zc > .5 and L < .5 and rng.random() < hole * (1 + 2 * sst(1.6, .3, float(s.top(np.array([x + L / 2]))[0]) - zc)): s.holes[f].append((x, x + L, Z[k], z1)); x += L; continue
                            if zc > .15 and rng.random() < .10 and f in holeface: pr = rng.uniform(.035, .06)
                            elif h > .2 and L > .3 and rng.random() < .16 and z1 == Z[k + 1]:      # two thin stones in place of one
                                c = Z[k] + h * rng.uniform(.4, .6); S.append([x, x + L, f * (T - D), f * (T + pr), c, z1, 0]); S.append([x, x + L, f * (T - D), f * (T + rng.normal(0, proud)), Z[k], c, 0]); x += L; continue
                            S.append([x, x + L, f * (T - D), f * (T + pr), Z[k], z1, 0]); s.lows.append(len(S) - 1) if pr > .034 else None; x += L
        # the core, seen on the broken tops and ends
        s.treads = []
        for k in range(K):
            for a, b in s.occ[k]:
                cuts = [(a, b)]
                for p, q in (s.occ[k + 1] if k + 1 < K else []): cuts = [r for u, v in cuts for r in ((u, min(v, p)), (max(u, q), v)) if r[1] - r[0] > .04]
                for u, v in cuts: s.treads.append((u, v, Z[k + 1]))
        for u, v, z in s.treads:
            if z < -.1: continue
            for _ in range(int((v - u) * 2 * T / .022)): c = rng.uniform(u, v); w = rng.uniform(-T + .08, T - .08) if T > .35 else rng.uniform(-.1, .1); q = rng.uniform(.05, .11); S.append([c - q, c + q, w - q * .8, w + q * .8, z - .16, z + rng.uniform(-.07, .035), 3])
        s.S = np.array(S, float); return s
    def solid(s, x, z, m=.04): return any(a + m < x < b - m for k, I in enumerate(s.occ) if s.Z[k] <= z < s.Z[k + 1] for a, b in I) and (z > s.top(np.array([x]))[0] - .5 or True)
    def isc(s, e): return any(abs(e - c) < .002 for c in s.corners)

    # -------- the light model
    def loops(s, tol=0.0, below=None):
        xs = sorted({v for I in s.occ for iv in I for v in iv}); Z = s.Z; g = np.zeros((len(xs) + 1, len(Z) + 1), bool)
        for k, I in enumerate(s.occ):
            for a, b in I: g[xs.index(a) + 1:xs.index(b) + 1, k + 1] = True
        nxt = {}; 
        for i in range(len(xs) + 1):
            for k in range(len(Z) + 1):
                if not g[i, k]: continue
                a, b, c, d = (i - 1, k - 1), (i, k - 1), (i, k), (i - 1, k)
                for (p, q), nb in (((a, b), g[i, k - 1]), ((b, c), g[min(i + 1, len(xs)), k] if i < len(xs) else False), ((c, d), g[i, min(k + 1, len(Z))] if k < len(Z) else False), ((d, a), g[i - 1, k])):
                    if not nb: nxt.setdefault(p, []).append(q)
        L = []
        while nxt:
            st = next(iter(nxt)); p = st; lp = []; pd = None
            while True:
                c = nxt[p]; j = 0
                if len(c) > 1 and pd is not None: j = max(range(len(c)), key=lambda t: pd[0] * (c[t][1] - p[1]) - pd[1] * (c[t][0] - p[0]))
                q = c.pop(j); 
                if not c: del nxt[p]
                lp.append((xs[p[0]], Z[p[1]])); pd = (q[0] - p[0], q[1] - p[1]); p = q
                if p == st: break
            P = [arr(*v) for v in lp]; P = [p for i, p in enumerate(P) if abs(cr2(P[i] - P[i - 1], P[(i + 1) % len(P)] - P[i])) > 1e-9]
            if tol: P = simplify(P, tol)
            if len(P) > 2: L.append(P)
        return L
    def low(s, far=0.0, step=1.7):
        "faces, tops and jambs from the outline; nothing underneath"
        V, FC = [], []; T = s.T; Lp = s.loops(far); under = min(p[1] for P in Lp for p in P) < ZG - .1; zcuts = ([ZG] if under else []) + list(s.zcuts[1 if far else 0]); scuts = list(s.scuts[1 if far else 0]); step = 99 if scuts else step
        def add(q): V.append(q); return len(V) - 1
        def face(ix, out): FC.append(ix if out else ix[::-1])
        def split(P):
            R = []
            for i, p in enumerate(P):
                q = P[(i + 1) % len(P)]; R.append(p); n = int(np.linalg.norm(q - p) / (step if not far else 9)); t = [j / (n + 1) for j in range(1, n + 1)]
                t = sorted(t + [(z - p[1]) / (q[1] - p[1]) for z in zcuts if (p[1] - z) * (q[1] - z) < -1e-7] + [(x - p[0]) / (q[0] - p[0]) for x in scuts if (p[0] - x) * (q[0] - x) < -1e-7])
                R += [p + (q - p) * j for j in t]
            return R
        Lp = [split(P) for P in Lp]
        for f in s.faces:
            LL = Lp + ([[arr(a, c), arr(b, c), arr(b, d), arr(a, d)] for a, b, c, d in s.holes[f]] if not far else [])
            pts = [Vector(p) for P in LL for p in P]; ed, b0 = [], 0
            for P in LL: ed += [(b0 + i, b0 + (i + 1) % len(P)) for i in range(len(P))]; b0 += len(P)
            xs, ys = [p[0] for P in Lp for p in P], [p[1] for P in Lp for p in P]
            for z in zcuts: ed.append((len(pts), len(pts) + 1)); pts += [Vector((min(xs) - .1, z)), Vector((max(xs) + .1, z))]       # cut at the ground: what lies under it is painted small
            for x in scuts: ed.append((len(pts), len(pts) + 1)); pts += [Vector((x, min(ys) - .1)), Vector((x, max(ys) + .1))]
            v2, _, tr, *_ = mgeo.delaunay_2d_cdt(pts, ed, [], 0, 1e-4); base = [add((v[0], f * T, v[1])) for v in v2]
            for t in tr:
                c = sum((np.array(v2[i]) for i in t), np.zeros(2)) / 3
                if not odd(c, LL): continue
                a, b, d = [np.array(v2[i]) for i in t]; ccw = cr2(b - a, d - a) > 0; face([base[i] for i in t], (ccw != (f > 0)) != s.flip)
            if not far:
                for a, b, c, d in s.holes[f]:
                    q = [(a, c), (b, c), (b, d), (a, d)]; o = [add((x, f * T, z)) for x, z in q]; r = [add((x + (.02 if x == a else -.02), f * (T - .15), z + (.02 if z == c else -.02))) for x, z in q]
                    for i in range(4): j = (i + 1) % 4; face([o[i], r[i], r[j], o[j]], (f > 0) != s.flip)
                    face(r, (f < 0) != s.flip)
        for P in Lp:      # tops, ends, jambs
            for i, p in enumerate(P):
                q = P[(i + 1) % len(P)]
                if any(abs(p[0] - e) < .003 and abs(q[0] - e) < .003 for e in s.abut) or (max(p[1], q[1]) < s.Z[0] + .02): continue
                lo = -T
                a, b, c, d = add((p[0], T, p[1])), add((q[0], T, q[1])), add((q[0], lo, q[1])), add((p[0], lo, p[1])); face([a, b, c, d], not s.flip)
        V = np.array(V, float); 
        out = s.map(V)
        return out, FC
    def lowstones(s):
        "the stones that stand proud (quoins, lintels, sills, odd ones) as small blocks: five sides"
        B = []
        for i in s.lows:
            a, b, n0, n1, z0, z1, kind = s.S[i]; f = 1 if n1 > 0 else -1; g = .008; e = .016; T = s.T
            bk0 = n0 if kind == 1 else f * (T - .02); 
            if kind == 2 and n0 * n1 < 0: bk0 = -T + .02
            q = [(a + g, bk0, z0 + g), (b - g, bk0, z0 + g), (b - g, bk0, z1 - g), (a + g, bk0, z1 - g), (a + g + e, n1, z0 + g + e), (b - g - e, n1, z0 + g + e), (b - g - e, n1, z1 - g - e), (a + g + e, n1, z1 - g - e)]
            V = s.map(np.array(q)); fc = [(4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]; ok = (f > 0) == s.flip; B.append((V, [t if ok else t[::-1] for t in fc]))
        return B

    # -------- the high model
    def high(s, rng, mats, warp, pal=PAL, w=PALW, paint=None, mortar=(.135, .122, .10), dressed=(.225, .202, .158), plaster=None, sink=.0, round=(.018, .045)):
        O = []; S = s.S; T = s.T; K = S[:, 6]
        for kinds, lod, rd, ch, wk, gp in (((0,), s.lod, round, (.8, .97), .06, .012), ((1, 2), 0, (.012, .03), (.88, .995), .018, .009), ((3,), 1, (.02, .05), (.62, .9), .2, .0)):
            i = np.flatnonzero(np.isin(K, kinds)); 
            if not len(i): continue
            B = S[i]; lo = np.minimum(B[:, [0, 2, 4]], B[:, [1, 3, 5]]); hi = np.maximum(B[:, [0, 2, 4]], B[:, [1, 3, 5]]); H = (hi - lo) / 2; H[:, [0, 2]] -= gp * rng.uniform(.6, 1.5, (len(i), 1)); H = np.maximum(H, .012); H = H[:, [0, 1, 2]]
            P, Q = shapes(H, rng, rd, ch, .011 if kinds != (1, 2) else .007, wk, lod); C = (lo + hi) / 2; loc = P + C[:, None]; n = len(i); vv = P.shape[1]; W = s.map(loc).reshape(-1, 3); st = np.repeat(np.arange(n), vv)
            base = colours(n, rng, pal, w) if kinds != (1, 2) else (np.asarray(dressed) * .72 + base0(n, rng, pal, w) * .28) * rng.uniform(.68, 1.14, (n, 1))
            if kinds == (3,): base = base * .8
            off = rng.uniform(-9, 9, (n, 3)); q = Q[:, ::-1] if s.flip else Q; V, FF = many(P, q); O.append(s.finish(W, FF, base[st], P.reshape(-1, 3) + off[st], mats['stone'], warp, paint, loc.reshape(-1, 3)))
        # the mortar behind the joints, washed out unevenly; holes where a stone is gone
        stp = .035 if bk.PREVIEW else .024; Z = s.Z; cells = np.arange(min(i[0] for I in s.occ for i in I), max(i[1] for I in s.occ for i in I) + stp, stp); zz = np.arange(Z[0], max(Z[k + 1] for k, I in enumerate(s.occ) if I) + stp, stp); occ = np.zeros((len(cells) - 1, len(zz) - 1), bool); xm = (cells[1:] + cells[:-1]) / 2; zm = (zz[1:] + zz[:-1]) / 2
        kk = np.clip(np.searchsorted(Z, zm) - 1, 0, len(s.occ) - 1)
        for j, k in enumerate(kk):
            for a, b in s.occ[k]: occ[:, j] |= (xm > a + .015) & (xm < b - .015)
        gx, gz = np.meshgrid(cells, zz, indexing='ij'); ij = lambda a, b: a * len(zz) + b; ci, cj = np.nonzero(occ); quad = np.stack([ij(ci, cj), ij(ci + 1, cj), ij(ci + 1, cj + 1), ij(ci, cj + 1)], 1)
        for f in s.faces:
            sp = np.stack([gx.ravel(), np.full(gx.size, f * 3.), gz.ravel()], 1); dn = .034 + .018 * nz(sp, .6, 21) + .008 * nz(sp, .07, 22, 2) + .03 * sst(.15, .5, nz(sp, 1.3, 23)); 
            for a, b, c, d in s.holes[f]: dn = np.maximum(dn, .17 * sst(.0, .03, np.minimum(np.minimum(sp[:, 0] - a, b - sp[:, 0]), np.minimum(sp[:, 2] - c, d - sp[:, 2]))) + .02 * nz(sp, .08, 5, 2))
            loc = np.stack([sp[:, 0], f * (T - dn), sp[:, 2]], 1); q = quad if (f > 0) == s.flip else quad[:, ::-1]; u, inv = np.unique(q, return_inverse=True); loc = loc[u]; q = inv.reshape(q.shape); wash = sst(.03, .08, dn[u])[:, None]; col = np.asarray(mortar) * (1 - .45 * wash) * (1 + .15 * nz(loc, .2, 9)[:, None])
            O.append(s.finish(s.map(loc), q, col, loc * 1.0 + 5, mats['mortar'], warp, paint, loc))
            if plaster and (f in plaster['faces']):
                k = plaster['where'](sp) + .62 * nz(sp, .75, 61) + .16 * nz(sp, .13, 62) - .06; on = k > .5; pq = quad[on[quad].all(1)]
                if len(pq):
                    dp = np.where(on, T + .016 + .004 * nz(sp, .25, 63) - .012 * sst(.56, .5, k), T - .05); loc = np.stack([sp[:, 0], f * dp, sp[:, 2]], 1); u, inv = np.unique(pq, return_inverse=True); q = inv.reshape(pq.shape); q = q if (f > 0) == s.flip else q[:, ::-1]; loc = loc[u]; crack = np.abs(nz(loc, .35, 64, 3)); col = arr(.33, .295, .23) * (1 - .35 * sst(.3, .0, crack)[:, None] * .3) * (1 + .14 * nz(loc, .5, 65)[:, None]); O.append(s.finish(s.map(loc), q, col, loc + 9, mats['mortar'], warp, paint, loc))
        # mortar across the tops, ends and jambs
        V, FF = [], []
        for P in s.loops():
            for i, p in enumerate(P):
                q = P[(i + 1) % len(P)]; L = np.linalg.norm(q - p); d = (q - p) / L; out = arr(d[1], -d[0]); na, nb = max(2, int(L / .05)), max(2, int(2 * T / .05)); a, b = np.meshgrid(np.linspace(0, L, na), np.linspace(-T + .02, T - .02, nb), indexing='ij'); pos = p + d * a[..., None] - out * .03; b0 = len(V); g = np.stack([pos[..., 0], b, pos[..., 1]], -1).reshape(-1, 3); g[:, [0, 2]] -= out * (.02 * nz(g, .12, 31, 2) + .015)[:, None]; V += list(g); c, e = np.meshgrid(np.arange(na - 1), np.arange(nb - 1), indexing='ij'); c, e = c.ravel(), e.ravel(); r = np.stack([b0 + c * nb + e, b0 + c * nb + e + 1, b0 + (c + 1) * nb + e + 1, b0 + (c + 1) * nb + e], 1); FF.append(r if not s.flip else r[:, ::-1])
        loc = np.array(V); O.append(s.finish(s.map(loc), np.concatenate(FF), np.asarray(mortar) * .75 * (1 + .2 * nz(loc, .2, 9)[:, None]), loc + 5, mats['mortar'], warp, paint, loc)); return O
    def finish(s, W, Q, col, C, mat, warp, paint, loc):
        W2 = warp(W); N = vnormals(W2, Q); M = np.zeros((len(W), 3)); M[:, 1] = 1
        if paint: col, M = paint(W, N, col, M, s, loc)
        return mesh(W2, Q, mat, col, C, M)
def vnormals(P, Q):
    n = np.zeros_like(P); a = np.cross(P[Q[:, 2 % Q.shape[1]]] - P[Q[:, 0]], P[Q[:, -1]] - P[Q[:, 1]]) if Q.shape[1] == 4 else np.cross(P[Q[:, 1]] - P[Q[:, 0]], P[Q[:, 2]] - P[Q[:, 0]])
    for i in range(Q.shape[1]): np.add.at(n, Q[:, i], a)
    return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)
def odd(c, L):
    r = False
    for P in L:
        for i, p in enumerate(P):
            q = P[(i + 1) % len(P)]
            if (p[1] > c[1]) != (q[1] > c[1]) and c[0] < (q[0] - p[0]) * (c[1] - p[1]) / (q[1] - p[1]) + p[0]: r = not r
    return r
def simplify(P, tol):
    "Douglas and Peucker on a closed outline"
    n = len(P); 
    if n < 5: return P
    a = 0; b = max(range(n), key=lambda i: np.linalg.norm(P[i] - P[0]))
    def dp(I):
        if len(I) < 3: return I
        p, q = P[I[0] % n], P[I[-1] % n]; d = q - p; l = np.linalg.norm(d) or 1; k = [abs(cr2(d, P[i % n] - p)) / l for i in I]; j = int(np.argmax(k))
        return dp(I[:j + 1])[:-1] + dp(I[j:]) if k[j] > tol else [I[0], I[-1]]
    I = dp(list(range(a, b + 1)))[:-1] + dp(list(range(b, n + 1)))[:-1]; return [P[i % n] for i in I]
def courses(lines, h=(.15, .29), seed=1, keep=.13):
    "heights of the courses: every given line is one of them"
    r = np.random.default_rng(seed); L = sorted(lines); Z = [L[0]]
    for a, b in zip(L, L[1:]):
        n = max(1, int(round((b - a) / np.mean(h)))); w = r.uniform(h[0], h[1], n); Z += list(a + np.cumsum(w) / w.sum() * (b - a))
    return np.round(np.array(Z), 4)

# ---------------------------------------------------------------- loose stones, timbers, slates, ivy
def quat(rng, n, tip=.35, yaw=True):
    a = rng.uniform(0, TAU, n) if yaw else np.zeros(n); b, c = rng.normal(0, tip, n), rng.normal(0, tip, n); ca, sa, cb, sb, cc, sc = np.cos(a), np.sin(a), np.cos(b), np.sin(b), np.cos(c), np.sin(c); I = np.zeros(n); E = np.ones(n)
    Rz = np.stack([ca, -sa, I, sa, ca, I, I, I, E], 1).reshape(-1, 3, 3); Rx = np.stack([E, I, I, I, cb, -sb, I, sb, cb], 1).reshape(-1, 3, 3); Ry = np.stack([cc, I, sc, I, E, I, -sc, I, cc], 1).reshape(-1, 3, 3); return Rz @ Rx @ Ry
def loose(C, H, R, rng, mat, paint=None, pal=PAL, w=PALW, tint=1.0, round=(.02, .05), rough=.013, moss=.35):
    "stones lying about: middles C, half sizes H, turns R -> (high object, [light blocks])"
    n = len(C); P, Q = shapes(H, rng, round, (.72, .95), rough, .09); W = np.einsum('nij,nvj->nvi', R, P) + np.asarray(C)[:, None]; st = np.repeat(np.arange(n), P.shape[1]); V, FF = many(W, Q); N = vnormals(V, FF); col = (colours(n, rng, pal, w) * tint)[st]; M = np.zeros((len(V), 3)); M[:, 1] = 1; M[:, 0] = sst(.35, .95, N[:, 2]) * (.35 + moss + .7 * nz(V, .5, 71)); 
    if paint: col, M = paint(V, N, col, M, None, None)
    o = mesh(V, FF, mat, col, P.reshape(-1, 3) + rng.uniform(-9, 9, (n, 3))[st], M); L = []
    for c, h, r in zip(C, H, R):
        k = .93; u = .74; q = np.array([(-k, -k, -1), (k, -k, -1), (k, k, -1), (-k, k, -1), (-u, -u, .96), (u, -u, .96), (u, u, .96), (-u, u, .96)]) * h; L.append((q @ r.T + c, [(4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]))
    return o, L
WOOD = arr(.15, .122, .092)
FINE = {'beam': .028}
def beam(path, w, h, mat, seed=1, tint=WOOD, snap=(0, 0), warp=None, up=(0, 0, 1), segs=3, moss=.4, char=0, plank=False):
    "an old squared timber along `path`: split along its grain, edges worn, snapped ends in splinters. -> (high object, light block)"
    p = np.asarray(path, float); segs = max(segs, 2) if len(p) > 2 and np.linalg.norm(p[len(p) // 2] - (p[0] + p[-1]) / 2 - (p[-1] - p[0]) * np.dot(p[len(p) // 2] - (p[0] + p[-1]) / 2, p[-1] - p[0]) / np.dot(p[-1] - p[0], p[-1] - p[0])) > .03 else segs; d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]); L = d[-1]; fine = .05 if bk.PREVIEW else FINE['beam']; m = max(6, int(L / fine)); t = np.linspace(0, L, m); c = np.stack([np.interp(t, d, p[:, i]) for i in range(3)], 1)
    if len(p) > 2: k = np.ones(max(3, m // 5) | 1); k /= k.sum(); e = len(k) // 2; c = np.stack([np.convolve(np.pad(c[:, i], e, mode='reflect', reflect_type='odd'), k, 'valid') for i in range(3)], 1)
    T = np.gradient(c, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True); S = np.cross(T, up); S /= np.maximum(np.linalg.norm(S, axis=1, keepdims=True), 1e-9); U = np.cross(S, T); nr = 40; a = np.arange(nr) / nr * TAU; x, y = np.cos(a), np.sin(a); k = (np.abs(x) ** 7 + np.abs(y) ** 7) ** (-1 / 7); X, Y = x * k * w / 2, y * k * h / 2
    g = np.stack([np.tile(np.cos(a) * 3, (m, 1)), np.tile(np.sin(a) * 3, (m, 1)), np.tile(t[:, None] * .55, (1, nr))], -1).reshape(-1, 3) + seed * 5.7; cr = np.abs(sk.fbm(g, 2.2, 3, 7)).reshape(m, nr); gr = sk.fbm(g * [4, 4, 1.2], 2., 2, 9).reshape(m, nr); sp = sst(.09, .0, cr); wob = sk.noise(g * .35, 1., 11).reshape(m, nr); r = 1 - .20 * sp * (w < .3) - .1 * sp * (w >= .3) + .05 * gr + .06 * wob
    ts = t.copy()[:, None] * np.ones((1, nr)); 
    for e, s in enumerate(snap):      # splinters: the grain breaks at uneven lengths
        if s: j = .5 + .5 * sk.fbm(np.stack([np.cos(a) * 4, np.sin(a) * 4, np.full(nr, seed + e * 3.)], 1), 1.3, 2, 13); cut = s * j; ts = np.minimum(ts, L - cut[None]) if e else np.maximum(ts, cut[None])
    q = np.clip(ts / L * (m - 1), 0, m - 1); i0 = np.minimum(q.astype(int), m - 2); f = (q - i0)[..., None]; lerp = lambda A: A[i0] * (1 - f) + A[i0 + 1] * f; P = lerp(c) + lerp(S) * (X * r)[..., None] + lerp(U) * (Y * r)[..., None]; V = P.reshape(-1, 3); i, j = np.meshgrid(np.arange(m - 1), np.arange(nr), indexing='ij'); i, j = i.ravel(), j.ravel(); j2 = (j + 1) % nr; Q = np.stack([i * nr + j, i * nr + j2, (i + 1) * nr + j2, (i + 1) * nr + j], 1)
    end = [np.stack([np.full(nr // 2 - 1, b), b + np.arange(1, nr - 1, 2), b + np.arange(2, nr, 2), b + (np.arange(3, nr + 1, 2) % nr)], 1) for b in (0, (m - 1) * nr)]; Q = np.concatenate([Q, end[0][:, ::-1], end[1]])
    W = warp(V) if warp else V; N = vnormals(W, Q); 
    if (N.reshape(m, nr, 3)[m // 2] * (P - lerp(c))[m // 2]).sum() < 0: Q = Q[:, ::-1]; N = -N
    tone = (.8 + .3 * (gr * .5 + .5) - .45 * sp + .12 * wob).reshape(-1, 1); tip = np.zeros((m, nr)); [np.maximum(tip, sst(s * 1.3, 0, (ts if not e else L - ts)), out=tip) for e, s in enumerate(snap) if s]; col = np.asarray(tint) * tone * (1 + .5 * tip.reshape(-1, 1) * arr(1.1, .95, .7)); col = col * (1 + arr(.12, .1, .06) * sst(.2, .9, N[:, 2:3]) * 1.4)
    if char: col = col * (1 - char * sst(-.4, .3, nz(V, .6, 3))[:, None])
    M = np.zeros((len(V), 3)); M[:, 0] = sst(.4, .95, N[:, 2]) * (moss + .9 * nz(V, .45, 72)); C = np.stack([np.tile(a / TAU * (w + h) * 2 * .8 + seed * .37, (m, 1)), np.tile(t[:, None] * .28 + seed * .61, (1, nr)), np.zeros((m, nr))], -1).reshape(-1, 3); o = mesh(W, Q, mat, col, C, M)
    lo = []; fc = []; tt = np.linspace(snap[0] * .45, L - snap[1] * .45, segs + 1)
    for z in tt:
        q = z / L * (m - 1); i = min(int(q), m - 2); f1 = q - i; cc, ss, uu = c[i] * (1 - f1) + c[i + 1] * f1, S[i], U[i]; k = .96
        for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1)): lo.append(cc + ss * sx * w / 2 * k + uu * sy * h / 2 * k)
    for i in range(segs):
        for j in range(4): b, e = i * 4 + j, i * 4 + (j + 1) % 4; fc.append((b, e, e + 4, b + 4))
    fc += [(3, 2, 1, 0), tuple(segs * 4 + j for j in range(4))]; lo = np.array(lo); lo = warp(lo) if warp else lo; a0, b0, c0 = lo[list(fc[0][:3])]; mid = lo[:8].mean(0)
    if np.dot(np.cross(b0 - a0, c0 - a0), a0 - mid) < 0: fc = [q[::-1] for q in fc]
    return o, (lo, fc)
def ivy(wall, stems, rng, warp, mat, inside=None, face=1, leaf=(.055, .095), density=1.0, spread=.23, lift=(.015, .055)):
    "ivy climbing a wall's face: wandering stems, leaves in clumps along them, thinning toward the tips. stems: [(s, z from, z to, how many)]"
    A, Cl, st = [], [], []; inside = inside or wall.solid
    for s0, z0, z1, k in stems:
        for _ in range(k):
            x, z = s0 + rng.normal(0, .12), z0; a = rng.normal(0, .3); path = []; H = z0 + (z1 - z0) * rng.uniform(.55, 1.0); down = z1 < z0
            for i in range(400):
                a += rng.normal(0, .2); a *= .86; x += math.sin(a) * .06; z += math.cos(a) * .06 * (-1 if down else 1); 
                if (z > H if not down else z < H) or not inside(x, z): break
                path.append((x, z)); u = min(1., max(0., (z - z0) / ((H - z0) or 1))); w = spread * (1 - .85 * u) * (.35 + 1.1 * h1(round(x * 2.3), round(z * 1.7), s0)); gap = h1(round(x * 1.9), round(z * 2.6), 3.3 + s0) < .18 + .3 * u
                for _ in range(rng.poisson((5 if gap else 27) * density * (1 - .6 * u))):
                    p = x + rng.normal(0, w), z + rng.normal(0, w * .7)
                    if inside(*p): A.append(p); Cl.append(u)
            if len(path) > 3: st.append(path)
    n = len(A); O = []; 
    if not n: return O
    A = np.array(A); sz = rng.uniform(*leaf, n) * (1 - .35 * np.array(Cl)); LV = np.array([(0, 0, 0), (-.34, .10, .05), (-.62, -.02, -.05), (-.42, .36, .03), (-.58, .62, -.06), (-.2, .62, .06), (0, 1.08, -.1), (.2, .62, .06), (.58, .62, -.06), (.42, .36, .03), (.62, -.02, -.05), (.34, .10, .05), (0, .38, .10)]); LF = np.array([(12, i, i + 1) for i in range(0, 11)] + [(12, 11, 0)])
    yaw = rng.normal(math.pi, .75, n); tilt = rng.uniform(.15, .85, n); roll = rng.normal(0, .35, n); ex = np.stack([np.cos(yaw), np.zeros(n), np.sin(yaw)], 1); ez = np.stack([-np.sin(yaw), np.zeros(n), np.cos(yaw)], 1); no = np.tile(arr(0, face, 0), (n, 1)); e2 = ez * np.cos(tilt)[:, None] + no * np.sin(tilt)[:, None]; n2 = no * np.cos(tilt)[:, None] - ez * np.sin(tilt)[:, None]; e1 = ex * np.cos(roll)[:, None] + n2 * np.sin(roll)[:, None]; n3 = np.cross(e1, e2); n3 *= np.sign((n3 * no).sum(1))[:, None]
    base = np.stack([A[:, 0], face * (wall.T + rng.uniform(*lift, n)), A[:, 1]], 1); loc = base[:, None] + sz[:, None, None] * (LV[None, :, 0:1] * e1[:, None] + (LV[None, :, 1:2] - .4) * e2[:, None] + LV[None, :, 2:3] * n3[:, None]); P = wall.map(loc.reshape(-1, 3)); P = warp(P); Fc = (LF[None] + np.arange(n)[:, None, None] * len(LV)).reshape(-1, 3); nn = vnormals(P, Fc); out = wall.map(arr([0, face, 0])[None] * 1.) - wall.map(np.zeros((1, 3)))
    green = np.array([(.036, .072, .026), (.052, .092, .030), (.027, .053, .022), (.085, .105, .038), (.08, .052, .024)])[rng.choice(5, n, p=[.4, .27, .2, .1, .03])] * rng.uniform(.8, 1.7, (n, 1)); col = np.repeat(green, len(LV), 0) * np.tile(np.where(np.arange(13) == 12, 1.35, .95), n)[:, None]; M = np.zeros((len(P), 3)); M[:, 0] = 1; O.append(mesh(P, Fc, mat, col, np.repeat(rng.uniform(0, 5, (n, 3)), 13, 0) + np.tile(LV * .09, (n, 1)), M, smooth=False))
    for q in st:      # the stems
        q = np.array(q)[::2]; 
        if len(q) < 3: continue
        m, nr = len(q), 6; r = np.linspace(.016, .005, m); a = np.arange(nr) / nr * TAU; ring = np.stack([np.cos(a), np.sin(a)], 1); loc = np.stack([q[:, None, 0] + ring[None, :, 0] * r[:, None], face * (wall.T + .012 + ring[None, :, 1] * r[:, None]), np.repeat(q[:, 1:2], nr, 1)], -1).reshape(-1, 3); i, j = np.meshgrid(np.arange(m - 1), np.arange(nr), indexing='ij'); i, j = i.ravel(), j.ravel(); O.append(mesh(warp(wall.map(loc)), np.stack([i * nr + j, i * nr + (j + 1) % nr, (i + 1) * nr + (j + 1) % nr, (i + 1) * nr + j], 1), mat, (.10, .08, .055), loc, (0, 0, 0)))
    return O
def mound(c, r, h, rng, mat, tint=(.085, .072, .05), paint=None, yaw=0.0, straw=0, moss=.3):
    "a heap of earth and small stuff: (high object, light piece, height at a place)"
    ca, sa = math.cos(yaw), math.sin(yaw); c = arr(*c)
    def top(x, y): u, v = ((x - c[0]) * ca + (y - c[1]) * sa) / r[0], (-(x - c[0]) * sa + (y - c[1]) * ca) / r[1]; e = 1 - np.minimum(1.2, np.hypot(u, v)) ** 2; P = np.stack([np.asarray(x, float) * np.ones(np.shape(u)), np.asarray(y, float) * np.ones(np.shape(u)), np.zeros(np.shape(u))], -1).reshape(-1, 3); return h * np.sign(e) * np.abs(e) ** 1.2 * (1 + .45 * nz(P, .9, 41).reshape(np.shape(u))) + .03 * nz(P, .3, 42).reshape(np.shape(u))
    def ring(m, n, f):
        t, a = np.meshgrid(f, np.arange(n) / n * TAU, indexing='ij'); u, v = t * np.cos(a), t * np.sin(a); x, y = c[0] + (u * r[0]) * ca - (v * r[1]) * sa, c[1] + (u * r[0]) * sa + (v * r[1]) * ca; i, j = np.meshgrid(np.arange(m - 1), np.arange(n), indexing='ij'); i, j = i.ravel(), j.ravel(); return np.stack([x.ravel(), y.ravel(), top(x, y).ravel()], 1), np.stack([i * n + j, (i + 1) * n + j, (i + 1) * n + (j + 1) % n, i * n + (j + 1) % n], 1)
    V, Q = ring(70, 180, np.linspace(.004, 1.12, 70)); V[:, 2] += .02 * nz(V, .07, 43, 2) + (.05 * np.abs(nz(V * [1, 3, 1], .05, 44, 2)) if straw else .012 * nz(V, .03, 45, 2)); N = vnormals(V, Q); col = np.asarray(tint) * (1 + .5 * nz(V, .25, 46)[:, None] + .3 * nz(V, .05, 47, 2)[:, None]); M = np.zeros((len(V), 3)); M[:, 0] = moss + .9 * nz(V, .5, 48)
    o = mesh(V, Q, mat, np.maximum(col, .01), V * 1.0, M); L, q = ring(4, 14, [.02, .4, .75, 1.08]); return o, (L, [tuple(t) for t in q]), top
def lowmesh(parts, name='near', weld=1e-5):
    V, FF, b = [], [], 0
    for v, f in parts: V.append(np.asarray(v, float)); FF += [tuple(i + b for i in t) for t in f]; b += len(v)
    return bk.obj(np.concatenate(V), FF, name, smooth=False)

# ---------------------------------------------------------------- the picture: what lies under the ground gets a third of the sharpness, and the far model is ours too
FAR = {'mesh': None}; SHARP = {'f': None}
_thin = bk.thin
def thin(o, tris):
    if FAR['mesh'] is not None: o.data = FAR['mesh'].data.copy(); return o
    return _thin(o, tris)
bk.thin = thin
NRM = {'size': None}; _webp = bk._webp
def webp(a, q, mode='L', size=None):
    "the two slope pictures are kept smaller than the colour (the game stretches them again): most of the weight for the least to see"
    if mode == 'L' and a.shape[0] == 256 and size is None: a = .5 + sk.ndi.gaussian_filter(a - .5, .9, mode='wrap') * .8      # the close-up grain, softer: sharp grain breaks into dots up close
    if size: size = min(size, NRM.get('ao') or size)
    if NRM.get('raw'): NRM['n'] = NRM.get('n', 0) + 1; os.makedirs('/tmp/ruins/raw', exist_ok=True); np.save('/tmp/ruins/raw/%s-%d.npy' % (NRM['raw'], NRM['n']), np.clip(a * 255 + .5, 0, 255).astype(np.uint8))
    return _webp(a, q, mode, NRM['size'] if mode == 'L' and size is None and a.shape[0] > 300 and NRM['size'] and NRM['size'] < a.shape[0] else size)
bk._webp = webp
_px = bk._px; PASS = {'n': 0, 'miss': None}
def px(im):
    "where the light model stands too far from the high one the bake finds nothing and leaves black: take the nearest paint instead"
    a = _px(im); n = PASS['n'] % 4; PASS['n'] += 1
    if n == 3: k = PASS['miss'].shape[0] // a.shape[0]; a = np.repeat(np.repeat(a, k, 0), k, 1)
    if n == 0: PASS['miss'] = np.abs(a).sum(-1) < 1e-6; m = PASS['miss']; bk.log('  empty (gaps between the pieces too) %.0f%%' % (100 * m.mean()))
    if n != 1 and PASS['miss'].any() and not PASS['miss'].all(): j = sk.ndi.distance_transform_edt(PASS['miss'], return_distances=False, return_indices=True); a = a[j[0], j[1]]
    return a
bk._px = px; _im = bk._image; bk._image = lambda n, S: _im(n, S // 2 if n.startswith('AO') and S > 1100 else S)      # the shadow picture is kept at a quarter of the size anyway
def _uv(L, A):
    "the kit's own unwrapping with narrower gaps between the many small pieces"
    import xatlas
    area = sum(np.linalg.norm(np.cross((v[f] * k)[:, 1] - (v[f] * k)[:, 0], (v[f] * k)[:, 2] - (v[f] * k)[:, 0]), axis=1).sum() / 2 for v, f, k in L); tpu = math.sqrt(A * A * .86 / area); co = xatlas.ChartOptions(); co.max_iterations = 2; co.normal_deviation_weight = .9; co.max_cost = 8.0; co.fix_winding = True; po = xatlas.PackOptions(); po.padding = 1 if A < 1100 else 2; po.resolution = A; po.bilinear = True
    for _ in range(24):
        at = xatlas.Atlas(); [at.add_mesh((v * k).astype(F), f.astype(np.uint32)) for v, f, k in L]; po.texels_per_unit = tpu; at.generate(co, po)
        if at.atlas_count == 1 and at.width <= A and at.height <= A: break
        tpu *= .955
    else: raise RuntimeError('does not fit its picture')
    bk.log('  picture used %.0f%%, %d pieces, %.0f texels a metre' % (100 * at.utilization, at.chart_count, tpu)); out = []
    for i, (v, f, k) in enumerate(L): vm, idx, uv = at[i]; out.append((v[vm], idx.astype(np.int64), np.clip(uv * np.array([at.width / A, at.height / A]), 0, 1).astype(F), tpu * k))
    return out
def uvmesh(L, atlas):
    if SHARP['f'] is None: return _uv(L, atlas)
    parts = []; own = []
    for i, (v, f, k) in enumerate(L):
        q = np.asarray(SHARP['f'](v[f].mean(1), v[f])); 
        for lv in np.unique(q): parts.append((v, f[q == lv], k * float(lv))); own.append((i, lv))
    R = _uv(parts, atlas); out = []
    for i in range(len(L)):
        r = [R[j] for j, o in enumerate(own) if o[0] == i]; b = np.cumsum([0] + [len(x[0]) for x in r]); out.append((np.concatenate([x[0] for x in r]), np.concatenate([x[1] + c for x, c in zip(r, b)]), np.concatenate([x[2] for x in r]), max(x[3] for x in r)))
    return out
bk._uvmesh = uvmesh
def plans(f): return json.loads(subprocess.run(['node', '--input-type=module', '-e', f"import * as M from {json.dumps(bk.EA + f)}; console.log(JSON.stringify(M))"], capture_output=True, text=True, check=True).stdout)

def painter(kind):
    "weathering over the whole wall: broad stains, rain streaks from the broken top, damp and algae at the foot, moss on what faces the sky, soot inside"
    def paint(P, N, col, M, wall, loc):
        z = P[:, 2]; side = 1 - sst(.5, .85, np.abs(N[:, 2])); st = .86 + .34 * nz(P * [1, 1, .8], 2.1, 80); t = np.full(len(P), 6.)
        if wall is not None: t = wall.top(np.clip(loc[:, 0], min(a[0] for a in wall.sections), max(a[1] for a in wall.sections)))
        below = t - z; s = side * sst(.02, .42, nz(np.stack([P[:, 0] + .4 * P[:, 1], P[:, 1] - .3 * P[:, 0], z * .06], 1), .38, 81, 2)) * (.35 + .65 * sst(2.6, .2, below)); st = st * (1 - .42 * s); col = col * st[:, None]
        foot = sst(.95, -.05, z + .35 * nz(P, .8, 82)); col = col * (1 - foot[:, None] * arr(.42, .36, .42)); al = side * sst(2.4, .4, z) * sst(-.02, .35, nz(P, 1.1, 83)); col = col * (1 - al[:, None] * arr(.34, .16, .42))
        up = sst(.45, .85, N[:, 2]) * (z > .05); m = up * (.62 + .9 * nz(P, .8, 84)) * sst(1.2, .1, below) + foot * (.42 + .8 * nz(P, .5, 85)) * .95; M[:, 0] = np.maximum(M[:, 0], m); 
        if wall is None: M[:, 0] = np.minimum(M[:, 0], 1)
        for c, r, k in kind.get('soot', ()): d = np.linalg.norm((P - c) / r, axis=1); q = k * sst(1.15, .35, d + .25 * nz(P, .6, 86)); col = col * (1 - q[:, None] * arr(.9, .9, .88)); M[:, 1] *= 1 - q
        if 'room' in kind: a, b = kind['room']; ins = np.all((P[:, :2] > np.array(a) - .02) & (P[:, :2] < np.array(b) + .02), 1) & (side > .3); col = np.where(ins[:, None], col * (.96 - .12 * nz(P, 1.3, 87))[:, None], col)
        return col, M
    return paint
