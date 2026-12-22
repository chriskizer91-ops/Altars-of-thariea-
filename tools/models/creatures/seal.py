"The grey seal of the Stormwall: one fat, smooth, wet body, a thick folded neck, the long high-bridged nose, great dark eyes, clawed hands and fanned hind flippers."
from small_bits import *
KIND = 'seal'; OUT = sys.argv[2]; PRE = '--preview' in sys.argv
BONES = [('root', None, [0, 0, 0]), ('hips', 'root', [0, .15, -.55]), ('spine', 'hips', [0, .2, -.1]), ('chest', 'spine', [0, .23, .3]), ('neck', 'chest', [0, .27, .58]), ('head', 'neck', [0, .36, .80]), ('jaw', 'head', [0, .335, .92]),
         ('l_fore', 'chest', [.17, .14, .36]), ('l_hand', 'l_fore', [.25, .06, .43]), ('l_hind', 'hips', [.05, .1, -.86])]
b = Body('body', mat='wet', res=.0058 if PRE else .0026, tris=15000, tex=1.0)
# the trunk: a heavy spindle lying on its belly, flattened where it rests
b.tube([[0, .105, -.93, .046, .042], [0, .118, -.82, .092, .076], [0, .142, -.66, .150, .122], [0, .176, -.44, .216, .172], [0, .210, -.18, .260, .210], [0, .228, .08, .274, .228], [0, .238, .30, .260, .228], [0, .258, .48, .224, .208], [0, .282, .62, .188, .182]], [('hips', 0), ('spine', .33), ('chest', .62), ('neck', .93)], k=.03, n=110)
b.ball([0, .105, .02], [.240, .100, .54], [('spine', 0)], k=.06)                                # the belly, spread on the rock
b.ball([.095, .17, .36], [.125, .130, .20], 'chest', k=.08)                                    # shoulder and breast fat
b.tube([[0, .240, .44, .190, .190], [0, .280, .60, .176, .172], [0, .322, .72, .150, .148], [0, .358, .81, .118, .118], [0, .380, .88, .098, .098]], [('chest', 0), ('neck', .28), ('head', .80)], k=.09, n=60)
# head: round skull, long level bridge to a blunt nose, fat whisker pads
H0, H1 = A(0, .3855, .815), A(0, .3560, 1.140); L = np.linalg.norm(H1 - H0); hx = unit(H1 - H0); up = np.cross(hx, [1, 0, 0]); up = up if up[1] > 0 else -up
h = lambda t, u, x=0.: (H0 + hx * t * L + up * u + A(x, 0, 0)).tolist()
b.tube([h(.0, .002) + [.094, .094], h(.18, .006) + [.099, .094], h(.36, .004) + [.092, .086], h(.52, .0) + [.075, .076], h(.68, -.002) + [.063, .068], h(.83, -.004) + [.058, .062], h(.94, -.006) + [.047, .051], h(.985, -.007) + [.030, .034]], 'head', k=.03, side=[1, 0, 0])
b.tube([h(.34, .066) + [.034, .020], h(.56, .058) + [.027, .018], h(.80, .048) + [.026, .016], h(.93, .034) + [.022, .014]], 'head', k=.03)                 # the high Roman bridge
b.ball(h(.85, -.016, .032), [.034, .033, .050], 'head', k=.014, axis=hx)                        # whisker pads, the cleft between them
b.ball(h(.24, -.030, .055), [.045, .052, .070], 'head', k=.04, axis=hx)                         # cheek
b.tube([h(.36, -.052) + [.060, .034], h(.58, -.050) + [.046, .028], h(.78, -.052) + [.036, .023], h(.88, -.048) + [.024, .017]], [('head', 0), ('jaw', .28)], k=.022)        # lower jaw
b.tube([h(.46, -.020, .084) + [.0026], h(.58, -.034, .068) + [.0028], h(.76, -.046, .056) + [.0030], h(.90, -.044, .036) + [.0034], h(.965, -.036, .012) + [.0032], h(.975, -.034, 0) + [.0032]], 'head', k=.008, op='cut')                              # the long mouth line
b.tube([h(1.02, -.004) + [.0035], h(.985, -.026) + [.0045], h(.965, -.040) + [.0035]], 'head', k=.008, op='cut')     # cleft of the upper lip
b.ball(h(.965, .010, .0), [.025, .021, .016], 'head', k=.022, axis=hx)                          # nose pad
b.tube([h(1.035, -.006, .0085) + [.0036, .0050], h(1.018, .012, .0165) + [.0044, .0062], h(.985, .027, .0245) + [.0034, .0050]], 'head', k=.005, op='cut')          # the two long slanting nostrils
EC, ER, EL = h(.425, .026, .0665), .0275, (.76, .30, .57); socket(b, EC, ER, EL, wide=1.02, tall=.86, lid=1.20, k=.016, tilt=.10, up=up, kc=.004)
b.tube([h(.30, .058, .060) + [.012], h(.43, .062, .060) + [.012], h(.55, .044, .056) + [.009]], 'head', k=.018)       # brow fat
b.ball(h(.10, .002, .100), [.007, .005, .007], 'head', k=.010, op='cut')                       # the small ear hole
# fore flippers: a short thick arm, a broad hand of five fingers under one skin, long claws
cl = Body('claw', mat='horn', res=.0014, tris=560, tex=.35); cl.veins = False; cl.paint = lambda c: hexc('#2a2623') * (1 + .5 * noise(c.P * V(40, 300, 300)))[:, None]
b.tube([[.135, .155, .34, .070, .056], [.185, .115, .37, .066, .044], [.232, .070, .410, .058, .034], [.262, .040, .445, .052, .023]], [('chest', 0), ('l_fore', .30), ('l_hand', .75)], k=.05, side=[-.5, 0, .85])
wp = A(.255, .042, .432)
for i, (a, ln) in enumerate(((-.62, .100), (-.30, .110), (.0, .108), (.32, .098), (.66, .080))):         # first finger foremost
    d = unit(A(.62 + .0, 0, .78)); s = A(d[2], 0, -d[0]); e = unit(d + s * np.tan(a) * .55); q0 = wp + s * a * .050; p = [q0 + A(0, .000, 0), q0 + e * ln * .5 + A(0, -.010, 0), q0 + e * ln + A(0, -.026, 0)]
    b.tube([[*p[0], .015], [*p[1], .0125], [*p[2], .0085]], 'l_hand', k=.018); c0 = p[2] + e * .004 + A(0, .004, 0); cl.tube([[*c0, .0050], [*(c0 + e * .018 + A(0, .002, 0)), .0040], [*(c0 + e * .036 + A(0, -.006, 0)), .0008]], 'l_hand', k=1e-5)
b.tube([[*(wp + A(.0, -.001, .0)), .046, .012], [*(wp + A(.038, -.010, .048)), .050, .0085], [*(wp + A(.058, -.019, .074)), .046, .0060]], 'l_hand', k=.010, side=[.78, 0, -.62])
# hind flippers: soles together, fanned upright, the outer toes longest, the edge scalloped
b.tube([[.030, .108, -.84, .044, .034], [.046, .100, -.91, .046, .026], [.060, .096, -.965, .046, .018]], [('hips', 0), ('l_hind', .30)], k=.03, side=[0, 1, 0])
for i, (a, ln) in enumerate(((.60, .225), (.32, .190), (.0, .172), (-.32, .186), (-.56, .212))):
    e = unit(A(.20, np.tan(a) * .62, -1)); q0 = A(.050, .098 + a * .055, -.935); p = [q0, q0 + e * ln * .5 + A(.004, 0, 0), q0 + e * ln + A(.012, 0, 0)]; b.tube([[*p[0], .012], [*p[1], .0088], [*p[2], .0062]], 'l_hind', k=.020)
    c0 = p[2] - e * .030 + A(.009, 0, 0); cl.tube([[*c0, .0024], [*(c0 + e * .012 + A(.001, 0, 0)), .0019], [*(c0 + e * .020), .0005]], 'l_hind', k=1e-5)
b.tube([[.052, .098, -.945, .044, .0095], [.068, .098, -1.02, .068, .0080], [.082, .098, -1.09, .090, .0076], [.092, .098, -1.128, .104, .0064]], 'l_hind', k=.012, side=[0, 1, 0])
b.ball([.095, .100, -1.192], [.08, .082, .074], None, k=.006, op='cut')                       # the crescent of the trailing edge
b.tube([[0, .125, -.88, .020, .016], [0, .125, -.955, .016, .010], [0, .120, -.995, .006, .005]], 'hips', k=.014)          # the stub of a tail
def folds(P):
    ax = np.abs(P[:, 0]); s = P[:, 2] + .42 * (P[:, 1] - .30) + .026 * noise(P, 5, 4) + .010 * noise(P, 13, 6); r = 0
    for z0, w, a in ((.505, .022, .0050), (.600, .018, .0105), (.690, .016, .0120)): r = r - a * np.exp(-((s - z0) / w) ** 2) + a * .55 * np.exp(-((s - z0 - 2.1 * w) / (1.6 * w)) ** 2)
    return r * sst(.14, .26, P[:, 1]) * np.clip(.55 + .30 * sst(.10, .03, ax) + .75 * noise(P, 6, 9), .05, 1.2)
b.shape_noise = lambda P: folds(P) + .0045 * fbm(P, 5.5, 3, 3) * sst(.80, .6, P[:, 2]) * sst(-.85, -.7, P[:, 2]) - .0028 * sst(.55, .9, np.sin(P[:, 1] * 95 + 2 * noise(P, 6)) ) * sst(-.62, -.74, P[:, 2]) * sst(-.92, -.86, P[:, 2]) * 0
b.keep = lambda v: np.maximum(sst(.84, .95, v[:, 2]) * .85, np.maximum(sst(.24, .28, np.abs(v[:, 0])) * sst(.12, .08, v[:, 1]) * .6, np.maximum(sst(-.93, -1.0, v[:, 2]) * .5, .25 * sst(.45, .55, v[:, 2]))))
headk = lambda P: sst(.80, .90, P[:, 2]) * sst(.24, .29, P[:, 1])
def flow(P, N):
    d = np.tile(V(0, -.12, -1), (len(P), 1)); hk = headk(P)[:, None]; d = d * (1 - hk) - hx.astype(F) * hk; fl = (sst(.23, .27, np.abs(P[:, 0])) * sst(.12, .09, P[:, 1]) * sst(.33, .38, P[:, 2]))[:, None]; d = d * (1 - fl) + np.stack([np.sign(P[:, 0]) * .62, -.2 + 0 * P[:, 0], .78 + 0 * P[:, 0]], 1) * fl; return d + .22 * np.stack([noise(P, 6, i) for i in range(3)], 1)
Fur.soft = .0011 * SOFT
fine = lambda P: 1 - .45 * headk(P)
b.coats = [Fur(flow, lambda P: (.040 * fine(P), .0088 * fine(P)), height=lambda P: .00052 * fine(P), cover=2.4, fray=.9, seed=3)]
def wr(P): return (np.abs(noise(P * V(1, 1, 2.2), 26, 4)) - .3) * .0011 * np.maximum(sst(-.80, -.95, P[:, 2]), sst(.21, .26, np.abs(P[:, 0])) * sst(.14, .10, P[:, 1]))
b.detail = lambda P, N: wr(P)
C = {k: hexc(v) for k, v in dict(back='#4a4c4d', mid='#77776f', belly='#b3ab9a', dark='#26272a', pale='#bdb6a6', nose='#19181a', flip='#3b3b3c', lip='#8f887b').items()}
def paint(c):
    P = absx(c); y, z, un = c.y, c.z, c.N[:, 1]; Q = c.P + .070 * np.stack([noise(c.P, 7, i) for i in range(3)], 1) + .018 * np.stack([noise(c.P, 26, i + 3) for i in range(3)], 1); n = fbm(c.P, 6, 4, 2); col = mix(C['mid'], C['back'], sst(-.05, .75, un + .28 * n)); col = mix(col, C['belly'], sst(.02, -.7, un + .15 * n)); col = mix(col, C['belly'], sst(.40, .52, z) * sst(.05, -.45, un) * .55)
    for f, s0, col2, a, lo, hi in ((5.2, 1, C['dark'], .60, .42, .24), (13, 5, C['dark'], .55, .34, .16), (8, 9, C['pale'], .40, .36, .16)):         # blotches: big, small, and pale ones between
        d1, d2, w = cells(Q * V(1, 1.15, .72), f, s0); m = sst(lo, hi, d1 + .10 * noise(c.P, 34, s0)) * (w > (.52 if s0 != 9 else .66)); col = mix(col, col2, m * a * (1 - .45 * sst(.0, -.7, un)) * sst(1.05, .92, z))
    d1, d2, w = cells(c.P, 40, 3); col = mix(col, C['dark'], sst(.30, .14, d1) * (w > .72) * .42)                                    # fine flecks
    hk = headk(c.P); t = (P - V(*H0)) @ hx.astype(F) / L; vis = (P - V(*H0)) @ up.astype(F); col = mix(col, C['back'] * .92, hk * sst(.0, .06, vis) * .50); col = mix(col, C['lip'], hk * sst(-.012, -.040, vis) * .55); pad = np.linalg.norm((P - V(*h(.85, -.014, .046))) / V(.04, .034, .055), axis=1); col = mix(col, C['lip'], hk * sst(1.1, .5, pad) * .45)
    dot = cells(c.P, 100)[0]; col = mix(col, C['nose'], hk * sst(.24, .12, dot) * sst(1.0, .7, pad) * .75); ns = np.linalg.norm((P - V(*h(1.0, .010, .008))) / V(.028, .029, .034), axis=1); col = mix(col, C['nose'], sst(1.15, .75, ns) * .92 * hk)
    lipd = np.interp(t, [.46, .58, .76, .90, .97], [-.020, -.034, -.046, -.044, -.035]); col = mix(col, C['nose'], hk * sst(.0060, .0020, np.abs(vis - lipd)) * sst(.44, .52, t) * .8)
    ex = np.linalg.norm(P - V(*EC), axis=1); wet = np.linalg.norm(P - V(*h(.44, -.004, .078)), axis=1); col = mix(col, C['nose'], hk * sst(.040, .029, ex + .003 * noise(c.P, 90)) * .85); col = mix(col, C['dark'], hk * sst(.034, .012, wet) * .45)     # the dark wet ring and the tear stain
    fl = np.maximum(sst(-.90, -.98, z), sst(.22, .27, c.ax) * sst(.13, .09, y) * sst(.34, .40, z)); col = mix(col, C['flip'], fl * .72)
    st = swatch('fur3', c.t * .35 + c.id * 7, c.s * .8 + c.id * 3); return np.clip(col * (1 + .26 * (st - .62))[:, None] * (.93 + .07 * c.s + .07 * (c.id - .5) + .10 * n)[:, None], .06, .9)
b.paint = paint; b.veins = lambda c: curse_veins(c.P, 7)
e = eyeball(EC, ER, EL, '#2c1c14', '#120c0a', pupil=.56, res=.0022, tris=460, edge=.95, up=up, limb='#08070a')
wh = [(h(.93 - .040 * (i % 4), -.004 - .0120 * (i // 4) - .003 * (i % 2), .052 - .008 * (i // 4)), (1, .05 - .30 * (i // 4), .10 - .30 * (i % 4)), .125 * (1 - .10 * (i % 4)) * (1 - .10 * (i // 4)), .22 + .10 * (i // 4)) for i in range(12)]
w = whiskers(wh, .00105, '#cfc8b8')
Creature(KIND, 'stormwall', 'Grey seal', BONES, atlas=1536, vein=7).add(b, e, cl, w).bake(OUT, preview=PRE, q=(78, 56, 62, 56))
