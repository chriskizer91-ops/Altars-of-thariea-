"The badger: low, broad and shaggy, a long striped wedge of a face, stout black legs and digging claws. (oldbadger = the same made old and grey.)"
from woodkit import *
KIND, OUT = sys.argv[1], sys.argv[2]; old = KIND == 'oldbadger'
BONES = [('root', None, [0, 0, 0]), ('hips', 'root', [0, .205, -.21]), ('spine', 'hips', [0, .205, 0]), ('chest', 'spine', [0, .20, .17]), ('neck0', 'chest', [0, .205, .245]), ('neck1', 'neck0', [0, .21, .285]), ('head', 'neck1', [0, .215, .325]), ('jaw', 'head', [0, .175, .365]), ('ear_l', 'head', [.052, .252, .335]),
         ('tail0', 'hips', [0, .20, -.315]), ('tail1', 'tail0', [0, .175, -.355]), ('tail2', 'tail1', [0, .145, -.39]), ('l_fu', 'chest', [.085, .165, .205]), ('l_fl', 'l_fu', [.098, .105, .175]), ('l_ff', 'l_fl', [.102, .040, .200]), ('l_bu', 'hips', [.080, .170, -.20]), ('l_bl', 'l_bu', [.104, .105, -.155]), ('l_bf', 'l_bl', [.100, .045, -.222])]
b = Body('body', res=.00135 if not PRE else .0026, tris=6600, tex=1.)
b.tube([[0, .195, .285, .066, .070], [0, .190, .215, .097, .092], [0, .192, .11, .122, .110], [0, .196, -.03, .137, .121], [0, .196, -.16, .133, .116], [0, .190, -.255, .105, .094], [0, .188, -.315, .060, .062]], [('chest', 0), ('spine', .32), ('hips', .66)], k=.01, n=90)
b.ball([.074, .20, .195], [.040, .075, .060], 'chest', k=.03, rot=(-.3, 0, 0)); b.ball([.082, .185, -.215], [.058, .080, .080], 'hips', k=.035)                    # shoulder, haunch
h, hx, up, H0, L = frame([0, .217, .315], [0, .163, .508])
b.tube([[0, .198, .22, .080, .080]] + [h(-.10, -.004) + [.068, .066], h(.10, .000) + [.066, .061], h(.28, .000) + [.060, .055], h(.46, -.001) + [.046, .044], h(.64, -.002) + [.033, .033], h(.78, -.002) + [.0265, .0265], h(.88, -.001) + [.0215, .0205]], [('chest', 0), ('neck0', .10), ('neck1', .20), ('head', .32)], k=.03, n=80)
b.ball(h(.18, -.018, .038), [.030, .034, .045], 'head', k=.02, axis=hx); b.tube([h(.42, .034) + [.017, .009], h(.68, .026) + [.013, .007], h(.92, .017) + [.010, .005]], 'head', k=.015)          # cheek, bridge
b.tube([h(.32, -.040) + [.028, .017], h(.58, -.030) + [.019, .013], h(.80, -.023) + [.0135, .009]], [('head', 0), ('jaw', .15)], k=.010)                              # lower jaw
b.ball(h(.80, -.008, .012), [.013, .012, .022], 'head', k=.012, axis=hx)                        # lip pad
b.tube([h(.44, -.024, .036) + [.0018], h(.62, -.020, .026) + [.0022], h(.80, -.0195, .019) + [.0022], h(.93, -.016, .008) + [.0018], h(.95, -.015) + [.0018]], 'head', k=.004, op='cut')
EC = h(.505, .0165, .0350); ey = eye(b, EC, .0078, (.86, .34, .40), hx, iris='#5a3820', res=.0005, k=.6, lid=.24, up=.80, lo=.72, socket=1.03, under=1.15)
E0 = np.array(h(.06, .047, .051)); b.ball(E0.tolist(), [.020, .024, .0085], 'ear_l', k=.007, rot=(-.25, .55, -.55)); b.ball((E0 + [.004, .003, .0095]).tolist(), [.0135, .017, .0075], 'ear_l', k=.006, op='cut', rot=(-.25, .55, -.55))
# legs: short and stout, turned a little out; the paws flat on the ground
b.tube([[.086, .160, .195, .046, .060], [.097, .108, .180, .037, .045], [.101, .070, .187, .031, .034], [.103, .040, .200, .028, .028], [.104, .021, .222, .031, .0175], [.104, .017, .238, .029, .014]], [('l_fu', 0), ('l_fl', .28), ('l_ff', .66)], k=.03)
b.tube([[.084, .160, -.190, .052, .075], [.100, .110, -.170, .040, .052], [.102, .072, -.200, .029, .034], [.101, .042, -.222, .024, .025], [.101, .020, -.212, .025, .018], [.101, .016, -.180, .027, .0135]], [('l_bu', 0), ('l_bl', .28), ('l_bf', .66)], k=.03)
cl = Body('claw', mat='horn', res=.0008 if not PRE else .0011, tris=1100, tex=.5)
for bn, x0, z0, cL, cr in (('l_ff', .104, .243, .036, .0036), ('l_bf', .101, -.170, .019, .0029)):
    for i in range(5):
        s = (i - 2) / 2; x = x0 + s * .0245; z = z0 + .013 * (1 - s * s) - .003; a = s * .22; d = np.array([np.sin(a), 0, np.cos(a)]); q = np.array([x, .0125, z])
        b.ball(q.tolist(), [.0078, .0090, .0140], bn, k=.005, axis=d); b.ball((q + [0, -.006, .002]).tolist(), [.0060, .006, .0085], bn, k=.003, axis=d)
        cl.tube([(q + d * .006 + [0, .002, 0]).tolist() + [cr, cr * 1.15], (q + d * (.010 + cL * .40) + [0, .0035, 0]).tolist() + [cr, cr * 1.2], (q + d * (.010 + cL * .75) + [0, -.002, 0]).tolist() + [cr * .75, cr * .85], (q + d * (.010 + cL) + [0, -.0095, 0]).tolist() + [cr * .28, cr * .3]], bn, k=.0004)
b.ball([.1, -.03, 0], [.6, .0302, .8], None, op='cut', k=.004)
cl.ball([.1, -.03, 0], [.6, .0302, .8], None, op='cut', k=.0005)
cl.veins = False; cl.paint = lambda c: mix(hexc('#7d6d58'), hexc('#d9cdb4'), sst(.0, 1., .5 + .5 * noise(c.P * V(1, 1, .3), 200)))
TL = [('tail0', 0), ('tail1', .40), ('tail2', .72)]; b.tube([[0, .197, -.300, .036, .034], [0, .183, -.345, .028, .025], [0, .150, -.388, .019, .017], [0, .118, -.412, .008, .008]], TL, k=.02)
face = lambda P: (lambda m: (P - H0) @ hx / L * m - (1 - m))(sst(.250, .285, P[:, 2] + .3 * (P[:, 1] - .2))); hd = lambda P: sst(-.05, .12, face(P))
leg_ = lambda P: sst(.105, .070, P[:, 1]) * sst(.045, .070, np.abs(P[:, 0])); tail_ = lambda P: sst(-.325, -.345, P[:, 2]) * sst(.08, .05, np.abs(P[:, 0]))
b.shape_noise = lambda P: .0035 * fbm(P * V(1.2, .5, 1), 16, 3, 3) * (1 - hd(P)) + .0006 * fbm(P, 60, 2, 1)
b.keep = lambda v: np.maximum(hd(v) * .85, .55 * sst(.05, .03, v[:, 1]))
def flow(P, N):
    d = np.stack([np.sign(P[:, 0]) * .15, -.62 + 0 * P[:, 0], -1 + 0 * P[:, 0]], 1); g = leg_(P)[:, None]; d = d * (1 - g) + V(0, -1, .25) * g; f = hd(P)[:, None]; d = d * (1 - f) - (hx + up * .15) * f; return d + jitter(P, 14, .30)
def size(P): s = 1 - .74 * hd(P) - .12 * sst(.4, .9, face(P)) - .55 * leg_(P); return .046 * s, .0066 * s ** .8
def tuft(P):
    side = sst(.17, .11, P[:, 1]) * sst(.055, .075, P[:, 1]); ch = .28 + 1.1 * side + 1.8 * tail_(P) + .8 * sst(-.2, -.02, face(P)) * sst(.10, .0, face(P)); ch = ch * (np.linalg.norm(np.stack([np.abs(P[:, 0]), P[:, 1], P[:, 2]], 1) - E0, axis=1) > .036); return ch * (1 - .985 * sst(.02, .12, face(P))) * (1 - leg_(P)), 1.0 + .25 * tail_(P) + .2 * side, .20 + .10 * tail_(P)
b.coats = [Coat(flow, size, height=lambda P: .0014 * (1 - .90 * hd(P)) * (1 - .55 * leg_(P)), cover=2.7, fray=1., seed=4, where=lambda P: sst(.985, .93, face(P)), tufts=620, tuft=tuft, curl=.22)]
C = dict(grey='#8f8b82', pale='#cbc6ba', band='#3b3733', dark='#1a1716', white='#e6e1d6', muz='#d8d1c4') if not old else dict(grey='#a9a69d', pale='#dedbd2', band='#6a655e', dark='#2e2b29', white='#e9e5da', muz='#cdc8bd'); C = {k: hexc(v) for k, v in C.items()}
def paint(c):
    y, u_ = c.y, c.N[:, 1]; f = face(c.P); H = hd(c.P); g = fbm(c.P, 18, 4, 2); q = c.s + .18 * (c.id - .5)
    col = mix(C['pale'], C['band'], sst(.30, .52, q) * sst(1.02, .74, q) * .58); col = mix(col, C['grey'], .38); col = mix(col, C['band'], sst(.4, .95, u_) * sst(.05, .0, c.ax) * .22)
    low = np.maximum(sst(.145, .095, y + .02 * g), sst(-.25, -.6, u_)); col = mix(col, C['dark'], low * (1 - tail_(c.P))); col = mix(col, C['dark'], sst(.12, .09, y) * sst(.05, .07, c.ax)); col = mix(col, C['pale'], tail_(c.P) * .45)
    d = c.P - H0; uu = d @ up; th = np.degrees(np.arctan2(uu + .004, c.ax)); w = 3 * noise(c.P, 90); st = sst(3, 13, th + w) * sst(57, 47, th + w) * sst(.93, .80, f); st = np.maximum(st, sst(-.02, .06, f) * sst(.22, .10, f) * sst(20, 40, th) * sst(.030, .038, c.ax))
    fc = mix(C['white'], C['dark'], st); fc = mix(fc, C['dark'], sst(-24, -40, th) * sst(.55, .30, f)); fc = mix(fc, C['muz'], sst(.75, .95, f) * .5); fc = mix(fc, C['dark'] * 1.9, sst(.0135, .0095, dist(c, EC)) * .9); fc = mix(fc, C['dark'], sst(.0022, .0010, np.abs(uu - np.interp(f, [.44, .62, .80, .93], [-.024, -.020, -.0195, -.016]))) * sst(.42, .50, f) * sst(.97, .92, f) * .85)
    if old: fc = mix(fc, hexc('#b9b4aa'), .35 * sst(.55, .9, f))
    col = mix(col, fc, sst(-.10, .06, f)); rim_ = np.linalg.norm(np.stack([(c.ax - E0[0]) * .88, c.y - E0[1], c.z - E0[2]], 1), axis=1); er = np.linalg.norm(np.stack([c.ax, c.y, c.z], 1) - E0, axis=1); e = sst(.030, .023, er) * (c.y > E0[1] - .012); col = mix(col, C['dark'], e); tip = e * sst(.0145, .0175, rim_) * sst(-.004, .004, c.y - E0[1]); col = mix(col, C['white'], tip)
    return col * strokes(c, 'fur3', .30, .4, .9) * (.93 + .08 * (c.id - .5) + .12 * g)[:, None]
b.paint = paint
n = Body('nose', mat='wet', res=.0006 if not PRE else .0008, tris=420, tex=1.6); n.ball(h(.965, .004), [.0150, .0122, .0125], 'head', k=.001, axis=hx); n.ball(h(.980, -.0075), [.0075, .009, .0082], 'head', k=.005, axis=hx)
n.ball(h(1.027, .004, .0064), [.0036, .0042, .0085], 'head', op='cut', k=.002, axis=(hx + np.array([.35, 0, 0]))); n.tube([h(1.012, .004) + [.0008], h(1.012, -.018) + [.0009]], 'head', op='cut', k=.0015)
n.detail = lambda P, N: -.00010 * sst(.12, .0, cells(P, 700)[1] - cells(P, 700)[0]); n.paint = lambda c: hexc('#1c1716') * (1 + .25 * noise(c.P, 200))[:, None]
rng = np.random.default_rng(2); wh = whiskers([(h(.80 + .10 * rng.random(), -.008 + .012 * rng.random(), .021), [1, -.1 + .5 * rng.random(), .25 - .5 * rng.random()], .045 + .02 * rng.random(), .012) for i in range(7)], .00055, .0006, col='#cfc8ba', tris=420)
Creature(KIND, 'heartwood', 'Badger' if not old else 'The old grey badger', BONES, atlas=1024, vein=14).add(b, ey, cl, n, wh).bake(OUT, preview=PRE, q=(76, 36, 56, 40))
