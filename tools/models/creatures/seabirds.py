"""The seabirds of the Stormwall (sea eagle, gull, puffin, the light gull of the flocks) and the Red Mesas' vulture: one bird kit.
The wings are modelled OPEN with real separate flight feathers; the moves (plans5 perch, plans8 raptor) fold them. How they fold decides the shape: the
span points back along the body, the leading edge turns up and out, the trailing edge tucks in over the back; the hand shrinks into the arm."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from sculptkit import *
KIND = sys.argv[1]; OUT = sys.argv[2]; PRE = '--preview' in sys.argv; RK = 1.55 if PRE else 1.0
A = lambda *a: np.array(a, float)
def tab(x, *kv): return np.interp(x, [k for k, _ in kv], [v for _, v in kv])

# ------------------------------------------------------------------------------------------------ separate feathers
@nb.njit(parallel=True, fastmath=True, cache=True)
def _fcoord(P, A_, B_, S, U, fid, v0, v1):
    n = P.shape[0]; out = np.zeros((n, 4), np.float32)
    for i in nb.prange(n):
        best = 1e9
        for q in range(A_.shape[0]):
            ax, ay, az = A_[q, 0], A_[q, 1], A_[q, 2]; px, py, pz = P[i, 0] - ax, P[i, 1] - ay, P[i, 2] - az; rm = max(A_[q, 3], B_[q, 3]) * 1.6 + 0.004
            dx, dy, dz = B_[q, 0] - ax, B_[q, 1] - ay, B_[q, 2] - az; L2 = dx * dx + dy * dy + dz * dz + 1e-14; t = min(1.0, max(0.0, (px * dx + py * dy + pz * dz) / L2)); cx, cy, cz = px - t * dx, py - t * dy, pz - t * dz
            d2 = cx * cx + cy * cy + cz * cz
            if d2 > rm * rm: continue
            rs = A_[q, 3] + (B_[q, 3] - A_[q, 3]) * t; ru = A_[q, 4] + (B_[q, 4] - A_[q, 4]) * t; a = cx * S[q, 0] + cy * S[q, 1] + cz * S[q, 2]; b = cx * U[q, 0] + cy * U[q, 1] + cz * U[q, 2]; e2 = max(0.0, d2 - a * a - b * b); m = min(rs, ru)
            k0 = np.sqrt((a / rs) ** 2 + (b / ru) ** 2 + e2 / (m * m)); k1 = np.sqrt((a / (rs * rs)) ** 2 + (b / (ru * ru)) ** 2 + e2 / (m ** 4)); d = k0 * (k0 - 1.0) / k1 if k1 > 1e-9 else -m
            if d < best: best = d; out[i, 0] = fid[q]; out[i, 1] = v0[q] + (v1[q] - v0[q]) * t; out[i, 2] = max(-1.0, min(1.0, a / rs)); out[i, 3] = b
    return out
class Quills(Body):
    "a sheet of separate flight feathers; each point knows which feather it lies on (id), how far along (v) and across (t)"
    def __init__(s, *a, **k): super().__init__(*a, **k); s.fe = []; s.seg = None
    def quill(s, root, ang, L, hw, ru, bone=None, tilt=.2, bend=0., droop=0., lift=0., finger=0., rag=0., grp='sec', f=0., pitch=0., square=.0):
        "ang: 0 = straight back, 90 = straight out (degrees); hw = half width; finger = how much the outer half narrows; bend = tip swept back"
        a = np.radians(ang); d = A(np.sin(a), 0, -np.cos(a)); sd = A(np.cos(a), tilt, np.sin(a)); rows = []
        for v in (0, .12, .3, .5, .66, .8, .91, 1):
            w = tab(v, (0, .30), (.12, .72), (.3, .95), (.5, 1), (.66, 1.), (.8, .97 + .03 * square), (.91, .80 + .16 * square), (1, .22 + .45 * square)) * (1 - finger * sst(.36, .56, v))
            p = A(*root) + d * L * v + A(0, 0, -1) * bend * L * v ** 2 + A(0, 1, 0) * (pitch * L * v - droop * L * v ** 2 + lift * L * sst(.45, 1, v) ** 1.5); rows.append([*p, hw * w, ru * (1.15 - .35 * v)])
        s.tube(rows, bone, k=.0006, side=sd, n=15, flat=3.4); s.fe.append(dict(rag=rag, o=s.ops[-1], grp=grp, f=f, L=L)); return s
    def co(s, P):
        if s.seg is None:
            A_, B_, S, U, I, v0, v1 = [], [], [], [], [], [], []
            for i, e in enumerate(s.fe):
                Q = e['o']['Q']; a, b = Q[:-1], Q[1:]; T = unit(b[:, :3] - a[:, :3]); S_ = e['o']['side'] - T * (T @ e['o']['side'])[:, None]; S_ = unit(S_); A_.append(a); B_.append(b); S.append(S_); U.append(np.cross(T, S_)); n = len(a); I += [i] * n; v0.append(np.arange(n) / n); v1.append((np.arange(n) + 1) / n)
            s.seg = [np.concatenate(x).astype(np.float64) for x in (A_, B_, S, U)] + [np.array(I), np.concatenate(v0), np.concatenate(v1)]
        Q = np.asarray(P, np.float64).copy(); Q[:, 0] = np.abs(Q[:, 0]); r = _fcoord(Q, *s.seg); i = r[:, 0].astype(int)
        c = Ctx(); c.i, c.v, c.t = i, r[:, 1], r[:, 2]; c.f = np.array([e['f'] for e in s.fe], F)[i]; c.L = np.array([e['L'] for e in s.fe], F)[i]; c.rnd = ((i * 0.61803) % 1).astype(F); g = np.array([e['grp'] for e in s.fe]); c.is_ = lambda n: (g == n)[i]; return c
    def relief(s, k):
        def d(P, N):
            c = s.co(P); at = np.abs(c.t); barb = np.sin((c.v * c.L - at * .010) * 1500 + 3 * noise(P, 60)); notch = sst(.55, .9, noise(P * V(1, .1, 1), 38) * .5 + .5) * sst(.6, 1, at)
            return k * (1.0 * np.exp(-(c.t / .07) ** 2) * (1 - .7 * c.v) + .10 * barb - .5 * notch)
        s.detail = d

class Plumage(Coat):
    "small body feathers: planted closer than the kit's, wide enough to leave no bare pits, and any spot missed lies at the height of its neighbours"
    def plant(s, body, v, f):
        if s.kind == 'fur': return super().plant(body, v, f)
        kd, sz = s.kind, s.size; s.kind = 'fur'; s.size = lambda P: tuple(np.asarray(q) for q in sz(P)); cv, s.cover = s.cover, s.cover * 1.5; super().plant(body, v, f); s.kind, s.cover = kd, cv
        o = np.random.default_rng(s.seed).permutation(len(s.P)); R = .60 * np.minimum(s.W, s.L * .55)[o]; P = s.P[o]; pr = cKDTree(P).query_pairs(float(R.max()), output_type='ndarray'); d = np.linalg.norm(P[pr[:, 0]] - P[pr[:, 1]], axis=1); pr = pr[d < np.minimum(R[pr[:, 0]], R[pr[:, 1]])]; k = o[_pois(len(P), pr)]
        for n in 'PNDXLWH': setattr(s, n, getattr(s, n)[k])
        s.id = s.id[k]; s.tree = cKDTree(s.P + s.D * (s.L * .45)[:, None]); log('  plumage', len(s.P)); return s
    def near(s, Q, k=22): return super().near(Q, k)
    def eval(s, Q, nn):
        r = super().eval(Q, nn); m = r[:, 4] < .5
        r[:, 0] = np.maximum(r[:, 0], .42 * s.H[nn[:, 0]])
        if m.any(): r[m, 0] = .45 * s.H[nn[m, 0]]; r[m, 1] = s.id[nn[m, 0]]; r[m, 2] = .3; r[m, 3] = .5
        return r
from sculptkit import _poisson as _pois
# ------------------------------------------------------------------------------------------------ the wing
class Wing:
    """lead: points of the leading edge, shoulder to wing tip; ac: chord of the feathered arm along x; joints j1, j2 (x)."""
    def __init__(s, lead, ac, th, j1, j2, bl=(.10, .06), chest=(.5, .06, .16), trail=.0):
        s.E = spline(lead, 60); s.ac, s.th, s.j1, s.j2, s.bl, s.ch, s.tr = ac, th, j1, j2, bl, chest, trail
    def at(s, x): return A(x, np.interp(x, s.E[:, 0], s.E[:, 1]), np.interp(x, s.E[:, 0], s.E[:, 2]))
    def cf(s, P): ax = np.abs(P[:, 0]); return (np.interp(ax, s.E[:, 0], s.E[:, 2]) - P[:, 2]) / np.interp(ax, *s.ac)
    def W(s, P, names, hand=False):
        ax = np.abs(P[:, 0]); back = np.interp(ax, s.E[:, 0], s.E[:, 2]) - P[:, 2]; w2 = np.ones(len(P)) if hand else sst(s.j2 - s.bl[1], s.j2 + s.bl[1], ax); w1 = sst(s.j1 - s.bl[0], s.j1 + s.bl[0], ax - s.tr * back) * (1 - w2); c, x0, x1 = s.ch
        wc = c * sst(x1, x0, ax) * (0 if hand else 1); w0 = np.clip(1 - w1 - w2, 0, 1); M = np.zeros((len(P), len(names)))
        for sd, on in (('l_', P[:, 0] >= 0), ('r_', P[:, 0] < 0)):
            for n, w in (('wing0', w0), ('wing1', w1), ('wing2', w2)): M[:, names.index(sd + n)] = w * (1 - wc) * on
        M[:, names.index('chest')] = wc; return M / M.sum(1, keepdims=True)
    def arm(s, res, tris, x0, x1, tex=1., droop=.0, n=9):
        b = Body('arm', res=res * RK, tris=tris, tex=tex); X = np.linspace(x0, x1, n); rows, nose = [], []
        for x in X: e = s.at(x); c = np.interp(x, *s.ac); t = np.interp(x, *s.th); rows.append([x, e[1], e[2] - c * .5, c * .5, t]); nose.append([x, e[1] - droop * t, e[2] - t * 1.35, t * 1.3, t * 1.15])
        b.tube(rows, 'l_wing0', k=.004, side=[0, 0, 1], n=26); b.tube(nose, 'l_wing0', k=.02, side=[0, 0, 1], n=26); b.wmat = lambda P, names: s.W(P, names); return b

def feather_fold(kind, H, FP, FS, F_):
    "where a wing point goes in the idle pose (for shaping): returns f(P, bone index)"
    cx, sx, cy, sy, cz, sz = np.cos(F_[0]), np.sin(F_[0]), np.cos(F_[1]), np.sin(F_[1]), np.cos(F_[2]), np.sin(F_[2]); R = np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]]) @ np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]) @ np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]])
    ry = lambda a: np.array([[np.cos(a), 0, np.sin(a)], [0, 1, 0], [-np.sin(a), 0, np.cos(a)]])
    def f(p, i):
        p = np.array(p, float)
        if i >= 2: p = H[2] + ry(F_[4]) @ (p - H[2])
        if i >= 1: p = H[1] + FS[1] * ry(F_[3]) @ (p - H[1])
        return H[0] + np.array(FP) + FS[0] * R @ (p - H[0])
    return f

# ------------------------------------------------------------------------------------------------ feet
def foot(b, h, at, toes, r, k=.004, web=None, hind=None):
    "toes: (angle degrees out from ahead, length); returns the tips. b = toe skin, h = claws"
    c = A(*at); tips = []
    for a, L in toes + ([hind] if hind else []):
        a = np.radians(a); d = A(np.sin(a), 0, np.cos(a)); y = lambda q: A(0, q, 0) - A(0, c[1], 0)
        b.tube([[*(c + A(0, r * .3, 0)), r * 1.15], [*(c + d * L * .25 + y(r * 1.35)), r * 1.02], [*(c + d * L * .48 + y(r * 1.25)), r * .86], [*(c + d * L * .62 + y(r * 1.12)), r * .92], [*(c + d * L * .84 + y(r * .95)), r * .72], [*(c + d * L + y(r * .95)), r * .66]], 'l_foot', k=k); tips.append((c + d * L + y(r * .95), d, L))
        for q in (.27, .62, .97): b.ball((c + d * L * q + y(r * .75)).tolist(), [r * .85, r * .62, r * 1.05], 'l_foot', k=k)       # the pads under the toes
    if web:
        for (p, d, L), (p2, d2, L2) in zip(tips[:len(toes) - 1], tips[1:len(toes)]):
            m = (p + p2) / 2; m = c + (m - c) * .90; n = unit(p2 - p); w = np.linalg.norm(p2 - p) / 2; g = lambda q: [*(c * (1 - q) + m * q + A(0, web * .8 - (c * (1 - q) + m * q)[1], 0)), max(.001, w * q * 1.04), web]
            b.tube([g(.08), g(.35), g(.65), g(.88), g(1.0)], 'l_foot', k=k * .6, side=n)
    return tips
def claws(h, tips, L, r, drop=None):
    for p, d, _ in tips: h.tube([[*(p - d * L * .25 + A(0, r * .2, 0)), r], [*(p + d * L * .25 + A(0, r * .9, 0)), r * .92], [*(p + d * L * .7 + A(0, r * .1, 0)), r * .62], [p[0] + d[0] * L * .98, .0015 + r * .1, p[2] + d[2] * L * .98, r * .12]], 'l_foot', k=.001)
def scutes(b, L, W, h, down=V(0, -1, .1)):
    b.coats = [Coat(lambda P, N: np.where(P[:, 1:2] > .022 * L / .008, down, V(0, -.3, 1)), lambda P: (L, W), kind='scale', height=h, cover=3.2, seed=4, curl=.05)]
def eyes(at, r, iris, pupil=.5, look=(.93, .08, .34), ring=None, dark='#0a0706'):
    e = Body('eye', mat='eye', res=min(.0016, r * .16), tris=520, tex=12.0); e.ball(at, r, 'head'); e.veins = False; c0, o = A(*at), unit(A(*look))
    def p(c): d = unit(np.stack([c.ax, c.y, c.z], 1) - c0); a = np.degrees(np.arccos(np.clip(d @ o, -1, 1))); col = mix(hexc(iris), hexc(iris) * .62, sst(24, 40, a)); col = mix(hexc(dark), col, sst(pupil * 40 - 1.5, pupil * 40 + 1.5, a)); return mix(col, hexc(dark), sst(44, 50, a))
    e.paint = p; return e
stroke = lambda n, c, a=.35, b=.8: swatch(n, c.t * a + c.id * 7, c.s * b + c.id * 3)

exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'seabirds_%s.py' % ('gull' if KIND == 'gull_flock' else KIND))).read())
