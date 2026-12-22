"Shared by wolf.py and lynx.py: sculpted fur clumps, almond eyes with lids, paws with toes and claws, open ears."
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from sculptkit import *
import sculptkit as sk
A = lambda *a: np.array(a, float)
# fur clumps make many little picture islands: fewer, larger ones, and more tries to fit them on the picture
import inspect
_s = inspect.getsource(sk._unwrap); _s = _s.replace('co.normal_deviation_weight = 1.2; co.max_cost = 4.0', 'co.normal_deviation_weight = .7; co.max_cost = 7.0').replace('range(9)', 'range(22)').replace('padding = max(2, AW // 340)', 'padding = 2'); _g = sk.__dict__; exec(_s, _g)
# the kit's standing locks are single smooth spikes with one picture point each: seen close they sparkle or look like blades.
# Here each lock becomes three thin bent hairs lying close, lit like the coat they stand in.
_tf = sk._tufts
def _tufts2(k, b, uvs, idx, P0, names, S=3):
    v, n, uv, w, I = _tf(k, b, uvs, idx, P0, names); v = v.reshape(-1, 7, 3); n = n.reshape(-1, 7, 3)[:, 2]; uv = uv.reshape(-1, 7, 2)[:, 0]; w = w.reshape(len(v), 7, -1)[:, 0]; m = len(v); rng = np.random.default_rng(3); out = [[], [], [], [], []]
    a0, a1, m0, m1, tip = v[:, 0], v[:, 1], v[:, 3], v[:, 4], v[:, 6]; up_ = v[:, 2] - (a0 + a1) / 2; cr = a1 - a0; mc = (m0 + m1) / 2; ce = (a0 + a1) / 2
    for s in range(S):
        q = (s - (S - 1) / 2) / S; r = lambda a: rng.normal(0, a, (m, 1)); hw = cr * (.17 + .04 * rng.random((m, 1))); c0 = ce + cr * q + up_ * .6; c1 = mc + cr * (q * 1.25 + r(.10)) + up_ * (.8 + r(.35)); ln = .74 + .40 * rng.random((m, 1)); c2 = c1 + (tip - mc) * ln + cr * (q * 1.1 + r(.22)); V5 = np.stack([c0 - hw, c0 + hw, c1 - hw * .85, c1 + hw * .85, c2], 1)
        side = unit(cr); nn = np.stack([unit(n - side * .35), unit(n + side * .35), unit(n - side * .35), unit(n + side * .35), n], 1); d = np.array([[-1, -1], [1, -1], [-1, .3], [1, .3], [0, 1.5]]) / PIC + rng.normal(0, .45 / PIC, (m, 1, 2))
        t = np.array([[0, 1, 3], [0, 3, 2], [2, 3, 4]]); f = V5[:, t]; g = np.cross(f[:, :, 1] - f[:, :, 0], f[:, :, 2] - f[:, :, 0]).sum(1); flip = (g * n).sum(1) < 0; J = np.repeat(t[None], m, 0); J[flip] = J[flip][:, :, ::-1]; J = J + (np.arange(m) * 5 + s * m * 5)[:, None, None]
        for o, x in zip(out, (V5.reshape(-1, 3).astype(F), nn.reshape(-1, 3).astype(F), np.clip((uv[:, None] + d).reshape(-1, 2), 0, 1), np.repeat(w, 5, 0), J.reshape(-1, 3))): o.append(x)
    return tuple(np.concatenate(o) for o in out)
sk._tufts = _tufts2; PIC = 512 if '--preview' in sys.argv else 1024
def rescale(out, k):
    "makes a finished creature k times its size (box and bones; the points are kept as fractions of the box)"
    s = open(out).read(); a, m, t = s.partition('export default '); d = json.loads(t.strip().rstrip(';')); M = d['meta']; M['box'] = [x * k for x in M['box']]; M['height'] *= k
    for q in M['bones']: q['head'] = [round(x * k, 5) for x in q['head']]
    open(out, 'w').write(a + m + json.dumps(d, separators=(',', ':')) + ';\n')
class Fur(Coat):
    "a fur coat that looks further for its locks, so no bare pits are left between them"
    def near(s, Q, k=30): return s.tree.query(Q, k=min(k, len(s.P)), workers=2)[1].astype(np.int32)
    def eval(s, Q, nn):
        z = Coat.eval(s, Q, nn); bare = z[:, 4] == 0
        if s.cover > 2: z[bare, 0] = .7 * s.H[nn[bare, 0]]                # a gap between locks is level with them, not a hole
        return z
def strokes(c, name, a=.30): "Chris's own brush strokes, one per lock (nothing where the skin shows)"; return np.where(c.hair > 0, swatch(name, c.t * a + c.id * 7, c.s * .8 + c.id * 3), .60) - .60

def clumps(b, n, where, size, flow, lift=.35, seed=1, res=.008, fat=.42, droop=.0, space=.62):
    """lays n big locks (tapered, overlapping, each with a point) over the finished body, so the fur has real mass and a broken outline.
    where(P, N) -> 0..1, size(P) -> (length, width), lift = tip height in widths. They carry no bone: the skin under them moves them.
    Call it after the body's own shapes; returns their middles for painting."""
    r0 = b.res; b.res = res; b.build(); v, f = b.surface(); b.res = r0; rng = np.random.default_rng(seed)
    a, q, c = v[f[:, 0]], v[f[:, 1]], v[f[:, 2]]; ar = np.linalg.norm(np.cross(q - a, c - a), axis=1); m = (a + q + c) / 3; N = b_normal(b, m, res); w = ar * np.clip(where(m, N), 0, 1) * (m[:, 0] > -.002)
    L, W = size(m); L = np.broadcast_to(L, len(m)); W = np.broadcast_to(W, len(m)); w = w / (L * W); i = rng.choice(len(m), min(n * 8, int((w > 0).sum())), replace=False, p=w / w.sum()); P, N, L, W = m[i], N[i], L[i], W[i]; keep = []
    t = cKDTree(P); dead = np.zeros(len(P), bool)
    for j in range(len(P)):
        if dead[j]: continue
        keep.append(j)
        if len(keep) >= n: break
        for o in t.query_ball_point(P[j], space * np.sqrt(L[j] * W[j])): dead[o] = True
    P, N, L, W = P[keep], N[keep], L[keep], W[keep]; D = np.asarray(flow(P, N), float); D = unit(D - N * (D * N).sum(1)[:, None]); X = np.cross(N, D); D = unit(D + X * rng.normal(0, .16, len(P))[:, None]); L = L * (.8 + .4 * rng.random(len(P))); pr = lambda Q: sproj(b, Q, res)
    Q1, N1 = pr(P + D * (L * .33)[:, None]); D1 = unit(D - N1 * (D * N1).sum(1)[:, None]); Q2, N2 = pr(Q1 + D1 * (L * .33)[:, None]); D2 = unit(D1 - N2 * (D1 * N2).sum(1)[:, None]); Q3, N3 = pr(Q2 + D2 * (L * .34)[:, None])
    bend = rng.normal(0, .22, len(P)); X2 = np.cross(N2, D2); Q3 = Q3 + X2 * (bend * W)[:, None]; mid = []
    for j in range(len(P)):
        w_ = W[j]; tip = Q3[j] + N3[j] * w_ * lift * (.7 + .6 * rng.random()) + A(0, -droop * L[j], 0)
        # a tip that would lie far off the skin's bend is pulled in
        d = tip - Q2[j]; ln = np.linalg.norm(d); tip = Q2[j] + d * min(1, .5 * L[j] / max(ln, 1e-6))
        b.tube([[*(P[j] - N[j] * w_ * .30), w_ * .30, w_ * .5 * fat], [*(Q1[j] - N1[j] * w_ * .02), w_ * .50, w_ * .5 * fat], [*(Q2[j] + N2[j] * w_ * .5 * lift), w_ * .40, w_ * .42 * fat], [*tip, .0012, .0010]], None, k=w_ * .10, side=np.cross(N1[j], D1[j]), n=8)
        mid += [Q1[j], Q2[j], tip]
    log('  clumps', len(P)); return np.array(mid)
def b_normal(b, P, res): r0 = b.res; b.res = res; n = b.normal(P); b.res = r0; return n
def sproj(b, Q, res): r0 = b.res; b.res = res; q = b.project(Q.astype(F), 3); n = b.normal(q); b.res = r0; return q.astype(float), n.astype(float)

class Eye:
    "an eye in a head: a mound for the lids, an almond opening cut through it, the ball behind. c centre, gaze, slant (radians, outer corner up)"
    def __init__(s, c, R, gaze, up=(0, 1, 0), slant=.25, wide=1.05, tall=.62):
        s.c, s.R = A(*c), R; s.g = unit(A(*gaze)); r = unit(np.cross(A(*up), s.g)); r = r if r[0] > 0 else -r; u = np.cross(s.g, r); u = u if u[1] > 0 else -u; s.r = r * np.cos(slant) + u * np.sin(slant); s.u = u * np.cos(slant) - r * np.sin(slant); s.wide, s.tall = wide, tall
    def lids(s, b, bone='head', mound=1.34, k=.012, cutk=.0016):
        b.ball(s.c, s.R * mound, bone, k=k); pts = []
        for t in np.linspace(-1, 1, 7): a = t * s.wide; pts.append([*(s.c + s.R * 1.10 * (s.g * np.cos(a) + s.r * np.sin(a)) + s.u * s.R * (.05 - .10 * t * t)), s.R * .95, max(.0008, s.R * s.tall * (1 - abs(t) ** 2.2) ** .8)])
        b.tube(pts, bone, k=cutk, op='cut', side=s.g, n=16)
    def local(s, c): d = np.stack([c.ax, c.y, c.z], 1) - s.c; return d @ s.r / s.R, d @ s.u / s.R, d @ s.g / s.R
    def rim(s, c, w=.22):
        "1 on the lid edge round the opening"
        a, u, g = s.local(c); e = np.abs(u - .05 + .10 * (a / s.wide) ** 2) / s.tall - np.sqrt(np.maximum(0, 1 - (np.abs(a) / (np.sin(min(1.5, s.wide)) * 1.12)) ** 2.2)); return sst(w * 2.2, w * .7, e) * (g > .2) * sst(1.55, 1.25, np.sqrt(a * a + u * u))
    def ball(s, iris, iris2, pupil=.30, size=.72, slit=1.0, tris=420, bone='head', name='eye'):
        e = Body(name, mat='eye', res=s.R / 10, tris=tris, tex=3.0); e.ball(s.c, s.R, bone); e.veins = False
        def paint(c):
            a, u, g = s.local(c); r = np.sqrt(a * a + u * u); th = np.arctan2(u, a); fib = .5 + .5 * np.sin(th * 23 + 3 * np.sin(th * 7)) ; col = mix(hexc(iris2), hexc(iris), sst(.62, .30, r)); col = col * (.86 + .22 * fib * sst(.3, .5, r))[:, None]
            col = mix(col, hexc('#0c0806'), sst(pupil + .05, pupil - .02, np.sqrt((a / slit) ** 2 + u * u))); col = mix(col, hexc('#140d0a'), sst(size - .10, size + .02, r)); return mix(col, hexc('#140d0a'), g < 0)
        e.paint = paint; return e

def paw(b, cl, x, z, w, L, h, bone, top, claw=.012, spread=.18, k=.010, claws=True):
    """a digitigrade paw at (x, z): four toes, webs, a big pad, claws. w = half width, L = length ahead of the ankle, h = toe height, top = [x, y, z, r] where the shin ends"""
    b.tube([list(top) , [x, h * 1.5, z - L * .16, w * .74, w * .66], [x, h * .95, z + L * .10, w * .88, h * .74]], bone, k=k * 2)
    b.ball([x, h * .50, z - L * .02], [w * .84, h * .52, L * .30], bone, k=k)
    for i, (dx, dz, r) in enumerate(((-.66, .30, .92), (-.24, .50, 1.0), (.24, .50, 1.0), (.66, .30, .92))):
        a = dx * spread * 1.6; d = A(np.sin(a), 0, np.cos(a)); p = A(x + dx * w, 0, z + dz * L * .62); rr = w * .30 * r
        b.tube([[*(p - d * L * .30 + A(0, h * .80, 0)), rr * .95, h * .42], [*(p - d * L * .02 + A(0, h * .74, 0)), rr * 1.08, h * .46], [*(p + d * L * .17 + A(0, h * .44, 0)), rr * 1.06, h * .44], [*(p + d * L * .27 + A(0, h * .34, 0)), rr * .70, h * .30]], bone, k=k * .35)
        if claws: q = p + d * L * .30 + A(0, h * .44, 0); cl.tube([[*(q - d * claw * .9), claw * .26, claw * .34], [*(q + d * claw * .3 + A(0, claw * .08, 0)), claw * .22, claw * .28], [*(q + d * claw * 1.1 + A(0, -claw * .42, 0)), claw * .05, claw * .05]], bone, k=.001)

def ear(b, base, tip, out, w, depth, bone='ear_l', k=.014, shell=.0045, tipr=.16, inner=.80):
    "a cupped triangle ear: base and tip points, out = where the hollow faces, w = half width at its widest"
    B, T, o = A(*base), A(*tip), unit(A(*out)); ax = T - B; L = np.linalg.norm(ax); ax = ax / L; o = unit(o - ax * (o @ ax)); s = np.cross(ax, o); s = s if s[0] > 0 else -s
    prof = ((-.10, .86, 1.05), (.12, 1.0, 1.0), (.35, .96, .80), (.60, .74, .56), (.82, .42, .34), (1.0, tipr, .16)); b.tube([[*(B + ax * L * t), w * a, depth * d] for t, a, d in prof], bone, k=k, side=s, n=22)
    b.tube([[*(B + ax * L * t + o * (depth * d + .0015 - shell * .4)), max(.001, w * a * inner - shell * .4), max(.001, depth * d * 1.35 - shell)] for t, a, d in ((.10, .60, .80), (.22, .84, .92), (.40, .86, .78), (.62, .68, .54), (.82, .36, .32), (.92, .12, .16))], bone, k=.0025, op='cut', side=s, n=22)
    return dict(B=B, ax=ax, o=o, s=s, L=L, w=w)
def earuv(e, c):
    "-> height up the ear 0..1, out (towards the hollow, metres), side"
    d = np.stack([c.ax, c.y, c.z], 1) - e['B']; return d @ e['ax'] / e['L'], d @ e['o'], d @ e['s'] / e['w']

class Mouth:
    """a mouth that really opens: the muzzle is cut flat along the lips and the lower jaw is a piece of its own on the jaw bone, with canines.
    lips = [(t, u), ...] the lip line along the head; jaw = [(t, half width, half height), ...]; h(t, u, x) the head's own coordinates"""
    def __init__(s, h, hf, lips, jaw, S, res, tris=900): s.h, s.hf, s.S, s.res, s.tris = h, hf, S, res, tris; s.T = [a for a, _ in lips]; s.U = [q for _, q in lips]; s.jaw = jaw; s.L = lambda t: np.interp(t, s.T, s.U)
    def cut(s, b, wide, deep):
        t0 = s.T[0]; rows = [(t0, .0012), (t0 + .05, deep * .5), (t0 + .13, deep)] + [(t, deep) for t in s.T if t > t0 + .15]; b.tube([s.h(t, s.L(t) - r) + [wide, r] for t, r in rows], None, k=.0022, op='cut', flat=4)
    def core(s, c, t): return sst(.86, .60, c.ax / s.S / np.interp(t, [a for a, _, _ in s.jaw], [a for _, a, _ in s.jaw]))      # 1 inside the row of teeth, 0 at the lips
    def inside(s, c, Pw, up): t, v = s.hf(Pw); return sst(-.45, -.75, c.N @ up) * sst(.0030, .0008, v - s.L(t)) * sst(-.008, -.004, v - s.L(t)) * (t > s.T[0] + .01)
    def parts(s, coat, col, lipcol, fang, up):
        j = Body('jaw', res=s.res, tris=s.tris, tex=1.0); j.tube([s.h(t, s.L(t) - r + .0016) + [w, r] for t, w, r in s.jaw], 'jaw', k=.004, side=[1, 0, 0], flat=2.6); j.coats = [coat]; j.keep = None
        def paint(c):
            Pw = np.stack([c.ax, c.y, c.z], 1); t, v = s.hf(Pw); d = v - s.L(t); g = noise(c.P, 60); q = c.N @ up; k_ = np.tile(col, (len(t), 1)) * (.96 + .05 * g + .05 * (c.id - .5))[:, None] * (1 + .22 * strokes(c, 'fur2'))[:, None]
            k_ = mix(k_, lipcol, sst(-.0062, -.0036, d)); co_ = s.core(c, t); return np.clip(mix(k_, mix(hexc('#5a2b28'), hexc('#a5645c'), sst(.45, .25, c.ax / max(1e-6, s.jaw[1][1] * s.S))), sst(.60, .85, q) * sst(-.006, -.003, d) * co_), .06, .93)
        j.paint = paint; TE = {}
        for bone in ('head', 'jaw'): te = TE[bone] = Body('teeth ' + bone, mat='horn', res=s.res * .6, tris=150, tex=.3); te.veins = False; te.paint = lambda c: hexc('#e6dcc6') * (1 + .08 * noise(c.P, 300))[:, None]          # two rows, so neither drags the other
        T1 = s.jaw[-1][0]; f = fang
        for t, u, dn, bone, x in ((T1 - .015, .001, -1, 'head', s.jaw[-1][1] * .66), (T1 - .005 - .06, -.003, 1, 'jaw', s.jaw[-1][1] * .74)):
            TE[bone].tube([s.h(t, s.L(t) + u, x) + [f * .24], s.h(t + .006, s.L(t) + u + dn * f * .55, x * 1.03) + [f * .19], s.h(t - .004, s.L(t) + u + dn * f, x * 1.02) + [f * .04]], bone, k=.001)
        for i in range(4):
            t = T1 - .13 - i * .062; w = np.interp(t, [a for a, _, _ in s.jaw], [a for _, a, _ in s.jaw]) * .60; TE['head'].ball(s.h(t, s.L(t) - .0005, w), [f * .13, f * .24, f * .28], 'head', k=.0005); TE['jaw'].ball(s.h(t + .02, s.L(t) - .0020, w * .92), [f * .13, f * .22, f * .28], 'jaw', k=.0005)
        for q in (j, TE['head'], TE['jaw']):
            for o in q.ops:
                o['k'] *= s.S
                if o['t'] == 'tube': o['Q'][:, 3:] *= s.S
                else: o['r'] = o['r'] * s.S
        return j, TE['head'], TE['jaw']
