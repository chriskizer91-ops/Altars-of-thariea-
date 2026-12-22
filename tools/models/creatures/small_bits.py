"Shared pieces for the small beasts (hares, fennec, seal, mice): lidded eyes, cupped ears, whiskers, toes and claws."
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from sculptkit import *
A = lambda *v: np.array(v, float)
def ell(c, P, r, R=None):                                                    # rough distance-like number: 1 on the ellipsoid
    d = P - np.asarray(c, F); d = d if R is None else d @ np.asarray(R, F); return np.linalg.norm(d / np.asarray(r, F), axis=1)
if '--preview' in sys.argv: SOFT = 2.
else: SOFT = 1.
def absx(c): return np.stack([c.ax, c.y, c.z], 1)
def socket(b, c, r, look, wide=1.0, tall=.72, bone='head', lid=1.24, k=.006, tilt=0., up=(0, 1, 0), kc=.0015):
    "lids round an eyeball: a mound, a hollow for the ball, an almond opening looking along `look`"
    c, o = A(*c), unit(A(*look)); s = unit(np.cross(A(*up), o)); u = np.cross(o, s); ct, st = np.cos(tilt), np.sin(tilt); s, u = s * ct + u * st, u * ct - s * st
    b.ball(c, r * lid, bone, k=k); q = c + o * r * 1.02; n = len(b.ops)
    b.ball(q, [r * wide, r * tall, r * .62], bone, k=kc, op='cut'); b.ops[-1]['R'] = np.stack([s, u, o], 1); b.ball(c, r * 1.0, bone, k=kc * .5, op='cut'); return o, s, u
def eyeball(c, r, look, iris, rim, pupil=.42, white=None, bone='head', res=None, tris=420, tex=2.5, tall=1.0, limb='#0c0806', edge=.86, up=(0, 1, 0)):
    e = Body('eye', mat='eye', res=res or r / 14, tris=tris, tex=tex); e.ball(c, r * .985, bone); e.veins = False; c, o = A(*c), unit(A(*look)); s = unit(np.cross(A(*up), o)); u = np.cross(o, s); iris, rim, limb = hexc(iris), hexc(rim), hexc(limb)
    def paint(q):
        d = unit(absx(q) - c.astype(F)); a, v, w = d @ s, d @ u, d @ o; ra = np.sqrt(a * a + v * v); ra = np.where(w < 0, 2 - ra, ra); th = np.arctan2(v, a)
        col = mix(iris, rim, sst(.45, edge, ra)); col = col * (1 + .22 * np.sin(th * 34 + 3 * noise(q.P, 1.5 / r)) * sst(.3, .5, ra))[:, None]; col = col * (1.12 - .3 * sst(-.1, .5, v))[:, None]
        col = mix(col, hexc('#050404'), sst(pupil + .05, pupil - .03, np.sqrt(a * a + (v / tall) ** 2))); col = mix(col, limb, sst(edge - .06, edge + .04, ra)); return col
    e.paint = paint; return e
class Fur(Coat):
    "a coat with no bald gaps: looks at more neighbours, and a spot between locks sits half as high instead of in a pit"
    K = 22; dots = 1024; soft = .0004                                                       # soft: about 0.7 of a picture dot, in metres: averages the relief so that lock edges do not sparkle
    def near(s, Q, k=14): return super().near(Q, s.K)
    def one(s, Q, nn): z = super().eval(Q, nn); g = z[:, 4] < .5; z[g, 0] = .55 * float(np.median(s.H)); z[g, 1] = .5; z[g, 2] = .35; return z
    def eval(s, Q, nn):
        z = s.one(Q, nn); a = .577 * s.soft; h = z[:, 0] * 1.5; w = 1.5
        for o in ((1, 1, 1), (1, -1, -1), (-1, 1, -1), (-1, -1, 1), (-1, -1, -1), (-1, 1, 1), (1, -1, 1), (1, 1, -1)): h = h + s.one(Q + V(*o) * a, nn)[:, 0]; w += 1
        z[:, 0] = h / w; return z
def cup(b, base, axis, front, L, W, bone, wid=(.42, .72, .98, 1.0, .80, .46, .06), depth=.42, wall=.0028, k=.008, bend=(0, 0, 0), start=.10, inner=.86, kc=.002, tipz=None):
    "a cupped ear: a leaf-shaped shell, hollow towards `front`. bend = how the tip swings (metres). Returns its frame"
    base, ax, fr = A(*base), unit(A(*axis)), A(*front); fr = unit(fr - ax * (fr @ ax)); sd = np.cross(ax, fr); n = len(wid); bend = A(*bend); T = np.linspace(0, 1, n); C = [base + ax * L * t + bend * t * t for t in T]; D = [max(W * w * depth, .0012) for w in wid]
    b.tube([[*c, W * w, max(d, .0009)] for c, w, d in zip(C, wid, D)], bone, k=k, side=sd)
    rows = []
    for t, c, w, d in zip(T, C, wid, D):
        if t < start - .06: continue
        dw = max(d - wall, d * .15); of = d * .75; rows.append([*(c + fr * of), max(W * w * inner - wall * .3, .0006), max(dw + of, .0006)])
    rows = rows[:-1]; b.tube(rows, bone, k=kc, op='cut', side=sd)
    def frame(P):
        q = P - base.astype(F); s = q @ ax.astype(F) / L; q = q - bend.astype(F) * (np.clip(s, 0, 1) ** 2)[:, None]; ww = np.interp(s, T, wid) * W; return s, (q @ sd.astype(F)) / np.maximum(ww, 1e-4), q @ fr.astype(F)
    frame.front, frame.axis, frame.side = fr, ax, sd; return frame
def earveins(s, a, seed=0):
    "the branching vessels in a thin ear: a main vessel up the middle, side branches leaning out to the rim"
    a = a + .05 * np.sin(s * 9 + seed); m = sst(.075, .0, np.abs(a - .10)) * sst(.95, .5, s) * .9; q = np.abs(a - .10); ph = s * 6.6 - q * 2.1 + .5 * (a > .10) + .10 * np.sin(q * 5 + s * 14); fr_ = np.abs((ph % 1) - .5); br = sst(.14, .0, fr_) * sst(1.0, .35, q) * sst(.05, .15, s)
    return np.clip(np.maximum(m, br * .75), 0, 1)
import sculptkit as _sk
_big = _sk._largest
_sk._largest = lambda v, f, b: (v, f) if isinstance(b, Strands) else _big(v, f, b)          # every hair is its own small piece
_tf = _sk._tufts
def _wide(k, b, uvs, idx, P0, names):                                         # standing locks may be broader than the painted ones (k.tuftw)
    w = k.W; k.W = w * getattr(k, 'tuftw', 1.); v, n, uv, wt, I = _tf(k, b, uvs, idx, P0, names); k.W = w
    # the kit gives all seven corners of a lock one picture point. That makes the relief sparkle (no direction to measure it by), and a point in a sliver at a patch's edge
    # picks up a neighbour patch's colour: so take the middle of a roomy skin triangle close by, and spread the corners over about two picture dots
    root = v.reshape(-1, 7, 3)[:, :3].mean(1); t = uvs[idx].astype(float) * k.dots; e = [np.linalg.norm(t[:, a] - t[:, c], axis=1) for a, c in ((0, 1), (1, 2), (2, 0))]; g, h = t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]
    room = np.abs(g[:, 0] * h[:, 1] - g[:, 1] * h[:, 0]) / np.maximum(sum(e), 1e-9); fn = np.cross(P0[idx[:, 1]] - P0[idx[:, 0]], P0[idx[:, 2]] - P0[idx[:, 0]]); fn = unit(fn); d, j = cKDTree(P0[idx].mean(1)).query(root, k=16)
    al = np.abs((fn[j] * n.reshape(-1, 7, 3)[:, 2][:, None]).sum(2)); cost = d / np.median(d[:, 0]) + 3 * np.maximum(0, 2.6 - room[j]) + 4 * (al < .5); j = np.take_along_axis(j, cost.argmin(1)[:, None], 1)[:, 0]
    a = .7 / k.dots; o = np.array([[-1, -.8], [1, -.8], [0, -.5], [-.8, .2], [.8, .2], [0, .5], [0, 1]]) * a; q = uvs[idx[j]].mean(1)[:, None] + o[None]; return v, n, q.reshape(-1, 2).astype(F), wt, I
_sk._tufts = _wide
class Strands(Body):
    "thin tapering hairs made as plain three-sided tubes (too fine for a field)"
    def __init__(s, *a, sides=3, **k): super().__init__(*a, **k); s.paths = []; s.sides = sides; s.tris = 10 ** 9
    def hair(s, pts, bone, side=None): s.paths.append(np.asarray(pts, float)); s.tube(pts, bone, k=1e-5, n=len(pts)); return s
    def build(s):
        vs, fs, ns = [], [], []; m = s.sides; base = 0
        for sg in ((1, -1) if s.sym else (1,)):
            for Q in s.paths:
                Q = Q * [sg, 1, 1, 1]; T = unit(np.gradient(Q[:, :3], axis=0)); r0 = unit(np.cross(T, A(0, 1, .13))); u0 = np.cross(T, r0); n = len(Q)
                for j in range(m): a = 2 * np.pi * j / m; d = r0 * np.cos(a) + u0 * np.sin(a); vs.append(Q[:, :3] + d * Q[:, 3:4]); ns.append(d)
                I = lambda i, j: base + (j % m) * n + i
                for i in range(n - 1):
                    for j in range(m): fs += [[I(i, j), I(i, j + 1), I(i + 1, j)], [I(i + 1, j), I(i, j + 1), I(i + 1, j + 1)]]
                base += n * m
        s.v, s.f, s.n = np.concatenate(vs).astype(F), np.array(fs, np.int64), np.concatenate(ns).astype(F); a, b, c = s.v[s.f[:, 0]], s.v[s.f[:, 1]], s.v[s.f[:, 2]]
        fl = (np.cross(b - a, c - a) * s.n[s.f[:, 0]]).sum(1) < 0; s.f[fl] = s.f[fl][:, ::-1]; s.tree = cKDTree(s.v); s.lo, s.D = A(50, 50, 50), np.full((2, 2, 2), 9, F); return s
    def surface(s, step=1): return s.v, s.f
    def project(s, P, it=3): return np.asarray(P, F)
    def normal(s, P): return s.n[s.tree.query(P)[1]]
def whiskers(rows, r, col, bone='head', tex=.25):
    "rows: [root, direction, length, droop]; long thin tapering hairs"
    w = Strands('whisker', mat='horn', tex=tex); w.veins = False
    for p, d, L, dr in rows: p, d = A(*p), unit(A(*d)); w.hair([[*(p - d * L * .04), r], [*(p + d * L * .25 + A(0, .02 * L, 0)), r], [*(p + d * L * .5 + A(0, .01 * L - dr * L * .15, 0)), r * .9], [*(p + d * L * .76 + A(0, -dr * L * .5, -.03 * L)), r * .7], [*(p + d * L + A(0, -dr * L, -.10 * L)), r * .3]], bone)
    w.paint = hexc(col); return w
def toes(b, cl, c, d, n, spread, r, L, bone, k=.002, claw=None, clawL=None, arch=.35, drop=0.):
    "n toes in a fan from c along d (flat on the ground), with claws on the body cl"
    c, d = A(*c), unit(A(*d)); s = np.cross(A(0, 1, 0), d); s = unit(s)
    for i in range(n):
        q = (i - (n - 1) / 2) / max(1, (n - 1) / 2); e = unit(d + s * q * spread * .5); p0 = c + s * q * spread * L * .55 - d * abs(q) ** 2 * L * .28; p1 = p0 + e * L * .5 + A(0, r * arch, 0); p2 = p0 + e * L + A(0, -drop, 0)
        b.tube([[*p0, r * .85], [*p1, r], [*p2, r * .8]], bone, k=k)
        if cl is not None: g = claw or r * .32; q0 = p2 + e * r * .35 + A(0, r * .12, 0); l = clawL or r * 1.6; cl.tube([[*q0, g * 1.05], [*(q0 + e * l * .55 + A(0, r * .05, 0)), g * .8], [*(q0 + e * l + A(0, -r * .45, 0)), g * .15]], bone, k=1e-5)
