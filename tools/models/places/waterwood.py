"""Water plants and dead wood: python places/waterwood.py <reeds|lilies|weed|peatbank|fallenpine|stumps|deadfall|trunk|thicket_drowned|thicket_briar> [--preview], then after <name>
(shared helpers in the first part, one function per thing below)"""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import bakekit as bk, sculptkit as sk, bpy, math, json, numpy as np
from PIL import Image
OUT = os.environ.get('WW_OUT', '/home/claude/work/h/waterwood'); F = np.float32; pi = math.pi; SRC = 'places/waterwood.py'
A3 = lambda *a: np.array(a, F)
def sst(a, b, x): t = np.clip((np.asarray(x) - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def mixc(a, b, k): k = np.asarray(k, F)[..., None]; return np.asarray(a, F) * (1 - k) + np.asarray(b, F) * k
_mean = {}
def pmean(name):
    if name not in _mean:
        f = next(d + name + '.webp' for d in bk.TEX if os.path.exists(d + name + '.webp')); a = np.asarray(Image.open(f).convert('RGB'), F) / 255; a = np.where(a < .04045, a / 12.92, ((a + .055) / 1.055) ** 2.4); _mean[name] = float((a @ A3(.2126, .7152, .0722)).mean())
    return _mean[name]
def grain(m, name, size, k=1.0, at=None):
    "a photo's own light and dark, about 1 on average (its colour taken out): multiply a colour by it. k: how strongly"
    g = m.grey(m.photo(name, size, at=at), 1.0); g = m.tint(g, (1, 1, 1), 1 / pmean(name)); return m.mix((1, 1, 1), g, k)
class Paint:
    "a pile of ribbons and tubes in one mesh, each point with its own colour (attribute C)"
    def __init__(s): s.P, s.Q, s.C, s.n = [], [], [], 0
    def sheet(s, P, C):          # P: (a, b, 3) grid of points
        a, b = P.shape[:2]; i = np.arange(a * b).reshape(a, b) + s.n; q = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4); s.P.append(P.reshape(-1, 3)); s.C.append(np.broadcast_to(np.asarray(C, F), (a, b, 3)).reshape(-1, 3)); s.Q.append(q); s.n += a * b
    def ribbon(s, path, w, C, side=None, cup=0.0, nb=9, twist=0.0):
        "a leaf: path (n,3), half widths (n), colours (n,3)"
        p = np.asarray(path, F); n = len(p); t = sk.unit(np.gradient(p, axis=0)); sd = np.asarray(side if side is not None else (1, 0, 0), F); sd = sk.unit(sd - t * (t @ sd)[:, None]); nr = np.cross(sd, t)
        if twist: a = np.linspace(0, twist, n)[:, None]; sd, nr = sd * np.cos(a) + nr * np.sin(a), nr * np.cos(a) - sd * np.sin(a)
        u = np.linspace(-1, 1, nb)[None, :, None]; w = np.broadcast_to(np.asarray(w, F), (n,))[:, None, None]; s.sheet(p[:, None] + sd[:, None] * u * w + nr[:, None] * (np.abs(u) * w * cup), np.broadcast_to(np.asarray(C, F), (n, 3))[:, None] * (1 - .22 * (1 - np.abs(u)) ** 3 + .1 * np.abs(u)))
    def tube(s, path, r, C, k=14):
        p = np.asarray(path, F); n = len(p); t = sk.unit(np.gradient(p, axis=0)); a = sk.unit(np.cross(t, np.where(np.abs(t[:, 2:3]) < .9, A3(0, 0, 1), A3(1, .1, 0)))); b = np.cross(t, a); th = np.linspace(0, 2 * pi, k + 1); r = np.broadcast_to(np.asarray(r, F), (n,))
        s.sheet(p[:, None] + (a[:, None] * np.cos(th)[None, :, None] + b[:, None] * np.sin(th)[None, :, None]) * r[:, None, None], np.broadcast_to(np.asarray(C, F), (n, 3))[:, None])
    def hairs(s, P0, D, w, C):
        "many tiny blades: roots (n,3), directions with length (n,3), half width, colours (n,3)"
        n = len(P0); d = sk.unit(D); sd = sk.unit(np.cross(d, A3(0, 1, .01))); Q = np.stack([P0 - sd * w * .4, P0 + sd * w * .4, P0 + D * .5 + sd * w, P0 + D * .5 - sd * w, P0 + D + sd * w * .15, P0 + D - sd * w * .15], 1).astype(F)
        i = np.arange(n)[:, None] * 6 + s.n; s.P.append(Q.reshape(-1, 3)); s.C.append(np.repeat(np.asarray(C, F), 6, 0)); s.Q.append(np.concatenate([i + [[0, 1, 2, 3]], i + [[3, 2, 4, 5]]])); s.n += n * 6
    def obj(s, mat, name='paint'):
        o = bk.grid(np.concatenate(s.P), np.concatenate(s.Q), name, mat); a = o.data.attributes.new('C', 'FLOAT_COLOR', 'POINT'); c = np.concatenate(s.C); a.data.foreach_set('color', np.concatenate([c, np.ones((len(c), 1), F)], 1).astype(F).ravel()); return o
def vmat(name, photo='thorn_moss_ground', size=.25, k=.55, gain=1.0):
    m = bk.Mat(name); c = m.mul(m.attr('C'), grain(m, photo, size, k)); m_ = m.done(m.tint(c, (1, 1, 1), gain)); m_.cycles.emission_sampling = 'NONE'; return m_
flip = lambda r: (r[2], r[1], r[0], r[3])

# ================================================================ reeds: reed bed, bulrush, the shores' reed
GREEN, OLIVE, DEEP, STRAW, DRY = A3(.062, .125, .04), A3(.10, .135, .045), A3(.035, .078, .03), A3(.27, .215, .115), A3(.13, .088, .048)
PLUME, BUFF, HEAD = A3(.17, .105, .085), A3(.34, .275, .19), A3(.050, .028, .017)
def reed(p, R, x, y, h, dry, plume, lean=None):
    "one reed: a jointed stem, long leaves standing off it on alternate sides and hanging at the tips, a feathery plume"
    n = 40; t = np.linspace(0, 1, n); lx = R.normal(0, .10) if lean is None else lean; bow = R.normal(0, .06); path = np.stack([x + lx * t ** 1.6 * h * .5 + bow * np.sin(t * pi) * .5, y + R.normal(0, .03) * t, -.35 + (h + .35) * t], 1)
    base = mixc(GREEN, OLIVE, R.random()); base = mixc(base, STRAW, dry); c = mixc(base, STRAW, .35 * (1 - t) ** 2 + .15); c = c * (.55 + .45 * sst(-.3, .8, path[:, 2]))[:, None]; j = (t * h * 5.5) % 1; c = mixc(c, DRY, .7 * (j < .1)); p.tube(path, .0085 - .004 * t + .0015 * (j < .1), c, 16)
    nl = int(3 + h * 1.9); s0 = R.choice([-1, 1])
    for i in range(nl):
        u = .26 + .68 * (i + R.random() * .6) / nl; k = int(u * (n - 1)); L = (.34 + .34 * math.sin(u * pi)) * R.uniform(.7, 1.3); sg = s0 * (-1) ** i; m = 34; q = np.linspace(0, 1, m); dp = max(0, dry - .4); rise = R.uniform(.75, 1.45) - .5 * dp; fall = R.uniform(.15, 1.0) + .8 * dp
        yaw = R.uniform(-.9, .9); dx = np.stack([sg * math.cos(yaw) * q * .62, math.sin(yaw) * q * .62, rise * q - fall * q ** 2.3], 1) * L; pa = path[k] + dx; d2 = min(1, max(0, dry + R.normal(0, .18) + .25 * (u < .35))); lc = mixc(mixc(GREEN, OLIVE, R.random()), STRAW, d2); lc = mixc(lc, DRY, .55 * sst(.72, 1, q) * (R.random() < .6)); w = .0145 * R.uniform(.8, 1.2) * np.minimum(1, q * 7 + .35) * (1 - q ** 2.2) + .0008
        p.ribbon(pa, w, lc, side=(R.normal(0, .3), .35, 1), cup=.35, nb=9, twist=R.normal(0, .8))
    if plume:
        L = R.uniform(.30, .46); d = 1 if lx > 0 else -1; m = 24; q = np.linspace(0, 1, m); tp = path[-1]; ax = tp + np.stack([d * L * .55 * q ** 2.0, 0 * q, L * (q - .28 * q ** 2.4)], 1); pc = mixc(PLUME, BUFF, np.clip(R.normal(.45, .35), 0, 1)); p.tube(ax, .003 * (1 - q) + .0008, pc * .8, 5)
        nb = 46; P0, D, C = [], [], []
        for i in range(nb):
            u = (i / nb) ** 1.1; a = ax[int(u * (m - 1))]; bl = L * .34 * (1 - u) ** .55 * R.uniform(.6, 1.1) + .025; an = R.uniform(0, 2 * pi); e = A3(math.cos(an) * .55 + d * .45, math.sin(an) * .3, .75 - .5 * R.random()); e = e / np.linalg.norm(e); v = np.linspace(.1, 1, 34)[:, None]; b = a + e * bl * v + A3(d * .35, 0, -.55) * bl * v ** 2 * .75
            nn = len(b); jt = R.normal(0, 1, (nn, 3)).astype(F) * A3(.6, .5, .5); dd = (e * .5 + jt * .55 + A3(d * .2, 0, -.15)) * R.uniform(.014, .03, (nn, 1)); P0.append(b); D.append(dd); C.append(mixc(pc * R.uniform(.75, 1.2), BUFF, .35 * v[:, 0] * R.random(nn)))
        p.hairs(np.concatenate(P0).astype(F), np.concatenate(D).astype(F), .0024, np.concatenate(C))
def cattail(p, R, x, y, h, dry, head):
    "a clump's worth: long flat sword leaves, and on some a stem with its brown velvet head and spike"
    for i in range(R.integers(4, 7)):
        n = 90; t = np.linspace(0, 1, n); hh = h * R.uniform(.72, 1.08); lx = R.normal(0, .16); brk = R.random() < .16 + .3 * dry; z = -.35 + (hh + .35) * t; px = x + R.normal(0, .035) + lx * t ** 1.8 * hh * .55
        if brk: k = R.uniform(.55, .8); o = np.maximum(0, t - k); z = z - o * hh * 1.75; px = px + np.sign(lx) * o * hh * .55
        else: z = z - .10 * abs(lx) * 5 * t ** 4 * hh * .3
        d = min(1, max(0, dry + R.normal(0, .2))); c = mixc(mixc(GREEN, DEEP, R.random() * .6), STRAW, d); c = mixc(np.broadcast_to(c, (n, 3)), OLIVE, .5 * t); c = mixc(c, STRAW, sst(.82, 1, t) * .8); c = c * (.5 + .5 * sst(-.3, .7, z))[:, None]
        p.ribbon(np.stack([px, y + R.normal(0, .03) + 0 * t, z], 1), .0125 * R.uniform(.8, 1.2) * (1 - t ** 3.2) + .001, c, side=(1, R.normal(0, .8), 0), cup=.3, nb=9, twist=R.normal(0, 1.2))
    if head:
        n = 40; t = np.linspace(0, 1, n); hh = h * R.uniform(.88, 1.06); lx = R.normal(0, .07); path = np.stack([x + lx * t ** 1.6 * hh * .5, y - .02 + 0 * t, -.35 + (hh + .35) * t], 1); p.tube(path, .006 - .002 * t, mixc(mixc(OLIVE, STRAW, .3 + .4 * dry), DRY, .2), 8)
        u = path[-1] - path[-2]; u /= np.linalg.norm(u); L = R.uniform(.15, .21); r = R.uniform(.0165, .021); q = np.linspace(0, 1, 60); prof = r * np.minimum(1, np.minimum(q, 1 - q) * 7) ** .5; top = path[-1]; p.tube(top + u * (q * L)[:, None], prof + R.normal(0, .0006, 60), HEAD * R.uniform(.8, 1.25), 24); q = np.linspace(0, 1, 16); p.tube(top + u * (L + q * .14)[:, None], .0045 * (1 - q) + .001, mixc(STRAW, DRY, .3), 6)
        P0 = top + u * (R.random(700) * L)[:, None]; an = R.uniform(0, 2 * pi, 700); o = np.stack([np.cos(an), np.sin(an), 0 * an], 1); p.hairs((P0 + o * r * .9).astype(F), (o * .008 + A3(0, 0, .002)).astype(F), .0018, mixc(HEAD * 1.0, HEAD * 1.7, R.random(700)))
        if R.random() < .22: an = R.uniform(0, 2 * pi, 500); o = np.stack([np.cos(an), np.sin(an), 0 * an], 1); P0 = top + u * (L * np.linspace(.5, 1.0, 500))[:, None]; p.hairs((P0 + o * r).astype(F), (o * R.uniform(.006, .03, (500, 1)) * (.4 + 1.2 * np.sin(pi * np.linspace(0, 1, 500))[:, None]) + A3(.008, 0, .008)).astype(F), .003, mixc(BUFF, STRAW, R.random(500)))
def litter(p, R, w):
    "the foot of a stand: short new blades, broken and leaning dry stalks"
    for i in range(46):
        x = R.uniform(-w, w); n = 20; t = np.linspace(0, 1, n); h = R.uniform(.3, .95); lx = R.normal(0, .28); d = R.random() < .45; c = mixc(mixc(GREEN, OLIVE, R.random()), STRAW, .85 if d else R.random() * .25) * (.45 + .55 * sst(-.1, .5, h * t))[:, None]; p.ribbon(np.stack([x + lx * t ** 1.7 * h, R.uniform(-.1, .1) + 0 * t, -.3 + (h + .3) * t - .35 * abs(lx) * t ** 3 * h], 1), .011 * R.uniform(.7, 1.2) * (1 - t ** 2.5) + .001, c, side=(1, R.normal(0, .7), 0), cup=.3, twist=R.normal(0, .8))
    for i in range(11):
        x = R.uniform(-w, w); h = R.uniform(.25, .8); a = R.normal(0, .3); e = A3(x + math.sin(a) * h, R.uniform(-.08, .08), math.cos(a) * h); s = A3(x, e[1], -.3); p.tube(np.linspace(s, e, 12), .007, mixc(STRAW, DRY, R.random() * .7), 8)
        if R.random() < .7: b = R.choice([-1, 1]) * R.uniform(1.6, 2.5); L = R.uniform(.25, .6); f = e + A3(math.sin(b) * L, 0, math.cos(b) * L); f[2] = max(f[2], .02); p.tube(np.linspace(e, f, 12), .006, mixc(STRAW, DRY, R.random() * .7) * .9, 8)
def reeds():
    bk.start(5); R = np.random.default_rng(11); at = bk.Atlas(1024); mt = vmat('reed'); T, B, S = [], [], []
    for dry, pl, n in ((.0, .35, 12), (.08, .9, 11), (.5, .75, 10)):
        p = Paint(); [reed(p, R, (i + .5) / n * .96 - .48 + R.normal(0, .02), R.uniform(-.2, .2), R.uniform(1.75, 2.75), np.clip(dry + R.normal(0, .22), 0, 1), R.random() < pl) for i in range(n)]; T.append(at.shoot([p.obj(mt)], (-.62, .62), (-.3, 3.2), (224, 632)))
    for dry in (.1, .45):
        p = Paint(); [cattail(p, R, x, R.uniform(-.1, .1), R.uniform(1.55, 2.0), dry, k < 4) for k, x in enumerate(R.permutation(np.linspace(-.3, .3, 6)))]; B.append(at.shoot([p.obj(mt)], (-.42, .42), (-.3, 2.35), (160, 632)))
    for k in range(2): p = Paint(); litter(p, R, .46); S.append(at.shoot([p.obj(mt)], (-.6, .6), (-.3, .95), (270, 280)))
    p = Paint(); [reed(p, R, R.uniform(-1.3, 1.3), R.uniform(-.8, .8), R.uniform(1.6, 2.7), np.clip(R.normal(.22, .28), 0, 1), R.random() < .7) for i in range(40)]; W = at.shoot([p.obj(mt)], (-1.5, 1.5), (-.3, 3.2), (300, 350))
    def stand(cards, rad, seed, segs, low, lows, h, w, zr, spread=.35):
        "cards: how many tall ones, low: how many of the foot"
        l = bk.Leaves(); Q = np.random.default_rng(seed)
        for i in range(cards + low):
            tall = i < cards; a = i * 2.39996 + Q.normal(0, .25); r = rad * math.sqrt((i % cards + .5) / cards) * (1 if tall else 1.05); root = A3(math.cos(a) * r, math.sin(a) * r, 0); out = A3(math.cos(a), math.sin(a), 0); th = Q.uniform(0, pi); H = (Q.uniform(.84, 1.1) - .26 * (r / rad) ** 2 * Q.random() if tall else Q.uniform(.8, 1.15)); q = np.linspace(0, 1, segs + 1 if tall else 3)
            pl = (cards_[Q.integers(len(cards_))] if tall else S[Q.integers(2)]); pl = flip(pl) if Q.random() < .5 else pl; z0, z1 = zr if tall else (-.3, .95); lean = (spread * r / rad + Q.normal(0, .14)) * (1 if tall else .6)
            l.card(pl, root + out * (lean * q ** 1.7)[:, None] + A3(0, 0, 1) * ((z0 + (z1 - z0) * q) * H)[:, None], (w if tall else 1.2) * H, side=(math.cos(th), math.sin(th), 0), normal=sk.unit(out * .55 + A3(0, 0, .85)), bend=(0, 1 if tall else .3), flutter=.35, ao=(.12, 1) if tall else (.2, .8))
        return l
    dim = lambda l, k=1.7: (setattr(l, 'A', [a ** k for a in l.A]), l)[1]
    cards_ = T; V = [[stand(26, 1.25, 1, 4, 11, S, 1, 1.24, (-.3, 3.2)), stand(11, 1.2, 2, 2, 3, S, 1, 1.5, (-.3, 3.2))]]
    f = bk.Leaves()
    for i in range(3): th = i / 3 * pi + .3; f.card(W, [(0, 0, -.3), (0, 0, 3.1)], 2.9, side=(math.cos(th), math.sin(th), 0), normal=sk.unit(A3(0, 0, 1)), bend=(0, .8), ao=(.25, .78))
    V[0].append(f); cards_ = B; V.append([stand(13, .62, 3, 4, 4, S, 1, .82, (-.3, 2.35), .28), stand(6, .5, 4, 2, 1, S, 1, 1.0, (-.3, 2.35), .28), stand(2, .1, 5, 1, 0, S, 1, 1.4, (-.3, 2.35), .1)])
    cards_ = B + B + [T[0]]; V.append([stand(6, .36, 7, 4, 2, S, 1, .82, (-.3, 2.35), .25), stand(3, .3, 8, 2, 0, S, 1, 1.0, (-.3, 2.35), .25), stand(2, .1, 9, 1, 0, S, 1, 1.2, (-.3, 2.35), .1)])
    [[dim(l) for l in v] for v in V]
    bk.plant('reeds', at, V, OUT + '/plants/reeds.plant.js', src=SRC); Image.fromarray((np.clip(at.finish(), 0, 1) * 255).astype(np.uint8), 'RGBA').save('/tmp/waterwood/reeds-atlas.png')

# ================================================================ lily pads and water lilies
def pad_high(mat, seed, rgb, old=0.0, holes=0):
    "a pad of radius 1, flat: polar grid with its notch, forked veins standing up, a red-brown rim, eaten holes"
    R = np.random.default_rng(seed); nr, nt = 300, 1100; r = np.linspace(.0, 1, nr)[:, None] ** .8; u = np.linspace(0, 1, nt)[None]; dl = .075 + .05 * r + .22 * np.clip((r - .86) / .14, 0, 1) ** 2.5; th = dl + u * (2 * pi - 2 * dl); k = 2 * pi; rr = r * (1 + .018 * np.sin(5 * th + seed) + .012 * np.sin(11 * th + 2 * seed))
    x, y = rr * np.cos(th), rr * np.sin(th); P = np.stack([x, y, 0 * x], -1).astype(F); nv = 15; ph = (th - dl) / (2 * pi - 2 * dl) * nv; f = np.clip((r - .42) / .5, 0, 1); d0 = np.abs(((ph + .5) % 1) - .5)
    fork = np.abs(((ph + .5) % 1 - .5) - 0); d = np.where(r < .42, d0, np.abs(fork - f * .27)); wd = d * (2 * pi / nv) * r; vein = np.exp(-(wd / (.011 * (1.2 - .7 * r))) ** 2) * (1 - sst(.93, 1, r)); f2 = np.clip((r - .68) / .3, 0, 1); d3 = np.abs(np.abs(fork - .27 * np.clip((r - .42) / .5, 0, 1)) - f2 * .11) * (2 * pi / nv) * r; vein = np.maximum(vein, .6 * np.exp(-(d3 / .006) ** 2) * (r > .68) * (1 - sst(.93, 1, r)))
    N1 = sk.fbm((P.reshape(-1, 3) * 3.1 + seed), 1.0, 5, 0).reshape(r.shape[0], -1); N2 = sk.fbm((P.reshape(-1, 3) * 14 + seed), 1.0, 4, 3).reshape(N1.shape); cel = sk.cells(P.reshape(-1, 3) * 26 + seed, 1.0, 0); ce = (cel[1] - cel[0]).reshape(N1.shape)
    P[..., 2] = .018 * vein + .02 * N1 - .010 * np.exp(-ce * 9) + .006 * N2 - .03 * np.exp(-(r / .07) ** 2)
    c = mixc(np.asarray(rgb), np.asarray(rgb) * A3(1.45, 1.4, 1.2), .30 + .9 * N1 + .35 * N2); c = mixc(c, A3(.21, .25, .085), .62 * vein); c = mixc(c, A3(.20, .23, .08), .6 * np.exp(-(r / .05) ** 2)); red = A3(.17, .055, .035); c = mixc(c, red, np.clip(sst(.90, .985, r + .035 * N1 + .02 * N2) * .85 + old * sst(.05, .4, N1 * 1.4 + N2 * .5 + r * .45 - .25) * .8, 0, 1)); c = mixc(c, A3(.20, .15, .06), old * .8 * sst(.16, .3, N2)); c = c * (1 - .30 * np.exp(-ce * 10))[..., None]
    p = Paint(); p.sheet(P, c); o = None
    if holes:
        q = p.Q[0]; ce_ = P.reshape(-1, 3)[q].mean(1); keep = np.ones(len(q), bool)
        for i in range(holes): a = R.uniform(.5, 5.8); rd = R.uniform(.45, .97); h = A3(math.cos(a) * rd, math.sin(a) * rd); s_ = R.uniform(.03, .085); dv = ce_[:, :2] - h; an = np.arctan2(dv[:, 1], dv[:, 0]); keep &= np.linalg.norm(dv, axis=1) > s_ * (1 + .16 * np.sin(an * 2 + i) + .08 * np.sin(an * 5))
        p.Q[0] = q[keep]
    return p.obj(mat, 'pad')
def petal(p, R, L, w, tip, root, M=None, cup=.35, curl=.25, nu=60, nv=26):
    "a petal along +z from the origin, its hollow toward -y; M: a turn (3x3) and shift"
    t = np.linspace(0, 1, nu)[:, None]; u = np.linspace(-1, 1, nv)[None]; ww = w * (np.sin(pi * np.clip(t, 0, 1) ** .72) ** .62 * (1 - .18 * t) + .16 * (1 - t) ** 3); x = u * ww; y = cup * (u ** 2) * -ww + curl * L * (t - .5) ** 2 * -1.2 + .012 * L * np.sin(u * 14) * (1 - np.abs(u)); z = L * t + 0 * u; c = mixc(root, tip, np.clip(sst(0, .75, t) + .14 * np.sin(u * 19) * .5, 0, 1)); c = c * (1 - .12 * (np.abs(np.sin(u * 9.5)) < .15))[..., None]; P = np.stack([x, y, z], -1).astype(F)
    if M is not None: P = P @ M[0].T + M[1]
    p.sheet(P, c); return P
def rot(ax, a): c, s = math.cos(a), math.sin(a); return {'x': np.array([[1, 0, 0], [0, c, -s], [0, s, c]], F), 'z': np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]], F)}[ax]
RINGS = [(5, 1.42, 1.0, .20, 'sepal', 0), (8, 1.18, 1.0, .19, 'p', .3), (8, .80, .92, .18, 'p', .0), (7, .42, .78, .16, 'p', .4)]      # how many, how far laid back (radians from upright), length, half width
WHITE, PINK = (A3(.80, .79, .72), A3(.66, .66, .50)), (A3(.72, .42, .50), A3(.80, .70, .66)); SEP = (A3(.13, .20, .07), A3(.24, .20, .09))
def flower_high(mat, seed, col):
    R = np.random.default_rng(seed); p = Paint()
    for n, a, L, w, kind, o in RINGS:
        for i in range(n): th = (i + o) / n * 2 * pi + R.normal(0, .05); M = rot('z', th) @ rot('x', -(a + R.normal(0, .07))); tp, rt = SEP if kind == 'sepal' else col; petal(p, R, L * R.uniform(.92, 1.06), w, tp * R.uniform(.92, 1.06), rt, (M, M @ A3(0, 0, .06)))
    for i in range(70): th = R.uniform(0, 2 * pi); a = R.uniform(.05, .75); d = rot('z', th) @ rot('x', -a) @ A3(0, 0, 1); q = np.linspace(.05, R.uniform(.28, .40), 12)[:, None]; p.tube(d * q + A3(0, 0, .05) * (q / .4) ** 2, .013, mixc(A3(.62, .36, .05), A3(.80, .60, .14), R.random()), 6)
    return p.obj(mat, 'flower')
def lilies():
    bk.start(8); at = bk.Atlas(1024); mt = vmat('lily', 'wick_leaf_canopy', .5, .35); mf = vmat('lilyflower', 'map_snow', .6, .3)
    G1, G2, G3 = A3(.040, .098, .034), A3(.062, .115, .036), A3(.075, .075, .032)
    pads = [at.shoot([pad_high(mt, *a)], (-1.03, 1.03), (-1.03, 1.03), (330, 330), axis='z', shade=.8) for a in ((3, G1, .0, 0), (5, G2, .15, 4), (9, G3, .8, 2))]
    side, top, pt = [], [], []
    for c, sd in ((WHITE, 1), (PINK, 2)):
        o = flower_high(mf, sd, c); side.append(at.shoot([o], (-1.1, 1.1), (-.12, 1.0), (220, 112), shade=.6)); top.append(at.shoot([o], (-1.1, 1.1), (-1.1, 1.1), (220, 220), axis='z', shade=.6))
    for c, w in ((WHITE, .19), (PINK, .19), (SEP, .20)): p = Paint(); petal(p, None, 1, w, *c, cup=.2, nu=240, nv=120); pt.append(at.shoot([p.obj(mf)], (-.21, .21), (-.01, 1.02), (76, 186), shade=.3))
    p = Paint(); R = np.random.default_rng(4)
    for i in range(26): x = R.uniform(-.8, .8); q = np.linspace(0, 1, 14); p.tube(np.stack([x * (.6 + .4 * q), R.uniform(-.2, .2) + 0 * q, q * R.uniform(.7, 1)], 1), .035 + .03 * (q > .7), mixc(A3(.62, .36, .05), A3(.80, .60, .14), R.random()), 6)
    st = at.shoot([p.obj(mf)], (-1, 1), (0, 1.05), (96, 60), shade=.4)
    def pad(l, R, c, r, z, pl, n=10, turn=None, curl=1.0, rings=(0, .55, .93, 1.0)):
        "the light pad: a dish with a waved, turned-up rim; one side of some stands up and shows its red back"
        t0 = R.uniform(0, 2 * pi) if turn is None else turn; th = np.linspace(0, 2 * pi, n, endpoint=False); lift = R.uniform(0, 2 * pi); up = R.random() < .4; P, N, U, A = [], [], [], []; cu = 1.02 / math.cos(pi / n)
        for q in rings:
            for a in th if q else [0]:
                rr = q * (cu if q > .9 else 1); wav = .035 * math.sin(3 * a + lift) * q * q + (.075 * curl * (.6 + .5 * math.sin(2 * a + lift)) * max(0, (q - .9) / .1)) + (.30 * curl * max(0, math.cos(a - lift) - .55) * q ** 5 if up else 0); P.append((c[0] + math.cos(a + t0) * rr * r, c[1] + math.sin(a + t0) * rr * r, z + max(0, wav) * r + .002)); N.append(sk.unit(A3(-math.cos(a + t0) * .25 * q, -math.sin(a + t0) * .25 * q, 1))); w = 1 / 1.03 * .5; U.append((pl[0] + (pl[2] - pl[0]) * (.5 + math.cos(a) * rr * w), pl[1] + (pl[3] - pl[1]) * (.5 + math.sin(a) * rr * w))); A.append(.75 + .25 * q)
        I = [(0, 1 + i, 1 + (i + 1) % n) for i in range(n)]
        for k in range(len(rings) - 2):
            for i in range(n): a, b = 1 + k * n + i, 1 + k * n + (i + 1) % n; I += [(a, a + n, b), (b, a + n, b + n)]
        u = np.asarray(U); u[:, 0] = np.clip(u[:, 0], min(pl[0], pl[2]), max(pl[0], pl[2])); u[:, 1] = np.clip(u[:, 1], pl[1], pl[3]); l.mesh(P, N, u, I, 0, 0, True, A)
    def flat(l, c, r, z, pl, t, glow=0): e = A3(math.cos(t), math.sin(t), 0) * r * 1.03; g = A3(-e[1], e[0], 0); c = A3(c[0], c[1], z); l.mesh([c - e - g, c + e - g, c + e + g, c - e + g], [(0, 0, 1)] * 4, [(pl[0], pl[1]), (pl[2], pl[1]), (pl[2], pl[3]), (pl[0], pl[3])], [(0, 1, 2), (0, 2, 3)], glow, 0, True, 1)
    def bloom(l, R, c, s, k, open_=1.0, segs=2):
        for n, a, L, w, kind, o in RINGS if open_ > .6 else RINGS[1:3]:
            for i in range(n):
                th = (i + o) / n * 2 * pi + R.normal(0, .06); a_ = a * open_ + R.normal(0, .06); M = rot('z', th) @ rot('x', -a_); q = np.linspace(0, 1, segs + 1); L_ = L * s * R.uniform(.92, 1.06); path = np.stack([0 * q, .30 * L_ * (q - .5) ** 2 * -1 + .07 * L_, L_ * q + .06 * s], 1) @ M.T + A3(*c); g = 0 if kind == 'sepal' else 1
                nr = sk.unit(M @ A3(0, .55, .25) + A3(0, 0, .6)); l.card(pt[2 if kind == 'sepal' else k], path, .42 * s * L, side=M @ A3(1, 0, 0), bend=(.35 * g, g), flutter=0, ao=(.45, 1), normal=nr)
        if open_ > .6:
            for i in range(5): th = i / 5 * 2 * pi; d = A3(math.cos(th), math.sin(th), 0); l.card(st, [A3(*c) + d * .07 * s + A3(0, 0, .05 * s), A3(*c) + d * .17 * s + A3(0, 0, .40 * s)], .26 * s, side=(-d[1], d[0], 0), bend=(.6, 1), flutter=0, ao=(.6, 1), normal=(0, 0, 1))
    def bud(l, R, c, s, k):
        for i in range(5): M = rot('z', i / 5 * 2 * pi) @ rot('x', -.1); q = np.linspace(0, 1, 3); path = np.stack([0 * q, .20 * s * np.sin(q * pi), s * q], 1) @ rot('z', i / 5 * 2 * pi).T + A3(*c); l.card(pt[2] if i % 2 == 0 else pt[k], path, .40 * s, side=M @ A3(1, 0, 0), bend=(0, .5), flutter=0, ao=(.6, 1), normal=sk.unit(M @ A3(0, 1, .4)))
    def imp(l, c, s, k):      # a flower far off: two crossed pictures and one from above
        for i in range(2): d = A3(math.cos(i * pi / 2), math.sin(i * pi / 2), 0); l.card(side[k], [A3(*c) - A3(0, 0, .12 * s), A3(*c) + A3(0, 0, 1.0 * s)], 2.2 * s, side=d, bend=(1, 1), flutter=0, ao=(.8, 1), normal=(0, 0, 1))
        flat(l, c, 1.07 * s, c[2] + .30 * s, top[k], 0, 1)
    def patch(seed, spots, blooms, buds, n):
        R = np.random.default_rng(seed); near, mid, far = bk.Leaves(), bk.Leaves(), bk.Leaves()
        for i, (x, y, r) in enumerate(spots):
            k = [0, 1, 0, 2, 1, 0][i % 6]; t = R.uniform(0, 2 * pi); z = .012 + .006 * (i % 3); pad(near, R, (x, y), r, z, pads[k], n, t); pad(mid, R, (x, y), r, z, pads[k], 7, t, rings=(0, .9, 1.0)) if r > .2 else flat(mid, (x, y), r, z + .012, pads[k], t); flat(far, (x, y), r, z + .012, pads[k], t)
        for x, y, z, s, k in blooms: bloom(near, R, (x, y, z), s, k); imp(mid, (x, y, z), s, k); imp(far, (x, y, z), s, k)
        for x, y, z, s, k in buds: bud(near, R, (x, y, z), s, k)
        return [near, mid, far]
    big = patch(21, [(-.45, .30, .62), (.62, .42, .50), (.18, -.62, .56), (-.72, -.62, .30), (.95, -.35, .24)], [(.17, .02, .03, .21, 1)], [(-.12, -.18, .02, .17, 1)], 11)
    R = np.random.default_rng(6); sp = []
    while len(sp) < 12:
        r = R.uniform(.13, .27); x, y = R.uniform(-.80, .80, 2)
        if all(math.hypot(x - a, y - b) > (r + c) * .88 for a, b, c in sp) and math.hypot(x, y) < .85: sp.append((x, y, r))
    small = patch(22, sp, [(sp[0][0] + sp[0][2] * .9, sp[0][1], .02, .125, 0), (sp[5][0], sp[5][1] + sp[5][2] * .9, .02, .11, 0)], [(sp[2][0] + sp[2][2], sp[2][1] - .02, .01, .10, 0)], 8)
    bk.plant('lilies', at, [big, small], OUT + '/plants/lilies.plant.js', src=SRC); Image.fromarray((np.clip(at.finish(), 0, 1) * 255).astype(np.uint8), 'RGBA').save('/tmp/waterwood/lilies-atlas.png')

# ================================================================ water weed: plain painted triangles (the beds' own material draws them), so its shapes are real ones
def weed():
    R = np.random.default_rng(17); im = np.asarray(Image.open(next(d + 'wick_leaf_canopy.webp' for d in bk.TEX if os.path.exists(d + 'wick_leaf_canopy.webp'))).convert('L').resize((128, 128), Image.LANCZOS), F); im = im / im.mean(); lv = []
    for far in (0, 1):
        R = np.random.default_rng(17); P, N, C, W, I = [], [], [], [], []; n = 0
        def strip(path, w, c, side, tw=0.0, bend=(0, 1)):
            nonlocal n
            p = np.asarray(path, F); m = len(p); t = sk.unit(np.gradient(p, axis=0)); sd = np.asarray(side, F); sd = sk.unit(sd - t * (t @ sd)[:, None]); nr = np.cross(sd, t); a = np.linspace(0, tw, m)[:, None]; sd, nr = sd * np.cos(a) + nr * np.sin(a), nr * np.cos(a) - sd * np.sin(a); w = np.broadcast_to(np.asarray(w, F), (m,))[:, None]
            q = np.stack([p - sd * w, p + sd * w], 1).reshape(-1, 3); P.append(q); N.append(np.repeat(nr, 2, 0)); g = im[(q[:, 0] * 61).astype(int) % 128, (q[:, 2] * 47).astype(int) % 128][:, None]; C.append(np.repeat(np.broadcast_to(c, (m, 3)), 2, 0) * (.55 + .45 * np.clip(g, 0, 2.2)) * 1.75); W.append(np.repeat(np.linspace(*bend, m), 2)); I.append(np.array([[i * 2, i * 2 + 1, i * 2 + 2] for i in range(m - 1)] + [[i * 2 + 1, i * 2 + 3, i * 2 + 2] for i in range(m - 1)]) + n); n += 2 * m
        def spike(b, e, w, c, bend):
            nonlocal n
            d = sk.unit(e - b); s = sk.unit(np.cross(d, A3(.1, .2, 1))); q = np.stack([b - s * w * .3, b + s * w * .3, e]); P.append(q); N.append(np.repeat(np.cross(s, d)[None], 3, 0)); C.append(np.stack([c, c, c * 2.0])); W.append(np.full(3, bend)); I.append(np.array([[n, n + 1, n + 2]])); n += 3
        DK, MD, LT, RD = A3(.03, .07, .025), A3(.07, .15, .045), A3(.15, .24, .07), A3(.16, .10, .05)
        for i in range(9 if far else 24):      # ribbons (tape grass)
            a = R.uniform(0, 2 * pi); r = .42 * math.sqrt(R.random()); L = R.uniform(1.0, 2.3); m = 4 if far else 9; t = np.linspace(0, 1, m); d = R.uniform(0, 2 * pi); ld = R.uniform(.1, .55); ph = R.uniform(0, 6); x = math.cos(a) * r + math.cos(d) * ld * t ** 1.6 + .07 * np.sin(t * 7 + ph) * t; y = math.sin(a) * r + math.sin(d) * ld * t ** 1.6 + .07 * np.cos(t * 6 + ph) * t; z = L * (t - .16 * t ** 4 * (ld > .3)); c = mixc(DK, mixc(MD, LT, R.random()), t ** .7); c = mixc(c, RD, sst(.75, 1, t) * R.random())
            strip(np.stack([x, y, z], 1), (.034 if far else .024) * R.uniform(.7, 1.3) * (1 - .75 * t ** 3), c, (math.cos(d + 1.4), math.sin(d + 1.4), 0), R.normal(0, 1.4))
        for i in range(2 if far else 4):      # pondweed: a thin stem, broad waved leaves
            a = R.uniform(0, 2 * pi); r = R.uniform(.15, .42); L = R.uniform(.9, 1.7); d = R.uniform(0, 2 * pi); f = lambda t: A3(math.cos(a) * r + math.cos(d) * .3 * t * t, math.sin(a) * r + math.sin(d) * .3 * t * t, L * t); strip([f(t) for t in np.linspace(0, 1, 3 if far else 6)], .006, mixc(DK, RD, np.linspace(.2, .8, 3 if far else 6)), (1, 0, 0))
            for k in range(5 if far else 11): t = .14 + .86 * k / (5 if far else 11); th = k * 2.4 + i; b = f(t); o = A3(math.cos(th), math.sin(th), .55); ll = .22 * (1 - .45 * t) * R.uniform(.8, 1.2); q = np.linspace(0, 1, 3); strip(b + o * (ll * q)[:, None] - A3(0, 0, 1) * (.35 * ll * q ** 2)[:, None], np.array([.008, .042, .004]) * (1 - .4 * t), mixc(MD, LT, .3 + .7 * R.random()) * A3(1.1, .95, .8), (-math.sin(th), math.cos(th), 0), 0, (t, t))
        for i in range(1 if far else 3):      # milfoil: whorls of fine needles up a stem
            a = R.uniform(0, 2 * pi); r = R.uniform(.2, .5); L = R.uniform(.7, 1.35); d = R.uniform(0, 2 * pi); f = lambda t: A3(math.cos(a) * r + math.cos(d) * .25 * t * t, math.sin(a) * r + math.sin(d) * .25 * t * t, L * t); strip([f(t) for t in np.linspace(0, 1, 4)], .006, np.broadcast_to(RD, (4, 3)), (0, 1, 0)); nw = 6 if far else 13
            for k in range(nw):
                t = .08 + .9 * k / nw
                for j in range(4 if far else 6): th = j / (4 if far else 6) * 2 * pi + k * .5; b = f(t); spike(b, b + A3(math.cos(th), math.sin(th), .55) * .15 * (1 - .55 * t), .030 if far else .016, mixc(MD, LT, t) * A3(.9, 1.05, .9), t)
        P, N, C, W, I = [np.concatenate(q) for q in (P, N, C, W, I)]; P, N = bk.game(P), bk.game(N); col = np.concatenate([np.round(255 * np.sqrt(np.clip(C, 0, 1))), np.round(255 * np.clip(W, 0, 1))[:, None]], 1).astype(np.uint8); lv.append(dict(verts=len(P), tris=len(I), pos=bk.b64(np.round(P / 2.6 * 32767).astype(np.int16)), nrm=bk.b64(np.round(127 * sk.unit(N)).astype(np.int8)), col=bk.b64(col), idx=bk.b64(I.astype(np.uint16))))
    js = '// Made by tools/models/places/waterwood.py. Do not edit by hand.\n// waterweed: tape grass, pondweed and milfoil in plain painted triangles, for the beds under the water.\nexport default ' + json.dumps(dict(size=2.6, levels=lv), separators=(',', ':')) + ';\n'; open(OUT + '/plants/waterweed.js', 'w').write(js); print('weed', [l['tris'] for l in lv], '%.2f MB' % (len(js) / 1e6))

# ================================================================ dead wood and banks: surfaces worked out on two grids, a very fine one (the high model) and a light one that keeps its big shapes
def fbm2(a, b, c=0.0, o=4, seed=0): return sk.fbm(np.stack(np.broadcast_arrays(a, b, c), -1).reshape(-1, 3).astype(F), 1.0, o, seed).reshape(np.broadcast(a, b, c).shape)
def cell2(a, b, c=0.0, seed=0): r = sk.cells(np.stack(np.broadcast_arrays(a, b, c), -1).reshape(-1, 3), 1.0, seed); sh = np.broadcast(a, b, c).shape; return r[0].reshape(sh), r[1].reshape(sh), r[2].reshape(sh)
_ph = {}
def photo(name, u, v, blur=0):
    "a photo's light and dark (1 on average) at (u, v) in widths of it, blended smoothly"
    k = (name, blur)
    if k not in _ph:
        a = np.asarray(Image.open(next(d + name + '.webp' for d in bk.TEX if os.path.exists(d + name + '.webp'))).convert('L'), F) / 255; a = a ** 1.6; a = sk.ndi.gaussian_filter(a, blur, mode='wrap') if blur else a; a = a / sk.ndi.gaussian_filter(a, a.shape[0] / 5, mode='wrap'); _ph[k] = a
    a = _ph[k]; S = a.shape[0]; return sk.ndi.map_coordinates(a, [np.mod(v * S, S).ravel(), np.mod(u * S, S).ravel()], order=1, mode='grid-wrap').reshape(np.shape(u)).astype(F)
def spline(pts, n):
    p = np.asarray(pts, F); m = len(p)
    if m < 3: t = np.linspace(0, 1, n)[:, None]; return p[0] * (1 - t) + p[-1] * t
    from scipy.interpolate import CubicSpline; d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]); return CubicSpline(d / d[-1], p)(np.linspace(0, 1, n)).astype(F)
def quiet(m): m.cycles.emission_sampling = 'NONE'; return m      # (or Cycles builds a light out of every one of the millions of triangles: minutes)
def vc_mat(name='wood'): m = bk.Mat(name); return quiet(m.done(m.attr('C'), mask=m.attr('M')))
def surface(P, C, M, mat, wrap=False, name='s', flip_=False):
    a, b = P.shape[:2]; i = np.arange(a * b).reshape(a, b)
    if wrap: i = np.concatenate([i, i[:, :1]], 1)
    q = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4); q = q[:, ::-1] if flip_ else q; o = bk.grid(P.reshape(-1, 3), q, name, mat)
    if C is not None:
        for nm, v in (('C', C), ('M', np.repeat(np.broadcast_to(np.asarray(M, F), (a, b))[..., None], 3, -1))): at = o.data.attributes.new(nm, 'FLOAT_COLOR', 'POINT'); at.data.foreach_set('color', np.concatenate([np.broadcast_to(v, (a, b, 3)).reshape(-1, 3), np.ones((a * b, 1), F)], 1).astype(F).ravel())
    return o
class Log:
    """a trunk, limb or root along a smooth line. rad(t, a): its big shape (metres; t 0..1 along, a round). end0, end1: None = rounded shut, or (jag, depth): splintered, spikes up to jag long, hollowed depth deep.
    skin(L): fine height and colours, given a dict of grids (t, a, s, x = metres round, r, d = outward directions, P); -> (height, colour, moss)"""
    def __init__(s, pts, rad, seed=0, end0=None, end1=None, skin=None, up=(0, 0, 1)):
        s.pts = pts; s.rad = rad if callable(rad) else (lambda t, a, q=rad: np.interp(t, np.linspace(0, 1, len(q)), q) + 0 * a); s.seed = seed; s.ends = (end0, end1); s.skin = skin; c = spline(pts, 200); s.len = float(np.linalg.norm(np.diff(c, axis=0), axis=1).sum()); s.up = np.asarray(up, F); s.ph = seed * 1.7
    def spikes(s, a, j, k): v = fbm2(np.cos(a) * 1.4 + k, np.sin(a) * 1.4 + s.seed, 0, 2) + .9 * np.maximum(0, fbm2(np.cos(a) * 5 + k, np.sin(a) * 5 + s.seed, 3, 2)) + .7 * np.maximum(0, np.cos(a * 1 + s.seed)) ** 6; return np.clip(.25 + v * .9, 0, 1.25) * j
    def grids(s, nt, na, wrap_ends=True, hi=True):
        c = spline(s.pts, 400); tg = sk.unit(np.gradient(c, axis=0)); X = np.zeros_like(c); u = sk.unit(s.up - tg[0] * (tg[0] @ s.up)) if abs(tg[0] @ s.up) < .95 else sk.unit(np.cross(tg[0], A3(.3, 1, 0)))
        for i in range(400): u = sk.unit(u - tg[i] * (tg[i] @ u)); X[i] = u
        Y = np.cross(tg, X); a = np.linspace(0, 2 * pi, na, endpoint=False)[None]; m0 = max(2, nt // 7) if hi else 1; rows = []      # each row: (t base, share toward the end's spikes, inward q)
        e0, e1 = s.ends; tt = np.linspace(0, 1, nt)[:, None]; j0 = s.spikes(a, e0[0], 11) if e0 else 0 * a; j1 = s.spikes(a, e1[0], 23) if e1 else 0 * a; L = s.len; sm = tt * L; k1 = np.clip((sm - .62 * L) / (.38 * L), 0, 1); k0 = 1 - np.clip(sm / (.38 * L), 0, 1); S = sm - j0 * k0 + j1 * k1; q = np.ones_like(S)
        nq = 14 if hi else 2; Q = (1 - np.linspace(0, 1, nq + 1)[1:, None]) + 0 * a
        def cap(edge, e, r0, sg):
            if e: dp = e[1]; return edge - sg * dp * np.sin(np.linspace(0, 1, nq + 1)[1:, None] * pi / 2) ** .7 * (1 + .25 * np.sin(a * 3))
            w = np.linspace(0, 1, nq + 1)[1:, None]; return edge + sg * r0 * .35 * np.sin(w * pi / 2)
        r0, r1 = float(np.mean(s.rad(np.zeros((1, 1)), np.zeros((1, 1))))), float(np.mean(s.rad(np.ones((1, 1)), np.zeros((1, 1))))); S = np.concatenate([cap(S[:1], e0, r0, -1)[::-1], S, cap(S[-1:], e1, r1, 1)]); q = np.concatenate([Q[::-1], q, Q]); inner = np.concatenate([np.full((nq, 1), 1.0), np.zeros((nt, 1)), np.full((nq, 1), 2.0)]) + 0 * a
        t = S / L; tc = np.clip(t, 0, 1); f = tc * 399; i = np.clip(f.astype(int), 0, 398); w = (f - i)[..., None]; g = lambda V: V[i] * (1 - w) + V[i + 1] * w; cen = g(c) + g(tg) * ((t - tc) * L)[..., None]; D = g(X) * np.cos(a)[..., None] + g(Y) * np.sin(a)[..., None]; aa = a + 0 * S; r = s.rad(tc, aa)
        R0 = float(np.mean(s.rad(np.linspace(.1, .9, 9)[:, None], np.linspace(0, 6, 7)[None]))); tl = getattr(s, 'tile', 0); R0 = max(1, round(2 * pi * R0 / tl)) * tl / (2 * pi) if tl else R0      # (one radius for the whole log, or its taper would shear the grain across it)
        return dict(t=t, tc=tc, a=aa, s=S, r=r, q=q, x=aa * R0, d=sk.unit(D), T=g(tg), c=cen, inner=inner)
    def high(s, mat, ds=.012, na=None, cap=900):
        nt = int(np.clip(s.len / ds, 24, 1800)); r = float(np.max(s.rad(np.linspace(0, 1, 9)[:, None], np.zeros((1, 1))))); na = na or int(np.clip(2 * pi * r / (ds * .8), 20, cap)); L = s.grids(nt, na); L['P0'] = L['c'] + L['d'] * (L['r'] * L['q'])[..., None]; h, C, M = s.skin(s, L); P = L['c'] + L['d'] * ((L['r'] + h) * L['q'])[..., None]; return surface(P.astype(F), C, M, mat, True)
    def low(s, nt, na): L = s.grids(nt, na, hi=False); P = L['c'] + L['d'] * (L['r'] * L['q'])[..., None]; return surface(P.astype(F), None, None, None, True, 'low')
MOSS_D, MOSS_L = A3(.026, .042, .015), A3(.078, .095, .036); BARK_D, BARK_L, INNER = A3(.032, .024, .019), A3(.150, .118, .092), A3(.115, .062, .036); GREY_D, GREY_L = A3(.085, .074, .062), A3(.265, .238, .20); ROT_D, ROT_L = A3(.045, .027, .016), A3(.165, .100, .055); LICH = A3(.20, .215, .165)
def moss_on(L, up, seed, amount, thick=.022):
    "how much moss lies on what faces up: (0..1, height, colour)"
    x, sm = L['P0'][..., 0], L['P0'][..., 1] * 1.3 + L['P0'][..., 2]; n = fbm2(x * 1.1 + seed, sm * 1.1, seed, 4); f = fbm2(x * 7, sm * 7, seed + 3, 3); k = sst(.42, .62, up * .8 + n * .75 + f * .18 + amount); g = photo('thorn_moss_ground', x / .55, sm / .55); fine = fbm2(x * 34, sm * 34, 1, 3); return k, k * (thick * (.75 + .9 * f + .5 * n) + .006 * fine), mixc(MOSS_D, MOSS_L, np.clip(.30 + .55 * (g - 1) + .75 * f + .5 * fine, 0, 1))
def bark_skin(seed, moss=.0, peel=.35, photo_name='shared_bark_pine', plate=.030, size=1.15, deep=1.0, wet=None, dark=1.0):
    def f(s, L):
        x, S, a, up = L['x'], L['s'], L['a'], L['d'][..., 2]; w = fbm2(np.cos(a) * 1.2 + seed, S * .9, np.sin(a) * 1.2, 3); xx = x + .05 * w; lum = photo(photo_name, xx / size, S / size, 1.2); lb = photo(photo_name, xx / size, S / size, 5)
        c1, c2, cid = cell2(xx / .105 + seed, S / .19 + .4 * w, seed); crack = np.exp(-((c2 - c1) / .11) ** 2); pl = np.clip((lb - .8) * 1.4, 0, 1); hb = plate * (.55 * pl + .5 * np.clip(lum - .7, 0, 1) * .6 + .28 * cid) - plate * 1.0 * crack
        pk = sst(.02, .10, fbm2(np.cos(a) * .9 + seed * 2, S * .33, np.sin(a) * .9 + seed, 4) + .30 * up * (peel > 0) + peel - .5); fib = fbm2(x * 42, S * 1.6, seed, 4); crk = np.exp(-(fbm2(x * 7.5 + seed, S * .55, 4, 3) / .035) ** 2); hw = .003 * fib - .016 * crk * deep - .012
        h = hb * (1 - pk) + hw * pk; cb = mixc(BARK_D, BARK_L, np.clip(.45 * pl + .55 * np.clip(lum - .55, 0, 1.2) + .2 * (cid - .5), 0, 1)); cb = mixc(cb, INNER, .55 * crack * (1 - pl)); cb = mixc(cb, LICH, .55 * sst(.12, .30, fbm2(x * 3 + 5, S * 3, seed, 4)) * sst(.2, .5, lum - .6)); cw = mixc(GREY_D, GREY_L, np.clip(.55 + .9 * fib - .7 * crk + .35 * fbm2(x * 3, S * .6, 9, 3), 0, 1)); C = mixc(cb, cw, pk); edge = np.exp(-((fbm2(np.cos(a) * .9 + seed * 2, S * .33, np.sin(a) * .9 + seed, 4) + .30 * up * (peel > 0) + peel - .5 - .02) / .03) ** 2); C = mixc(C, INNER, .6 * edge * (peel > -.4))
        i = L['inner'] > 0; tw = fbm2(a * 9, L['q'] * 1.5, seed, 3); hh = np.where(i, .05 * L['r'] * tw + .01 * fbm2(a * 40, L['q'] * 3, 2, 2), h); lt = np.clip(.42 + .9 * tw + .35 * np.sin(L['q'] * 46 + tw * 5) * .3, 0, 1); ci = mixc(mixc(ROT_D, ROT_L, lt), GREY_L, .30 * sst(.8, 1, L['q'])); C = np.where(i[..., None], ci, C)
        mk, mh, mc = moss_on(L, np.where(i, -.4, up), seed, moss); C = mixc(C, mc, mk); hh = hh * (1 - .6 * mk) + mh; C = C * dark
        if wet is not None: k = 1 - sst(wet - .10, wet + .06, L['P0'][..., 2] + .05 * w); C = C * (1 - .62 * k)[..., None]; C = mixc(C, A3(.05, .062, .02), .5 * np.exp(-((L['P0'][..., 2] + .05 * w - wet) / .05) ** 2))
        return hh, C, mk * .9
    return f
def bracket(mat, at, out, r, seed, near=True):
    "a shelf fungus: half a disc growing out of the wood, banded; -> (high, low)"
    out = sk.unit(np.asarray(out, F) * A3(1, 1, 0)); sd = np.cross(out, A3(0, 0, 1)); res = []
    for hi in (True, False):
        nu, nv = (50, 90) if hi else (3, 7); u = np.linspace(0, 1, nu)[:, None]; th = np.linspace(-1.75, 1.75, nv)[None]; Q = []
        for top in (1, 0):
            uu = u if top else u[::-1]; rr = uu * r * (1 + .10 * np.sin(th * 3 + seed)); z = (.24 * r * (1 - uu ** 2) + .03 * r * np.sin(uu * 22) * uu * hi) if top else -.13 * r * (1 - uu ** 2); Q.append(np.asarray(at, F) + out * (np.cos(th) * rr)[..., None] + sd * (np.sin(th) * rr)[..., None] + A3(0, 0, 1) * z[..., None])
        P = np.concatenate(Q).astype(F); uu = np.concatenate([u, u[::-1]]) + 0 * th; tp = np.concatenate([u * 0 + 1, u * 0]) + 0 * th; C = mixc(mixc(A3(.10, .055, .03), A3(.30, .19, .095), np.clip(.5 + .5 * np.sin(uu * 15 + 1), 0, 1)), A3(.52, .44, .32), sst(.82, .95, uu)); C = mixc(A3(.42, .35, .25), C, tp); res.append(surface(P, C if hi else None, 0, mat if hi else None))
    return res
def finish(name, H, L, tris_far, atlas, det=None, cards=None, far=None, **k):
    "bakes the high pieces H onto the light pieces L (joined). cards: (Atlas, near Leaves, far Leaves, the solid's share of the picture) puts leaves beside it on one picture"
    if far:      # its own far model (thinning thin limbs glues them into plates): put in where bake() would thin the near one
        fm = bk.bake_transform(bk.join(far, name + '_farmesh')); fm.hide_render = True; print(name, 'far', sum(len(p.vertices) - 2 for p in fm.data.polygons)); thin0 = bk.thin
        def swap(o, t): o.data = fm.data.copy(); bk.bpy.data.objects.remove(fm); bk.thin = thin0; return o
        bk.thin = swap
    lo = bk.join(L, name + '_near'); m = lo.modifiers.new('w', 'WELD'); m.merge_threshold = 1e-4; bk.apply(lo); out = OUT + '/kits/' + name + '.baked.js'; keep = []
    me = lo.data; print(name, 'light', sum(len(p.vertices) - 2 for p in me.polygons))
    if not cards: bk.bake(name, H, out, near=lo, far=tris_far, atlas=atlas, src=SRC, det=det, q=(68, 54, 58, 50), **k); return
    at, ln, lf, share = cards; A = int(round(atlas * share)); tmp = f'/tmp/waterwood/{name}.solid.js'; bk.bake(name, H, tmp, near=lo, far=tris_far, atlas=A, src=SRC, det=det, q=(94, 90, 90, 85), **k)
    import base64, io; s_ = open(tmp).read(); d = json.loads(s_[s_.index('{'):s_.rindex('}') + 1]); A0 = d['meta']['atlas'][0]; W = at.S; pic = at.finish(); f = A0 / W; un = lambda u: Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))); q = (70, 58, 60, 50)
    def lay(key, fill, size=None): a = np.asarray(un(d[key]).convert('RGB' if key == 'col' else 'L').resize((A0, A0), Image.LANCZOS), F) / 255; b = np.broadcast_to(np.asarray(fill, F), (W, W) + (a.shape[2:])).copy(); b[:A0, :A0] = a; return b
    col = lay('col', (0, 0, 0)); m = np.ones((W, W), bool); m[:A0, :A0] = False; col[m] = pic[..., :3][m]; cut = pic[..., 3].copy(); cut[:A0, :A0] = 1
    d.update(col=bk._webp(col, q[0], 'RGB'), nx=bk._webp(lay('nx', .5), q[1]), ny=bk._webp(lay('ny', .5), q[1]), ao=bk._webp(lay('ao', .95), q[2]), moss=bk._webp(lay('moss', .5), q[3], size=W // 2), cut=bk._webp(cut, 80)); d['meta']['maps'] = dict(col=W, nx=W, ny=W, ao=W, moss=W // 2); d['meta']['atlas'] = [W, W]
    bb = np.array(d['meta']['bbox'], F); un16 = lambda s, t: np.frombuffer(base64.b64decode(s), t); packs = []
    for key, lv in (('near', ln), ('far', lf)):
        g = d[key]; P = bb[:3] + (bb[3:] - bb[:3]) * un16(g['pos'], np.uint16).reshape(-1, 3) / 65535; N = un16(g['nrm'], np.int8).reshape(-1, 3) / 127; U = un16(g['uv'], np.uint16).reshape(-1, 2) / 65535; U = np.stack([U[:, 0] * f, 1 - (1 - U[:, 1]) * f], 1); I = un16(g['idx'], np.uint16 if g['index'] == 16 else np.uint32).reshape(-1, 3).astype(np.int64)
        if lv.n: n = len(P); P = np.concatenate([P, bk.game(np.concatenate(lv.P))]); N = np.concatenate([N, sk.unit(bk.game(np.concatenate(lv.N)))]); U = np.concatenate([U, np.concatenate(lv.U)]); I = np.concatenate([I, np.concatenate(lv.I) + n])
        bad = ~(np.linalg.norm(N, axis=1) > .5); N[bad] = (0, 1, 0)      # (a point without a direction would turn the game's screen black)
        packs.append((key, P, N, U, I))
    al = np.concatenate([p[1] for p in packs]); bb = np.concatenate([al.min(0), al.max(0)])
    for key, P, N, U, I in packs: d[key] = dict(verts=len(P), tris=len(I), index=16, pos=bk.b64(np.round(65535 * (P - bb[:3]) / np.maximum(bb[3:] - bb[:3], 1e-9)).astype(np.uint16)), uv=bk.b64(np.round(65535 * np.clip(U, 0, 1)).astype(np.uint16)), nrm=bk.b64(np.round(127 * sk.unit(N)).astype(np.int8)), idx=bk.b64(I.astype(np.uint16)))
    d['meta'].update(bbox=[float(b) for b in bb], hiTris=d['meta']['hiTris'] + int(at.hi), near=d['near']['tris'], far=d['far']['tris']); os.makedirs(os.path.dirname(out), exist_ok=True)
    js = f"// Made by tools/models/bakekit.py from {SRC}. Do not edit by hand.\n// {name}: near {d['near']['tris']:,} and far {d['far']['tris']:,} triangles, baked from a {d['meta']['hiTris']:,}-triangle model; leaves on cut-out cards (cut).\nexport default {json.dumps(d, separators=(',', ':'))};\n"; open(out, 'w').write(js); print('wrote', out, '%.2f MB' % (len(js) / 1e6), 'near', d['near']['tris'], 'far', d['far']['tris'], 'high', d['meta']['hiTris'])

def on_log(lg, t, a): L = lg.grids(3, 4, hi=False); c = spline(lg.pts, 400); g = sk.unit(np.gradient(c, axis=0)); i = int(t * 399); u = sk.unit(lg.up - g[i] * (g[i] @ lg.up)); d = u * math.cos(a) + np.cross(g[i], u) * math.sin(a); r = float(lg.rad(np.full((1, 1), t), np.full((1, 1), a))[0, 0]); return c[i] + d * r, d, g[i], r
def snags(H, L, mat, lg, R, n, long=.25, seed=0, side=1.0, lowseg=2, rk=(.035, .07), peel=.25):
    "broken branch stubs along a log"
    for i in range(n):
        t = R.uniform(.12, .93); a = R.uniform(-2.0, 2.0) * side; p, d, g, r = on_log(lg, t, a); ln = R.uniform(.12, .42) if R.random() > long else R.uniform(.6, 1.35); rb = R.uniform(*rk) * (1.25 if ln > .5 else 1); e = sk.unit(d + g * R.uniform(.1, .8) + A3(*R.normal(0, .15, 3))); b = p - d * rb * .8; q = Log([b, b + e * ln * .55, b + e * ln + A3(0, 0, -.10 * ln) + A3(*R.normal(0, .05, 3)) * ln], [rb * 1.55, rb * 1.02, rb * .9, rb * .75], seed + i, end1=(rb * 1.8, rb * .6), skin=bark_skin(seed + i, moss=-.25, peel=peel, plate=.006, size=.5, deep=.35)); H.append(q.high(mat, .006, cap=70)); L.append(q.low(lowseg + (ln > .5), 5 if ln > .5 else 4))
def fallenpine(): 
    bk.start(4); R = np.random.default_rng(15); mt = vc_mat(); H, L = [], []; bump = lambda sd, k=.05: (lambda t, a: k * fbm2(np.cos(a) * 1.3 + sd, t * 9, np.sin(a) * 1.3, 2))
    b1, b2 = bump(1), bump(5); r1 = lambda t, a: (.56 - .13 * t + .20 * np.clip(1 - t / .16, 0, 1) ** 1.7 * (1 + .35 * np.cos(a * 4 + 1))) * (1 + 1.6 * b1(t, a)); r2 = lambda t, a: (.41 - .19 * t) * (1 + 1.8 * b2(t, a))
    A = Log([(-7.15, .02, .80), (-5.2, -.20, .62), (-2.6, -.34, .42), (-.35, -.40, .33)], r1, 2, end0=None, end1=(.75, .30), skin=bark_skin(2, moss=-.16, peel=.38)); B = Log([(.15, -.72, .30), (2.4, -1.02, .30), (4.6, -1.42, .24), (7.2, -1.92, .20)], r2, 5, end0=(.55, .25), end1=(.50, .12), skin=bark_skin(5, moss=-.08, peel=.34, plate=.024)); H += [A.high(mt, .0105), B.high(mt, .0105)]; L += [A.low(17, 13), B.low(16, 11)]
    snags(H, L, mt, A, R, 7, seed=20); snags(H, L, mt, B, R, 7, long=.35, seed=40)
    root_plate(H, L, mt, R, A3(-7.25, .0, .82), 1.38, 15)
    for i in range(8): lg = A if i < 5 else B; a = R.choice([-1, 1]) * R.uniform(1.05, 1.75); t = R.uniform(.25, .8) if i > 2 else .52 + i * .035; a = 1.35 + .12 * i if i < 3 else a; p, d, g, r = on_log(lg, t, a); h, l = bracket(mt, p - d * .03, d, R.uniform(.10, .19), i); H.append(h); L.append(l)
    finish('fallenpine', H, L, 340, 1024, cage=.10, ground=True, ao_reach=1.2)
def root_plate(H, L, mt, R, c, rad, n, tilt=.06):
    "the torn-up foot of a tree standing on edge: a ragged shield of earth and stones with its roots sticking out all round (it faces -x)"
    c = np.asarray(c, F); res = []
    for hi in (True, False):
        nq, na = (260, 620) if hi else (4, 16); q = np.linspace(0, 1, nq)[:, None]; a = np.linspace(0, 2 * pi, na, endpoint=False)[None]; ed = rad * (1 + .16 * fbm2(np.cos(a) * 1.6, np.sin(a) * 1.6, 4, 2) * 1.6 + .10 * np.cos(a * 5 + 1)); Q = []
        for back in (0, 1):
            qq = q if not back else q[::-1]; y, z = np.cos(a) * ed * qq, np.sin(a) * ed * qq; low = fbm2(y * 1.2 + 3, z * 1.2, back, 3); x = (-.34 * (1 - qq ** 2.2) - .28 * low * (1 - qq ** 6) - .10) if not back else (.10 + .42 * (1 - qq ** 1.3) + .12 * low * (1 - qq ** 6)); Q.append(np.stack([x + tilt * z, y, z], -1))
        P = np.concatenate(Q).astype(F); C = M = None
        if hi:
            y, z = P[..., 1], P[..., 2]; bk_ = np.concatenate([q * 0, q * 0 + 1]) + 0 * a; ra = np.arctan2(z, y); rr = np.hypot(y, z); fibre = fbm2(ra * 16, rr * 2.2, 2, 4); lump = fbm2(y * 5, z * 5, bk_, 4); f = fbm2(y * 26, z * 26, bk_, 3); c1, c2, cid = cell2(y * 3.1, z * 3.1, bk_ * 3, 2); st = (cid > .80) * sst(.0, .16, .40 - c1); h = .075 * lump + .045 * np.maximum(0, fibre) + .012 * f + .075 * st * (1 - .6 * (c1 / .4) ** 2)
            sg = np.where(bk_ > 0, 1, -1); P = P + np.stack([sg * h, 0 * h, 0 * h], -1); C = mixc(A3(.030, .021, .014), A3(.115, .078, .048), np.clip(.45 + .8 * lump + .6 * f, 0, 1)); C = mixc(C, A3(.15, .105, .068), .6 * sst(.12, .3, fibre)); C = mixc(C, A3(.17, .165, .155) * (.7 + .6 * cid[..., None]), sst(.4, .7, st)); up = sst(.15, .5, z / rad + .5 * lump) * bk_ + .5 * sst(.75, 1, z / rad) * (1 - bk_); M = np.clip(up, 0, 1) * sst(-.1, .2, fbm2(y * 3, z * 3, 7, 3)); C = mixc(C, mixc(MOSS_D, MOSS_L, np.clip(.4 + .8 * f + .5 * lump, 0, 1)), M)
        res.append(surface((P + c).astype(F), C, M, mt if hi else None, True))
    H.append(res[0]); L.append(res[1])
    for i in range(n):
        a = (i + R.uniform(-.3, .3)) / n * 2 * pi; o = A3(0, math.cos(a), math.sin(a)); big = i % 3 == 0; ln = R.uniform(.65, 1.15) if big else R.uniform(.3, .7); rb = R.uniform(.075, .12) if big else R.uniform(.035, .06); s0 = c + o * rad * (.55 if big else .8) + A3(-.12 if big else R.uniform(-.2, .1), 0, 0); k = R.normal(0, .35, 3); e = sk.unit(o + A3(R.uniform(-.5, .3), *(k[:2] * .6))); p1 = s0 + o * rad * .30 + A3(-.05, 0, 0); p2 = p1 + e * ln * .6; p3 = p2 + sk.unit(e + A3(*k) + A3(0, 0, -.35)) * ln * .5
        if p3[2] < .06: p3[2] = .02; p2[2] = max(p2[2], .0)
        g = Log([s0, p1, p2, p3], [rb * 1.7, rb * 1.1, rb * .8, rb * .28], 60 + i, end1=(rb * .8, rb * .15), skin=bark_skin(60 + i, moss=-.22, peel=-.02 + .1 * (i % 3), plate=.007, size=.55, deep=.4, dark=.85)); H.append(g.high(mt, .007, cap=90)); L.append(g.low(5 if big else 4, 5 if big else 4))

def put(at, objs, xr, zr, size, px, py, **k):
    "photographs onto a chosen spot of the picture (pixels of the full size)"
    at.x, at.y, at.row = int(px * at.k), int(py * at.k), 0; assert at.x + round(size[0] * at.k) + 4 * at.k <= at.S; return at.shoot(objs, xr, zr, size, **k)
def deadfall():
    bk.start(4); R = np.random.default_rng(29); mt = vc_mat(); H, L = [], []; b = lambda t, a: fbm2(np.cos(a) * 1.3 + 3, t * 11, np.sin(a) * 1.3, 2)
    A = Log([(-5.6, -.05, .98), (-3.2, -.12, .70), (0, -.25, .57), (3.2, -.42, .48), (5.9, -.5, .42)], lambda t, a: (.66 - .30 * t + .30 * np.clip(1 - t / .13, 0, 1) ** 1.7 * (1 + .3 * np.cos(a * 5))) * (1 + .09 * b(t, a)), 3, end0=None, end1=(.8, .3), skin=bark_skin(3, moss=.0, peel=.40)); H.append(A.high(mt, .0105)); L.append(A.low(26, 14)); snags(H, L, mt, A, R, 13, long=.4, seed=20, rk=(.045, .085)); root_plate(H, L, mt, R, A3(-5.75, -.05, 1.15), 1.95, 19, tilt=.10)
    for i in range(6): a = R.choice([-1, 1]) * R.uniform(1.1, 1.7); q, d, g, r = on_log(A, .40 + .03 * i if i < 3 else R.uniform(.3, .8), 1.4 + .1 * i if i < 3 else a); h, l = bracket(mt, q - d * .03, d, R.uniform(.13, .22), i); H.append(h); L.append(l)
    finish('deadfall', H, L, 406, 1024, cage=.10, ground=True, ao_reach=1.4)
def stumps():
    "three drowned trunks, silver with age, broken off in long splinters and hollow, the black water's stain round their feet (the water stands at about 0.8 m)"
    bk.start(4); R = np.random.default_rng(33); mt = vc_mat(); H, L = [], []
    for i, (x, y, r0, h, j, lx, ly) in enumerate(((-.72, .05, .66, 3.0, 1.55, -.18, .10), (1.42, -.62, .74, 1.55, 1.35, .22, -.1), (.20, 1.05, .46, 2.2, 1.0, .06, .16))):
        rad = lambda t, a, r0=r0, i=i: r0 * (1.16 - .42 * t + .42 * np.clip(1 - t / .42, 0, 1) ** 1.6 * (1 + .5 * np.cos(a * 4 + i))) * (1 + .065 * np.cos(a * 5 + i * 2 + 1.4 * t) + .05 * np.cos(a * 9 + i) + .12 * fbm2(np.cos(a) * 1.5 + i * 7, t * 3, np.sin(a) * 1.5, 2))
        def skin(s_, G, i=i, r0=r0):
            h_, C, M = bark_skin(70 + i, moss=-.18 + 0 * i, peel=.86, photo_name='eldergrove_dead_bark', plate=.034, size=1.3, deep=1.9, wet=.80)(s_, G); x, S, a = G['x'], G['s'], G['a']; z = G['P0'][..., 2]
            c1, c2, cid = cell2(x / .55 + i, S / .8, i + 3); hole = np.exp(-(c1 / .115) ** 4) * (cid > .72) * (z > 1.2) * (G['inner'] == 0); C = C * (1 - .85 * hole)[..., None]; bite = sst(.20, .34, fbm2(x * 1.6, S * .9, i, 3)) * (G['inner'] == 0); C = mixc(C, A3(.12, .098, .075), .35 * bite)
            m2 = sst(.05, .34, fbm2(x * 1.5, S * .55, i + 9, 5) * 1.5 + .42 * np.exp(-np.clip(z - .84, 0, 9) / .45) - .33 + .3 * fbm2(x * 8, S * 5, 3, 3)) * (z > .82) * (G['inner'] < 2); C = mixc(C, mixc(MOSS_D, MOSS_L * .8, np.clip(.30 + fbm2(x * 9, S * 9, 2, 3), 0, 1)), m2 * .85); return h_ - .07 * hole - .02 * bite + .018 * m2, C, np.maximum(M, m2 * .8)
        g = Log([(x, y, -2.3), (x + lx * .5, y + ly * .5, .4), (x + lx, y + ly, h)], rad, 70 + i, end1=(j, .9 + .3 * (i == 1)), skin=skin, up=(0, 1, 0)); H.append(g.high(mt, .0085)); L.append(g.low(12, 18 if i < 2 else 13)); snags(H, L, mt, g, R, 3 if i else 5, long=.5, seed=90 + 9 * i, side=1.5, rk=(.03, .06), peel=.8)
        for k in range(2): a = R.uniform(-3, 3); q, d, gg, r = on_log(g, R.uniform(.62, .8), a); hh, ll = bracket(mt, q - d * .05, d, R.uniform(.10, .17), k + i); H.append(hh); L.append(ll)
    finish('stumps', H, L, 294, 1024, cage=.10, ao_reach=1.3)

BIG_ROOTS = [(k / 6 * 2 * pi + o, 7.6 + e, 2.5 + h) for k, (o, e, h) in enumerate(((.18, 1.6, .9), (-.22, .5, .3), (.25, 2.0, 1.2), (-.05, .2, .1), (.12, 1.2, .8), (-.28, 1.8, .5)))]
def trunk():
    bk.start(4); R = np.random.default_rng(41); mt = vc_mat(); H, L = [], []; TOP = 43.0; HI = 13.0; SQ = .42; lean = lambda z: (.012 * z + .0004 * z * z, .006 * z - .0002 * z * z)
    def rad(t, a):
        z = -3 + t * (TOP + 3); base = 3.25 - 1.15 * sst(0, TOP, z) + .9 * (1 - sst(-1, 7, z)) ** 2; lob = 1 + .075 * np.cos(a * 5 + .7 + .03 * z) + .05 * np.cos(a * 9 + 2 - .02 * z) + .16 * fbm2(np.cos(a) * 1.1, np.sin(a) * 1.1, z * .07, 2); fl = 0
        for ra, _, h in BIG_ROOTS: fl = fl + np.maximum(0, np.cos(a - ra)) ** 10 * h * .55 * (1 - sst(-1, 7.5, z)) ** 1.6
        burl = sum(b * np.exp(-((z - zb) / .9) ** 2 - ((np.mod(a - ab + pi, 2 * pi) - pi) / .33) ** 2) for ab, zb, b in ((.9, 5.2, .75), (3.6, 9.0, .6), (5.1, 3.4, .5), (2.2, 15, .6))); return base * lob + fl + burl
    def skin(seed, k=1.0, moss=0.0):
        def f(s_, G):
            x, S, a, P = G['x'], G['s'], G['a'], G['P0']; z = P[..., 2]; w = fbm2(np.cos(a) * 1.5 + seed, S * .22, np.sin(a) * 1.5, 3); xx = x + .35 * w; lum = photo('eldergrove_elder_bark', xx / 3.4, S / 3.4, 1); lb = photo('eldergrove_elder_bark', xx / 3.4, S / 3.4, 7); rg = 1 - np.abs(fbm2(xx * 1.25 / k ** .5, S * .20, seed, 3)) * 3.2; rg = np.clip(rg, 0, 1); c1, c2, cid = cell2(xx / .42, S / 2.1 + w, seed); cr = np.exp(-((c2 - c1) / .09) ** 2)
            h = k * (.15 * (1 - rg) + .10 * np.clip(lb - .75, 0, .9) + .05 * np.clip(lum - .7, 0, 1) - .085 * cr + .05 * cid + .012 * fbm2(x * 9, S * 4, 2, 3)); lt = np.clip(.10 + .72 * (1 - rg) + .32 * np.clip(lb - .75, 0, 1) + .22 * np.clip(lum - .8, 0, 1) - .55 * cr + .25 * (cid - .5), 0, 1); C = mixc(A3(.022, .017, .014), A3(.150, .118, .094), lt); C = mixc(C, INNER * .8, .4 * cr); C = mixc(C, LICH, .6 * sst(.10, .28, fbm2(x * .9 + 3, S * .7, seed, 4)) * sst(.35, .7, lt) * sst(5, 14, z))
            n = fbm2(x * .8, S * .5, seed + 2, 4); f_ = fbm2(x * 6, S * 6, seed + 3, 3); up = G['d'][..., 2]; m = sst(.0, .22, n * .8 + f_ * .15 + .55 * (1 - sst(.5, 9 + 5 * w, z)) + .35 * np.clip(up, -.4, 1) + moss - .22) * sst(-.2, .3, 1 - rg + .35 * (1 - sst(0, 5, z))); g = photo('thorn_moss_ground', P[..., 0] / 1.3 + P[..., 1] / 1.3, z / 1.3); mc = mixc(MOSS_D, MOSS_L * .9, np.clip(.32 + .5 * (g - 1) + .9 * f_, 0, 1)); C = mixc(C, mc, m); return h * (1 - .45 * m) + m * (.05 + .05 * f_), C, m * .9
        return f
    A = Log([(*lean(z), z) for z in np.linspace(-3, TOP, 9)], rad, 1, skin=skin(1), up=(1, 0, 0)); A.tile = 3.4; H.append(A.high(mt, .030, na=880)); L.append(A.low(34, 26)); fr = [A.low(11, 12)]
    for i, (ra, reach, h) in enumerate(BIG_ROOTS):
        d = A3(math.cos(ra), math.sin(ra), 0); sd = A3(-d[1], d[0], 0); wb = R.uniform(-.8, .8); Pt = lambda q, z, o=0: d * q + sd * o + A3(0, 0, z); hv, hw = (lambda t, h=h: .30 + h * (1 - t) ** 1.25), (lambda t: .24 + .60 * (1 - t))
        g = Log([Pt(1.2, 2.4), Pt(3.4, 1.5, wb * .2), Pt(5.4, .55, wb * .6), Pt(reach * .88, -.05, wb), Pt(reach + .2, -.6, wb * 1.2)], lambda t, a, hv=hv, hw=hw, i=i: (((np.abs(np.cos(a)) + 1e-4) / hv(t)) ** 2.3 + ((np.abs(np.sin(a)) + 1e-4) / hw(t)) ** 2.3) ** (-1 / 2.3) * (1 + .12 * fbm2(np.cos(a) + i * 3, t * 6, np.sin(a), 2)), 20 + i, skin=skin(20 + i, .62, .16)); H.append(g.high(mt, .030, na=300)); L.append(g.low(8, 9)); fr.append(g.low(4, 5))
        for q in (0, 1):      # side roots running off it
            t0 = .45 + .25 * q; c, dd, gg, r = on_log(g, t0, (1.5, -1.5)[(i + q) % 2]); e = sk.unit(gg + dd * .9 + A3(0, 0, -.15)); k = Log([c - dd * .3, c + e * 1.0 + A3(0, 0, -.15), c + e * 2.3 + A3(0, 0, -.7), c + e * 3.2 + A3(0, 0, -1.4)], [.34, .26, .19, .09], 40 + i * 2 + q, skin=skin(40 + i, .35, .16)); H.append(k.high(mt, .032, na=70)); L.append(k.low(4, 5))
    tips = []
    for k in range(5):
        a = k / 5 * 2 * pi + R.uniform(-.25, .25); z0 = 28 + 2.2 * k + R.uniform(-.5, .5); d = A3(math.cos(a), math.sin(a), 0); ln = R.uniform(9, 12); c0 = A3(*lean(z0), z0) + d * 1.2; g = Log([c0, c0 + d * ln * .35 + A3(0, 0, ln * .38), c0 + d * ln * .7 + A3(0, 0, ln * .62), c0 + d * ln + A3(0, 0, ln * .75)], [1.25, .95, .72, .45], 60 + k, skin=skin(60 + k, .5, -.05)); H.append(g.high(mt, .06, na=90)); L.append(g.low(6, 7)); fr.append(g.low(3, 4)); tips.append(c0 + d * ln + A3(0, 0, ln * .75))
        for q in range(2): c, dd, gg, r = on_log(g, .45 + .25 * q, R.uniform(-1.6, 1.6)); e = sk.unit(dd + gg * .7 + A3(0, 0, .3)); b = Log([c - dd * .3, c + e * 2.2, c + e * 4.6 + A3(0, 0, .5)], [.42, .30, .14], 70 + k * 2 + q, skin=skin(70 + k, .3, -.1)); H.append(b.high(mt, .07, na=40)); L.append(b.low(3, 5)); tips.append(c + e * 4.6)
    # the crown: boughs of dark leaves on cards
    at = bk.Atlas(1280); mf = vmat('crownleaf', 'wick_leaf_canopy', .8, .6); pl = []
    for j in range(3):
        p = Paint(); r_ = np.random.default_rng(80 + j)
        def twig(b, e, r0, depth):
            n = 12; q = np.linspace(0, 1, n)[:, None]; ln = np.linalg.norm(e - b); pa = b + (e - b) * q + A3(0, 0, -.12) * ln * q ** 2; p.tube(pa, r0 * (1 - .6 * q[:, 0]), A3(.05, .038, .028), 6)
            if depth:
                for i in range(7): u = .18 + .78 * i / 7; c = pa[int(u * (n - 1))]; sg = (-1) ** i; dr = sk.unit(e - b); nd = sk.unit(dr * .75 + A3(-dr[2], 0, dr[0]) * sg * .85 + A3(0, r_.normal(0, .3), 0)); twig(c, c + nd * ln * (.52 - .22 * u) * r_.uniform(.8, 1.15), r0 * .5, depth - 1)
            m = 30 if depth < 2 else 6
            for i in range(m):
                u = r_.random(); c = pa[int(u * (n - 1))]; o = r_.normal(0, 1, 3).astype(F) * A3(1, .8, 1) + sk.unit(e - b) * .6; o = sk.unit(o); L_ = r_.uniform(.13, .24); q2 = np.linspace(0, 1, 7); lc = mixc(A3(.009, .022, .011), A3(.034, .054, .022), np.clip(r_.normal(.45, .25), 0, 1)); p.ribbon(c + o * (q2 * L_)[:, None] + A3(0, 0, -.35) * L_ * (q2 ** 2)[:, None], .055 * np.sin(pi * q2 ** .8) * (L_ / .2) + .001, lc, side=r_.normal(0, 1, 3) + A3(.6, 0, 0), cup=.25, nb=5)
        for i in range(5): an = -1.0 + 2.0 * i / 4 + r_.normal(0, .1); twig(A3(0, 0, -1.4), A3(math.sin(an) * 2.0, r_.uniform(-.4, .4), -1.4 + math.cos(an) * 2.9), .04, 2)
        pl.append(put(at, [p.obj(mf)], (-2, 2), (-1.7, 1.9), (300, 270), 962, 8 + j * 280, shade=.7))
    ln, lf = bk.Leaves(), bk.Leaves(); cx, cy = lean(TOP); lob = [(0, 0, 48.0, 8.4, 7.6, 5.4), (6.4, -3, 44.3, 6.2, 5.6, 3.6), (-5.6, 4.2, 45.4, 6.4, 5.8, 3.8), (1.5, 6.8, 42.8, 5.6, 5.0, 3.0), (-3.0, -6.2, 43.4, 5.8, 5.2, 3.2)]; tl = [(q[0] - cx, q[1] - cy, q[2] + .8, 3.3, 3.3, 2.3) for q in tips]
    for lv, n, sz, seg in ((ln, 270, 5.8, 2), (lf, 72, 8.6, 1)):
        r_ = np.random.default_rng(7)
        for i in range(n):
            x, y, z, ax, ay, az = lob[i // 5 % 5] if i % 5 < 3 else tl[(i // 5 * 2 + i % 5) % len(tl)]; o = sk.unit(r_.normal(0, 1, 3).astype(F)); o[2] = o[2] * .8 + .05; rr = r_.uniform(.55, 1.12); c = A3(x + cx, y + cy, z) + o * A3(ax, ay, az) * rr; gdir = sk.unit(o * A3(1, 1, .7) + r_.normal(0, .45, 3) + A3(0, 0, -.10)); S = sz * r_.uniform(.75, 1.2); q = np.linspace(-.5, .5, seg + 1)[:, None]; sd = sk.unit(np.cross(gdir, r_.normal(0, 1, 3) + A3(0, 0, .8))); lv.card(pl[i % 3] if i % 2 else flip(pl[i % 3]), c + gdir * q * S + A3(0, 0, -.18 * S) * (q + .5) ** 2, S * 1.08, side=sd, soft=(x + cx, y + cy, z - 4))
    orig = bk._uvmesh; sh = lambda z: 1 - (1 - SQ) * sst(HI - 5, HI + 3, z); zz = np.linspace(-20, 80, 20001); zc = np.concatenate([[0], np.cumsum((sh(zz)[1:] + sh(zz)[:-1]) / 2 * np.diff(zz))]); zc -= np.interp(0, zz, zc)
    def squeezed(Ls, A_):      # the trunk above HI gets less of the picture: it is seen from far below
        W = lambda v: np.concatenate([v[:, :2] * sh(v[:, 2])[:, None], np.interp(v[:, 2], zz, zc)[:, None]], 1).astype(F); out = orig([(W(v), f, k) for v, f, k in Ls], A_); un = []
        for v, i, u, t in out: z = np.interp(v[:, 2], zc, zz); un.append((np.concatenate([v[:, :2] / sh(z)[:, None], z[:, None]], 1).astype(F), i, u, t))
        return un
    
    for o in L + fr:      # what lies deep under the ground needs no picture
        bm = bk.bmesh.new(); bm.from_mesh(o.data); bk.bmesh.ops.delete(bm, geom=[f for f in bm.faces if all(v.co.z < -1.7 for v in f.verts)], context='FACES'); bm.to_mesh(o.data); bm.free()
    bk._uvmesh = squeezed; finish('trunk', H, L, 560, 1280, far=fr, det=('eldergrove_elder_bark', 1.8), cards=(at, ln, lf, .75), cage=.75, ao_reach=5.0, far_size=.3)

def twig_card(at, mf, px, py, size, seed, grey=True, w=1.0, h=1.4, n=6):
    "a spray of bare dead twigs with a little lichen"
    p = Paint(); r = np.random.default_rng(seed)
    def go(b, d, ln, r0, k):
        m = 14; q = np.linspace(0, 1, m)[:, None]; wv = r.normal(0, .10, 3); pa = b + d * ln * q + wv * ln * np.sin(q * pi) + A3(0, 0, .10 * ln) * q ** 2; c = mixc(A3(.038, .031, .026), A3(.135, .118, .098), r.random() ** 1.3); p.tube(pa, r0 * (1 - .75 * q[:, 0]) + .0022, c, 6)
        if k:
            for i in range(4): u = .22 + .7 * i / 4 + .05 * r.random(); sg = (-1) ** i; nd = sk.unit(d * .8 + A3(-d[2], 0, d[0]) * sg * r.uniform(.35, .8) + A3(0, r.normal(0, .3), 0)); go(pa[int(u * 13)], nd, ln * r.uniform(.35, .62) * (1.1 - .5 * u), r0 * .52, k - 1)
    for i in range(n): a = r.uniform(-.5, .5); go(A3(r.uniform(-.25, .25) * w, 0, 0), A3(math.sin(a), 0, math.cos(a)), h * r.uniform(.62, .95), .013, 2)
    return put(at, [p.obj(mf)], (-w / 2, w / 2), (0, h), size, px, py, shade=.35)
def beard_card(at, mf, px, py, size, seed, c0=A3(.10, .115, .065), c1=A3(.25, .27, .17), w=.5, h=1.2):
    "hanging strands: old-man's-beard lichen, water weed drying, root hair"
    p = Paint(); r = np.random.default_rng(seed)
    for i in range(170): x = r.normal(0, .16) * w; ln = h * r.uniform(.3, .98) * (1 - .9 * abs(x) / w); q = np.linspace(0, 1, 18); p.ribbon(np.stack([x + (.03 * np.sin(q * r.uniform(5, 14) + r.uniform(0, 6)) + r.normal(0, .06) * q) * w * 2, r.uniform(-.05, .05) + 0 * q, h - ln * q], 1), .0042 * (1 - .7 * q), mixc(c0, c1, np.clip(r.normal(.45, .3), 0, 1)) , side=(1, .2, 0), nb=3)
    return put(at, [p.obj(mf)], (-w / 2, w / 2), (0, h), size, px, py, shade=.6)
def thicket_drowned():
    "dead alder and willow standing in black water: grey forked stems, snapped, leaning into each other, twigs between them, weed hung on them, their roots a tangle hanging under the water (the water stands at about 0.45 to 0.55 m)"
    bk.start(4); R = np.random.default_rng(52); mt = vc_mat(); H, L = [], []; at = bk.Atlas(1024); mf = vmat('twig', 'eldergrove_dead_bark', .3, .5); ln, lf = bk.Leaves(), bk.Leaves()
    tw = [twig_card(at, mf, 772, 4, (248, 340), 1, n=7), twig_card(at, mf, 772, 350, (248, 340), 2, n=8)]; be = [beard_card(at, mf, 4, 772, (110, 248), 3), beard_card(at, mf, 120, 772, (110, 248), 4)]; fr = []; ro = [beard_card(at, mf, 236, 772, (170, 248), 5, A3(.045, .028, .018), A3(.15, .095, .055), .8, 1.1), beard_card(at, mf, 412, 772, (170, 248), 6, A3(.045, .03, .02), A3(.13, .085, .05), .8, 1.1)]
    sk_ = lambda sd, k=0: bark_skin(sd, moss=-.12, peel=.70 + .2 * (sd % 3 == 0) - .5 * (sd % 5 == 0), photo_name='eldergrove_dead_bark', plate=.007, size=.55, deep=.35, wet=.50); tops = []
    for i in range(27):
        a = i * 2.39996 + R.normal(0, .2); r = 2.35 * math.sqrt((i + .4) / 27); b = A3(math.cos(a) * r, math.sin(a) * r, 0); o = A3(math.cos(a + R.normal(0, .8)), math.sin(a + R.normal(0, .8)), 0); h = R.uniform(1.5, 2.75) * (1.05 - .2 * r / 2.4); le = R.uniform(.15, .75); rb = R.uniform(.05, .105); e = b + o * le * h * .55 + A3(0, 0, h)
        g = Log([b - o * .30 + A3(R.normal(0, .2), R.normal(0, .2), -.95), b + A3(0, 0, .10), b + o * le * h * .22 + A3(R.normal(0, .06), R.normal(0, .06), h * .5), e], lambda t, a_, rb=rb, i=i: rb * (1.35 - .75 * t + .8 * np.clip(1 - t / .42, 0, 1) ** 2 * (1 + .5 * np.cos(3 * a_ + i))) * (.16 + .84 * sst(0, .26, t)) * (1 + .09 * np.cos(a_ * 2 + i + 3 * t)), i, end1=(rb * 3.2, rb * .7), skin=sk_(i), up=(.3, 1, .1)); H.append(g.high(mt, .0062, na=88)); L.append(g.low(6, 5)); fr.append(g.low(3, 3)); tops.append((g, h))
        for k in range(2 if i % 3 else 1):
            t = R.uniform(.42, .88); c, d, tg, rr = on_log(g, t, R.uniform(-pi, pi)); d = sk.unit(d * A3(1, 1, .3) + tg * R.uniform(.5, 1.1)); l_ = R.uniform(.45, 1.15); f = Log([c - d * rr * .7, c + d * l_ * .5, c + d * l_ + A3(R.normal(0, .1), R.normal(0, .1), .16 * l_)], [rb * .62, rb * .46, rb * .28], 200 + i * 3 + k, end1=(rb * 1.4, rb * .3), skin=sk_(200 + i + k)); H.append(f.high(mt, .0075, na=44)); L.append(f.low(2, 4)); tops.append((f, l_))
    for i in range(9):      # brash caught at the water
        a = R.uniform(0, 2 * pi); r = 2.5 * math.sqrt(R.random()); c = A3(math.cos(a) * r, math.sin(a) * r, .42 + R.uniform(0, .25)); az = R.uniform(0, pi); d = A3(math.cos(az), math.sin(az), R.normal(0, .12)); l_ = R.uniform(.6, 1.35); rb = R.uniform(.03, .065); g = Log([c - d * l_, c + A3(0, 0, .08), c + d * l_ + A3(0, 0, R.normal(0, .1))], [rb * 1.1, rb, rb * .7], 300 + i, end0=(rb * 2, rb * .4), end1=(rb * 2, rb * .4), skin=sk_(300 + i)); H.append(g.high(mt, .0075, na=44)); L.append(g.low(2, 4))
    for i in range(11):      # roots under the water, down to where a witch may just pass beneath
        a = i / 11 * 2 * pi + R.normal(0, .2); r = R.uniform(.5, 2.3); b = A3(math.cos(a) * r, math.sin(a) * r, .05); o = A3(math.cos(a), math.sin(a), 0); rb = R.uniform(.045, .085); g = Log([b, b + o * .30 + A3(R.normal(0, .15), R.normal(0, .15), -.30), b + o * R.uniform(.1, .6) + A3(R.normal(0, .3), R.normal(0, .3), -.62), b + o * R.uniform(-.1, .4) + A3(R.normal(0, .3), R.normal(0, .3), -.98)], [rb * 1.2, rb, rb * .7, rb * .3], 400 + i, skin=bark_skin(400 + i, moss=-.5, peel=-.2, plate=.006, size=.5, dark=.55)); H.append(g.high(mt, .008, na=44)); L.append(g.low(4, 4))
    for lv, nt, nb, nr in ((ln, 84, 30, 40), (lf, 32, 8, 10)):
        r_ = np.random.default_rng(9); k = 1 if lv is ln else 1.45
        for i in range(nt): g, h = tops[r_.integers(len(tops))]; c, d, tg, rr = on_log(g, r_.uniform(.35, .98), r_.uniform(-pi, pi)); e = sk.unit(tg * 1.0 + d * .6 + A3(0, 0, .25)); S = r_.uniform(.85, 1.55) * k; q = np.linspace(0, 1, 3 if k == 1 else 2)[:, None]; sd = sk.unit(np.cross(e, r_.normal(0, 1, 3).astype(F))); lv.card(tw[i % 2], c + e * q * S * 1.15, S * .84, side=sd, normal=sk.unit(d + A3(0, 0, .9)))
        for i in range(nb): g, h = tops[r_.integers(len(tops))]; c, d, tg, rr = on_log(g, r_.uniform(.45, .95), pi); S = r_.uniform(.45, .95) * k; S = min(S, max(.2, c[2] - .5)); th = r_.uniform(0, pi); lv.card(be[i % 2], [c + A3(0, 0, -S), c + A3(0, 0, .03)], .42 * S + .06, side=(math.cos(th), math.sin(th), 0), normal=sk.unit(A3(math.sin(th), -math.cos(th), .7)))
        for i in range(nr): a = i * 2.4; r = 2.4 * math.sqrt((i + .5) / nr); th = r_.uniform(0, pi); S = r_.uniform(.65, 1.0); c = A3(math.cos(a) * r, math.sin(a) * r, .30); lv.card(ro[i % 2], [c + A3(0, 0, -S * 1.25), c], S * .95 * k, side=(math.cos(th), math.sin(th), 0), normal=(0, 0, 1))
    finish('thicket_drowned', H, L, 560, 1024, far=fr, cards=(at, ln, lf, .75), cage=.045, ao_reach=.8, voxel=None)

def thicket_briar():
    "a wall of bramble: thorned canes arching over a dark heap of leaves, berries red and black"
    bk.start(4); R = np.random.default_rng(61); mt = vc_mat(); H, L = [], []; at = bk.Atlas(1024); mf = vmat('bramble', 'wick_leaf_canopy', .35, .5); ln, lf = bk.Leaves(), bk.Leaves(); CANE = (A3(.075, .032, .024), A3(.18, .085, .05), A3(.12, .13, .05))
    def spray(seed, px, py, size, berries, w=1.5, h=1.5):
        p = Paint(); r = np.random.default_rng(seed)
        def leaflet(c, d, L_, col, nrm):
            q = np.linspace(0, 1, 15); wd = .30 * L_ * np.sin(pi * q ** .75) ** .8 * (1 + .14 * np.sin(q * 60)) + .001; p.ribbon(c + d * (q * L_)[:, None] + A3(0, 0, -.22) * L_ * (q ** 2)[:, None], wd, col, side=nrm, cup=.22, nb=9)
        def cane(b, d, l_, r0, k):
            m = 40; q = np.linspace(0, 1, m)[:, None]; pa = b + d * l_ * q + A3(0, 0, -.42 * l_) * q ** 2.2 + A3(.04, 0, 0) * np.sin(q * 5 + seed); col = mixc(CANE[0], CANE[1], r.random()); p.tube(pa, r0 * (1 - .65 * q[:, 0]), col, 8); n = int(l_ / .035); i = r.integers(0, m, n); an = r.uniform(0, 2 * pi, n); o = np.stack([np.cos(an), np.sin(an) * .5, np.sin(an)], 1); p.hairs(pa[i] + 0 * o, (o * .034 + A3(0, 0, -.010)).astype(F), .0055, np.tile(mixc(col, A3(.30, .16, .08), .5), (n, 1)))
            for j in range(int(l_ / .10)):
                u = (j + .5) / int(l_ / .10); c = pa[int(u * (m - 1))]; sg = (-1) ** j; an = r.uniform(.3, 1.5); st = sk.unit(A3(sg * math.cos(an), r.uniform(-.5, .5), math.sin(an) * .7 + .15)); pl = r.uniform(.05, .10); e = c + st * pl; p.tube(np.linspace(c, e, 5), .003, col, 5); age = r.random(); lc = mixc(A3(.013, .033, .012), A3(.042, .072, .022), np.clip(r.normal(.45, .28), 0, 1)); lc = mixc(lc, A3(.085, .020, .014), .85 * (age > .90)); lc = mixc(lc, A3(.17, .12, .03), .7 * (.84 < age < .90)); S = r.uniform(.085, .15); nn = A3(r.normal(0, .5), 1.0 * r.choice([-1, 1]) * .5, r.normal(.4, .5))
                sdv = sk.unit(np.cross(st, A3(0, 1, 0)) + nn * .3)
                for f, g_ in ((0, 1.0), (1.05, .85), (-1.05, .85)) + (((1.9, .62), (-1.9, .62)) if r.random() < .5 else ()): dd = sk.unit(st * math.cos(f) + sdv * math.sin(f) + A3(0, r.normal(0, .2), 0)); leaflet(e, dd, S * g_, lc * r.uniform(.85, 1.15), np.cross(dd, A3(.15, 1, .1)))
                if berries and r.random() < .15:
                    c = e + A3(sg * .03, -.05, .03); kind = r.random(); bc = A3(.018, .008, .020) if kind < .62 else (A3(.11, .012, .012) if kind < .75 else A3(.14, .16, .05))
                    for t in r.normal(0, .0085, (22, 3)): th = np.linspace(0, pi, 6); ph = np.linspace(0, 2 * pi, 8); p.sheet((c + t + .0065 * np.stack([np.sin(th)[:, None] * np.cos(ph), np.sin(th)[:, None] * np.sin(ph), np.cos(th)[:, None] + 0 * ph], -1)).astype(F), bc * r.uniform(.8, 1.8))
            if k:
                for j in range(3): u = .2 + .28 * j; sg = r.choice([-1, 1]); cane(pa[int(u * (m - 1))], sk.unit(d * .7 + A3(sg * r.uniform(.4, 1), r.normal(0, .2), .1)), l_ * .5, r0 * .6, k - 1)
        for i in range(5): a = -.95 + 1.9 * i / 4 + r.normal(0, .12); cane(A3(r.uniform(-.2, .2), r.uniform(-.15, .15), .02), A3(math.sin(a), r.normal(0, .15), math.cos(a) * 1.05), r.uniform(.85, 1.2), .011, 1)
        return put(at, [p.obj(mf)], (-w / 2, w / 2), (0, h * .9), size, px, py, shade=.7)
    sp = [spray(1, 4, 772, (270, 246), True), spray(2, 280, 772, (270, 246), False), spray(3, 556, 772, (270, 246), True), spray(4, 772, 4, (246, 228), False), spray(5, 772, 238, (246, 228), True)]
    dome = lambda a, el: A3(math.cos(a) * math.cos(el) * 3.3, math.sin(a) * math.cos(el) * 3.0, math.sin(el) * 3.3) * (1 + .16 * math.sin(a * 3 + 1) * math.cos(el) + .10 * math.sin(a * 5) + .10 * math.sin(el * 5 + a * 2))
    for hi in (True, False):      # the dark inside
        ne, na = (460, 1100) if hi else (7, 13); el = np.linspace(-.40, pi / 2 - .001, ne)[:, None]; a = np.linspace(0, 2 * pi, na, endpoint=False)[None]; k = (1 + .16 * np.sin(a * 3 + 1) * np.cos(el) + .10 * np.sin(a * 5) + .10 * np.sin(el * 5 + a * 2)) * .86; P = np.stack([np.cos(a) * np.cos(el) * 3.3 * k, np.sin(a) * np.cos(el) * 3.0 * k, np.sin(el) * 3.3 * k + 0 * a], -1).astype(F); C = None
        if hi: u, v = P[..., 0] * .7 + P[..., 1] * .7, P[..., 2] + .3 * P[..., 1]; g = photo('thorn_bramble_ground', a * 2.2 / 1.0 + 0 * el, el * 2.2 + 0 * a); f = fbm2(P[..., 0] * 5, P[..., 1] * 5, P[..., 2] * 5, 4); P = P * (1 + (.018 * f + .008 * np.clip(g - 1, -1, 1.5)))[..., None]; C = mixc(A3(.012, .019, .009), A3(.045, .062, .026), np.clip(.30 + .4 * (g - 1) + .8 * f, 0, 1)) * (.6 + .4 * sst(0, 2.5, P[..., 2]))[..., None]
        (H if hi else L).append(surface(P.astype(F), C, 0, mt if hi else None, True))
    fr = [surface(P.astype(F), None, None, None, True, 'far')]
    cs = lambda sd: (lambda s_, G: (.004 * fbm2(G['x'] * 40, G['s'] * 3, sd, 3) + .010 * np.maximum(0, cell2(G['x'] / .06 + sd, G['s'] / .09, sd)[0] * -8 + 1) , mixc(mixc(CANE[0], CANE[1], np.clip(.5 + fbm2(G['x'] * 22, G['s'] * 2, sd, 3) + .3 * G['d'][..., 2], 0, 1)), CANE[2], .7 * sst(.6, 1, G['tc']) * (sd % 3 == 0)), 0 * G['x']))
    canes = []
    for i in range(27):
        a = i * 2.39996; kind = i % 3; da = R.uniform(-.9, .9); rb = R.uniform(.026, .046)
        if kind == 0: b = dome(a, .05) * 1.0; b[2] = -.1; pts = [b, dome(a + da * .2, .45) * 1.18, dome(a + da * .6, .95) * 1.24, dome(a + da, 1.35) * 1.12, dome(a + da * 1.2, 1.25) * .8]
        elif kind == 1: el = R.uniform(.5, 1.0); pts = [dome(a, el) * .8, dome(a + da * .3, el + .2) * 1.28, dome(a + da * .7, el - .05) * 1.42, dome(a + da, el - .45) * 1.30, dome(a + da * 1.1, el - .7) * .95]
        else: el = R.uniform(.35, .7); e = dome(a + da * .5, 0) * R.uniform(1.35, 1.6); e[2] = -.08; m_ = dome(a + da * .3, el * .5) * 1.42; pts = [dome(a, el) * .85, dome(a + da * .15, el + .05) * 1.2, m_, e]
        g = Log(pts, [rb * 1.2, rb, rb * .85, rb * .55], 500 + i, skin=cs(500 + i)); H.append(g.high(mt, .010, na=40)); L.append(g.low(8, 4)); canes.append(g); fr += [g.low(4, 3)] if i % 3 == 0 else []
    for lv, n, n2, k in ((ln, 235, 66, 1.0), (lf, 78, 14, 1.55)):
        r_ = np.random.default_rng(12)
        for i in range(n):
            u = (i + .5) / n; el = math.asin(min(.999, u ** 1.1 * 1.22 - .22)) * .98; a = i * 2.39996; c = dome(a, el) * r_.uniform(.84, 1.02); o = sk.unit(c * A3(1, 1, 1.2)); tdir = sk.unit(o * r_.uniform(.35, 1.0) + A3(0, 0, .55) + r_.normal(0, .4, 3).astype(F)); S = r_.uniform(1.0, 1.55) * k; q = np.linspace(0, 1, 3 if k == 1 else 2)[:, None]; sd = np.cross(tdir, o + r_.normal(0, .35, 3).astype(F)); lv.card(sp[i % 5] if r_.random() < .5 else flip(sp[i % 5]), c - tdir * .25 * S + tdir * q * S * .95 + o * .10 * S * q - A3(0, 0, .16) * S * q ** 2, S, side=sk.unit(sd), normal=sk.unit(o + A3(0, 0, .35)))
        for i in range(n2): g = canes[i % len(canes)]; c, d, tg, rr = on_log(g, r_.uniform(.25, .9), r_.uniform(-1.6, 1.6)); e = sk.unit(d + tg * .6); S = r_.uniform(.55, .9) * k; q = np.linspace(0, 1, 2)[:, None]; lv.card(sp[i % 5], c - e * .1 * S + e * q * S * .9, S, side=sk.unit(np.cross(e, r_.normal(0, 1, 3).astype(F))), normal=sk.unit(sk.unit(c) + A3(0, 0, .5)))
    finish('thicket_briar', H, L, 420, 1024, far=fr, cards=(at, ln, lf, .75), cage=.13, ao_reach=1.0, ground=True)

def peatbank():
    "a bank where peat was cut: a wet dark face with the spade's steps and the bog's layers in it, roots and an old bog-oak limb sticking out, turf and heather hanging over the edge (its face looks to +y here, the game's -z; the water stands at 0.2 m)"
    bk.start(4); R = np.random.default_rng(71); mt = vc_mat(); H, L = [], []
    prof = np.array([(-1.28, -.55), (-1.18, -.15), (-.80, .42), (-.25, .82), (.35, 1.0), (.72, 1.03), (.86, .95), (.80, .80), (.70, .70), (.76, .35), (.80, .12), (1.02, .06), (1.12, -.02), (1.14, -.30), (1.16, -.58)], F); d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(prof, axis=0), axis=1))]); d /= d[-1]
    def grid_(nx, nv, hi):
        u = np.linspace(-1, 1, nx)[:, None]; v = np.linspace(0, 1, nv)[None]; from_ = lambda i: np.interp(v, d, prof[:, i]); x = 2.12 * u + 0 * v; end = np.clip((np.abs(u) - .62) / .38, 0, 1) ** 1.6; e2 = end + 0 * v; y0, z0 = from_(0), from_(1); nz = .5 * fbm2(u * 2.1 + 5, v * 0, 1, 3); top = 1 + .16 * nz * 2 + .10 * fbm2(u * 4, v * 3, 2, 2)
        y = y0 * (1 - .22 * e2) + .20 * nz * (y0 > 0) + .10 * np.sin(u * 4 + 1) * (y0 > .3); z = np.where(z0 > 0, z0 * top * (1 - .94 * e2), z0); x = x + .10 * fbm2(v * 3, u * 2, 4, 2); P = np.stack([x, y, z], -1).astype(F)
        if not hi: return surface(P, None, None, None, False, 'low', True)
        N = sk.unit(np.cross(np.gradient(P, axis=1), np.gradient(P, axis=0))); N = N * np.sign(N[nx // 2, nv // 4, 2]); face = sst(d[6] - .005, d[7], v) * np.ones_like(u); face = face * (1 - .0 * e2); S, Z = x, z; w = fbm2(S * .9, Z * .6, y, 3)
        lay = np.sin((Z + .05 * w) * 46 + 4 * w); lay2 = fbm2(S * 1.2, (Z + .05 * w) * 22, 3, 4); fib = fbm2(S * 13 + 6 * w, Z * 34, y * 3, 4); fibv = fbm2(S * 34, Z * 5, 7, 3); sp = np.mod(S + .02 * w + .5 * (np.floor(Z / .27) % 2) * .24, .24) / .24; cutv = np.exp(-((sp - .03) / .035) ** 2) * sst(.2, .4, Z); col_ = np.floor((S + .02 * w + .5 * (np.floor(Z / .27) % 2) * .24) / .24); sl = np.sin(col_ * 12.9 + np.floor(Z / .27) * 78.2) ; slab = .035 * sl; dr = np.exp(-(fbm2(S * 7, Z * .7, 11, 3) / .06) ** 2)
        hf = slab + .012 * lay2 + .018 * fib + .006 * lay - .035 * cutv + .012 * fibv - .010 * dr; g = photo('bogmire_bank_grass', S / .8, y / .8); f = fbm2(S * 9, y * 9, Z * 9, 4); ff = fbm2(S * 34, y * 34, Z * 34, 3); ht = .055 * f + .035 * fbm2(S * 3, y * 3, 8, 3) + .016 * ff + .012 * np.clip(g - 1, -1, 1); h = hf * face + ht * (1 - face); P = P + N * h[..., None]
        cp = mixc(A3(.017, .0095, .006), A3(.100, .056, .030), np.clip(.40 + .55 * lay2 + .75 * fib + .12 * lay + .5 * slab / .035 * .3 - .5 * cutv, 0, 1)); cp = mixc(cp, A3(.17, .115, .062), .55 * sst(.16, .36, fibv + .4 * fib)); cp = mixc(cp, A3(.11, .045, .022), .45 * sst(.08, .3, fbm2(S * 1.5, Z * 5, 17, 3))); cp = cp * (1 - .45 * dr)[..., None]; wet = 1 - sst(.22, .42, Z + .06 * w); cp = cp * (1 - .55 * wet)[..., None]; cp = mixc(cp, A3(.045, .065, .018), .6 * np.exp(-((Z - .27 + .04 * w) / .035) ** 2) * sst(-.1, .2, fib + .1)); sl_ = sst(.02, .25, fbm2(S * 3, Z * 3, y * 3, 4)) * sst(.9, 1.1, y) * (Z > -.05); cp = mixc(cp, MOSS_L * .7, .5 * sl_)
        ct = mixc(A3(.030, .040, .017), A3(.105, .112, .045), np.clip(.35 + .55 * (g - 1) + .8 * f + .4 * ff, 0, 1)); ct = mixc(ct, A3(.150, .122, .062), .5 * sst(-.05, .35, fbm2(S * 2.1, y * 2.1, 4, 5) + .5 * f)); ct = mixc(ct, A3(.070, .045, .032), .5 * sst(.02, .32, fbm2(S * 2.4, y * 2.4, 14, 5) + .5 * f)); C = mixc(ct, cp, face); return surface(P.astype(F), C, (1 - face) * .8, mt, False, flip_=True)
    H.append(grid_(1250, 720, True)); lo = grid_(19, 31, False); L.append(lo)
    # the two sides are closed by the slumped ends going into the ground; roots and bog oak out of the face
    for i in range(13): x = R.uniform(-1.7, 1.7); z = R.uniform(.30, .82); rb = R.uniform(.010, .024); s_ = A3(x, .60, z); e = A3(x + R.normal(0, .22), R.uniform(.98, 1.22), z - R.uniform(.05, .42)); g = Log([s_, (s_ + e) / 2 + A3(R.normal(0, .05), .06, .05), e, e + A3(R.normal(0, .12), .02, -.16)], [rb * 1.5, rb, rb * .7, rb * .3], 20 + i, skin=bark_skin(20 + i, moss=-.5, peel=-.2, plate=.003, size=.4, dark=.9)); H.append(g.high(mt, .005, na=36)); L.append(g.low(4, 3))
    g = Log([(.55, .45, .44), (1.15, 1.0, .50), (1.55, 1.36, .44)], [.115, .10, .075], 5, end1=(.16, .05), skin=bark_skin(5, moss=-.35, peel=.95, plate=.01, size=.5, deep=.6, dark=.55)); H.append(g.high(mt, .005, na=90)); L.append(g.low(4, 7))
    at = bk.Atlas(1024); mf = vmat('bankgrass', gain=.68); ln, lf = bk.Leaves(), bk.Leaves(); r = np.random.default_rng(3)
    def tuft(px, py, size, hang, seed, w=.8, h=.6):
        p = Paint(); r = np.random.default_rng(seed)
        for i in range(150): x = r.normal(0, .15) * w; q = np.linspace(0, 1, 18); l_ = h * r.uniform(.45, .98); lx = r.normal(0, .5) + x / w * 1.2; dry = np.clip(r.normal(.32, .3), 0, 1); c = mixc(mixc(GREEN, OLIVE, r.random()), STRAW, dry); c = mixc(c * .45, c, sst(0, .4, q)); z = l_ * (q - .42 * q ** 3 * min(1.2, abs(lx) * 1.5)); z = h - z if hang else z; p.ribbon(np.stack([x + lx * l_ * .55 * q ** 1.8, r.uniform(-.05, .05) + 0 * q, z], 1), .0042 * (1 - q ** 2.5) + .0006, c, side=(1, r.normal(0, .6), 0), cup=.3, nb=3)
        return put(at, [p.obj(mf)], (-w / 2, w / 2), (0, h), size, px, py)
    def heather(px, py, size, seed, w=.6, h=.5):
        p = Paint(); r = np.random.default_rng(seed)
        for i in range(34):
            a = r.normal(0, .5); l_ = h * r.uniform(.55, .95); q = np.linspace(0, 1, 40); x0 = r.normal(0, .06); pa = np.stack([x0 + math.sin(a) * l_ * q * .9, r.uniform(-.06, .06) + 0 * q, math.cos(a) * l_ * q], 1); p.tube(pa, .0028 * (1 - .6 * q), A3(.075, .042, .026), 5); n = 260; k = r.integers(3, 40, n); u = k / 39; an = r.uniform(0, 2 * pi, n); o = np.stack([np.cos(an), np.sin(an) * .6, .55 + 0 * an], 1); bl = (u > .5) & (r.random(n) < .75); C = np.where(bl[:, None], mixc(A3(.115, .045, .07), A3(.25, .13, .175), r.random(n)), mixc(A3(.030, .052, .018), A3(.085, .10, .034), r.random(n))); p.hairs(pa[k].astype(F), (o * np.where(bl, .011, .014)[:, None]).astype(F), .0034, C)
        return put(at, [p.obj(mf)], (-w / 2, w / 2), (0, h), size, px, py)
    T = [tuft(4, 772, (300, 225), False, 1), tuft(310, 772, (300, 225), False, 2)]; Hg = [tuft(772, 4, (248, 186), True, 3), tuft(772, 196, (248, 186), True, 4)]; He = [heather(616, 772, (290, 242), 5), heather(772, 390, (248, 207), 6)]; Ro = [beard_card(at, mf, 772, 604, (120, 160), 7, A3(.05, .028, .016), A3(.19, .12, .065), .5, .6)]
    topz = lambda x, y: float(np.interp(y, prof[:6, 0], prof[:6, 1])) * (1 - .94 * max(0, (abs(x) / 2.12 - .62) / .38) ** 1.6) + .02
    for lv, nt, nh, ne in ((ln, 46, 34, 20), (lf, 14, 12, 7)):
        r_ = np.random.default_rng(5); k = 1 if lv is ln else 1.5
        for i in range(nt): x = r_.uniform(-1.9, 1.9); y = r_.uniform(-1.0, .82); th = r_.uniform(0, pi); S = r_.uniform(.7, 1.15) * k; q = np.linspace(0, 1, 3 if k == 1 else 2)[:, None]; z = topz(x, y); lv.card(T[i % 2], A3(x, y, z - .05) + A3(0, 0, 1) * q * .52 * S + A3(r_.normal(0, .1), .10, 0) * q ** 2, .72 * S, side=(math.cos(th), math.sin(th), 0), normal=(0, .2, 1))
        for i in range(nh): x = -1.95 + 3.9 * (i + r_.random()) / nh; S = r_.uniform(.65, 1.05) * (1.25 if k > 1 else 1); z = topz(x, .7) + .05; th = r_.normal(0, .35); y = .84 + .14 * math.sin(x / 2.12 * 4 + 1); f = 1 - .5 * max(0, (abs(x) / 2.12 - .62) / .38); lv.card(Hg[i % 2], [A3(x + r_.normal(0, .05), y + .10, z - .46 * S * f), A3(x, y + .13, z - .16 * S), A3(x, y - .06, z + .02)], .72 * S, side=(math.cos(th), math.sin(th), 0), normal=sk.unit(A3(0, .8, .6)))
        for i in range(ne): x = r_.uniform(-1.6, 1.6); y = r_.uniform(-.6, .75); th = r_.uniform(0, pi); S = r_.uniform(.75, 1.15) * (1.2 if k > 1 else 1); z = topz(x, y); lv.card(He[i % 2], [A3(x, y, z - .05), A3(x, y + .04, z + .43 * S)], .56 * S, side=(math.cos(th), math.sin(th), 0), normal=(0, .2, 1))
        for i in range(12 if k == 1 else 4): x = r_.uniform(-1.7, 1.7); z = topz(x, .7) - .16; S = r_.uniform(.6, 1.0); th = r_.normal(0, .3); lv.card(Ro[0], [A3(x, .84, z - .5 * S), A3(x, .80, z)], .42 * S, side=(math.cos(th), math.sin(th), 0), normal=sk.unit(A3(0, .9, .4)))
    finish('peatbank', H, L, 200, 1024, cards=(at, ln, lf, .75), cage=.12, ao_reach=.7, ground=False)

def after():
    """last touches on a baked file, no bake: python places/waterwood.py after <name> [the leaves' light] [their colour, 0 grey .. 1]   (normal maps kept at three quarters
    of the size, the pictures packed tighter; run once on a fresh bake). As shipped: thicket_drowned .5 .9, peatbank .75 .95, thicket_briar .42 .7; the rest without numbers"""
    import base64, io; f = OUT + '/kits/' + sys.argv[2] + '.baked.js'; s = open(f).read(); i, j = s.index('export default ') + 15, s.rindex('}') + 1; d = json.loads(s[i:j]); n0 = len(s); pic = lambda k: Image.open(io.BytesIO(base64.b64decode(d[k].split(',')[1])))
    if len(sys.argv) > 3:
        gain, sat = float(sys.argv[3]), float(sys.argv[4]); a = (np.asarray(pic('col').convert('RGB'), F) / 255) ** 2.2; n = len(a); c = int(round(n * .75)); m = np.ones((n, n), bool); m[:c, :c] = False; g = a.mean(-1, keepdims=True); a = np.where(m[..., None], (g + (a - g) * sat) * gain, a) ** (1 / 2.2); d['col'] = bk._webp(a, 72, 'RGB')
    for k, q, sc in (('nx', 62, .75), ('ny', 62, .75), ('col', 66, 1), ('ao', 55, 1)):
        im = pic(k).convert('RGB' if k == 'col' else 'L'); u = bk._webp(np.asarray(im, F) / 255, q, im.mode, int(im.width * sc) if sc < 1 else None); d[k] = u if len(u) < len(d[k]) else d[k]
    s = s[:i] + json.dumps(d, separators=(',', ':')) + s[j:]; open(f, 'w').write(s); print(sys.argv[2], '%.2f -> %.2f MB' % (n0 / 1e6, len(s) / 1e6))

if __name__ == '__main__': globals()[sys.argv[1]]()
