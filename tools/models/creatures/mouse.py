"The harvest mouse. Sculpted ten times its size (easier on the numbers) and written at its true size: 6 cm of russet mouse with a curling tail."
from small_bits import *
KIND = sys.argv[1] if len(sys.argv) > 1 else 'harvestmouse_swarm'; OUT = sys.argv[2]; PRE = '--preview' in sys.argv; SW = KIND == 'harvestmouse_swarm'
BONES = [('root', None, [0, 0, 0]), ('hips', 'root', [0, .21, -.18]), ('spine', 'hips', [0, .21, 0]), ('chest', 'spine', [0, .19, .18]), ('neck0', 'chest', [0, .215, .29]), ('neck1', 'neck0', [0, .24, .35]), ('head', 'neck1', [0, .255, .40]), ('jaw', 'head', [0, .225, .47]), ('ear_l', 'head', [.055, .325, .41]),
         ('tail0', 'hips', [0, .180, -.39]), ('tail1', 'tail0', [0, .174, -.54]), ('tail2', 'tail1', [0, .160, -.70]), ('l_fu', 'chest', [.075, .15, .235]), ('l_fl', 'l_fu', [.085, .09, .20]), ('l_ff', 'l_fl', [.075, .028, .245]), ('l_bu', 'hips', [.10, .17, -.16]), ('l_bl', 'l_bu', [.120, .085, -.09]), ('l_bf', 'l_bl', [.100, .030, -.215])]
b = Body('body', res=.0028 if PRE else .00128, tris=2360 if SW else 7000, tex=1.0)
b.tube([[0, .175, .27, .085, .095], [0, .178, .17, .112, .122], [0, .190, .03, .132, .148], [0, .196, -.12, .143, .160], [0, .185, -.25, .124, .138], [0, .162, -.355, .070, .078]], [('chest', 0), ('spine', .32), ('hips', .60)], k=.03, n=110)
b.ball([.085, .150, -.15], [.055, .095, .100], 'hips', k=.04, rot=(-.3, 0, .1)); b.ball([.108, .110, -.115], [.036, .062, .070], [('l_bu', 0)], k=.03)                       # haunch, thigh
b.tube([[.112, .095, -.10, .034, .042], [.118, .066, -.105, .026, .032], [.108, .042, -.165, .017, .021], [.100, .030, -.210, .014, .016]], [('l_bu', 0), ('l_bl', .30), ('l_bf', .92)], k=.02)
b.tube([[.100, .024, -.215, .014, .015], [.103, .017, -.150, .017, .013], [.108, .015, -.085, .022, .012]], 'l_bf', k=.012)
b.ball([.062, .150, .235], [.040, .062, .052], 'chest', k=.03); b.tube([[.072, .145, .235, .034, .040], [.085, .095, .205, .023, .028], [.080, .060, .225, .016, .018], [.075, .030, .245, .0125, .014], [.075, .017, .270, .016, .012]], [('l_fu', 0), ('l_fl', .35), ('l_ff', .78)], k=.02)
toes(b, None, [.075, .012, .272], [0, 0, 1], 4, .9, .0072, .036, 'l_ff', k=.004); toes(b, None, [.109, .012, -.080], [.06, 0, 1], 4 if SW else 5, .85, .0078, .046, 'l_bf', k=.004)
b.tube([[0, .185, .22, .100, .110], [0, .215, .32, .090, .098], [0, .245, .40, .080, .086]], [('chest', 0), ('neck0', .3), ('neck1', .6), ('head', .9)], k=.05)
H0, H1 = A(0, .262, .375), A(0, .200, .598); L = np.linalg.norm(H1 - H0); hx = unit(H1 - H0); up = np.cross(hx, [1, 0, 0]); up = up if up[1] > 0 else -up
h = lambda t, u, x=0.: (H0 + hx * t * L + up * u + A(x, 0, 0)).tolist()
b.tube([h(.0, .0) + [.070, .072], h(.20, .004) + [.084, .083], h(.42, .002) + [.080, .076], h(.62, -.002) + [.058, .058], h(.80, -.005) + [.038, .041], h(.92, -.007) + [.025, .029], h(.985, -.006) + [.013, .015]], 'head', k=.03, side=[1, 0, 0])
b.ball(h(.40, -.028, .044), [.034, .040, .055], 'head', k=.03, axis=hx); b.ball(h(.84, -.012, .017), [.020, .020, .030], 'head', k=.010, axis=hx)          # cheeks, whisker pads
b.tube([h(.50, -.050) + [.030, .016], h(.76, -.040) + [.017, .012], h(.86, -.036) + [.010, .009]], [('head', 0), ('jaw', .3)], k=.012); b.tube([h(.70, -.030, .036) + [.004], h(.86, -.030, .020) + [.004], h(.95, -.024, .0) + [.004]], 'head', k=.006, op='cut')
b.ball(h(1.0, -.001), [.0115, .0090, .0085], 'head', k=.006, axis=hx)                              # nose
EC, ER, EL = h(.535, .020, .0535), .0285, (.80, .38, .46); b.ball(EC, ER * 1.06, 'head', k=.012); b.ball(np.array(EC) + unit(A(*EL)) * ER * .72, ER * 1.02, 'head', k=.004, op='cut')
ear = cup(b, [.044, .310, .405], [.52, .84, -.14], [.42, .10, .90], .118, .062, 'ear_l', wid=(.42, .74, .96, 1.0, .92, .70, .16), depth=.27, wall=.0095 if not PRE else .012, k=.016, bend=(0, 0, -.006), start=.14, inner=.88, kc=.005)
T = [[0, .180, -.34], [0, .182, -.43], [0, .172, -.56], [0, .160, -.68], [0, .172, -.78], [0, .220, -.850], [0, .275, -.848], [0, .300, -.803], [0, .282, -.766]]
b.tube([[*p, r, r] for p, r in zip(T, (.034, .021, .0175, .0150, .0130, .0112, .0095, .0080, .0055))], [('hips', 0), ('tail0', .06), ('tail1', .28), ('tail2', .50)], k=.022, n=60)
b.shape_noise = lambda P: .006 * fbm(P, 9, 3, 3) * sst(.05, .12, P[:, 1]) * sst(-.36, -.3, P[:, 2]) * sst(.45, .38, P[:, 2])
b.keep = lambda v: np.maximum(sst(.42, .50, v[:, 2]) * .75, np.maximum(sst(.31, .335, v[:, 1]) * .65 * (v[:, 2] > .3), .25 * sst(.05, .02, v[:, 1])))
is_ear = lambda P: sst(.322, .345, P[:, 1]) * (P[:, 2] > .33); is_tail = lambda P: sst(-.375, -.405, P[:, 2]); bare = lambda P: np.maximum(is_tail(P), np.maximum(sst(.040, .026, P[:, 1]), is_ear(P)))
def flow(P, N):
    d = np.tile(V(0, -.35, -1), (len(P), 1)); lg = sst(.10, .06, P[:, 1])[:, None]; d = d * (1 - lg) + V(0, -1, 0) * lg; hk = (sst(.36, .42, P[:, 2]))[:, None]; d = d * (1 - hk) - hx.astype(F) * hk; e = is_ear(P)[:, None]; d = d * (1 - e) + V(0, 1, 0) * e; return d + .3 * np.stack([noise(P, 5, i) for i in range(3)], 1)
fine = lambda P: 1 - .45 * sst(.38, .48, P[:, 2]); Fur.dots = 256 if SW else 512; Fur.soft = (.0026 if SW else .0010) * SOFT
def tuft(P): return sst(.36, .30, P[:, 2]) * (1 - bare(P)) * sst(.08, .12, P[:, 1]) * (1 + 1.5 * sst(-.25, -.33, P[:, 2])), 1.0, .24
b.coats = [Fur(flow, lambda P: ((.056 if SW else .046) * fine(P), (.0145 if SW else .0105) * fine(P)), height=lambda P: .0011 * fine(P) * (1 - bare(P)) + 1e-5, cover=2.5, fray=.9, seed=3, tufts=24 if SW else 240, tuft=tuft)]; b.coats[0].tuftw = 1.6
C = {k: hexc(v) for k, v in dict(back='#a5602a', side='#cd8743', belly='#f0e8da', pink='#e0a896', nose='#d98d80', dark='#3a2012', tail='#a9785a', tailb='#dcb7a0', inn='#efbba8', rim='#b87a48').items()}
def paint(c):
    P = absx(c); y, z, un = c.y, c.z, c.N[:, 1]; n = fbm(c.P, 5, 4, 2); col = mix(C['side'], C['back'], sst(.05, .85, un + .25 * n)); col = mix(col, C['dark'], (c.id > .72) * sst(.5, .95, c.s) * sst(-.1, .6, un) * .30)
    line = .108 + .026 * sst(.18, .30, z) - .040 * sst(.02, -.08, z) * sst(.08, .11, c.ax) + .012 * n; col = mix(col, C['belly'], sst(line + .010, line - .010, y) * (z > -.40)); hk = sst(.37, .43, z); t = (P - V(*H0)) @ hx.astype(F) / L; vis = (P - V(*H0)) @ up.astype(F); e = is_ear(c.P)
    col = mix(col, C['belly'], hk * sst(-.014, -.030, vis + .010 * sst(.7, .95, t)) * .95); col = mix(col, C['back'], hk * (1 - e) * sst(.02, .055, vis) * .35); ex = np.linalg.norm(P - V(*EC), axis=1); col = mix(col, C['dark'], hk * sst(.0385, .0315, ex) * .9)
    ns = np.linalg.norm((P - V(*h(1.01, -.003))) / V(.017, .015, .016), axis=1); col = mix(col, C['nose'], sst(1.25, .8, ns)); col = mix(col, C['pink'] * .7, hk * sst(.0050, .0020, np.abs(vis + .030)) * sst(.68, .76, t) * .6)
    s, a, f = ear(P); fn = c.N * np.where(c.x < 0, -1, 1)[:, None] ** V(1, 0, 0); inn = sst(.05, .45, fn @ ear.front.astype(F)) * sst(.98, .84, np.abs(a)) * sst(.06, .2, s) * e; col = mix(col, C['rim'], e * .7); col = mix(col, mix(C['inn'], C['pink'] * .82, sst(.5, .1, np.abs(a)) * sst(.9, .3, s)), inn * .95)
    tk = is_tail(c.P); ring = .5 + .5 * np.sin(cKDTree(spline(T, 400)[:, :3]).query(P)[1] * .9); col = mix(col, mix(C['tailb'], C['tail'], sst(-.3, .4, un)) * (.92 + .12 * ring)[:, None], tk); ft = sst(.042, .028, y) * (z > -.30); col = mix(col, C['pink'], ft)
    st = swatch('fur', c.t * .35 + c.id * 7, c.s * .8 + c.id * 3); q = 1 - bare(c.P); return np.clip(col * (1 + .26 * q * (st - .6))[:, None] * (.95 + .07 * c.s * q + .06 * (c.id - .5) * q + .05 * n)[:, None], .06, .945)
b.paint = paint; b.veins = lambda c: curse_veins(c.P, 12)
e = Body('eye', mat='eye', res=.0022, tris=150 if SW else 380, tex=.8); e.ball(EC, ER, 'head'); e.veins = False; e.paint = hexc('#0c0807')
wh = [(h(.86 - .05 * (i % 2), -.006 - .010 * (i // 2), .032), (1, .16 - .30 * (i // 2), .12 - .55 * (i % 2)), .115 * (1 - .12 * (i % 2)), .10 + .08 * (i // 2)) for i in range(4 if SW else 7)]
w = whiskers(wh, .0011, '#e6dccb')
class Tenth(Creature):
    "written at a tenth of the sculpted size"
    def _write(s, out, G, *a): s.bones = [(n, p, [x * .1 for x in q]) for n, p, q in s.bones]; return super()._write(out, [(m, [(P * F(.1), N, U, W, I) for P, N, U, W, I in l]) for m, l in G], *a)
Tenth(KIND, 'harvest', 'Harvest mouse', BONES, atlas=256 if SW else 512, vein=12).add(b, e, w).bake(OUT, preview=False, q=(80, 60, 60, 55))
