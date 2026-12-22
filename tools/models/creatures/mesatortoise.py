"Old Shellback, the mesa tortoise: a tortoise as old as the mesas, its shell a banded red-rock mesa with a desert garden on top."
from shellkit import *
KIND, OUT, PRE = sys.argv[1], sys.argv[2], '--preview' in sys.argv
RES = .0047 if not PRE else .0085
BONES = [('root', None, [0, 0, 0]), ('body', 'root', [0, .75, 0]), ('neck0', 'body', [0, .62, .8]), ('neck1', 'neck0', [0, .70, 1.0]), ('head', 'neck1', [0, .78, 1.16]), ('jaw', 'head', [0, .745, 1.215]), ('tail', 'body', [0, .5, -.92]),
         ('l_fu', 'body', [.52, .6, .58]), ('l_fl', 'l_fu', [.62, .36, .66]), ('l_ff', 'l_fl', [.64, .08, .70]), ('l_bu', 'body', [.5, .58, -.6]), ('l_bl', 'l_bu', [.58, .34, -.66]), ('l_bf', 'l_bl', [.6, .08, -.70])]
A_, B_ = .80, 1.00
# ------------------------------------------------------------------------------- the shell that is a mesa
PY = [.38, .43, .47, .50, .55, .570, .59, .66, .73, .79, .835, .845, .885, .925, .933, .965, .972, 1.030, 1.036, 1.066, 1.073, 1.105, 1.112, 1.150, 1.156, 1.222, 1.228, 1.296, 1.318, 1.34]
PR = [.84, .97, 1.030, 1.05, 1.052, 1.025, 1.012, 1.00, .965, .915, .868, .853, .810, .765, .742, .740, .752, .748, .775, .772, .708, .668, .652, .650, .664, .655, .692, .688, .665, .60]
def rho(P): x, z = np.abs(P[:, 0]) / A_, np.abs(P[:, 2]) / B_; return (x ** 2.35 + z ** 2.35 + 1e-12) ** (1 / 2.35)
def around(P): th = np.arctan2(P[:, 0] / A_, P[:, 2] / B_); return th                       # 0 = front, +-pi = back
def circ(P, f, seed): th = around(P); return np.stack([np.sin(th) * f, np.cos(th) * f, np.full(len(P), seed * 7.7)], 1)
def lift(P): th = around(P); c = np.cos(th); return .115 * sst(.80, .985, c) + .075 * sst(-.86, -.99, c) + .038 * np.exp(-((np.abs(th) - .72) / .26) ** 2) + .030 * np.exp(-((np.abs(th) - 2.45) / .28) ** 2)      # the rim arches over the neck, tail and legs
def radius(P, y):
    cl = circ(P, 1.7, 1); hi = sst(.84, .93, y); g = noise(cl + np.stack([y * 0, y * 0, y * .8], 1), 1.0, 1); bay = np.abs(noise(cl, 1.55, 2)); but = .055 * (1 - 2.1 * np.minimum(bay, .5)) + .030 * g
    fl = np.abs(noise(circ(P, 6.5, 2) + np.stack([0 * y, 0 * y, y * 1.6], 1), 1.0, 5)); r = np.interp(y, PY, PR) + hi * (but + .018 * (1 - 2.4 * np.minimum(fl, .42))); return r
def topy(P):
    x, z = P[:, 0], P[:, 2]; q = z * .9 + x * .35 + .10 * noise(P * V(1, 0, 1), 4.0, 3); lo = sst(.30, .345, q); lo2 = sst(-.44, -.48, z * .9 - x * .5 + .08 * noise(P * V(1, 0, 1), 5.0, 8)); return 1.318 - .105 * lo - .072 * lo2 + .014 * fbm(P * V(1, 0, 1), 5, 3, 6)
def dip(P): return P[:, 1] + .010 * noise(P, 2.1, 12) + .012 * P[:, 2] * sst(.9, 1.1, P[:, 1])
def shellf(P):
    lf = lift(P) * sst(.80, .52, P[:, 1]); y = dip(P) - lf; e = .004; R0 = radius(P, y); sl = (radius(P, y + e) - R0) / e * .85; d = (rho(P) - R0) * .86 / np.sqrt(1 + np.minimum(sl * sl, 60)); t = P[:, 1] - topy(P); u = (.40 + lift(P) - .06 * sst(.9, .3, rho(P))) - P[:, 1]; return smax(smax(d, t, .022), u, .05)
s = Body('shell', res=RES, sym=False, tris=13400, tex=1.0)
fn(s, shellf, [-.90, .28, -1.12], [.90, 1.40, 1.12], 'body', k=.01)
# the shell's plates below the cliffs: big bossed scutes with rings of growth, then the rim's own row
def plates(P):
    th = around(P); y = dip(P) - lift(P) * sst(.80, .52, P[:, 1]); a = np.abs(th) / np.pi; m = sst(.835, .80, y)
    u = a * 11.0; mu = np.abs(u - np.floor(u) - .5); v = (y - .52) / .055; em = np.minimum((.5 - mu) * .27, .5); rim = sst(.572, .556, y)                          # marginals
    k = a * 4.6 + .18; ku = k - np.floor(k) - .5; vv = (y - .70) / .128; dc = np.maximum(np.maximum(np.abs(ku) / .5, np.abs(vv)), (np.abs(ku) / .5 * .62 + np.abs(vv) * .62)); ec = 1 - dc                                             # costals: 0 on the seam, 1 in the middle
    return y, rim, em, ec, m, np.floor(u), np.floor(k) + 20
def sshape(P):
    y, rim, em, ec, m, i1, i2 = plates(P); out = sst(.84, .80, y) * sst(.44, .48, y); cost = out * (1 - rim); d = rim * out * (-.020 * sst(.030, .0, em) + .010 * sst(0, .25, em)); d += cost * (-.026 * sst(.075, .0, ec) + .046 * sst(.0, 1.0, ec) ** 1.1 + .0045 * np.sin(np.clip(ec, 0, 1) * 40 + .55 * noise(P, 5)))
    hi = sst(.84, .88, y) * sst(1.36, 1.30, P[:, 1]); c1, c2, w = cells(P * V(1, .62, 1), 7.5, 4); crack = sst(.10, .0, c2 - c1); wall = 1 - sst(.55, .9, np.abs(P[:, 1] - topy(P)) < .02); tp = sst(-.030, -.012, P[:, 1] - topy(P)); d += hi * (1 - .8 * tp) * (-.016 * crack + .010 * (w - .5))
    # broken rubble on the slopes between the cliffs
    tal = np.maximum(sst(.845, .86, y) * sst(.945, .92, y), sst(1.070, 1.08, y) * sst(1.118, 1.10, y)); r1, r2, rw = cells(P, 19, 9); q1, q2, qw = cells(P, 38, 2); d += tal * (.026 * sst(.55, .1, r1) * (.4 + rw) + .009 * sst(.5, .1, q1)) * sst(-.5, .1, noise(P, 3, 7) + .2)
    bed = hi * (1 - tal) * .0042 * np.sin(y * 330 + 2 * noise(P, 5)) * (P[:, 1] < topy(P) - .015); return d + bed + .010 * hi * fbm(P, 9, 3, 1) + .003 * fbm(P, 14, 2, 4)
s.shape_noise = sshape
s.detail = lambda P, N: .0020 * fbm(P * V(1, 3.2, 1), 30, 2, 2) - .0020 * sst(.07, .0, (lambda c: c[1] - c[0])(cells(P, 17, 3))) * sst(.8, .9, P[:, 1])
# ------------------------------------------------------------------------------- the old animal inside
b = Body('hide', res=RES, tris=12000, tex=1.15)
b.ball([0, .60, 0], [.60, .20, .82], 'body', k=.02)
b.tube([[0, .60, .55, .25, .19], [0, .605, .75, .185, .175], [0, .635, .90, .150, .160], [0, .685, 1.02, .122, .138], [0, .745, 1.12, .112, .122], [0, .785, 1.19, .108, .108]], [('body', 0), ('neck0', .28), ('neck1', .62), ('head', .92)], k=.07)
b.tube([[0, .50, .72, .11, .05], [0, .52, .88, .085, .05], [0, .575, 1.02, .06, .045], [0, .655, 1.14, .045, .035]], [('body', 0), ('neck0', .2), ('neck1', .6)], k=.07)       # the hanging throat
for a in (.32, .62): b.tube([[.13 * np.cos(a), .60 + .10 * np.sin(a), .70, .03], [.10 * np.cos(a), .66 + .09 * np.sin(a), .95, .024], [.085 * np.cos(a), .77 + .05 * np.sin(a), 1.14, .015]], [('neck0', 0), ('neck1', .5)], k=.045)
# the skull: broad and blunt, flat on top, a bulge for the jaw muscle behind the eye
b.tube([[0, .800, 1.13, .112, .098], [0, .815, 1.21, .131, .100], [0, .818, 1.29, .122, .096], [0, .806, 1.37, .096, .088], [0, .790, 1.425, .066, .070], [0, .782, 1.448, .040, .046]], 'head', k=.05, flat=2.35)
b.ball([.092, .785, 1.205], [.050, .068, .085], 'head', k=.05); b.tube([[.060, .905, 1.20, .022], [.082, .890, 1.29, .026], [.066, .860, 1.38, .018]], 'head', k=.035)
b.tube([[0, .698, 1.17, .098, .050], [0, .690, 1.27, .094, .045], [0, .695, 1.35, .072, .036], [0, .708, 1.41, .040, .024]], 'jaw', k=.028)                              # lower jaw
b.ball([.045, .655, 1.17], [.05, .035, .08], 'jaw', k=.05)
MY = smooth([1.16, 1.23, 1.30, 1.38, 1.44, 1.50], [.765, .757, .740, .735, .728, .715])
def gap(P): return np.maximum(np.abs(P[:, 1] - MY(P[:, 2])) - max(.0040, RES * .95), 1.205 + .05 * sst(.09, .05, P[:, 0]) - P[:, 2])
fn(b, gap, [-.02, .69, 1.19], [.16, .79, 1.52], 'head', k=.004, op='cut')
pr = Probe(b, .012); _p, _n = pr.hit([1, .828, 1.325], [-1, 0, 0]); EO = unit(np.array([.90, .10, .42])); EY = _p - EO * .018; print('eye', _p, _n)
b.ball(EY + EO * .022, [.040, .032, .040], 'head', k=.012, op='cut')
lid = lambda q, r: [*(EY + unit(np.cross([0, 1., 0], EO)) * -q[0] + V(0, q[1], 0) + EO * q[2]), r]
b.tube([lid(q, r) for q, r in (((.046, -.004, .004), .0080), ((.028, .018, .022), .0115), ((0, .026, .029), .0135), ((-.028, .018, .022), .0115), ((-.046, -.006, .002), .0080))], 'head', k=.008)
b.tube([lid(q, r) for q, r in (((.046, -.006, .004), .0070), ((.026, -.022, .020), .0095), ((0, -.028, .025), .0105), ((-.026, -.022, .020), .0095), ((-.046, -.008, .002), .0070))], 'head', k=.008)
b.tube([lid(q, r) for q, r in (((.050, -.030, .002), .007), ((.012, -.052, .016), .010), ((-.040, -.040, .008), .008))], 'head', k=.012)
b.ball([.020, .806, 1.470], [.010, .008, .018], 'head', k=.006, op='cut', rot=(0, .3, 0))
# legs like pillars: the fore pair flattened and turned in, the hind pair round
b.tube([[.38, .58, .48, .15, .17], [.49, .52, .57, .145, .165], [.585, .42, .640, .142, .156], [.63, .33, .665, .132, .140], [.642, .20, .685, .130, .132], [.645, .10, .70, .142, .146], [.645, .035, .715, .148, .160]], [('body', 0), ('l_fu', .14), ('l_fl', .47), ('l_ff', .80)], k=.06)
b.tube([[.36, .56, -.48, .15, .18], [.46, .51, -.575, .145, .165], [.55, .41, -.645, .143, .155], [.59, .32, -.67, .136, .142], [.60, .20, -.69, .132, .134], [.602, .10, -.70, .146, .148], [.602, .035, -.70, .154, .156]], [('body', 0), ('l_bu', .14), ('l_bl', .47), ('l_bf', .80)], k=.06)
b.ball([.66, .42, .60], [.06, .10, .10], 'l_fl', k=.05); b.ball([.60, .38, -.54], [.07, .10, .07], 'l_bl', k=.05)
for (x, z, bn, n, a0) in ((.645, .715, 'l_ff', 5, .10), (.602, -.70, 'l_bf', 4, .25)):
    for i in range(n): a = a0 + (i - (n - 1) / 2) * .44; b.ball([x + np.sin(a) * .125, .045, z + np.cos(a) * .130], [.036, .040, .042], bn, k=.022)
b.tube([[0, .56, -.80, .10, .09], [0, .50, -.95, .070, .065], [0, .42, -1.05, .042, .042], [0, .335, -1.09, .014, .016]], [('body', 0), ('tail', .35)], k=.05)
fn(b, lambda P: P[:, 1] - .002, [-1, -.4, -1.4], [1, .002, 1.4], None, op='cut', k=.012)
leg = lambda P: sst(.56, .46, P[:, 1]) * sst(.34, .42, np.abs(P[:, 0]))
LX = lambda P: np.where(P[:, 2] > 0, .64, .60)
def wr(P):                                                                                # folds: rings round the neck and limbs, deep and uneven
    x, y, z = np.abs(P[:, 0]), P[:, 1], P[:, 2]; nk = sst(.62, .72, z) * sst(1.19, 1.10, z) * (x < .3) * sst(.42, .50, y); q = z * .86 + y * .5; f = np.abs(np.sin(q * 62 + 2.4 * noise(P * V(1.4, .6, .6), 7))); a = nk * (-.013 * sst(.38, .0, f) + .003); f2 = np.abs(np.sin((y * 1.0) * 46 + 2.6 * noise(P, 6))); lg = leg(P); a += lg * (-.010 * sst(.32, .0, f2)) * sst(.42, .28, np.abs(y - .33) * 1.2) * .8; return a
b.shape_noise = lambda P: wr(P) + .007 * fbm(P, 6, 3, 2) + .0022 * noise(P, 28)
def hidecells(P): c1, c2, w = cells(P + .004 * np.stack([noise(P, 30, i) for i in range(3)], 1), 46, 1); return c1, c2 - c1, w
headm = lambda P: sst(1.10, 1.17, P[:, 2]) * sst(.68, .74, P[:, 1])
def hdet(P, N):
    c1, e, w = hidecells(P); H = headm(P); k1, k2, kw = cells(P, 24, 5); return .0032 * (sst(.0, .22, e) - 1) * (1 - H) + .0042 * (sst(.0, .16, k2 - k1) - 1) * H + .0006 * noise(P, 80)
b.detail = hdet
front = lambda P: np.where(P[:, 2] > 0, sst(-.02, .08, P[:, 2] - .66), sst(-.10, .10, np.abs(P[:, 0]) - .58))
b.coats = [Coat(lambda P, N: np.tile(V(0, -1, .05), (len(P), 1)), lambda P: (.060 * (.8 + .5 * sst(.1, .4, P[:, 1])), .054), kind='scale', height=.0095, cover=2.4, seed=5, where=lambda P: (leg(P) * sst(.10, .16, P[:, 1]) * (.12 + .88 * front(P)) > .30).astype(float))]
b.keep = lambda v: np.maximum(sst(1.12, 1.2, v[:, 2]) * .85, .25 * sst(.7, .9, v[:, 2]))
C = {k: hexc(v) for k, v in dict(rust='#a8482a', orange='#cc7540', cream='#e2bd8c', dark='#6b2b1e', plum='#84423a', soil='#bd8a58', grass='#8c8d4c', varnish='#3e221c', horn='#9a6a40', horn2='#5a3220', skin='#7d6b58', skin2='#4c4036', skin3='#a8957a', beak='#4a3c2e', pink='#8a5a50').items()}
LAY = [(.80, 'orange'), (.86, 'rust'), (.905, 'plum'), (.93, 'dark'), (.95, 'orange'), (.985, 'cream'), (1.00, 'rust'), (1.03, 'orange'), (1.05, 'cream'), (1.068, 'dark'), (1.09, 'rust'), (1.125, 'orange'), (1.14, 'plum'), (1.165, 'cream'), (1.185, 'orange'), (1.21, 'rust'), (1.232, 'dark'), (1.25, 'orange'), (1.29, 'cream'), (1.33, 'orange')]
def spaint(c):
    P = c.P; y, rim, em, ec, m, i1, i2 = plates(P); up = c.N[:, 1]; yl = y + .006 * noise(P, 9, 3) + .004 * noise(P * V(1, 5, 1), 20); L = np.array([l[0] for l in LAY]); K = np.stack([C[l[1]] for l in LAY]); i = np.clip(np.searchsorted(L, yl) - 1, 0, len(L) - 2); t = sst(.55, 1.0, (yl - L[i]) / (L[i + 1] - L[i])); col = mix(K[i], K[i + 1], t)
    col = col * (1 + .13 * np.sin(yl * 420 + 3 * noise(P, 6)))[:, None]; vs = noise(np.stack([P[:, 0] * 22, P[:, 1] * 2.2, P[:, 2] * 22], 1), 1, 6); steep = sst(.55, .15, np.abs(up)); col = mix(col, C['varnish'], sst(.18, .6, vs) * steep * .55); col = mix(col, C['cream'], sst(.35, .7, -vs) * steep * .35)
    col = mix(col, C['soil'], sst(.50, .85, up) * sst(.84, .90, P[:, 1]) * .75)
    pal = np.stack([C['horn'], C['rust'] * .95, C['orange'] * .85]); w = np.mod(np.where(rim > .5, i1 * .618, i2 * .37 + .2 * (P[:, 0] > 0)), 1); pc = mix(C['horn'], C['rust'], w); rings = .5 + .5 * np.sin(np.clip(ec, 0, 1) * 40 + .55 * noise(P, 5)); pc = mix(pc, C['horn2'], rings * .45 * (1 - rim)); pc = mix(pc, C['cream'] * .92, sst(.45, .95, ec) * .55 * (1 - rim)); pc = mix(pc, C['horn2'], np.where(rim > .5, sst(.05, .0, em), sst(.10, .02, ec)) * .85); pc = mix(pc, C['orange'], (rim > .5) * sst(.1, .3, em) * .4)
    col = mix(col, pc, m); under = sst(.0, -.5, up) * sst(.56, .48, P[:, 1]); col = mix(col, C['soil'] * .8, under * .6)
    tp = sst(.70, .92, up) * (P[:, 1] > topy(P) - .05); g = fbm(P * V(1, 0, 1), 5.5, 4, 11); col = mix(col, C['soil'] * (1 + .15 * noise(P, 30))[:, None], tp * .85); col = mix(col, C['grass'], tp * sst(-.02, .28, g) * .85); led = sst(.75, .95, up) * (P[:, 1] < topy(P) - .05) * (P[:, 1] > .85); col = mix(col, C['grass'] * .9, led * sst(.05, .3, g) * .6)
    c1, c2, _ = cells(P * V(1, .62, 1), 7.5, 4); col = mix(col, C['varnish'], sst(.07, .0, c2 - c1) * sst(.86, .9, P[:, 1]) * (1 - tp) ** 2 * .6)
    st = swatch('bark', P[:, 1] * 2.5 + .7 * c.x, (P[:, 0] + P[:, 2]) * 1.4); return col * (.84 + .22 * st + .10 * fbm(P, 18, 3, 1))[:, None]
s.paint = spaint; s.veins = lambda c: curse_veins(c.P, 3) * .9
s.coats = [Coat(lambda P, N: np.stack([noise(P, 40, 1), 0 * P[:, 0], noise(P, 40, 2)], 1) + V(0, 0, .2), lambda P: (.050, .010), height=.0025, cover=1.2, seed=3, where=lambda P: ((P[:, 1] > topy(P) - .012) & (fbm(P * V(1, 0, 1), 5.5, 4, 11) > .05)).astype(float), tufts=310, tuft=lambda P: ((P[:, 1] > topy(P) - .012) * 1.0, 1.25, 1.05))]
def hpaint(c):
    P = c.P; c1, e, w = hidecells(P); g = fbm(P, 5, 4, 2); H = headm(P); col = mix(C['skin'], C['skin2'], sst(-.1, .5, g) * .7); col = mix(col, C['skin3'], sst(-.1, -.6, c.N[:, 1]) * .35 + .28 * sst(.0, .5, noise(P, 3, 5))); col = col * (.86 + .28 * w)[:, None] * (1 - H * .0)[:, None]
    k1, k2, kw = cells(P, 24, 5); col = mix(col, mix(C['skin3'], C['skin'], kw), H * .55); col = mix(col, C['skin2'] * .7, H * sst(.10, .0, k2 - k1) * .8); col = mix(col, C['skin2'] * .75, sst(.12, .0, e) * (1 - H) * .6)
    sc = c.hair; plate = mix(C['skin2'] * 1.15, C['skin3'], sst(.1, .9, c.s) * .6 + .3 * (c.id - .5)); col = mix(col, plate, sc * .85); col = mix(col, C['soil'], sst(.16, .02, P[:, 1]) * .55)
    fold = wr(P); col = mix(col, C['skin2'] * .65, sst(-.002, -.010, fold) * .6); de = np.linalg.norm(np.stack([c.ax, c.y, c.z], 1) - EY, axis=1); col = mix(col, C['skin2'] * .7, sst(.060, .032, de) * .7)
    ins = (P[:, 2] > 1.2) * sst(.010, .003, np.abs(P[:, 1] - MY(P[:, 2]))) ; col = mix(col, C['pink'] * .6, ins * .8); bk = sst(1.375, 1.40, P[:, 2] + .25 * np.abs(P[:, 1] - .74) * 0 + .10 * sst(.80, .74, P[:, 1]) * .3) * sst(.800, .785, P[:, 1]); bk = np.maximum(bk, sst(1.23, 1.26, P[:, 2]) * sst(.024, .016, np.abs(P[:, 1] - MY(P[:, 2])))); col = mix(col, C['beak'] * (1 + .35 * noise(P * V(1, .2, 1), 60))[:, None], bk)
    ty = np.linalg.norm((np.stack([c.ax, c.y, c.z], 1) - V(.12, .785, 1.165)) * V(.5, 1, 1), axis=1); col = mix(col, C['skin2'], sst(.030, .022, np.abs(ty)) * .5)
    st = swatch('skin', P[:, 2] * 3 + c.x, P[:, 1] * 3); return col * (.86 + .22 * st)[:, None]
b.paint = hpaint; b.veins = lambda c: curse_veins(c.P, 4)
def wmat(P, names):
    ops, b.wmat = b.wmat, None; W = b.weights(P, names=names); b.wmat = ops; ix = {n: i for i, n in enumerate(names)}; y, z = P[:, 1], P[:, 2]; f = (np.abs(P[:, 0]) < .25) & (z > 1.0); j = np.where(z > 1.20, (y < MY(z)).astype(float) * sst(1.18, 1.25, z), 0); low = sst(1.08, 1.25, z) * sst(.735, .66, y); j = np.maximum(j, low) * f; tot = W[:, ix['head']] + W[:, ix['jaw']]; hj = sst(1.10, 1.20, z) * f; W[:, ix['jaw']] = 0; W[:, ix['head']] = tot; W = W * (1 - hj)[:, None]; W[:, ix['head']] += hj; W = W * (1 - j)[:, None]; W[:, ix['jaw']] += j; return W / W.sum(1, keepdims=True)
b.wmat = wmat
# the plate under its belly
pl = Body('plastron', mat='horn', res=RES * 1.2, tris=900, tex=.5); pl.tube([[0, .425, -.80, .30, .035], [0, .395, -.60, .42, .045], [0, .380, 0, .56, .050], [0, .395, .55, .44, .045], [0, .425, .80, .28, .035]], 'body', k=.01, flat=3); pl.ball([.60, .47, 0], [.14, .10, .34], 'body', k=.05); pl.detail = lambda P, N: -.006 * sst(.012, .0, np.minimum(np.abs(P[:, 0]), np.abs(np.mod(P[:, 2] + .15, .3) - .15))); pl.paint = lambda c: mix(C['horn'], C['cream'], .35 + .4 * noise(c.P * V(1, 1, .4), 9)) * .85
# eye, beak, nails
e = Body('eye', mat='eye', res=.0018 if not PRE else .003, tris=600, tex=2.6); e.ball(EY, .0345, 'head'); e.veins = False
def eye(c):
    d = unit(np.stack([c.ax, c.y, c.z], 1) - EY); s_ = unit(np.cross(V(0, 1, 0), EO)); a, u = d @ s_, d @ np.cross(EO, s_); r = np.sqrt(a * a + u * u); col = mix(hexc('#3a2210'), hexc('#7e5020'), sst(-.3, .6, noise(np.stack([np.arctan2(u, a) * 4, r * 2, r * 0], 1), 3))); col = mix(hexc('#070504'), col, sst(.30, .38, r)); return mix(col, hexc('#241810'), sst(.62, .80, r))
e.paint = eye
hb = lambda t: Body('horn', mat='horn', res=.0026 if not PRE else .0045, tris=t, tex=.8); h, hf, hr_ = hb(700), hb(650), hb(550)
h.tube([[.088, .748, 1.265, .010, .014], [.082, .752, 1.33, .012, .024], [.064, .757, 1.395, .013, .034], [.034, .757, 1.443, .014, .040], [0, .752, 1.462, .016, .046]], 'head', k=.01, side=[1, 0, .4]); h.tube([[0, .765, 1.462, .024, .018], [0, .738, 1.473, .015, .014], [0, .712, 1.468, .005, .006]], 'head', k=.015)                 # the hooked beak
h.tube([[.080, .728, 1.27, .008, .010], [.070, .722, 1.34, .010, .014], [.046, .718, 1.40, .011, .017], [0, .716, 1.432, .013, .018]], 'jaw', k=.008, side=[1, 0, .4])
for (x, z, bn, n, a0) in ((.645, .715, 'l_ff', 5, .10), (.602, -.70, 'l_bf', 4, .25)):
    for i in range(n): a = a0 + (i - (n - 1) / 2) * .44; d = np.array([np.sin(a), 0, np.cos(a)]); p = np.array([x, 0, z]) + d * .150; (hf if z > 0 else hr_).tube([[*(p + [0, .056, 0]), .026, .020], [*(p + d * .028 + [0, .040, 0]), .024, .018], [*(p + d * .052 + [0, .016, 0]), .012, .008]], bn, k=.004, side=np.cross(d, [0, 1, 0]))
[fn(q, lambda P: P[:, 1] - .001, [-1, -.4, -1.4], [1, .001, 1.4], None, op='cut', k=.002) for q in (hf, hr_)]
hd_ = lambda P, N: .0010 * noise(P * V(1, .25, 1), 90) + .0006 * np.sin(P[:, 1] * 500); hp_ = lambda c: mix(C['beak'], hexc('#8a7458'), sst(-.1, .8, noise(c.P * V(1, .2, 1), 50)) * .6 + .25 * (c.y < .1))
for q in (h, hf, hr_): q.detail, q.paint, q.veins = hd_, hp_, False
# ------------------------------------------------------------------------------- the garden on its back
ps = Probe(s, .012); at = lambda x, z: ps.hit([x, 3, z], [0, -1, 0])[0]; rng = np.random.default_rng(12); PRG = .0030 if not PRE else .0052
g = Body('cactus', mat='skin', res=PRG, sym=False, tris=4100, tex=.75); g.veins = lambda c: curse_veins(c.P, 6) * .6; AX = []
def stem(pts, rr, k=.012): Q = spline([[*p, r] for p, r in zip(pts, rr)], 24); AX.append((Q[:, :3], Q[:, 3], len(AX))); g.tube(np.concatenate([Q[::3], Q[-1:]]), 'body', k=k)
def saguaro(x, z, H, r, arms):
    p = at(x, z); p[1] -= .02; stem([p, p + [0, H * .4, 0], p + [.004, H * .85, .004], p + [.004, H, .004]], [r * .85, r, r * .92, r * .45])
    for a, h0, L, out in arms: d = np.array([np.cos(a), 0, np.sin(a)]); q = p + [0, H * h0, 0]; stem([q, q + d * out * .7 + [0, .002, 0], q + d * out + [0, L * .25, 0], q + d * out * 1.05 + [0, L * .85, 0], q + d * out * 1.05 + [0, L, 0]], [r * .55, r * .62, r * .70, r * .66, r * .30], .008)
saguaro(.34, -.16, .285, .033, [(.4, .36, .15, .085), (3.3, .48, .12, .080), (1.9, .60, .07, .075)]); saguaro(-.30, -.30, .170, .024, [(2.2, .42, .09, .058)]); saguaro(-.10, .16, .120, .020, []); saguaro(.12, .52, .10, .018, [(.6, .4, .05, .042)])
BR = []                                                                                    # barrels and prickly pears
for x, z, r in ((.12, -.44, .042), (.20, -.40, .030), (-.36, .12, .040), (.40, .20, .032), (-.24, .47, .030)): p = at(x, z); g.ball(p + [0, r * .7, 0], [r, r * 1.05, r], 'body', k=.003); BR.append((p + [0, r * .7, 0], r))
PD = []
for x, z, n in ((-.42, -.08, 6), (.46, -.02, 5), (.02, -.52, 4)):
    p = at(x, z); prev = [(p + [0, .035, 0], rng.random() * 3, .056)]; 
    for i in range(n):
        if i: q0, a0, r0 = prev[int(rng.integers(0, len(prev)))]; a = a0 + rng.normal(0, .7); t = rng.normal(0, .75); d = np.array([np.cos(a) * np.sin(t), np.cos(t), np.sin(a) * np.sin(t)]); r = r0 * .86; q = q0 + d * (r0 + r) * .88 * V(1, 1.1, 1); 
        else: q, a, r = prev[0]; d = np.array([0, 1., 0])
        ax = np.cross(d, [-np.sin(a), 0, np.cos(a)]); ax = np.array([-np.sin(a), .1, np.cos(a)]); g.ball(q, [r * .92, r * 1.15, max(.0095, PRG * 1.9)], 'body', k=.004, axis=ax); PD.append((q, r, unit(ax))); prev.append((q, a, r))
def rib(P):
    out = np.zeros(len(P)); best = np.full(len(P), 9.); rel = np.zeros(len(P))
    for Q, R, i in AX: dd, j = cKDTree(Q).query(P); a = np.arctan2(P[:, 0] - Q[j, 0], P[:, 2] - Q[j, 2]); hz = np.where(np.abs(P[:, 1] - Q[j, 1]) > dd * .8, 0, 1); m = dd - R[j] < best; best = np.where(m, dd - R[j], best); out = np.where(m, np.cos(a * 9), out)
    for q, r in BR: v = P - q; dd = np.linalg.norm(v, axis=1); m = dd - r < best; best = np.where(m, dd - r, best); out = np.where(m, np.cos(np.arctan2(v[:, 0], v[:, 2]) * 13), out)
    fl = np.zeros(len(P))
    for q, r, ax in PD: dd = np.linalg.norm(P - q, axis=1); w = np.abs((P - q) @ ax); m = (dd < r * 1.25) & (w < .02) & (w - .008 < best); out = np.where(m, 0, out); fl = np.where(m, 1, fl)
    return out, fl
g.shape_noise = lambda P: (lambda q: .0035 * q[0] - .0020)(rib(P))
def gpaint(c):
    r, fl = rib(c.P); col = mix(hexc('#2f4a2a'), hexc('#6f8c4a'), sst(-.9, .8, r)); col = mix(col, hexc('#7d9a52'), fl * .7); a1, a2, w = cells(c.P, 62, 2); col = mix(col, hexc('#e6d8a8'), np.where(fl > 0, sst(.16, .08, a1), sst(.82, .97, r) * sst(.3, .8, np.sin(c.y * 560))) * .85); return col * (.88 + .2 * noise(c.P, 20))[:, None]
g.paint = gpaint
a_ = Body('agave', mat='skin', res=PRG, sym=False, tris=3300, tex=.7); a_.veins = lambda c: curse_veins(c.P, 6) * .5; LV = []
for x, z, R, n in ((.10, .02, .095, 22), (-.16, -.12, .070, 18), (.36, .42, .075, 18), (-.42, .32, .060, 16), (.28, -.50, .060, 16)):
    p = at(x, z) + [0, .004, 0]
    for i in range(n):
        a = i * 2.39996; t = i / n; el = .22 + 1.15 * t; L = R * (1.05 - .30 * t); d = np.array([np.cos(a), 0, np.sin(a)]); up = np.array([0, 1., 0]); q = lambda u: p + d * (L * u * np.cos(el) + .004) + up * (L * (u * np.sin(el) + .10 * np.sin(u * 3.0))); w = R * .125; th = max(.0036, PRG * 1.05)
        a_.tube([[*q(0), w * .7, th], [*q(.35), w, th], [*q(.7), w * .72, th], [*q(1.0), .0012, .0014]], 'body', k=.001, side=np.cross(d, up), n=7)
    LV.append((p, R))
def apaint(c): d = np.min([np.linalg.norm(c.P - p, axis=1) / R for p, R in LV], 0); col = mix(hexc('#3d5a48'), hexc('#86a68c'), sst(.1, .8, d)); col = mix(col, hexc('#5a2a1c'), sst(.93, 1.05, d) * .8); return col * (.9 + .15 * noise(c.P, 60))[:, None]
a_.paint = apaint
f = Body('flowers', mat='skin', res=.0021 if not PRE else .0036, sym=False, tris=4900, tex=.8); f.veins = False; FL = []; COL = [hexc(q) for q in ('#e4602e', '#f0bf2c', '#a45cc4', '#f2dca4', '#d83c5a')]
TOP = [(np.array(Q[-1]) + [0, R[-1] * .6, 0], 3, .018) for Q, R, i in AX[:2]] + [(q + [0, r * 1.1, 0], 4, .016) for q, r in BR] + [(q + V(0, r * 1.08, 0), 1, .014) for q, r, ax in PD[::3]]
for q, k_, r in TOP: FL.append((np.array(q, float), r, k_))
for cx, cz, k_, n, R in ((.24, .22, 0, 7, .085), (-.18, .02, 1, 8, .10), (-.05, -.34, 2, 7, .08), (.02, .36, 3, 6, .075), (.46, -.26, 0, 5, .06), (-.36, -.42, 1, 6, .06), (-.30, .28, 2, 5, .06), (.18, -.22, 3, 5, .055)):
    for i in range(n):
        a = i * 2.39996 + cx * 9; r = R * np.sqrt((i + .5) / n); p = at(cx + np.cos(a) * r, cz + np.sin(a) * r)
        if p is None: continue
        H = .030 + .045 * rng.random(); q = p + [rng.normal(0, .008), H, rng.normal(0, .008)]; w = max(.0024, f.res * 1.15); f.tube([[*(p - [0, .01, 0]), w], [*(p * .5 + q * .5 + [.004, 0, 0]), w], [*q, w]], 'body', k=.001, n=5); FL.append((q, .0185 + .007 * rng.random(), k_)); d = rng.random() * 6; f.ball(p + [np.cos(d) * .010, H * .35, np.sin(d) * .010], [.011, .0030, .0055], 'body', k=.001, rot=(0, -d, .5))
for q, r, k_ in FL:
    for j in range(5): a = j * 2 * np.pi / 5 + q[0] * 40; d = np.array([np.cos(a), .42, np.sin(a)]); f.ball(q + d * r * .62, [r * .42, max(.0026, f.res * 1.2), r * .60], 'body', k=.001, axis=d)
    f.ball(q + [0, r * .16, 0], r * .26, 'body', k=.001)
FC = np.array([q for q, r, k_ in FL]); FR_ = np.array([r for q, r, k_ in FL]); FK = np.array([k_ for q, r, k_ in FL]); FT = cKDTree(FC)
def fpaint(c): d, i = FT.query(c.P); q = d / FR_[i]; col = np.stack(COL)[FK[i]]; col = mix(col * .72, col * 1.08, sst(.2, 1.0, q)); col = mix(np.where((FK[i] == 3)[:, None], hexc('#d8902c'), hexc('#7a3a1c')), col, sst(.26, .36, q)); return mix(col, hexc('#5c7238'), sst(1.25, 1.45, q))
f.paint = fpaint
for q in (g, a_, f): q.noao = True
Creature(KIND, 'mesas', 'Old Shellback, the mesa tortoise', BONES, atlas=2048, vein=3).add(s, b, pl, e, h, hf, hr_, g, a_, f).bake(OUT, preview=PRE, q=(64, 26, 46, 34))
