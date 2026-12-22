"Helpers for the cold-blooded family (toads, snakes, lizard, eel, pike): free-form shapes, lids that hug an eye, mouths that open."
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import sculptkit as K
from sculptkit import *
# a shape given by any function f(points Nx3) -> signed distance, boxed by lo, hi
_e, _a, _d = K._eval, K._aabb, K._dist_pts
def _eval2(o, X, Y, Z):
    if o['t'] != 'fn': return _e(o, X, Y, Z)
    G = np.stack(np.meshgrid(X, Y, Z, indexing='ij'), -1).reshape(-1, 3); out = np.empty(len(G), F)
    for i in range(0, len(G), 2000000): out[i:i + 2000000] = o['f'](G[i:i + 2000000])
    return out.reshape(len(X), len(Y), len(Z))
K._eval = _eval2
K._aabb = lambda o: (o['lo'], o['hi']) if o['t'] == 'fn' else _a(o)
K._dist_pts = lambda o, P: (o['f'](P), np.zeros(len(P))) if o['t'] == 'fn' else _d(o, P)
def fn(b, f, lo, hi, bone=None, k=.004, op='add'): b.ops.append(dict(t='fn', f=f, lo=np.array(lo, float), hi=np.array(hi, float), bone=bone, k=k, op=op, name=None)); return b
def mirrored(ops):
    "the same shapes on both sides, for a body with sym=False"
    M = np.diag([-1., 1, 1]); out = []
    for o in ops:
        out.append(o); q = dict(o); bn = o['bone']; r = lambda s: 'r_' + s[2:] if s.startswith('l_') else (s[:-2] + '_r' if s.endswith('_l') else s); q['bone'] = r(bn) if isinstance(bn, str) else [(r(x), v) for x, v in bn] if bn else bn
        if o['t'] == 'ball':
            if abs(o['c'][0]) < 1e-6: continue
            q['c'] = o['c'] * [-1, 1, 1]; q['R'] = M @ o['R'] @ M
        elif o['t'] == 'tube':
            if np.abs(o['Q'][:, 0]).max() < 1e-6: continue
            q['Q'] = o['Q'].copy(); q['Q'][:, 0] *= -1; q['side'] = o['side'] * [-1, 1, 1]
        out.append(q)
    return out
def frame(o, up=(0, 1, 0)):
    o = unit(np.array(o, float)); s = unit(np.cross(np.array(up, float), o)); return o, s, np.cross(o, s)
def lids(b, E, R, o, bones, wide=1.9, up=.55, low=.8, t=.004, k=.004, cant=0., thick=0.):
    """skin round an eyeball at E (radius R) that looks along o: a shell of thickness t with an almond opening.
    wide / up / low = tangent of the opening's half angles. bones = (upper lid, lower lid). cant tips the slit"""
    o, s, u = frame(o); s, u = s * np.cos(cant) + u * np.sin(cant), u * np.cos(cant) - s * np.sin(cant); E = np.array(E, float)
    def half(sg, tn, bulge):
        def f(P):
            q = P - E; r = np.sqrt((q * q).sum(1)) + 1e-9; a, w, h = q @ o, q @ s, q @ u; e = np.sqrt((w / wide) ** 2 + (h / tn) ** 2) / np.maximum(a, 1e-6); hole = np.where(a > 0, (1 - e) * a * min(tn, 1.) * .8, -r * .5)
            return np.maximum(np.maximum(r - (R + t + bulge), hole), -sg * h - .0004)
        return f
    m = R + t + thick; fn(b, half(1, up, thick), E - m, E + m, bones[0], k); fn(b, half(-1, low, 0.), E - m, E + m, bones[1], k)
    def hole(P):
        q = P - E; r = np.sqrt((q * q).sum(1)) + 1e-9; a, w, h = q @ o, q @ s, q @ u; tn = np.where(h > 0, up, low); e = np.sqrt((w / wide) ** 2 + (h / tn) ** 2) / np.maximum(a, 1e-6); return np.maximum(np.where(a > 0, (e - 1) * a * min(up, low, 1.) * .8, r), R * .9 - r)
    m = R * 2.2; fn(b, hole, E - m, E + m, op='cut', k=k * .5); return o, s, u
def smin(a, b, k): h = np.maximum(k - np.abs(a - b), 0) / k; return np.minimum(a, b) - h * h * k * .25
def bumps(P, f, seed=0, r=.4, keep=.5):
    "round warts 0..1 scattered on a skin: f per metre, r = their radius in cells, keep = share of the cells that carry one"
    d1, d2, w = cells(P, f, seed); q = np.clip(1 - (d1 / (r * (.6 + .4 * np.modf(w * 37.7)[0]))) ** 2, 0, 1); return q * sst(1 - keep - .02, 1 - keep + .02, w)
class Skin(Body):
    "a sheet that lies on another body (moss): only the parts that stand above it are kept"
    def surface(s, step=1):
        v, f = Body.surface(s, step); up = (s.over.sdf(v) > -s.res * 1.2) & s.only(v); f = f[up[f].any(1)]; use = np.zeros(len(v), bool); use[f] = True; m = np.cumsum(use) - 1; return v[use], m[f]
_t = Body.tube
def _tube(s, pts, *a, **k): return _t(s, [list(p) if len(p) == 5 else list(p) + [p[3]] for p in pts], *a, **k)      # rows of 4 and 5 may mix
Body.tube = _tube
def chain(joints, soft=.5):
    "bones strung along z: joints = [(bone, z of its joint)] from the nose back. -> f(P, names) weights, each bone from its joint back to the next, blended over soft x the spacing"
    def f(P, names):
        z = P[:, 2]; W = np.zeros((len(P), len(names))); I = {n: i for i, n in enumerate(names)}; J = joints; left = np.ones(len(P))
        for k, (b, zj) in enumerate(J):
            if k + 1 < len(J): zn = J[k + 1][1]; w = soft * abs(zj - zn) if k else soft * abs(zn - (J[k + 2][1] if len(J) > k + 2 else zj)); t = sst(zn + w * .6, zn - w * .6, z)
            else: t = 0 * z
            W[:, I[b]] += left * (1 - t); left = left * t
        return W / W.sum(1, keepdims=True)
    return f
def lattice(axis_y, zr, r, n=26, long=1.35, over=1.75):
    """rows of overlapping scales on a long body that lies along z (the tips point to -z), as a snake or a fish wears them.
    axis_y(z): height of its axis; zr, r: radii along z; n (even): scales round it. -> f(P) = height 0..1.3, id, s, t, z and angle (0 = back) of the scale's middle, angle here"""
    zr, r = np.array(zr, float), np.array(r, float); zz = np.linspace(zr.min(), zr.max(), 4000); rr = np.interp(zz, zr, r) if zr[0] < zr[-1] else np.interp(zz, zr[::-1], r[::-1]); L = 2 * np.pi * rr / n * long; cum = np.concatenate([[0], np.cumsum((zz[1] - zz[0]) / L[:-1])])
    def f(P):
        th = np.arctan2(P[:, 0], P[:, 1] - axis_y(P[:, 2])); u = th / (2 * np.pi) * n; v = np.interp(P[:, 2], zz, cum); bh = np.full(len(P), -1.); out = [np.zeros(len(P)) for _ in range(5)]; i0 = np.floor(u)
        for di in (-1, 0, 1, 2):
            i = i0 + di; of = .5 * np.mod(i, 2); j0 = np.floor(v - of)
            for dj in (0, 1, 2):
                vr = j0 + dj + of + 1; s = (vr - v) / over; t = (u - i) / .98; at = np.abs(t); ok = (s > 0) & (s < 1); w = np.minimum(1, np.sqrt(np.clip(s, 0, 1) / .12)) * np.sqrt(np.clip(1 - np.clip((s - .4) / .6, 0, 1) ** 2.2, 0, 1)); ok &= at < w; e = np.where(ok, at / np.maximum(w, 1e-6), 0)
                h = np.where(ok, .15 + .8 * s + .32 * np.sqrt(np.clip(1 - e * e, 0, 1)), -1); m = h > bh; bh = np.where(m, h, bh); ide = np.modf(np.abs(np.sin(i * 12.9898 + (j0 + dj) * 78.233) * 43758.5453))[0]
                for a, q in zip(out, (ide, s, t, np.interp(vr - over * .5, cum, zz), i / n * 2 * np.pi)): a[m] = np.broadcast_to(q, len(P))[m]
        return (np.maximum(bh, 0), *out, th)
    return f
# a straight body that will bend: thin it out while it is wound into a gentle helix, so the light model keeps even rings along its length
_dc = K._decimate; WARP = [None]
class Long(Body):
    helix = (.03, .14, None)                                   # radius, pitch, fade(z) 0..1
    def surface(s, step=1): WARP[0] = s.helix; return Body.surface(s, step)
def _dec2(v, f, n, keep):
    w, WARP[0] = WARP[0], None
    if w is None: return _dc(v, f, n, keep)
    a, p, fade = w; off = lambda z: np.stack([np.sin(z * 2 * np.pi / p), np.cos(z * 2 * np.pi / p), 0 * z], 1) * a * (fade(z)[:, None] if fade else 1)
    q, t = _dc((v + off(v[:, 2])).astype(F), f, n, keep); return (q - off(q[:, 2])).astype(F), t
K._decimate = _dec2
@nb.njit(parallel=True, fastmath=True, cache=True)
def _poly(U, W, X, Y, out):
    n = len(X)
    for i in nb.prange(len(U)):
        d = 1e9; s = 1.0; j = n - 1
        for k in range(n):
            ex, ey = X[j] - X[k], Y[j] - Y[k]; wx, wy = U[i] - X[k], W[i] - Y[k]; t = min(1.0, max(0.0, (wx * ex + wy * ey) / (ex * ex + ey * ey + 1e-18))); bx, by = wx - ex * t, wy - ey * t; d = min(d, bx * bx + by * by)
            a, b, c = W[i] >= Y[k], W[i] < Y[j], ex * wy > ey * wx
            if (a and b and c) or (not a and not b and not c): s = -s
            j = k
        out[i] = s * np.sqrt(d)
def _round(O, n=2):
    for _ in range(n): N = np.roll(O, -1, 0); O = np.stack([O * .75 + N * .25, O * .25 + N * .75], 1).reshape(-1, 2)      # cuts the corners off an outline
    return O
class Fin:
    """a thin fin: an outline (u along the root, v outward, metres) laid in a plane at p0 with axes eu, ev; t0 -> t1 half thickness from root to edge;
    rays fan from the point fan = (u, v). bend: how far the tip curls along the plane's normal"""
    def __init__(s, p0, eu, ev, outline, t0, t1, fan, bone, bend=0., nr=26):
        s.p0 = np.array(p0, float); s.eu = unit(np.array(eu, float)); ev = np.array(ev, float); s.ev = unit(ev - s.eu * (ev @ s.eu)); s.n = np.cross(s.eu, s.ev); Q = np.array(outline, float); Q = np.concatenate([Q, Q[:1]]); Z = np.concatenate([Q, 0 * Q[:, :1]], 1); s.O = _round(Q[:-1]); s.t0, s.t1, s.fan, s.bone, s.bend, s.nr = t0, t1, fan, bone, bend, nr; s.h = max(q[1] for q in outline)
    def uvw(s, P): d = P - s.p0; u, v, w = d @ s.eu, d @ s.ev, d @ s.n; return u, v, w - s.bend * np.clip(v / s.h, 0, 1.2) ** 2
    def __call__(s, P):
        u, v, w = s.uvw(P); o = np.empty(len(P)); _poly(np.ascontiguousarray(u), np.ascontiguousarray(v), s.O[:, 0].copy(), s.O[:, 1].copy(), o); return np.maximum(o + .0004, np.abs(w) - (s.t0 + (s.t1 - s.t0) * sst(0, .8, v / s.h)))
    def add(s, b, k=.0015, pad=.004):
        C = s.p0 + s.O[:, :1] * s.eu + s.O[:, 1:] * s.ev; C = np.concatenate([C, C + s.n * s.bend]); fn(b, s, C.min(0) - pad, C.max(0) + pad, s.bone, k); return s
    def rays(s, P): u, v, w = s.uvw(P); a = np.arctan2(u - s.fan[0], v - s.fan[1]); r = np.hypot(u - s.fan[0], v - s.fan[1]); A = np.arctan2(s.O[:, 0] - s.fan[0], s.O[:, 1] - s.fan[1]); q = (a - A.min()) / max(1e-6, np.ptp(A)) * s.nr; return q, v / s.h      # ray number (whole = on a ray), 0..1 from root to edge
