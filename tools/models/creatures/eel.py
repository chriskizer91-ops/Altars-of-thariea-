"The eel of Bogmire Fen: a metre of slime, a small sly head, one long fin running round the tail."
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from coldkit import *
OUT = sys.argv[2]; PRE = '--preview' in sys.argv; A = lambda P: np.stack([np.abs(P[:, 0]), P[:, 1], P[:, 2]], 1)
BONES = [('root', None, [0, 0, 0]), ('head', 'root', [0, 0, .42]), ('jaw', 'head', [0, -.004, .460])] + [('s%d' % k, 's%d' % (k - 1) if k else 'head', [0, 0, .38 - .09 * k]) for k in range(10)] + [('l_pec', 'head', [.019, -.004, .382]), ('dorsal', 's4', [0, .02, 0])]
JN = [('head', .42)] + [('s%d' % k, .38 - .09 * k) for k in range(10)]; SK = chain(JN, 1.2)
ZR = np.array([-.515, -.49, -.43, -.33, -.20, -.05, .10, .25, .36, .41, .44]); RS = np.array([.0014, .0030, .0070, .0125, .0185, .0235, .0250, .0245, .0225, .0205, .0190]); RU = np.array([.0030, .0085, .0170, .0230, .0265, .0275, .0268, .0250, .0230, .0205, .0180])
b = Long('body', mat='wet', res=.0013 if PRE else .00066, tris=11000, tex=1.0); b.helix = (.04, .26, None)
b.tube([[0, 0, z, a, u] for z, a, u in zip(ZR, RS, RU)], 's4', k=.004, n=40)
b.tube([[0, .000, .425, .0195, .0180], [0, .0010, .450, .0175, .0150], [0, .0014, .472, .0142, .0112], [0, .0010, .490, .0104, .0078], [0, .0003, .4990, .0066, .0052]], 'head', k=.006, flat=2.2)
b.ball([.0125, .001, .432], [.0095, .0125, .020], 'head', k=.007); b.ball([.0050, .0125, .442], [.0065, .0036, .016], 'head', k=.010)       # jaw muscles bulging behind the eyes
b.tube([[0, -.0085, .430, .0160, .0085], [0, -.0078, .458, .0140, .0062], [0, -.0058, .480, .0108, .0048], [0, -.0040, .4965, .0072, .0038], [0, -.0032, .5030, .0040, .0028]], 'jaw', k=.004)
b.tube([[.0150, -.0010, .4600, .0024], [.0128, .0002, .4750, .0024], [.0094, .0002, .4890, .0023], [.0040, -.0002, .4990, .0020], [0, -.0002, .5005, .0020]], 'head', k=.003)      # soft lips
b.tube([[.0148, -.0062, .4600, .0024], [.0126, -.0048, .4760, .0024], [.0092, -.0040, .4910, .0023], [.0040, -.0036, .5015, .0020], [0, -.0034, .5035, .0020]], 'jaw', k=.003)
YM = lambda z: np.interp(z, [.448, .458, .475, .505], [-.0060, -.0040, -.0024, -.0019]); rim = lambda P: np.interp(P[:, 2], [.45, .46, .475, .49, .50, .505], [.0170, .0168, .0145, .0112, .0060, 0]) - np.abs(P[:, 0])
def slit(P): g = np.maximum(b.res * 1.4, .0006 + .0016 * sst(.005, .009, rim(P)) * sst(.460, .470, P[:, 2])); return np.maximum(np.abs(P[:, 1] - YM(P[:, 2])) - g, .4565 - P[:, 2])
fn(b, slit, [-.03, -.012, .450], [.03, .006, .512], op='cut', k=.0008)
E, RE = np.array([.0113, .0070, .4705]), .0046; O = unit(V(.80, .42, .30)); b.ball(E - np.asarray(O) * .0016, [.0058, .0055, .0064], 'head', k=.004); _, S_, U_ = lids(b, E, RE, O, ('head', 'head'), wide=1.7, up=1.3, low=1.3, t=.0008, k=.0012)
b.tube([[.0040, .0040, .4960, .0014], [.0052, .0052, .5005, .0012], [.0056, .0056, .5025, .0008]], 'head', k=.002); b.ball([.0082, .0074, .4830], [.0011, .0009, .0014], None, op='cut', k=.0008)     # tube nostrils in front, a pore behind
b.tube([[.0225, .0065, .3960, .0018], [.0240, -.0020, .3925, .0024], [.0205, -.0110, .3960, .0018]], None, op='cut', k=.004)       # the small gill slit
# the fin fold, in one piece round the tail
fd = lambda z: .0125 * np.sqrt(sst(.135, .06, z)) * (1 + .15 * sst(-.2, -.4, z)); fa = lambda z: .0110 * np.sqrt(sst(-.03, -.09, z)) * (1 + .25 * sst(-.2, -.4, z)); top = lambda z: np.interp(z, ZR, RU); TW = .00175 if not PRE else .0019
def fold(P):
    z = P[:, 2]; hi = top(z) + fd(z) - .001; lo = -top(z) - fa(z) + .001; end = (np.sqrt((np.maximum(-z - .425, 0) / .092) ** 2 + (P[:, 1] / .0305) ** 2) - 1) * .026; box = np.maximum(P[:, 1] - hi, lo - P[:, 1]); e = np.where(z < -.425, np.maximum(end, box), box); rt = np.clip((np.abs(P[:, 1]) - top(z)) / .012, 0, 1); return np.maximum(np.maximum(e, z - .135), np.abs(P[:, 0]) - (TW * 1.5 - TW * .5 * rt))
fn(b, fold, [-.004, -.045, -.522], [.004, .046, .137], 's4', k=.004)
b.shape_noise = lambda P: .0005 * fbm(P, 40, 2, 3) * sst(.0010, .0030, np.abs(P[:, 1] - YM(P[:, 2])) + .1 * (P[:, 2] < .45)) - .0010 * sst(.0022, .0, np.abs(P[:, 1] - .003 + .002)) * sst(.40, .37, P[:, 2]) * sst(-.46, -.40, P[:, 2]) * (np.abs(P[:, 0]) > .003)
isfin = lambda P: sst(-.0010, .0016, np.abs(P[:, 1]) - top(P[:, 2])) * (P[:, 2] < .135) + (P[:, 2] < -.500) * 1.
def fine(P, N):
    fnn = np.clip(isfin(P), 0, 1); ray = np.sin(P[:, 2] * 1750 + P[:, 1] * np.sign(P[:, 1]) * 700); pore = np.exp(-((np.abs(P[:, 1] - .001) / .0011) ** 2 + ((np.modf((P[:, 2] + 1) / .011)[0] - .5) * 9) ** 2)) * (P[:, 2] < .40); d1, dd, w = cells(A(P) * V(1, 1, .45), 620, 3); return .00020 * ray * fnn + (1 - fnn) * (.00022 * fbm(P * V(1, 1, .35), 190, 3) + .00010 * sst(0, .3, dd) - .0005 * pore + .0003 * np.sin(P[:, 2] * 900 + 6 * noise(P, 60)) * sst(.0, .5, noise(P, 25, 4)) * .5)
b.detail = fine; b.keep = lambda v: np.maximum(sst(.38, .44, v[:, 2]) * .30, np.clip(isfin(v), 0, 1) * .22)
def bind(P, names):
    W = SK(P, names); I = {n: i for i, n in enumerate(names)}; j = (P[:, 1] < YM(P[:, 2])) * sst(.446, .464, P[:, 2]); h = W[:, I['head']] * j; W[:, I['head']] -= h; W[:, I['jaw']] += h; return W
b.wmat = bind
C = {k: hexc(v) for k, v in dict(back='#2a2a18', side='#6a6330', gold='#a08f45', belly='#dcd09c', fin='#4a4422', find='#17160d').items()}
def paint(c):
    P, y, z, up = c.P, c.y, c.z, c.N[:, 1]; v = y / np.interp(z, ZR, RU); g = fbm(P * V(1, 1, .5), 34, 3, 2); col = mix(C['side'], C['back'], sst(.0, .60, v + .30 * g)); col = mix(col, C['gold'], sst(-.0, -.30, v + .18 * g) * .8); col = mix(col, C['belly'], sst(-.34, -.68, v + .15 * g))
    mot = sst(.10, .35, fbm(P, 62, 3, 7)) * sst(-.55, -.1, v); col = mix(col, C['back'] * .8, mot * .55); col = mix(col, C['gold'], sst(.25, .5, noise(P, 150, 8)) * sst(-.4, .1, v) * .30)
    fnn = np.clip(isfin(P), 0, 1); edge = np.where(y > 0, (y - top(z)) / np.maximum(fd(z), 1e-4), (-y - top(z)) / np.maximum(fa(z), 1e-4)); edge = np.maximum(edge * (z > -.49), np.where(z < -.425, np.sqrt((np.maximum(-z - .425, 0) / .092) ** 2 + (y / .0305) ** 2) ** 3, 0)); fc = mix(C['fin'], C['gold'], (np.sin(z * 1750 + np.abs(y) * 700) * .5 + .5) * .30); fc = mix(fc, C['find'], sst(.55, .95, edge) * .75); col = mix(col, fc, fnn * .9)
    e = np.linalg.norm(A(P) - E, axis=1); col = mix(col, C['back'] * .7, sst(.0085, .0062, e) * .5); lip = sst(.0034, .0018, np.abs(y - YM(z))) * sst(.450, .458, z); col = mix(col, C['gold'] * .9, lip * .5); ins = sst(.0025, .0045, rim(P)) * (np.abs(y - YM(z)) < .0035) * (z > .459) * (c.ao < .5); col = mix(col, hexc('#7c443e'), ins); col = mix(col, hexc('#120e08'), sst(.0018, .0010, np.linalg.norm(A(P) - V(.0082, .0078, .483), axis=1))); gl = np.linalg.norm((A(P) - V(.0235, -.002, .3935)) / V(1, 2.6, 1), axis=1); col = mix(col, C['find'], sst(.0048, .0022, gl) * .85)
    return col * (1 + .30 * (swatch('skin', y * 14 + P[:, 0] * 9, z * 5) - .55))[:, None]
b.paint = paint; b.veins = lambda c: curse_veins(c.P, 22)
e = Body('eye', mat='eye', res=.0006 if PRE else .00026, tris=400, tex=2.2); e.ball(E.tolist(), RE, 'head'); e.veins = False
def eye(c): d = unit(A(c.P) - E); a, u, f = d @ S_, d @ U_, d @ np.asarray(O); r = np.sqrt(a * a + u * u); col = mix(hexc('#d2b43a'), hexc('#7a6420'), sst(-.2, .5, noise(np.stack([np.arctan2(u, a) * 5, r * 4, 0 * r], 1), 2))); col = mix(col, hexc('#f0dc78'), sst(.54, .48, r)); col = mix(col, hexc('#17120a'), sst(.72, .86, r)); return mix(col, hexc('#050504'), np.maximum(sst(.46, .40, r), (f < 0) * 1.))
e.paint = eye
p = Body('pectoral', mat='wet', res=.0011 if PRE else .0006, tris=900, tex=.8); PF = Fin([.0200, -.0030, .384], [-.10, 1, -.25], [.62, -.12, -.78], [(-.0045, -.005), (-.0085, .010), (-.0100, .020), (-.0060, .0275), (.0010, .0300), (.0080, .0270), (.0105, .0190), (.0085, .009), (.0045, -.005)], .0015, .0008 if not PRE else .0014, (0, -.012), 'l_pec', bend=.004, nr=15).add(p)
p.detail = lambda P, N: .00035 * np.cos(PF.rays(A(P))[0] * 2 * np.pi); p.paint = lambda c: mix(mix(C['side'], C['gold'], (np.cos(PF.rays(A(c.P))[0] * 2 * np.pi) * .5 + .5) * .5), C['find'], sst(.6, 1., PF.rays(A(c.P))[1]) * .55); p.veins = False
Creature('eel', 'bogmire', 'Eel', BONES, atlas=1024, vein=22).add(b, e, p).bake(OUT, preview=PRE, q=(80, 55, 64, 58))
