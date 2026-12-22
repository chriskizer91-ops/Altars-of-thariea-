"""sculptkit: sculpts a creature as ONE continuous body (a blended distance field), makes a source model of a million
triangles or more and a light game model, and bakes painting, fine relief and shadow into the game's own creature file
format (creatures2/<land>/<key>.data.js). See GUIDE.md. Space: metres, +y up, +z nose, +x the animal's left."""
import os
os.environ.setdefault('NUMBA_NUM_THREADS', '2'); os.environ.setdefault('OMP_NUM_THREADS', '2'); os.environ.setdefault('NUMBA_CACHE_DIR', '/tmp/numba-cache')
import numpy as np, json, base64, io, sys, time, resource
from scipy import ndimage as ndi
from scipy.spatial import cKDTree
from skimage.measure import marching_cubes
from PIL import Image
import numba as nb
F = np.float32
T0 = time.time()
def log(*a): print('%6.1fs' % (time.time() - T0), *a, flush=True)
def V(*a): return np.array(a, F)
def unit(v, ax=-1): return v / np.maximum(np.linalg.norm(v, axis=ax, keepdims=True), 1e-9)
def sst(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def mix(a, b, t):
    t = np.asarray(t)
    a, b = np.asarray(a, F), np.asarray(b, F)
    if t.ndim and any(q.ndim and q.shape[-1] == 3 for q in (a, b)) and t.shape[-1] != 3: t = t[..., None]   # colours or points
    return a * (1 - t) + b * t
def hexc(s): s = s.lstrip('#'); return np.array([int(s[i:i + 2], 16) / 255 for i in (0, 2, 4)], F)   # sRGB 0..1

# ------------------------------------------------------------------------------------------------ noise
@nb.njit(fastmath=True, cache=True)
def _h(i, j, k):
    n = (i * 374761393 + j * 668265263 + k * 1274126177) & 0xffffffff
    n = ((n ^ (n >> 13)) * 1274126177) & 0xffffffff
    return ((n ^ (n >> 16)) & 0xffffff) / 16777215.0
@nb.njit(parallel=True, fastmath=True, cache=True)
def _noise(P):
    out = np.empty(P.shape[0], np.float32)
    for q in nb.prange(P.shape[0]):
        x, y, z = P[q, 0], P[q, 1], P[q, 2]; i, j, k = int(np.floor(x)), int(np.floor(y)), int(np.floor(z)); a, b, c = x - i, y - j, z - k
        a = a * a * a * (a * (a * 6 - 15) + 10); b = b * b * b * (b * (b * 6 - 15) + 10); c = c * c * c * (c * (c * 6 - 15) + 10); s = 0.0
        for dk in (0, 1):
            for dj in (0, 1):
                for di in (0, 1):
                    s += _h(i + di, j + dj, k + dk) * (a if di else 1 - a) * (b if dj else 1 - b) * (c if dk else 1 - c)
        out[q] = s * 2 - 1
    return out
def noise(P, f=1.0, seed=0):
    P = np.asarray(P, np.float64); f = np.asarray(f, np.float64); sh = P.shape[:-1]; Q = (P.reshape(-1, 3) * f + seed * 17.31); return _noise(np.ascontiguousarray(Q)).reshape(sh)
def fbm(P, f=1.0, o=4, seed=0):
    s = 0; a = 1; t = 0
    for i in range(o): s = s + a * noise(P, np.asarray(f) * 2 ** i, seed + i * 5); t += a; a *= 0.5
    return s / t
@nb.njit(parallel=True, fastmath=True, cache=True)
def _cell(P):
    out = np.empty((P.shape[0], 3), np.float32)
    for q in nb.prange(P.shape[0]):
        x, y, z = P[q, 0], P[q, 1], P[q, 2]; i, j, k = int(np.floor(x)), int(np.floor(y)), int(np.floor(z)); d1 = d2 = 9.0; w = 0.0
        for dk in (-1, 0, 1):
            for dj in (-1, 0, 1):
                for di in (-1, 0, 1):
                    a, b, c = i + di, j + dj, k + dk; r = _h(a, b, c); X = a + r - x; Y = b + _h(a + 91, b, c) - y; Z = c + _h(a, b + 57, c) - z; d = np.sqrt(X * X + Y * Y + Z * Z)
                    if d < d1: d2 = d1; d1 = d; w = r
                    elif d < d2: d2 = d
        out[q, 0] = d1; out[q, 1] = d2; out[q, 2] = w
    return out
def cells(P, f=1.0, seed=0):
    "Voronoi cells: nearest distance, second distance, cell id 0..1 (scales, warts, cracks: d2-d1 is 0 on the border)"
    P = np.asarray(P, np.float64); r = _cell(np.ascontiguousarray(P.reshape(-1, 3) * np.asarray(f, np.float64) + seed * 13.7)); return r[:, 0], r[:, 1], r[:, 2]

# brush detail cut from Chris's own creature paintings (tools/swatches.py of creatures2): sw(name, s, t) -> 0..1
_SW = {}
def swatch(name, s, t):
    if name not in _SW: _SW[name] = np.asarray(Image.open('/tmp/c2/swatch/%s.png' % name).convert('L'), F) / 255
    a = _SW[name]; H, W = a.shape
    m = lambda x, n: (lambda y: np.where(y < n, y, 2 * n - 1e-3 - y))(np.mod(x, 2 * n))
    return ndi.map_coordinates(a, [m(np.asarray(t) * H, H - 1), m(np.asarray(s) * W, W - 1)], order=1, mode='nearest')

# ------------------------------------------------------------------------------------------------ curves
def spline(pts, n):
    "centripetal Catmull-Rom through pts (rows may carry extra columns, e.g. radii), n samples even in arc length"
    P = np.asarray(pts, float); 
    if len(P) == 2: t = np.linspace(0, 1, n)[:, None]; return P[0] * (1 - t) + P[1] * t
    d = np.maximum(np.linalg.norm(np.diff(P[:, :3], axis=0), axis=1), 1e-6) ** 0.5; T = np.concatenate([[0], np.cumsum(d)])
    from scipy.interpolate import CubicHermiteSpline
    m = np.empty_like(P)
    for i in range(1, len(P) - 1):
        a = (P[i] - P[i - 1]) / d[i - 1]; b = (P[i + 1] - P[i]) / d[i]; m[i] = (a * d[i] + b * d[i - 1]) / (d[i] + d[i - 1])
    m[0] = 2 * (P[1] - P[0]) / d[0] - m[1] if len(P) > 2 else (P[1] - P[0]) / d[0]; m[-1] = 2 * (P[-1] - P[-2]) / d[-1] - m[-2]
    f = CubicHermiteSpline(T, P, m); u = np.linspace(0, T[-1], 40 * len(P)); Q = f(u); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(Q[:, :3], axis=0), axis=1))])
    Q = f(np.interp(np.linspace(0, L[-1], n), L, u)); Q[:, 3:] = np.maximum(Q[:, 3:], 1e-4); return Q

# ------------------------------------------------------------------------------------------------ the sculpture
class Body:
    """one continuous skin. Add shapes with .tube / .ball; later shapes blend into what is there with softness k.
    Shapes given on the left side (x > 0) are mirrored by themselves (the field is read at |x|) unless sym=False."""
    def __init__(s, name='body', mat='skin', res=0.005, sym=True, tris=12000, tex=1.0, weld=None):
        s.name, s.mat, s.res, s.sym, s.tris, s.tex = name, mat, res, sym, tris, tex; s.ops = []; s.shape_noise = None; s.detail = None; s.paint = None; s.keep = None; s.veins = True; s.glow = None; s.flat = False; s.wmat = None
    def tube(s, pts, bone, k=0.02, op='add', side=None, n=None, name=None, flat=2.0):
        """pts: rows [x, y, z, r] or [x, y, z, r_side, r_up]; an elliptical tube through them. side: the direction r_side is
        measured in (default +x). bone: a name, or [(bone, from_v), ...] along the tube. op 'add' | 'cut'. flat > 2 = squarer section"""
        P = np.asarray(pts, float); P = P if P.shape[1] == 5 else np.concatenate([P, P[:, 3:4]], 1)
        L = np.linalg.norm(np.diff(P[:, :3], axis=0), axis=1).sum(); n = n or int(np.clip(L / max(1e-6, P[:, 3:].min(initial=1, where=P[:, 3:] > 0.002)) * 1.5, 6, 40)) + 1
        Q = spline(P, n); s.ops.append(dict(t='tube', Q=Q, side=np.array(side if side is not None else [1, 0, 0], float), bone=bone, k=k, op=op, name=name, flat=flat)); return s
    def ball(s, c, r, bone, k=0.02, op='add', rot=None, axis=None, name=None):
        "an ellipsoid at c, radii r = [x, y, z] (or one number). rot = (rx, ry, rz) radians, or axis = direction of its z radius"
        r = np.array([r] * 3 if np.isscalar(r) else r, float); R = np.eye(3)
        if rot is not None:
            a, b, c2 = rot; ca, sa, cb, sb, cc, sc = np.cos(a), np.sin(a), np.cos(b), np.sin(b), np.cos(c2), np.sin(c2)
            R = np.array([[cb, 0, sb], [0, 1, 0], [-sb, 0, cb]]) @ np.array([[1, 0, 0], [0, ca, -sa], [0, sa, ca]]) @ np.array([[cc, -sc, 0], [sc, cc, 0], [0, 0, 1]])
        if axis is not None:
            z = unit(np.array(axis, float)); x = np.array([1., 0, 0]) if abs(z[0]) < 0.9 else np.array([0, 1., 0]); x = unit(x - z * (x @ z)); R = np.stack([x, np.cross(z, x), z], 1)
        s.ops.append(dict(t='ball', c=np.array(c, float), r=r, R=R, bone=bone, k=k, op=op, name=name)); return s
    # ---- evaluation
    def _bounds(s):
        lo, hi = np.full(3, 1e9), np.full(3, -1e9)
        for o in s.ops:
            if o['op'] == 'cut': continue
            a, b = _aabb(o); lo = np.minimum(lo, a); hi = np.maximum(hi, b)
        if s.sym: hi[0] = max(abs(lo[0]), abs(hi[0])); lo[0] = -hi[0]
        return lo, hi
    def build(s):
        lo, hi = s._bounds(); m = s.res * 5; lo, hi = lo - m, hi + m
        if s.sym: lo[0] = -s.res * 3                          # half the field; the other half is its mirror
        n = np.ceil((hi - lo) / s.res).astype(int) + 1; D = np.full(n, 0.1 + s.res * 30, F); ax = [lo[i] + np.arange(n[i]) * s.res for i in range(3)]
        for o in s.ops:
            a, b = _aabb(o); pad = o['k'] * 1.3 + s.res * 8; i0 = np.maximum(0, np.floor((a - pad - lo) / s.res)).astype(int); i1 = np.minimum(n, np.ceil((b + pad - lo) / s.res) + 1).astype(int)
            if s.sym: i0[0] = 0
            if (i1 <= i0).any(): continue
            sl = tuple(slice(p, q) for p, q in zip(i0, i1)); G = [ax[i][sl[i]].astype(np.float64) for i in range(3)]
            X = np.abs(G[0]) if s.sym else G[0]; d = _eval(o, X, G[1], G[2]); c = D[sl]; k = max(o['k'], 1e-5)
            if o['op'] == 'cut': h = np.maximum(k - np.abs(c + d), 0) / k; D[sl] = np.maximum(c, -d) + h * h * k * 0.25
            else: h = np.maximum(k - np.abs(c - d), 0) / k; D[sl] = np.minimum(c, d) - h * h * k * 0.25
        s.lo, s.D = lo, D
        if s.shape_noise is not None:                          # shape_noise(P) -> metres pushed out (creases, folds, lumps bigger than about 3 cells)
            band = np.abs(D) < s.res * 12; ii = np.argwhere(band); P = ii * s.res + lo; D[band] -= s.shape_noise(P.astype(F)).astype(F)
        s.D = ndi.gaussian_filter(D, 0.7); g = np.gradient(s.D, s.res); s.G = np.stack(g, 0).astype(F)
        return s
    def _co(s, P):
        X = P[:, 0]; sg = np.ones(len(P), F)
        if s.sym: sg = np.where(X < 0, -1, 1).astype(F); X = np.abs(X)
        return [(X - s.lo[0]) / s.res, (P[:, 1] - s.lo[1]) / s.res, (P[:, 2] - s.lo[2]) / s.res], sg
    def sdf(s, P): c, _ = s._co(P); return ndi.map_coordinates(s.D, c, order=1, mode='nearest')
    def normal(s, P):
        c, sg = s._co(P); g = np.stack([ndi.map_coordinates(s.G[i], c, order=1, mode='nearest') for i in range(3)], 1); g[:, 0] *= sg; return unit(g).astype(F)
    def project(s, P, it=3):
        for _ in range(it): d = s.sdf(P); P = P - s.normal(P) * np.clip(d, -s.res * 6, s.res * 6)[:, None]
        return P.astype(F)
    def surface(s, step=1):
        "marching-cubes mesh of the field (both halves)"
        D = s.D[::step, ::step, ::step]
        if s.sym:
            i0 = int(np.ceil((-s.lo[0]) / (s.res * step))) ; xs = s.lo[0] + np.arange(D.shape[0]) * s.res * step; keep = xs >= -1e-9
            # resample so that x = 0 is a sample plane
            full = np.arange(-(D.shape[0]), D.shape[0] + 1) * s.res * step; full = full[np.abs(full) <= xs[-1]]
            j = np.abs(full); f = (j - s.lo[0]) / (s.res * step); a = np.clip(np.floor(f).astype(int), 0, D.shape[0] - 2); t = (f - a)[:, None, None].astype(F); D = D[a] * (1 - t) + D[a + 1] * t; ox = full[0]
        else: ox = s.lo[0]
        v, f, _, _ = marching_cubes(D, 0.0, spacing=(s.res * step,) * 3); v = v + np.array([ox, s.lo[1], s.lo[2]]); return v.astype(F), f.astype(np.int64)
    # ---- skinning: every shape pulls its own bone; near shapes share
    def weights(s, P, soft=None, names=None):
        W = {}; Pa = P.astype(np.float64)
        for o in s.ops:
            if o['op'] == 'cut' or o['bone'] is None: continue
            for sg in ((1, -1) if s.sym else (1,)):
                Q = Pa * [sg, 1, 1]; d, v = _dist_pts(o, Q); soft_ = soft or max(o['k'], s.res * 3)
                w = np.exp(-np.clip(d - 0, -1, 9) / (soft_ * 0.8)); bl = [(o['bone'], 0.0)] if isinstance(o['bone'], str) else list(o['bone'])
                for i, (b, v0) in enumerate(bl):
                    ww = w * sst(v0 - 0.08, v0 + 0.08, v) if i else w
                    if i + 1 < len(bl): ww = ww * (1 - sst(bl[i + 1][1] - 0.08, bl[i + 1][1] + 0.08, v))
                    nm = b
                    if s.sym:
                        if sg < 0: nm = b.replace('l_', 'r_', 1) if b.startswith('l_') else (b[:-2] + '_r' if b.endswith('_l') else b)
                        elif not (b.startswith('l_') or b.endswith('_l')) and sg < 0: continue
                    W[nm] = np.maximum(W.get(nm, 0), ww) if nm in W else ww
        N = np.array([W.get(n, np.zeros(len(P))) for n in names]).T
        return N / np.maximum(N.sum(1, keepdims=True), 1e-12)

def _aabb(o):
    if o['t'] == 'ball': e = np.sqrt(((o['R'] * o['r']) ** 2).sum(1)); return o['c'] - e, o['c'] + e
    r = o['Q'][:, 3:5].max(1)[:, None]; return (o['Q'][:, :3] - r).min(0), (o['Q'][:, :3] + r).max(0)
def _frames(o):
    Q = o['Q']; A, B = Q[:-1], Q[1:]; T = unit(B[:, :3] - A[:, :3]); S = o['side'] - T * (T @ o['side'])[:, None]; S = unit(S); return A, B, T, S, np.cross(T, S)
@nb.njit(parallel=True, fastmath=True, cache=True)
def _tube(X, Y, Z, A, B, S, U, flat, out, vout):
    # X, Y, Z: grid axes. Distance to a chain of elliptical cones
    n = A.shape[0]; ex = 2.0 / flat
    for i in nb.prange(X.shape[0]):
        for j in range(Y.shape[0]):
            for k in range(Z.shape[0]):
                best = 1e9; bv = 0.0
                for q in range(n):
                    ax, ay, az = A[q, 0], A[q, 1], A[q, 2]; dx, dy, dz = B[q, 0] - ax, B[q, 1] - ay, B[q, 2] - az; px, py, pz = X[i] - ax, Y[j] - ay, Z[k] - az
                    L2 = dx * dx + dy * dy + dz * dz + 1e-12; t0 = (px * dx + py * dy + pz * dz) / L2; t = min(1.0, max(0.0, t0)); cx, cy, cz = px - t * dx, py - t * dy, pz - t * dz
                    rs = A[q, 3] + (B[q, 3] - A[q, 3]) * t; ru = A[q, 4] + (B[q, 4] - A[q, 4]) * t
                    a = cx * S[q, 0] + cy * S[q, 1] + cz * S[q, 2]; b = cx * U[q, 0] + cy * U[q, 1] + cz * U[q, 2]; e2 = max(0.0, cx * cx + cy * cy + cz * cz - a * a - b * b)
                    m = min(rs, ru)
                    if flat == 2.0:
                        k0 = np.sqrt((a / rs) ** 2 + (b / ru) ** 2 + e2 / (m * m)); k1 = np.sqrt((a / (rs * rs)) ** 2 + (b / (ru * ru)) ** 2 + e2 / (m ** 4)); d = k0 * (k0 - 1.0) / k1 if k1 > 1e-9 else -m
                    else:
                        k0 = ((abs(a) / rs) ** flat + (abs(b) / ru) ** flat) ** (1.0 / flat); k0 = np.sqrt(k0 * k0 + e2 / (m * m)); d = (k0 - 1.0) * m
                    if d < best: best = d; bv = (q + t) / n
                out[i, j, k] = best; vout[i, j, k] = bv
@nb.njit(parallel=True, fastmath=True, cache=True)
def _ball(X, Y, Z, c, r, R, out):
    for i in nb.prange(X.shape[0]):
        for j in range(Y.shape[0]):
            for k in range(Z.shape[0]):
                px, py, pz = X[i] - c[0], Y[j] - c[1], Z[k] - c[2]; k0 = 0.0; k1 = 0.0
                for a in range(3): u = (px * R[0, a] + py * R[1, a] + pz * R[2, a]) / r[a]; k0 += u * u; k1 += (u / r[a]) ** 2
                k0 = np.sqrt(k0); k1 = np.sqrt(k1); out[i, j, k] = k0 * (k0 - 1.0) / k1 if k1 > 1e-9 else -min(r[0], r[1], r[2])
def _eval(o, X, Y, Z):
    out = np.empty((len(X), len(Y), len(Z)), F)
    if o['t'] == 'ball': _ball(X, Y, Z, o['c'], o['r'], o['R'], out)
    else: A, B, T, S, U = _frames(o); _tube(X, Y, Z, A, B, S, U, float(o['flat']), out, np.empty_like(out))
    return out
@nb.njit(parallel=True, fastmath=True, cache=True)
def _tube_pts(P, A, B, S, U):
    n = A.shape[0]; out = np.empty(P.shape[0]); vo = np.empty(P.shape[0])
    for i in nb.prange(P.shape[0]):
        best = 1e9; bv = 0.0
        for q in range(n):
            dx, dy, dz = B[q, 0] - A[q, 0], B[q, 1] - A[q, 1], B[q, 2] - A[q, 2]; px, py, pz = P[i, 0] - A[q, 0], P[i, 1] - A[q, 1], P[i, 2] - A[q, 2]; L2 = dx * dx + dy * dy + dz * dz + 1e-12; t = min(1.0, max(0.0, (px * dx + py * dy + pz * dz) / L2)); cx, cy, cz = px - t * dx, py - t * dy, pz - t * dz
            rs = A[q, 3] + (B[q, 3] - A[q, 3]) * t; ru = A[q, 4] + (B[q, 4] - A[q, 4]) * t; d = np.sqrt(cx * cx + cy * cy + cz * cz); a = abs(cx * S[q, 0] + cy * S[q, 1] + cz * S[q, 2]) / (d + 1e-9); r = rs * a + ru * (1 - a)
            if d - r < best: best = d - r; bv = (q + t) / n
        out[i] = best; vo[i] = bv
    return out, vo
def _dist_pts(o, P):
    if o['t'] == 'ball': q = (P - o['c']) @ o['R'] / o['r']; k0 = np.linalg.norm(q, axis=1); return (k0 - 1) * o['r'].min(), np.zeros(len(P))
    A, B, T, S, U = _frames(o); return _tube_pts(P, A, B, S, U)

# ------------------------------------------------------------------------------------------------ overlapping things on a skin: fur locks, feathers, scales
class Coat:
    """thousands of small overlapping shapes (fur locks, feathers, plates), each with its own root, direction and size.
    flow(P, N) -> direction along the skin; size(P) -> (length, width) in metres; kind 'fur' | 'feather' | 'scale'.
    height = how far a tip lifts (metres, or a function of P). where(P) -> 0..1 thins it out. Row order is random (fur) or laid in rows (feathers)."""
    def __init__(s, flow, size, kind='fur', height=0.003, cover=2.6, where=None, seed=1, fray=0.5, tufts=0, tuft=None, tuft_mat='skin', curl=0.15):
        s.__dict__.update(flow=flow, size=size, kind=kind, height=height, cover=cover, where=where, seed=seed, fray=fray, tufts=tufts, tuft=tuft, curl=curl)
    def plant(s, body, v, f):
        rng = np.random.default_rng(s.seed); a, b, c = v[f[:, 0]], v[f[:, 1]], v[f[:, 2]]; ar = np.linalg.norm(np.cross(b - a, c - a), axis=1) * 0.5; ctr = (a + b + c) / 3
        L, W = s.size(ctr); L = np.broadcast_to(L, len(ctr)); W = np.broadcast_to(W, len(ctr)); lam = ar * s.cover / (L * W * 0.6)
        if s.where is not None: lam = lam * np.clip(s.where(ctr), 0, 1)
        n = rng.poisson(lam); i = np.repeat(np.arange(len(f)), n); r1, r2 = np.sqrt(rng.random(len(i))), rng.random(len(i)); P = (a[i] * (1 - r1)[:, None] + b[i] * (r1 * (1 - r2))[:, None] + c[i] * (r1 * r2)[:, None]).astype(F)
        if s.kind != 'fur' and len(P) > 10:                    # spread evenly: throw out roots that crowd a neighbour (feathers and scales sit in rows)
            L0, W0 = s.size(P); R = 0.55 * np.sqrt(np.broadcast_to(L0, len(P)) * np.broadcast_to(W0, len(P))) ; o = rng.permutation(len(P)); P = P[o]; R = np.broadcast_to(R, len(P))[o]; t = cKDTree(P); pr = t.query_pairs(float(R.max()), output_type='ndarray'); d = np.linalg.norm(P[pr[:, 0]] - P[pr[:, 1]], axis=1); pr = pr[d < np.minimum(R[pr[:, 0]], R[pr[:, 1]])]; P = P[_poisson(len(P), pr[np.argsort(pr[:, 1], kind='stable')])]
        P = body.project(P, 2); N = body.normal(P); D = np.asarray(s.flow(P, N), F); D = unit(D - N * (D * N).sum(1)[:, None]); X = np.cross(N, D)
        j = rng.normal(0, 1, (len(P), 3)).astype(F); D = unit(D + X * (j[:, 0] * s.curl)[:, None]); X = unit(np.cross(N, D)); L, W = s.size(P); q = (1 + 0.18 * np.clip(j[:, 1], -2, 2)) if s.kind == 'fur' else 1 + 0.05 * j[:, 1]
        s.P, s.N, s.D, s.X = P, N, D, X; s.L = (np.broadcast_to(L, len(P)) * q).astype(F); s.W = (np.broadcast_to(W, len(P)) * q).astype(F); s.id = rng.random(len(P)).astype(F)
        s.H = np.broadcast_to(s.height(P) if callable(s.height) else s.height, len(P)).astype(F); s.tree = cKDTree(P + D * (s.L * 0.45)[:, None]); log('  coat', s.kind, len(P)); return s
    def near(s, Q, k=14): return s.tree.query(Q, k=min(k, len(s.P)), workers=2)[1].astype(np.int32)
    def eval(s, Q, nn):
        "-> height (m), id, along 0..1, across -1..1, covered"
        return _coat(Q.astype(F), nn, s.P, s.D, s.X, s.L, s.W, s.H, s.id, {'fur': 0, 'feather': 1, 'scale': 2}[s.kind], float(s.fray))
@nb.njit(cache=True)
def _poisson(n, pr):
    keep = np.ones(n, np.bool_)
    order = np.argsort(np.maximum(pr[:, 0], pr[:, 1]))
    for q in order:
        a, b = min(pr[q, 0], pr[q, 1]), max(pr[q, 0], pr[q, 1])
        if keep[a] and keep[b]: keep[b] = False
    return keep
@nb.njit(parallel=True, fastmath=True, cache=True)
def _coat(Q, nn, P, D, X, L, W, H, ID, kind, fray):
    n = Q.shape[0]; out = np.zeros((n, 5), np.float32)
    for i in nb.prange(n):
        bh = -1e9
        for q in nn[i]:
            dx, dy, dz = Q[i, 0] - P[q, 0], Q[i, 1] - P[q, 1], Q[i, 2] - P[q, 2]; s = (dx * D[q, 0] + dy * D[q, 1] + dz * D[q, 2]) / L[q]
            if s <= 0.0 or s >= 1.0: continue
            t = (dx * X[q, 0] + dy * X[q, 1] + dz * X[q, 2]) / (W[q] * 0.5); at = abs(t)
            if kind == 0:   # a lock of fur: round at the root, a drawn-out point, a few strands
                bend = (ID[q] - 0.5) * 1.2 * s * s; t = t - bend; at = abs(t); w = min(1.0, np.sqrt(s / 0.22)) * (1.0 - s) ** 0.62 * 1.12
                if at >= w: continue
                e = at / w; h = 0.25 + 0.75 * s + 0.5 * np.sqrt(1 - e * e) + 0.16 * fray * np.sin(t * (9 + 6 * ID[q]) + ID[q] * 40 + s * 2.0) * (0.4 + 0.6 * s)
            elif kind == 1: # a feather: rounded vane, a shaft, slanted barbs
                w = min(1.0, (s / 0.18) ** 0.5) * np.sqrt(max(0.0, 1 - max(0.0, (s - 0.55) / 0.45) ** 2.4))
                if at >= w: continue
                e = at / w; h = 0.2 + 0.8 * s + 0.32 * (1 - e * e) + (0.2 * (1 - at / 0.09) if at < 0.09 else 0.0) + 0.07 * fray * np.sin((s * 26 - at * 9) * (1.2 + ID[q])) * (1 - 0.5 * e)
            else:           # a scale or plate
                w = min(1.0, (s / 0.1) ** 0.5) * np.sqrt(max(0.0, 1 - max(0.0, (s - 0.45) / 0.55) ** 2.0))
                if at >= w: continue
                e = at / w; h = 0.2 + 0.8 * s + 0.35 * np.sqrt(max(0.0, 1 - e * e)) + (0.12 * (1 - at / 0.1) if at < 0.1 else 0.0)
            h = h + 0.35 * (ID[q] - 0.5)
            if h > bh: bh = h; out[i, 0] = h * H[q]; out[i, 1] = ID[q]; out[i, 2] = s; out[i, 3] = t; out[i, 4] = 1.0
    return out

# ------------------------------------------------------------------------------------------------ painting context and the finished creature
class Ctx: pass
def curse_veins(P, k, w=0.035):
    n = fbm(P, k, 3) + 0.4 * noise(P, k * 3.1, 2); return sst(w, 0.0, np.abs(n)) * (0.55 + 0.45 * sst(-0.4, 0.6, noise(P, 2.3, 3)))

class Creature:
    def __init__(s, key, region, name, bones, atlas=1024, height=None, vein=None, old=None):
        "bones: [(name, parent, [x, y, z]), ...] (keep the old names: the moves drive them). l_/_l bones get their right-hand twin by themselves"
        B = []; seen = set()
        for n, p, h in bones: B.append((n, p, [float(x) for x in h])); seen.add(n)
        for n, p, h in list(B):
            r = 'r_' + n[2:] if n.startswith('l_') else (n[:-2] + '_r' if n.endswith('_l') else None)
            if r and r not in seen: rp = 'r_' + p[2:] if p and p.startswith('l_') else (p[:-2] + '_r' if p and p.endswith('_l') else p); B.append((r, rp, [-h[0], h[1], h[2]])); seen.add(r)
        s.key, s.region, s.name, s.bones, s.atlas = key, region, name, B, (atlas, atlas) if np.isscalar(atlas) else atlas; s.parts = []; s.vein = vein; s.old = old
    def add(s, *b): s.parts += b; return s
    def bake(s, out, hi=1.2e6, small=False, clay=None, q=(80, 60, 66, 60), preview=False):
        """out: the .data.js to write. preview=True: half-size pictures, quicker."""
        AW, AH = s.atlas; AW, AH = (AW // 2, AH // 2) if preview else (AW, AH); names = [b[0] for b in s.bones]; M = []; hiT = 0
        for b in s.parts:
            log(b.name, 'field'); b.build(); v, f = b.surface(); 
            v, f = _largest(v, f, b); c = b.coat = [c.plant(b, v, f) for c in (b.coats if hasattr(b, 'coats') else [])]
            lv, lf = _decimate(v, f, int(b.tris), b.keep(v) if b.keep else None); lv = b.project(lv, 2); hiT += len(f); M.append((b, v, f, lv, lf)); log(b.name, 'surface', len(f), 'triangles -> game', len(lf))
        # shadow: how open each spot is, read from the fields of every part
        occ = []
        for b, v, f, lv, lf in M: occ.append(None)
        uv = _unwrap([(m[3], m[4], m[0]) for m in M], AW, AH); log('unwrapped')
        alb = np.zeros((AH, AW, 3), F); nmx = np.full((AH, AW), 0.0, F); nmy = nmx.copy(); ao = np.ones((AH, AW), F); ve = np.zeros((AH, AW), F); gl = np.zeros((AH, AW), F); cov = np.zeros((AH, AW), bool)
        diag = np.linalg.norm(np.ptp(np.concatenate([m[3] for m in M]), axis=0)); G = []; tuftG = []
        for (b, v, f, lv, lf), (vm, idx, uvs) in zip(M, uv):
            P0 = lv[vm]; N0 = b.normal(P0); px, bc, tri = _raster(uvs, idx, AW, AH); I = idx[tri]; Pt = (P0[I] * bc[..., None]).sum(1); Nt = unit((N0[I] * bc[..., None]).sum(1)); Q = b.project(Pt, 3); far = np.linalg.norm(Q - Pt, axis=1) > b.res * 8; Q[far] = Pt[far]; Ns = b.normal(Q)
            c = Ctx(); c.P, c.N, c.x, c.y, c.z = Q, Ns, Q[:, 0], Q[:, 1], Q[:, 2]; c.ax = np.abs(c.x); c.body = b
            U = unit(np.cross(Ns, np.where(np.abs(Ns[:, 1:2]) < 0.9, V(0, 1, 0), V(1, 0, 0)))); W = np.cross(Ns, U); e = diag / 2600
            nn = [k.near(Q) for k in b.coat]
            def height(X):
                h = np.zeros(len(X), F); r = []
                for k, n_ in zip(b.coat, nn): z = k.eval(X, n_); h = h + z[:, 0]; r.append(z)
                if b.detail is not None: h = h + np.asarray(b.detail(X.astype(F), Ns), F)
                return h, r
            h, r = height(Q); hu, _ = height(Q + U * e); hv, _ = height(Q + W * e); gu, gv = np.clip((hu - h) / e, -1.6, 1.6), np.clip((hv - h) / e, -1.6, 1.6)
            c.h, c.coat = h, r; c.id = r[0][:, 1] if r else noise(Q, 40) * 0.5 + 0.5; c.s = r[0][:, 2] if r else np.zeros(len(Q)); c.t = r[0][:, 3] if r else np.zeros(len(Q)); c.hair = r[0][:, 4] if r else np.zeros(len(Q))
            n1 = unit(Ns - U * gu[:, None] - W * gv[:, None]); 
            if b.flat: n1 = Ns
            nx, ny = _tangent(P0, idx, uvs, tri, Nt, n1, AW, AH); 
            smp = _open(Q, Ns, [m[0] for m in M], diag); c.ao = smp; hs = np.percentile(np.abs(h), 95) + 1e-9; micro = np.clip(0.72 + 0.34 * (h / hs), 0.5, 1.06) if r or b.detail is not None else 1.0
            col = np.clip(np.asarray(b.paint(c), F) if callable(b.paint) else np.broadcast_to(np.asarray(b.paint, F), (len(Q), 3)), 0, 1); y, x = px[:, 1], px[:, 0]
            alb[y, x] = col; nmx[y, x] = nx; nmy[y, x] = ny; ao[y, x] = np.clip(smp * micro, 0, 1); cov[y, x] = True
            vk = s.vein or 9 / max(0.3, np.ptp(np.concatenate([m[3][:, 1] for m in M]))); ve[y, x] = 0 if b.veins is False else (b.veins(c) if callable(b.veins) else curse_veins(Q, vk))
            if b.glow is not None: gl[y, x] = b.glow(c) if callable(b.glow) else b.glow
            nT = [(P0, N0, uvs, b.weights(P0, names=names) if b.wmat is None else b.wmat(P0, names), idx)]
            for k in b.coat:
                if k.tufts: nT.append(_tufts(k, b, uvs, idx, P0, names)); log('  tufts', len(nT[-1][4]))
            G.append((b.mat, nT)); log(b.name, 'painted', len(Q), 'texels')
        _fill(cov, [alb, nmx, nmy, ao, ve, gl]); s._write(out, G, alb, nmx, nmy, ao, ve, gl, hiT, AW, AH, q)
        if clay: _clay(M, clay)
        return s
    def _write(s, out, G, alb, nx, ny, ao, ve, gl, hiT, AW, AH, q):
        pos, nrm, uv, wt, idx, groups = [], [], [], [], [], []; base = 0; cnt = 0; order = []
        for m, _ in G:
            if m not in order: order.append(m)
        for m in order:
            st = cnt
            for mm, L in G:
                if mm != m: continue
                for P, N, U, W, I in L: pos.append(P); nrm.append(N); uv.append(U); wt.append(W); idx.append(I + base); base += len(P); cnt += I.size
            groups.append({'mat': m, 'start': st, 'count': cnt - st})
        P, N, U, W, I = np.concatenate(pos), unit(np.concatenate(nrm)), np.concatenate(uv), np.concatenate(wt), np.concatenate([i.reshape(-1) for i in idx]); box = np.concatenate([P.min(0), P.max(0)]); n = len(P)
        o = np.argsort(-W, axis=1)[:, :4]; w = np.take_along_axis(W, o, 1); w = w / w.sum(1, keepdims=True); w8 = np.floor(w * 255 + 0.5).astype(int); w8[:, 0] += 255 - w8.sum(1)
        b64 = lambda a: base64.b64encode(a.tobytes()).decode(); it = 16 if n < 65536 else 32
        def img(a, ql, mode, half=False): b = io.BytesIO(); im = Image.fromarray(a, mode); im = im.resize((im.width // 2, im.height // 2), Image.LANCZOS) if half else im; im.save(b, 'WEBP', quality=ql, method=6); return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
        u8 = lambda a: np.clip(a * 255 + 0.5, 0, 255).astype(np.uint8); gg = bool((gl > 0.01).any())
        meta = dict(key=s.key, region=s.region, name=s.name, atlas=[AW, AH], verts=n, tris=len(I) // 3, hiTris=int(hiT), box=[float(x) for x in box], index=it, bones=[dict(name=a, parent=p, head=[round(x, 5) for x in h]) for a, p, h in s.bones], groups=groups, glow=gg, height=float(box[4]))
        d = dict(meta=meta, alb=img(u8(alb), q[0], 'RGB'), nx=img(u8(nx * .5 + .5), q[1], 'L'), ny=img(u8(ny * .5 + .5), q[1], 'L'), ao=img(u8(ao), q[2], 'L', True), vein=img(u8(ve), q[3], 'L', True))
        if gg: d['glow'] = img(u8(gl), 72, 'L')
        d.update(pos=b64(np.round(65535 * (P - box[:3]) / np.maximum(box[3:] - box[:3], 1e-9)).astype(np.uint16)), nrm=b64(np.round(127 * N).astype(np.int8)), uv=b64(np.round(65535 * np.clip(U, 0, 1)).astype(np.uint16)), ji=b64(o.astype(np.uint8)), jw=b64(w8.astype(np.uint8)), idx=b64(I.astype(np.uint16 if it == 16 else np.uint32)))
        os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True); js = f"// Made by tools/models (sculptkit) from {s.key}.py. Do not edit by hand.\n// {s.name}: game model {meta['tris']:,} triangles, baked from a {meta['hiTris']:,}-triangle source model.\nexport default " + json.dumps(d, separators=(',', ':')) + ";\n"
        open(out, 'w').write(js); s.meta = meta; log('wrote', out, '%.2f MB' % (len(js) / 1e6), meta['tris'], 'triangles', [(k, round(len(v) / 1e6, 2)) for k, v in d.items() if isinstance(v, str) and len(v) > 2e5], 'memory %.1f GB' % (resource.getrusage(resource.RUSAGE_SELF).ru_maxrss / 1e6))

# ------------------------------------------------------------------------------------------------ helpers
def _largest(v, f, b):
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    e = np.concatenate([f[:, [0, 1]], f[:, [1, 2]]]); n, l = connected_components(coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (len(v), len(v))), directed=False)
    if n == 1: return v, f
    c = np.bincount(l); big = np.flatnonzero(c > max(60, c.max() * 0.004)); keep = np.isin(l, big); log('  loose pieces', n, 'kept', len(big)); m = np.cumsum(keep) - 1; f = f[keep[f[:, 0]]]; return v[keep], m[f]
def _decimate(v, f, n, keep):
    import bpy
    me = bpy.data.meshes.new('m'); me.vertices.add(len(v)); me.vertices.foreach_set('co', v.astype(F).ravel()); me.loops.add(len(f) * 3); me.loops.foreach_set('vertex_index', f.astype(np.int32).ravel()); me.polygons.add(len(f)); me.polygons.foreach_set('loop_start', np.arange(0, len(f) * 3, 3, dtype=np.int32)); me.update(); ob = bpy.data.objects.new('m', me); bpy.context.scene.collection.objects.link(ob); bpy.context.view_layer.objects.active = ob
    if n < len(f):
        m = ob.modifiers.new('d', 'DECIMATE'); m.ratio = n / len(f)
        if keep is not None:
            g = ob.vertex_groups.new(name='k'); kk = np.clip(1 - keep, 0.0, 1.0); lv = np.round(kk * 20).astype(int)
            for L in range(21):
                ii = np.flatnonzero(lv == L)
                if len(ii): g.add(ii.tolist(), max(L / 20, 0.001), 'REPLACE')
            m.vertex_group = 'k'; m.vertex_group_factor = 1.0
    dg = bpy.context.evaluated_depsgraph_get(); e = ob.evaluated_get(dg).to_mesh(); e.calc_loop_triangles(); a = np.empty(len(e.vertices) * 3, F); e.vertices.foreach_get('co', a); t = np.empty(len(e.loop_triangles) * 3, np.int32); e.loop_triangles.foreach_get('vertices', t); a, t = a.reshape(-1, 3).copy(), t.reshape(-1, 3).astype(np.int64); bpy.data.objects.remove(ob); bpy.data.meshes.remove(me); return a, t
def _unwrap(L, AW, AH):
    import xatlas
    at = xatlas.Atlas(); 
    for v, f, b in L: k = np.sqrt(b.tex); at.add_mesh((v * k).astype(F), f.astype(np.uint32), b.normal(v))
    co = xatlas.ChartOptions(); co.max_iterations = 2; co.normal_deviation_weight = 1.2; co.max_cost = 4.0; po = xatlas.PackOptions(); po.padding = max(2, AW // 340); po.resolution = AW; po.bilinear = True; po.bruteForce = False
    lo, hi_, best = 0.0, None, None; area = sum(b.tex * np.linalg.norm(np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]), axis=1).sum() / 2 for v, f, b in L); tpu = np.sqrt(AW * AH * 0.72 / area)
    for t in range(9):
        a2 = xatlas.Atlas(); [a2.add_mesh((v * np.sqrt(b.tex)).astype(F), f.astype(np.uint32), b.normal(v)) for v, f, b in L]; po.texels_per_unit = tpu; a2.generate(co, po)
        if a2.atlas_count == 1 and a2.width <= AW and a2.height <= AH: best = a2; break
        tpu *= 0.95
    if best is None: raise RuntimeError('atlas too small')
    log('  atlas used %.0f%%, charts %d' % (100 * best.utilization, best.chart_count)); out = []
    for i in range(len(L)): vm, idx, uv = best[i]; uv = uv * np.array([best.width / AW, best.height / AH]); uv[:, 1] = 1 - uv[:, 1]; out.append((vm.astype(int), idx.astype(np.int64), uv.astype(F)))
    return out
def _raster(uv, idx, W, H):
    X = uv[:, 0] * W; Y = (1 - uv[:, 1]) * H; own = np.full((H, W), -1, np.int32); bc = np.zeros((H, W, 3), F); _rast(X.astype(np.float64), Y.astype(np.float64), idx, own, bc); y, x = np.nonzero(own >= 0); return np.stack([x, y], 1), bc[y, x], own[y, x]
@nb.njit(cache=True)
def _rast(X, Y, idx, own, bc):
    H, W = own.shape
    for ps in range(2):
        g = 1e-6 if ps == 0 else 0.9           # second pass: a texel of bleed round each chart
        for t in range(idx.shape[0]):
            a, b, c = idx[t]; x0, y0, x1, y1, x2, y2 = X[a], Y[a], X[b], Y[b], X[c], Y[c]; ar = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0)
            if abs(ar) < 1e-9: continue
            l0, l1, l2 = np.hypot(x2 - x1, y2 - y1), np.hypot(x0 - x2, y0 - y2), np.hypot(x1 - x0, y1 - y0); aa = abs(ar)
            for y in range(max(0, int(min(y0, y1, y2) - g - .5)), min(H, int(max(y0, y1, y2) + g + 1.5))):
                for x in range(max(0, int(min(x0, x1, x2) - g - .5)), min(W, int(max(x0, x1, x2) + g + 1.5))):
                    if own[y, x] >= 0: continue
                    px, py = x + .5, y + .5; w0 = ((x1 - px) * (y2 - py) - (x2 - px) * (y1 - py)) / ar; w1 = ((x2 - px) * (y0 - py) - (x0 - px) * (y2 - py)) / ar; w2 = 1 - w0 - w1
                    if w0 * aa < -g * l0 or w1 * aa < -g * l1 or w2 * aa < -g * l2: continue
                    w0, w1, w2 = max(w0, 0.), max(w1, 0.), max(w2, 0.); s = w0 + w1 + w2; own[y, x] = t; bc[y, x, 0] = w0 / s; bc[y, x, 1] = w1 / s; bc[y, x, 2] = w2 / s
def _tangent(P, idx, uv, tri, N, n1, AW, AH):
    a, b, c = P[idx[:, 0]], P[idx[:, 1]], P[idx[:, 2]]; e1, e2 = b - a, c - a; s1 = (uv[idx[:, 1]] - uv[idx[:, 0]]).astype(np.float64); s2 = (uv[idx[:, 2]] - uv[idx[:, 0]]).astype(np.float64); det = s1[:, 0] * s2[:, 1] - s2[:, 0] * s1[:, 1]; det = np.where(np.abs(det) < 1e-16, 1e-16, det)
    Ps = (e1 * s2[:, 1:2] - e2 * s1[:, 1:2]) / det[:, None]; Pt = (e2 * s1[:, :1] - e1 * s2[:, :1]) / det[:, None]; sg = np.sign(det)[:, None]
    T = np.cross(Pt[tri], N) * sg[tri]; B = np.cross(N, Ps[tri]) * sg[tri]; k = 1 / np.sqrt(np.maximum(np.maximum((T * T).sum(1), (B * B).sum(1)), 1e-20))[:, None]; T, B = T * k, B * k
    A = np.stack([T, B, N], 2).astype(np.float64); d = np.linalg.det(A); A[np.abs(d) < 1e-6] = np.eye(3); m = np.linalg.solve(A, n1[..., None].astype(np.float64))[..., 0]; m[np.abs(d) < 1e-6] = [0, 0, 1]; m = unit(m); low = m[:, 2] < 0.25; m[low, :2] *= (np.sqrt(1 - 0.0625) / np.maximum(np.linalg.norm(m[low, :2], axis=1), 1e-9))[:, None]; return m[:, 0].astype(F), m[:, 1].astype(F)
def _open(Q, N, bodies, diag, rays=26, steps=(0.012, 0.03, 0.06, 0.11, 0.18)):
    "how open to the sky a spot is, 0..1, from the fields (worked out on a thinned set of spots, then spread)"
    n = len(Q); m = min(n, 60000); i = np.random.default_rng(0).choice(n, m, replace=False) if n > m else np.arange(n); P, Nn = Q[i], N[i]; a = np.arange(rays) + .5; ph = np.arccos(1 - a / rays); th = a * 2.39996; d = np.stack([np.cos(th) * np.sin(ph), np.sin(th) * np.sin(ph), np.cos(ph)], 1)
    t = unit(np.cross(Nn, np.where(np.abs(Nn[:, 1:2]) < 0.9, V(0, 1, 0), V(1, 0, 0)))); b = np.cross(Nn, t); occ = np.zeros(m, F); ws = 0
    for k in d:
        D = t * k[0] + b * k[1] + Nn * k[2]; o = np.zeros(m, F)
        for q in steps:
            r = q * diag; X = P + D * r + Nn * diag * 0.002; ds = np.full(m, 9, F)
            for B in bodies: c, _ = B._co(X); ds = np.minimum(ds, ndi.map_coordinates(B.D, c, order=1, mode='constant', cval=9))
            o = np.maximum(o, np.clip(1 - ds / (0.35 * r), 0, 1) * (1 - q * 3.2))
        occ += o * k[2]; ws += k[2]
    v = 1 - occ / ws; dd, j = cKDTree(P).query(Q, k=6, workers=2); w = 1 / (dd + 1e-5); w *= np.maximum(0.02, (N[:, None] * Nn[j]).sum(2)) ** 2; return np.clip(((v[j] * w).sum(1) / w.sum(1)) * 1.18, 0, 1).astype(F)
def _fill(cov, A):
    j = ndi.distance_transform_edt(~cov, return_distances=False, return_indices=True); u = ~cov
    for a in A: a[u] = a[j[0][u], j[1][u]]
def _tufts(k, b, uvs, idx, P0, names):
    "real locks standing off the skin (thin closed spikes), so the outline is soft. k.tufts = how many; k.tuft(P) -> (chance 0..1, length x, lift 0..1)"
    rng = np.random.default_rng(k.seed + 9); ch, lx, lift = k.tuft(k.P) if k.tuft else (np.ones(len(k.P)), 1.4, 0.35); ch = np.broadcast_to(ch, len(k.P)).astype(float); lx = np.broadcast_to(lx, len(k.P)); lift = np.broadcast_to(lift, len(k.P)); pr = np.clip(ch, 0, 1); n = min(int(k.tufts), int((pr > 0).sum())); o = rng.choice(len(k.P), n, replace=False, p=pr / pr.sum())
    P, N, D, X, L, W = k.P[o], k.N[o], k.D[o], k.X[o], k.L[o] * lx[o], k.W[o]; a = lift[o] * (0.7 + 0.6 * rng.random(n)); d1 = unit(D * np.cos(a)[:, None] + N * np.sin(a)[:, None]); d2 = unit(D * np.cos(a * .35)[:, None] + N * np.sin(a * .35)[:, None] + V(0, -0.18, 0)); r0 = P - N * (W * 0.18)[:, None]; m = r0 + d1 * (L * .5)[:, None]; tip = m + d2 * (L * .55)[:, None]; U = np.cross(d1, X); 
    ring = lambda c, w, h: [c - X * w[:, None], c + X * w[:, None], c + U * h[:, None]]
    vs = ring(r0, W * .5, W * .22) + ring(m, W * .42, W * .16) + [tip]; v = np.stack(vs, 1); nn = np.stack([unit(N * .9 - X * .45), unit(N * .9 + X * .45), N] * 2 + [unit(N + d2 * .3)], 1); T = np.array([[0, 1, 4], [0, 4, 3], [1, 2, 5], [1, 5, 4], [2, 0, 3], [2, 3, 5], [3, 4, 6], [4, 5, 6], [5, 3, 6]]); 
    # which way is out: make every spike face outward
    c = v.mean(1, keepdims=True); f = v[:, T]; g = np.cross(f[:, :, 1] - f[:, :, 0], f[:, :, 2] - f[:, :, 0]); s = ((f.mean(2) - c) * g).sum(2).mean(1) < 0; I = np.arange(n)[:, None, None] * 7 + T; I[s] = I[s][:, :, ::-1]
    # colour: the skin's own, at the root, reading a little way down the lock
    fc = (P0[idx[:, 0]] + P0[idx[:, 1]] + P0[idx[:, 2]]) / 3; tr = cKDTree(fc)
    def uvat(Q):
        j = tr.query(Q)[1]; A, B, C = P0[idx[j, 0]], P0[idx[j, 1]], P0[idx[j, 2]]; e0, e1, q = B - A, C - A, Q - A; d00, d01, d11, d20, d21 = [(x * y).sum(1) for x, y in ((e0, e0), (e0, e1), (e1, e1), (q, e0), (q, e1))]; de = np.maximum(d00 * d11 - d01 * d01, 1e-14); v_ = np.clip((d11 * d20 - d01 * d21) / de, 0.05, .9); w_ = np.clip((d00 * d21 - d01 * d20) / de, 0.05, .9); s_ = np.maximum(v_ + w_, 1); v_, w_ = v_ / s_ * .95, w_ / s_ * .95; return uvs[idx[j, 0]] * (1 - v_ - w_)[:, None] + uvs[idx[j, 1]] * v_[:, None] + uvs[idx[j, 2]] * w_[:, None]
    u0 = uvat(P); uv = np.repeat(u0[:, None], 7, 1); w = np.repeat(b.weights(P, names=names), 7, 0) if b.wmat is None else np.repeat(b.wmat(P, names), 7, 0); return v.reshape(-1, 3).astype(F), nn.reshape(-1, 3).astype(F), uv.reshape(-1, 2), w, I.reshape(-1, 3)
def _clay(M, path):
    import pickle; pickle.dump([(m[1], m[2], m[3], m[4]) for m in M], open(path, 'wb'))
