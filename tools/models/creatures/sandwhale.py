"Old Sounding, the sand whale of the Glass Desert: a humpback-like whale of the dunes, desert glass and salt grown on it."
from shellkit import *
KIND, OUT, PRE = sys.argv[1], sys.argv[2], '--preview' in sys.argv
RES = .0072 if not PRE else .013
SZ = [1.3 - .6 * i for i in range(7)]
BONES = [('root', None, [0, 0, 0]), ('head', 'root', [0, .75, 1.9]), ('jaw', 'head', [0, .50, 1.55])] + [('s%d' % i, 's%d' % (i - 1) if i else 'head', [0, .80 - .02 * i, SZ[i]]) for i in range(7)] + [('fluke', 's6', [0, .66, -2.68]), ('l_fin', 's0', [.50, .42, 1.12])]
b = Body('hide', res=RES, tris=27000, tex=1.0)
# ---- the great body: deep chest, long tail stock, hump
b.tube([[0, .665, -2.78, .050, .085], [0, .675, -2.45, .075, .155], [0, .70, -2.0, .125, .225], [0, .735, -1.5, .225, .32], [0, .765, -1.0, .365, .435], [0, .775, -.45, .515, .55], [0, .775, .15, .630, .635], [0, .765, .75, .675, .665], [0, .765, 1.25, .635, .625], [0, .775, 1.62, .545, .52], [0, .79, 1.9, .43, .37]], 's0', k=.02, n=40)
b.tube([[0, .80, -2.6, .018, .03], [0, .885, -2.2, .024, .05], [0, .985, -1.7, .035, .065], [0, 1.13, -1.15, .05, .08]], 's5', k=.10)                         # the keel of the tail stock
b.tube([[0, .555, -2.55, .018, .03], [0, .50, -2.2, .022, .045], [0, .435, -1.7, .035, .06], [0, .37, -1.2, .05, .06]], 's5', k=.10)
for i in range(7): z = -1.30 - i * .165; b.ball([0, np.interp(z, [-2.45, -2.0, -1.5, -1.0], [.845, .945, 1.085, 1.21]), z], [.028, .042 - .002 * i, .052], 's5', k=.045)                    # knuckles
b.tube([[0, 1.18, -.62, .06, .06], [0, 1.27, -.80, .05, .075], [0, 1.335, -.95, .030, .060], [0, 1.36, -1.06, .012, .024]], 's3', k=.07)                                   # the small hooked back fin on its hump
b.ball([0, 1.19, -.72], [.12, .13, .34], 's3', k=.12)
# ---- upper head: flat, narrow, a ridge down the middle, the raised guard of the blowhole
top = smooth([1.2, 1.6, 2.0, 2.35, 2.62, 2.72], [1.375, 1.27, 1.135, .995, .875, .80])
b.tube([[0, .93, 1.45, .50, .39], [0, .925, 1.75, .435, .305], [0, .895, 2.05, .345, .225], [0, .85, 2.35, .235, .150], [0, .805, 2.58, .135, .088], [0, .78, 2.70, .060, .045]], 'head', k=.10, flat=2.3)
b.tube([[0, 1.32, 1.35, .05, .05], [0, 1.21, 1.75, .045, .045], [0, 1.075, 2.1, .035, .04], [0, .94, 2.42, .03, .035], [0, .85, 2.62, .025, .03]], 'head', k=.07)
b.ball([0, 1.285, 1.66], [.115, .062, .085], 'head', k=.07); b.ball([.055, 1.30, 1.55], [.034, .04, .10], 'head', k=.05)
b.tube([[.030, 1.345, 1.585, .009], [.024, 1.352, 1.545, .012], [.036, 1.350, 1.47, .010]], 'head', k=.012, op='cut')                                                 # blowholes
# ---- lower jaw: wider than the upper, bowed out like a boat, the pouch of the throat under it
b.tube([[0, .47, 1.25, .60, .33], [0, .475, 1.60, .585, .325], [0, .495, 1.95, .520, .285], [0, .54, 2.28, .400, .225], [0, .60, 2.55, .250, .155], [0, .655, 2.73, .110, .075]], 'jaw', k=.05, flat=2.35)
b.tube([[.545, .52, 1.42, .05, .08], [.525, .68, 1.72, .045, .07], [.448, .735, 2.02, .042, .055], [.325, .755, 2.32, .038, .045], [.185, .755, 2.56, .034, .038], [.0, .745, 2.73, .034, .034]], 'jaw', k=.05, side=[1, .1, .4])           # the lip of the jaw
b.ball([0, .56, 2.62], [.12, .07, .12], 'jaw', k=.10)
# ---- the mouth: a real gap all the way back
YM = smooth([1.36, 1.46, 1.58, 1.75, 2.0, 2.3, 2.6, 2.8], [.505, .545, .625, .715, .775, .797, .795, .79])
def gap(P): x, y, z = P[:, 0], P[:, 1], P[:, 2]; t = max(.0062, RES * 1.05) + .014 * sst(1.6, 2.0, z) * sst(.45, .2, x); return smax(np.abs(y - YM(z) - .018 * x) - t, np.maximum(1.405 + .16 * sst(.42, .3, x) - z, -1), .01)
fn(b, gap, [-.05, .46, 1.38], [.75, .86, 2.95], 'head', k=.012, op='cut')
b.tube([[.56, .565, 1.43, .024], [.575, .60, 1.30, .03], [.60, .575, 1.16, .02]], 'head', k=.04)                                                                       # the fold behind the corner of the mouth
# ---- the eye, low by the corner of the mouth, in a bulge of old wrinkled skin
_p, _n = Probe(b, .02).hit([3, .70, 1.33], [-1, 0, 0]); EO = unit(np.array([_n[0], .06, _n[2] + .16])); EY = _p + EO * .035; print('eye', _p, _n)
b.ball(EY - EO * .060, [.12, .125, .17], 'head', k=.08); b.ball(EY + EO * .020, [.058, .046, .068], 'head', k=.014, op='cut', rot=(0, .2, 0))
b.tube([EY + [-.012, -.004, .085], EY + [.012, .030, .048], EY + [.020, .040, 0], EY + [.012, .028, -.05], EY + [-.004, -.004, -.09]] if False else [[*(EY + V(*q)), r] for q, r in (((.004, -.006, .080), .011), ((.020, .026, .046), .0165), ((.031, .037, 0), .019), ((.026, .025, -.05), .0165), ((.018, -.008, -.088), .011))], 'head', k=.010)
b.tube([[*(EY + V(*q)), r] for q, r in (((.004, -.008, .078), .011), ((.018, -.032, .042), .0145), ((.026, -.040, 0), .0155), ((.022, -.032, -.048), .0145), ((.018, -.010, -.086), .011))], 'head', k=.010)
b.tube([[*(EY + V(*q)), r] for q, r in (((-.005, .035, .10), .012), ((.022, .075, .05), .021), ((.030, .088, -.01), .023), ((.022, .070, -.075), .018), ((.012, .02, -.125), .012))], 'head', k=.022)   # brow fold
b.tube([[*(EY + V(*q)), r] for q, r in (((-.002, -.045, .085), .010), ((.018, -.078, .03), .014), ((.018, -.080, -.035), .014), ((.012, -.05, -.10), .010))], 'head', k=.018)
# ---- the long flippers, laid out on the sand, with a knobbed front edge
FP = [[.50, .43, 1.12], [.78, .425, 1.02], [1.12, .40, .84], [1.48, .37, .60], [1.80, .345, .34], [2.02, .33, .10]]; FR = [(.17, .092), (.205, .072), (.205, .058), (.180, .046), (.130, .034), (.040, .018)]
b.tube([[*p, *r] for p, r in zip(FP, FR)], 'l_fin', k=.09, side=[.42, .05, 1]); FQ = b.ops[-1]
fs = spline(FP, 60); fr_ = np.interp(np.linspace(0, 1, 60), np.linspace(0, 1, 6), [r[0] for r in FR])
def edge(v, lead): i = int(v * 59); T = unit(fs[min(59, i + 1)] - fs[max(0, i - 1)]); S = unit(np.array([.42, .05, 1.]) - T * (T @ np.array([.42, .05, 1.]))); return fs[i] + S * fr_[i] * lead, T, S
for v, r in ((.16, .050), (.27, .060), (.37, .050), (.47, .062), (.565, .046), (.65, .052), (.735, .042), (.81, .040), (.88, .034), (.945, .028)): p, T, S = edge(v, .97); b.ball(p, [r * 1.15, r * .62, r * 1.0], 'l_fin', k=.026, axis=T)
for v, r in ((.60, .042), (.72, .04), (.83, .036), (.92, .028)): p, T, S = edge(v, -.90); b.ball(p, [r, r * .40, r], 'l_fin', k=.03, axis=T)
for v in (.33, .47, .60): p, T, S = edge(v, .15); q, _, _ = edge(min(1, v + .3), .1); b.tube([[*(p + [0, .035, 0]), .02], [*(q + [0, .018, 0]), .012]], 'l_fin', k=.05)                    # finger bones under the skin
# ---- the fluke: broad, swept, a notch in the middle, a torn trailing edge
rng = np.random.default_rng(11); X = np.linspace(0, 1.36, 44); u = X / 1.36; lead = -2.58 - .34 * u ** 1.25 - .36 * u ** 3; trail = -2.96 - .27 * np.sin(np.pi * np.clip(u * .92 + .05, 0, 1)) ** .8 - .24 * u ** 2.2 + .09 * np.exp(-(X / .045) ** 2); trail += .017 * np.sin(X * 47) * (X > .08) * (u < .95) + .010 * np.sin(X * 91 + 1); trail = np.minimum(trail, lead - .004)
G = Grid2(np.concatenate([np.stack([X, lead], 1), np.stack([X, trail], 1)[::-1], [[-.02, trail[0]], [-.02, lead[0]]]]), .006, .15)
fy = lambda x: .665 - .045 * np.sin(np.clip(x, 0, 1.2) * 2.6) + .03 * np.clip(x - .7, 0, 1); lz = lambda x: np.interp(x, X, lead)
def fluke(P): x, y, z = P[:, 0], P[:, 1], P[:, 2]; d2 = G(x, z); th = .010 + .048 * np.sqrt(np.clip(-d2 / .16, 0, 1)) * (1 - .55 * np.clip(x, 0, 1.1)); return smax(d2, np.abs(y - fy(x)) - th, .02)
fn(b, fluke, [-.02, .48, -3.6], [1.39, .82, -2.52], 'fluke', k=.09)
# ---- the knobs: three rows on the snout, and along the jaw's lip, each with its hair pit
pr = Probe(b, .02); KN = []
for z, r in ((2.62, .030), (2.50, .036), (2.36, .040), (2.21, .043), (2.05, .045), (1.89, .042)): KN.append(([0, 3, z], [0, -1, 0], r * 1.1))
for i, z in enumerate((2.54, 2.42, 2.29, 2.15, 2.00, 1.86, 1.72)): KN.append(([.045 + (2.62 - z) * .30, 3, z], [0, -1, 0], .031 + .003 * (i % 3)))
for i, z in enumerate((2.36, 2.19, 2.02, 1.84)): KN.append((([.10 + (2.62 - z) * .33 + .10, 3, z]), [0, -1, 0], .028 + .003 * (i % 2)))
for i, (z, y) in enumerate(((2.70, .69), (2.60, .70), (2.48, .67), (2.34, .69), (2.20, .655), (2.05, .67), (1.90, .63), (1.74, .60))): KN.append(([3, y - .02 * (i % 2), z + .25], [-1, 0, -.09], .029 + .004 * (i % 3)))
KP = []
for o, d, r in KN:
    P, N = pr.hit(o, d)
    if P is None: continue
    b.ball(P + N * r * .30, [r, r, r * .80], 'jaw' if P[1] < YM(P[2]) else 'head', k=.020, axis=N); KP.append([*P, r])
KP = np.array(KP); KT = cKDTree(np.abs(KP[:, :3]) + KP[:, 3:4] * 0)
# ---- relief: the pleats of the throat, folds, scars, wind-scour
yc = smooth([-1, 0, 1.0, 1.6, 2.2, 2.73], [.72, .74, .72, .66, .66, .68])
def pleat(P):
    x, y, z = np.abs(P[:, 0]), P[:, 1], P[:, 2]; a = np.arctan2(x, yc(z) - y); f = np.abs(np.sin(a * 15 + .15 * np.sin(z * 1.7))); lim = np.interp(z, [-.75, -.1, .5, 1.0, 1.35, 1.6, 2.2, 2.75], [.10, .55, 1.0, 1.32, 1.42, 1.46, 1.42, 1.38]); return f, sst(lim + .10, lim - .10, a) * sst(-.80, -.45, z) * sst(2.80, 2.6, z)
fin = lambda P: sk._dist_pts(FQ, np.abs(P[:, [0]]).astype(np.float64) * [1, 0, 0] + P * [0, 1, 1])
def scars(P):
    Q = P + .05 * np.stack([noise(P, 2.3, i) for i in range(3)], 1); a = noise(Q * V(.6, 4.6, .32), 1.6, 4); g = np.abs(a) ; line = sst(.050, .012, g) * sst(.15, .45, noise(P, 1.7, 9)) * .8; r1 = np.abs(np.mod(Q @ V(.35, 1, .5) * 11, 1) - .5); rake = sst(.09, .02, r1) * sst(.42, .55, noise(P, 1.9, 21)); d1, d2, w = cells(P, 5.2, 3); ring = sst(.07, .02, np.abs(d1 - .13 - .06 * w + .05 * noise(P, 13))) * (w > .80) * sst(-.25, .2, noise(P, 8, 5)) * .8; return np.maximum(np.maximum(line, rake * .8), ring)
def shape(P):
    f, m = pleat(P); z, y, x = P[:, 2], P[:, 1], np.abs(P[:, 0]); d = m * (.030 * (f ** .5 - 1) + .008)
    nk = np.exp(-((z - 1.02 + .12 * y) / .22) ** 2) * (1 - m) * sst(.3, .6, y); d = d - .007 * nk * sst(.55, 1, np.abs(np.sin(z * 40 + 5 * noise(P, 2)))) ; de = np.linalg.norm(np.stack([x, y, z], 1) - EY, axis=1); e_ = sst(.36, .16, de) * sst(.07, .11, de); d = d - .006 * e_ * sst(.3, 1, np.abs(np.sin(de * 105 + 1.5 * noise(P, 9))))
    stock = sst(-1.2, -1.8, z) * sst(-2.7, -2.4, z); d = d - .005 * stock * sst(.6, 1, np.abs(np.sin(z * 26 + 3 * noise(P, 3))))
    return d + .010 * fbm(P, 2.2, 3, 2) + .004 * noise(P, 9) - .004 * scars(P)
b.shape_noise = shape
b.detail = lambda P, N: .0026 * fbm(P * V(1, 1, .35), 22, 2, 5) + .0022 * (sst(.0, .22, cells(P, 34)[1] - cells(P, 34)[0]) - 1) * .6 - .0026 * scars(P)
b.keep = lambda v: np.maximum(np.maximum(sst(1.45, 1.9, v[:, 2]) * .45, sst(.32, .12, np.linalg.norm(np.stack([np.abs(v[:, 0]), v[:, 1], v[:, 2]], 1) - EY, axis=1)) * .9), .35 * sst(.8, 1.2, np.abs(v[:, 0])))
# ---- bones: worked out by place, so the mouth opens cleanly
def wmat(P, names):
    x, y, z = np.abs(P[:, 0]), P[:, 1], P[:, 2]; W = np.zeros((len(P), len(names)), float); ix = {n: i for i, n in enumerate(names)}; rest = np.ones(len(P)); q = sst(1.12, 1.48, z); W[:, ix['head']] = q; rest = rest - q
    for i in range(6): e = SZ[i + 1]; q = np.minimum(rest, sst(e - .22, e + .22, z)); W[:, ix['s%d' % i]] = q; rest = rest - q
    q = np.minimum(rest, sst(-2.80, -2.50, z)); W[:, ix['s6']] = q; W[:, ix['fluke']] = rest - q
    ym = YM(z) + .018 * x; j = np.where(z > 1.42, (y < ym).astype(float) * sst(1.38, 1.60, z + .0 * y), 0); low = sst(1.02, 1.62, z) * sst(ym - .02, ym - .16, y); j = np.maximum(j, low) if True else j; W *= (1 - j)[:, None]; W[:, ix['jaw']] += j
    d, v = fin(P); f = sst(.15, .08, d) * sst(.05, .24, v) * sst(.50, .72, x + .0); W *= (1 - f)[:, None]; W[:, ix['l_fin']] += f * (P[:, 0] > 0); W[:, ix['r_fin']] += f * (P[:, 0] <= 0); return W
b.wmat = wmat
# ---- clusters of desert glass and salt: where they stand
CL = [([.12, 3, 1.18], [0, -1, 0], 1.05), ([-.28, 3, .70], [.12, -1, 0], .9), ([.22, 3, .20], [-.05, -1, 0], 1.15), ([-.12, 3, -.22], [0, -1, 0], .8), ([-.42, 3, 1.15], [.1, -1, 0], .6), ([.05, 3, -1.40], [0, -1, 0], .5), ([3, 1.10, .50], [-1, 0, 0], .7), ([-3, 1.12, -.10], [1, 0, 0], .7), ([3, 1.02, -.75], [-1, 0, 0], .5), ([.17, 3, 2.24], [0, -1, 0], .42), ([-.22, 3, 1.95], [0, -1, 0], .55), ([3, .58, 2.55], [-1, 0, -.3], .42), ([1.12, 3, .93], [0, -1, 0], .45), ([-1.62, 3, .60], [0, -1, 0], .42)]
b2 = b; pr = Probe(b, .02); CP = []
for o, d, s in CL:
    P, N = pr.hit(o, d)
    if P is not None: CP.append((P, N, s))
CC = np.array([c[0] for c in CP]); CS = np.array([c[2] for c in CP])
def bone_at(P): z = P[2]; return 'jaw' if z > 1.5 and P[1] < YM(z) else 'head' if z > 1.3 else ('l_fin' if P[0] > .9 else 'r_fin' if P[0] < -.9 else 's%d' % int(np.clip((1.3 - z) // .6, 0, 6)))
def crustf(P): d = np.linalg.norm(P[:, None] - CC[None], axis=2) / (CS * .34); return d.min(1)
C = {k: hexc(v) for k, v in dict(back='#574e49', back2='#3d3838', side='#8c7a62', belly='#dccfb4', groove='#8a6f58', scar='#e6dcc6', sand='#d8b98a', salt='#efe6d4', dark='#2c2723', lid='#54483d', mouth='#5a3a36').items()}
def paint(c):
    P, y, z, x, up = c.P, c.y, c.z, c.ax, c.N[:, 1]; g = fbm(P, 1.3, 4, 2); g2 = fbm(P * V(1, 1, .3), 6, 3, 8)
    line = y - (.62 + .10 * noise(P * V(1, 1, .5), 2.4) + .10 * sst(.5, -1.5, z)); col = mix(C['belly'], C['side'], sst(-.18, .10, line)); col = mix(col, C['back'], sst(.06, .42, line + .10 * g2)); col = mix(col, C['back2'], sst(.0, .45, g) * sst(.2, .5, line) * .75)
    f, m = pleat(P); col = mix(col, C['belly'], m * .55); col = mix(col, C['groove'], m * sst(.42, .12, f) * .85); col = mix(col, C['side'] * .85, m * sst(.05, .5, g) * .35)
    d, v = fin(P); fw = sst(.10, .02, d) * sst(.12, .3, v); col = mix(col, mix(C['back'], C['side'], sst(-.3, .4, g2)), fw * sst(-.1, .3, up)); col = mix(col, C['belly'], fw * sst(.05, -.35, up)); col = mix(col, C['scar'], fw * sst(.55, .95, v) * sst(.0, .5, g2 + .2) * .45)
    fl = sst(-2.68, -2.82, z); col = mix(col, C['belly'], fl * sst(0, -.4, up)); col = mix(col, C['dark'], fl * sst(.2, .6, up) * .25)
    col = mix(col, C['sand'], sst(.45, .95, up) * sst(-.10, .45, g2 + .35 * g) * .55 * (1 - m))                                                           # sand lying on its back
    col = mix(col, C['scar'], scars(P) * (.55 - .30 * m) * (1 - .7 * sst(-2.6, -2.8, z)) * (1 - .6 * sst(.8, 1.0, x))); d1, d2, w = cells(P, 2.6, 6); col = mix(col, C['back2'], (w > .62) * sst(.34, .22, d1 + .1 * noise(P, 7)) * .40 * (1 - m))
    s = crustf(P) + .30 * fbm(P, 9, 3, 3); col = mix(col, C['salt'], sst(1.0, .45, s) * .85); col = mix(col, C['sand'] * .9, sst(1.25, .95, s) * sst(.6, .95, s) * .5)
    kd, ki = KT.query(np.stack([x, y, z], 1)); q = kd / KP[ki, 3]; col = mix(col, C['side'] * 1.12, sst(1.5, .8, q) * .6); col = mix(col, C['dark'], sst(.34, .18, q) * .75)
    de = np.linalg.norm(np.stack([x, y, z], 1) - EY, axis=1); col = mix(col, C['lid'], sst(.24, .09, de) * .75); col = mix(col, C['dark'], sst(.085, .05, de) * .7)
    ins = (z > 1.42) * sst(.03, .012, np.abs(y - YM(z) - .018 * x)); col = mix(col, C['mouth'] * .8, ins * .9); bl = np.linalg.norm(np.stack([x - .03, y - 1.35, (z - 1.53) * .5], 1), axis=1); col = mix(col, C['dark'], sst(.05, .02, bl) * .8)
    st = swatch('skin', P[:, 2] * 1.5 + c.x, P[:, 1] * 1.5 + c.ax); st2 = swatch('bark', (y + x) * 1.1, z * .55 + .3 * c.x); return col * (.86 + .16 * st + .16 * (st2 - .5) + .06 * noise(P, 40))[:, None] * (.94 + .10 * g)[:, None]
b.paint = paint; b.veins = lambda c: curse_veins(c.P, 2.0) * (1 - .6 * pleat(c.P)[1])
# ---- eyes
e = Body('eye', mat='eye', res=.0035 if not PRE else .006, tris=700, tex=2.4); e.ball(EY - EO * .012, [.054, .052, .060], 'head'); e.veins = False
def eye(c):
    d = unit(np.stack([c.ax, c.y, c.z], 1) - (EY - EO * .012)); s_ = unit(np.cross(V(0, 1, 0), EO)); a, u = d @ s_, d @ np.cross(EO, s_); r = np.sqrt(a * a + u * u); col = mix(hexc('#3e2614'), hexc('#7d5427'), sst(.0, .6, noise(np.stack([np.arctan2(u, a) * 4, r * 2, r * 0], 1), 3))); col = mix(col, hexc('#2a180c'), sst(.58, .74, r)); col = mix(hexc('#070504'), col, sst(.75, 1.05, np.sqrt((a / .38) ** 2 + (u / .24) ** 2))); return mix(col, hexc('#8a7a6a'), sst(.80, .92, r))
e.paint = eye
# ---- baleen: the combed fringe that hangs inside the upper jaw
w_ = Body('baleen', mat='horn', res=.0065 if not PRE else .012, tris=1100, tex=.6); w_.veins = False
w_.tube([[.40, .625, 1.66, .014, .10], [.365, .665, 1.90, .014, .12], [.285, .69, 2.15, .014, .115], [.185, .715, 2.38, .013, .085], [.05, .735, 2.57, .012, .055]], 'head', k=.004, side=[1, 0, .45], flat=3.5)
w_.detail = lambda P, N: .004 * np.sin((P[:, 2] - np.abs(P[:, 0]) * .8) * 260); w_.paint = lambda c: mix(hexc('#8a7450'), hexc('#3a2e22'), sst(-.6, .7, np.sin((c.z - c.ax * .8) * 260)))
# ---- barnacles of salt, and the points of desert glass
rng = np.random.default_rng(4); pts = []; GRP = []
def crust_body(t): q = Body('crust', mat='horn', res=.0050 if not PRE else .009, sym=False, tris=t, tex=.9); q.veins = False; q.noao = True; return q
def glass_body(t): q = Body('glass', mat='eye', res=.0042 if not PRE else .0075, sym=False, tris=t, tex=.9); q.veins = False; q.noao = True; return q
def cones(k_, L):
    for q, n_, r, bn in L:
        h = r * (.9 + .5 * rng.random()); k_.tube([[*(q - n_ * r * .4), r * 1.18], [*(q + n_ * h * .45), r * .92], [*(q + n_ * h), r * .62]], bn, k=.004, n=4)
    for q, n_, r, bn in L: k_.ball(q + n_ * r * 1.25, r * .52, bn, k=.003, op='cut')
    pts.extend(L)
tot = sum(c[2] ** 1.3 for c in CP)
for P, N, s in CP:
    k_, g_ = crust_body(4700 * s ** 1.3 / tot), glass_body(6200 * s ** 1.3 / tot); GRP += [k_, g_]; R = frame(N, (0, 0, 1)); bn = bone_at(P); n = int(5 + 5 * s); L_ = []
    k_.ball(P - N * .012 * s, [.15 * s, .13 * s, .030], bn, k=.02, axis=N)
    for i in range(n):
        a = i * 2.39996 + rng.random(); r = (.03 + .115 * np.sqrt(i / n)) * s; lean = (.10 + .75 * i / n) * (.7 + .6 * rng.random()); dr = R[:, 0] * np.cos(a) + R[:, 1] * np.sin(a); q, qn = pr.snap(P + dr * r); L = (.19 - .12 * i / n) * s * (.6 + .6 * rng.random()); crystal(g_, q[0] - qn[0] * .02, unit(N * np.cos(lean) + dr * np.sin(lean) + V(0, 0, -.25)), L + .02, (.040 - .016 * i / n) * s ** .7 * (.7 + .5 * rng.random()), bn, k=.001, spin=rng.random() * 6, tip=.34)
    for i in range(int(9 + 8 * s)):
        a = i * 2.39996 + 1; r = (.115 + .125 * np.sqrt(rng.random())) * s; q, qn = pr.snap(P + (R[:, 0] * np.cos(a) + R[:, 1] * np.sin(a)) * r); L_.append((q[0], qn[0], .017 + .024 * rng.random() ** 1.6, bn))
    cones(k_, L_)
ST = {}
for i in range(28):                                          # strays along the lips and the flippers' edges
    sd = 1 if i % 2 else -1
    if i < 14: z_ = 1.75 + .9 * rng.random(); q, qn = pr.snap([sd * (.52 - .45 * (z_ - 1.75) ** 1.3), .58 + .08 * rng.random(), z_])
    else: v = .3 + .6 * rng.random(); p, T, S = edge(v, .8); q, qn = pr.snap([p[0] * sd, p[1] + .04, p[2]])
    ST.setdefault((i < 14, sd), []).append((q[0], qn[0], .016 + .016 * rng.random(), bone_at(q[0])))
for L_ in ST.values(): k_ = crust_body(450); GRP.append(k_); cones(k_, L_)
def barn(P):
    d = np.stack([np.linalg.norm(P - q, axis=1) / r for q, n_, r, bn in pts], 0); i = d.argmin(0); q = np.array([p[0] for p in pts])[i]; n_ = np.array([p[1] for p in pts])[i]; r = np.array([p[2] for p in pts])[i]; v = P - q; h = (v * n_).sum(1); v = v - n_ * h[:, None]; t = frame((.2, 1, .3)); return h / r, np.linalg.norm(v, axis=1) / r, np.arctan2(v @ t[:, 0], v @ t[:, 1] + 1e-9)
cdet = lambda P, N: (lambda q: .0035 * np.sin(q[2] * 11) * sst(.2, .5, q[1]) + .002 * noise(P, 60))(barn(P))
def cpaint(c): h, r, a = barn(c.P); col = mix(hexc('#cdb48e'), hexc('#efe6d6'), sst(-.2, .9, h + .3 * noise(c.P, 30))); col = mix(col, hexc('#a98c68'), sst(.2, .9, np.sin(a * 11)) * .35); return mix(col, hexc('#4a3a2e'), sst(.42, .25, r) * sst(.3, .6, h) * .8) * (.92 + .12 * noise(c.P, 18))[:, None]
def gpaint(c): s = crustf(c.P); g = noise(c.P, 14, 4); col = mix(hexc('#1f5c62'), hexc('#4d9a98'), sst(-.5, .6, g)); col = mix(col, hexc('#a8691e'), sst(.0, .35, noise(c.P, 2.2, 7)) * .85); base = np.linalg.norm(c.P[:, None] - CC[None], axis=2).min(1) / .25; return mix(col * .6, mix(col, hexc('#cfeee4'), .45), sst(.2, 1.1, base))
gglow = lambda c: .03 + .10 * sst(.2, .9, np.linalg.norm(c.P[:, None] - CC[None], axis=2).min(1) / .25)
for q in GRP: q.paint, q.detail = (gpaint, None) if q.name == 'glass' else (cpaint, cdet); q.glow = gglow if q.name == 'glass' else None
Creature(KIND, 'desert', 'Old Sounding, the sand whale', BONES, atlas=2048, vein=2).add(b, e, w_, *GRP).bake(OUT, preview=PRE, q=(76, 38, 54, 40))
