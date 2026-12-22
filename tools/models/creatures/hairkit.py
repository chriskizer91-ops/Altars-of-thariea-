"""Shared by deer.py, horned.py and lynx.py: a coat that is really hair.
  Hair     three layers of combed streaks (hairs, locks, clumps) that follow the coat's lie without a gap or an edge; used for the relief AND the colour
  spikes   the standing locks: fans of thin tapered hairs, seen from every side, each hair with the colour of its own root
The coat's parts take mat='moss' (the game's mattest material, roughness .95) so that fur never shines like paint."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import sculptkit as sk
from sculptkit import *
@nb.njit(parallel=True, fastmath=True, cache=True)
def _comb(P, D, f, half, n, seed):
    "noise drawn out along the hair: the mean of n looks from a hair's root to its tip, heavier at the root"
    out = np.empty(P.shape[0], np.float32); o = seed * 17.31; h_ = sk._h
    for q in nb.prange(P.shape[0]):
        s = 0.0; w = 0.0; fq = f[q]; hq = half[q]
        for i in range(n):
            t = i / (n - 1.0); g = min(1.0, t * 5 + .25) * (1.0 - t) ** .7 + 1e-3; u = (t - .4) * 2 * hq
            x, y, z = (P[q, 0] - D[q, 0] * u) * fq + o, (P[q, 1] - D[q, 1] * u) * fq + o, (P[q, 2] - D[q, 2] * u) * fq + o; a0, b0, c0 = int(np.floor(x)), int(np.floor(y)), int(np.floor(z)); a, b, c = x - a0, y - b0, z - c0
            a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); c = c * c * (3 - 2 * c); v = 0.0
            for dk in (0, 1):
                for dj in (0, 1):
                    for di in (0, 1): v += h_(a0 + di, b0 + dj, c0 + dk) * (a if di else 1 - a) * (b if dj else 1 - b) * (c if dk else 1 - c)
            s += g * (v * 2 - 1); w += g * g
        out[q] = s / np.sqrt(w)
    return out
def comb(P, D, width, length, seed=0):
    "streaks of about unit spread (-2..2). width, length in metres: numbers, or one per spot (their ratio is best kept)"
    P = np.ascontiguousarray(np.asarray(P, np.float64)); D = np.ascontiguousarray(np.asarray(D, np.float64)); w = np.broadcast_to(np.asarray(width, float), len(P)); l = np.broadcast_to(np.asarray(length, float), len(P)); n = int(np.clip(np.median(l / w) * 1.15 + 2, 6, 26))
    return np.clip(_comb(P, D, np.ascontiguousarray(1 / w), np.ascontiguousarray(l * .5), n, float(seed)) * 2.9, -2.4, 2.4)
class Hair:
    """flow(P, N) -> lie of the coat; size(P) -> 0 short sleek hair .. 1 long hair (any number: it scales widths and lengths); w = width of (hair, lock, clump) in metres,
    r = how many widths long; depth = relief in metres of each layer"""
    def __init__(s, flow, scale=lambda P: np.ones(len(P)), w=(.0026, .0062, .0150), r=(12, 9, 6.5), depth=(.00042, .0007, .0011), amount=lambda P: 1.0, seed=1): s.__dict__.update(flow=flow, scale=scale, w=w, r=r, depth=depth, amount=amount, seed=seed)
    def lie(s, P, N): D = np.asarray(s.flow(P, N), F); return unit(D - N * (D * N).sum(1)[:, None])
    def layers(s, P, N):
        # the scale is set in steps, so that the streaks of two spots side by side still belong together
        D = s.lie(P, N); k = np.asarray(s.scale(P), float); st = np.clip(np.log2(np.maximum(k, .2)) * 2.0 + 6, 0, 12); a = np.floor(st); t = (st - a).astype(F); t = t * t * (3 - 2 * t); out = []
        for i in range(3):
            v = np.zeros(len(P), F)
            for lv in np.unique(np.concatenate([a, a + 1])):
                m0 = np.where(a == lv, 1 - t, np.where(a + 1 == lv, t, 0)); j = np.flatnonzero(m0 > .002)
                if len(j): q = 2 ** ((lv - 6) / 2.0); v[j] += m0[j] * comb(P[j], D[j], s.w[i] * q, s.w[i] * q * s.r[i], s.seed + i * 7 + lv)
            out.append(v / np.sqrt(t * t + (1 - t) ** 2))
        return out, k
    def relief(s, P, N):
        (f, m, g), k = s.layers(P, N); a = np.asarray(s.amount(P)); up = lambda v: .5 + .33 * v                    # hollow between the hairs, round on them
        return (k ** .7 * a * (s.depth[0] * up(f) + s.depth[1] * up(m) + s.depth[2] * up(g))).astype(F)
def spikes(n_max=9, fan=3, wide=.30, spread=1.1, long_=.055):
    """puts the standing hairs in place of the kit's blades. Every tuft costs 9 triangles: three straight thin hairs, or, where longer than long_, one bent lock"""
    def go(k, b, uvs, idx, P0, names):
        rng = np.random.default_rng(k.seed + 9); ch, lx, lift = k.tuft(k.P); ch = np.clip(np.broadcast_to(ch, len(k.P)).astype(float), 0, None); lx, lift = np.broadcast_to(lx, len(k.P)), np.broadcast_to(lift, len(k.P)); n = min(int(k.tufts), int((ch > 0).sum())); o = rng.choice(len(k.P), n, replace=False, p=ch / ch.sum())
        P, N, D, X, L, W, lf = [np.asarray(q, float) for q in (k.P[o], k.N[o], k.D[o], k.X[o], k.L[o] * lx[o], k.W[o], lift[o])]; big = L > long_; vs, ns, rs, ix, base = [], [], [], [], 0; sd = []
        def add(R, D, X, N, L, W, a, two):
            nonlocal base
            m = len(R); c, s = np.cos(a)[:, None], np.sin(a)[:, None]; d = unit(D * c + N * s); U = np.cross(d, X); U = U * np.sign((U * N).sum(1) + 1e-9)[:, None]; w = (W * .5)[:, None]; r0 = R - N * (W * .35)[:, None] - d * (W * .5)[:, None]; ring = lambda q, w: [q - X * w, q + X * w, q + U * w * 1.1]
            if two: mid = r0 + d * (L * .48)[:, None]; tip = mid + unit(D * np.cos(a * .3)[:, None] + N * np.sin(a * .3)[:, None] + V(0, -.28, 0) + X * rng.normal(0, .16, m)[:, None]) * (L * .56)[:, None]; v = ring(r0, w * .8) + ring(mid, w * 1.0) + [tip]; T = [[0, 1, 4], [0, 4, 3], [1, 2, 5], [1, 5, 4], [2, 0, 3], [2, 3, 5], [3, 4, 6], [4, 5, 6], [5, 3, 6]]
            else: tip = r0 + d * L[:, None] + X * (rng.normal(0, .08, m) * L)[:, None] + V(0, -.10, 0) * L[:, None]; v = ring(r0, w) + [tip]; T = [[0, 1, 3], [1, 2, 3], [2, 0, 3]]
            v = np.stack(v, 1); T = np.array(T); q = v.shape[1]; f = v[:, T]; g = np.cross(f[:, :, 1] - f[:, :, 0], f[:, :, 2] - f[:, :, 0]); s_ = ((f.mean(2) - v.mean(1, keepdims=True)) * g).sum(2).mean(1) < 0; I = base + np.arange(m)[:, None, None] * q + T; I[s_] = I[s_][:, :, ::-1]; base += m * q
            sl = np.array(([-1, 1, 0] * (q // 3)) + [0])[None, :, None]; nn = unit(N[:, None] * 1.0 + X[:, None] * sl * .30)
            vs.append(v.reshape(-1, 3)); ns.append(nn.reshape(-1, 3)); rs.append(np.repeat(R, q, 0)); ix.append(I.reshape(-1, 3)); sd.append(np.tile(np.array({4: [[-1, -1], [1, -1], [0, -1], [0, 1.6]], 7: [[-1, -1.3], [1, -1.3], [0, -1.3], [-1, .3], [1, .3], [0, .3], [0, 1.7]]}[q], float), (m, 1)))
        j = big; r = lambda n, a: 1 + a * rng.normal(0, 1, n).clip(-2, 2)
        if j.any(): add(P[j], D[j], X[j], N[j], L[j] * r(j.sum(), .18), W[j] * wide * 1.45, lf[j] * r(j.sum(), .35), True)
        j = ~big
        for i in range(fan):
            m = int(j.sum())
            if not m: break
            q = (i - (fan - 1) / 2) / fan; R = P[j] + X[j] * (W[j] * (q * 1.5 + rng.normal(0, .25, m)))[:, None] + D[j] * (L[j] * rng.uniform(-.2, .25, m))[:, None]; D1 = unit(D[j] + X[j] * (q * .28 * spread + rng.normal(0, .10, m))[:, None]); D1 = unit(D1 - N[j] * (D1 * N[j]).sum(1)[:, None]); add(R, D1, np.cross(N[j], D1), N[j], L[j] * r(m, .24), W[j] * wide, lf[j] * r(m, .4), False)
        v, nn, R, I, d2 = np.concatenate(vs), np.concatenate(ns), np.concatenate(rs), np.concatenate(ix), np.concatenate(sd)
        # each hair reads a small patch of the coat's picture at its own root, laid along the picture of that triangle
        fc = (P0[idx[:, 0]] + P0[idx[:, 1]] + P0[idx[:, 2]]) / 3; J = cKDTree(fc).query(R)[1]; A, B, C = P0[idx[J, 0]], P0[idx[J, 1]], P0[idx[J, 2]]; e0, e1, q = B - A, C - A, R - A; dt = lambda x, y: (x * y).sum(1); d00, d01, d11, d20, d21 = dt(e0, e0), dt(e0, e1), dt(e1, e1), dt(q, e0), dt(q, e1); de = np.maximum(d00 * d11 - d01 * d01, 1e-14)
        bv, bw = np.clip((d11 * d20 - d01 * d21) / de, .12, .76), np.clip((d00 * d21 - d01 * d20) / de, .12, .76); s = np.maximum((bv + bw) / .86, 1); bv, bw = bv / s, bw / s; uv = uvs[idx[J, 0]] * (1 - bv - bw)[:, None] + uvs[idx[J, 1]] * bv[:, None] + uvs[idx[J, 2]] * bw[:, None]; uv = uv + d2 * spikes.px
        w = b.weights(R, names=names) if b.wmat is None else b.wmat(R, names); log('  hairs', n, 'tufts,', len(I), 'triangles'); return v.astype(F), nn.astype(F), np.clip(uv, 0, 1).astype(F), w, I
    return go
spikes.px = 1.2 / 1024
def shade(col, lay, k=(.13, .10, .09), warm=None, cool=None):
    "the light and dark of the hairs. lay = the three layers; warm, cool: colours the locks lean to"
    f, m, g = lay; col = col * np.clip(1 + k[0] * f + k[1] * m + k[2] * g, .45, 1.6)[:, None]
    return col
