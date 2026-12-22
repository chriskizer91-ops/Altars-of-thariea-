"The collared lizard of the Red Mesas: a big yellow head, two black collars, a teal body, long toes, a whip of a tail."
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from coldkit import *
OUT = sys.argv[2]; PRE = '--preview' in sys.argv; mm = lambda rows: [[q / 1000 for q in r] for r in rows]; m = lambda *r: [q / 1000 for q in r]
BONES = [('root', None, [0, 0, 0]), ('hips', 'root', m(0, 22, -35)), ('spine', 'hips', m(0, 24, 0)), ('chest', 'spine', m(0, 24, 38)), ('neck', 'chest', m(0, 26, 58)), ('head', 'neck', m(0, 29, 71)), ('jaw', 'head', m(0, 25, 76)), ('tail0', 'hips', m(0, 22, -55)), ('tail1', 'tail0', m(0, 19.6, -88)), ('tail2', 'tail1', m(0, 17.3, -120)), ('tail3', 'tail2', m(0, 14.5, -160)), ('tail4', 'tail3', m(0, 11.5, -200)), ('tail5', 'tail4', m(0, 9, -240)),
         ('l_fu', 'chest', m(14, 23, 45)), ('l_fl', 'l_fu', m(34, 18.5, 50)), ('l_ff', 'l_fl', m(40.5, 5, 58.5)), ('l_bu', 'hips', m(14, 23, -41)), ('l_bl', 'l_bu', m(40, 20, -31)), ('l_bf', 'l_bl', m(47, 5.5, -47))]
b = Long('body', res=.0006 if PRE else .00034, tris=12500, tex=1.0); b.helix = (.014, .055, lambda z: sst(-.035, -.075, z))
b.tube(mm([(0, 22, -66, 9, 7.6), (0, 22.5, -46, 12.5, 10), (0, 23.3, -24, 16.2, 11.2), (0, 23.6, 4, 17.6, 11.6), (0, 24.3, 29, 15.8, 11.2), (0, 25.4, 47, 12.6, 10.2), (0, 27, 60, 10.2, 9.2), (0, 28.6, 71, 11, 9.4)]), [('hips', 0), ('spine', .32), ('chest', .62), ('neck', .84), ('head', .96)], k=.004)
b.tube(mm([(0, 22, -52, 9.4, 8.2), (0, 19.8, -88, 7.5, 7.2), (0, 16, -140, 5.5, 5.4), (0, 11.8, -200, 3.8, 3.7), (0, 8.4, -255, 2.3, 2.3), (0, 6.6, -299, .9, .9)]), [('hips', 0), ('tail0', .06), ('tail1', .15), ('tail2', .28), ('tail3', .44), ('tail4', .60), ('tail5', .76)], k=.006, n=60)
b.ball(m(10.5, 25.5, 44), m(6.5, 6, 9), 'chest', k=.006); b.ball(m(9.5, 23.5, -44), m(7, 6.8, 10), 'hips', k=.006)
# head
b.tube(mm([(0, 29.5, 66, 10.6, 9), (0, 30.8, 76, 12.6, 9.6), (0, 30.8, 84.5, 11.6, 9), (0, 29.5, 92.5, 9.2, 7.2), (0, 28.2, 99.5, 6.5, 5.2), (0, 27.6, 103, 4.4, 3.8)]), 'head', k=.004, flat=2.3)
b.ball(m(8.6, 27, 75), m(5.6, 5.4, 8), 'head', k=.004); b.ball(m(4.2, 38.6, 79), m(4.6, 2.2, 6), 'head', k=.003)
b.tube(mm([(6.2, 38.4, 80, 1.6), (8.6, 39.0, 85.5, 2.1), (7.6, 36.6, 91, 1.7), (4.8, 33.4, 98, 1.3)]), 'head', k=.0025)       # brow and the ridge to the nose
E, RE = np.array(m(8.4, 34.9, 86.6)), .0034; O = unit(V(.90, .16, .34)); b.ball(E - np.asarray(O) * .0016, m(4.2, 4.1, 4.6), 'head', k=.002); _, S_, U_ = lids(b, E, RE, O, ('head', 'head'), wide=1.7, up=.85, low=.95, t=.00075, k=.0009)
b.tube(mm([(9.2, 25.8, 74, 1.7), (9.6, 25.9, 82, 1.7), (7.6, 26.2, 92, 1.6), (4.0, 26.4, 100.5, 1.5), (0, 26.6, 103.6, 1.5)]), 'head', k=.0022)       # upper lip
b.tube(mm([(0, 22, 69, 9.4, 4.2), (0, 21.4, 79, 10.6, 4.6), (0, 21.8, 91, 7.9, 3.8), (0, 22.8, 99, 4.6, 2.8), (0, 23.2, 102, 3, 2.2)]), 'jaw', k=.0022); b.tube(mm([(10.2, 22.6, 76, 1.8), (9.2, 23, 85, 1.7), (6.6, 23.4, 94, 1.6), (3.2, 23.8, 100.6, 1.5), (0, 23.9, 102.8, 1.4)]), 'jaw', k=.002)
ym = lambda z: np.interp(z * 1000, [70, 77, 84, 92, 104], [23.4, 24.0, 24.6, 24.7, 25.1]) / 1000; rim = lambda P: np.interp(P[:, 2] * 1000, [70, 77, 84, 92, 99, 103, 106], [12, 12, 11.2, 9, 6.2, 3, 0]) / 1000 - np.abs(P[:, 0])
def slit(P): g = np.maximum(b.res * 1.5, .00045 + .0018 * sst(.0015, .004, rim(P)) * sst(.079, .084, P[:, 2])); return np.maximum(np.abs(P[:, 1] - ym(P[:, 2])) - g, .0765 - P[:, 2])
fn(b, slit, m(-20, 18, 74), m(20, 31, 110), op='cut', k=.0004)
b.ball(m(11.8, 29.4, 71.6), m(2.6, 2.7, 1.6), None, op='cut', k=.0012); b.ball(m(3.0, 30.8, 101.4), m(.8, .7, .9), None, op='cut', k=.0005)      # ear, nostril
# legs
b.tube(mm([(11, 25, 45, 5.2), (23, 24, 47, 4.9), (34, 18.8, 50, 3.6), (38, 12, 54, 3.3), (40.5, 5.4, 58.5, 2.2), (42, 3.0, 62, 2.7, 1.8)]), [('chest', 0), ('l_fu', .16), ('l_fl', .53), ('l_ff', .84)], k=.0035)
b.tube(mm([(10, 24, -42, 7.4), (25, 25.2, -36, 7.0), (39.5, 20.5, -31, 4.5), (44, 13.5, -39, 4.1), (47, 6, -47, 2.5), (50, 3.0, -41, 3.0, 1.9)]), [('hips', 0), ('l_bu', .15), ('l_bl', .50), ('l_bf', .80)], k=.0035)
TIPS = []
for base, bn, S in (((42, 2.4, 62), 'l_ff', ((-.75, 8), (-.25, 11.5), (.15, 13.5), (.55, 13), (1.15, 9))), ((50, 2.4, -41), 'l_bf', ((-.70, 8), (-.25, 12.5), (.08, 17), (.38, 23), (1.10, 13)))):
    for a, L in S:
        d = np.array([np.sin(a), 0, np.cos(a)]); sd = np.array([d[2], 0, -d[0]]); p = np.array(base, float); q = lambda u, h, r: (*(p + d * L * u + [0, h, 0]), r); b.tube(mm([q(.02, 0, 1.45), q(.35, .9, 1.15), q(.62, .1, 1.05), q(.85, -.7, .85), q(1.0, -.4, .75), q(1.13, -1.2, .35)]), bn, k=.0012); TIPS.append((p + d * L * 1.08) / 1000)
TIPS = np.array(TIPS); A = lambda P: np.stack([np.abs(P[:, 0]), P[:, 1], P[:, 2]], 1)
def folds(P): x, y, z = np.abs(P[:, 0]), P[:, 1], P[:, 2]; return .00035 * sst(.016, .02, y) * 0 + .0005 * np.sin((z * 1000 + x * 260) * 1.15) * sst(.046, .051, z) * sst(.068, .063, z) * sst(.03, .02, y) + .00045 * fbm(P, 70, 2, 3)
b.shape_noise = lambda P: folds(P) * sst(.0006, .0018, np.abs(P[:, 1] - ym(P[:, 2])) + .01 * (P[:, 2] < .074))
TZ = np.array([-.300, -.255, -.2, -.14, -.088, -.05]); LAT = lattice(lambda z: np.interp(z, TZ, m(6.6, 8.4, 11.8, 16, 19.8, 22)), TZ, m(1.2, 2.4, 3.8, 5.5, 7.4, 9.2), 26, 1.3, 1.55)
tl = lambda P: sst(-.050, -.064, P[:, 2]) * (np.abs(P[:, 0]) < .0125)
def gran(P): big = sst(.064, .072, P[:, 2]); a = cells(A(P), 640, 4); c = cells(A(P), 430, 5); return a[0] * (1 - big) + c[0] * big, (a[1] - a[0]) * (1 - big) + (c[1] - c[0]) * big, a[2]
def fine(P, N): d1, dd, w = gran(P); L = LAT(P); t = tl(P); keel = sst(.25, .05, np.abs(L[3])); return .00013 * sst(.0, .35, dd) * (1 - t) + .00005 * (1 - d1) * (1 - t) + t * (.00020 * L[0] + .00007 * keel) * np.interp(P[:, 2], TZ, (.3, .5, .8, 1, 1.1, 1.1))
b.detail = fine; b.keep = lambda v: np.maximum(sst(.066, .076, v[:, 2]) * .85, sst(.010, .005, v[:, 1]) * (np.abs(v[:, 0]) > .03) * .75)
def bind(P, names):
    W = b.weights(P, names=names); I = {n: i for i, n in enumerate(names)}; up = P[:, 1] > ym(P[:, 2]); hd = P[:, 2] > .0765; j, h = I['jaw'], I['head']; W[up & hd, h] += W[up & hd, j]; W[up & hd, j] = 0
    k = (~up & (np.abs(P[:, 0]) < .02)) * sst(.0755, .082, P[:, 2]); mv = W[:, h] * k; W[:, h] -= mv; W[:, j] += mv; back = sst(.077, .069, P[:, 2]); mv = W[:, j] * back; W[:, j] -= mv; W[:, h] += mv * .5; W[:, I['neck']] += mv * .5; return W / W.sum(1, keepdims=True)
b.wmat = bind
C = {k: hexc(v) for k, v in dict(body='#2f9a92', back='#23716f', blue='#3f8fb0', belly='#dcd9b8', dot='#e2e6c4', head='#d3b83c', headp='#ecdf96', col='#14120f', colw='#efeadb', leg='#3c8d80', toe='#b8a860', tail='#8fa070').items()}
def paint(c):
    P, x, y, z, up = c.P, c.ax, c.y, c.z, c.N[:, 1]; Q = A(P); d1, dd, w = gran(P); L = LAT(P); t = tl(P); g = fbm(P, 60, 3, 2)
    col = mix(C['body'], C['back'], sst(.25, .95, up + .3 * g)); col = mix(col, C['blue'], sst(-.1, .35, fbm(P, 34, 2, 8)) * .35 * sst(-.1, .4, up)); bar = sst(.3, .85, np.sin(z * 330 + 14 * x)) * sst(-.052, -.04, z) * sst(.045, .035, z) * sst(.0, .5, up); col = mix(col, C['back'] * .62, bar * .55)       # dim crossbars
    col = mix(col, C['tail'], sst(-.07, -.20, z) * .75); tb = sst(.1, .7, np.sin(z * 420)) * sst(-.06, -.10, z); col = mix(col, C['back'] * .6, tb * .45 * sst(-.3, .3, up))
    lg = (x > .019) | ((x > .0165) & (z < -.02)); col = mix(col, C['leg'], lg * .7); col = mix(col, C['toe'], sst(.013, .005, y) * sst(.03, .036, x) * .8); col = mix(col, C['belly'], sst(-.25, -.75, up) * sst(.026, .018, y) * .95)
    q = np.stack([Q[:, 0] + .0, Q[:, 1], Q[:, 2]], 1); s1 = cells(q, 185, 7); s2 = cells(q, 300, 8); dots = np.maximum(sst(.36, .27, s1[0]) * (s1[2] > .30), sst(.30, .2, s2[0]) * (s2[2] > .62)) * sst(-.55, -.1, up) * (z < .046) * (1 - .6 * sst(-.1, -.2, z)); col = mix(col, C['dot'], dots * .85)
    zz = z + .20 * (y - .026) - .10 * x; ring = lambda z0, h: sst(h, h * .72, np.abs(zz - z0 + .0006 * noise(P, 300))); rk = sst(-.55, -.2, up) * sst(.0148, .0132, x + .6 * np.maximum(0, .0195 - y)); col = mix(col, C['colw'], ring(.0545, .0088) * rk); col = mix(col, C['col'], ring(.0488, .0033) * rk * sst(.0008, .0022, x)); col = mix(col, C['col'], ring(.0600, .0037) * rk * sst(.0004, .0016, x))
    hd = sst(.0630, .0660, zz + 0 * x); hc = mix(C['head'], C['headp'], np.maximum(sst(.0265, .0235, y), sst(.1, .5, fbm(P, 110, 2, 4)) * .35)); hc = mix(hc, C['head'] * V(.62, .60, .55), sst(.0, .5, fbm(P, 150, 2, 6)) * .35 * sst(.0, .5, up)); hc = mix(hc, hexc('#d98a35'), sst(.024, .019, y) * sst(.062, .07, z) * .35)
    e = np.linalg.norm(Q - E, axis=1); hc = mix(hc, C['headp'] * 1.03, sst(.0052, .0043, e) * .6); ear = np.linalg.norm((Q - m(11.2, 29.4, 71.6)) / V(1, 1, .7), axis=1); hc = mix(hc, hexc('#2a1c12'), sst(.0028, .0016, ear)); hc = mix(hc, hexc('#1c140c'), sst(.0011, .0006, np.linalg.norm(Q - m(3.0, 30.8, 101.6), axis=1)))
    ins = sst(.0010, .0022, rim(P)) * (np.abs(y - ym(z)) < .0028) * (z > .078) * (c.ao < .5); hc = mix(hc, hexc('#3a2030'), ins); hc = mix(hc, hc * .7, sst(.0009, .0004, np.abs(y - ym(z))) * (z > .076) * .8); col = mix(col, hc, hd)
    tip = np.min(np.linalg.norm(Q[:, None] - TIPS[None], axis=2), axis=1) if len(Q) < 400000 else np.concatenate([np.min(np.linalg.norm(q_[:, None] - TIPS[None], axis=2), axis=1) for q_ in np.array_split(Q, 1 + len(Q) // 200000)]); col = mix(col, hexc('#231a12'), sst(.0015, .0009, tip))
    groove = (1 - t) * sst(.16, .0, dd) + t * sst(.45, .15, L[0]); col = col * (1 - .30 * groove + .12 * (w - .5) * (1 - t) + .16 * (L[1] - .5) * t)[:, None]; return col * (1 + .22 * (swatch('skin', P[:, 0] * 40 + y * 20, z * 40) - .55))[:, None]
b.paint = paint
e = Body('eye', mat='eye', res=.00036 if PRE else .00018, tris=450, tex=2.5); e.ball(E.tolist(), RE, 'head'); e.veins = False
def eye(c): d = unit(A(c.P) - E); a, u = d @ S_, d @ U_; f = d @ np.asarray(O); r = np.sqrt(a * a + u * u); col = mix(hexc('#c98f2c'), hexc('#7a4a18'), sst(-.2, .5, noise(np.stack([np.arctan2(u, a) * 6, r * 3, 0 * r], 1), 2))); col = mix(col, hexc('#f0cf6a'), sst(.50, .44, r)); col = mix(col, hexc('#1a110a'), sst(.72, .86, r)); return mix(col, hexc('#050403'), np.maximum(sst(.41, .36, r), (f < 0) * 1.))
e.paint = eye
Creature('lizard', 'mesas', 'Collared lizard', BONES, atlas=896, vein=60).add(b, e).bake(OUT, preview=PRE, q=(70, 34, 54, 48))
