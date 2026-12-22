"The water vole: a round chestnut ball of soft fur with a blunt nose, ears almost lost in it, small pink feet and a thin furred tail."
from woodkit import *
KIND, OUT = sys.argv[1], sys.argv[2]
BONES = [('root', None, [0, 0, 0]), ('hips', 'root', [0, .046, -.040]), ('spine', 'hips', [0, .048, -.008]), ('chest', 'spine', [0, .046, .026]), ('neck0', 'chest', [0, .050, .045]), ('neck1', 'neck0', [0, .053, .054]), ('head', 'neck1', [0, .055, .063]), ('jaw', 'head', [0, .045, .076]), ('ear_l', 'head', [.018, .073, .066]),
         ('tail0', 'hips', [0, .036, -.060]), ('tail1', 'tail0', [0, .022, -.088]), ('tail2', 'tail1', [0, .012, -.118]), ('l_fu', 'chest', [.021, .034, .036]), ('l_fl', 'l_fu', [.024, .022, .032]), ('l_ff', 'l_fl', [.0245, .008, .040]), ('l_bu', 'hips', [.020, .038, -.036]), ('l_bl', 'l_bu', [.0255, .024, -.026]), ('l_bf', 'l_bl', [.0255, .008, -.044])]
b = Body('body', res=.00034 if not PRE else .00062, tris=5600, tex=1.)
b.tube([[0, .053, .058, .0290, .0285], [0, .050, .040, .0335, .0330], [0, .048, .015, .0390, .0385], [0, .049, -.012, .0420, .0415], [0, .047, -.036, .0395, .0395], [0, .042, -.054, .0280, .0290], [0, .038, -.062, .017, .018]], [('neck1', -.2), ('neck0', .06), ('chest', .16), ('spine', .40), ('hips', .66)], k=.003, n=80)
b.ball([.022, .038, .034], [.014, .018, .016], 'chest', k=.010); b.ball([.023, .036, -.038], [.018, .022, .021], 'hips', k=.010)
h, hx, up, H0, L = frame([0, .058, .058], [0, .049, .112])
b.tube([h(-.05) + [.0285, .0280], h(.22, .0005) + [.0270, .0255], h(.45, .0005) + [.0235, .0220], h(.64, -.0005) + [.0180, .0175], h(.74, -.0015) + [.0135, .0135]], [('neck1', -.1), ('head', .10)], k=.008, n=60)
b.ball(h(.46, -.006, .0140), [.0105, .0115, .0130], 'head', k=.007, axis=hx); b.ball(h(.80, -.0030, .0060), [.0068, .0072, .0085], 'head', k=.0035, axis=hx)      # cheeks, whisker pads
b.tube([h(.30, -.0165) + [.012, .007], h(.62, -.0135) + [.0085, .0058], h(.74, -.0125) + [.0058, .0045]], [('head', 0), ('jaw', .15)], k=.003)
b.tube([h(.66, -.0115, .0085) + [.0006], h(.80, -.0115, .0050) + [.0007], h(.92, -.0105) + [.0007]], 'head', k=.0012, op='cut'); b.tube([h(.90, -.0095) + [.0004], h(.99, -.0030) + [.0005]], 'head', k=.0008, op='cut')
EC = h(.520, .0088, .0186); ey = eye(b, EC, .0046, (.86, .32, .38), hx, iris='#1a100b', res=.0003, k=.6, lid=.22, up=.95, lo=.95, socket=1.03)
E0 = np.array(h(.12, .0195, .0195)); b.ball(E0.tolist(), [.0032, .0088, .0085], 'ear_l', k=.003, rot=(0, -.75, -.45)); b.ball((E0 + [.0021, .0006, .0032]).tolist(), [.0026, .0062, .0058], 'ear_l', k=.0015, op='cut', rot=(0, -.75, -.45))
b.tube([[.020, .036, .036, .0095, .0115], [.0235, .024, .033, .0068, .0080], [.0245, .014, .036, .0044, .0050], [.0247, .0085, .041, .0036, .0036], [.0250, .0045, .047, .0040, .0028]], [('l_fu', 0), ('l_fl', .32), ('l_ff', .70)], k=.007)
b.tube([[.020, .036, -.032, .013, .017], [.0245, .025, -.027, .0098, .0120], [.0258, .016, -.036, .0062, .0068], [.0256, .0085, -.0445, .0044, .0044], [.0258, .0045, -.037, .0046, .0032], [.0262, .0036, -.025, .0052, .0026]], [('l_bu', 0), ('l_bl', .26), ('l_bf', .62)], k=.007)
cl = Body('claw', mat='horn', res=.00018 if not PRE else .00026, tris=360, tex=.4)
for bn, x0, z0, wd, tl, n_ in (('l_ff', .0251, .0480, .0036, .0062, 4), ('l_bf', .0263, -.0235, .0046, .0088, 5)):
    for i in range(n_):
        s = (i - (n_ - 1) / 2) / ((n_ - 1) / 2); a = s * .42; d = np.array([np.sin(a), 0, np.cos(a)]); q = np.array([x0 + s * wd, .0030, z0 - .0012 * s * s]); e = q + d * tl * (1 - .28 * s * s) + [0, -.0011, 0]
        b.tube([q.tolist() + [.0014], ((q + e) / 2 + [0, .0007, 0]).tolist() + [.00125], e.tolist() + [.00135]], bn, k=.0008)
        cl.tube([(e + [0, .0004, 0]).tolist() + [.00060], (e + d * .0018 + [0, .0004, 0]).tolist() + [.00052], (e + d * .0033 + [0, -.0008, 0]).tolist() + [.00024]], bn, k=.0001)
b.ball([.02, -.02, 0], [.3, .0201, .4], None, op='cut', k=.0008); cl.ball([.02, -.02, 0], [.3, .0201, .4], None, op='cut', k=.0001); cl.veins = False; cl.paint = lambda c: np.tile(hexc('#cdbda4'), (len(c.P), 1))
TL = [('hips', -.1), ('tail0', .05), ('tail1', .38), ('tail2', .70)]; b.tube([[0, .038, -.058, .0080, .0085], [0, .030, -.071, .0045, .0045], [0, .020, -.092, .0037, .0036], [0, .012, -.118, .0030, .0030], [0, .0085, -.142, .0023, .0023], [0, .0085, -.152, .0012, .0012]], TL, k=.008)
face = lambda P: (lambda m: (P - H0) @ hx / L * m - (1 - m))(sst(.052, .058, P[:, 2] + .3 * (P[:, 1] - .05))); hd = lambda P: sst(-.05, .55, face(P))
paw = lambda P: sst(.0125, .0085, P[:, 1]) * (P[:, 2] > -.058) * sst(.012, .017, np.abs(P[:, 0])); tail_ = lambda P: sst(-.064, -.070, P[:, 2]) * sst(.016, .010, np.abs(P[:, 0]))
b.shape_noise = lambda P: .0010 * fbm(P * V(1.3, .8, 1), 60, 3, 3) * (1 - hd(P)) * (1 - paw(P)) * (1 - tail_(P))
b.keep = lambda v: np.maximum(np.maximum(hd(v) * .7, .75 * paw(v)), .97 * (np.linalg.norm(np.stack([np.abs(v[:, 0]), v[:, 1], v[:, 2]], 1) - EC, axis=1) < .0072))
def flow(P, N):
    d = np.stack([np.sign(P[:, 0]) * .10, -.50 + 0 * P[:, 0], -1 + 0 * P[:, 0]], 1); f = hd(P)[:, None]; d = d * (1 - f) - (hx + up * .10 + 0) * f; t = tail_(P)[:, None]; d = d * (1 - t) + V(0, -.5, -1) * t; return d + jitter(P, 60, .34)
def size(P): s = 1 - .66 * hd(P) - .55 * tail_(P); return .0120 * s, .00175 * s ** .85
def tuft(P):
    er = np.linalg.norm(np.stack([np.abs(P[:, 0]), P[:, 1], P[:, 2]], 1) - E0, axis=1); ch = .7 + .6 * sst(.030, .018, P[:, 1]) + 2.5 * sst(.013, .010, er) * (P[:, 2] < E0[2] + .001); return ch * (1 - sst(.30, .45, face(P))) * (1 - paw(P)) * (1 - .8 * tail_(P)) * (P[:, 1] > .013), 1.05 - .45 * hd(P), .19
b.coats = [Coat(flow, size, height=lambda P:   .00026 * (1 - .75 * hd(P)) * (1 - .5 * tail_(P)), cover=2.7, fray=1., seed=4, where=lambda P: sst(1.0, .93, face(P)) * (1 - .97 * paw(P)), tufts=560, tuft=tuft, curl=.22)]
C = dict(back='#5d3c22', side='#7f5433', tip='#9c7046', deep='#3a2415', belly='#b49a72', pink='#c98f80', tail='#5b4634', face='#7d5331'); C = {k: hexc(v) for k, v in C.items()}
def paint(c):
    y, u_ = c.y, c.N[:, 1]; f = face(c.P); H = hd(c.P); g = fbm(c.P, 70, 4, 2); col = mix(C['side'], C['back'], sst(.0, .85, u_)); col = mix(col, C['belly'], sst(-.15, -.75, u_) * .85); col = mix(col, C['tip'], sst(.45, 1., c.s) * (.45 + .6 * (c.id - .5)) * sst(-.5, .1, u_)); col = mix(col, C['deep'], sst(.35, .0, c.s) * .22)
    col = mix(col, C['face'], H * .45); col = mix(col, C['belly'], H * sst(-.45, -.9, u_) * .7); col = mix(col, C['tail'], tail_(c.P) * .8); col = mix(col, C['pink'], paw(c.P) * .92); col = mix(col, C['deep'], sst(.0078, .0055, dist(c, EC)) * .7)
    uu = (c.P - H0) @ up; col = mix(col, C['deep'], sst(.0009, .0004, np.abs(uu + .0114)) * sst(.62, .70, f) * .8); er = np.linalg.norm(np.stack([c.ax, c.y, c.z], 1) - E0, axis=1); col = mix(col, C['pink'] * .72, sst(.0095, .0075, er) * sst(.1, .5, c.N[:, 2]) * sst(.8, .4, u_) * .8)
    sp = cells(c.P, 900)[0]; pad = np.linalg.norm(np.stack([c.ax, c.y, c.z], 1) - np.array(h(.82, -.002, .0095)), axis=1); col = mix(col, C['deep'], sst(.26, .16, sp) * sst(.0070, .0045, pad) * .6)
    return col * strokes(c, 'fur2', .30, .4, .9) ** (1 - .8 * paw(c.P))[:, None] * (.95 + .10 * (c.id - .5) + .10 * g)[:, None]
b.paint = paint
n = Body('nose', mat='wet', res=.00022 if not PRE else .0003, tris=300, tex=1.6); n.ball(h(.935, .0010), [.0050, .0038, .0036], 'head', k=.0004, axis=hx); n.ball(h(1.005, .0010, .0026), [.0013, .0014, .0030], 'head', op='cut', k=.0006, axis=(hx + np.array([.5, 0, 0]))); n.tube([h(1.03, .0015) + [.0003], h(1.0, -.006) + [.0004]], 'head', op='cut', k=.0004)
n.paint = lambda c: hexc('#6e4138') * (1 + .15 * noise(c.P, 500))[:, None]
rng = np.random.default_rng(5); rows = []
for i in range(11): a, e_ = rng.random(), rng.random(); rows.append((h(.76 + .14 * a, -.005 + .007 * e_, .0118 - .0022 * a), [1, -.35 + .75 * e_, -.3 + .8 * a], .015 + .012 * rng.random(), .003))
wh = whiskers(rows, .00017, 0, col='#ddd3c2', tris=560)
Creature('vole', 'bogmire', 'Water vole', BONES, atlas=1024, vein=70).add(b, ey, cl, n, wh).bake(OUT, preview=PRE, q=(74, 26, 50, 36))
