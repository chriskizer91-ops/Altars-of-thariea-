"The diamondback of the Red Mesas and the horned viper of the Glass Desert: one builder, two animals (length, head, horns, rattle, pattern)."
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from coldkit import *
KIND = sys.argv[1]; OUT = sys.argv[2]; PRE = '--preview' in sys.argv; R = KIND == 'rattlesnake'
if R:
    kh, ZS, YH, L = 1.0, .566, .031, 1.15; ROWS = [(-.578, .0105, .0115), (-.53, .0150, .0150), (-.43, .0225, .0205), (-.30, .0295, .0260), (-.12, .0345, .0300), (.04, .0345, .0300), (.18, .0310, .0275), (.31, .0255, .0235), (.41, .0195, .0190), (.462, .0168, .0170), (.500, .0165, .0150)]
    JN = [('head', .477)] + [('f%d' % k, z) for k, z in zip((5, 4, 3, 2, 1, 0), (.443, .411, .379, .347, .315, .140))] + [('mid', 0)] + [('b%d' % k, z) for k, z in enumerate((-.04, -.115, -.19, -.26, -.325, -.385, -.44))] + [('rattle', -.545)]; NS = 27 + 1
    C = dict(ground='#a48f6d', pale='#e6dab9', blot='#6a4f39', dark='#2b211a', belly='#e6d9bd', head='#8f7a5a', iris='#c49a4a')
else:
    kh, ZS, YH, L = .70, .307, .026, .62; ROWS = [(-.309, .0028, .0028), (-.285, .0065, .0062), (-.25, .0110, .0105), (-.20, .0185, .0170), (-.13, .0265, .0230), (-.04, .0305, .0250), (.05, .0300, .0245), (.13, .0250, .0210), (.195, .0165, .0155), (.232, .0125, .0125), (.262, .0125, .0115)]
    JN = [('head', .2445)] + [('f%d' % k, z) for k, z in zip((5, 4, 3, 2, 1, 0), (.223, .200, .176, .151, .126, .068))] + [('mid', 0)] + [('b%d' % k, z) for k, z in enumerate((-.025, -.07, -.11, -.145, -.175, -.202, -.228))] + [('rattle', -.284)]; NS = 28
    C = dict(ground='#d6bb8a', pale='#efdfba', blot='#a47c4e', dark='#6e5036', belly='#f0e6cf', head='#cfb283', iris='#d8a03c')
C = {k: hexc(v) for k, v in C.items()}; ZR = np.array([q[0] for q in ROWS]); RS = np.array([q[1] for q in ROWS]); RU = np.array([q[2] for q in ROWS])
SIT = .10; LIE = lambda z: sst(*((.40, .30) if R else (.19, .12)), z)      # how far it lies on the ground: the belly sinks a tenth and is pressed flat there
yc = lambda z: np.interp(z, ZR, RU * (1 - SIT * LIE(ZR)) + .0022 + np.maximum(0, sst(ZR[-3], ZR[-1], ZR)) * (YH - RU[-1] - .0022)); H = lambda x, y, z: [x * kh, YH + (y - .034) * kh, ZS - (.566 - z) * kh]; hr = lambda *r: [q * kh for q in r]
zj = dict(JN)
# ---- the resting body. It is sculpted and painted straight, then laid along this line on the ground: loops from side to side, the last of the neck lifted, the rattle up.
# (the moves turn the bones from here: they add a coil at rest and a travelling S when it goes)
if R: KZ, KV, LZ, TZ = [-.70, -.50, -.40, -.25, -.10, .05, .15, .19, .28, .30, .60], [-1.8, -.4, 1.2, 2.8, 2.9, 2.6, 5.5, -6, -6, 0, 0], (.335, .475, .060), (-.47, -.60, .075)
else: KZ, KV, LZ, TZ = [-.33, -.2, -.12, -.05, .02, .06, .085, .13, .14, .32], [-6, -4, 2, 6, 7, 5, -8, -8, 0, 0], (.145, .24, .027), (-.4, -.5, 0.)
_g = np.linspace(ZR[0] - .16, ZS + .06, 8000); _dz = _g[1] - _g[0]; _q = np.clip((TZ[0] - _g) / (TZ[0] - TZ[1]), 0, None); _lift = sst(LZ[0], LZ[1], _g) * LZ[2] + _q * _q * (1.6 - .6 * np.minimum(_q, 1)) * TZ[2]; _p = np.arcsin(np.clip(np.gradient(_lift, _dz), -.95, .95)); _hd = np.cumsum(np.interp(_g, KZ, KV)) * _dz; _hd -= np.interp(ZS, _g, _hd)
_X = np.cumsum(np.sin(_hd) * np.cos(_p)) * _dz; _Z = np.cumsum(np.cos(_hd) * np.cos(_p)) * _dz; _Y = np.cumsum(np.sin(_p)) * _dz; _Y -= np.interp(0, _g, _Y); _X -= np.interp(0, _g, _X); _Z -= np.interp(0, _g, _Z)
def lay(P, N=None):
    "from the straight snake to the resting one"
    P = np.atleast_2d(np.asarray(P, float)); z = P[:, 2]; h, p = np.interp(z, _g, _hd), np.interp(z, _g, _p); T = np.stack([np.sin(h) * np.cos(p), np.sin(p), np.cos(h) * np.cos(p)], 1); S = np.stack([np.cos(h), 0 * h, -np.sin(h)], 1); U = np.cross(T, S); piv = yc(z) * (1 - LIE(z)) if True else 0; C = np.stack([np.interp(z, _g, _X), np.interp(z, _g, _Y) + piv, np.interp(z, _g, _Z)], 1); Q = C + S * P[:, :1] + U * (P[:, 1:2] - piv[:, None])
    return Q if N is None else (Q, N[:, :1] * S + N[:, 1:2] * U + N[:, 2:3] * T)
class Laid(Creature):
    def _write(s, out, G, *a):
        s.bones = [(n, p, [float(v) for v in lay(h)[0]] if p else h) for n, p, h in s.bones]
        G = [(m, [(*[q.astype(F) for q in lay(P, N)], uv, W, I) for P, N, uv, W, I in L]) for m, L in G]; return Creature._write(s, out, G, *a)
UPS = ('f1', 'f2', 'b4', 'b5', 'b6', 'rattle')
def joints(z, names):
    "which bone moves which slice: joints that lift only take what lies beyond them, so nothing behind is pushed into the ground"
    I = {n: i for i, n in enumerate(names)}; W = np.zeros((len(z), len(names))); od = [n for n, _ in JN]; m = od.index('mid')
    for sg, seq in ((1, od[:m + 1][::-1]), (-1, od[m:])):
        left = ((z >= 0) if sg > 0 else (z < 0)).astype(float)
        for a, b_, c in zip(seq, seq[1:], seq[2:] + [None]):
            back = abs(zj[b_] - zj[a]); fwd = abs(zj[c] - zj[b_]) if c else back; lo, hi = (.12, .8) if b_ in UPS else (.55, .6); t = sst(-min(lo * back, lo * fwd * 1.6), hi * fwd, sg * (z - zj[b_])); W[:, I[a]] += left * (1 - t); left = left * t
        W[:, I[seq[-1]]] += left
    return W
BY = float(yc(0)); BONES = [('root', None, [0, 0, 0]), ('mid', 'root', [0, BY, 0])] + [('f%d' % k, 'f%d' % (k - 1) if k else 'mid', [0, float(yc(zj['f%d' % k])), zj['f%d' % k]]) for k in range(6)] + [('head', 'f5', [0, float(yc(zj['head'])), zj['head']]), ('jaw', 'head', H(0, .026, .496)), ('tongue', 'jaw', H(0, .0275, .552))] + [('b%d' % k, 'b%d' % (k - 1) if k else 'mid', [0, float(yc(zj['b%d' % k])), zj['b%d' % k]]) for k in range(7)] + [('rattle', 'b6', [0, float(yc(zj['rattle'])), zj['rattle']])]
res = (.0011 if PRE else .00062) if R else (.0008 if PRE else .00044)
b = Long('body', res=res, tris=11000 if R else 10500, tex=1.0)
b.helix = (.035 * (1 if R else .8), .15 * (1 if R else .7), None)
b.tube([[0, float(yc(z)), z, a, u] for z, a, u in ROWS], 'mid', k=.004, n=46, flat=2.25)
b.tube([[0, float(yc(z)) + u * .52, z, a * .38, u * .56] for z, a, u in ROWS[1:-1]], 'mid', k=.016, n=40)                     # the keel of the back
fn(b, lambda P: P[:, 1] - (-.0008 - .06 * (1 - LIE(P[:, 2]) * sst(ZR[0] + .02, ZR[0] + .05, P[:, 2]))), [-.08, -.02, ZR[0]], [.08, .02, ZS], op='cut', k=.007 if R else .0055)      # the belly, pressed flat where it lies
# ---- the head: an arrow with a flat crown, jowls full of venom, a square snout
hd = lambda rows, **k: b.tube([H(*q[:3]) + hr(*q[3:]) for q in rows], 'head', **k)
hd([(0, .034, .470, .0165, .0145), (0, .0355, .488, .0235, .0165), (0, .0365, .508, .0265, .0168), (0, .0362, .530, .0215, .0160), (0, .0350, .551, .0168, .0132), (0, .0345, .5625, .0125, .0098)], k=.008 * kh, flat=2.5)
b.ball(H(.0205, .0325, .495), hr(.0145, .0125, .0205), 'head', k=.009 * kh, rot=(0, -.25, 0))                              # the jowl
b.ball(H(.0100, .0475, .500), hr(.0105, .0052, .0190), 'head', k=.007 * kh)                                           # crown, two low swellings
hd([(.0105, .0505, .512, .0045, .0024), (.0165, .0515, .522, .0062, .0026), (.0185, .0508, .533, .0056, .0025), (.0160, .0478, .5465, .0036, .0020), (.0098, .0452, .5605, .0024, .0018)], k=.0030 * kh)       # the shelf over the eye, the sharp ridge to the snout
E, RE = np.array(H(.0186, .0436, .5290)), .0050 * kh; O = unit(V(.88, .10, .42)); b.ball(E - np.asarray(O) * RE * .55, hr(.0062, .0060, .0070), 'head', k=.004 * kh)
_, S_, U_ = lids(b, E, RE, O, ('head', 'head'), wide=1.9, up=.75, low=1.25, t=.0008 * kh, k=.0010 * kh)
b.ball(H(.0162, .0385, .5455), hr(.0030, .0021, .0027), None, k=.0012 * kh, op='cut'); b.ball(H(.0170, .0388, .5452), hr(.0040, .0034, .0022), 'head', k=.001 * kh) if False else None; b.ball(H(.0100, .0400, .5608), hr(.0021, .0015, .0018), None, k=.001 * kh, op='cut')       # heat pit, nostril
# lips and jaw
hd([(.0325 * .95, .0300, .492, .0045, .0040), (.0290, .0312, .510, .0045, .0040), (.0215, .0312, .532, .0042, .0040), (.0150, .0315, .552, .0040, .0040), (.0080, .0320, .5640, .0036, .0036), (0, .0322, .5665, .0036, .0036)], k=.006 * kh)
b.tube([H(*q[:3]) + hr(*q[3:]) for q in ((0, .0240, .478, .0160, .0075), (0, .0225, .498, .0245, .0082), (0, .0225, .520, .0215, .0078), (0, .0235, .545, .0140, .0066), (0, .0245, .5605, .0080, .0050))], 'jaw', k=.006 * kh, flat=2.4)
ZY = np.array([(.490, .0245), (.500, .0268), (.515, .0290), (.530, .0278), (.550, .0276), (.570, .0284)]); T_ = lambda z: .566 - (ZS - z) / kh; ym = lambda z: YH + (np.interp(T_(z), ZY[:, 0], ZY[:, 1]) - .034) * kh
def rim(P): t = T_(P[:, 2]); return np.interp(t, [.47, .498, .512, .532, .552, .562, .567, .60], [.031, .0315, .0285, .0215, .0155, .0100, 0., -.03]) - np.abs(P[:, 0]) / kh          # how far inside the lips, in the head's own metres
def slit(P): r = rim(P); g = np.maximum(res * 1.55, (.0008 + .0032 * sst(.0035, .010, r) * sst(.498, .508, T_(P[:, 2]))) * kh); return np.maximum(np.abs(P[:, 1] - ym(P[:, 2])) - g, (.4955 - T_(P[:, 2])) * kh)
fn(b, slit, H(-.05, .012, .490), H(.05, .044, .580), op='cut', k=res * 1.2)
head = lambda P: sst(.474, .492, T_(P[:, 2])); near = lambda P: np.abs(P[:, 1] - ym(P[:, 2]))
b.shape_noise = lambda P: (.0005 * kh * fbm(P, 30, 2, 3) * (1 - head(P)) + .0007 * kh * bumps(np.abs(P), 210 / kh, 3, .5, .7) * head(P) * sst(.036, .042, .034 + (P[:, 1] - YH) / kh) * sst(.548, .53, T_(P[:, 2]))) * sst(.002 * kh, .004 * kh, near(P) + .1 * (T_(P[:, 2]) < .485))
LAT = lattice(yc, ZR, (RS + RU) / 2 * 1.03, NS, 1.32, 1.72); nv = lambda P: (P[:, 2] - ZR[0]) * NS / (2 * np.pi * np.interp(P[:, 2], ZR, RS)) / 1.32
belly = lambda th: sst(2.18, 2.30, np.abs(th))
def scutes(P): v = np.interp(P[:, 2], _zz, _cum); f = v - np.floor(v); return .15 + .9 * (1 - f) * sst(0, .06, f) + .1
_zz = np.linspace(ZR[0], ZR[-1], 3000); _cum = np.concatenate([[0], np.cumsum((_zz[1] - _zz[0]) / (2 * np.pi * np.interp(_zz, ZR, (RS + RU) / 2) / NS * 1.45))])[:-1]
def headscale(P): d1, d2, w = cells(np.stack([np.abs(P[:, 0]), P[:, 1], P[:, 2] * .8], 1), (330 if R else 330) / kh, 6); return d1, d2, w
def fine(P, N):
    h, i, s, t, zc, tc, th = LAT(P); q = np.interp(P[:, 2], ZR, RS) / .03; keel = sst(.20, .04, np.abs(t)) * sst(.05, .3, s) * sst(1.05, .75, s); bl = belly(th); hd_ = head(P); body = (h * .00085 + keel * .00042 * (1 if R else 1.25)) * (1 - bl) + scutes(P) * .0006 * bl; d1, d2, w = headscale(P)
    lab = sst(.0075, .0045, near(P) / kh) * hd_; pl = np.abs(np.mod(T_(P[:, 2]) * 210, 1) - .5) * 2; hs = (sst(.02, .26, d2 - d1) * .00042 + .0001 * (1 - d1)) * (1 - lab) + lab * sst(1., .82, pl) * .00042; return (body * q * (1 - hd_) + hs * kh * hd_)
b.detail = fine
def bind(P, names):
    W = joints(P[:, 2].astype(float), names); I = {n: i for i, n in enumerate(names)}; j = (P[:, 1] < ym(P[:, 2])) * sst(.488, .503, T_(P[:, 2])); h = W[:, I['head']] * j; W[:, I['head']] -= h; W[:, I['jaw']] += h; return W
b.wmat = bind; b.keep = lambda v: head(v) * .85
def pattern(z, th, P):
    a = np.abs(th); col = np.tile(C['ground'], (len(z), 1)); n = noise(np.stack([th * 3, z * 0, z * 60], 1), 1.6, 3)
    if R:
        per = .0835; ph = np.modf((z + 1.0) / per)[0]; dx = np.abs(ph - .5) * 2; dy = a / 1.30; d = dx * .92 + dy; top = sst(1.55, 1.35, a)
        col = mix(col, C['ground'] * .86, sst(.0, .5, n)); col = mix(col, C['pale'], (d < 1.17) * top * .95); col = mix(col, C['dark'], (d < .98) * top * 1.); col = mix(col, C['blot'], (d < .74) * top); col = mix(col, C['ground'] * .92, (d < .30) * top * .75)
        lat = np.sqrt((np.minimum(ph, 1 - ph) * 2 / .30) ** 2 + ((a - 1.68) / .27) ** 2); col = mix(col, C['blot'], (lat < 1) * .75); col = mix(col, C['dark'], (lat < .5) * .5)
        tb = np.clip((z + .578) / .0155, 0, 99); bl = z < -.578 + .0155 * 7; col = np.where((bl & (np.mod(np.floor(tb), 2) == 0))[:, None], hexc('#1b1613'), np.where(bl[:, None], hexc('#ded8c8'), col))
    else:
        per = .058; ph = np.modf((z + 1.0) / per)[0]; sd = np.modf((z + 1.0) / per + .5)[0]; d = np.sqrt(((ph - .5) / .27) ** 2 + ((th + .16 * np.sin(z * 170)) / .82) ** 2) + .16 * n; col = mix(col, C['pale'], sst(1.75, 1.25, d) * .6); col = mix(col, C['blot'], sst(1.06, .92, d) * .85); col = mix(col, C['dark'], sst(1.06, .95, d) * sst(.70, .82, d) * .55)
        l = np.sqrt(((sd - .5) / .20) ** 2 + ((a - 1.45) / .32) ** 2) + .2 * n; col = mix(col, C['blot'], sst(1.05, .8, l) * .7); col = mix(col, C['dark'], sst(-.262, -.30, z) * .8)
    return col
def paint(c):
    h, i, s, t, zc, tc, th = LAT(c.P); hd_ = head(c.P); x, y, zt = c.ax / kh, .034 + (c.y - YH) / kh, T_(c.z); col = pattern(zc, tc, c.P); bl = sst(1.95, 2.2, np.abs(th)); sp = sst(.15, .5, noise(c.P, 120, 4)); col = mix(col, mix(C['belly'], C['ground'], sp * .35), bl)
    col = col * (.86 + .22 * s + .12 * (i - .5) + .10 * sst(.15, .05, np.abs(t)))[:, None] * (1 - .30 * sst(.35, .1, h) * (1 - bl))[:, None]
    # the head
    d1, d2, w = headscale(c.P); hc = mix(C['head'], C['ground'], w * .7); hc = mix(hc, C['blot'] if R else C['blot'], sst(.05, .4, fbm(c.P, 60 / kh, 2, 5)) * .45); hc = mix(hc, C['belly'], sst(.0335, .0290, y) * .9 + .0); e = np.array([.0186, .0436, .5290])
    if R:
        ln = lambda p, q, r: sst(r, r * .55, np.abs((y - p[1]) - (zt - p[0]) * (q[1] - p[1]) / (q[0] - p[0]))) * sst(min(p[0], q[0]) - .003, min(p[0], q[0]), zt) * sst(max(p[0], q[0]) + .003, max(p[0], q[0]), zt) * (x > .008)
        hc = mix(hc, C['dark'], ln((.532, .0410), (.497, .0330), .0052) * .8); hc = mix(hc, C['pale'], ln((.534, .0375), (.507, .0290), .0014) * .95); hc = mix(hc, C['pale'], ln((.522, .0482), (.488, .0405), .0013) * .9)
    else: hc = mix(hc, C['dark'], sst(.0042, .002, np.abs(y - .0405 + (.529 - zt) * .22)) * sst(.530, .52, zt) * (x > .012) * .65)
    er = np.linalg.norm(np.stack([x, y, zt], 1) - e, axis=1); hc = mix(hc, C['dark'], sst(.0072, .0056, er) * .7); pit = np.linalg.norm(np.stack([x, y, zt], 1) - V(.0162, .0385, .5455), axis=1); hc = mix(hc, hexc('#17100c'), sst(.0036, .0024, pit)); nos = np.linalg.norm(np.stack([x, y, zt], 1) - V(.0100, .0400, .5608), axis=1); hc = mix(hc, hexc('#17100c'), sst(.0026, .0017, nos))
    r = rim(c.P); ins = sst(.0022, .0042, r) * sst(.0062, .0050, near(c.P) / kh) * (c.ao < .5) * (zt > .494); hc = mix(hc, hexc('#d9a09a'), ins); hc = hc * (.90 + .16 * sst(.0, .25, d2 - d1))[:, None]
    col = mix(col, hc, hd_); return col * (1 + .26 * (swatch('skin', c.P[:, 0] * 30 + c.y * 14, c.z * 22) - .55))[:, None]
b.paint = paint
e = Body('eye', mat='eye', res=RE / (9 if PRE else 16), tris=500, tex=3.5 if R else 2.5); e.ball(E.tolist(), RE, 'head'); e.veins = False
def eye(c):
    d = unit(np.stack([c.ax, c.y, c.z], 1) - E); a, u, f = d @ S_, d @ U_, d @ np.asarray(O); q = np.sqrt(a * a + u * u); th = np.arctan2(u, a); fib = noise(np.stack([th * 9, q * 3, th * 0], 1), 2, 1); col = mix(C['iris'], C['iris'] * V(.55, .45, .4), sst(-.1, .6, fib + .5 * sst(.4, .8, q))); col = mix(col, C['iris'] * 1.25, sst(.45, .2, q) * .6); col = mix(col, hexc('#140d08'), sst(.72, .88, q)); return mix(col, hexc('#050403'), np.maximum(sst(1.15, .85, (np.abs(a) / .12) ** 1.6 + (np.abs(u) / .70) ** 2), (f < 0) * 1.))
e.paint = eye
parts = [b, e]
tg = Body('tongue', mat='wet', res=.0005 * kh * (1.25 if PRE else 1), tris=420, tex=.8); tg.tube([H(0, .0276, .472) + hr(.0016, .0009), H(0, .0276, .512) + hr(.0016, .0009), H(0, .0276, .538) + hr(.0013, .0009)], 'tongue', k=.001); tg.tube([H(0, .0276, .536) + hr(.0011, .0009), H(.0012, .0276, .546) + hr(.0009, .0008), H(.0036, .0272, .5575) + hr(.0007, .0007)], 'tongue', k=.0006); tg.paint = lambda c: np.tile(hexc('#231018') if R else hexc('#3a1a20'), (len(c.P), 1)); tg.veins = False
fg = Body('fangs', mat='horn', res=.00034 * kh, tris=300, tex=.8); fg.tube([H(.0078, .0312, .5520) + hr(.0017), H(.0080, .0290, .5490) + hr(.0013), H(.0080, .0272, .5420) + hr(.0009), H(.0078, .0266, .5350) + hr(.0004)], 'head', k=.0005); fg.paint = hexc('#efe6d0'); fg.veins = False; parts += [tg, fg]
if R:      # the rattle: ten loose rings of horn, each two-lobed, held upright
    rt = Body('rattle', mat='horn', res=.0008 if PRE else .00042, tris=2600, tex=1.4); y0 = float(yc(-.578))
    for k in range(10):
        q = 1 - .045 * k; z = -.5815 - .0083 * k; rt.ball([0, y0 + .0030 * q, z], [.0072 * q, .0078 * q, .0050], 'rattle', k=.0010); rt.ball([0, y0 - .0032 * q, z], [.0070 * q, .0076 * q, .0050], 'rattle', k=.0022)
        rt.tube([[0, y0 + .006 * q, z - .0042, .0040 * q], [0, y0 - .006 * q, z - .0042, .0040 * q]], 'rattle', k=.0008)
    rt.tube([[.0092, y0, -.577, .0011], [.0070, y0 - .0002, -.62, .0011], [.0052, y0, -.664, .0010]], None, op='cut', k=.0016); rt.detail = lambda P, N: .00022 * np.sin(P[:, 2] * 5200 + 2 * noise(P, 300)) + .0002 * fbm(P, 700, 2)
    def rp(c): f = np.mod((-.5815 - c.z) / .0083 + .5, 1); col = mix(hexc('#c9ad7c'), hexc('#8a6a42'), sst(.45, .15, np.abs(f - .5) * 2 * 0 + f)); col = mix(col, hexc('#4a3522'), sst(.12, .0, np.minimum(f, 1 - f)) * .75); return col * (.92 + .22 * fbm(c.P * V(1, 1, .3), 420, 2, 3))[:, None]
    rt.paint = rp; rt.veins = lambda c: curse_veins(c.P, 40) * .5; parts.append(rt)
else:      # one long horn of a scale over each eye
    hn = Body('horns', mat='horn', res=.0006 if PRE else .0003, tris=800, tex=1.2); hn.tube([H(.0165, .0490, .5265) + hr(.0040, .0036), H(.0180, .0560, .5265) + hr(.0034, .0030), H(.0200, .0665, .5240) + hr(.0025, .0022), H(.0215, .0770, .5185) + hr(.0013, .0012), H(.0218, .0820, .5150) + hr(.0004, .0004)], 'head', k=.001); hn.ball(H(.0168, .0500, .5262), hr(.0056, .0026, .0062), 'head', k=.002)
    hn.detail = lambda P, N: .00012 * np.sin(np.arctan2(P[:, 0] - E[0], P[:, 2] - E[2]) * 14) + .00010 * np.sin(P[:, 1] * 3600); hn.paint = lambda c: mix(mix(C['head'], C['blot'], .35), C['pale'], sst(.052, .080, .034 + (c.y - YH) / kh))* (.92 + .16 * noise(c.P * V(1, .2, 1), 900))[:, None]; hn.veins = False; parts.append(hn)
Laid(KIND, 'mesas' if R else 'desert', 'Rattlesnake' if R else 'Sand viper', BONES, atlas=1024, vein=20 if R else 30).add(*parts).bake(OUT, preview=PRE)
