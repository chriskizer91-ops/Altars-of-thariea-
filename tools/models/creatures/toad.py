"The fen toad of Bogmire Fen, and Old Gulp, the fen's great beast: one body; Gulp carries moss, reeds, mushrooms and his lure."
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from coldkit import *
KIND = sys.argv[1]; OUT = sys.argv[2]; PRE = '--preview' in sys.argv; G = KIND == 'oldgulp'
BONES = [('root', None, [0, 0, 0]), ('hips', 'root', [0, .13, -.12]), ('chest', 'hips', [0, .14, .06]), ('head', 'chest', [0, .16, .12]), ('jaw', 'head', [0, .118, .085]), ('throat', 'head', [0, .092, .14]), ('l_eye', 'head', [.079, .200, .158]),
         ('tongue0', 'jaw', [0, .125, .12]), ('tongue1', 'tongue0', [0, .127, .15]), ('tongue2', 'tongue1', [0, .129, .175]), ('tongue3', 'tongue2', [0, .131, .20]), ('l_arm', 'chest', [.105, .11, .085]), ('l_fore', 'l_arm', [.178, .055, .072]), ('l_hand', 'l_fore', [.152, .018, .150]),
         ('l_thigh', 'hips', [.10, .105, -.14]), ('l_shin', 'l_thigh', [.212, .078, -.048]), ('l_ankle', 'l_shin', [.182, .028, -.190]), ('l_foot', 'l_ankle', [.220, .012, -.10])]
b = Body('body', mat='wet', res=(.0024 if G else .0026) if PRE else (.00118 if G else .0014), tris=19400 if G else 9500, tex=1.0)
def trunk(b):
    b.tube([[0, .092, -.222, .050, .040], [0, .108, -.170, .108, .078], [0, .122, -.085, .152, .104], [0, .126, .005, .160, .108], [0, .130, .080, .146, .094], [0, .134, .145, .124, .070], [0, .132, .195, .092, .050], [0, .130, .222, .055, .032]], [('hips', 0), ('chest', .42), ('head', .70)], k=.01)
    b.ball([.050, .064, -.030], [.108, .054, .150], [('hips', 0)], k=.05); b.ball([.045, .062, .055], [.098, .050, .085], 'chest', k=.05)            # the sagging belly, on the ground
    b.ball([.030, .190, -.055], [.060, .040, .090], 'hips', k=.07, rot=(.15, 0, 0)); b.ball([.112, .115, -.035], [.055, .070, .095], 'hips', k=.05)       # the high back, full flanks
    b.ball([.020, .148, -.205], [.030, .020, .030], 'hips', k=.03)                                                                                # rump
trunk(b)
# ---- head: wide as the body, corners of the mouth behind the eyes
b.ball([.108, .138, .105], [.044, .044, .052], 'head', k=.03); b.ball([0, .176, .150], [.070, .034, .066], 'head', k=.04)
b.tube([[.074, .202, .172, .012], [.052, .190, .200, .010], [.030, .176, .222, .008]], 'head', k=.022)          # the ridge from eye to nostril
b.ball([.022, .168, .224], [.013, .010, .011], 'head', k=.014)                                       # nostril mound
b.tube([[.136, .118, .070, .010], [.130, .137, .110, .011], [.112, .146, .160, .012], [.076, .152, .204, .012], [.036, .155, .229, .0115], [0, .156, .236, .011]], 'head', k=.014)      # upper lip
b.tube([[.134, .102, .072, .012], [.128, .114, .110, .015], [.110, .121, .160, .017], [.074, .126, .202, .017], [.036, .128, .226, .016], [0, .128, .233, .0155]], 'jaw', k=.016)       # the heavy wet lower lip
b.tube([[.088, .100, .100, .035, .024], [.076, .104, .150, .034, .022], [.045, .110, .192, .034, .020], [0, .112, .205, .034, .020]], 'jaw', k=.03)                                    # chin
b.ball([0, .078, .128], [.100, .052, .082], 'throat', k=.030)                                         # throat pouch
if G: b.ball([0, .060, .085], [.118, .046, .070], 'throat', k=.012)                                    # a second, lower fold
b.tube([[.050, .214, .128, .008], [.066, .222, .118, .010], [.092, .214, .108, .010], [.108, .196, .118, .008]], 'head', k=.016)     # the bony crest behind the eye
b.ball([.106, .196, .045], [.027, .024, .058], [('head', 0)], k=.007, rot=(-.10, .22, -.35))              # the poison gland
b.ball([.120, .150, .092], [.012, .013, .012], 'head', k=.006)                                         # the ear drum's rim
E, RE = np.array([.0785, .2015, .158]), .0285; b.ball([.070, .192, .148], [.037, .035, .041], 'head', k=.020); O = unit(V(.74, .20, .60))
_, S_, U_ = lids(b, E, RE, O, ('l_eye', 'head'), wide=2.0, up=.80, low=1.25, t=.0034, thick=.002, k=.004, cant=-.10)
b.tube([(E + (RE + .006) * unit(O * .55 + S_ * a + U_ * h)).tolist() + [r] for a, h, r in ((-1.35, .10, .005), (-.8, .66, .0065), (0, .90, .0075), (.8, .70, .007), (1.35, .10, .005))], 'l_eye', k=.007)      # the heavy brow
b.tube([(E + (RE + .0015) * unit(O * .62 + S_ * a - U_ * h)).tolist() + [.0036] for a, h in ((-1.35, .05), (-.8, .66), (0, .92), (.8, .66), (1.35, .05))], 'head', k=.007)      # the bag under it
# ---- the mouth: a real slit right round, with a hollow behind the lips
YZ = [[.055, .100], [.075, .110], [.10, .123], [.14, .133], [.19, .1395], [.24, .1415]]; ym = lambda z: np.interp(z, [a for a, _ in YZ], [q for _, q in YZ])
rho = lambda P: 1 - np.sqrt((P[:, 0] / .148) ** 2 + (np.maximum(P[:, 2] - .06, 0) / .186) ** 2)
def mouth(P):
    r = rho(P); g = .0027 + .0140 * sst(.10, .34, r); return np.maximum(np.abs(P[:, 1] - ym(P[:, 2]) + .004 * sst(.1, .3, r)) - g, (.078 - .012 * sst(.08, .13, np.abs(P[:, 0])) - P[:, 2]) * .9)
fn(b, mouth, [-.2, .08, .055], [.2, .17, .27], op='cut', k=.004)
b.tube([[.131, .122, .082, .003], [.136, .108, .066, .0035], [.137, .092, .050, .002]], None, k=.008, op='cut')                     # the frown running down from the corner
b.ball([.024, .171, .233], [.0045, .0034, .005], None, k=.004, op='cut')                              # nostril
# ---- arms: elbows out, resting on them
b.tube([[.100, .105, .080, .045], [.146, .086, .064, .040], [.180, .056, .072, .032]], [('chest', 0), ('l_arm', .15)], k=.022); b.tube([[.182, .052, .066, .031, .030], [.176, .040, .098, .031, .030], [.160, .024, .132, .025, .023], [.152, .016, .152, .024, .015]], [('l_fore', 0), ('l_hand', .85)], k=.014)
b.ball([.152, .012, .158], [.026, .011, .022], 'l_hand', k=.010)
for a, L in ((-1.15, .036), (-.42, .046), (.22, .048), (.85, .038)):
    d = np.array([np.sin(a), 0, np.cos(a)]); p = np.array([.152, .010, .160]); b.tube([[*(p + d * .010), .0085], [*(p + d * L * .6 + [0, .003, 0]), .0068], [*(p + d * L), .0078, .0066]], 'l_hand', k=.006)
# ---- the folded hind legs: a great thigh, the shin tucked against it, the long foot forward
b.tube([[.080, .098, -.140, .072, .070], [.130, .102, -.135, .066, .064], [.178, .094, -.095, .052, .052], [.206, .080, -.052, .040, .042]], [('hips', 0), ('l_thigh', .18)], k=.028)
b.tube([[.212, .076, -.050, .036], [.208, .066, -.095, .040], [.194, .048, -.145, .033], [.183, .031, -.190, .025]], 'l_shin', k=.007)
b.tube([[.182, .024, -.196, .022, .021], [.200, .016, -.150, .019, .014], [.218, .012, -.108, .023, .012]], [('l_ankle', 0), ('l_foot', .85)], k=.007)
b.ball([.222, .011, -.095], [.025, .0105, .026], 'l_foot', k=.010)
for a, L in ((-.62, .046), (-.26, .060), (.08, .074), (.40, .086), (.80, .058)):
    d = np.array([np.sin(a), 0, np.cos(a)]); p = np.array([.222, .009, -.098]); b.tube([[*(p + d * .012), .0085], [*(p + d * L * .6 + [0, .002, 0]), .0066], [*(p + d * L), .0074, .0062]], 'l_foot', k=.006)
b.ball([.231, .0055, -.060], [.030, .0042, .034], 'l_foot', k=.006, rot=(0, .14, 0))                      # the web
# ---- skin: warts in three sizes, folds
A = lambda P: np.stack([np.abs(P[:, 0]), P[:, 1], P[:, 2]], 1)
def bare(P):      # 1 where the skin is smooth: belly, throat, lips, eyelids, soles
    x, y, z = np.abs(P[:, 0]), P[:, 1], P[:, 2]; e = np.linalg.norm(A(P) - E, axis=1); lip = sst(.020, .010, np.abs(y - ym(z))) * sst(.06, .09, z); return np.clip(np.maximum(np.maximum(sst(.075, .045, y) * sst(.17, .13, x), lip), np.maximum(sst(.036, .031, e) * .85, np.maximum(sst(.035, .012, y), sst(.125, .100, y) * sst(.07, .10, z) * sst(.15, .12, x)))), 0, 1)
S1 = 1.0 if G else .8
def warts(P):
    P = A(P); big = bumps(P, 30 * (1 if G else 1.1), 1, .50, .70); mid = bumps(P, 58, 2, .50, .75); return big, mid, bumps(P, 125, 3, .48, .7)
def shape(P):
    w = warts(P); s = 1 - bare(P); x, y, z = P[:, 0], P[:, 1], P[:, 2]; f = s * (.0075 * S1 * w[0] ** .8 + .0038 * S1 * np.where(w[0] > 0, 0, w[1])) + .0045 * fbm(P, 16, 3, 7)
    th = sst(.120, .095, y) * sst(.07, .10, z) * sst(.15, .11, x); f = f + .0024 * th * np.sin(y * 330 + 14 * x * x * 10 + 3 * noise(P, 18, 4)) * (1.5 if G else .8)      # folds of the pouch
    arm = sst(.13, .16, x) * sst(.03, .06, z); f = f + .0018 * arm * np.sin((y + z * .4) * 420 + 3 * noise(P, 25)); fl = sst(.10, .13, x) * sst(.06, .03, z) * sst(-.06, -.02, z) * sst(.17, .12, y); f = f + .0040 * fl * np.sin((z - .35 * y) * 190 + 2.4 * noise(P, 14))       # loose folds in the armpit and flank
    return f * (1 - sst(.013, .005, np.abs(y - ym(z))) * sst(.055, .07, z) * (np.abs(x) < .17))      # the slit stays open
b.shape_noise = shape
def fine(P, N):
    Q = A(P); w = warts(P); s = 1 - .8 * bare(P); d1, d2, _ = cells(Q, 330, 5); return s * (.0008 * w[2]) + .00016 * sst(.0, .5, d2 - d1) + .0003 * fbm(Q, 160, 2, 2) - .0004 * sst(.10, .0, np.abs(noise(Q, 55, 8))) * (.4 + .6 * bare(P)) 
b.detail = fine
b.keep = lambda v: np.maximum(sst(.045, .030, np.linalg.norm(A(v) - E, axis=1)) * .9, np.maximum(sst(.02, .008, np.abs(v[:, 1] - ym(v[:, 2]))) * sst(.06, .09, v[:, 2]) * .6, .45 * sst(.035, .02, v[:, 1]) * sst(.10, .14, np.abs(v[:, 0]))))
def bind(P, names):
    W = b.weights(P, names=names); I = {n: i for i, n in enumerate(names)}; x, y, z = np.abs(P[:, 0]), P[:, 1], P[:, 2]; m = ym(z)
    # nothing above the slit follows the jaw, nothing just below it stays with the skull
    f = sst(.066, .100, z); up = (y > m - .004 * sst(.1, .3, rho(P))) & (z > .06); mv = W[:, I['jaw']] + W[:, I['throat']]; W[up, I['head']] += mv[up]; W[up, I['jaw']] = 0; W[up, I['throat']] = 0
    lo = (~up) & (z > .06) & (x < .16) & (y > .055); q = f * np.maximum(sst(.078, .100, y), sst(.16, .195, z)); h = np.where(lo, q, 0) * (1 - W[:, I['l_arm']] - W[:, I['l_fore']] - W[:, I['l_hand']]).clip(0, 1); W = W * (1 - h)[:, None]; W[:, I['jaw']] += h; return W / W.sum(1, keepdims=True)
b.wmat = bind
# ---- colour
C = {k: hexc(v) for k, v in (dict(skin='#565a35', dark='#2a2f1e', light='#8a8a4c', wart='#a06c3a', belly='#cfc096', rim='#7d8a3e', lip='#8f8a58', pink='#a8505a') if G else dict(skin='#74613a', dark='#3a2c1a', light='#a08a56', wart='#a06a3a', belly='#d6c79c', rim='#8a7a44', lip='#a99468', pink='#b45f62')).items()}
def paint(c):
    P, x, y, z, up = c.P, c.ax, c.y, c.z, c.N[:, 1]; w = warts(P); br = bare(P); q = P + .012 * np.stack([noise(P, 30, i) for i in range(3)], 1); n1 = fbm(q, 13, 4, 3)
    col = mix(C['skin'], C['light'], sst(.05, .5, fbm(P, 22, 3, 6)) * .55); bl = sst(.04, .16, n1); col = mix(col, C['dark'], bl * .80); col = mix(col, C['rim'], sst(.05, .0, np.abs(n1 - .035)) * .45)
    bars = sst(.25, .6, np.sin((z + .5 * y) * 95 + 2 * noise(P, 20))) * np.maximum(sst(.135, .165, x) * sst(.14, .11, y), 0); col = mix(col, C['dark'], bars * .55)        # barred legs
    wt = np.maximum(sst(.08, .6, w[0]), sst(.1, .6, w[1]) * .8) * (1 - br); col = mix(col, C['wart'], wt * .72); col = mix(col, C['wart'] * 1.25, sst(.75, 1., w[0]) * (1 - br) * .5); col = mix(col, C['light'], sst(.2, .8, w[2]) * .30 * (1 - br))
    bel = np.maximum(sst(-.05, -.6, up) * sst(.115, .075, y), np.maximum(sst(.095, .075, y) * sst(.08, .11, z) * sst(.14, .11, x) * sst(.5, .1, up), 0)); bc = mix(C['belly'], C['skin'], sst(.0, .5, fbm(P, 38, 3, 9)) * .55); col = mix(col, bc, bel * .92)
    lip = sst(.016, .007, np.abs(y - ym(z))) * sst(.062, .085, z) * (x < .16); lb = sst(.2, .6, np.sin(np.arctan2(x, z - .06) * 24 + noise(P, 40))); col = mix(col, mix(C['lip'], C['dark'], lb * .6), lip * .75)                                  # barred lips
    r = rho(P); ins = sst(.085, .13, r) * (np.abs(y - ym(z)) < .024) * (z > .07) * (c.ao < .55); col = mix(col, C['pink'] * (.75 + .3 * fbm(P, 60, 2, 1))[:, None], ins)
    e = np.linalg.norm(A(P) - E, axis=1); col = mix(col, C['light'] * 1.15, sst(.0345, .031, e) * .5 * sst(-.2, .3, (A(P) - E) @ np.asarray(O))); g = np.linalg.norm((A(P) - V(.106, .196, .045)) / V(.034, .030, .062), axis=1); col = mix(col, C['wart'] * .95, sst(1.1, .7, g) * .5); col = mix(col, C['dark'] * .6, sst(.45, .2, cells(A(P), 210, 4)[0]) * sst(1.05, .85, g) * .7)     # gland and its pores
    col = mix(col, C['dark'], sst(.009, .004, np.linalg.norm(A(P) - V(.024, .171, .232), axis=1))); col = mix(col, mix(C['wart'], C['belly'], .4), sst(.016, .008, y) * sst(.13, .15, x) * sst(.3, -.1, up) * .6)
    st = swatch('skin', P[:, 0] * 6 + P[:, 1] * 3, P[:, 2] * 6 + P[:, 1] * 3); st2 = swatch('bark', P[:, 2] * 9 + P[:, 1] * 5, P[:, 0] * 9); col = col * (1 + .34 * (st - .55) + .20 * (st2 - .5))[:, None]; dp = np.clip(c.h / .0016, -1, 1); col = col * (1 + .13 * dp + .04 * noise(P, 420, 3))[:, None]
    if G: col = mix(col, hexc('#5c7a34'), sst(.0, .45, fbm(P, 17, 3, 21) + .3 * up) * sst(.10, .16, y) * .30)        # algae
    return col
b.paint = paint
# ---- eyes: gold, a level pupil
e = Body('eye', mat='eye', res=.0014 if PRE else .0007, tris=1400 if G else 600, tex=3.2 if G else 3); e.ball(E.tolist(), RE, 'l_eye'); e.veins = False
def eye(c):
    d = unit(A(c.P) - E); a, u, f = d @ S_, d @ U_, d @ np.asarray(O); r = np.sqrt(a * a + u * u); th = np.arctan2(u, a); fib = noise(np.stack([th * 7, r * 2.2, th * 0], 1), 3, 1) * .5 + noise(np.stack([th * 18, r * 5, th * 0], 1), 3, 2) * .5
    col = mix(hexc('#e0a02c'), hexc('#f4cf62'), sst(.55, .2, r)); col = mix(col, hexc('#7a3f0e'), sst(.0, .55, fib + .55 * sst(.5, .85, r)) * .8); col = mix(col, hexc('#2a1808'), sst(.72, .86, r)); pu = np.maximum(np.abs(a) / .46, 0) ** 2.4 + (np.abs(u + .05 * np.abs(a)) / .17) ** 2; col = mix(col, hexc('#ffe08a'), sst(1.75, 1.25, pu) * .9); return mix(col, hexc('#060403'), np.maximum(sst(1.15, .92, pu), (f < 0) * 1.))
e.paint = eye
# ---- tongue, folded in the mouth
t = Body('tongue', mat='wet', res=.0022 if PRE else .0013, tris=700, tex=.7); t.tube([[0, .121, .108, .020, .0065], [0, .1245, .140, .025, .0065], [0, .1275, .170, .027, .0065], [0, .130, .196, .024, .0065], [0, .131, .206, .016, .005]], [('tongue0', 0), ('tongue1', .28), ('tongue2', .55), ('tongue3', .82)], k=.004); t.veins = False
t.detail = lambda P, N: .0004 * noise(P, 500); t.paint = lambda c: mix(hexc('#c9666e'), hexc('#e39a94'), sst(-.3, .5, fbm(c.P, 70, 3))) * (.92 + .1 * noise(c.P, 300))[:, None]
parts = [b, e, t]
if G:
    pr = Body('probe', res=.005); trunk(pr); pr.build(); rng = np.random.default_rng(11)
    def top(x, z): ys = np.linspace(.32, .05, 541); d = pr.sdf(np.stack([np.full(541, abs(x)), ys, np.full(541, z)], 1).astype(F)); return ys[np.argmax(d < 0)]
    # moss: cushions over the back, running down the flanks
    ms = Skin('moss', mat='moss', res=.0030 if PRE else .0017, tris=6000, tex=.8, sym=False); q = Body('q'); trunk(q); q.ball([.110, .110, -.10], [.05, .06, .06], 'hips', k=.03); ms.ops = mirrored(q.ops); ms.over = b; ms.only = lambda P: (P[:, 2] < .098) & (mossy(P) > -.12) & (P[:, 1] > .158 - .02 * noise(P, 60, 4))
    def mossy(P): y, z = P[:, 1], P[:, 2]; return .95 * fbm(P + V(.3, 0, 0), 11, 3, 5) + .62 * sst(.13, .23, y) - .34 - .9 * sst(.055, .10, z) - .5 * sst(-.17, -.23, z)
    def mshape(P): m = mossy(P); d1, _, w = cells(P, 46, 3); d2, _, _ = cells(P, 120, 5); k = sst(-.02, .22, m); return -.016 + k * (.026 + .0085 * np.clip(1 - (d1 / .75) ** 2, 0, 1) + .0022 * (1 - d2))
    ms.shape_noise = mshape; ms.detail = lambda P, N: .0014 * fbm(P, 520, 2) + .0009 * noise(P, 1300)
    ms.coats = [Coat(lambda P, N: N * 0 + V(0, -1, 0) + .8 * np.stack([noise(P, 60, i) for i in range(3)], 1), lambda P: (.013, .0032), height=.0011, cover=1.6, fray=1, seed=4, curl=.6, tufts=650, tuft=lambda P: (.25 + sst(.12, -.02, mossy(P)) * 1.0, 1.15 + .9 * sst(.12, -.02, mossy(P)) * sst(.21, .15, P[:, 1]), .75))]
    def mpaint(c): g = fbm(c.P, 40, 3, 2); d1, _, w = cells(c.P, 46, 3); col = mix(hexc('#2f4a1c'), hexc('#688636'), sst(-.4, .5, g + .5 * (1 - d1) + .3 * c.N[:, 1] - .3)); col = mix(col, hexc('#a9bd55'), sst(.45, 1., c.s) * .35 * (c.id > .45)); col = mix(col, hexc('#8a7a3a'), sst(.25, .5, noise(c.P, 22, 9)) * .35); return col * (.78 + .5 * swatch('fur4', c.t * .3 + c.id * 5, c.s + c.id * 3))[:, None]
    ms.paint = mpaint; ms.veins = lambda c: curse_veins(c.P, 18) * .6
    # reeds and bulrushes growing in it
    rd = Body('reeds', mat='skin', res=.0021 if PRE else .00125, tris=4900, tex=.6, sym=False); heads = []
    for i in range(34):
        z = -.165 + .205 * rng.random(); x = rng.normal(0, .036) + (.02 if i % 3 else -.03); y = top(x, z) + .002; H = .095 + .105 * rng.random(); ln = np.array([rng.normal(x * 2.2, .16), 1, rng.normal(-.05, .20)]); ln = ln / np.linalg.norm(ln); q = np.array([x, y, z]); bn = 'hips' if z < -.03 else 'chest'; sd = [np.cos(i * 2.4), 0, np.sin(i * 2.4)]; w = .0042 + .0016 * rng.random(); dr = np.array([ln[0], -.25, ln[2]]) * H * .35
        rd.tube([[*(q - ln * .012), w * .8, .0019], [*(q + ln * H * .35), w, .0019], [*(q + ln * H * .72 + dr * .25), w * .75, .0017], [*(q + ln * H * 1.0 + dr), .0013, .0013]], bn, k=.001, side=sd)
    for x, z, H, lx, lz in ((.018, -.055, .185, .10, -.12), (-.034, -.020, .160, -.22, .10), (-.012, -.115, .170, -.08, -.26), (.045, -.110, .140, .30, -.18)):
        q = np.array([x, top(x, z), z]); d = unit(np.array([lx, 1, lz])); bn = 'hips' if z < -.03 else 'chest'; rd.tube([[*(q - d * .012), .0030], [*(q + d * H * .6), .0026], [*(q + d * H * 1.18), .0013]], bn, k=.001); a = q + d * H * .74; rd.tube([[*a, .0045], [*(a + d * .006), .0068], [*(a + d * .028), .0068], [*(a + d * .035), .0040]], bn, k=.001); heads.append((a, d))
    def rpaint(c):
        v = (c.y - .20) / .19; col = mix(hexc('#3f5722'), hexc('#8a9a48'), sst(0, .7, v + .3 * noise(c.P, 40))); col = mix(col, hexc('#c2a860'), sst(.55, 1.1, v + .45 * noise(c.P, 24, 3)))
        for a, d in heads: u = (c.P - a) @ d; r = np.linalg.norm(c.P - a - u[:, None] * d, axis=1); k = (u > -.004) & (u < .037) & (r > .0030); col = np.where(k[:, None], hexc('#5a3318') * (.85 + .5 * noise(c.P, 900))[:, None], col)
        return col * (.9 + .2 * noise(c.P * V(1, .08, 1), 1500))[:, None]
    rd.detail = lambda P, N: .0003 * np.sin(P[:, 0] * 5200 + P[:, 2] * 4100); rd.paint = rpaint; rd.veins = False
    # little mushrooms among the moss
    mu = Body('mushrooms', mat='skin', res=.0019 if PRE else .0009, tris=3600, tex=1.3, sym=False); caps = []
    for x, z, s, n in ((.088, .012, 1.15, 0), (.104, -.002, .8, 1), (.080, -.012, .65, 2), (-.092, -.075, 1.2, 3), (-.106, -.058, .8, 4), (-.082, -.060, .6, 5), (-.050, .050, .9, 6), (-.062, .040, .6, 7), (.060, -.165, 1.0, 8), (.076, -.150, .7, 9), (.020, .062, .7, 10), (-.118, .005, .75, 11)):
        y = top(x, z); q = np.array([x, y, z]); g = unit(np.array([x * 5, 1, (n % 3 - 1) * .25])); H = .024 * s; tp = q + g * H * .55 + np.array([0, H * .55, 0]); bn = 'hips' if z < -.03 else 'chest'; r = .0135 * s; ax = unit(np.array([g[0] * .5, 1, g[2] * .5]))
        mu.tube([[*(q - g * .010), .0036 * s], [*(q + g * H * .5), .0028 * s], [*tp, .0030 * s]], bn, k=.002); caps.append((tp, ax, r))
        def cap(P, tp=tp, ax=ax, r=r): d = P - tp; h = d @ ax; w = np.sqrt(np.maximum((d * d).sum(1) - h * h, 0)); lip = np.sqrt((w / r) ** 2 + (np.where(h > 0, h / (r * .82), h / (r * .35))) ** 2); return np.maximum((lip - 1) * r * .5, -(np.sqrt((w / (r * .86)) ** 2 + ((h + r * .36) / (r * .50)) ** 2) - 1) * r * .4)
        fn(mu, cap, tp - r * 1.3, tp + r * 1.3, bn, k=.0012)
    def mpt(c):
        col = np.tile(hexc('#d9cba6'), (len(c.P), 1)); 
        for tp, ax, r in caps:
            d = c.P - tp; h = d @ ax; w = np.sqrt(np.maximum((d * d).sum(1) - h * h, 0)); on = (w < r * 1.12) & (h > -r * .42) & (h < r * 1.0); topc = mix(hexc('#a8491f'), hexc('#e0a050'), sst(.35, 1.0, w / r)); und = sst(.15, -.25, (c.N @ ax)); topc = mix(topc, hexc('#e6d6b0') * (.8 + .2 * np.sin(np.arctan2(d[:, 0], d[:, 2]) * 30))[:, None], und); s = cells((d + tp), 330, 2)[0]; topc = mix(topc, hexc('#f0dcae'), sst(.34, .2, s) * (1 - und) * .7); col = np.where((on & ((w > r * .33) | (h > 0)))[:, None], topc, col)
        return col * (.9 + .25 * (swatch('cap', c.P[:, 0] * 30, c.P[:, 2] * 30 + c.y * 9) - .5))[:, None]
    mu.paint = mpt; mu.veins = lambda c: curse_veins(c.P, 30) * .5
    # the lure
    T = np.array([0, .275, .325]); lu = Body('lure', mat='wet', res=.0022 if PRE else .0012, tris=2200, tex=1.0); lu.tube([[0, .192, .122, .019], [0, .212, .128, .0125], [0, .245, .143, .0085], [0, .285, .172, .0070], [0, .318, .218, .0060], [0, .325, .268, .0052], [0, .312, .306, .0048], [0, .296, .322, .0060]], 'head', k=.006); lu.ball([0, .292, .324], [.0095, .006, .0095], 'head', k=.004)
    lu.tube([[.0065, .291, .325, .0032], [.0165, .283, .326, .0026], [.0195, .269, .327, .0018], [.0160, .258, .328, .0012]], 'head', k=.002); lu.tube([[0, .291, .331, .0032], [0, .284, .342, .0026], [0, .270, .3455, .0018], [0, .259, .342, .0012]], 'head', k=.002); lu.tube([[0, .291, .318, .0032], [0, .284, .308, .0026], [0, .270, .3045, .0018], [0, .259, .308, .0012]], 'head', k=.002)
    lu.shape_noise = lambda P: .0016 * bumps(A(P), 150, 2, .45, .5) * sst(.30, .26, P[:, 2]) + .0009 * np.sin((P[:, 1] + P[:, 2]) * 620) * sst(.21, .23, P[:, 1]); lu.paint = lambda c: mix(mix(C['skin'], C['dark'], sst(-.2, .3, fbm(c.P, 40, 3))), hexc('#c08a3c'), sst(.27, .325, c.z) * .8) * (.85 + .35 * swatch('skin', c.P[:, 1] * 9, c.P[:, 2] * 9))[:, None]
    lu.veins = lambda c: curse_veins(c.P, 30) * .7
    gl = Body('lantern', mat='glass', res=.0016 if PRE else .0009, tris=500, tex=1.0); gl.ball(T.tolist(), [.0155, .0175, .0155], 'head'); gl.paint = lambda c: np.tile(hexc('#ffc55e'), (len(c.P), 1)); gl.glow = .7; gl.veins = False
    co = Body('ember', mat='skin', res=.0012 if PRE else .0007, tris=300, tex=1.0); co.ball(T.tolist(), [.0085, .0105, .0085], 'head'); co.paint = lambda c: np.tile(hexc('#ffb23c'), (len(c.P), 1)); co.glow = 1.; co.veins = False
    parts += [ms, rd, mu, lu, co, gl]
Creature(KIND, 'bogmire', 'Old Gulp, the fen toad' if G else 'Fen toad', BONES, atlas=2048 if G else 1024, vein=18).add(*parts).bake(OUT, preview=PRE, q=(76, 38, 60, 50) if G else (78, 48, 62, 55))
