"The pike of Mirrormere's shallows: a duck bill full of teeth, a long olive body with pale bean spots, fins set far back."
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from coldkit import *
OUT = sys.argv[2]; PRE = '--preview' in sys.argv; A = lambda P: np.stack([np.abs(P[:, 0]), P[:, 1], P[:, 2]], 1)
BONES = [('root', None, [0, 0, 0]), ('head', 'root', [0, 0, .28]), ('jaw', 'head', [0, -.012, .362])] + [('s%d' % k, 's%d' % (k - 1) if k else 'head', [0, 0, .2 - .1 * k]) for k in range(6)] + [('l_pec', 'head', [.036, -.030, .215]), ('dorsal', 's3', [0, .046, -.14])]
JN = [('head', .28)] + [('s%d' % k, .2 - .1 * k) for k in range(6)]; SK = chain(JN, 1.2)
ZR = np.array([-.345, -.315, -.27, -.20, -.12, 0, .12, .235]); RS = np.array([.0050, .0085, .0145, .0245, .0355, .0440, .0455, .0420]); RU = np.array([.0270, .0235, .0245, .0345, .0470, .0560, .0565, .0500]); yc = lambda z: np.interp(z, ZR, [0, 0, 0, .0005, .001, .003, .004, .004])
b = Long('body', mat='wet', res=.0016 if PRE else .0009, tris=8000, tex=1.0); b.helix = (.05, .30, None)
b.tube([[0, float(yc(z)), z, a, u] for z, a, u in zip(ZR, RS, RU)], 's2', k=.004, n=40)
b.tube([[0, .0040, .225, .0420, .0500], [0, .0050, .262, .0400, .0440], [0, .0090, .305, .0345, .0320], [0, .0120, .345, .0280, .0205], [0, .0092, .385, .0232, .0125], [0, .0055, .425, .0212, .0082], [0, .0030, .449, .0170, .0062], [0, .0022, .457, .0110, .0045]], 'head', k=.012, flat=2.3)      # skull and the flat upper bill
b.ball([.0265, -.004, .285], [.0175, .034, .042], 'head', k=.012)                                       # cheek
b.tube([[0, -.0190, .280, .0320, .0160], [0, -.0190, .325, .0270, .0115], [0, -.0150, .375, .0225, .0080], [0, -.0092, .425, .0205, .0068], [0, -.0052, .455, .0150, .0060], [0, -.0036, .4655, .0085, .0045]], 'jaw', k=.008)       # the jutting lower jaw
b.tube([[.0275, .0290, .312, .0050], [.0265, .0335, .332, .0062], [.0230, .0270, .356, .0045], [.0150, .0150, .400, .0030]], 'head', k=.010)       # brow
E, RE = np.array([.0215, .0228, .3350]), .0098; O = unit(V(.90, .28, .30)); b.ball(E - np.asarray(O) * .004, [.0125, .0118, .0145], 'head', k=.006); _, S_, U_ = lids(b, E, RE, O, ('head', 'head'), wide=1.9, up=1.15, low=1.5, t=.0014, k=.002)
YM = lambda z: np.interp(z, [.340, .360, .385, .420, .450, .470], [-.0150, -.0125, -.0075, -.0030, -.0012, -.0004]); rim = lambda P: np.interp(P[:, 2], [.33, .36, .385, .425, .449, .460, .470], [.030, .027, .024, .0218, .0172, .0100, .0]) - np.abs(P[:, 0])
def slit(P): g = np.maximum(b.res * 1.45, .0010 + .0024 * sst(.007, .013, rim(P)) * sst(.362, .385, P[:, 2])); return np.maximum(np.abs(P[:, 1] - YM(P[:, 2])) - g, .3595 - P[:, 2])
fn(b, slit, [-.05, -.03, .355], [.05, .02, .48], op='cut', k=.0015)
b.tube([[.0245, -.0065, .384, .0032, .0022], [.0268, -.0105, .366, .0036, .0024], [.0285, -.0165, .3500, .0026, .0020]], 'head', k=.003)      # the bony upper lip at the corner
op = [[.013, .0480, .280], [.030, .0360, .256], [.0410, .0130, .2385], [.0425, -.0120, .2385], [.0335, -.0330, .2580], [.0160, -.0430, .2950]]; b.tube([[x * .93, y * .88, z + .012, .0050, .0045] for x, y, z in op[:-1]], 'head', k=.010); b.tube([[x * 1.06, y * 1.02, z, .0024] for x, y, z in op], None, op='cut', k=.0045)       # gill cover and the slit behind it
b.tube([[.0310, .0200, .2920, .0014], [.0395, -.0020, .2800, .0016], [.0350, -.0240, .3020, .0014]], None, op='cut', k=.005)       # preopercle crease
b.ball([.0125, .0165, .3920], [.0022, .0016, .0030], None, op='cut', k=.0015); b.ball([.0140, .0180, .3820], [.0016, .0014, .0020], None, op='cut', k=.0012)
b.shape_noise = lambda P: .0007 * fbm(P, 32, 2, 3) * sst(.002, .005, np.abs(P[:, 1] - YM(P[:, 2])) + .1 * (P[:, 2] < .35))
LAT = lattice(yc, ZR, (RS + RU) / 2, 44, 1.15, 1.75); hd = lambda P: sst(.236, .246, P[:, 2] + .55 * (np.abs(P[:, 1]) ** 2) * 12 - .004)
def fine(P, N): L = LAT(P); h = hd(P); ll = np.abs(P[:, 1] - yc(P[:, 2]) - .010); return L[0] * .00055 * np.interp(P[:, 2], ZR, (.3, .4, .6, .8, 1, 1, 1, 1)) * (1 - h) - .0003 * sst(.0011, .0004, ll) * (1 - h) * (np.modf(np.abs(P[:, 2]) * 90)[0] < .55) + h * (.0003 * fbm(A(P), 240, 3, 2) - .0007 * sst(.0012, .0, np.abs(cells(A(P), 62, 9)[0] - .12)) * 0 - .0006 * sst(.28, .12, cells(A(P), 95, 4)[0]) * (cells(A(P), 95, 4)[2] > .75))
b.detail = fine; b.keep = lambda v: sst(.24, .30, v[:, 2]) * .75
def bind(P, names):
    W = SK(P, names); I = {n: i for i, n in enumerate(names)}; j = (P[:, 1] < YM(P[:, 2])) * sst(.345, .372, P[:, 2]) ; h = W[:, I['head']] * j; W[:, I['head']] -= h; W[:, I['jaw']] += h; return W
b.wmat = bind
C = {k: hexc(v) for k, v in dict(back='#2f3a20', side='#6e763c', gold='#a0944a', belly='#e4dfc2', spot='#dcd690', fin='#80663a', find='#2a2115', finr='#9c5a30').items()}
def paint(c):
    P, x, y, z, up = c.P, c.ax, c.y, c.z, c.N[:, 1]; L = LAT(P); h = hd(P); zc = np.where(h > .5, z, .3 * L[4] + .7 * z); r = np.interp(z, ZR, RU); v = np.where(h > .5, (y - .004) / np.interp(z, [.235, .30, .36, .46], [.050, .034, .022, .010]), np.cos(L[5]) * 1.0); g = fbm(P, 24, 3, 2)
    col = mix(C['side'], C['gold'], sst(.1, -.45, v + .25 * g) * .7); col = mix(col, C['back'], sst(.25, .85, v + .25 * g)); col = mix(col, C['belly'], sst(-.52, -.86, v + .12 * g))
    # bean spots in rough rows, drawn scale by scale
    q = np.stack([np.sign(P[:, 0]) * 3.0 + 0 * z, (v if True else y) * 3.4, zc * 21], 1); q = np.where(h[:, None] > .5, np.stack([np.sign(P[:, 0]) * 3.0, y * 75, z * 34], 1), np.stack([np.sign(P[:, 0]) * 3.0, np.where(h > .5, 0, .3 * L[5] * np.sign(P[:, 0]) + .7 * np.abs(np.arctan2(P[:, 0], P[:, 1] - yc(z)))) * 2.6, zc * 21], 1)); d1, d2, w = cells(q, 1., 5); sp = sst(.37, .30, d1) * (w > .16) * sst(.92, .70, v) * sst(-.80, -.60, v); ed = sst(.50, .40, d1) * (1 - sst(.37, .30, d1)) * (w > .16) * sst(.8, .5, v) * sst(-.7, -.5, v); col = mix(col, C['back'], ed * .45); col = mix(col, C['spot'], sp * .92)
    bars = sst(.2, .8, np.sin(z * 120 + 2 * g)) * sst(-.12, -.22, z) * sst(-.6, -.2, v); col = mix(col, C['spot'], bars * .35)
    col = col * (1 - .28 * sst(.55, .15, L[0]) * (1 - h) + .22 * (L[2] - .5) * (1 - h) + .10 * (L[1] - .5) * (1 - h))[:, None]
    e = np.linalg.norm(A(P) - E, axis=1); st = sst(.0045, .002, np.abs(y - .0228 - (z - .335) * -.42)) * sst(.345, .352, z) * sst(.43, .40, z); col = mix(col, C['back'] * .8, st * .7); st2 = sst(.004, .002, np.abs((z - .333) + .25 * (y - .0228))) * (y < .012) * sst(-.03, -.012, y); col = mix(col, C['back'] * .8, st2 * .6)
    lipb = sst(.0040, .0018, np.abs(y - YM(z))) * sst(.352, .362, z); col = mix(col, C['belly'] * V(1, .97, .86), lipb * .55); ins = sst(.0035, .0065, rim(P)) * (np.abs(y - YM(z)) < .0060) * (z > .362) * (c.ao < .55); col = mix(col, hexc('#9c6a5c'), ins); col = mix(col, C['belly'], sst(-.0145, -.0210, y - .16 * (z - .40)) * sst(.24, .29, z) * .85)
    col = mix(col, hexc('#171109'), sst(.0034, .0018, np.minimum(np.linalg.norm(A(P) - V(.0125, .0170, .392), axis=1), np.linalg.norm(A(P) - V(.0140, .0186, .382), axis=1)))); return col * (1 + .24 * (swatch('fur3', z * 9 + P[:, 0], y * 9 + P[:, 0] * 4) - .6) + .05 * noise(P, 500))[:, None]
b.paint = paint
e = Body('eye', mat='eye', res=.0011 if PRE else .0005, tris=500, tex=2.0); e.ball(E.tolist(), RE, 'head'); e.veins = False
def eye(c): d = unit(A(c.P) - E); a, u, f = d @ S_, d @ U_, d @ np.asarray(O); r = np.sqrt(a * a + u * u); col = mix(hexc('#d9a92e'), hexc('#8a6a20'), sst(-.1, .5, noise(np.stack([np.arctan2(u, a) * 5, r * 4, 0 * r], 1), 2) + .4 * sst(.1, .7, u))); col = mix(col, hexc('#f4e07a'), sst(.46, .41, r)); col = mix(col, hexc('#1a1408'), sst(.74, .88, r)); return mix(col, hexc('#050504'), np.maximum(sst(.40, .35, r + .10 * np.maximum(0, -a)), (f < 0) * 1.))
e.paint = eye
# teeth: long canines in the lower jaw, a row of small ones above
t = Body('teeth', mat='horn', res=.0009 if PRE else .0005, tris=700, tex=.5)
for z, q in ((.450, .0042), (.436, .0052), (.420, .0060), (.404, .0050), (.390, .0036)):
    x = float(np.interp(z, [.385, .425, .449, .460], [.0205, .0180, .0135, .007])); y = float(YM(z)); t.tube([[x, y - .0030, z, .0014], [x * .97, y - .0030 + q * .6, z - .0004, .0011], [x * .93, y - .0030 + q, z - .0016, .0006]], 'jaw', k=.0005)
t.paint = hexc('#e9e2c8'); t.veins = False
# ---- fins: thin webs on rays
f = Body('fins', mat='wet', res=.0019 if PRE else .00105, tris=4600, tex=.75); FN = []; ft = (.0024, .0013) if not PRE else (.0032, .0026)
FN.append(Fin([0, .0385, -.095], [0, -.10, -1], [0, 1, -.02], [(0, -.012), (.010, .012), (.030, .046), (.050, .064), (.072, .066), (.090, .052), (.102, .030), (.100, .012), (.092, -.010)], *ft, (.030, -.075), 'dorsal', nr=19).add(f))
FN.append(Fin([0, -.0360, -.110], [0, .12, -1], [0, -1, -.02], [(0, -.012), (.012, .012), (.030, .042), (.048, .057), (.068, .056), (.084, .040), (.092, .020), (.088, -.010)], *ft, (.030, -.070), 's3', nr=17).add(f))
FN.append(Fin([0, 0, -.318], [0, 1, 0], [0, 0, -1], [(-.020, -.022), (-.030, .010), (-.056, .050), (-.082, .088), (-.094, .122), (-.080, .126), (-.052, .108), (-.022, .084), (0, .074), (.022, .084), (.052, .108), (.080, .126), (.094, .122), (.082, .088), (.056, .050), (.030, .010), (.020, -.022)], *ft, (0, -.060), 's5', nr=25).add(f))
FN.append(Fin([.0365, -.0305, .222], [-.10, .25, -.90], [.72, -.50, -.62], [(-.004, -.006), (-.004, .020), (.004, .044), (.016, .055), (.028, .050), (.034, .032), (.030, .010), (.022, -.006)], *ft, (.010, -.030), 'l_pec', bend=-.006, nr=13).add(f))
FN.append(Fin([.0230, -.0440, .010], [0, .12, -1], [.62, -.72, -.45], [(-.004, -.008), (-.002, .018), (.008, .040), (.020, .049), (.032, .042), (.036, .024), (.032, -.008)], *ft, (.012, -.035), 's2', bend=-.004, nr=11).add(f))
def fsel(P): D = np.stack([q(A(P)) for q in FN], 1); return np.argmin(D, 1)
def fr(P):
    k = fsel(P); Q = A(P); a = np.zeros(len(P)); v = np.zeros(len(P))
    for i, q in enumerate(FN): m = k == i; a[m], v[m] = q.rays(Q[m]) if m.any() else (0, 0)
    return k, a, v
def fdet(P, N): k, a, v = fr(P); sp = np.where(v > .42, 2, 1) ; r = np.abs(np.modf(np.abs(a) * sp)[0] - .5) * 2; return .00045 * sst(.35, 1, r) * (1 - .6 * v) + .00012 * np.sin(v * 130) * sst(.5, 1, r)
f.detail = fdet
def fpaint(c):
    k, a, v = fr(c.P); r = np.abs(np.modf(np.abs(a) * np.where(v > .42, 2, 1))[0] - .5) * 2; col = mix(C['fin'], C['finr'], sst(.35, 1., v) * .55); col = mix(col, C['side'], sst(.25, .0, v) * .7); bl = np.stack([a * .28, v * 2.6, k * 7.1], 1); n = noise(bl, 1.5, 2) + .4 * noise(bl, 3.1, 5); col = mix(col, C['find'], sst(.14, .36, n) * .75 * (k < 3)); col = mix(col, C['find'], sst(.2, .45, n) * .4 * (k >= 3)); return col * (.78 + .34 * sst(.2, .9, r) + .1 * noise(c.P, 300))[:, None]
f.paint = fpaint; f.veins = lambda c: curse_veins(c.P, 20) * .5
f.wmat = lambda P, names: _fb(P, names)
def _fb(P, names):
    k = fsel(P); W = SK(P, names); I = {n: i for i, n in enumerate(names)}
    for i, q in enumerate(FN):
        m = k == i
        if q.bone in ('dorsal', 'l_pec'): _, v, _ = q.uvw(A(P)); w = sst(-.002, .012, v) * m; W = W * (1 - w)[:, None]; bn = np.where(P[:, 0] < 0, I['r_pec'], I['l_pec']) if q.bone == 'l_pec' else np.full(len(P), I['dorsal']); W[np.arange(len(P)), bn] += w
    return W
Creature('pike', 'mirrormere', 'Pike', BONES, atlas=1024, vein=20).add(b, e, t, f).bake(OUT, preview=PRE, q=(80, 55, 64, 58))
