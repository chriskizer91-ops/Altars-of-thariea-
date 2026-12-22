"The fennec fox of the Glass Desert: a small, fine-boned fox under enormous ears, a round skull, a tiny pointed muzzle, a full brush."
from small_bits import *
KIND = 'fennec'; OUT = sys.argv[2]; PRE = '--preview' in sys.argv
# the tail bones are lifted: the old ones ran down through the ground
BONES = [('root', None, [0, 0, 0]), ('hips', 'root', [0, .178, -.095]), ('spine', 'hips', [0, .179, 0]), ('chest', 'spine', [0, .173, .085]), ('neck0', 'chest', [0, .200, .105]), ('neck1', 'neck0', [0, .226, .130]), ('head', 'neck1', [0, .254, .155]), ('jaw', 'head', [0, .240, .190]), ('ear_l', 'head', [.026, .284, .160]),
         ('tail0', 'hips', [0, .188, -.128]), ('tail1', 'tail0', [0, .130, -.185]), ('tail2', 'tail1', [0, .068, -.232]), ('l_fu', 'chest', [.027, .146, .094]), ('l_fl', 'l_fu', [.029, .100, .074]), ('l_ff', 'l_fl', [.027, .024, .090]), ('l_bu', 'hips', [.028, .160, -.090]), ('l_bl', 'l_bu', [.036, .098, -.066]), ('l_bf', 'l_bl', [.031, .052, -.112])]
b = Body('body', res=.0014 if PRE else .00072, tris=7600, tex=1.0)
b.tube([[0, .176, .121, .023, .032], [0, .171, .096, .035, .049], [0, .167, .050, .042, .053], [0, .170, .000, .041, .050], [0, .176, -.050, .040, .047], [0, .177, -.095, .038, .045], [0, .176, -.128, .023, .030]], [('chest', 0), ('spine', .32), ('hips', .60)], k=.010, n=110)
b.ball([0, .158, .108], [.023, .033, .020], 'chest', k=.018)                                   # breast
b.ball([.026, .172, .084], [.013, .038, .024], 'chest', k=.012, rot=(-.38, 0, -.10))            # shoulder
b.ball([.026, .160, -.088], [.020, .049, .036], 'hips', k=.014, rot=(-.30, 0, .06)); b.ball([.031, .132, -.080], [.014, .036, .025], [('l_bu', 0)], k=.012, rot=(-.42, 0, .05))     # thigh
# legs
b.tube([[.027, .146, .096, .012, .019], [.029, .116, .080, .0100, .0145], [.029, .098, .076, .0080, .0105], [.028, .070, .083, .0070, .0083], [.027, .042, .089, .0062, .0071], [.027, .026, .092, .0066, .0074], [.027, .014, .099, .0074, .0068], [.027, .0095, .107, .0085, .0060]], [('l_fu', 0), ('l_fl', .30), ('l_ff', .76)], k=.010)
b.ball([.029, .101, .066], [.0055, .008, .006], 'l_fl', k=.007); b.ball([.027, .034, .083], [.004, .005, .004], 'l_ff', k=.004)
b.tube([[.031, .134, -.078, .014, .024], [.036, .104, -.066, .0108, .0150], [.035, .082, -.084, .0080, .0110], [.032, .062, -.104, .0060, .0078], [.031, .052, -.113, .0062, .0075], [.031, .036, -.108, .0061, .0070], [.031, .020, -.101, .0060, .0068], [.031, .010, -.090, .0084, .0062]], [('l_bu', 0), ('l_bl', .28), ('l_bf', .66)], k=.010)
b.tube([[.033, .084, -.100, .0040], [.031, .062, -.118, .0030], [.031, .053, -.122, .0036]], 'l_bl', k=.006)          # heel tendon
cl = Body('claw', mat='horn', res=.0004, tris=420, tex=.3); cl.veins = False; cl.paint = hexc('#4a3a2c')
toes(b, cl, [.027, .0058, .106], [0, 0, 1], 4, .85, .0044, .011, 'l_ff', k=.0018, claw=.0010, clawL=.0052); toes(b, cl, [.031, .0058, -.088], [.03, 0, 1], 4, .80, .0044, .012, 'l_bf', k=.0018, claw=.0010, clawL=.0052)
# neck: slim under a thick ruff
b.tube([[0, .184, .076, .032, .043], [0, .204, .104, .030, .037], [0, .230, .130, .027, .030], [0, .250, .150, .0225, .0245]], [('chest', 0), ('neck0', .25), ('neck1', .55), ('head', .85)], k=.022)
# head: a broad round skull, wide cheeks, a steep stop, a needle muzzle
H0, H1 = A(0, .2640, .150), A(0, .2415, .2330); L = np.linalg.norm(H1 - H0); hx = unit(H1 - H0); up = np.cross(hx, [1, 0, 0]); up = up if up[1] > 0 else -up
h = lambda t, u, x=0.: (H0 + hx * t * L + up * u + A(x, 0, 0)).tolist()
b.tube([h(.0, -.001) + [.0190, .0190], h(.16, .0010) + [.0245, .0220], h(.34, .0) + [.0238, .0205], h(.48, -.0030) + [.0180, .0158], h(.60, -.0055) + [.0112, .0110], h(.74, -.0068) + [.0078, .0083], h(.88, -.0074) + [.0062, .0068], h(.965, -.0076) + [.0046, .0052]], 'head', k=.007, side=[1, 0, 0])
b.ball(h(.33, -.0095, .0150), [.0110, .0105, .0165], 'head', k=.009, axis=hx)                   # cheeks, broad with fur
b.tube([h(.46, -.0010) + [.0072, .0050], h(.62, -.0010) + [.0046, .0040], h(.80, -.0026) + [.0036, .0032], h(.94, -.0040) + [.0030, .0028]], 'head', k=.006)               # nose bone
b.ball(h(.90, -.0092, .0030), [.0036, .0040, .0068], 'head', k=.003, axis=hx)                    # whisker pads
b.tube([h(.44, -.0150) + [.0090, .0050], h(.62, -.0140) + [.0056, .0036], h(.80, -.0138) + [.0038, .0030], h(.90, -.0132) + [.0026, .0024]], [('head', 0), ('jaw', .2)], k=.004)
b.tube([h(.52, -.0112, .0128) + [.0008], h(.66, -.0118, .0080) + [.0008], h(.82, -.0118, .0060) + [.0008], h(.945, -.0110, .0014) + [.0008], h(.95, -.0110, 0) + [.0008]], 'head', k=.0016, op='cut')                                       # mouth line
EC, ER, EL = h(.465, .0010, .0128), .0072, (.72, .14, .68); socket(b, EC, ER, EL, wide=1.02, tall=.80, lid=1.22, k=.004, tilt=.16, up=up, kc=.0010)
b.tube([h(.36, .0110, .0150) + [.0030], h(.46, .0098, .0110) + [.0026], h(.56, .0050, .0072) + [.0020]], 'head', k=.005)        # brow
nz = Body('nose', mat='wet', res=.00036, tris=300, tex=1.4); nz.veins = False; nz.paint = lambda c: hexc('#1b1411') * (1 + .35 * (cells(c.P, 1500)[0] - .5))[:, None]
nz.ball(h(.985, -.0046), [.0040, .0033, .0036], 'head', k=.001, axis=hx); nz.ball(h(1.0, -.0050, .0026), [.0020, .0021, .0028], 'head', k=.0012, axis=hx); nz.ball(h(1.035, -.0052, .0021), [.0010, .0009, .0018], 'head', k=.0006, op='cut', axis=hx); nz.tube([h(1.04, -.0050) + [.0003], h(1.03, -.0085) + [.0004]], 'head', k=.0006, op='cut')
# the great ears
EL_, EW = .112, .0305
ear = cup(b, [.0195, .274, .158], [.50, .86, -.05], [.34, .02, .94], EL_, EW, 'ear_l', wid=(.60, .82, 1.0, 1.0, .88, .66, .38, .07), depth=.40, wall=.0036, k=.008, bend=(-.004, 0, -.004), start=.10, inner=.90)
# tail: thin at the root, a thick brush
T = [[0, .190, -.112], [0, .178, -.140], [0, .142, -.176], [0, .100, -.211], [0, .062, -.238], [0, .036, -.262], [0, .030, -.290]]
b.tube([[*p, r, r] for p, r in zip(T, (.011, .0145, .0215, .0265, .0255, .0175, .0040))], [('hips', 0), ('tail0', .10), ('tail1', .40), ('tail2', .68)], k=.010)
b.shape_noise = lambda P: .0010 * fbm(P, 55, 3, 3) * sst(.03, .07, P[:, 1]) * sst(.17, .14, P[:, 2])
b.keep = lambda v: np.maximum(sst(.165, .19, v[:, 2]) * .9, np.maximum(sst(.285, .30, v[:, 1]) * .55, sst(.030, .018, v[:, 1]) * .5))
TS = spline(T, 40)
def tailk(P): return sst(-.128, -.142, P[:, 2])
def tails(P): return cKDTree(TS[:, :3]).query(P)[1] / 39.
is_ear = lambda P: sst(.284, .296, P[:, 1]); headk = lambda P: sst(.138, .158, P[:, 2]) * sst(.205, .22, P[:, 1])
def flow(P, N):
    d = np.tile(V(0, -.35, -1), (len(P), 1)); lg = (sst(.125, .095, P[:, 1]) * (1 - tailk(P) * (np.abs(P[:, 0]) < .024)))[:, None]; d = d * (1 - lg) + V(0, -1, 0) * lg; ft = sst(.020, .012, P[:, 1])[:, None]; d = d * (1 - ft) + V(0, -.2, 1) * ft
    j = np.clip((tails(P) * 39).astype(int), 0, 38); tk = tailk(P)[:, None] * (np.abs(P[:, :1]) < .026); d = d * (1 - tk) + unit(TS[j + 1, :3] - TS[j, :3]).astype(F) * tk
    hk = headk(P)[:, None]; ck = (sst(.008, .02, np.abs(P[:, 0])) * sst(.262, .245, P[:, 1]))[:, None]; d = d * (1 - hk) + (-hx + ck * np.stack([np.sign(P[:, 0]) * .8, -.3 + 0 * P[:, 0], 0 * P[:, 0]], 1)) * hk; e = is_ear(P)[:, None]; d = d * (1 - e) + np.stack([np.sign(P[:, 0]) * .5, .86 + 0 * P[:, 0], -.05 + 0 * P[:, 0]], 1) * e
    br = (sst(.098, .115, P[:, 2]) * sst(.235, .21, P[:, 1]) * sst(.12, .14, P[:, 1]))[:, None]; d = d * (1 - br) + V(0, -1, -.1) * br; return d + .28 * np.stack([noise(P, 30, i) for i in range(3)], 1)
def fine(P): return np.clip(1 - .66 * headk(P) * (1 - .55 * sst(.016, .026, np.abs(P[:, 0]))) - .58 * is_ear(P) - .50 * sst(.12, .06, P[:, 1]) * (1 - tailk(P)) + .75 * tailk(P) * sst(.1, .35, tails(P)), .26, 2)
def tuft(P):
    pa = np.stack([np.abs(P[:, 0]), P[:, 1], P[:, 2]], 1); ex = np.linalg.norm(pa - V(*EC), axis=1); tl = tailk(P) * sst(.10, .3, tails(P)); hk = headk(P); cheek = hk * sst(.018, .024, pa[:, 0]) * sst(.265, .255, P[:, 1]) * sst(.195, .18, P[:, 2]); ruff = sst(.085, .11, P[:, 2]) * sst(.15, .17, P[:, 1]) * (1 - hk)
    s, a, f = ear(pa); rim = is_ear(P) * sst(.62, .85, a * -1) * sst(.60, .35, s) * sst(.08, .15, s)                          # the long pale hairs along the ear's inner edge
    ch = sst(.013, .02, ex) * ((1 - hk) * (1 - is_ear(P)) * sst(.075, .11, P[:, 1]) * .35 + 1.5 * tl + 2.2 * cheek + .9 * ruff * sst(.262, .250, P[:, 1]) + 3.5 * rim); return ch, .85 + .35 * tl + .1 * ruff + .9 * rim + .5 * cheek, .20 + .14 * tl + .15 * rim
Fur.soft = .00042 * SOFT
b.coats = [Fur(flow, lambda P: (.0125 * fine(P), .0030 * fine(P) ** .8), height=lambda P: .00027 * fine(P), cover=2.6, fray=.9, seed=3, tufts=520, tuft=tuft)]; b.coats[0].tuftw = 1.7
C = {k: hexc(v) for k, v in dict(back='#c99a60', side='#dcb988', belly='#efe4cf', leg='#e6cfa6', face='#e9d2aa', ring='#f0e6d2', cheek='#efe3cb', red='#b9783f', tip='#1d1510', inn='#ecd2bd', pink='#dc9f86', vein='#b8685a', dark='#4b3120').items()}
def paint(c):
    P = absx(c); y, z, un = c.y, c.z, c.N[:, 1]; n = fbm(c.P, 24, 4, 2); col = mix(C['side'], C['back'], sst(.05, .85, un + .25 * n)); col = mix(col, C['belly'], sst(-.05, -.6, un) * sst(.05, .09, y)); col = mix(col, C['leg'], sst(.13, .08, y) * .85); col = mix(col, C['belly'], sst(.03, .010, y) * .6)
    col = mix(col, C['belly'], sst(.100, .118, z) * sst(.225, .205, y) * sst(.13, .15, y) * .75)                                     # pale breast
    k = sst(-.2, .5, un) * sst(.10, .14, y); col = mix(col, hexc('#5b3d26'), (c.id > .74) * sst(.55, .95, c.s) * k * .45); col = mix(col, hexc('#f0dab0'), sst(.2, .5, c.s) * sst(.85, .6, c.s) * k * .20)
    hk = headk(c.P); e = is_ear(c.P); t = (P - V(*H0)) @ hx.astype(F) / L; vis = (P - V(*H0)) @ up.astype(F); fc = hk * (1 - e); col = mix(col, C['face'], fc * .85); col = mix(col, C['back'], fc * sst(.0095, .016, vis) * sst(.55, .35, t) * .75)                    # crown
    col = mix(col, C['cheek'], fc * np.maximum(sst(-.004, -.010, vis), sst(.018, .026, c.ax) * sst(.006, -.002, vis)) * .9); ex = np.linalg.norm(P - V(*EC), axis=1); col = mix(col, C['ring'], fc * sst(.0165, .0110, ex) * .75)
    tear = np.linalg.norm(np.cross(P - V(*h(.55, -.0025, .0085)), hx.astype(F) * V(1, 1, 1) + V(-.10, 0, 0)), axis=1); col = mix(col, C['red'], fc * sst(.0042, .0014, tear) * sst(.53, .58, t) * sst(.86, .74, t) * .95)     # the rusty mark from the eye down the muzzle
    col = mix(col, C['face'] * V(1.0, .95, .88), fc * sst(.0042, .0018, c.ax) * sst(.5, .65, t) * .5); col = mix(col, hexc('#120c09'), fc * sst(.0086, .0076, ex)); lip = sst(.0014, .0004, np.abs(vis + .0117)) * sst(.55, .62, t) * fc; col = mix(col, C['dark'], lip * .8)
    dot = cells(c.P, 480)[0]; pad = np.linalg.norm(P - V(*h(.86, -.0085, .0060)), axis=1); col = mix(col, C['dark'], fc * sst(.28, .15, dot) * sst(.006, .003, pad) * .6)
    s, a, f = ear(P); fn = c.N * np.where(c.x < 0, -1, 1)[:, None] ** V(1, 0, 0); ff = fn @ ear.front.astype(F); inn = sst(.05, .45, ff) * sst(.95, .80, np.abs(a)) * sst(.04, .14, s) * e; col = mix(col, mix(C['back'], C['side'], .55 + .5 * n), e * .85)
    pk = mix(C['pink'], C['inn'], np.clip(sst(.25, .8, np.abs(a)) * .75 + sst(.55, .1, s) * .35 + .10 * n, 0, 1)); pk = mix(pk, C['vein'], earveins(s, a) * .42 * sst(.95, .6, np.abs(a))); col = mix(col, pk, inn * .95); col = mix(col, C['ring'], e * sst(.82, .97, np.abs(a)) * .8); col = mix(col, C['ring'], inn * sst(.45, .75, -a) * sst(.75, .4, s) * .75)
    tk = tailk(c.P) * (c.ax < .03) * (y < .21); ts = tails(c.P) + .05 * n + .06 * (c.id - .5); col = mix(col, mix(C['side'], C['back'], .35 + .5 * (c.id - .3)), tk * .8); col = mix(col, C['tip'], tk * sst(.74, .86, ts)); col = mix(col, C['dark'], tk * sst(.07, .02, np.abs(ts - .16)) * sst(.2, .7, un) * .7)      # black tip, the dark gland spot near the root
    st = swatch('fur2', c.t * .35 + c.id * 7, c.s * .8 + c.id * 3); q = 1 - .85 * inn; return np.clip(col * (1 + .24 * q * (st - .6))[:, None] * (.955 + .06 * c.s * q + .06 * (c.id - .5) * q + .05 * n)[:, None], .06, .945)
b.paint = paint
e = eyeball(EC, ER, EL, '#4a2712', '#1d0e07', pupil=.52, res=.00048, tris=380, edge=.95, up=up)
wr = [(h(.93 - .045 * (i % 3), -.0082 - .0018 * (i // 3), .0056), (1, .12 - .20 * (i // 3) + .05 * (i % 3), .15 - .38 * (i % 3)), .040 * (1 - .14 * (i % 3)), .12 + .05 * (i // 3)) for i in range(6)]
w = whiskers(wr, .00026, '#2a2019')
Creature(KIND, 'desert', 'Fennec fox', BONES, atlas=1024, vein=34).add(b, e, nz, cl, w).bake(OUT, preview=PRE)
