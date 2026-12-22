"The river otter: long and sleek, wet fur drawn into points, a broad whiskered muzzle, webbed paws, a thick tapering tail."
from woodkit import *
KIND, OUT = sys.argv[1], sys.argv[2]
BONES = [('root', None, [0, 0, 0]), ('hips', 'root', [0, .148, -.17]), ('spine', 'hips', [0, .150, -.01]), ('chest', 'spine', [0, .140, .14]), ('neck0', 'chest', [0, .150, .20]), ('neck1', 'neck0', [0, .168, .250]), ('head', 'neck1', [0, .184, .297]), ('jaw', 'head', [0, .162, .325]), ('ear_l', 'head', [.040, .205, .318]),
         ('tail0', 'hips', [0, .140, -.240]), ('tail1', 'tail0', [0, .117, -.360]), ('tail2', 'tail1', [0, .097, -.475]), ('l_fu', 'chest', [.052, .118, .165]), ('l_fl', 'l_fu', [.064, .072, .140]), ('l_ff', 'l_fl', [.067, .026, .158]), ('l_bu', 'hips', [.050, .125, -.165]), ('l_bl', 'l_bu', [.068, .080, -.122]), ('l_bf', 'l_bl', [.066, .034, -.180])]
b = Body('body', mat='wet', res=.00105 if not PRE else .002, tris=7200, tex=1.)
# trunk, neck and tail: one long unbroken form, arched over the loins, the neck as thick as the head
b.tube([[0, .176, .285, .047, .047], [0, .160, .235, .052, .053], [0, .144, .175, .060, .062], [0, .138, .10, .065, .067], [0, .143, .01, .068, .070], [0, .150, -.09, .071, .073], [0, .148, -.17, .067, .068], [0, .138, -.235, .053, .053]], [('head', -.2), ('neck1', .05), ('neck0', .12), ('chest', .22), ('spine', .46), ('hips', .74)], k=.01, n=100)
b.tube([[0, .140, -.215, .054, .052], [0, .129, -.290, .044, .038], [0, .115, -.370, .033, .027], [0, .101, -.450, .0235, .0185], [0, .091, -.525, .015, .0115], [0, .088, -.590, .006, .0045]], [('hips', 0), ('tail0', .08), ('tail1', .39), ('tail2', .68)], k=.03, n=40)
b.ball([.046, .138, .155], [.024, .048, .038], 'chest', k=.02, rot=(-.3, 0, 0)); b.ball([.046, .134, -.170], [.032, .050, .055], 'hips', k=.022)
# head: flat, broad, blunt
h, hx, up, H0, L = frame([0, .192, .292], [0, .176, .414])
b.tube([h(-.05, -.006) + [.047, .044], h(.18, -.001) + [.050, .041], h(.40, .000) + [.047, .036], h(.58, -.001) + [.039, .030], h(.70, -.003) + [.032, .025], h(.79, -.004) + [.025, .019]], [('neck1', -.1), ('head', .08)], k=.02, n=80)
b.ball(h(.25, -.014, .030), [.023, .022, .030], 'head', k=.015, axis=hx)                      # cheek
b.ball(h(.785, -.007, .0165), [.0170, .0145, .0185], 'head', k=.007, axis=hx); b.ball(h(.80, .013, 0), [.0125, .009, .022], 'head', k=.010, axis=hx)                      # whisker pads, bridge
b.tube([h(.28, -.030) + [.026, .012], h(.55, -.026) + [.021, .010], h(.74, -.0225) + [.0135, .0075], h(.80, -.020) + [.009, .006]], [('head', 0), ('jaw', .15)], k=.006)      # jaw
b.tube([h(.42, -.019, .036) + [.0013], h(.60, -.019, .031) + [.0016], h(.78, -.0195, .021) + [.0016], h(.93, -.017, .0075) + [.0013], h(.96, -.0145) + [.0013]], 'head', k=.003, op='cut')
b.tube([h(.90, -.016) + [.0008], h(.985, -.006) + [.0010]], 'head', k=.0015, op='cut')
EC = h(.585, .0165, .0325); ey = eye(b, EC, .0068, (.78, .42, .46), hx, iris='#3a2416', res=.0005, k=.6, lid=.22, up=.84, lo=.74, brow=.9, socket=1.03, under=1.15)
E0 = np.array(h(.12, .013, .048)); b.ball(E0.tolist(), [.0055, .0115, .0115], 'ear_l', k=.006, rot=(0, -.55, -.35)); b.ball((E0 + [.0030, .001, .0055]).tolist(), [.0040, .0068, .0065], 'ear_l', k=.003, op='cut', rot=(0, -.55, -.35))
# legs: short; broad webbed paws
b.tube([[.054, .122, .160, .028, .036], [.063, .078, .143, .0205, .025], [.066, .050, .148, .0165, .0185], [.067, .028, .158, .0165, .0155], [.068, .013, .176, .0200, .0105], [.068, .0085, .194, .0215, .0072]], [('l_fu', 0), ('l_fl', .30), ('l_ff', .68)], k=.018)
b.tube([[.052, .120, -.155, .034, .046], [.066, .084, -.132, .026, .032], [.067, .058, -.158, .0190, .0210], [.066, .032, -.180, .0165, .0170], [.067, .013, -.165, .0205, .0110], [.068, .008, -.130, .0250, .0070]], [('l_bu', 0), ('l_bl', .28), ('l_bf', .64)], k=.020)
cl = Body('claw', mat='horn', res=.00045 if not PRE else .0006, tris=500, tex=.4)
for bn, x0, z0, wd, tl in (('l_ff', .068, .200, .0190, .017), ('l_bf', .068, -.122, .0240, .024)):
    P5 = []
    for i in range(5):
        s = (i - 2) / 2; a = s * .42; d = np.array([np.sin(a), 0, np.cos(a)]); q = np.array([x0 + s * wd * .72, .0085, z0 - .004 * s * s]); e = q + d * tl * (1 - .22 * s * s) + [0, -.0022, 0]; P5.append(e)
        b.tube([q.tolist() + [.0052, .0050], ((q + e) / 2 + [0, .0010, 0]).tolist() + [.0048, .0048], e.tolist() + [.0050, .0050]], bn, k=.0035, side=[np.cos(a), 0, -np.sin(a)])
        cl.tube([(e + d * .001 + [0, .0015, 0]).tolist() + [.0014], (e + d * .0062 + [0, .0010, 0]).tolist() + [.0012], (e + d * .0098 + [0, -.0022, 0]).tolist() + [.0004]], bn, k=.0003)
    for i in range(4): m_ = (P5[i] + P5[i + 1]) / 2; r_ = np.array([x0 + (i - 1.5) / 2 * wd * .72, .007, z0]); b.tube([(r_ + (m_ - r_) * .0).tolist() + [.0065, .0018], (r_ + (m_ - r_) * .5).tolist() + [.0075, .0016], (r_ + (m_ - r_) * .88).tolist() + [.0070, .0014]], bn, k=.003)      # the web
b.ball([.1, -.03, 0], [.6, .0302, .9], None, op='cut', k=.002); cl.ball([.1, -.03, 0], [.6, .0302, .9], None, op='cut', k=.0003); cl.veins = False; cl.paint = lambda c: mix(hexc('#5a4a3a'), hexc('#b7a68c'), .5 + .5 * noise(c.P, 300))
face = lambda P: (lambda m: (P - H0) @ hx / L * m - (1 - m))(sst(.262, .285, P[:, 2])); hd = lambda P: sst(-.05, .20, face(P))
paw = lambda P: sst(.030, .018, P[:, 1]) * sst(.030, .042, np.abs(P[:, 0])); leg_ = lambda P: sst(.075, .050, P[:, 1]) * sst(.030, .042, np.abs(P[:, 0])) * (P[:, 2] > -.24); tail_ = lambda P: sst(-.22, -.30, P[:, 2])
b.shape_noise = lambda P: .0016 * fbm(P * V(1.4, .8, .6), 26, 3, 3) * (1 - hd(P)) * (1 - paw(P)) + .0004 * fbm(P, 90, 2, 1)
b.keep = lambda v: np.maximum(hd(v) * .85, .75 * paw(v))
def flow(P, N):
    d = np.tile(V(0, -.34, -1), (len(P), 1)); g = leg_(P)[:, None]; d = d * (1 - g) + V(0, -1, .5) * g; f = hd(P)[:, None]; d = d * (1 - f) - (hx + up * .10) * f; return d + jitter(P, 20, .34)
def size(P): s = 1 - .72 * hd(P) - .10 * sst(.4, .9, face(P)) - .45 * leg_(P); return .030 * s, .0060 * s ** .85
def tuft(P): ch = (.55 + .9 * sst(.115, .085, P[:, 1]) * (P[:, 2] > -.25) + .5 * tail_(P)) * sst(-.53, -.47, P[:, 2]); return ch * (1 - sst(-.1, .12, face(P))) * (1 - leg_(P)), .95, .13
b.coats = [Coat(flow, size, height=lambda P: .00105 * (1 - .92 * hd(P)) * (1 - .6 * leg_(P)), cover=2.5, fray=1.1, seed=4, where=lambda P: sst(.97, .92, face(P)) * (1 - .9 * paw(P)), tufts=360, tuft=tuft, curl=.18)]
C = dict(back='#3b281b', side='#553a27', wet='#1f150f', throat='#c9b18c', paw='#33241b', web='#4a352b', pad='#b79f7e'); C = {k: hexc(v) for k, v in C.items()}
def paint(c):
    y, u_ = c.y, c.N[:, 1]; f = face(c.P); H = hd(c.P); g = fbm(c.P, 26, 4, 2); col = mix(C['side'], C['back'], sst(-.2, .75, u_)); col = mix(col, C['wet'], sst(.45, 1., c.s) * (.35 + .4 * (c.id - .5)) + .22 * sst(.1, .5, g))
    fr = sst(.10, .20, c.z); uu = (c.P - H0) @ up; th = sst(-.05, -.55, u_) * fr * (1 - H); th = np.maximum(th, H * sst(.003, -.008, uu + .004 * noise(c.P, 60)) * .95); th = np.maximum(th, H * sst(.70, .80, f) * sst(.004, -.004, uu) * .75); col = mix(col, C['throat'] * (.86 + .2 * c.s)[:, None], th * .92)
    col = mix(col, C['throat'], sst(-.55, -.95, u_) * (1 - fr) * (1 - tail_(c.P)) * .35); col = mix(col, C['paw'], leg_(c.P) * .6); col = mix(col, C['web'], paw(c.P) * .75); col = mix(col, C['wet'], sst(.0115, .0078, dist(c, EC)) * .8)
    sp = cells(c.P, 420)[0]; pad = np.linalg.norm(np.stack([c.ax, c.y, c.z], 1) - np.array(h(.82, -.006, .0225)), axis=1); col = mix(col, C['wet'], sst(.26, .16, sp) * sst(.0125, .009, pad) * .75)       # the rows of whisker roots
    col = mix(col, C['wet'], sst(.0015, .0007, np.abs(uu - np.interp(f, [.42, .60, .78, .93], [-.019, -.019, -.0195, -.017]))) * sst(.40, .47, f) * .75)
    return col * strokes(c, 'fur', .30, .4, .9) * (.94 + .10 * (c.id - .5) + .12 * g)[:, None]
b.paint = paint
n = Body('nose', mat='wet', res=.0005 if not PRE else .0007, tris=420, tex=1.6); n.tube([h(.86, .0060) + [.0105, .0080], h(.915, .0060) + [.0125, .0090], h(.945, .0055) + [.0100, .0072]], 'head', k=.001); n.ball(h(1.015, .0050, .0064), [.0030, .0032, .0070], 'head', op='cut', k=.0015, axis=(hx + np.array([.45, 0, 0]))); n.tube([h(1.02, .004) + [.0006], h(.99, -.010) + [.0008]], 'head', op='cut', k=.001)
n.detail = lambda P, N: -.00007 * sst(.12, .0, cells(P, 900)[1] - cells(P, 900)[0]); n.paint = lambda c: hexc('#1b1513') * (1 + .25 * noise(c.P, 300))[:, None]
rng = np.random.default_rng(5); rows = []
for i in range(15): a, e_ = rng.random(), rng.random(); rows.append((h(.74 + .16 * a, -.012 + .014 * e_, .0290 - .006 * a), [1, -.35 + .7 * e_, -.25 + .75 * a], .036 + .022 * rng.random(), .010))
for i in range(2): rows.append((h(.62 - .02 * i, .027, .021 + .004 * i), [.7, .8, -.1], .020, .002))
wh = whiskers(rows, .00042, .0005, col='#d9cfbd', tris=900)
Creature('otter', 'mirrormere', 'Otter', BONES, atlas=1024, vein=18).add(b, ey, cl, n, wh).bake(OUT, preview=PRE, q=(76, 32, 56, 40))
