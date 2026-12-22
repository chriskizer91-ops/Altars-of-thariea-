"The pine marten: a lithe arched body, a rich chocolate coat, a cream-yellow bib, big round ears and a bushy tail."
from woodkit import *
KIND, OUT = sys.argv[1], sys.argv[2]
yy = lambda y: y - .024 * sst(.02, .13, y)                                                      # short legs under a long body
def Y(r): return [Y(q) for q in r] if isinstance(r[0], (list, tuple)) else [r[0], float(yy(r[1])), *r[2:]]
BONES = [('root', None, [0, 0, 0]), ('hips', 'root', [0, .185, -.150]), ('spine', 'hips', [0, .200, -.02]), ('chest', 'spine', [0, .176, .10]), ('neck0', 'chest', [0, .190, .165]), ('neck1', 'neck0', [0, .228, .205]), ('head', 'neck1', [0, .270, .245]), ('jaw', 'head', [0, .245, .272]), ('ear_l', 'head', [.029, .296, .252]),
         ('tail0', 'hips', [0, .178, -.215]), ('tail1', 'tail0', [0, .168, -.325]), ('tail2', 'tail1', [0, .165, -.430]), ('l_fu', 'chest', [.036, .150, .135]), ('l_fl', 'l_fu', [.043, .098, .105]), ('l_ff', 'l_fl', [.044, .038, .122]), ('l_bu', 'hips', [.036, .165, -.155]), ('l_bl', 'l_bu', [.047, .108, -.105]), ('l_bf', 'l_bl', [.045, .050, -.172])]; BONES = [(a, p, Y(q)) for a, p, q in BONES]
b = Body('body', res=.00098 if not PRE else .0019, tris=6900, tex=1.)
# the trunk is one lithe arch: a deep little chest, a tucked waist, strong haunches; the neck long and raised
b.tube(Y([[0, .262, .232, .034, .034], [0, .232, .205, .036, .037], [0, .200, .170, .041, .046], [0, .174, .115, .047, .056], [0, .178, .045, .046, .052], [0, .194, -.030, .045, .048], [0, .196, -.105, .047, .050], [0, .182, -.170, .044, .048], [0, .174, -.215, .030, .032]]), [('head', -.2), ('neck1', .05), ('neck0', .14), ('chest', .26), ('spine', .46), ('hips', .70)], k=.01, n=100)
b.ball(Y([.031, .166, .128]), [.018, .042, .032], 'chest', k=.015, rot=(-.35, 0, 0)); b.ball(Y([.031, .160, -.150]), [.024, .048, .044], 'hips', k=.018, rot=(.2, 0, 0))
b.tube(Y([[0, .178, -.205, .026, .027], [0, .176, -.250, .032, .033], [0, .170, -.320, .038, .040], [0, .167, -.395, .040, .042], [0, .168, -.455, .031, .033], [0, .172, -.500, .016, .017], [0, .174, -.525, .003, .003]]), [('hips', -.1), ('tail0', .08), ('tail1', .38), ('tail2', .72)], k=.02, n=40)
# head: a triangle with a fine nose
h, hx, up, H0, L = frame([0, .251, .238], [0, .219, .335])
b.tube([h(-.05, -.002) + [.0345, .0335], h(.18, .001) + [.0360, .0325], h(.38, .000) + [.0315, .0275], h(.56, -.002) + [.0230, .0210], h(.72, -.003) + [.0155, .0155], h(.82, -.003) + [.0115, .0115]], [('neck1', -.1), ('head', .08)], k=.014, n=80)
b.ball(h(.24, -.010, .021), [.0150, .0150, .0215], 'head', k=.010, axis=hx); b.ball(h(.80, -.0035, .0070), [.0078, .0072, .0110], 'head', k=.005, axis=hx)      # cheeks, whisker pads
b.tube([h(.28, -.0215) + [.0175, .0080], h(.55, -.0165) + [.0125, .0065], h(.76, -.0135) + [.0072, .0046], h(.82, -.0125) + [.0055, .0038]], [('head', 0), ('jaw', .15)], k=.005)
b.tube([h(.44, -.0140, .0215) + [.0009], h(.62, -.0128, .0150) + [.0011], h(.80, -.0125, .0085) + [.0011], h(.93, -.0105, .003) + [.0009], h(.96, -.0095) + [.0009]], 'head', k=.002, op='cut'); b.tube([h(.90, -.010) + [.0005], h(1.0, -.004) + [.0007]], 'head', k=.001, op='cut')
EC = h(.535, .0095, .0200); ey = eye(b, EC, .0068, (.80, .30, .52), hx, iris='#2e1b10', res=.0004, k=.6, lid=.22, up=.86, lo=.76, socket=1.03, under=1.15)
# ears: broad, round and upright, pale at the rim
E0 = np.array(h(.13, .0365, .0285)); er_ = (-.12, .50, -.42); b.ball((E0 + [0, .002, 0]).tolist(), [.0165, .0200, .0060], 'ear_l', k=.006, rot=er_); b.ball((E0 + [.0036, .0040, .0062]).tolist(), [.0130, .0165, .0076], 'ear_l', k=.003, op='cut', rot=er_)
# legs: slim, with big furry feet
b.tube(Y([[.037, .152, .128, .021, .030], [.043, .104, .108, .0155, .020], [.044, .070, .114, .0120, .0140], [.044, .040, .122, .0118, .0122], [.045, .018, .136, .0145, .0105], [.045, .011, .152, .0160, .0082]]), [('l_fu', 0), ('l_fl', .32), ('l_ff', .74)], k=.014)
b.tube(Y([[.036, .156, -.145, .025, .038], [.046, .112, -.115, .0185, .025], [.046, .078, -.146, .0130, .0150], [.045, .050, -.170, .0115, .0125], [.045, .020, -.160, .0135, .0115], [.046, .011, -.132, .0160, .0082]]), [('l_bu', 0), ('l_bl', .28), ('l_bf', .66)], k=.016)
cl = Body('claw', mat='horn', res=.00040 if not PRE else .0006, tris=420, tex=.4)
for bn, x0, z0 in (('l_ff', .045, .160), ('l_bf', .046, -.123)):
    for i in range(5):
        s = (i - 2) / 2; a = s * .30; d = np.array([np.sin(a), 0, np.cos(a)]); q = np.array([x0 + s * .0130, .0072, z0 + .005 * (1 - s * s)]); b.ball(q.tolist(), [.0050, .0058, .0092], bn, k=.003, axis=d)
        cl.tube([(q + d * .005 + [0, .0010, 0]).tolist() + [.0014], (q + d * .0115 + [0, .0010, 0]).tolist() + [.0012], (q + d * .0160 + [0, -.0030, 0]).tolist() + [.0004]], bn, k=.0003)
b.ball([.1, -.03, 0], [.6, .0302, .9], None, op='cut', k=.002); cl.ball([.1, -.03, 0], [.6, .0302, .9], None, op='cut', k=.0003); cl.veins = False; cl.paint = lambda c: mix(hexc('#6d5c48'), hexc('#c9b99c'), .5 + .5 * noise(c.P, 300))
face = lambda P: (lambda m: (P - H0) @ hx / L * m - (1 - m))(sst(.236, .250, P[:, 2] + .8 * (P[:, 1] - .246))); hd = lambda P: sst(-.05, .35, face(P))
paw = lambda P: sst(.030, .018, P[:, 1]); leg_ = lambda P: sst(.090, .062, P[:, 1]) * (np.abs(P[:, 0]) > .015); tail_ = lambda P: sst(-.205, -.25, P[:, 2]) * sst(.07, .10, P[:, 1])
b.shape_noise = lambda P: .0014 * fbm(P * V(1.4, .8, .7), 30, 3, 3) * (1 - hd(P)) * (1 - paw(P)) + .0030 * fbm(P * V(1, 1, .5), 45, 2, 7) * tail_(P)
eard = lambda P: np.linalg.norm(np.stack([np.abs(P[:, 0]), P[:, 1], P[:, 2]], 1) - E0, axis=1)
b.keep = lambda v: np.maximum(np.maximum(hd(v) * .8, .7 * paw(v)), .8 * (eard(v) < .026))
def flow(P, N):
    d = np.tile(V(0, -.40, -1), (len(P), 1)); nk = sst(.12, .17, P[:, 2])[:, None]; d = d * (1 - nk) + V(0, -1, -.55) * nk; g = leg_(P)[:, None]; d = d * (1 - g) + V(0, -1, .1) * g; f = hd(P)[:, None]; d = d * (1 - f) - (hx + up * .10) * f; e = (eard(P) < .022) & (P[:, 1] > E0[1] - .008); d = np.where(e[:, None], V(.2, 1, 0), d)
    t = tail_(P)[:, None]; r = np.stack([P[:, 0], P[:, 1] - .146, 0 * P[:, 0]], 1); d = d * (1 - t) + (V(0, -.10, -1) + unit(r) * .15) * t; return d + jitter(P, 24, .32)
def size(P): s = 1 - .70 * hd(P) - .10 * sst(.4, .9, face(P)) - .50 * leg_(P) + .55 * tail_(P); return .0275 * s, .0046 * s ** .8
def tuft(P):
    ch = .35 + .5 * sst(.126, .090, P[:, 1]) * (1 - tail_(P)) + 4.5 * tail_(P) + .9 * sst(.166, .196, P[:, 1]) * sst(.17, .20, P[:, 2]); return ch * (1 - sst(-.1, .12, face(P))) * (1 - leg_(P)) * (eard(P) > .027) * ((P[:, 2] - .17) - (P[:, 1] - .176) < -.012 + .1 * (P[:, 2] < .11)), 1.0 + .05 * tail_(P), .17 + .10 * tail_(P)
b.coats = [Coat(flow, size, height=lambda P: .00072 * (1 - .92 * hd(P)) * (1 - .55 * leg_(P)) * (1 + .9 * tail_(P)), cover=2.6, fray=1., seed=4, where=lambda P: sst(.98, .92, face(P)) * (1 - .7 * paw(P)), tufts=640, tuft=tuft, curl=.20)]
C = dict(back='#4b2c19', side='#69401f', tip='#87552c', deep='#2b190f', leg='#24160f', bib='#e8c583', bib2='#d99f4c', rim='#d8bd90', inn='#8d6a52', face='#5b3821'); C = {k: hexc(v) for k, v in C.items()}
def paint(c):
    y, u_ = c.y, c.N[:, 1]; f = face(c.P); H = hd(c.P); g = fbm(c.P, 30, 4, 2); w = noise(c.P, 45); col = mix(C['side'], C['back'], sst(-.2, .8, u_)); col = mix(col, C['tip'], sst(.45, 1., c.s) * (.35 + .5 * (c.id - .5))); col = mix(col, C['deep'], sst(.35, 0, c.s) * .28)
    col = mix(col, C['leg'], sst(.098, .055, y) * .92); T = tail_(c.P); col = mix(col, C['back'], T * .5); col = mix(col, C['leg'], T * sst(-.30, -.43, c.z) * .75); col = mix(col, C['face'], H * .5)
    uu = (c.P - H0) @ up; nb = unit(V(0, .55, .83)); q = c.P - V(0, .20, .18)                      # the bib: throat and breast, ragged at the edge
    fr = (c.N @ V(0, -.45, .90)); bib = sst(.10, .36, fr + .16 * w) * sst(.106, .126, y + .006 * w) * sst(.135, .155, c.z) * (1 - H) * sst(.046, .034, c.ax + .003 * w); bib = np.maximum(bib, H * sst(-.0085, -.0135, uu + .0015 * w) * sst(.62, .50, f)); col = mix(col, mix(C['bib'], C['bib2'], sst(.158, .125, y) * .45 + .10 * g), bib * .97)
    col = mix(col, C['rim'], H * sst(-.0110, -.0135, uu) * sst(.55, .7, f) * .55)
    ex = eard(c.P); e = sst(.026, .021, ex) * (c.y > E0[1] - .010); loc = np.linalg.norm(np.stack([(c.ax - E0[0]) * 1.15, c.y - E0[1] - .002, (c.z - E0[2]) * .6], 1), axis=1); col = mix(col, C['back'], e * .7); col = mix(col, C['inn'], e * sst(.2, .6, c.N[:, 2] * .8 + .4 * c.N[:, 0] * np.sign(c.x)) * .7); col = mix(col, C['deep'], e * sst(.0120, .003, loc) * sst(.2, .6, c.N[:, 2]) * .65); col = mix(col, C['rim'], e * sst(.0155, .0185, loc) * sst(.000, .003, c.y - E0[1]) * .95)
    col = mix(col, C['deep'], sst(.0095, .0063, dist(c, EC)) * .85); col = mix(col, C['deep'], sst(.0011, .0005, np.abs(uu - np.interp(f, [.44, .62, .80, .93], [-.0140, -.0128, -.0125, -.0105]))) * sst(.42, .50, f) * .8)
    sp = cells(c.P, 650)[0]; pad = np.linalg.norm(np.stack([c.ax, c.y, c.z], 1) - np.array(h(.80, -.003, .0125)), axis=1); col = mix(col, C['deep'], sst(.26, .16, sp) * sst(.0090, .006, pad) * .6)
    return col * strokes(c, 'fur', .30, .4, .9) * (.94 + .10 * (c.id - .5) + .12 * g)[:, None]
b.paint = paint
n = Body('nose', mat='wet', res=.00036 if not PRE else .0005, tris=360, tex=1.6); n.ball(h(.935, .0018), [.0060, .0046, .0046], 'head', k=.0006, axis=hx); n.ball(h(1.000, .0015, .0032), [.0018, .0019, .0042], 'head', op='cut', k=.0009, axis=(hx + np.array([.45, 0, 0]))); n.tube([h(1.02, .0015) + [.0004], h(1.0, -.007) + [.0005]], 'head', op='cut', k=.0006)
n.paint = lambda c: hexc('#241815') * (1 + .2 * noise(c.P, 400))[:, None]
rng = np.random.default_rng(6); rows = []
for i in range(12): a, e_ = rng.random(), rng.random(); rows.append((h(.75 + .14 * a, -.007 + .009 * e_, .0140 - .003 * a), [1, -.35 + .7 * e_, -.3 + .8 * a], .030 + .020 * rng.random(), .007))
wh = whiskers(rows, .00030, 0, col='#cdbfa8', tris=640)
Creature('marten', 'northwood', 'Pine marten', BONES, atlas=1024, vein=20).add(b, ey, cl, n, wh).bake(OUT, preview=PRE, q=(76, 34, 56, 40))
