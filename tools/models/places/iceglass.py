"""Ice, snow and glass (Frostcrown Peaks, the Glass Desert):  slot.sh <python> places/iceglass.py <piece> ... [--preview]
pieces: glassshards glassdune iceblock icewall crevasse snowdrift  -> /home/claude/work/h/iceglass/kits/<piece>.baked.js
Beside the kit's maps each piece carries `thin` (how thin the ice or glass is behind each point, measured inside the high
model) and meta.crystal, the numbers its see-into material reads (files/edges/bake/ice_material.js)."""
import sys, os, math, json; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import bakekit as bk, sculptkit as sk, numpy as np, bpy, bmesh
from mathutils import Vector, Matrix
from scipy import ndimage as ndi
F = np.float32; OUT = os.environ.get('IG_OUT', '/home/claude/work/h/iceglass/kits/'); sst = sk.sst; PRE = bk.PREVIEW
def lerp(a, b, t): return a + (b - a) * t
def fb(P, f=1.0, o=4, s=0): return sk.fbm(np.asarray(P, np.float64), f, o, s)
def n1(x, s=0): x = np.asarray(x, float); return sk.noise(np.stack([x, x * 0 + 3.1 + s, x * 0 + 7.7], -1), 1.0, s)

# ---------------------------------------------------------------- baking with the thickness
_KEEP = {}; _px0 = bk._px
def _px(im):
    a = _px0(im)
    if 'MASK' in im.name: _KEEP['mask'] = a.copy()
    return a
bk._px = _px
def mend(d, stretch=1.0):
    "no light normal may be of zero length (a sharp tip's two sides can cancel out: the game's screen would go black); stretch: the whole piece taller"
    import base64
    n = 0; bb = d['meta']['bbox']; bb[1] *= stretch; bb[4] *= stretch
    for k in ('near', 'far'):
        m = d[k]; g = lambda key, t: np.frombuffer(base64.b64decode(m[key]), t); N = g('nrm', np.int8).reshape(-1, 3).astype(float) / 127; P = g('pos', np.uint16).reshape(-1, 3) / 65535 * (np.array(bb[3:]) - bb[:3]); I = g('idx', np.uint16 if m['index'] == 16 else np.uint32).reshape(-1, 3).astype(int); bad = np.where(np.linalg.norm(N, axis=1) < .6)[0]; fn = np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]); L = np.linalg.norm(fn, axis=1)
        for i in bad: t = np.where((I == i).any(1))[0]; b = t[np.argmax(L[t])] if len(t) else -1; N[i] = fn[b] / L[b] if b >= 0 and L[b] > 1e-12 else (0, 1, 0)
        n += len(bad); m['nrm'] = bk.b64(np.round(127 * N).astype(np.int8))
    return n
def bake(name, hi, crystal=None, stretch=1.0, **k):
    hi = [bk.join(hi)] if len(hi) > 1 else hi      # one object: Blender bakes object by object, sixteen of them take sixteen times as long
    out = OUT + name + '.baked.js'; near = bk.bake(name, hi, out, src='places/iceglass.py', **k); s = open(out).read(); i = s.index('export default ') + 15; d = json.loads(s[i:s.rindex(';')])
    t = _KEEP['mask'][..., 1]; d['thin'] = bk._webp(np.clip(t, 0, 1), 70, size=t.shape[0] // 2)
    if crystal: d['meta']['crystal'] = crystal
    bk.log('  mended normals:', mend(d, stretch))
    js = s[:i] + json.dumps(d, separators=(',', ':')) + ';\n'; open(out, 'w').write(js); bk.log('  with thickness %.2f MB' % (len(js) / 1e6)); return near
def thin_node(m, dist, local=True, samples=10):
    n = m.t.nodes.new('ShaderNodeAmbientOcclusion'); n.samples = max(4, samples // 2); n.inside = True; n.only_local = local; n.inputs['Distance'].default_value = dist; return m.math('SUBTRACT', 1.0, n.outputs['AO'])
def mask2(m, moss, thin): c = m.N('ShaderNodeCombineXYZ'); m.put(c.inputs[0], moss); m.put(c.inputs[1], thin); return c.outputs[0]
def paint(o, col=None, **vals):
    "per-point colours and numbers on a high mesh, read by Mat.attr(name)"
    me = o.data; n = len(me.vertices)
    for name, a in ([('col', col)] if col is not None else []) + list(vals.items()):
        a = np.asarray(a, F); a = np.repeat(a[:, None], 3, 1) if a.ndim == 1 else a; at = me.attributes.new(name, 'FLOAT_COLOR', 'POINT'); at.data.foreach_set('color', np.concatenate([a, np.ones((n, 1), F)], 1).ravel())
    return o
def quads(nu, nv, flip=False):
    i = np.arange((nu - 1) * nv).reshape(nu - 1, nv)[:, :-1].ravel(); q = np.stack([i, i + nv, i + nv + 1, i + 1], 1); return q[:, ::-1] if flip else q

# ---------------------------------------------------------------- glass: a sheet of it, thrown up and frozen
def sheet(base, H, tips, u, v, lean=.1, curl=1.2, power=1.8, tb=.16, te=.018, out=None, ripple=0.0, seed=1, valley=.62, sweep=0.0, ends=.5, bead=.0):
    """base: control points on the ground (x, y, z); H: metres of glass from foot to rim; tips: [(u, sharpness 0..1, height 0..1)], the fingers of the rim;
    lean, curl: angle from upright at the foot and what is added by the rim; sweep: the whole blade carried sideways along its base as it rises.
    -> points of a closed skin (front then back), faces, u, v, thickness"""
    u, v = np.asarray(u, float), np.asarray(v, float); nu, nv = len(u), len(v); B = sk.spline(np.asarray(base, float), 400); uu = np.linspace(0, 1, 400); b = np.stack([np.interp(u, uu, B[:, i]) for i in range(3)], 1)
    T = np.gradient(B, axis=0); T = np.stack([np.interp(u, uu, T[:, i]) for i in range(3)], 1); T[:, 2] = 0; T = sk.unit(T); O = np.stack([T[:, 1], -T[:, 0], T[:, 2] * 0], 1)
    if out is not None: O = sk.unit(O * .5 + np.asarray(out, float) * .5)
    env = np.clip(np.sin(np.pi * np.clip(u, .0, 1)), 0, 1) ** ends; h = np.full(nu, valley * .8)
    for c, w, k in tips: h = np.maximum(h, valley * .8 + (k - valley * .8) * np.exp(-(np.abs(u - c) / (.05 + .13 * w)) ** 1.6))
    h = np.maximum(h * (.25 + .75 * env), .06); L = h * H; fine = np.linspace(0, 1, 60); a = lean + curl * (fine[None] * h[:, None]) ** power
    a = a + .10 * n1(u * 5, seed)[:, None] * fine; dx = np.sin(a); dz = np.cos(a); ds = L[:, None] / 59; X = np.concatenate([np.zeros((nu, 1)), np.cumsum((dx[:, 1:] + dx[:, :-1]) / 2 * ds, 1)], 1); Z = np.concatenate([np.zeros((nu, 1)), np.cumsum((dz[:, 1:] + dz[:, :-1]) / 2 * ds, 1)], 1)
    X = np.stack([np.interp(v, fine, X[i]) for i in range(nu)]); Z = np.stack([np.interp(v, fine, Z[i]) for i in range(nu)]); P = b[:, None] + O[:, None] * X[..., None] + np.array([0, 0, 1.])[None, None] * Z[..., None]
    P = P + T[:, None] * (sweep * (v[None] ** 1.6) * h[:, None])[..., None]; S = v[None] * L[:, None]
    gu = np.gradient(P, axis=0); gv = np.gradient(P, axis=1); N = sk.unit(np.cross(gu, gv)); rim = np.minimum(1, (1 - v) / .05) ** .5; side = np.minimum(1, np.minimum(u, 1 - u) / .06) ** .5
    t = (tb * (1 - v[None]) ** 1.1 * (.35 + .65 * env[:, None]) + te) * side[:, None] * (.35 + .65 * rim[None]); t = t + bead * np.exp(-((v[None] - .955) / .03) ** 2) * side[:, None]
    A = np.linalg.norm(np.diff(B, axis=0), axis=1).sum() * u; Q = np.stack([np.broadcast_to(A[:, None], S.shape), S, S * 0 + seed * 9.], -1)
    if ripple:      # the glass kept the splash's ripples: curved bands across the flow, finer toward the rim, and long flutes up it
        w = fb(Q * [1.1, 1.1, 1], 1, 3, seed); r = np.sin(S * 15 + 5 * w + 3 * np.cos(A[:, None] * 2.2)) * (.35 + .65 * v[None]) + .35 * np.sin(A[:, None] * 5 + 4 * w + S * 1.4); P = P + N * (ripple * r * np.minimum(1, (1 - v[None]) / .1))[..., None]
    f = P + N * (t / 2)[..., None]; k = P - N * (t / 2)[..., None]; n = nu * nv; I = lambda i, j: i * nv + j; q = quads(nu, nv); ii, jj = np.arange(nu - 1), np.arange(nv - 1)
    E = [q, q[:, ::-1] + n, np.stack([I(ii, nv - 1), I(ii + 1, nv - 1), I(ii + 1, nv - 1) + n, I(ii, nv - 1) + n], 1), np.stack([I(0, jj), I(0, jj + 1), I(0, jj + 1) + n, I(0, jj) + n], 1), np.stack([I(nu - 1, jj + 1), I(nu - 1, jj), I(nu - 1, jj) + n, I(nu - 1, jj + 1) + n], 1)]
    two = lambda a: np.concatenate([np.broadcast_to(a, (nu, nv)).ravel()] * 2); return np.concatenate([f.reshape(-1, 3), k.reshape(-1, 3)]), np.concatenate(E), two(u[:, None]), two(v[None]), two(S)
def rim_us(tips, extra=(), ends=(.0, .03, .97, 1.)):
    "where the light sheet needs its columns: the tips, the valleys between, the ends"
    c = sorted(t[0] for t in tips); k = set(ends) | set(c) | {(a + b) / 2 for a, b in zip(c[:-1], c[1:])} | set(extra)
    k |= {max(.04, c[0] * .5), 1 - max(.04, (1 - c[-1]) * .5)}; k = sorted(k); r = [k[0]]
    for x in k[1:]:
        if x - r[-1] > .018: r.append(x)
    r[-1] = 1.0; return r
SEA, AMBER, SMOKE = np.array([.30, .80, .66]), np.array([.95, .60, .22]), np.array([.50, .50, .62])
def glass_mat(thin=.22):
    m = bk.Mat('glass'); c = m.attr('col'); s = m.attr('sandy'); ph = m.grey(m.photo('frozen_waterfall_ice', .9)); g = m.step(ph, .08, .5); c = m.mul(c, m.mix((.93, .93, .94), (1.05, 1.05, 1.04), g)); sand, sh = sand_col(m)
    sx = m.N('ShaderNodeSeparateXYZ'); m.put(sx.inputs[0], s); k = m.step(m.math('ADD', sx.outputs[0], m.math('MULTIPLY', m.math('SUBTRACT', m.noise(.09), .5), .7)), .42, .6)
    return m.done(m.mix(c, sand, k), mask=mask2(m, k, thin_node(m, thin)), height=ph, bump=.0008)
def sand_col(m):
    g = m.grey(m.photo('map_sand', 1.7, random=False)); n = m.noise(.5); c = m.mix((.21, .16, .097), (.31, .243, .152), n); return m.mul(c, m.mix((.72, .72, .74), (1.25, 1.25, 1.22), m.step(g, .25, .62))), g
def sand_mat(ao=True):
    m = bk.Mat('sand'); c, g = sand_col(m); c = m.mul(c, m.mix((.78, .75, .74), (1, 1, 1), m.step(m.geo.outputs['Pointiness'], .40, .5))); return m.done(c, mask=mask2(m, 1.0, 0.0), height=g, bump=.012)
def heap(fn, xr, yr, n, mat=None, name='heap'):
    "a heightfield z = fn(x, y)"
    x = np.linspace(*xr, n[0]); y = np.linspace(*yr, n[1]); X, Y = np.meshgrid(x, y, indexing='ij'); Z = fn(X, Y); return np.stack([X, Y, Z], -1).reshape(-1, 3), quads(n[0], n[1])
def disc(fn, R, na, nr, name='heap', mat=None, power=1.0):
    "a heightfield on a round, ragged footprint: R(angle) metres"
    a = np.linspace(0, 2 * np.pi, na, endpoint=False); r = np.linspace(0, 1, nr)[1:] ** power; A, Q = np.meshgrid(a, r, indexing='ij'); RR = R(A) * Q; X, Y = np.cos(A) * RR, np.sin(A) * RR; P = np.stack([X, Y, fn(X, Y, Q)], -1).reshape(-1, 3); P = np.concatenate([P, [[0, 0, float(fn(np.zeros(1), np.zeros(1), np.zeros(1))[0])]]]); m = nr - 1; c = len(P) - 1
    i = np.arange(na); j = (i + 1) % na; T = [np.stack([i * m, j * m, np.full(na, c)], 1)[:, [2, 0, 1]]]
    for k in range(m - 1): T += [np.stack([i * m + k, i * m + k + 1, j * m + k + 1], 1), np.stack([i * m + k, j * m + k + 1, j * m + k], 1)]
    return P, np.concatenate(T)
def shard(at, size, turn, tilt, seed, mat, lo=False):
    "a broken flake of glass: a few straight edges, thin toward its rim, one bulging (shell-like) break"
    R = np.random.default_rng(seed); k = R.integers(5, 8); a = np.sort(R.uniform(0, 2 * np.pi, k)); r = R.uniform(.6, 1, k) * size; ring = np.stack([np.cos(a) * r * .62, np.sin(a) * r, a * 0], 1); t = size * .10
    if lo: P = np.concatenate([ring, [[0, 0, t]], [[0, 0, -t]]]); I = [(i, (i + 1) % k, k) for i in range(k)] + [((i + 1) % k, i, k + 1) for i in range(k)]
    else:
        n = 26; P, I = [], []; q = np.linspace(0, 1, n) ; m = k * 24; s = np.arange(m) / 24; i0 = s.astype(int); f = (s - i0)[:, None]; edge = ring[i0] * (1 - f) + ring[(i0 + 1) % k] * f
        for sg in (1, -1):
            b = len(P) * n * m
            G = edge[None] * q[:, None, None]; G = G.copy(); G[..., 2] = sg * t * (1 - q[:, None] ** 1.5) * 1.0 + sg * .01 * size * np.sin(q[:, None] * 30 + 2 * np.sin(s * 2)[None]) * (1 - q[:, None]); P.append(G.reshape(-1, 3))
            i = (np.arange(n - 1)[:, None] * m + np.arange(m)[None]).ravel(); j = (np.arange(n - 1)[:, None] * m + (np.arange(m)[None] + 1) % m).ravel(); Q = np.stack([i, i + m, j + m, j], 1) + b; I.append(Q if sg > 0 else Q[:, ::-1])
        P = np.concatenate(P); I = np.concatenate(I)
    M = np.array((Matrix.Translation(at) @ Matrix.Rotation(turn, 4, 'Z') @ Matrix.Rotation(tilt, 4, 'X')).to_3x3() if False else (Matrix.Rotation(turn, 3, 'Z') @ Matrix.Rotation(tilt, 3, 'X')), F); P = P @ M.T + np.asarray(at, F); return P, outward(P, I)
def ball(at, r, seg, ring, sq=(1, 1, 1)):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=ring, radius=1); P = np.array([v.co[:] for v in bm.verts]) * r * np.asarray(sq) + np.asarray(at); I = [tuple(v.index for v in f.verts) for f in bm.faces]; bm.free(); return P, I
def tri(I):
    out = []
    for q in I: out += [(q[0], q[i], q[i + 1]) for i in range(1, len(q) - 1)]
    return np.asarray(out, np.int64)
def outward(P, I):
    "faces turned out (the thickness and the game's one-sided drawing need it): by the sign of the skin's volume"
    P = np.asarray(P, float); T = tri(I); C = P - P.mean(0); vol = np.einsum('ij,ij->i', C[T[:, 0]], np.cross(C[T[:, 1]], C[T[:, 2]])).sum(); return I if vol > 0 else (np.asarray(I)[:, ::-1] if isinstance(I, np.ndarray) else [tuple(q)[::-1] for q in I])
class Low:
    "gathers the light model"
    def __init__(s): s.P, s.I, s.n = [], [], 0
    def add(s, P, I): s.P.append(np.asarray(P, F)); s.I.append(tri(I) + s.n); s.n += len(P); return s
    def make(s, name='near'):
        o = bk.grid(np.concatenate(s.P), np.concatenate(s.I), name); bk.log('  light model', sum(len(i) for i in s.I), 'triangles'); return o

def blade(path, w, t, u, s, side=(1, 0, 0), twist=0.0, belly=.35, camber=.25, ripple=0.0, seed=1, tip=2.2, ridge=0.0, serr=0.0, sq=3.2, end=0.0, skew=0.0):
    """one long blade of glass: path = points from foot to tip, w = its widest (metres), t = its thickest; u, s = samples along it (0..1) and across (-1..1).
    belly: where along it is widest; camber: hollow like a gutter (share of its half width); ridge: where its spine lies across; -> skin points, faces, u, s, metres along"""
    u, s = np.asarray(u, float), np.asarray(s, float); nu, ns = len(u), len(s); C = sk.spline(np.asarray(path, float), 300); uu = np.linspace(0, 1, 300); D = sk.unit(np.gradient(C, axis=0)); c = np.stack([np.interp(u, uu, C[:, i]) for i in range(3)], 1); d = sk.unit(np.stack([np.interp(u, uu, D[:, i]) for i in range(3)], 1)); L = np.linalg.norm(np.diff(C, axis=0), axis=1).sum()
    u0 = u; a = np.asarray(side, float); a = sk.unit(a - d * (d @ a)[:, None]); n = np.cross(d, a); th = twist * u; a, n = a * np.cos(th)[:, None] + n * np.sin(th)[:, None], n * np.cos(th)[:, None] - a * np.sin(th)[:, None]
    W = np.where(u < belly, .55 + .45 * np.sin(u / belly * np.pi / 2), end + (1 - end) * np.clip(1 - (np.clip(u - belly, 0, 1) / (1 - belly)) ** tip, 0, 1)) * w / 2 + .004; tk = t * (1 - .72 * u) * (.35 + .65 * np.clip((1 - u) / .03, 0, 1) ** .5)
    if serr: W = W * (1 + serr * np.interp(u, np.linspace(0, 1, 9), np.random.default_rng(seed).uniform(-1, 1, 9)))
    sr = s - ridge * (1 - s * s); prof = np.clip(1 - np.abs(s) ** (sq * 1.6), 0, 1) ** (1 / 1.6) * (1 - .35 * s * s); P = c[:, None] - d[:, None] * (skew * W[:, None] * (s[None] + 1) * sst(.55, 1, u)[:, None])[..., None] + a[:, None] * (s[None, :, None] * W[:, None, None]) + n[:, None] * ((camber * (s * s)[None] * W[:, None])[..., None]); T = tk[:, None] * prof[None] * .5 + .0035
    S = (u * L)[:, None] + 0 * s[None]; X = s[None] * W[:, None]
    if ripple: w_ = fb(np.stack([X * 3, S * 1.2, S * 0 + seed * 5.], -1), 1, 3, seed); q = S + .35 * X ** 2 / max(w, .1) + .05 * w_; r = np.sin(q * 17 + 2 * w_) * .5 + np.sin(q * 7.5 + 3 * w_ + X * 3) * 1.6; P = P + n[:, None] * (ripple * r * (1 - s[None] ** 4))[..., None]; T = T * (1 + .10 * np.sin(q * 6 + X * 5))
    N = np.broadcast_to(n[:, None], P.shape); f = P + N * T[..., None]; k = P - N * T[..., None]; m = nu * ns; q = quads(nu, ns); I = lambda i, j: i * ns + j; ii, jj = np.arange(nu - 1), np.arange(ns - 1)
    E = [q[:, ::-1], q + m, np.stack([I(ii, 0), I(ii + 1, 0), I(ii + 1, 0) + m, I(ii, 0) + m], 1), np.stack([I(ii + 1, ns - 1), I(ii, ns - 1), I(ii, ns - 1) + m, I(ii + 1, ns - 1) + m], 1), np.stack([I(nu - 1, jj), I(nu - 1, jj + 1), I(nu - 1, jj + 1) + m, I(nu - 1, jj) + m], 1)]
    two = lambda a: np.concatenate([np.broadcast_to(a, (nu, ns)).ravel()] * 2); return np.concatenate([f.reshape(-1, 3), k.reshape(-1, 3)]), np.concatenate(E), two(u[:, None]), two(s[None]), two(S), L
class Glass:
    "a set of blades: the high ones with ripples and paint, the light ones beside them"
    def __init__(g, mat, lo): g.m, g.lo, g.hi = mat, lo, []
    def blade(g, path, w, t, col, tipcol=None, nl=(8, 2), res=.010, sandh=.28, z0=0.0, **k):
        L = np.linalg.norm(np.diff(sk.spline(np.asarray(path, float), 80), axis=0), axis=1).sum(); r = 1.35 * res * (2.2 if PRE else 1); q = np.linspace(-1, 1, int(w / r) + 16); q = np.sign(q) * np.abs(q) ** .85
        P, I, u, s, S, L = blade(path, w, t, 1 - (1 - np.linspace(0, 1, int(L / r) + 20)) ** 1.1, q, ripple=k.pop('ripple', .006 * min(1, w * 1.6)), **k); o = bk.grid(P, outward(P, I), 'blade', g.m); sd = k.get('seed', 1)
        w1 = fb(np.stack([s * w, S * .8, S * 0 + sd * 3.], -1), 1.6, 4, 3); c = np.repeat(np.asarray(col)[None], len(P), 0)
        if tipcol is not None: c = lerp(c, np.asarray(tipcol)[None], sst(.25, .85, u + .35 * w1)[:, None])
        c = c * (1 + .14 * w1[:, None]); paint(o, np.clip(c, 0, 1), sandy=sst(sandh, 0, P[:, 2] - z0 + .12 * fb(P * 4, 1, 3, 5))); g.hi.append(o)
        k.pop('serr', 0); us = np.linspace(0, 1, nl[0] + 1) ** .92; ss = np.linspace(-1, 1, nl[1] + 1); P, I = blade(path, w * 1.01, t, us, ss, **k)[:2]; g.lo.add(P, outward(P, I))

def blade_hi(sp, mat, colour, name, res=.011, sandh=.30, second=None):
    kw = dict(sp); base, H, tips = kw.pop('base'), kw.pop('H'), kw.pop('tips'); L = np.linalg.norm(np.diff(sk.spline(np.asarray(base, float), 60), axis=0), axis=1).sum(); r = res * (2.2 if PRE else 1)
    P, I, u, v, S = sheet(base, H, tips, np.linspace(0, 1, int(L / r) + 40), 1 - (1 - np.linspace(0, 1, int(H / r) + 30)) ** 1.15, **kw); o = bk.grid(P, outward(P, I), name, mat)
    w = fb(np.stack([u * L * 1.3, S * .7, u * 0 + kw.get('seed', 1)], -1), 1, 4, 3); c = np.asarray(colour)[None] * (1 + .10 * w[:, None])
    if second is not None: k = sst(-.12, .22, w + .55 * (v - .5)); c = lerp(c, np.asarray(second)[None], k[:, None])
    return paint(o, np.clip(c, 0, 1), sandy=sst(sandh, 0, P[:, 2] + .12 * fb(P * 4, 1, 3, 5)))
def blade_lo(sp, nv=7, us=None):
    kw = dict(sp); base, H, tips = kw.pop('base'), kw.pop('H'), kw.pop('tips'); kw['ripple'] = 0; v = np.concatenate([[0], np.linspace(0, 1, nv)[1:-1] ** .92, [1.]]); P, I = sheet(base, H, tips, us or rim_us(tips), v, **kw)[:2]; return P, outward(P, I)
def glassshards():
    bk.start(5); S = sand_mat(); lo = Low(); G = Glass(glass_mat(.12), lo); R = np.random.default_rng(12)
    # a splash of molten sand, frozen as it broke: one wave thrown up and curling over, and broken blades standing out of it, all swept the way the blast went
    W = dict(base=[(-1.35, .70, -.3), (-.75, .10, -.3), (.10, -.02, -.3), (.95, .55, -.3)], H=3.0, tips=[(.13, .45, .52), (.33, .55, .86), (.57, .6, 1.0), (.80, .5, .72)], lean=-.30, curl=1.55, power=2.3, tb=.20, te=.03, ripple=.010, seed=3, valley=.72, sweep=.55, ends=.42, bead=.02)
    hi0 = blade_hi(W, G.m, SEA, 'wave', second=np.array([.42, .90, .70]), res=.013); lo.add(*blade_lo(W, 9, [0, .05, .10, .16, .23, .28, .33, .39, .45, .51, .57, .63, .70, .75, .80, .87, .94, 1.]))
    V_ = [((-.62, .55), 2.35, .86, 1.9, .42, SEA, .30, .9), ((.62, .62), 2.95, 1.02, .35, .34, AMBER, .28, 1.0), ((1.12, .10), 1.9, .84, -.1, .46, AMBER, .30, -.8), ((-1.30, .25), 1.6, .74, 2.7, .42, SMOKE, .34, .8), ((.05, .85), 1.75, .66, 1.3, .42, SEA, .28, -1.0), ((-.35, -.72), 1.15, .60, -1.9, .52, AMBER, .32, .9), ((.45, -.70), 1.55, .72, -1.0, .44, SEA, .28, -.8), ((1.55, .85), 1.1, .56, .5, .5, SEA, .36, .8), ((-.85, -.45), .85, .46, -2.6, .55, SMOKE, .4, -.7), ((-.95, 1.15), .95, .5, 2.2, .5, SEA, .36, .8)]
    for i, ((x, y), h, w, a, ln, c, en, kw) in enumerate(V_):
        dx, dy = math.cos(a) * ln, math.sin(a) * ln; sw = .16 * h; P = [(x, y, -.35), (x + dx * .10 * h, y + dy * .10 * h, h * .33), (x + dx * .30 * h + sw * .10, y + dy * .30 * h, h * .70), (x + dx * .62 * h + sw * .55, y + dy * .62 * h, h)]
        G.blade(P, w, .05 + .045 * h, c, lerp(c, np.array([.8, .97, .85]), .3), nl=(6, 3) if h > 1.5 else (5, 2), side=(-math.sin(a), math.cos(a), 0), twist=.45 * (-1) ** i, belly=.30, camber=.14, seed=20 + i, tip=1.25, end=en, skew=kw, serr=.10)
    hi = G.hi + [hi0]
    for i, (x, y, z, r) in enumerate([(.42, -1.95, .06, .10), (1.75, -.75, .05, .12), (-1.75, .85, .05, .10)]):
        P, I = ball((x, y, z), r, 60, 36, (1.2, 1, .75)); o = bk.obj(P, I, mat=G.m); paint(o, np.repeat([[AMBER, SEA, SMOKE][i % 3]], len(P), 0), sandy=sst(.06, .0, P[:, 2])); hi.append(o); lo.add(*ball((x, y, z), r * 1.02, 7, 4, (1.2, 1, .75)))
    for i, (x, y, s, tu, ti, c) in enumerate([(-1.45, -1.05, .40, .5, .9, AMBER), (1.45, -1.2, .46, 2.2, 1.0, SEA), (-.95, 1.65, .36, 4, 1.0, SEA), (2.0, .75, .32, 1, .5, AMBER), (-2.1, -.35, .28, 3, .25, SEA), (.95, -1.75, .24, 5, .2, SMOKE)]):
        at = (x, y, .06 + s * .22 * math.sin(ti)); P, I = shard(at, s, tu, ti, 40 + i, None); o = bk.grid(P, I, 'flake', G.m); paint(o, np.repeat([c], len(P), 0), sandy=sst(.10, .02, P[:, 2])); hi.append(o); lo.add(*shard(at, s, tu, ti, 40 + i, None, True))
    # the sand the wind has gathered at the foot: a low ragged drift with a tail, running under the ground at its rim
    Rm = lambda a: 1.95 + .32 * np.sin(a * 2 + .6) + .22 * np.sin(a * 3 + 2) + .12 * np.sin(a * 7)
    def sand(X, Y, q, fine=True):
        z = .30 * (1 - q ** 1.5) - .42 * sst(.72, 1, q) - .03 + .05 * fb(np.stack([X, Y, X * 0], -1), 1.1, 2, 4)
        if fine: w = fb(np.stack([X, Y, X * 0 + 2], -1), .7, 3, 8); z = z + .013 * np.abs(np.sin(X * 11 + Y * 4 + 5 * w)) ** .8 * (1 - sst(.6, .95, q))
        return z
    n = 330 if not PRE else 200; P, I = disc(lambda X, Y, q: sand(X, Y, q), Rm, n * 2, n, power=.8); hi.append(bk.grid(P, I, 'sand', S)); P, I = disc(lambda X, Y, q: sand(X, Y, q, False), Rm, 26, 6); lo.add(P, I)
    bake('glassshards', hi, near=lo.make(), far=330, atlas=1024, cage=.085, crease=62, ground=False, det=('frozen_waterfall_ice', .8), ao_reach=1.2, q=(80, 66, 68, 58), crystal=GLASS)
def skin(P, t):
    "a closed skin round the middle surface P (nu, nv, 3), t metres thick"
    nu, nv = P.shape[:2]; N = sk.unit(np.cross(np.gradient(P, axis=0), np.gradient(P, axis=1))); f = P + N * (t / 2)[..., None]; k = P - N * (t / 2)[..., None]; n = nu * nv; I = lambda i, j: i * nv + j; q = quads(nu, nv); ii, jj = np.arange(nu - 1), np.arange(nv - 1)
    E = [q, q[:, ::-1] + n] + [np.stack([I(ii, j), I(ii + 1, j), I(ii + 1, j) + n, I(ii, j) + n], 1)[:, ::s] for j, s in ((nv - 1, 1), (0, -1))] + [np.stack([I(i, jj), I(i, jj + 1), I(i, jj + 1) + n, I(i, jj) + n], 1)[:, ::s] for i, s in ((0, 1), (nu - 1, -1))]
    return np.concatenate([f.reshape(-1, 3), k.reshape(-1, 3)]), np.concatenate(E)
DX = 7.7
def d_env(x): return np.clip(1 - (np.abs(x + .3) / DX) ** 2.4, 0, 1) ** .75
def d_crest(x): return .55 * np.sin(x * .36 + .4) + .16 * np.sin(x * 1.1 + 1), 2.45 * d_env(x) * (1 + .07 * np.sin(x * .8 + 2))
def d_surf(x, y, fine=False):
    "the dune: a long hollow back on the windward side (+y), a straight slip face down the lee (-y)"
    yc, H = d_crest(x); d = y - yc; Ww = 1.2 + 2.3 * d_env(x); Ws = .15 + 1.55 * H; up = np.clip(1 - d / Ww, 0, 1); a = H * (up ** 1.7 * .75 + up * up * (3 - 2 * up) * .25); s = np.clip(1 + d / Ws, 0, 1); b = H * (s * .93 + .07 * s ** 3)
    b = np.where(s < .14, H * .14 * (s / .14) ** 1.6 * .95, b); z = np.where(d > 0, a, b); edge = np.maximum(sst(.75, 1.2, d / Ww), sst(.85, 1.25, -d / Ws)); edge = np.maximum(edge, sst(DX * .92, DX * 1.05, np.abs(x + .3))); z = z - .10 - .9 * edge
    if fine:
        w = fb(np.stack([x, y, x * 0], -1), .5, 3, 2); r = np.abs(np.sin((d * 4.6 + .35 * x + 2.6 * w) * 2.2)) ** .75; z = z + .026 * (1 - r) * np.where(d > 0, 1, .15) * (1 - edge) * sst(0, .25, np.abs(d)); z = z + .03 * fb(np.stack([x, y, x * 0 + 5], -1), .8, 3, 4)
        z = z - np.where(d < 0, .05 * sst(.0, .5, fb(np.stack([x * 1.6, y * .25, x * 0 + 3], -1), 1, 3, 6)) * (1 - edge), 0)      # small slides down the slip face
    return z
D_TIPS = [(-5.4, .20, .38), (-4.0, .26, .75), (-3.1, .18, .42), (-1.35, .30, 1.0), (-.55, .2, .55), (1.1, .26, .82), (2.75, .34, 1.05), (3.6, .2, .5), (4.9, .24, .5)]      # drips off the lip: (x, how wide, how long)
def dune_glass(x, v, fine=False):
    "the fused crest: from a ragged hem on the windward back, over the crest, thrown forward and curled down like a breaking wave"
    e = d_env(x); hem = .75 + 1.35 * e * (1 + .35 * np.sin(x * 1.7) + .22 * np.sin(x * 3.9 + 1)); yc, H = d_crest(x); lip = (.30 + 1.05 * e) * (1 + .10 * np.sin(x * .95 + .6) + .03 * np.sin(x * 2.9 + 2)); drip = np.zeros(len(x))
    for c, w, k in D_TIPS: drip = np.maximum(drip, k * np.exp(-(np.abs(x - c) / w) ** 2))
    drip = (drip + .10 * (1 + np.sin(x * 5.1))) * e; va = .42; out = np.zeros((len(x), len(v), 3)); t = np.zeros((len(x), len(v))); fs = np.linspace(0, 1, 80); th0 = np.radians(24); lift = .55
    A = th0 + np.radians(26) * sst(0, .3, fs) - np.radians(158) * sst(.18, 1.02, fs) ** 1.15; ya = np.concatenate([[0], np.cumsum((np.cos(A)[1:] + np.cos(A)[:-1]) / 2)]) / 79; za = np.concatenate([[0], np.cumsum((np.sin(A)[1:] + np.sin(A)[:-1]) / 2)]) / 79
    for j, q in enumerate(v):
        if q <= va: k = q / va; d = hem * (1 - k) + lift * .5 * k * e; y = yc + d; out[:, j] = np.stack([x, y, d_surf(x, y) + .05 * sst(0, .3, np.full(len(x), k)) - .06 * (1 - k) ** 4], 1); t[:, j] = .03 + .20 * k * (.4 + .6 * e)
        else: k = (q - va) / (1 - va); L = lip * 1.85; g = drip * sst(.62, 1, np.full(len(x), k)); y0 = yc + lift * .5 * e; out[:, j] = np.stack([x + .10 * k * np.sin(x * 2.1), y0 - L * np.interp(k, fs, ya) - .12 * g, d_surf(x, y0) + .05 + L * np.interp(k, fs, za) - g], 1); t[:, j] = (.23 * (1 - k) ** .8 + .035) * (.4 + .6 * e) * min(1, (1 - k) / .04 + .15) ** .5
    if fine:
        X, Vv = np.meshgrid(x, v, indexing='ij'); N = sk.unit(np.cross(np.gradient(out, axis=0), np.gradient(out, axis=1))); w = fb(np.stack([X * .8, Vv * 3, X * 0], -1), 1, 3, 3); fl = sst(.40, .62, Vv); rp = np.abs(np.sin(Vv * 40 + 4 * w + .5 * X)) ** .8
        out = out + N * ((1 - fl) * .016 * (rp - .5) + fl * (.016 * np.sin(X * 4 + 5 * w + Vv * 2) + .008 * np.sin(Vv * 30 + 5 * w + X * .6)) * np.minimum(1, (1 - Vv) / .05))[..., None]; t = t * (1 + .08 * np.sin(X * 3.1 + 5 * w) * fl)
    return out, t
def glassdune():
    bk.start(6); m = glass_mat(.20); S = sand_mat(); lo = Low(); G = Glass(m, lo); r = .030 if PRE else .019
    P, I = heap(lambda X, Y: d_surf(X, Y, True), (-8.25, 7.85), (-4.6, 3.8), (int(15.8 / r / 1.5), int(7.9 / r / 1.5))); hi = [bk.grid(P, I, 'dune', S)]
    xs = np.linspace(-8.1, 7.7, 21); X, V_ = np.meshgrid(xs, [-1.28, -1.03, -.86, -.45, -.04, .0, .3, .62, .92, 1.2], indexing='ij'); yc, H = d_crest(X); Y = np.clip(yc + np.where(V_ < 0, V_ * (.15 + 1.55 * H), V_ * (1.2 + 2.3 * d_env(X))), -4.45, 3.65); P = np.stack([X, Y, d_surf(X, Y)], -1); lo.add(P.reshape(-1, 3), quads(21, 10))
    x = np.linspace(-6.7, 6.3, int(13 / r)); v = np.linspace(0, 1, int(5.2 / r)); P, t = dune_glass(x, v, True); Q, I = skin(P, t); o = bk.grid(Q, outward(Q, I), 'crest', m); Xx, Vv = [np.concatenate([a.ravel()] * 2) for a in np.meshgrid(x, v, indexing='ij')]
    w = fb(np.stack([Xx * .35, Vv * .8, Xx * 0], -1), 1, 3, 9); c = lerp(SEA, AMBER, sst(.0, .45, w + .22 * np.sin(Xx * .42 + .8))[:, None]); c = lerp(c, SMOKE, sst(.10, .35, fb(np.stack([Xx * .4, Vv, Xx * 0 + 4], -1), 1, 3, 2))[:, None] * .4); st = fb(np.stack([Xx * 3.2, Vv * 1.2, Xx * 0], -1), 1, 4, 5); c = c * (1 + .28 * st[:, None]); c = lerp(c, np.array([.80, .97, .88]), .35 * sst(.80, 1, Vv)[:, None])
    paint(o, np.clip(c, 0, 1), sandy=np.maximum(sst(.13, .02, Vv + .09 * w), .40 * sst(.25, .60, fb(np.stack([Xx * .9, Vv * 3, Xx * 0 + 8], -1), 1, 4, 3)) * sst(.45, .2, Vv))); hi.append(o)
    cx = sorted([c + w * k for c, w, _ in D_TIPS for k in (-1.3, -.5, 0, .5, 1.3)] + [-6.7, 6.3]); cx = sorted(cx + [a + (b - a) * j / n for a, b in zip(cx[:-1], cx[1:]) for n in [int((b - a) / .42) + 1] for j in range(1, n)]); cx = [cx[0]] + [b for a, b in zip(cx[:-1], cx[1:]) if b - a > .05]; P, t = dune_glass(np.array(cx), np.array([0, .21, .42, .54, .66, .77, .88, 1.0])); Q, I = skin(P, t); lo.add(Q, outward(Q, I))
    for i, (px, py, h, a, w, c) in enumerate([(-6.3, -.1, 1.5, -2.5, .72, SEA), (-6.9, .5, .95, -2.9, .52, SMOKE), (6.0, .3, 1.45, -.9, .74, AMBER), (6.6, -.1, .9, -.4, .5, SEA), (-3.0, -3.3, .8, -1.9, .5, AMBER), (2.6, -3.6, 1.05, -1.2, .6, SEA)]):      # blades of it at the ends and out of the lee
        dx, dy = math.cos(a), math.sin(a); z = float(d_surf(np.array([px]), np.array([py]))[0]); P = [(px, py, z - .35), (px + dx * .12 * h, py + dy * .12 * h, z + h * .35), (px + dx * .30 * h, py + dy * .30 * h, z + h * .7), (px + dx * .52 * h, py + dy * .52 * h, z + h)]
        G.blade(P, w, .06 + .05 * h, c, None, nl=(6, 2), side=(-dy, dx, 0), twist=.2, belly=.36, camber=.14, seed=80 + i, tip=1.2, end=.25, skew=.9 * (-1) ** i, serr=.1, z0=z, res=.02)
    for i, (px, py, s, tu, ti, c) in enumerate([(-4.4, -3.2, .5, .5, .5, SEA), (-1.4, -3.9, .42, 2.2, .3, AMBER), (.4, -3.85, .55, 4, .7, SEA), (4.3, -3.2, .5, 1, .4, SMOKE), (1.6, -4.1, .3, 3, .2, AMBER)]):
        z = max(0., float(d_surf(np.array([px]), np.array([py]))[0])); at = (px, py, z + .04 + s * .2 * math.sin(ti)); P, I = shard(at, s, tu, ti, 60 + i, None); o = bk.grid(P, I, 'flake', m); paint(o, np.repeat([c], len(P), 0), sandy=sst(.08, .0, P[:, 2] - z)); hi.append(o); lo.add(*shard(at, s, tu, ti, 60 + i, None, True))
    bake('glassdune', hi + G.hi, near=lo.make(), far=400, atlas=1024, cage=.12, crease=62, det=('frozen_waterfall_ice', 1.2), ao_reach=2.2, q=(80, 66, 68, 58), crystal=GLASS)
GLASS = dict(clear=.90, dens=2.1, ior=.34, gnd=[.25, .195, .12], inner=.30, spec=3.6, glow=.50, glowTint=1.0, vary=1, grain=.06)
ICE = dict(clear=.50, dens=1.0, ior=.2, gnd=[.30, .33, .41], inner=.8, spec=1.1, glow=.50, vary=0, grain=.35)

# ---------------------------------------------------------------- ice: broken glacier blocks, snow lying on them, icicles
def chunk(w, d, h, at, yaw=0., lean=(0, 0), seed=1, sink=1.0, top=(.25, .75), sides=6, cut=(.66, .95), front=None):
    "one broken block: a box cut by fracture planes (steep ones round it, slanting ones on top). at = middle of its foot; front: a side held near-sheer (azimuth)"
    R = np.random.default_rng(seed); bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); H = h + sink; bmesh.ops.scale(bm, vec=(w, d, H), verts=bm.verts); bmesh.ops.translate(bm, vec=(0, 0, H / 2 - sink), verts=bm.verts)
    def sl(co, no): bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=co, plane_no=no, clear_outer=True); e = [e for e in bm.edges if e.is_boundary]; bmesh.ops.holes_fill(bm, edges=e) if e else None
    for i in range(sides):
        a = 2 * np.pi * (i + R.uniform(-.35, .35)) / sides + .4; n = Vector((math.cos(a), math.sin(a), R.uniform(-.16, .26))); r = 1 / math.hypot(math.cos(a) / (w / 2), math.sin(a) / (d / 2)) * R.uniform(*cut) * 1.12; sl(Vector((n.x * r, n.y * r, h * R.uniform(.25, .75))), n)
    for i in range(3): a = R.uniform(0, 2 * np.pi); t = math.tan(R.uniform(*top)); n = Vector((math.cos(a) * t, math.sin(a) * t, 1)).normalized(); sl(Vector((R.uniform(-.2, .2) * w, R.uniform(-.2, .2) * d, h * (1 - .10 * i * R.uniform(.3, 1)))), n)
    for i in range(3):      # shallow spalls: a corner gone here and there
        a = R.uniform(0, 2 * np.pi); n = Vector((math.cos(a), math.sin(a), R.uniform(-.5, .9))).normalized(); sl(Vector((math.cos(a) * w * .40, math.sin(a) * d * .40, h * R.uniform(.35, .95))), n)
    me = bpy.data.meshes.new('chunk'); bmesh.ops.triangulate(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); o = bk.link(bpy.data.objects.new('chunk', me)); M = Matrix.Translation(at) @ Matrix.Rotation(lean[0], 4, 'Y') @ Matrix.Rotation(lean[1], 4, 'X') @ Matrix.Rotation(yaw, 4, 'Z'); me.transform(M); return o
def ice_mat(thin=.7):
    m = bk.Mat('ice'); c = m.attr('col'); sn = m.N('ShaderNodeSeparateXYZ'); m.put(sn.inputs[0], m.attr('snow')); ph = m.grey(m.photo('shared_ice', 2.3, random=False)); f = m.grey(m.photo('frozen_waterfall_ice', 2.9, random=False)); g = m.step(m.math('ADD', m.math('MULTIPLY', ph, .6), m.math('MULTIPLY', f, .5)), .08, .55)
    c = m.mul(c, m.mix((.66, .74, .82), (1.28, 1.20, 1.14), g)); c = m.mix(c, (.60, .68, .74), m.math('MULTIPLY', m.edge(.515, .60), .75)); c = m.mix(c, (.02, .10, .27), m.math('MULTIPLY', m.edge(.485, .40), .80)); s, sh = snow_col(m)
    k = m.step(m.math('ADD', sn.outputs[0], m.math('MULTIPLY', m.math('SUBTRACT', m.noise(.16), .5), .8)), .40, .62); return m.done(m.mix(c, s, k), mask=mask2(m, k, thin_node(m, thin, samples=8)), height=ph, bump=.003)
def snow_col(m):
    g = m.grey(m.photo('shared_snow', 1.6, random=False)); g2 = m.grey(m.photo('map_snow', 4.0, random=False)); k = m.step(m.math('ADD', m.math('MULTIPLY', g, .5), m.math('MULTIPLY', g2, .6)), .12, .60); c = m.mix((.255, .285, .365), (.335, .365, .445), k); z = m.N('ShaderNodeSeparateXYZ'); m.put(z.inputs[0], m.geo.outputs['Normal'])
    c = m.mix(c, (.16, .22, .36), m.math('MULTIPLY', m.step(z.outputs[2], .70, .05), .42)); return m.mix(c, (.13, .19, .33), m.math('MULTIPLY', m.edge(.45, .34), .40)), g
def snow_mat(): m = bk.Mat('snow'); c, g = snow_col(m); return m.done(c, mask=mask2(m, 1.0, 0.0), height=g, bump=.012)
ICE_C, ICE_D, ICE_W = np.array([.20, .42, .55]), np.array([.03, .15, .34]), np.array([.48, .62, .72])
def glacier(objs, mat, voxel, seed=1, snow_low=.35, tilt=(.12, .06), sheer=1.0, dark=None):
    "blocks made one piece of old ice: scalloped, layered, split by deep blue cracks and white fracture planes; painted by the point"
    o = bk.join(objs) if len(objs) > 1 else objs[0]; bk.remesh(o, voxel * (2.1 if PRE else 1)); P, N = bk.points(o).astype(float), bk.normals(o).astype(float); side = 1 - sst(.55, .85, np.abs(N[:, 2]))
    wob = fb(P, .35, 3, seed)[:, None] * .5; Q = P + wob; d1, d2, cid = sk.cells(Q * [1, 1, .62], 1 / 2.3, seed); big = d2 - d1; e1, e2, sid = sk.cells(Q + 7, 1 / .8, seed + 3); small = e2 - e1; f1, _, _ = sk.cells(P * [1, 1, .8], 1 / .36, seed + 5)
    z = P[:, 2] + tilt[0] * P[:, 0] + tilt[1] * P[:, 1] + .35 * fb(P, .16, 3, seed + 2); lay = z / .60 + 1.3 * n1(z * .55, seed); li = np.floor(lay); lf = lay - li; h01 = np.random.default_rng(seed).random(400)[(li.astype(int) + 100) % 400]; le = np.minimum(1, np.minimum(lf, 1 - lf) / .14)
    cm = sst(.08, .34, fb(P, .28, 3, seed + 9)); crack = np.exp(-(big / .016) ** 2) * cm; hair = np.exp(-(small / .035) ** 2) * sst(.05, .30, fb(P, .5, 2, seed + 4))
    # each big cell stands a little in or out of its neighbour (clean fracture steps), the face between them scalloped and layered
    H = (cid - .5) * .26 * sst(0, .03, big) * side + (sid - .5) * .09 * sst(0, .03, small) * side - .09 * crack - .012 * hair + side * (.030 * np.minimum(f1, .7) ** 2 * 2 + .022 * (h01 - .5) * le) + .03 * fb(P, .9, 4, seed + 1) + .004 * fb(P, 5, 3, seed)
    bk.move(o, P + N * H[:, None]); N2 = bk.normals(o).astype(float); P = bk.points(o)
    c = np.repeat(ICE_C[None], len(P), 0) * (1 + .30 * fb(P, .4, 4, seed + 6))[:, None]; c = lerp(c, ICE_W[None], (.55 * sst(.62, .80, h01) * le * sst(-.35, .25, fb(P * [.5, .5, 1.5], .5, 3, seed + 13)) + .06)[:, None]); c = lerp(c, ICE_D[None], (.60 * sst(.30, .16, h01) * le * sst(-.3, .3, fb(P * [.5, .5, 1.5], .5, 3, seed + 14)))[:, None]); c = lerp(c, ICE_W[None], (.8 * hair)[:, None]); c = lerp(c, ICE_D[None], (np.maximum(.75 * np.exp(-(big / .024) ** 2) * cm, .30 * np.exp(-(big / .22) ** 2) * cm))[:, None])
    bub = sst(.30, .5, fb(P, 9, 2, seed + 8)) * sst(.0, .3, fb(P, .6, 2, seed + 11)); c = lerp(c, ICE_W[None], .45 * bub[:, None]); c = c * lerp(1, .72, sst(3.0, -1.0, P[:, 2]))[:, None]
    if dark is not None: k = sst(dark[0], dark[1], P[:, 2]); c = lerp(c, np.array([.004, .03, .095])[None], .92 * k[:, None])
    s = sst(.47, .70, N2[:, 2] + .20 * fb(P, 1.1, 3, 21)); s = np.maximum(s, .85 * sst(snow_low + .5, snow_low - .3, P[:, 2] + .5 * fb(P, .8, 3, 23)) * (dark is None)); s = s * (1 - sst(.02, .1, crack))
    o.data.materials.clear(); o.data.materials.append(mat); paint(o, np.clip(c, 0, 1), snow=s); return o
def solid(X, Y, top, bot, M):
    "a closed lump over the cells M of a grid, between bot and top"
    n = X.size; idx = np.arange(n).reshape(X.shape); a, b, c, d = idx[:-1, :-1], idx[1:, :-1], idx[1:, 1:], idx[:-1, 1:]; C = M[:-1, :-1] & M[1:, :-1] & M[1:, 1:] & M[:-1, 1:]; Q = np.stack([a[C], b[C], c[C], d[C]], 1); F_ = [Q, Q[:, ::-1] + n]; from collections import Counter
    E = np.concatenate([Q[:, [0, 1]], Q[:, [1, 2]], Q[:, [2, 3]], Q[:, [3, 0]]]); key = E[:, 0].astype(np.int64) * n + E[:, 1]; rev = E[:, 1].astype(np.int64) * n + E[:, 0]; B = E[~np.isin(key, rev)]; F_.append(np.stack([B[:, 1], B[:, 0], B[:, 0] + n, B[:, 1] + n], 1)); I = np.concatenate(F_)
    P = np.concatenate([np.stack([X, Y, top], -1).reshape(-1, 3), np.stack([X, Y, bot], -1).reshape(-1, 3)]); u, inv = np.unique(I, return_inverse=True); return P[u], inv.reshape(I.shape), B
def caps(o, res=.05, T=.34, wind=(1, .3), zmin=.8, over=.10, seed=3, mat=None, up=.50):
    "wind-packed snow on every ledge flat enough to hold it: thick and rounded, thin on the side the wind scours, a small lip over the lee edge. -> object, [(x, y, z) along its edges above a drop]"
    from mathutils.bvhtree import BVHTree
    P = bk.points(o); lo_, hi_ = P.min(0) - .3, P.max(0) + .3; r = res * (1.6 if PRE else 1); x = np.arange(lo_[0], hi_[0], r); y = np.arange(lo_[1], hi_[1], r); t = BVHTree.FromObject(o, bpy.context.evaluated_depsgraph_get()); Z = np.full((len(x), len(y)), -9.); U = np.zeros_like(Z); dn = Vector((0, 0, -1)); top = float(hi_[2]) + 1
    for i, a in enumerate(x):
        for j, b in enumerate(y):
            h = t.ray_cast(Vector((a, b, top)), dn)
            if h[0] is not None: Z[i, j] = h[0].z; U[i, j] = h[1].z
    X, Y = np.meshgrid(x, y, indexing='ij'); Zm = ndi.median_filter(Z, 5); jump = ndi.maximum_filter(Zm, 3) - ndi.minimum_filter(Zm, 3); M = (Zm > zmin) & (ndi.uniform_filter(U, 5) > up) & (jump < r * 2.6); M0 = M.copy(); M = ndi.binary_opening(ndi.binary_fill_holes(M), iterations=3); lab, k = ndi.label(M); sz = ndi.sum(M, lab, range(1, k + 1)) * r * r; M = np.isin(lab, 1 + np.where(np.asarray(sz) > .30)[0])
    w = np.asarray(wind, float) / np.hypot(*wind); dd = ndi.distance_transform_edt(M) * r; k = max(1, int(round(over / r))); M0 &= M; j = ndi.distance_transform_edt(~M0, return_distances=False, return_indices=True); D = ndi.binary_dilation(M, iterations=k); Zn = np.where(M0, Zm, Zm[j[0], j[1]]); D &= (Zm < Zn + .1); D &= (ndi.maximum_filter(Zn, 5) - ndi.minimum_filter(Zn, 5) < .45)      # (never one sheet of snow hung between two ledges)
    d = ndi.distance_transform_edt(D) * r; e = np.clip(d / .30, 0, 1); shape = np.sqrt(np.clip(1 - (1 - e) ** 2, 0, 1)); q = np.stack([X, Y, X * 0], -1); g = np.gradient(ndi.gaussian_filter(np.where(D, 1., 0.), 8 / (1.6 if PRE else 1))); lee = np.clip((g[0] * w[0] + g[1] * w[1]) / (np.abs(np.hypot(g[0], g[1])).max() + 1e-6), -1, 1)      # + on the side the wind meets
    th = T * shape * (1 - .55 * np.clip(lee, 0, 1) + .35 * np.clip(-lee, 0, 1)) * (.75 + .6 * fb(q, .7, 3, seed)); Zs = ndi.gaussian_filter(Zn, 1.5); tp = Zs + th + .02; tp += .012 * np.sin((X * w[0] + Y * w[1]) * 24 + 4 * fb(q, 1.2, 2, 5)) * sst(.1, .3, d); bt = np.where(M0, Zs - .18, Zs - .05 - .10 * e)
    P, I, B = solid(X, Y, tp, bt, D); s = bk.grid(P, I, 'snow', mat); lk = D & ~ndi.binary_erosion(D); ed = [(X[i, j], Y[i, j], Zs[i, j] - .03) for i, j in zip(*np.where(lk)) if ndi_drop(Zm, i, j, k + 3) > .9]; bk.log('  snow caps', len(I) * 2, 'triangles, edge points', len(ed)); return s, ed
def ndi_drop(Z, i, j, k): a = Z[max(0, i - k):i + k + 1, max(0, j - k):j + k + 1]; return Z[i, j] - a.min() if Z[i, j] > 0 else a.max() - max(a.min(), 0)
def icicle(at, L, r, seed, mat, n=7, lean=(0, 0)):
    R = np.random.default_rng(seed); th, tl = [], []
    def cone(rings, sides, fine):
        t = np.linspace(0, 1, rings); a = np.linspace(0, 2 * np.pi, sides, endpoint=False); q = r * (1 - t) ** .8 * (1 + .25 * np.exp(-t * 12)) + .004; q = q * (1 + (.16 * np.sin(t * L * 38 + seed) * (1 - t) if fine else 0)); P = np.stack([at[0] + lean[0] * t[:, None] * L + np.cos(a)[None] * q[:, None], at[1] + lean[1] * t[:, None] * L + np.sin(a)[None] * q[:, None], np.broadcast_to(at[2] + .06 - t[:, None] * L, (rings, sides))], -1).reshape(-1, 3)
        I = [(i * sides + k, (i + 1) * sides + k, (i + 1) * sides + (k + 1) % sides, i * sides + (k + 1) % sides) for i in range(rings - 1) for k in range(sides)] + [tuple(range(sides)), tuple((rings - 1) * sides + k for k in range(sides))[::-1]]; return P, outward(P, I)
    P, I = cone(60, 18, True); o = bk.obj(P, I, mat=mat); t = np.repeat(np.linspace(0, 1, 60), 18); paint(o, lerp(np.array([.42, .58, .68])[None], np.array([.20, .46, .64])[None], sst(0, .5, t)[:, None]), snow=np.zeros(len(P))); return o, cone(3, 4 if r > .05 else 3, False)
def pick_edges(ed, n, seed, gap=.45, want=None):
    R = np.random.default_rng(seed); out = []; ed = [e for e in ed if want is None or want(e)]
    for i in R.permutation(len(ed)):
        if all((ed[i][0] - q[0]) ** 2 + (ed[i][1] - q[1]) ** 2 > (gap * R.uniform(.4, 1.6)) ** 2 for q in out): out.append(ed[i])
        if len(out) >= n: break
    return out
def ice_piece(name, blocks, rubble, tris, far, voxel, T=.34, icicles=16, extra=None, seed=1, wind=(1, .3), cage=.12, want=None, atlas=1024, **gk):
    im, sm = ice_mat(), snow_mat(); hi = [glacier([chunk(**b) for b in blocks], im, voxel, seed, **gk)]; s, ed = caps(hi[0], T=T, wind=wind, mat=sm); hi.append(s)
    if rubble: hi.append(glacier([chunk(**b) for b in rubble], im, voxel * .8, seed + 1, snow_low=.05))
    if extra: hi += extra(im, sm)
    near = bk.low_from(hi, tris, voxel=.055 if not PRE else .08); lo = Low(); v, f = bk.mesh_arrays(near); lo.add(v, f)
    R = np.random.default_rng(seed + 5)
    for i, e in enumerate(pick_edges(ed, icicles, seed + 6, want=want)): L = .35 + 1.5 * R.random() ** 1.8; o, c = icicle(e, L, .035 + .045 * L ** .7 * R.uniform(.8, 1.2), i, im); hi.append(o); lo.add(*c)
    bake(name, hi, near=lo.make(), far=far, atlas=atlas, cage=cage, crease=48, det=('shared_ice', 1.3), ao_reach=2.6, q=(76, 60, 64, 55), crystal=ICE, stretch=1.14 if name == 'iceblock' else 1.0)      # (the border's blocks as tall as the old ones)
def B_(x, y, w, d, h, seed, yaw=0., lean=(0, 0), z=0., **k): return dict(w=w, d=d, h=h, at=(x, y, z), yaw=yaw, lean=lean, seed=seed, **k)
def iceblock():
    bk.start(11)
    ice_piece('iceblock', [B_(.2, .1, 4.0, 3.6, 8.1, 3, .3, (.07, -.05), sink=3.1), B_(-2.7, .5, 3.7, 3.2, 5.9, 4, -.3, (-.10, .05), sink=3.1), B_(3.1, -.3, 3.4, 3.2, 6.9, 5, .8, (.16, .04), sink=3.1), B_(1.9, 2.3, 3.8, 2.6, 5.0, 6, .1, (.02, -.12), sink=3.1), B_(-1.3, -1.9, 3.0, 2.3, 3.3, 7, .5, (-.05, .16), sink=3.1),
        B_(5.2, .9, 2.8, 3.0, 3.9, 8, .2, (.12, 0), sink=3.1), B_(-4.3, -.6, 2.2, 2.5, 3.1, 9, .9, (-.16, .06), sink=3.1), B_(2.0, -2.4, 1.5, 1.3, 3.6, 10, .4, (.62, .25), sink=1.6), B_(-1.5, 2.6, 2.8, 2.0, 3.6, 12, .2, (-.1, -.14), sink=3.1)],
        [B_(-.1, -3.3, 1.1, .9, .75, 21, .4, (.3, .2), sink=.5), B_(4.3, -2.6, .9, .8, .6, 22, 1.2, (.2, -.3), sink=.5), B_(-3.4, -2.6, 1.3, 1.0, .85, 23, 2., (-.25, .2), sink=.5), B_(.8, 4.1, 1.2, 1.0, .8, 24, .7, (.2, -.2), sink=.5), B_(6.3, -.9, .8, .7, .5, 25, .2, (.1, .3), sink=.5)],
        2650, 460, .037, T=.36, icicles=18, seed=2)
def curtain(x0, x1, y, ztop, L, n, seed, mat):
    "meltwater frozen as it fell: a sheet of fused icicles like organ pipes, bulging where it built up"
    R = np.random.default_rng(seed); O = []
    for i in range(n):
        u = (i + R.uniform(.1, .9)) / n; x = x0 + (x1 - x0) * u; l = L * (.45 + .55 * math.sin(math.pi * u) ** .6) * R.uniform(.7, 1.08); r = R.uniform(.13, .30); nn = 44; t = np.linspace(0, 1, nn); a = np.linspace(0, 2 * np.pi, 20, endpoint=False); q = r * (.55 + .75 * np.sin(np.pi * np.clip(t * .8 + .12, 0, 1)) ** .8) * (1 - t ** 5) ** .7 + .01; q = q * (1 + .10 * np.sin(t * l * 7 + i)); yy = y + .42 * t + .12 * R.uniform(-1, 1)
        P = np.stack([x + .05 * np.sin(t * 5 + i)[:, None] + np.cos(a)[None] * q[:, None], yy[:, None] + np.sin(a)[None] * q[:, None], np.broadcast_to((ztop - t * l)[:, None], (nn, 20))], -1).reshape(-1, 3); I = [(k * 20 + j, (k + 1) * 20 + j, (k + 1) * 20 + (j + 1) % 20, k * 20 + (j + 1) % 20) for k in range(nn - 1) for j in range(20)] + [tuple(range(20)), tuple((nn - 1) * 20 + j for j in range(20))[::-1]]; O.append(bk.obj(P, outward(P, I)))
    o = bk.join(O); bk.remesh(o, .05 if PRE else .032); P, N = bk.points(o).astype(float), bk.normals(o).astype(float); fl = fb(P * [1, 1, .12], 3.2, 3, seed); bk.move(o, P + N * (.009 * np.sin(P[:, 2] * 9 + 6 * fl) + .035 * fl)[:, None]); P = bk.points(o); k = fb(P * [1, 1, .10], 2.6, 4, seed + 2); c = lerp(np.array([.16, .40, .56])[None], np.array([.38, .54, .64])[None], sst(-.15, .35, k)[:, None]); c = lerp(c, ICE_D[None], .6 * sst(-.1, -.45, k)[:, None])
    o.data.materials.clear(); o.data.materials.append(mat); return paint(o, c, snow=.5 * sst(.6, .9, bk.normals(o)[:, 2]))
def icewall():
    bk.start(13)
    ice_piece('icewall', [B_(-5.1, .1, 4.6, 4.6, 7.1, 31, .08, (-.03, -.05), sink=3.1, sides=7), B_(-1.7, .3, 4.4, 4.9, 9.2, 32, -.10, (.02, -.06), sink=3.1, sides=7, cut=(.76, .96)), B_(1.9, .0, 4.6, 4.6, 8.2, 33, .14, (.03, -.03), sink=3.1, sides=7), B_(5.2, .2, 4.4, 4.8, 8.8, 34, -.12, (.05, -.05), sink=3.1, sides=7, cut=(.76, .96)),
        B_(-3.4, 1.6, 2.2, 2.2, 4.4, 35, .5, (-.10, -.16), sink=2.5), B_(3.7, 1.7, 2.6, 2.0, 5.3, 36, .3, (.10, -.12), sink=2.5), B_(.2, 2.0, 1.8, 1.4, 3.0, 37, .9, (-.05, -.24), sink=2.0), B_(-6.3, 1.4, 1.8, 1.9, 3.2, 38, .2, (-.12, -.1), sink=2.5)],
        [B_(-4.6, 2.9, 1.3, 1.0, .95, 41, .4, (.3, .2), sink=.4), B_(1.9, 3.0, 1.1, .9, .9, 42, 1.2, (.2, -.3), sink=.4), B_(5.9, 2.8, 1.0, .9, .7, 43, 2., (-.25, .2), sink=.4), B_(-1.7, 3.1, .8, .7, .55, 44, .7, (.2, -.2), sink=.4)],
        3900, 620, .046, T=.42, icicles=24, seed=4, wind=(.4, 1), want=lambda e: e[1] > .3, snow_low=.2, tilt=(.05, .03),
        extra=lambda im, sm: [curtain(-1.5, .9, 1.75, 6.9, 5.0, 11, 5, im), curtain(3.0, 4.6, 1.95, 7.2, 4.0, 7, 6, im), curtain(-5.6, -4.2, 2.0, 5.7, 3.2, 6, 7, im)])
def crevasse():
    bk.start(17); im, sm = ice_mat(), snow_mat(); r = .05 if PRE else .034; hi, lo = [], Low(); ed = []
    for s in (-1, 1):
        L = []
        for i, (x, w) in enumerate([(-5.6, 5.4), (-1.9, 5.0), (1.8, 5.2), (5.6, 5.6)]): L.append(chunk(w, 4.0, 9.0, (x, s * (4.75 + .25 * (-1) ** i), -9.2), (.10 if i % 2 else -.08) * s, (0, .02 * s), 50 + i + (s + 1) * 5, sink=.4, top=(.02, .10), sides=7, cut=(.80, .97)))
        for i, (x, h) in enumerate([(-4.0, 5.2), (.9, 3.8), (4.4, 6.2)]): L.append(chunk(2.4, 1.6, h, (x + s * .7, s * 3.0, -9.2), .4 * i, (0, .10 * s), 70 + i + (s + 1) * 5, sink=.4, top=(.2, .6)))
        hi.append(glacier(L, im, .056, 7 + s, tilt=(.04, 0), dark=(-1.6, -7.5), snow_low=-20))
    near = bk.low_from(hi, 1900, voxel=.075); lo.add(*bk.mesh_arrays(near))
    def mantle(x, v, s, fine):      # the snow on the lip: from under the snowfield behind, over, out past the edge and turned down
        n, k = len(x), len(v); X = np.repeat(x[:, None], k, 1); e = np.clip(1 - (np.abs(x - .1 * s) / 8.35) ** 6, 0, 1); q = np.stack([x, x * 0 + s * 3, x * 0], -1); inn = 2.10 + .45 * fb(q, .33, 3, 4) + .10 * np.sin(x * 2.3 + s); outr = 6.55 + .45 * fb(q, .3, 2, 9); e2 = np.clip(1 - (np.abs(x - .25 * s) / 8.5) ** 4, 0, 1); outr = lerp(inn + 1.5, outr + .35 * np.sin(x * 1.3 + 2 * s), sst(0, .75, e2)); inn = inn + .55 * (1 - sst(0, .5, e2)); D = lerp(outr[:, None], inn[:, None], v[None] ** .9)
        H = .30 + .14 * fb(np.stack([X, D * s, X * 0], -1), .35, 3, 5); z = H * sst(0, .34, v)[None] - 1.5 * (1 - v[None] / .16).clip(0, 1) ** 1.2 - 1.8 * (1 - sst(0, .55, e2))[:, None] ** 1.5 - .34 * sst(.86, 1, v)[None] ** 1.5; th = (.16 + .30 * sst(1.0, .72, v)[None]) * np.ones_like(X) * np.minimum(1, (1 - v) / .03 + .25)[None] ** .5
        if fine: w = fb(np.stack([X, D * s, X * 0], -1), .7, 3, 6); u = X * 2.4 + .8 * D * s + 2.2 * w; f = u - np.floor(u); z = z + .045 * np.where(f < .22, f / .22, (1 - f) / .78) * sst(-.1, .25, w) * sst(1, .9, v)[None] + .010 * np.sin(X * 20 + 6 * w) + .012 * fb(np.stack([X, D * s, X * 0], -1), 3, 3, 2)
        P = np.stack([X, s * D, z - th / 2], -1); return skin(P, th)
    def bridge(u, a, fine):         # wind-packed snow sagging from lip to lip: its top on the game's own walking slab
        C = sk.spline(np.array([(2.0, 3.75, .30), (2.2, 1.5, -.22), (2.4, -.2, -.47), (2.6, -1.7, -.25), (2.8, -3.75, .30)]), 200); uu = np.linspace(0, 1, 200); c = np.stack([np.interp(u, uu, C[:, i]) for i in range(3)], 1); w = 1.02 + .55 * np.abs(u - .5) * 2 ** 1.0; h = .75 + 1.5 * np.abs(2 * u - 1) ** 2; ca, sa = np.cos(a), np.sin(a); prof = np.where(sa > 0, .16 * np.abs(sa) ** .8, -1.0 * np.abs(sa) ** .9)
        P = c[:, None] + np.stack([np.sign(ca) * np.abs(ca) ** .7 * np.ones((len(u), 1)) * w[:, None], ca * 0 * np.ones((len(u), 1)), np.where(sa > 0, prof[None], prof[None] * h[:, None]) - .10], -1)
        if fine: q = fb(P, 1.3, 4, 8); P = P + np.stack([np.sign(ca) * .10 * q, q * 0, .05 * q - (sa < 0) * .16 * np.abs(q)], -1)
        n = len(a); I = [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(len(u) - 1) for j in range(n)]; return P.reshape(-1, 3), outward(P.reshape(-1, 3), np.array(I))
    vl = np.array([0, .10, .18, .34, .56, .78, .91, 1.]); xl = np.array([-8.3, -7.7, -6.6, -5.3, -4.0, -2.7, -1.4, -.1, 1.2, 2.5, 3.8, 5.1, 6.4, 7.6, 8.4])
    for s in (-1, 1):
        P, I = mantle(np.arange(-8.3, 8.42, r), np.linspace(0, 1, int(4.8 / r)), s, True); hi.append(bk.grid(P, outward(P, I), 'mantle', sm)); P, I = mantle(xl, vl, s, False); lo.add(P, outward(P, I)); R = np.random.default_rng(4 + s)
        for i in range(13):
            x = -6.9 + i * 1.13 + R.uniform(-.4, .4); y = s * (2.30 + .45 * float(fb(np.array([[x, s * 3., 0]]), .33, 3, 4)[0]) + .10 * math.sin(x * 2.3 + s)); L = .5 + 1.7 * R.random() ** 1.6; o, c = icicle((x, y, -.30), L, .05 + .05 * L ** .7, i, im); hi.append(o); lo.add(*c)
    P, I = bridge(np.linspace(0, 1, int(8 / r)), np.linspace(0, 2 * np.pi, int(5.5 / r), endpoint=False), True); hi.append(bk.grid(P, I, 'bridge', sm)); P, I = bridge(np.linspace(0, 1, 11), np.array([0, .55, np.pi / 2, np.pi - .55, np.pi, np.pi + .7, 1.5 * np.pi, 2 * np.pi - .7]), False); lo.add(P, I)
    bake('crevasse', hi, near=lo.make(), far=520, atlas=1024, cage=.14, crease=50, det=('shared_ice', 1.3), ao_reach=2.6, q=(76, 60, 64, 55), crystal=ICE)
def snowdrift():
    bk.start(19); sm = snow_mat(); lo = Low()
    def env(x): return np.clip(np.where(x < -1.2, 1 - ((-1.2 - x) / 2.75) ** 2, 1 - ((x + 1.2) / 7.6) ** 1.35), 0, 1)
    def crest(x): return .25 + .32 * np.sin(x * .55 + .3) + .10 * np.sin(x * 1.7), .98 * env(x) ** .9 * (1 + .06 * np.sin(x * 1.3))
    def surf(x, y, fine):           # +y: the hollow, soft lee under a sharp crest; -y: the long scoured back
        yc, H = crest(x); d = y - yc; Wb = .14 + 1.50 * env(x) ** .6; Wl = .12 + 1.58 * env(x) ** .6; b = np.clip(1 + d / Wb, 0, 1); a = np.clip(1 - d / Wl, 0, 1); z = np.where(d < 0, H * (b * b * (3 - 2 * b) * .55 + .45 * b ** .8), H * (.30 * a ** 1.1 + .70 * a ** 3.0)); g = np.maximum(sst(.70, 1.35, -d / Wb), sst(.72, 1.4, d / Wl)); g = np.maximum(g, 1 - sst(0, .30, env(x))); z = z - .10 * g - .70 * g ** 2 + .10 * (1 - g) * 0
        if fine:
            q = np.stack([x, y, x * 0], -1); w = fb(q, .8, 3, 3); u = x * 2.1 + .8 * y + 2.4 * w; f = u - np.floor(u); sa = np.where(f < .2, f / .2, ((1 - f) / .8) ** 1.3); back = sst(.15, -.25, d); z = z + (.060 * sa * sst(-.15, .25, fb(q, .5, 2, 7)) * back + .010 * np.sin(x * 34 + 7 * w) * (.35 + .65 * back) + .012 * fb(q, 2.4, 4, 5)) * (1 - g) * sst(0, .3, H)
        return z
    r = .024 if PRE else .0095; x = np.arange(-4.15, 6.5, r); y = np.arange(-1.75, 2.2, r); X, Y = np.meshgrid(x, y, indexing='ij'); hi = [bk.grid(np.stack([X, Y, surf(X, Y, True)], -1).reshape(-1, 3), quads(len(x), len(y)), 'drift', sm)]
    xl = np.concatenate([np.linspace(-4.1, -1.2, 11), np.linspace(-.85, 6.45, 23)]); dl = np.array([-1.5, -1.0, -.68, -.34, -.09, 0, .10, .32, .68, 1.0, 1.5]); XX, DD = np.meshgrid(xl, dl, indexing='ij'); yc, H = crest(XX); YY = np.clip(yc + np.where(DD < 0, DD * (.14 + 1.50 * env(XX) ** .6), DD * (.12 + 1.58 * env(XX) ** .6)), -1.72, 2.17); lo.add(np.stack([XX, YY, surf(XX, YY, False)], -1).reshape(-1, 3), quads(len(xl), len(dl)))
    # the rock that broke the wind, rimed on the windward side
    m = bk.Mat('rock'); ph = m.grey(m.photo('shared_rock_cliff', 1.4)); c = m.mix((.10, .10, .11), (.27, .265, .27), m.step(ph, .05, .45)); s, _ = snow_col(m); nx = m.N('ShaderNodeSeparateXYZ'); m.put(nx.inputs[0], m.geo.outputs['Normal']); k = m.math('MAXIMUM', m.up(.10, .55, .25, .25), m.math('MULTIPLY', m.step(nx.outputs[0], -.35, -.85), m.step(m.noise(.14), .38, .56))); rm = m.done(m.mix(c, s, k), mask=mask2(m, 1.0, 0.0), height=ph, bump=.015)
    o = chunk(1.3, 1.05, .72, (-3.2, .15, 0), .5, (.12, -.1), 6, sink=.6, top=(.2, .6)); bk.remesh(o, .02 if not PRE else .04); bk.rough(o, (.6, .10, 'fbm'), (.35, .05, 'chip'), (.1, .012, 'ridge')); o.data.materials.clear(); o.data.materials.append(rm); hi.append(o); k = bk.low_from([o], 170, voxel=.035); lo.add(*bk.mesh_arrays(k))
    bake('snowdrift', hi, near=lo.make(), far=300, atlas=1024, cage=.10, crease=70, det=('shared_snow', 1.2), ao_reach=.7, q=(80, 66, 66, 50))

if __name__ == '__main__':
    for p in [a for a in sys.argv[1:] if not a.startswith('--')]: globals()[p]()
