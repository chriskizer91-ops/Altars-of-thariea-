"""Land birds: Nightwing the great owl, the raven, the crow. One bird, reshaped three times.
The body and head are sculpted (one skin). The flight feathers, coverts, tail and the loose body feathers are real separate feathers
('cards'): each has a source sheet with shaft and barbs, baked onto a few triangles. Every wing feather is laid out twice, spread (as the
model rests) and folded on the bird's flank, and its bone weights are solved so that the game's own fold move takes it from one to the other."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import sculptkit as K
from sculptkit import *
KIND = sys.argv[1] if len(sys.argv) > 1 else 'raven'; OUT = sys.argv[2]; PRE = '--preview' in sys.argv
owl, crow = KIND == 'nightwing', KIND == 'crow'; k = .78 if crow else 1.0; rng = np.random.default_rng(4)

# ================================================================================================ the feather cards
M_ = 25; SS = np.linspace(0, 1, M_)
class Cards:
    "separate feathers. Sheets with own=True get their own painting, the others borrow one (mirror=True: the right-hand twin)"
    coats_ = None
    def __init__(s, name, mat, tex=1.0, hi=(150, 28)):
        s.name, s.mat, s.tex, s.hi = name, mat, tex, hi; s.res = .001; s.sym = False; s.tris = 0; s.keep = None; s.veins = True; s.glow = None; s.flat = False; s.detail = s._detail; s.paint = None; s.S = []; s.D = np.full((2, 2, 2), 9, F); s.stage = 0; s.lam = .05; s.wmat = lambda P, names: s.W[s.vid[s.vm]]; s.coats = [Twins(s)]; s.solve = []
    def add(s, C, B, N, w, wr=None, cam=.12, th=.0008, edge=.8, taper=.5, tilt=0., side=1, rows=(0, .2, .42, .62, .8, .93, 1), nt=2, own=True, like=None, mirror=False, W=None, fold=None, **info):
        f = lambda a: np.stack([np.interp(SS, np.linspace(0, 1, len(a)), np.asarray(a, float)[:, i]) for i in range(3)], 1)
        s.S.append(dict(C=f(C), B=f(B), N=f(N), wl=np.asarray(w, float), wr=np.asarray(w if wr is None else wr, float), cam=cam, th=th, edge=edge, taper=taper, tilt=tilt, side=side, rows=np.array(rows), nt=nt, own=own, like=like, mirror=mirror, W=W, fold=fold, info=info)); return len(s.S) - 1
    def _ev(s, q, S, T):
        I = lambda a: np.stack([np.interp(S, SS, a[:, i]) for i in range(a.shape[1])], 1); C, B, N = I(q['C']), I(q['B']), I(q['N']); w = np.where(T < 0, np.interp(S, SS, q['wl']), np.interp(S, SS, q['wr']))
        return C + B * (T * w)[:, None] + N * (-q['cam'] * w * T * T - q['tilt'] * T * w + q['side'] * q['th'] * (1 - q['edge'] * T * T) * (1 - q['taper'] * S))[:, None], N
    def build(s):
        V_, T_, N_, base, sh, ss, tt, F_ = [], [], [], [], [], [], [], []; n = 0
        for i, q in enumerate(s.S):
            r, c = q['rows'], np.linspace(-1, 1, q['nt'] + 1); S = np.concatenate([np.repeat(r[:-1], len(c)), [1.]]); T = np.concatenate([np.tile(c, len(r) - 1), [0.]]); P, N = s._ev(q, S, T); m = len(c); f = []
            for a in range(len(r) - 2):
                for b in range(m - 1): p = a * m + b; f += [[p, p + 1, p + m], [p + 1, p + m + 1, p + m]] if b < (m - 1) / 2 else [[p, p + 1, p + m + 1], [p, p + m + 1, p + m]]
            a = (len(r) - 2) * m; f += [[a + b, a + b + 1, a + m] for b in range(m - 1)]; f = np.array(f)
            if q['side'] < 0: f = f[:, ::-1]
            base.append(n); V_.append(P); F_.append(f + n); sh.append(np.full(len(P), i)); ss.append(S); tt.append(T); N_.append(N * (1 if q['side'] >= 0 else -1)); n += len(P)
        s.base = np.array(base); s.V, s.Fa, s.sh, s.s, s.t = np.concatenate(V_), F_, np.concatenate(sh), np.concatenate(ss), np.concatenate(tt); s.nn = np.array([len(v) for v in V_]); s.V0 = s.V.copy(); s.names = None; s.Wd = {}
        s._weights()
        g = np.zeros_like(s.V); fa = np.concatenate(F_); e = np.cross(s.V[fa[:, 1]] - s.V[fa[:, 0]], s.V[fa[:, 2]] - s.V[fa[:, 0]])
        for j in range(3): np.add.at(g, fa[:, j], e)
        s.Nv = unit(g); B = np.concatenate([np.stack([np.interp(ss[i], SS, q['B'][:, a]) for a in range(3)], 1) for i, q in enumerate(s.S)]); s.Nv = unit(s.Nv + B * (.30 * s.t)[:, None])
        s._shade(); s.V, s.Nv = s.V.astype(F), s.Nv.astype(F); own = np.array([q['own'] for q in s.S]); s.vid = np.flatnonzero(own[s.sh]); re = np.full(n, -1); re[s.vid] = np.arange(len(s.vid)); s.lowf = re[np.concatenate([F_[i] for i in np.flatnonzero(own)])]; s.lowv = s.V[s.vid]; s.stage = 0; return s
    def _weights(s):
        s.W = np.zeros((len(s.V), len(NAMES))); sk, fo = [], []
        for i, q in enumerate(s.S):
            sl = np.arange(s.base[i], s.base[i] + s.nn[i])
            if isinstance(q['W'], dict): s.W[sl] = [q['W'].get(n, 0.) for n in NAMES]
            elif q['W'] == 'skin': sk.append(sl)
            elif q['W'] == 'fold' and q['own']: fo.append((i, sl))
        if sk: sk = np.concatenate(sk); s.W[sk] = BODY.weights(s.V[sk].astype(F), names=NAMES)
        s.nfold = None
        if fo:
            T, TN = [], []
            for i, sl in fo: f = s.S[i]['fold']; q = {**s.S[i], **f}; P, N = s._ev(q, s.s[sl], s.t[sl]); T.append(P); TN.append(N * (1 if q['side'] >= 0 else -1))
            sl = np.concatenate([x for _, x in fo]); s.V[sl], s.W[sl], s.G = FOLD.solve(s.V[sl], np.concatenate(T), lam=s.lam); s.nfold = (sl, np.concatenate(TN)); s.T = np.concatenate(T); s.fo = fo
    def _shade(s):                                                                               # a folded wing shows its underside: lean those normals so that they face out when folded
        if s.nfold is None: return
        sl, n = s.nfold; L = FOLD.lin(s.W[sl]); g = np.linalg.norm(np.einsum('nij,nj->ni', L, s.Nv[sl]), axis=1, keepdims=True); m = s.nn; sd = np.array([q['side'] for q in s.S])[s.sh[sl]]; lam = np.where(sd < 0, .30, 3.)[:, None, None]
        A = np.einsum('nji,njk->nik', L, L) + lam * np.eye(3); b_ = np.einsum('nji,nj->ni', L, unit(n + V(0, .35, 0)) * .8) + lam[:, 0] * s.Nv[sl]; s.Nv[sl] = unit(np.linalg.solve(A, b_[..., None])[..., 0])
    def surface(s):                                                                              # the source model: every feather with its shaft and barbs raised
        a, b = s.hi if not PRE else (40, 10); VV, FF, n = [], [], 0; u, v = np.meshgrid(np.linspace(0, .999, a), np.linspace(-1, 1, b), indexing='ij'); u, v = u.ravel(), v.ravel(); g = np.arange(a * b).reshape(a, b); f = np.concatenate([np.stack([g[:-1, :-1], g[:-1, 1:], g[1:, 1:]], -1).reshape(-1, 3), np.stack([g[:-1, :-1], g[1:, 1:], g[1:, :-1]], -1).reshape(-1, 3)])
        for q in s.S:
            if not q['own']: continue
            P, N = s._ev(q, u, v); h = barbs(u, v, q['info'].get('L', .1), np.interp(u, SS, q['wr']), q['info'].get('id', 0)); VV.append(P + N * (h * (1 if q['side'] >= 0 else -1))[:, None]); FF.append(f + n); n += len(P)
        return np.concatenate(VV).astype(F), np.concatenate(FF)
    def _co(s, P): return [np.full(len(P), -50.)] * 3, np.ones(len(P), F)
    def project(s, P, it=3):
        if len(P) == len(s.lowv) and s.stage == 0: return P
        s.Q = P; return P
    def normal(s, P):
        if s.stage == 0: return s.Nv[s.vid]
        if s.stage == 1: return s.Nv[s.vid[s.vm]]
        return s.Nt
    def raster(s, idx, tri, bc):
        g = s.vid[s.vm]; I = g[idx[tri]]; s.ts = (s.s[I] * bc).sum(1); s.tt = (s.t[I] * bc).sum(1); s.tsh = s.sh[I[:, 0]]; s.Nt = unit((s.Nv[I] * bc[..., None]).sum(1)).astype(F)
        J = lambda k_, d=0.: np.array([q['info'].get(k_, d) for q in s.S])[s.tsh]; s.J = J; s.tL = J('L', .1); D = np.zeros((len(tri), 3), F); Bb = D.copy(); w = np.zeros(len(tri), F)
        for i in np.unique(s.tsh):
            m = s.tsh == i; q = s.S[i]; S = s.ts[m]; Bb[m] = np.stack([np.interp(S, SS, q['B'][:, a]) for a in range(3)], 1); T = np.gradient(q['C'], axis=0); D[m] = np.stack([np.interp(S, SS, T[:, a]) for a in range(3)], 1); w[m] = np.maximum(np.interp(S, SS, q['wr']), 1e-4)
        s.tD, s.tB, s.tw = unit(D), unit(Bb), w; s.stage = 2
    def _detail(s, X, N): d = X - s.Q; return barbs(np.clip(s.ts + (d * s.tD).sum(1) / s.tL, 0, 1), s.tt + (d * s.tB).sum(1) / s.tw, s.tL, s.tw, s.J('id'))
def barbs(s, t, L, w, i):
    "height of a feather's face: the shaft, the slanted barbs, a few splits in the vane"
    x, y = s * L, np.abs(t) * w; p = BARB; q = (x - y * .75) / p; h = SHAFT * np.exp(-(y / (SHAFT * 1.6)) ** 2) * (1.1 - s) * 1.6 + p * .016 * np.sin(q * 6.283) + p * .018 * np.sin(q * 6.283 * .37 + 4 * i)
    P = np.stack([q * .16, np.sign(t) * 3 + 9 * i, np.full(len(np.atleast_1d(q)), 1.) * i * 31], 1); return h - p * .20 * sst(.62, .80, noise(P, 1.)) * sst(.35, .8, np.abs(t))
class Twins:
    "the feathers that borrow a painting: right-hand wing feathers, and the many small body feathers"
    kind = 'cards'; tufts = 1; tuft = None
    def __init__(s, c): s.c = c
    def plant(s, *a): return s
    def near(s, Q): return None
    def eval(s, Q, nn): z = np.zeros((len(Q), 5), F); z[:, 1] = s.c.J('id') % 1.0; z[:, 2] = s.c.ts; z[:, 3] = s.c.tt; return z
    def make(s, uvs, idx, P0, names):
        c = s.c; g = c.vid[c.vm]; own = c.sh[g]; tri0 = own[idx[:, 0]]; P, N, U, W, I = [], [], [], [], []; n = 0; mir = [names.index('r_' + b[2:] if b.startswith('l_') else 'l_' + b[2:] if b.startswith('r_') else b) for b in names]; cache = {}
        for i, q in enumerate(c.S):
            if q['own']: continue
            m = q['like']
            if m not in cache: nv = np.flatnonzero(own == m); re = np.full(len(g), -1); re[nv] = np.arange(len(nv)); cache[m] = (nv, re[idx[tri0 == m]], g[nv] - c.base[m])
            nv, t, loc = cache[m]
            if q['mirror']:
                a = q['nt'] + 1; last = len(c.S[m]['rows'][:-1]) * a; l2 = np.where(loc >= last, loc, loc // a * a + (a - 1 - loc % a)); v = c.base[m] + l2; P.append(c.V[v] * V(-1, 1, 1)); N.append(c.Nv[v] * V(-1, 1, 1)); W.append(c.W[v][:, mir])
            else: v = c.base[i] + loc; P.append(c.V[v]); N.append(c.Nv[v]); W.append(c.W[v])
            U.append(uvs[nv]); I.append(t + n); n += len(nv)
        if not n: return P0[:0], P0[:0], uvs[:0], np.zeros((0, len(names))), idx[:0]
        return tuple(np.concatenate(a) for a in (P, N, U, W, I))
# the kit's own steps, told about cards
_cur = [None]; _l, _d, _u, _r, _t = K._largest, K._decimate, K._unwrap, K._raster, K._tufts
def lg(v, f, b): _cur[0] = b; return (v, f) if isinstance(b, Cards) else _l(v, f, b)
def dc(v, f, n, keep): b = _cur[0]; return (b.lowv, b.lowf) if isinstance(b, Cards) else _d(v, f, n, keep)
_q = []
def uw(L, AW, AH):
    o = _u(L, AW, AH); _q[:] = [b for _, _, b in L]
    for (_, _, b), r in zip(L, o):
        if isinstance(b, Cards): b.vm, b.stage = r[0], 1
    return o
def rs(uv, idx, W, H):
    px, bc, tri = _r(uv, idx, W, H); b = _q.pop(0)
    if isinstance(b, Cards): b.raster(idx, tri, bc)
    return px, bc, tri
K._largest, K._decimate, K._unwrap, K._raster, K._tufts = lg, dc, uw, rs, lambda c, *a: c.make(*a[1:]) if isinstance(c, Twins) else _t(c, *a)

class Down(Coat):
    "the kit's coat, its few bare spots filled level (bare spots glint)"
    def eval(s, Q, nn): z = Coat.eval(s, Q, nn); m = z[:, 4] < .5; z[m, 0] = .55 * s.H[nn[m, 0]]; z[m, 1] = s.id[nn[m, 0]]; z[m, 2] = .5; return z

def vane(W, root=.3, tip=.55, sharp=2.4, full=.25): return W * np.minimum(1, root + (1 - root) * sst(0, full, SS)) * np.sqrt(np.maximum(0, 1 - np.clip((SS - tip) / (1 - tip), 0, 1) ** sharp)) + 1e-5
class SB(Body):
    "a kit body whose numbers are given at raven size and scaled by k"
    def tube(s, pts, bone, k_=.02, **a): return Body.tube(s, np.asarray(pts, float) * k, bone, k=a.pop('k', k_) * k, **a)
    def ball(s, c, r, bone, k_=.02, **a): return Body.ball(s, np.asarray(c, float) * k, np.asarray(r, float) * k, bone, k=a.pop('k', k_) * k, **a)

# ================================================================================================ the birds
CHMAX = .5
def off_body(P):
    "distance from the body, also outside the sculpture's box"
    h = np.array(BODY.D.shape) * BODY.res + BODY.lo - 2 * BODY.res; Q = np.clip(np.abs(P) * [1, 0, 0] + P * [0, 1, 1], BODY.lo + [0, BODY.res, BODY.res], h); return BODY.sdf(Q.astype(F)) + np.linalg.norm(np.abs(P) * [1, 0, 0] + P * [0, 1, 1] - Q, axis=1)
class Fold:
    "the game's folding move (PLANS.perch), and the weights that carry a point from the spread wing to its place on the folded one"
    def __init__(s, S, E, fold, foldP, foldS):
        cx, sx, cy, sy, cz, sz = [f(a) for a in fold[:3] for f in (np.cos, np.sin)]; R = np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]]) @ np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]) @ np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]])
        S, E = np.array(S), np.array(E); s.S, s.E = S, E; s.L0 = foldS[0] * R; s.L1 = s.L0 * foldS[1]; s.b0 = S + foldP - s.L0 @ S; s.b1 = s.b0 + s.L0 @ E - s.L1 @ E
    def a0(s, P): return P @ s.L0.T + s.b0
    def a1(s, P): return P @ s.L1.T + s.b1
    def lin(s, W): i0, i1, i2 = [NAMES.index(n) for n in ('l_wing0', 'l_wing1', 'l_wing2')]; return W[:, i0, None, None] * s.L0 + (W[:, i1] + W[:, i2])[:, None, None] * s.L1 + (1 - W[:, i0] - W[:, i1] - W[:, i2])[:, None, None] * np.eye(3)
    def solve(s, O, T, lam=.10, mu=.0006, stay=.0010):
        P = O.copy(); n = len(O); u = O[:, 0] - s.S[0]; e = s.E[0] - s.S[0]; h = sst(e * .72, e * 1.25, u); w = np.stack([h * .85, np.zeros(n)], 1); w0 = w.copy()          # w: hand, chest; the rest is the arm
        for it in range(6):
            A, B, C = s.a0(P), s.a1(P), P; d1, d2 = B - A, C - A; r = T - A; G = np.empty((n, 2, 2)); G[:, 0, 0] = (d1 * d1).sum(1) + stay; G[:, 1, 1] = (d2 * d2).sum(1) + mu; G[:, 0, 1] = G[:, 1, 0] = (d1 * d2).sum(1); y = np.stack([(d1 * r).sum(1) + stay * w0[:, 0], (d2 * r).sum(1)], 1); st = 1 / (G[:, 0, 0] + G[:, 1, 1])
            for _ in range(400):
                w = w - (np.einsum('nij,nj->ni', G, w) - y) * st[:, None]; w = np.maximum(w, 0); w[:, 1] = np.minimum(w[:, 1], CHMAX); q = w.sum(1); o = q > 1; w[o] = np.maximum(w[o] - ((q[o] - 1) / 2)[:, None], 0); w[o] /= np.maximum(w[o].sum(1), 1)[:, None]
            L = (1 - w.sum(1))[:, None, None] * s.L0 + w[:, 0, None, None] * s.L1 + w[:, 1, None, None] * np.eye(3); M = (1 - w.sum(1))[:, None] * s.a0(O) + w[:, :1] * s.a1(O) + w[:, 1:] * O
            dl = np.linalg.solve(np.einsum('nji,njk->nik', L, L) + lam * np.eye(3), np.einsum('nji,nj->ni', L, T - M)[..., None])[..., 0]; P = O + dl
        G = (1 - w.sum(1))[:, None] * s.a0(P) + w[:, :1] * s.a1(P) + w[:, 1:] * P; W = np.zeros((n, len(NAMES))); f = sst(s.E2x - .10 * k, s.E2x + .06 * k, P[:, 0]); W[:, NAMES.index('l_wing0')] = 1 - w.sum(1); W[:, NAMES.index('l_wing1')] = w[:, 0] * (1 - f); W[:, NAMES.index('l_wing2')] = w[:, 0] * f; W[:, NAMES.index('chest')] = w[:, 1]
        log('  fold: off target by %.1f mm (worst %.1f), spread wing moved %.1f mm (worst %.1f)' % tuple(1000 * x for x in (np.linalg.norm(G - T, axis=1).mean(), np.linalg.norm(G - T, axis=1).max(), np.linalg.norm(P - O, axis=1).mean(), np.linalg.norm(P - O, axis=1).max()))); return P, W, G

class Wing:
    """where every feather lies, spread and folded. j runs along the wing: 0 the innermost secondary, n-1 the outermost primary.
    w: S (shoulder), reach [x, y, z from the shoulder] of the leading edge, u (feather roots along it), a (degrees: 0 back, 90 out), L, W, th (folded: degrees below the back line), lf (folded length / spread), top (folded back line)"""
    def __init__(s, w): s.w = w; s.n = len(w['u']); s.R = spline(np.array(w['reach'], float), 60); s.Ru = s.R[:, 0]; s.top = spline(np.array(w['top'], float), 60); s.off = w['off']
    def j(s, key, j): return np.interp(j, np.arange(s.n), s.w[key])
    def root(s, u, back=0.): return np.array(s.w['S']) + np.array([np.interp(u, s.Ru, s.R[:, 1 * i]) for i in range(3)]) - [0, 0, back]
    def spread(s, j, r0, L):
        a, bend = np.radians(s.j('a', j)), np.radians(s.w['bend']) * (.4 + .6 * s.j('prim', j)); p = s.root(s.j('u', j)); D = lambda a: np.array([np.sin(a), 0, -np.cos(a)]); q = np.linspace(0, 1, M_); d = np.stack([D(a + bend * (.35 - x)) for x in q]); d[:, 1] = -s.w['droop'] * (.3 + q)
        C = p + D(a) * r0 + np.concatenate([[np.zeros(3)], np.cumsum((d[1:] + d[:-1]) / 2, 0) / (M_ - 1)]) * L; B = np.stack([-d[:, 2], 0 * q, d[:, 0]], 1); B = unit(B); return C, B, np.cross(B, unit(d))
    def folded(s, j, r0, L, out):
        "the same feather on the flank: C, B, N (N points in, at the body)"
        u = s.j('u', j); e = FOLD.E[0] - FOLD.S[0]; R0 = s.root(u); z = (FOLD.a0(R0[None])[0] if u < e else FOLD.a1(R0[None])[0])[2] + s.w.get('fz', 0); t = np.clip(np.interp(-z, -s.top[:, 2], np.linspace(0, 1, 60)), 0, 1); p = np.array([np.interp(t, np.linspace(0, 1, 60), s.top[:, i]) for i in range(3)]); lf = s.j('lf', j); th = np.radians(s.j('th', j))
        q = np.linspace(0, 1, M_)[:, None]; th2 = th * (1.15 - .45 * q); d = np.concatenate([0 * q, -np.sin(th2), -np.cos(th2)], 1); C = p + d[0] * r0 * lf + np.concatenate([[np.zeros(3)], np.cumsum((d[1:] + d[:-1]) / 2, 0) / (M_ - 1)]) * L * lf
        tx = np.interp(-C[:, 2], -s.top[:, 2], s.top[:, 0]) + s.w.get('roof', 0) * sst(-.07, -.16, C[:, 2]) * np.maximum(0, np.interp(-C[:, 2], -s.top[:, 2], s.top[:, 1]) - C[:, 1]); C[:, 0] = tx; g = np.tile([1., .25, 0], (M_, 1)); off = s.off + out
        for _ in range(14): dd = off_body(C); C[:, 0] += np.maximum(off - dd, 0) * .9
        n = BODY.normal(C.astype(F)); near = sst(.03 * k, .008 * k, off_body(C))[:, None]; n = unit(n * near + unit(np.stack([1 + 0 * q[:, 0], .25 + s.w.get('roof', 0) * .9 * sst(-.07, -.16, C[:, 2]), 0 * q[:, 0]], 1)) * (1 - near) + V(.35, 0, 0)); n = K.ndi.gaussian_filter1d(n, 3, axis=0, mode='nearest'); C[:, 0] = K.ndi.gaussian_filter1d(C[:, 0], 1.5, mode='nearest')
        d = unit(np.gradient(C, axis=0)); n = unit(n - d * (n * d).sum(1)[:, None]); N = -n; B = np.cross(d, N); return C, B, N
    def feather(s, cards, j, r0, L, W, Wr=None, wf=.85, layer=0., out=0., sides=(1, -1), rows=None, nt=2, **info):
        "adds the feather to the left wing and its twin to the right"
        C, B, N = s.spread(j, r0, L); f = s.folded(j, r0, L, out); fl = dict(C=f[0], B=f[1], N=f[2]); fl = {a: np.stack([np.interp(SS, np.linspace(0, 1, M_), b_[:, i]) for i in range(3)], 1) for a, b_ in fl.items()}; Wr = W if Wr is None else Wr; wf = wf * (1 if s.j('prim', j) < .5 else .8); fl.update(wl=W * wf, wr=Wr * wf); C = C + N * layer
        for sd in sides:
            i = cards.add(C, B, N, W, wr=Wr, tilt=s.w['tilt'], side=sd, rows=rows if rows is not None else (0, .2, .42, .62, .8, .93, 1), nt=nt, W='fold', fold=fl, L=L, j=j, under=float(sd < 0), **info); cards.add(C, B, N, W, wr=Wr, side=sd, rows=cards.S[i]['rows'], nt=nt, own=False, like=i, mirror=True, W='twin', L=L)
    def arm(s, cards, w, th, u1, **info):
        "the fleshy leading edge: a lens-shaped sleeve from the shoulder to the hand"
        uu = np.linspace(s.w.get('u0', -.01 * k), u1, M_); C = np.array([s.root(u) for u in uu]); C[:, 2] -= w * .35; d = unit(np.gradient(C, axis=0)); N = unit(V(0, 1, 0) - d * d[:, 1:2]); B = np.cross(d, N); R0 = np.array([s.root(u) for u in uu]); e = FOLD.E[0] - FOLD.S[0]; z = np.where(uu < e, FOLD.a0(R0)[:, 2], FOLD.a1(R0)[:, 2]) + s.w.get('fz', 0)
        Cf = np.stack([np.interp(-z, -s.top[:, 2], s.top[:, i]) for i in (0, 1)] + [z], 1)
        for _ in range(14): Cf[:, 0] += np.maximum(s.off - off_body(Cf), 0) * .9
        df = unit(np.gradient(Cf, axis=0)); n = V(1, .35, 0); n = unit(n - df * (df @ n)[:, None]); Bf = np.cross(df, -n); W = w * np.sqrt(np.clip(1 - ((SS - .3) / .72) ** 2 * (SS > .3) - ((.3 - SS) / .32) ** 2 * (SS < .3), .0001, 1)) * (1 - .45 * SS)
        for sd in (1, -1):
            i = cards.add(C, -B, N, W, side=sd, th=th, edge=1., cam=0, rows=np.linspace(0, 1, 10), nt=4, W='fold', fold=dict(C=Cf, B=-Bf, N=-n, wl=W * .85, wr=W * .85, th=th * .7), L=u1, under=float(sd < 0), **info); cards.S[i]['B'] *= -1; cards.S[i]['fold']['B'] = cards.S[i]['fold']['B'] * -1
            cards.add(C, B, N, W, side=sd, rows=cards.S[i]['rows'], nt=4, own=False, like=i, mirror=True, W='twin', L=u1)

def plumes(cards, n, where, size, flow, lift, variants=6, rows=(0, .4, .78, 1), nt=2, seed=1, jit=.12, cam=.10, shape=None, spread=1., **info):
    "small loose feathers laid on the body, rooted under the skin, their tips lifting: they give the outline its layers"
    r = np.random.default_rng(seed); v, f = BODY.surface(3); a, b, c = v[f[:, 0]], v[f[:, 1]], v[f[:, 2]]; ar = np.linalg.norm(np.cross(b - a, c - a), axis=1); ct = (a + b + c) / 3; pr = ar * np.clip(where(ct, BODY.normal(ct)), 0, None); P = ct[r.choice(len(f), n * 14, p=pr / pr.sum())]; L, W = [np.broadcast_to(x, len(P)) for x in size(P)]
    lo, hi = .02, 3.
    for _ in range(12):                                                                          # the spacing that leaves about n
        m = np.sqrt(lo * hi); R = m * np.sqrt(L * W); pq = cKDTree(P).query_pairs(float(R.max()), output_type='ndarray'); d = np.linalg.norm(P[pq[:, 0]] - P[pq[:, 1]], axis=1); pq = pq[d < np.minimum(R[pq[:, 0]], R[pq[:, 1]])]; ke = K._poisson(len(P), pq) if len(pq) else np.ones(len(P), bool)
        if ke.sum() > n: lo = m
        else: hi = m
    P = P[ke]; L = L[ke]; W = W[ke]; P = P[:n]; L, W = L[:n] * (1 + .12 * r.normal(size=len(P))), W[:n]; p = BODY.project(P.astype(F)); D = np.asarray(flow(p, BODY.normal(p)), F); D = D + jit * r.normal(size=D.shape); C, NN = [], []; h = lift(p) if callable(lift) else lift; m = 7
    for i in range(m):
        N = BODY.normal(p) if i == 0 else np.where(on[:, None], BODY.normal(p), NN[-1]); D = unit(D - N * (D * N).sum(1)[:, None]); C.append(p + N * (-.0012 * k + h * (i / (m - 1)) ** 1.3)[:, None] if np.ndim(h) else p + N * (-.0012 * k + h * (i / (m - 1)) ** 1.3)); NN.append(N); p = (p + D * (L / (m - 1))[:, None]).astype(F); on = np.abs(BODY.sdf(p)) < .007 * k; p[on] = BODY.project(p[on], 2); 
    C, NN = np.stack(C, 1), np.stack(NN, 1); base = len(cards.S); shp = shape if shape is not None else vane(1., root=.55, tip=.35, sharp=2., full=.4)
    for i in range(len(P)):
        d = unit(np.gradient(C[i], axis=0)); n_ = unit(NN[i] - d * (NN[i] * d).sum(1)[:, None]); o = i < variants; cards.add(C[i], np.cross(d, n_), n_, W[i] * .5 * shp, cam=cam, th=0, rows=rows, nt=nt, own=o, like=None if o else base + int(r.integers(variants)), W='skin', L=float(L[i]), id=float(i % 97) + r.random(), under=0., **info)
    return cards

def feathers_flow(P, N): return FLOW(P, N)
BIRDS = dict(
    raven=dict(land='northwood', name='Raven', legs='#17161a'), crow=dict(land='harvest', name='Crow', legs='#17161a'), nightwing=dict(land='northwood', name='Nightwing, the great owl'))[KIND]
if not owl:
    # ============================================================================================ raven and crow (numbers at raven size)
    BONES = [('root', None, [0, 0, 0]), ('hips', 'root', [0, .150, -.024]), ('chest', 'hips', [0, .190, .055]), ('neck', 'chest', [0, .222, .100]), ('head', 'neck', [0, .266, .138]), ('jaw', 'head', [0, .265, .172]), ('tail', 'hips', [0, .150, -.120]), ('l_leg', 'hips', [.027, .148, -.004]), ('l_foot', 'l_leg', [.028, .010, .006]),
             ('l_wing0', 'chest', [.036, .212, .074]), ('l_wing1', 'l_wing0', [.236, .214, .05]), ('l_wing2', 'l_wing1', [.40, .206, .04])]
    BONES = [(a, b, [x * k for x in c]) for a, b, c in BONES]; SHAFT, BARB = .0009 * k, .0021 * k
    CR = Creature(KIND, BIRDS['land'], BIRDS['name'], BONES, atlas=1024, vein=22); NAMES = [b[0] for b in CR.bones]
    b = SB('body', res=(.0011 if not PRE else .002) * k, tris=5200, tex=1.15); BODY = b
    b.tube([[0, .1445, -.186, .006, .0030], [0, .1465, -.165, .015, .0065], [0, .151, -.120, .028, .021]], 'tail', .03)
    b.tube([[0, .150, -.135, .022, .017], [0, .151, -.115, .031, .025], [0, .157, -.075, .046, .042], [0, .168, -.025, .057, .055], [0, .185, .025, .061, .060], [0, .203, .068, .054, .054], [0, .214, .098, .040, .042]], [('hips', 0), ('chest', .55)], .02)
    b.ball([0, .172, .078], [.047, .046, .036], 'chest', .03)                                                                                  # the deep breast
    b.tube([[0, .198, .066, .050, .054], [0, .225, .102, .042, .046], [0, .250, .128, .0345, .037], [0, .270, .144, .029, .030]] if not crow else [[0, .198, .066, .048, .050], [0, .225, .100, .036, .040], [0, .250, .127, .029, .031], [0, .270, .144, .027, .028]], [('chest', 0), ('neck', .3), ('head', .85)], .03)
    b.ball([0, .277, .158], [.0265, .0250, .0355] if not crow else [.0268, .0262, .0325], 'head', .02, rot=(.10, 0, 0))                                     # the long flat skull
    b.ball([0, .291, .160], [.0170, .0105, .0270], 'head', .014); b.ball([.0150, .2735, .160], [.0125, .0145, .0175], 'head', .012)                                      # crown, cheeks
    b.tube([[0, .281, .180, .0125, .0125], [0, .2815, .196, .0095, .0095], [0, .2795, .208, .006, .006]], 'head', .012)                                           # the feathering over the bill's root
    b.ball([0, .2625, .176], [.0115, .0085, .016], [('head', 0)], .010)
    if not crow: b.tube([[0, .256, .165, .017, .014], [0, .234, .150, .025, .021], [0, .212, .131, .030, .023], [0, .194, .108, .028, .020]], [('head', 0), ('neck', .22), ('chest', .8)], .018)        # the shaggy beard
    b.ball([.0215, .2885, .1705], [.0070, .0060, .0074], 'head', .004, op='cut')                                                                                   # eye hollow
    b.tube([[.0190, .2930, .1610, .0022], [.0205, .2950, .1700, .0026], [.0180, .2935, .1800, .0022]], 'head', .005)                                                     # brow
    b.tube([[.030, .158, -.010, .024, .034], [.030, .132, -.004, .0205, .026], [.0290, .108, -.007, .0135, .0165], [.0285, .090, -.012, .0088, .0100]], 'l_leg', .022)     # the feathered thigh
    b.tube([[.0285, .096, -.011, .0062, .0070], [.0285, .078, -.015, .0050, .0060]], 'l_leg', .008)
    HD = lambda P: sst(.232, .262, P[:, 1] / k) * sst(.110, .132, P[:, 2] / k)
    def FLOW(P, N):
        P = P / k; hd = HD(P * k)[:, None]; leg = (sst(.140, .118, P[:, 1]) * sst(.012, .02, np.abs(P[:, 0])))[:, None]; nk = (sst(.075, .11, P[:, 2]) * sst(.18, .20, P[:, 1]))[:, None]; d = np.tile(V(0, -.22, -1), (len(P), 1)); d = d + np.stack([.25 * np.sign(P[:, 0]) * sst(0, .03, np.abs(P[:, 0])) * sst(.17, .21, P[:, 1]), 0 * P[:, 0], 0 * P[:, 0]], 1)
        d = d * (1 - nk) + (V(0, -.85, -.55) + np.stack([.4 * P[:, 0] / .03, 0 * P[:, 0], 0 * P[:, 0]], 1)) * nk; bk = V(0, .272, .215); r = unit(P - bk); d = d * (1 - hd) + (r * V(1, .8, 1) + V(0, -.15, -.6)) * hd; return d * (1 - leg) + V(0, -1, -.05) * leg
    sz = lambda P: ((.026 - .013 * HD(P) - .009 * sst(.13, .11, P[:, 1] / k)) * k, (.0165 - .0095 * HD(P) - .006 * sst(.13, .11, P[:, 1] / k)) * k)
    b.coats = [Down(FLOW, sz, 'feather', height=lambda P: (.0007 - .00036 * HD(P)) * k, cover=3.2, fray=1., seed=3, curl=.10)]
    b.keep = lambda v: np.maximum(HD(v) * .75, 0)
    INK, SHEEN, BLUE, BRN = (hexc('#1c1b21'), hexc('#302b46'), hexc('#26303f'), hexc('#2e2825')) if not crow else (hexc('#1b1c20'), hexc('#262d3c'), hexc('#22363c'), hexc('#2d2926'))
    def ink(s, t, i, x=0.):
        "a glossy black feather: violet and blue on the vane, brown at the worn edge"
        q = np.clip(.5 + .5 * np.sin(i * 37.7), 0, 1); c = mix(INK, mix(SHEEN, BLUE, np.clip(.25 + .5 * q + .35 * t, 0, 1)), sst(.15, .75, s) * sst(1.05, .35, np.abs(t)) * .85); c = mix(c, BRN, sst(.72, 1., np.abs(t)) * .55 + sst(.90, 1., s) * .5); return c * (.74 + .34 * sst(0, .5, s) + .16 * (q - .5))[:, None]
    def paint(c):
        col = ink(c.s, c.t, c.id * 9); st = swatch('fur3', c.t * .35 + c.id * 7, c.s * .8 + c.id * 3); hd = HD(c.P); col = col * (1 + .30 * (st - .6))[:, None]; col = mix(col, INK * 1.05, hd * .45); lores = sst(.012, .004, np.linalg.norm(np.stack([c.ax, c.y, c.z], 1) / k - V(.0225, .2885, .1705), axis=1)); return mix(col, hexc('#121116'), lores * .7)
    b.paint = paint
    # eye
    e = SB('eye', mat='eye', res=.0004 * k, tris=420, tex=3.); EC = V(.0168, .2882, .1705); e.ball(EC, .0060, 'head'); e.veins = False
    def eye(c): d = unit(np.stack([c.ax, c.y, c.z], 1) / k - EC); r = np.degrees(np.arccos(np.clip(d @ unit(V(.93, .10, .36)), -1, 1))); return mix(mix(hexc('#0b0a0c'), hexc('#4a3324'), sst(24, 30, r)), hexc('#141215'), sst(42, 52, r))
    e.paint = eye
    # bill: a heavy arched upper half, a lower half on the jaw, the cutting edge between them
    q = 1. if not crow else .80; bl = SB('bill', mat='wet', res=(.0006 if not PRE else .001) * k, tris=900, tex=1.6); zb = lambda z: .176 + (z - .176) * q; hh = 1. if not crow else .80; lo_ = 0. if not crow else .0028
    bl.tube([[0, .2790, .176, .0100 * hh, .0125 * hh], [0, .2795, zb(.200), .0088 * hh, .0118 * hh], [0, .2775, zb(.222), .0070 * hh, .0102 * hh], [0, .2735, zb(.242), .0050 * hh, .0076 * hh], [0, .2680, zb(.257), .0030 * hh, .0046 * hh], [0, .2620, zb(.2655), .0012, .0015]], 'head', .004)
    bl.tube([[0, lo_ + .2660, .170, .0085 * hh, .0060 * hh], [0, lo_ + .2656, zb(.196), .0076 * hh, .0058 * hh], [0, lo_ + .2656, zb(.218), .0058 * hh, .0050 * hh], [0, lo_ + .2646, zb(.238), .0037 * hh, .0036 * hh], [0, lo_ + .2628, zb(.252), .0014, .0013]], 'jaw', .0008)
    bl.tube([[.0098, .2705, .172, .0008], [.0088, .2697, zb(.200), .0009], [.0068, .2686, zb(.222), .0008], [.0044, .2662, zb(.242), .0007]], None, .0012, op='cut')
    bl.detail = lambda P, N: .00012 * k * fbm(P * V(1, 1, .25), 700 / k, 3); bl.paint = lambda c: (mix(hexc('#1c1b20'), hexc('#3a3a42'), sst(.2, .9, c.N[:, 1]) * .7) * (1 + .18 * fbm(c.P * V(1, 1, .3), 420 / k, 3))[:, None]); bl.keep = lambda v: np.full(len(v), .3)
    # legs and feet: scaled shank, four long toes with pads and claws
    f = SB('foot', mat='horn', res=(.0006 if not PRE else .001) * k, tris=2300, tex=1.2); A, G = [.0285, .086, -.0135], [.028, .012, .004]
    f.tube([A + [.0052, .0056], [.0285, .066, -.010, .0040, .0044], [.028, .036, -.003, .0036, .0041], G + [.0050, .0052]], [('l_leg', 0), ('l_foot', .93)], .006)
    def toe(a, L, c0, back=False):
        d = V(np.sin(a), 0, np.cos(a)); p = V(*G) * V(1, 0, 1); h = lambda s, y: (p + d * L * s + V(0, y, 0)).tolist(); f.tube([h(.0, .0095) + [.0040], h(.28, .0072) + [.0036], h(.62, .0052) + [.0032], h(.92, .0056) + [.0027], h(1.0, .0055) + [.0022]], 'l_foot', .003)
        for s in (.32, .62, .90): f.ball(h(s, .0036), [.0040, .0030, .0052], 'l_foot', .002, axis=d)
        f.tube([h(.95, .0065) + [.0022, .0027], h(1.0 + .010 * c0, .0088) + [.0019, .0024], h(1.0 + .021 * c0, .0060) + [.0012, .0015], h(1.0 + .026 * c0, .0015) + [.0004, .0004]], 'l_foot', .001)
    toe(.06, .043, 10); toe(.62, .034, 12); toe(-.50, .034, 12); toe(3.18, .029, 16)
    f.detail = lambda P, N: k * (.00035 * sst(0, .4, np.sin(P[:, 1] / k * 1500 + (P[:, 2] / k) * 900)) * sst(.02, .03, P[:, 1] / k) + .00025 * np.sin((np.abs(P[:, 0]) + np.abs(P[:, 2])) / k * 1900) * sst(.02, .012, P[:, 1] / k))
    f.paint = lambda c: mix(hexc('#1c1b1f'), hexc('#3b3840'), np.clip(.35 + 160 * c.h / k * .3 + .3 * fbm(c.P, 260, 3), 0, 1)) * (1. - .2 * sst(.004, 0, c.y / k))[:, None]
    # wings
    ns, np_ = 11, 10; jj = np.arange(21); S = np.array(BONES[9][2]) / k; wl = 1. if not crow else .87                                         # the crow's wing is a little shorter
    arr = lambda a, b_: np.concatenate([np.linspace(*a, ns), np.array(b_, float)])
    WING = dict(S=S, reach=[[0, 0, 0], [.055, .004, .010], [.13, .007, .026], [.225, .004, .032], [.30, -.002, .022], [.365, -.010, .004]], u=np.concatenate([np.linspace(.012, .215, ns), np.linspace(.232, .362, np_)]), a=arr((4, 30), [34, 39, 44, 50, 56, 63, 70, 76, 81, 86]),
                L=arr((.120, .140), [.146, .156, .170, .186, .204, .222, .236, .236, .212, .165]), W=arr((.0225, .0180), [.0158, .0150, .0145, .0140, .0136, .0130, .0124, .0118, .0112, .0100]), prim=arr((0, 0), [1] * np_), th=arr((22, 34), [30, 27, 24, 21, 18, 15, 12, 9, 7, 5]), lf=arr((.80, .80), [.80, .80, .80, .80, .78, .76, .74, .72, .72, .74]),
                top=[[.040, .230, .080], [.040, .226, .02], [.034, .214, -.05], [.026, .197, -.12], [.018, .182, -.19], [.012, .170, -.26], [.010, .162, -.32]], bend=14, droop=.10, tilt=.16, off=.0045)
    for key in ('S', 'reach', 'u', 'L', 'W', 'top', 'off'): WING[key] = np.asarray(WING[key], float) * k
    if crow: WING['reach'][:, 0] *= wl; WING['u'] *= wl; WING['L'] *= .93
    FP = dict(fold=(-1.72, .9, 1.5708), foldP=[.026, 0, 0], foldS=[.8, .5])
    TAIL = dict(n=6, L=np.array([.205, .200, .190, .176, .160, .142]) if not crow else np.array([.166, .166, .165, .163, .160, .154]), W=.0165, fan=.30 if not crow else .24, pitch=.10, root=[0, .152, -.112], drop=.0011)
    LOOK = ink; TUNE = dict(dSz=.0215, dEz=-.0318, ty0=-.0115, ty1=-.0351, ty2=-.0012, tx=.0027, thi=23., tho=27.6, lfs=-.209, lfp=-.165, droop=.02)
    if crow: TUNE = {a: v * (k if a[0] in 'dt' and a[1] != 'h' and a != 'droop' else 1) for a, v in TUNE.items()}
else:
    # ============================================================================================ Nightwing: a great grey owl (numbers in metres; the game shows her seven times larger)
    BONES = [('root', None, [0, 0, 0]), ('hips', 'root', [0, .140, -.035]), ('chest', 'hips', [0, .215, .030]), ('neck', 'chest', [0, .285, .060]), ('head', 'neck', [0, .312, .066]), ('jaw', 'head', [0, .326, .150]), ('tail', 'hips', [0, .124, -.110]), ('l_leg', 'hips', [.046, .118, 0]), ('l_foot', 'l_leg', [.046, .022, .010]),
             ('l_wing0', 'chest', [.072, .262, .045]), ('l_wing1', 'l_wing0', [.357, .262, .045]), ('l_wing2', 'l_wing1', [.575, .252, .030])]
    SHAFT, BARB = .0011, .0032; CR = Creature(KIND, BIRDS['land'], BIRDS['name'], BONES, atlas=2048, vein=20); NAMES = [b[0] for b in CR.bones]
    b = SB('body', res=.0014 if not PRE else .0026, tris=11500, tex=1.15); BODY = b; EY = V(.0338, .3540, .1468); FC = V(0, .346, .150)
    b.tube([[0, .087, -.196, .010, .0035], [0, .099, -.170, .024, .008], [0, .122, -.118, .046, .030]], 'tail', .04)
    b.tube([[0, .124, -.135, .040, .026], [0, .134, -.100, .068, .050], [0, .156, -.055, .094, .078], [0, .188, -.012, .108, .100], [0, .224, .022, .112, .106], [0, .262, .046, .100, .094], [0, .300, .062, .086, .080]], [('hips', 0), ('chest', .45), ('neck', .85)], .04)
    b.ball([0, .160, .022], [.096, .078, .082], [('hips', 0)], .05); b.ball([0, .232, .070], [.088, .075, .066], 'chest', .05)                                      # soft belly, broad breast
    b.ball([0, .352, .076], [.096, .087, .084], 'head', .05); b.ball([0, .348, .118], [.090, .079, .040], 'head', .02)                                            # the great round head, flat in front
    b.ball([.0400, .3520, .1960], [.0460, .0540, .0480], 'head', .016, op='cut')                                                                                 # each half of the face is a shallow dish
    rim = [[.088 * np.cos(a) * (1 - .10 * max(0, -np.sin(a)) ** 2), .347 + .076 * np.sin(a) - .010 * np.exp(-(np.cos(a) / .25) ** 2) * (np.sin(a) > 0), .136 - .006 * np.cos(a), .0085, .0085] for a in np.linspace(np.pi / 2, -np.pi / 2, 13)]; b.tube(rim, 'head', .010)
    b.tube([[0, .412, .138, .012, .010], [0, .386, .154, .0125, .011], [0, .362, .162, .0110, .012], [0, .338, .164, .0120, .013], [0, .318, .160, .016, .012]], 'head', .014)      # the ridge between the eyes, down to the bill
    b.ball(EY + V(.001, 0, .010), [.0110, .0110, .0120], 'head', .003, op='cut')
    b.tube([[.0180, .3510, .1610, .0052], [.0255, .3605, .1640, .0064], [.0365, .3672, .1625, .0062], [.0500, .3650, .1530, .0056], [.0525, .3560, .1500, .0046]], 'head', .006); b.tube([[.0190, .3500, .1590, .0042], [.0250, .3425, .1600, .0044], [.0345, .3385, .1590, .0044], [.0445, .3420, .1560, .0044], [.0525, .3520, .1500, .0044]], 'head', .005)      # lids: the upper one drawn down to the bill
    b.tube([[0, .300, .146, .034, .014], [.0, .290, .130, .046, .018]], 'head', .02)
    b.ball([.047, .108, .008], [.037, .050, .044], 'l_leg', .03); b.tube([[.047, .100, .006, .030, .034], [.0465, .070, .002, .0235, .026], [.046, .042, .004, .0185, .020], [.046, .026, .008, .0170, .019]], [('l_leg', 0), ('l_foot', .85)], .02)
    TOE = [(.02, .050), (.62, .046), (-.55, .044), (2.75, .036)]; G = V(.046, 0, .010)
    for a, L in TOE: d = V(np.sin(a), 0, np.cos(a)); h = lambda s_, y: (G + d * L * s_ + V(0, y, 0)).tolist(); b.tube([h(.1, .018) + [.0125, .0125], h(.5, .0135) + [.0105, .0105], h(.85, .0110) + [.0090, .0092], h(1., .0105) + [.0070, .0075]], 'l_foot', .008)
    b.shape_noise = lambda P: .0035 * fbm(P, 22, 3, 3) * sst(.10, .16, P[:, 1]) * sst(.31, .27, P[:, 1])
    HD = lambda P: sst(.282, .312, P[:, 1] + .3 * (P[:, 2] - .07)); DISC = lambda P: sst(1.02, .94, np.sqrt((P[:, 0] / .088) ** 2 + ((P[:, 1] - .345) / .076) ** 2)) * sst(.116, .126, P[:, 2]); AX = lambda P: np.stack([np.abs(P[:, 0]), P[:, 1], P[:, 2]], 1); SG = lambda P: np.stack([np.where(P[:, 0] < 0, -1, 1), 1 + 0 * P[:, 0], 1 + 0 * P[:, 0]], 1)
    def FLOW(P, N):
        hd, di = HD(P)[:, None], DISC(P)[:, None]; low = (sst(.105, .085, P[:, 1]) * sst(.02, .03, np.abs(P[:, 0])))[:, None]; d = V(0, -.8, -.6) + np.stack([.35 * np.sign(P[:, 0]) * sst(0, .06, np.abs(P[:, 0])), 0 * P[:, 0], 0 * P[:, 0]], 1) * V(1, 1, 1); r = unit((P - FC) * V(1, 1, .3)); d = d * (1 - hd) + (r * sst(-.02, .10, P[:, 2:3]) + V(0, -.45, -.9)) * hd
        e = (AX(P) - EY) * SG(P); d = d * (1 - di) + unit(e * V(1, 1, 0)) * di; ft = sst(.034, .020, P[:, 1:2]); return d * (1 - low) + (V(0, -1, .05) * (1 - ft) + unit((P - G * SG(P)) * V(1, 0, 1) + V(0, -.004, 0)) * ft) * low
    def sz(P): hd, di, lo = HD(P), DISC(P), sst(.11, .085, P[:, 1]); return .034 * (1 - .45 * hd) * (1 - .30 * di) * (1 - .5 * lo), .025 * (1 - .52 * hd) * (1 - .50 * di) * (1 - .5 * lo)
    b.coats = [Down(FLOW, sz, 'feather', height=lambda P: .0014 - .0008 * HD(P) - .00025 * DISC(P), cover=3.2, fray=1.2, seed=3, curl=.08)]
    b.keep = lambda v: np.maximum(sst(.05, .10, v[:, 2]) * sst(.28, .30, v[:, 1]) * .92, .55 * sst(.05, .03, v[:, 1]))
    GREY, DARK, PALE, WHITE, WARM = hexc('#85827d'), hexc('#38342f'), hexc('#c8c4bb'), hexc('#ebe7de'), hexc('#8d7a64')
    def plume(s, t, i, reg, x, y):
        "one body feather: a dark streak down the shaft, broken cross bars, a pale frayed edge. reg: 0 back .. 1 breast. x, y metres along and across"
        q = .5 + .5 * np.sin(i * 41.3); z0 = np.zeros_like(s); wob = noise(np.stack([x * 160 + i * 7, y * 160, z0 + i * 3], 1), 1.); base = mix(mix(GREY, WARM, .20 + .25 * q), mix(PALE, WHITE, .25 + .4 * q), reg); streak = sst(.36, .10, np.abs(t) + .16 * wob - .10 * reg) * sst(.12, .4, s) * (.55 + .35 * reg + .2 * q)
        bar = sst(.1, .65, np.sin((x - np.abs(y) * .5) * 6.283 / .0085 + 2 * wob)) * sst(.15, .5, np.abs(t)) * (.42 - .12 * reg); c = mix(base, mix(DARK, WARM, .15 + .15 * q), np.clip(np.maximum(streak, bar), 0, 1)); return mix(c, mix(PALE, WHITE, reg), sst(.78, 1., np.abs(t)) * .35 + sst(.90, 1, s) * .45) * (.70 + .34 * sst(0, .4, s))[:, None]
    BREAST = lambda P: np.clip(sst(-.02, .07, P[:, 2] - .25 * (P[:, 1] - .2)) * sst(.31, .28, P[:, 1]) + sst(.12, .09, P[:, 1]) * .8, 0, 1)
    def paint(c):
        P = c.P; A = np.stack([c.ax, c.y, c.z], 1); L, W = sz(P); reg = BREAST(P); col = plume(c.s, c.t, c.id * 9, reg, c.s * L, c.t * W * .5); st = swatch('fur3', c.t * .35 + c.id * 7, c.s * .8 + c.id * 3); col = col * (1 + .25 * (st - .6))[:, None]; hd, di = HD(P), DISC(P)
        d = np.linalg.norm((A - EY)[:, :2], axis=1); an = np.arctan2(A[:, 1] - EY[1], A[:, 0] - EY[0]); ray = noise(np.stack([np.cos(an) * 26, np.sin(an) * 26, d * 40], 1), 1.); ring = .5 + .5 * np.sin((d + .0011 * ray) * 6.283 / .0082 + .6)
        fc = mix(mix(PALE, WHITE, .35), mix(DARK, GREY, .22), sst(.45, .85, ring) * sst(.018, .024, d) * sst(.090, .070, d) * .85); fc = mix(fc, mix(DARK, WARM, .25), np.maximum(sst(.0225, .0185, d) * .42, sst(.0170, .0150, d) * .85)); fc = fc * (1 + .14 * ray)[:, None]
        e = A - V(0, .356, 0); wx = np.abs(np.hypot(A[:, 0] - .034, (A[:, 1] - .352) * .9) - .0275); cres = sst(.0065, .002, wx) * sst(.030, .016, A[:, 0]) * sst(.300, .315, c.y) * sst(.402, .388, c.y); fc = mix(fc, WHITE, cres * .95)          # the two white crescents between the eyes
        lore = sst(.012, .005, A[:, 0]) * sst(.345, .330, c.y) * sst(.300, .312, c.y); fc = mix(fc, DARK, lore * .35); col = mix(col, fc, di); rr = np.sqrt((A[:, 0] / .088) ** 2 + ((c.y - .345) / .076) ** 2); col = mix(col, mix(DARK, WARM, .2), sst(.10, .03, np.abs(rr - 1.02)) * sst(.105, .118, c.z) * .85)          # the dark rim of the disc
        chin = sst(.290, .283, c.y + .0 * c.z) * sst(.262, .272, c.y) * sst(.07, .09, c.z); bow = sst(.302, .294, c.y - .25 * A[:, 0]) * sst(.268, .276, c.y - .25 * A[:, 0]) * sst(.085, .10, c.z); col = mix(col, WHITE, bow * sst(.008, .013, A[:, 0]) * sst(.062, .050, A[:, 0]) * .95); col = mix(col, DARK, bow * sst(.013, .007, A[:, 0]) * .9)      # the white moustache and the black chin
        ft = sst(.075, .045, c.y); return mix(col, mix(PALE, GREY, .30) * (.92 + .16 * c.s)[:, None], ft * .7)
    b.paint = paint
    e = SB('eye', mat='eye', res=.0009, tris=900, tex=3.2); e.ball(EY, .0152, 'head'); e.veins = False
    def eye(c):
        d = unit(np.stack([c.ax, c.y, c.z], 1) - EY); r = np.degrees(np.arccos(np.clip(d @ unit(V(.12, -.02, 1)), -1, 1))); an = np.arctan2(d[:, 1], d[:, 0]); f_ = noise(np.stack([np.cos(an) * 9, np.sin(an) * 9, r * .06], 1), 1.); col = mix(hexc('#f0b81e'), hexc('#ffdf4a'), sst(28, 44, r) + .25 * f_); col = mix(col, hexc('#a85f0c'), sst(30, 23, r) * .7 + sst(50, 62, r) * .7); return mix(mix(hexc('#0a0807'), col, sst(20, 22, r)), hexc('#15100c'), sst(64, 70, r))
    e.paint = eye
    bl = SB('bill', mat='horn', res=.0008 if not PRE else .0014, tris=700, tex=1.5); bl.tube([[0, .3460, .154, .0070, .0080], [0, .3375, .1660, .0078, .0088], [0, .3260, .1745, .0072, .0080], [0, .3140, .1760, .0048, .0056], [0, .3040, .1705, .0013, .0015]], 'head', .003); bl.tube([[0, .3230, .156, .0066, .0050], [0, .3155, .1630, .0044, .0038], [0, .3120, .1660, .0014, .0012]], 'jaw', .0008)
    bl.paint = lambda c: mix(mix(hexc('#c9a63c'), hexc('#8d8a72'), sst(.345, .355, c.y) * .5), hexc('#6d5a2a'), sst(.304, .296, c.y) * .8) * (1 + .12 * fbm(c.P * V(1, .3, 1), 500, 3))[:, None]; bl.keep = lambda v: np.full(len(v), .3)
    f = SB('talon', mat='horn', res=.0008 if not PRE else .0014, tris=2000, tex=.9)
    for a, L in TOE: d = V(np.sin(a), 0, np.cos(a)); h = lambda s_, y: (G + d * (L + s_) + V(0, y, 0)).tolist(); f.tube([h(-.006, .0105) + [.0050, .0058], h(.006, .0140) + [.0047, .0056], h(.018, .0125) + [.0036, .0042], h(.026, .0070) + [.0022, .0026], h(.0290, .0015) + [.0005, .0005]], 'l_foot', .002)
    f.paint = lambda c: mix(hexc('#211d1b'), hexc('#4b4540'), sst(.2, .9, c.N[:, 1]) * .6) * (1 + .15 * fbm(c.P, 300, 3))[:, None]
    ns, np_ = 14, 10; S = np.array(BONES[9][2]); arr = lambda a, b_: np.concatenate([np.linspace(*a, ns), np.array(b_, float)])
    WING = dict(S=S, reach=[[0, 0, 0], [.07, .006, .016], [.17, .012, .040], [.30, .008, .050], [.41, -.004, .035], [.50, -.020, .008]], u=np.concatenate([np.linspace(.015, .295, ns), np.linspace(.315, .497, np_)]), a=arr((4, 30), [33, 37, 42, 48, 54, 61, 68, 74, 80, 85]),
                L=arr((.165, .195), [.205, .218, .235, .255, .275, .295, .305, .298, .265, .205]), W=arr((.0310, .0260), [.0240, .0232, .0225, .0220, .0215, .0208, .0200, .0190, .0180, .0160]), prim=arr((0, 0), [1] * np_), th=arr((40, 48), [44, 41, 38, 35, 32, 30, 28, 26, 25, 24]), lf=arr((.72, .72), [.70, .70, .70, .68, .66, .64, .62, .60, .60, .62]),
                roof=.55, top=[[.074, .285, .070], [.080, .276, .010], [.066, .250, -.06], [.042, .212, -.14], [.024, .172, -.22], [.015, .137, -.30], [.012, .102, -.38]], bend=12, droop=.12, tilt=.15, off=.0085, gap=.0021, finger=.30, u0=.018, armw=.026, armt=.007)
    for key in ('S', 'reach', 'u', 'L', 'W', 'top'): WING[key] = np.asarray(WING[key], float)
    FP = dict(fold=(-1.66, .85, 1.5708), foldP=[.05, 0, 0], foldS=[.75, .5]); TUNE = dict(dSz=.0719, dEz=-.1203, dEx=-.0115, ty0=-.0158, ty1=-.0137, ty2=.030, tx=.0060, thi=10.3, tho=20.8, lfs=-.073, lfp=-.119, droop=.133)
    TAIL = dict(n=6, L=np.array([.215, .214, .210, .202, .190, .174]), W=.0275, fan=.34, pitch=.40, root=[0, .126, -.100], drop=.0014, tip=.70, sharp=3., sp=1.6)
# ================================================================================================ put together
_bb = BODY.build; _done = []
def once():
    if not _done: _bb(); _done.append(1)
    return BODY
BODY.build = once; once()
_bw = BODY.weights
def stiff(P, soft=None, names=None):
    "the skull turns as one piece, so that the lids stay on the eyes"
    W = _bw(P, soft, names); h = sst(.25, .95, HD(P))[:, None]; H = np.zeros(len(names)); H[names.index('head')] = 1; return W * (1 - h) + H * h
BODY.weights = stiff
def tune(dSz=0, dEz=0, dEx=0, ty0=0, ty1=0, ty2=0, tx=0, thi=0, tho=0, lfs=0, lfp=0, droop=0):
    "small shifts of the joints and of the folded layout, found by search: they make spread and folded agree best"
    for b_ in BONES + CR.bones:
        q = -1 if b_[0].startswith('r_') else 1
        if b_[0][2:] == 'wing0': b_[2][2] += dSz
        if b_[0][2:] == 'wing1': b_[2][0] += q * dEx; b_[2][2] += dEz
    w, n = WING, len(WING['u']); t = np.linspace(0, 1, len(w['top'])); j = np.linspace(0, 1, n); w['top'][:, 1] += np.interp(t, [0, .5, 1], [ty0, ty1, ty2]); w['top'][:, 0] += tx; w['th'] = w['th'] + np.interp(j, [0, .5, 1], [thi, tho, 0]); w['lf'] = w['lf'] + np.where(w['prim'] > .5, lfp, lfs); w['droop'] += droop
if os.environ.get('RAW') is None: tune(**TUNE)
FOLD = Fold([b_[2] for b_ in BONES if b_[0] == 'l_wing0'][0], [b_[2] for b_ in BONES if b_[0] == 'l_wing1'][0], FP['fold'], FP['foldP'], FP['foldS']); FOLD.E2x = [b_[2] for b_ in BONES if b_[0] == 'l_wing2'][0][0]
WG = Wing(WING); N_ = WG.n; FMAT = 'skin' if owl else 'horn'
fl = Cards('flight feathers', FMAT, tex=1.0, hi=(170, 30)); cv = Cards('coverts', 'skin', tex=.8, hi=(90, 24)); gap = WING.get('gap', .0016 * k)
for j in range(N_):                                                                              # primaries and secondaries
    pr = WG.j('prim', j); W = WG.j('W', j); em = 1 - WING.get('finger', .42) * sst(.45, .75, SS) * sst(3.5, 6.5, j - (N_ - 10)) ; out_ = 1 - .30 * pr
    fl_w = vane(W, tip=.62 + .1 * pr, sharp=2.6 + .6 * pr); WG.feather(fl, j, 0, WG.j('L', j), fl_w * em, fl_w * em * out_, kind=0, id=float(j) + .37, cam=.10)
rows4 = (0, .4, .78, 1)
for r, (n, sec, prm, wd) in enumerate(WING.get('coverts', [(N_, .50, .36, .92), (int(N_ * .95), .33, .25, .86), (int(N_ * .9), .215, .17, .74), (int(N_ * 1.0), .135, .12, .60)])):
    for j in np.linspace(.0, N_ - 1.4, n):
        pr = WG.j('prim', j); L = (sec * (1 - pr) + prm * pr) * WG.j('L', min(j, N_ - 4)); w = vane(WG.j('W', j) * wd, root=.6, tip=.45, sharp=2.2)
        for sd in (1, -1): WG.feather(cv, j, -.006 * k * (r > 1), L, w, sides=(sd,), rows=rows4, layer=sd * gap * (r + 1), out=-sd * gap * (r + 1), kind=1, id=float(j * 3.1 + r * 17 + .2), row=float(r), cam=.16)
WG.arm(cv, WING.get('armw', .017 * k), WING.get('armt', .0065 * k), WING['u'][-1], kind=2, id=3.3)
# the tail: a fan, the middle pair on top
tl = fl; T0 = np.asarray(TAIL['root'], float) * k; n = TAIL['n']
for i in range(n):
    a = (i + .5) / n * TAIL['fan']; pt = TAIL['pitch']; d = V(np.sin(a), -np.sin(pt), -np.cos(a) * np.cos(pt)); L = TAIL['L'][i] * k; q = SS[:, None]; r0 = T0 + V((i + .5) * .0028 * k * TAIL.get('sp', 1), -i * TAIL['drop'] * k, 0); up = unit(V(-.10 * (i + .5) / n * 3, 1, 0)); C = r0 + d * L * q + V(0, -1, 0) * (.10 * L * q ** 2) * TAIL.get('sag', .5); dd = unit(np.gradient(C, axis=0)); N = unit(up - dd * (dd @ up)[:, None]); B = np.cross(N, dd) * -1; B = np.cross(dd, N); w = vane(TAIL['W'] * k, tip=TAIL.get('tip', .72), sharp=TAIL.get('sharp', 2.6))
    for sd in (1, -1): m = tl.add(C, B, N, w, wr=w * (.8 if i else 1.), side=sd, tilt=.05, W=dict(tail=1.), L=L, kind=3., id=50.2 + i, under=float(sd < 0), j=float(i)); tl.add(C, B, N, w, side=sd, own=False, like=m, mirror=True, W='twin')
CARDS = [fl, cv]
if not owl:
    pl = Cards('loose feathers', 'skin', tex=1.0, hi=(60, 20)); ax = lambda P: np.abs(P[:, 0]) / k; y_ = lambda P: P[:, 1] / k; z_ = lambda P: P[:, 2] / k
    body_ = lambda P, N: (1 - HD(P)) * sst(.125, .14, y_(P)) * sst(-.175, -.15, z_(P))
    plumes(pl, 210 if not PRE else 210, lambda P, N: body_(P, N) * sst(.12, .09, z_(P)), lambda P: (.036 * k, .021 * k), FLOW, .0034 * k, variants=7, seed=2, kind=4.)
    plumes(pl, 70, lambda P, N: sst(.25, .6, N[:, 1]) * sst(-.07, -.04, z_(P)) * sst(.100, .085, z_(P)) * sst(.014, .022, ax(P)), lambda P: (.058 * k, .026 * k), FLOW, .0105 * k, variants=5, seed=5, kind=4.)      # the shoulder feathers over the wing's root
    plumes(pl, 34, lambda P, N: sst(.026, .036, ax(P)) * sst(.165, .175, y_(P)) * sst(.232, .222, y_(P)) * sst(.075, .082, z_(P)) * sst(.115, .105, z_(P)), lambda P: (.036 * k, .021 * k), lambda P, N: FLOW(P, N) + V(0, .15, -.6), .0110 * k, variants=5, seed=12, kind=4.)      # breast feathers over the wing's front
    if crow: plumes(pl, 130, lambda P, N: sst(.13, .15, y_(P)) * sst(.262, .25, y_(P)) * sst(.075, .10, z_(P) + .25 * (y_(P) - .2)), lambda P: (.028 * k, .0165 * k), FLOW, .0022 * k, variants=6, seed=7, kind=4.)      # the crow's smooth breast and neck
    if not crow: plumes(pl, 120, lambda P, N: sst(.14, .165, y_(P)) * sst(.262, .25, y_(P)) * sst(.095, .115, z_(P) + .25 * (y_(P) - .2)) * sst(.35, -.1, N[:, 1]), lambda P: (.036 * k, .0085 * k), FLOW, .0060 * k, variants=6, seed=7, jit=.22, kind=5., rows=(0, .5, 1), shape=vane(1., root=.7, tip=.12, sharp=1.2))      # hackles
    plumes(pl, 60, lambda P, N: sst(.13, .115, y_(P)) * sst(.080, .092, y_(P)) * sst(.018, .022, ax(P)), lambda P: (.026 * k, .013 * k), FLOW, .0032 * k, variants=5, seed=9, kind=4.)      # trousers
    plumes(pl, 40, lambda P, N: sst(-.085, -.10, z_(P)) * sst(-.165, -.15, z_(P)), lambda P: (.066 * k, .022 * k), FLOW, .0020 * k, variants=5, seed=10, kind=4.)      # over and under the tail's root
    plumes(pl, 34, lambda P, N: sst(.178, .188, z_(P)) * sst(.272, .278, y_(P)), lambda P: (.022 * k * (1 if not crow else .8), .0042 * k), lambda P, N: np.stack([P[:, 0] * 3, 0 * P[:, 0] - .10, 1 + 0 * P[:, 0]], 1), .0022 * k, variants=5, seed=11, kind=5., rows=(0, .5, 1), shape=vane(1., root=.8, tip=.1, sharp=1.1))      # bristles over the bill
    def cpaint(c):
        J = c.body.J; s, t = c.body.ts, c.body.tt; kd = J('kind'); i = J('id'); col = LOOK(s, t, i); st = swatch('fur3', t * .3 + i * 7, s * 1.2 + i * 3); col = col * (1 + .22 * (st - .6))[:, None]
        core = kd == 2; x = s * J('L'); nb_ = .5 + .5 * np.sin(x / (.011 * k) * 6.283 + 9 * np.abs(t)); col = np.where(core[:, None], INK * (.85 + .35 * nb_)[:, None], col)
        sh = np.where((kd == 0) | (kd == 3), .62 + .38 * sst(.05, .45, s), .78 + .22 * sst(0, .5, s)); shaft = np.exp(-(t * c.body.tw / (SHAFT * 1.1)) ** 2); col = mix(col, hexc('#3b3540'), shaft * .5 * (kd != 2)); return col * sh[:, None]
    for c_ in (fl, cv, pl): c_.paint = cpaint; c_.veins = lambda c: curse_veins(c.P, 20 / k) * .8
    CARDS += [pl]; PARTS = [b, e, bl, f] + CARDS
else:
    pl = Cards('loose feathers', 'skin', tex=.9, hi=(80, 24)); ax = lambda P: np.abs(P[:, 0]); y_ = lambda P: P[:, 1]; z_ = lambda P: P[:, 2]; nh = lambda P: 1 - HD(P); up_ = sst(.10, .12, 0.)
    trunk = lambda P: nh(P) * sst(.095, .11, y_(P))
    plumes(pl, 190, lambda P, N: trunk(P) * BREAST(P), lambda P: (.050, .036), FLOW, .0060, variants=9, seed=2, kind=4., reg=1.)
    plumes(pl, 120, lambda P, N: trunk(P) * (1 - BREAST(P)) * sst(-.17, -.14, z_(P)), lambda P: (.050, .036), FLOW, .0055, variants=7, seed=3, kind=4., reg=.12)
    plumes(pl, 70, lambda P, N: sst(-.1, .25, N[:, 1]) * sst(.045, .06, ax(P)) * sst(.205, .225, y_(P)) * sst(.300, .285, y_(P)) * sst(.085, .065, z_(P)) * sst(-.07, -.05, z_(P)), lambda P: (.092, .048), lambda P, N: FLOW(P, N) + np.stack([.35 * np.sign(P[:, 0]), 0 * P[:, 0], 0 * P[:, 0]], 1), .0300, variants=6, seed=5, kind=4., reg=.22, rows=(0, .3, .6, .85, 1))      # the shoulder feathers over the wing's root
    plumes(pl, 44, lambda P, N: sst(.050, .070, ax(P)) * sst(.165, .185, y_(P)) * sst(.300, .285, y_(P)) * sst(.048, .058, z_(P)) * sst(.105, .092, z_(P)), lambda P: (.062, .040), lambda P, N: FLOW(P, N) + V(0, .25, -.7), .0150, variants=6, seed=12, kind=4., reg=.35)      # breast feathers over the wing's front
    plumes(pl, 110, lambda P, N: HD(P) * (1 - DISC(P)) * sst(.10, .06, z_(P)), lambda P: (.030, .019), FLOW, .0042, variants=6, seed=6, kind=4., reg=.15)      # crown and nape
    A_ = lambda P: np.sqrt((P[:, 0] / .088) ** 2 + ((P[:, 1] - .345) / .076) ** 2)
    plumes(pl, 120, lambda P, N: sst(.88, .95, A_(P)) * sst(1.12, 1.04, A_(P)) * sst(.10, .115, z_(P)), lambda P: (.026, .0145), lambda P, N: unit((P - V(0, .345, .10)) * V(1, 1, .1)) + V(0, 0, -.75), .0018, variants=6, seed=7, kind=6., reg=0., rows=(0, .5, 1), shape=vane(1., root=.8, tip=.3, sharp=2.))      # the ruff round the face
    plumes(pl, 54, lambda P, N: sst(.003, .006, ax(P)) * sst(.0145, .011, ax(P)) * sst(.322, .328, y_(P)) * sst(.366, .358, y_(P)) * sst(.150, .155, z_(P)), lambda P: (.021, .0046), lambda P, N: np.stack([P[:, 0] * 30, -.8 + 0 * P[:, 0], .5 + 0 * P[:, 0]], 1), .0030, variants=4, seed=8, kind=7., reg=1., rows=(0, .5, 1), shape=vane(1., root=.8, tip=.1, sharp=1.2))      # bristles over the bill
    plumes(pl, 26, lambda P, N: sst(.010, .016, ax(P)) * sst(.055, .048, ax(P)) * sst(.366, .370, y_(P)) * sst(.380, .376, y_(P)) * sst(.145, .15, z_(P)), lambda P: (.022, .0060), lambda P, N: np.stack([P[:, 0] * 16, .45 + 0 * P[:, 0], .25 + 0 * P[:, 0]], 1), .0022, variants=4, seed=9, kind=7., reg=.6, rows=(0, .5, 1))      # brows
    plumes(pl, 130, lambda P, N: sst(.112, .098, y_(P)) * sst(.022, .030, y_(P)) * sst(.012, .022, ax(P)), lambda P: (.036, .019), FLOW, .0065, variants=6, seed=10, kind=4., reg=.85)      # trousers
    plumes(pl, 40, lambda P, N: sst(-.105, -.12, z_(P)) * sst(-.17, -.155, z_(P)), lambda P: (.085, .036), FLOW, .0040, variants=5, seed=11, kind=4., reg=.2)      # over the tail's root
    X0 = np.concatenate([[0], np.cumsum(np.diff(WING['u']) * np.sin(np.radians(WING['a'][1:])))])
    def cpaint(c):
        J = c.body.J; s, t, w, L = c.body.ts, c.body.tt, c.body.tw, c.body.tL; kd, i, und, j_ = J('kind'), J('id'), J('under'), J('j'); x, y = s * L, t * w; z0 = np.zeros_like(s); q = .5 + .5 * np.sin(i * 41.3); m = noise(np.stack([x * 55, y * 55, z0 + i * 3], 1), 1.); fine = fbm(np.stack([x * 420, y * 420, z0 + i], 1), 1., 3)
        big = (kd == 0) | (kd == 3); gc = (kd == 1) & (J('row') < 1.5); per = np.where(kd == 3, .034, .036); ph = (x - .08 * np.abs(y) + .004 * m) / per + np.where(kd == 3, 0, np.interp(j_, np.arange(N_), X0) / per) + .06 * np.sin(j_ * 2.4); bar = sst(-.25, .15, np.sin(ph * 6.283)); base = mix(mix(GREY, WARM, .30), PALE, .30 + .22 * m + .30 * und + .08 * (t < 0)); dk = mix(DARK, WARM, .18 + .15 * fine); f1 = mix(base * (1 + .16 * fine)[:, None], dk, bar * (.92 - .10 * und - .12 * gc)); f1 = mix(f1, mix(dk, GREY, .3), sst(.88, .95, s) * .5); f1 = mix(f1, PALE, sst(.975, 1., s) * .7) * (.72 + .30 * sst(.05, .45, s))[:, None]
        reg = np.where(kd == 1, .25 + .30 * und, J('reg', .3)); f2 = plume(s, t, i, reg, x, y); f3 = mix(mix(DARK, WARM, .30), PALE, sst(.9, .5, np.abs(t)) * sst(.50, .85, s) * .55 * (np.sin(i * 77) > -.2)); f4 = mix(WHITE, DARK, (1 - reg) * .5 * sst(.6, .1, np.abs(t))) * (.8 + .2 * s)[:, None]
        nb_ = .5 + .5 * np.sin(x / .016 * 6.283 + 9 * np.abs(t) + m); f5 = plume(np.mod(x / .017 + .5 * (np.mod(np.floor(t * 4), 2)), 1.), np.mod(t * 4, 1.) * 2 - 1, i + np.floor(x / .017) * 1.7, .2 + 0 * s, np.mod(x, .017), y); col = np.where((big | gc)[:, None], f1, np.where((kd == 6)[:, None], f3, np.where((kd == 7)[:, None], f4, np.where((kd == 2)[:, None], f5, f2)))); shaft = np.exp(-(y / (SHAFT * 1.1)) ** 2) * big; col = mix(col, hexc('#5a4f44'), shaft * .6)
        st = swatch('fur3', t * .3 + i * 7, s * 1.2 + i * 3); return col * (1 + .20 * (st - .6))[:, None]
    for c_ in (fl, cv, pl): c_.paint = cpaint; c_.veins = lambda c: curse_veins(c.P, 16) * .8
    CARDS += [pl]; PARTS = [b, e, bl, f] + CARDS
if __name__ == '__main__': CR.add(*PARTS).bake(OUT, preview=PRE)
