"""Helpers for the shells, whale and insects family (not a creature): shapes given by a function, crystals, flat outlines, finding the skin."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import sculptkit as sk
from sculptkit import *
# ---- a third kind of shape: 'fn', any distance function f(P) -> metres (minus inside), with its box lo..hi
_e, _a, _d, _o = sk._eval, sk._aabb, sk._dist_pts, sk._open
def _eval(o, X, Y, Z):
    if o['t'] != 'fn': return _e(o, X, Y, Z)
    out = np.empty((len(X), len(Y), len(Z)), F); y, z = np.meshgrid(Y, Z, indexing='ij'); yz = np.stack([y.ravel(), z.ravel()], 1); n = max(1, int(6e5 // max(1, len(yz))))
    for i in range(0, len(X), n):
        x = X[i:i + n]; P = np.empty((len(x) * len(yz), 3)); P[:, 0] = np.repeat(x, len(yz)); P[:, 1:] = np.tile(yz, (len(x), 1)); out[i:i + n] = np.asarray(o['f'](P)).reshape(len(x), len(Y), len(Z))
    return out
def _aabb(o): return (o['lo'], o['hi']) if o['t'] == 'fn' else _a(o)
def _dist_pts(o, P): return (np.asarray(o['f'](P), float), o['fv'](P) if o['fv'] else np.zeros(len(P))) if o['t'] == 'fn' else _d(o, P)
def _open(Q, N, bodies, diag, **k): return _o(Q, N, [b for b in bodies if not getattr(b, 'noao', False)] or bodies, diag, **k)      # noao: a part that throws no shadow (clear glass)
# the kit's own packing, with more tries: thin many-pieced bodies need them
def _unwrap(L, AW, AH):
    import xatlas
    at = xatlas.Atlas(); 
    for v, f, b in L: k = np.sqrt(b.tex); at.add_mesh((v * k).astype(F), f.astype(np.uint32), b.normal(v))
    co = xatlas.ChartOptions(); co.max_iterations = 2; co.normal_deviation_weight = 1.2; co.max_cost = 4.0; po = xatlas.PackOptions(); po.padding = max(2, AW // 340); po.resolution = AW; po.bilinear = True; po.bruteForce = False
    lo, hi_, best = 0.0, None, None; area = sum(b.tex * np.linalg.norm(np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]), axis=1).sum() / 2 for v, f, b in L); tpu = np.sqrt(AW * AH * 0.72 / area)
    for t in range(20):
        a2 = xatlas.Atlas(); [a2.add_mesh((v * np.sqrt(b.tex)).astype(F), f.astype(np.uint32), b.normal(v)) for v, f, b in L]; po.texels_per_unit = tpu; a2.generate(co, po)
        if a2.atlas_count == 1 and a2.width <= AW and a2.height <= AH: best = a2; break
        tpu *= 0.93
    if best is None: raise RuntimeError('atlas too small')
    log('  atlas used %.0f%%, charts %d' % (100 * best.utilization, best.chart_count)); out = []
    for i in range(len(L)): vm, idx, uv = best[i]; uv = uv * np.array([best.width / AW, best.height / AH]); uv[:, 1] = 1 - uv[:, 1]; out.append((vm.astype(int), idx.astype(np.int64), uv.astype(F)))
    return out
sk._unwrap = _unwrap
sk._eval, sk._aabb, sk._dist_pts, sk._open = _eval, _aabb, _dist_pts, _open
def fn(b, f, lo, hi, bone, k=.01, op='add', fv=None): b.ops.append(dict(t='fn', f=f, lo=np.array(lo, float), hi=np.array(hi, float), bone=bone, k=k, op=op, fv=fv, name=None)); return b
def smax(a, b, k): h = np.maximum(k - np.abs(a - b), 0) / k; return np.maximum(a, b) + h * h * k * .25
def smin(a, b, k): h = np.maximum(k - np.abs(a - b), 0) / k; return np.minimum(a, b) - h * h * k * .25
def frame(axis, up=(0, 1, 0)):
    z = unit(np.array(axis, float)); u = np.array(up, float); u = np.array([1., 0, 0]) if abs(z @ u) > .95 else u; x = unit(np.cross(u, z)); return np.stack([x, np.cross(z, x), z], 1)
def crystal(b, base, axis, L, r, bone, k=.002, sides=6, tip=.4, spin=0., squash=1., op='add'):
    "a faceted glass point standing on base along axis"
    R = frame(axis); base = np.array(base, float); ang = spin + np.arange(sides) * 2 * np.pi / sides; q = np.stack([np.cos(ang), np.sin(ang)], 1); rs = r * (1 + .16 * np.sin(ang * 2.3 + spin * 7)); tk = r / (tip * L); s_ = 1 / np.sqrt(1 + tk * tk)
    def f(P):
        p = (P - base) @ R; p[:, 0] /= squash; d = p[:, :2] @ q.T - rs; t = (p[:, :2] @ q.T + (p[:, 2:3] - L) * tk * (1 + .12 * np.cos(ang + spin))) * s_; return np.maximum(np.maximum(d.max(1), t.max(1)), -p[:, 2] - r)
    e = np.array([L + r] * 3); c = base; c2 = base + R[:, 2] * L; m = r * 1.4 * max(1, squash); return fn(b, f, np.minimum(c - R[:, 2] * r, c2) - m, np.maximum(c - R[:, 2] * r, c2) + m, bone, k, op)
def poly2(Q, V2):
    "signed distance to a closed 2-D outline (minus inside)"
    V2 = np.asarray(V2, float); d = np.full(len(Q), 1e9); s = np.ones(len(Q)); n = len(V2)
    for i in range(n):
        a, c = V2[i], V2[i - 1]; e = c - a; w = Q - a; t = np.clip((w @ e) / (e @ e + 1e-18), 0, 1); q = w - t[:, None] * e; d = np.minimum(d, (q * q).sum(1)); c1 = Q[:, 1] >= a[1]; c2 = Q[:, 1] < c[1]; c3 = e[0] * w[:, 1] > e[1] * w[:, 0]; fl = (c1 & c2 & c3) | (~c1 & ~c2 & ~c3); s[fl] *= -1
    return s * np.sqrt(d)
class Grid2:
    "a 2-D outline's distance kept on a fine grid, so it is quick to read"
    def __init__(g, V2, res, pad): V2 = np.asarray(V2, float); g.lo = V2.min(0) - pad; g.res = res; n = np.ceil((V2.max(0) + pad - g.lo) / res).astype(int) + 1; a, c = np.meshgrid(*[g.lo[i] + np.arange(n[i]) * res for i in (0, 1)], indexing='ij'); g.D = poly2(np.stack([a.ravel(), c.ravel()], 1), V2).reshape(n).astype(F); g.hi = V2.max(0) + pad
    def __call__(g, a, c): return ndi.map_coordinates(g.D, [(np.asarray(a) - g.lo[0]) / g.res, (np.asarray(c) - g.lo[1]) / g.res], order=1, mode='nearest')
class Probe:
    "the skin of a body as it stands now, on a coarse field: probe.hit(origin, direction) -> point on the skin, its normal"
    def __init__(p, b, res): q = Body(b.name + '?', res=res, sym=b.sym); q.ops = list(b.ops); q.shape_noise = None; p.b = q.build()
    def hit(p, o, d, L=9.0):
        o, d = np.array(o, float), unit(np.array(d, float)); t = np.linspace(0, L, 1600); X = o + d * t[:, None]; s = p.b.sdf(X); i = np.flatnonzero(s < 0); 
        if not len(i): return None, None
        P = p.b.project(X[i[0]][None].astype(F), 3)[0]; return P.astype(float), p.b.normal(P[None])[0].astype(float)
    def snap(p, P): P = p.b.project(np.atleast_2d(np.array(P, F)), 6); return P.astype(float), p.b.normal(P).astype(float)
def lerp(xs, ys): xs, ys = np.array(xs, float), np.array(ys, float); return lambda x: np.interp(x, xs, ys)
def smooth(xs, ys):
    from scipy.interpolate import PchipInterpolator
    f = PchipInterpolator(xs, ys); return lambda x: f(np.clip(x, xs[0], xs[-1]))
class Small(Creature):
    "a creature sculpted ten times (or more) its real size, because the kit works best in metres: shrunk back when it is written"
    def __init__(s, *a, up=10., **k): s.up = up; super().__init__(*a, **k)
    def _write(s, out, G, *a):
        q = 1 / s.up; s.bones = [(n, p, [x * q for x in h]) for n, p, h in s.bones]; G = [(m, [((P * q).astype(F), N, U, W, I) for P, N, U, W, I in L]) for m, L in G]; super()._write(out, G, *a)
def sprout(b, pts, r, bone, k=.01, n=None, **q):
    "a tube with a number of samples that suits thin things"
    L = np.linalg.norm(np.diff(np.asarray(pts, float)[:, :3], axis=0), axis=1).sum(); return b.tube(pts, bone, k=k, n=n or int(np.clip(L / .03, 6, 40)), **q)
