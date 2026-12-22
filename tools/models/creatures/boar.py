"The wild boar: a huge wedge head, a high bristling mane, a deep narrow body on slim cloven legs."
from woodkit import *
KIND, OUT = sys.argv[1], sys.argv[2]
BONES = [('root', None, [0, 0, 0]), ('hips', 'root', [0, .60, -.39]), ('spine', 'hips', [0, .62, -.02]), ('chest', 'spine', [0, .63, .30]), ('neck0', 'chest', [0, .665, .44]), ('neck1', 'neck0', [0, .66, .52]), ('head', 'neck1', [0, .655, .60]), ('jaw', 'head', [0, .54, .70]), ('ear_l', 'head', [.075, .775, .615]),
         ('tail0', 'hips', [0, .70, -.575]), ('tail1', 'tail0', [0, .60, -.625]), ('tail2', 'tail1', [0, .50, -.64]), ('l_fu', 'chest', [.12, .54, .42]), ('l_fl', 'l_fu', [.122, .43, .345]), ('l_ff', 'l_fl', [.12, .245, .375]), ('l_bu', 'hips', [.105, .56, -.40]), ('l_bl', 'l_bu', [.125, .42, -.29]), ('l_bf', 'l_bl', [.115, .255, -.455])]
b = Body('body', res=.0029 if not PRE else .0056, tris=10500, tex=1.)
# trunk: a deep narrow chest, a high hump over the shoulders, a back that falls away to a slim rump
b.tube([[0, .62, .58, .10, .15], [0, .63, .46, .145, .215], [0, .642, .30, .170, .245], [0, .635, .12, .176, .235], [0, .62, -.08, .172, .212], [0, .615, -.26, .158, .185], [0, .61, -.42, .135, .162], [0, .61, -.53, .085, .105]], [('chest', 0), ('spine', .36), ('hips', .66)], k=.02, n=90)
b.ball([0, .815, .27], [.060, .085, .20], 'chest', k=.09)                                    # the hump
b.ball([.115, .665, .34], [.070, .185, .105], 'chest', k=.035, rot=(-.38, 0, 0))              # shoulder blade
b.ball([.120, .52, .405], [.055, .095, .085], 'l_fu', k=.035, rot=(.6, 0, 0)); b.ball([.118, .485, .315], [.048, .095, .080], 'l_fu', k=.03, rot=(-.5, 0, 0))   # upper arm, triceps
b.ball([.060, .47, .47], [.065, .080, .065], 'chest', k=.05)                                    # breast
b.ball([.088, .66, -.40], [.085, .125, .15], 'hips', k=.06); b.ball([.095, .53, -.47], [.068, .150, .098], 'hips', k=.04, rot=(-.25, 0, 0)); b.ball([.112, .52, -.345], [.062, .140, .105], 'l_bu', k=.04, rot=(.55, 0, 0))    # croup, hamstring, thigh
b.ball([.065, .475, -.08], [.07, .045, .24], 'spine', k=.06)                                    # belly
# head: one long wedge
h, hx, up, H0, L = frame([0, .705, .585], [0, .435, 1.055])
b.tube([[0, .66, .40, .150, .225], [0, .665, .50, .128, .195]] + [h(.06, -.006) + [.106, .150], h(.20, -.004) + [.097, .134], h(.36, -.006) + [.084, .114], h(.54, -.010) + [.063, .089], h(.74, -.012) + [.048, .065], h(.88, -.008) + [.041, .050], h(.94, -.004) + [.041, .044]], [('chest', 0), ('neck0', .10), ('neck1', .22), ('head', .32)], k=.05, side=[1, 0, 0], n=90)
b.ball(h(.235, -.055, .064), [.045, .085, .095], 'head', k=.04, axis=hx)                      # jowl
b.tube([h(.20, .045, .066) + [.022], h(.38, .012, .068) + [.018], h(.56, -.004, .050) + [.012]], 'head', k=.025)        # cheekbone
b.tube([h(.30, .090) + [.040, .018], h(.55, .062) + [.028, .013], h(.86, .040) + [.022, .010]], 'head', k=.03)         # the flat bridge of the snout
b.tube([h(.44, -.066, 0) + [.038, .026], h(.64, -.058, 0) + [.031, .022], h(.82, -.050) + [.027, .017], h(.89, -.044) + [.022, .012]], [('head', 0), ('jaw', .12)], k=.018)   # lower jaw
b.ball(h(.715, -.022, .040), [.017, .022, .030], 'head', k=.016, axis=hx)                       # the lip swells over the tusk
b.tube([h(.50, -.046, .050) + [.0035], h(.62, -.040, .046) + [.0045], h(.74, -.036, .040) + [.0045], h(.88, -.030, .034) + [.004], h(.95, -.032, 0) + [.004]], 'head', k=.007, op='cut')      # mouth line
EC = h(.375, .055, .0705); ey = eye(b, EC, .0135, (.90, .30, .28), hx, iris='#3c2412', res=.0011, k=.5, brow=1, up=.62, lo=.62, lid=.28, socket=1.06, under=1.1)
b.tube([h(.42, .032, .078) + [.0028], h(.47, .012, .072) + [.003], h(.53, .004, .058) + [.002]], 'head', k=.006, op='cut')     # the crease under the eye
# ears: upright leaves with a hollow
E0 = np.array([.066, .775, .612]); b.tube([(E0 + [0, -.015, 0]).tolist() + [.028, .024], (E0 + [.018, .035, -.004]).tolist() + [.038, .022], (E0 + [.036, .080, -.010]).tolist() + [.031, .015], (E0 + [.050, .125, -.022]).tolist() + [.006, .005]], 'ear_l', k=.018, side=[.92, -.3, -.45])
b.tube([(E0 + [.020, .022, .020]).tolist() + [.018, .012], (E0 + [.030, .060, .014]).tolist() + [.022, .013], (E0 + [.042, .100, .001]).tolist() + [.010, .007]], 'ear_l', k=.007, op='cut', side=[.92, -.3, -.45])
# legs: slim below the elbow and the knee
F = [('l_fu', 0), ('l_fl', .14), ('l_ff', .50)]
b.tube([[.118, .50, .345, .050, .078], [.121, .425, .345, .043, .056], [.121, .34, .360, .034, .040], [.120, .275, .374, .028, .031], [.120, .240, .378, .029, .033], [.120, .195, .374, .0215, .025], [.120, .135, .374, .0205, .024], [.120, .100, .380, .0255, .029], [.120, .068, .396, .024, .026]], F, k=.03)
B_ = [('l_bu', 0), ('l_bl', .15), ('l_bf', .52)]
b.tube([[.110, .53, -.36, .070, .110], [.120, .435, -.325, .053, .080], [.120, .36, -.385, .038, .052], [.117, .295, -.440, .027, .036], [.115, .248, -.466, .026, .034], [.115, .195, -.455, .0215, .026], [.115, .135, -.438, .0205, .024], [.115, .100, -.428, .0255, .029], [.115, .068, -.410, .024, .026]], B_, k=.035)
b.tube([[.118, .40, -.43, .014], [.115, .315, -.488, .010], [.115, .270, -.496, .013]], [('l_bl', 0), ('l_bf', .8)], k=.024)       # the cord to the point of the hock
hoof = Body('hoof', mat='horn', res=.0016 if not PRE else .0022, tris=1500, tex=.8)
for x, z, bn in ((.120, .396, 'l_ff'), (.115, -.410, 'l_bf')):
    for s in (-1, 1):
        b.tube([[x + s * .008, .085, z - .010, .015, .019], [x + s * .0125, .050, z + .008, .0145, .019], [x + s * .0135, .036, z + .016, .0135, .018]], bn, k=.012)
        hoof.tube([[x + s * .0130, .048, z + .012, .0135, .017], [x + s * .0145, .024, z + .022, .0150, .025], [x + s * .0150, .003, z + .030, .0150, .031]], bn, k=.001); hoof.ball([x + s * .0145, .014, z + .040], [.0115, .014, .024], bn, k=.008)
        b.tube([[x + s * .017, .098, z - .034, .010], [x + s * .021, .082, z - .046, .009]], bn, k=.010); hoof.tube([[x + s * .021, .084, z - .046, .0085], [x + s * .023, .066, z - .050, .0085], [x + s * .024, .054, z - .044, .004]], bn, k=.001)
    hoof.ball([x, -.03, z], [.3, .031, .3], None, op='cut', k=.001)
hoof.veins = lambda c: curse_veins(c.P, 12) * .5; hoof.paint = lambda c: hexc('#2b2521') * (1 + .3 * noise(c.P * V(1, .2, 1), 160) + .25 * sst(.03, .06, c.y))[:, None]; hoof.detail = lambda P, N: .0004 * np.sin(P[:, 1] * 1500 + 3 * noise(P, 40))
b.shape_noise = lambda P: .0035 * fbm(P, 11, 3, 3) + .0030 * noise(P * V(1, .3, .7), 24) * sst(.45, .6, P[:, 1]) * sst(.55, .4, P[:, 2]) + .0016 * np.sin(P[:, 2] * 210 + 5 * P[:, 1]) * sst(.80, .9, P[:, 2]) * sst(.44, .50, P[:, 1])      # lumps; the wrinkles over the snout
def face(P): return (P - H0) @ hx / L * sst(.44, .55, P[:, 2] + .35 * (P[:, 1] - .55))
b.keep = lambda v: np.maximum(sst(.02, .25, face(v)) * .8, .45 * sst(.40, .2, v[:, 1]))
leg_ = lambda P: sst(.50, .42, P[:, 1]) * sst(.70, .6, P[:, 2])
def flow(P, N):
    d = np.tile(V(0, -.50, -1), (len(P), 1)); g = leg_(P)[:, None]; d = d * (1 - g) + V(0, -1, -.12) * g; f = sst(.02, .22, face(P))[:, None]; d = d * (1 - f) - (hx + up * .25) * f; e = (P[:, 1] > .79) & (P[:, 2] > .56) & (np.abs(P[:, 0]) > .05); d = np.where(e[:, None], V(0, 1, -.1), d); return d + jitter(P, 5, .28)
def size(P):
    f = sst(.0, .30, face(P)); s = 1 - .72 * f - .10 * sst(.6, .9, face(P)) - .5 * leg_(P) * (1 - f); return .072 * s, .0115 * s ** .75
def tuft(P):
    f = face(P); top = sst(.10, .05, np.abs(P[:, 0])); ch = .22 + 1.0 * sst(.74, .82, P[:, 1]) * top + .9 * sst(.48, .42, P[:, 1]) * sst(.40, .43, P[:, 1]) + 1.6 * sst(.0, .1, f) * sst(.38, .26, f) * sst(.02, .06, np.abs(P[:, 0]))
    return ch * (1 - .97 * sst(.75, .77, P[:, 1]) * sst(.045, .055, np.abs(P[:, 0])) * (P[:, 2] > .55)) * (1 - sst(.36, .42, f)) * sst(.20, .32, P[:, 1]), .95 + .25 * sst(.74, .84, P[:, 1]) + .7 * sst(.0, .1, f), .20 + .16 * sst(.72, .84, P[:, 1])
b.coats = [Coat(flow, size, height=lambda P: .0021 * (1 - .75 * sst(.05, .45, face(P))) * (1 - .6 * leg_(P)), cover=2.7, fray=1., seed=4, where=lambda P: sst(1.0, .93, face(P)), tufts=850, tuft=tuft, curl=.2)]
C = dict(coat='#443a31', dark='#26211d', tan='#a2927a', belly='#38302a', leg='#1c1917', face='#4b4138', muz='#57493f', cheek='#a99a82', disc='#564640'); C = {k: hexc(v) for k, v in C.items()}
def paint(c):
    y, z, u_ = c.y, c.z, c.N[:, 1]; f = face(c.P); g = fbm(c.P, 6, 4, 2); col = mix(C['coat'], C['dark'], sst(.70, .84, y) * .75); col = mix(col, C['belly'], sst(.0, -.7, u_) * .8); col = mix(col, C['tan'], sst(.55, .95, c.s) * sst(.30, .75, c.id + .25 * g) * .62 * sst(.42, .55, y))        # pale split tips
    col = mix(col, C['leg'], sst(.44, .33, y) * sst(.70, .6, z)); hd = sst(.02, .22, f); col = mix(col, C['face'], hd * .6); col = mix(col, C['cheek'], hd * sst(.44, .28, f) * sst(.02, .055, c.ax) * sst(.70, .63, y) * sst(.2, .8, c.s + .4 * (c.id - .5)) * .55); col = mix(col, C['muz'], hd * sst(.62, .85, f) * .8); col = mix(col, C['dark'], hd * sst(.055, .02, c.ax) * sst(.55, .15, f) * .6)
    col = mix(col, C['leg'], sst(.040, .022, dist(c, EC)) * .85); e = (y > .765) & (z > .55) & (c.ax > .045); inn = e * sst(.1, .6, c.N[:, 2]); col = mix(col, C['dark'], e * .8); col = mix(col, hexc('#6b5347'), inn * .55)
    col = mix(col, C['disc'] * .55, sst(.93, .985, f) * .8)
    return col * strokes(c, 'fur4', .45, .4, .9) * (.90 + .14 * c.s + .12 * (c.id - .5) + .16 * g)[:, None]
b.paint = paint
# the disc of the nose
n = Body('nose', mat='wet', res=.0013 if not PRE else .002, tris=700, tex=1.6); D = unit(hx + up * .06)
n.tube([(np.array(h(.965, -.002))).tolist() + [.040, .042], (np.array(h(1.0, .001))).tolist() + [.045, .046], (np.array(h(1.030, .003))).tolist() + [.0465, .0475]], 'head', k=.003); n.ball((np.array(h(1.035, .0)) + (hx + up * .10) * .6).tolist(), .6, 'head', op='cut', k=.006)
n.ball(h(1.045, .010, .0190), [.0090, .0135, .026], 'head', op='cut', k=.006, axis=hx); n.tube([h(1.03, -.030) + [.002], h(1.035, -.05) + [.003]], 'head', op='cut', k=.004)
n.detail = lambda P, N: -.0005 * sst(.12, .0, cells(P, 260)[1] - cells(P, 260)[0]); n.veins = lambda c: curse_veins(c.P, 16) * .6
n.paint = lambda c: mix(mix(C['disc'], hexc('#6c564c'), .5 + .5 * noise(c.P, 40)), hexc('#120d0c'), sst(.0165, .010, np.linalg.norm(np.stack([(c.ax - .0185) * 1.3, (c.P - np.array(h(1.02, .008))) @ up], 1), axis=1)))
# tusks: the lower pair sweeps out and up, the upper whets against it
t = Body('tusk', mat='horn', res=.0013 if not PRE else .002, tris=700, tex=1.2)
t.tube([h(.70, -.055, .030) + [.0105], h(.715, -.030, .050) + [.0105], h(.71, .004, .069) + [.0092], h(.675, .040, .076) + [.0068], h(.625, .066, .070) + [.0012]], 'head', k=.001); t.tube([h(.655, -.040, .036) + [.0085], h(.655, -.028, .054) + [.0085], h(.645, -.004, .064) + [.0065], h(.625, .012, .064) + [.0020]], 'head', k=.001)
t.veins = False; t.paint = lambda c: mix(hexc('#8d7350'), hexc('#e6dcc2'), sst(.045, .062, c.ax + .3 * (c.y - .47))) * (1 + .10 * noise(c.P * V(1, 3, 1), 60))[:, None]; t.detail = lambda P, N: .0002 * noise(P * V(1, 1, 1), 400)
# the mane: standing bristles from the brow to the loin, and the tail
m = Body('mane', mat='skin', res=.0030 if not PRE else .0048, tris=3600, tex=.7); m.sym = False; rng = np.random.default_rng(3)
S = spline([h(.20, .118), h(.02, .135), [0, .868, .47], [0, .893, .33], [0, .885, .18], [0, .850, .0], [0, .806, -.18]], 60)
for i in range(118):
    q = (i + rng.random()) / 118 * 59; p = S[int(q)]; T_ = unit(S[min(59, int(q) + 1)] - S[max(0, int(q) - 1)]); v = q / 59; Lm = (.060 + .085 * np.sin(np.pi * min(1, .12 + v * 1.05)) ** .8) * (.75 + .45 * rng.random()); sd = rng.normal(0, .55); ln = .75 + .5 * v + rng.normal(0, .12)
    d = unit(V(sd * .55, 1, 0) + T_ * ln); root = p + V(sd * .016, -.016, 0); r = .0088 * (.8 + .4 * rng.random()); bn = 'head' if v < .17 else 'neck1' if v < .23 else 'neck0' if v < .33 else 'chest' if v < .66 else 'spine'
    m.tube([[*root, r, r], [*(root + d * Lm * .35), r * .95, r * .8], [*(root + d * Lm * .72 + T_ * Lm * .07), r * .62, r * .5], [*(root + d * Lm + T_ * Lm * .22), .0012, .0012]], bn, k=.003, n=6)
TL = [('tail0', 0), ('tail1', .38), ('tail2', .7)]; m.tube([[0, .715, -.545, .017], [0, .690, -.595, .013], [0, .610, -.628, .0095], [0, .52, -.642, .0085], [0, .49, -.644, .008]], TL, k=.01)
for i in range(9): a = i * 2.4; m.tube([[0, .53 - .012 * (i % 3), -.642, .006], [np.cos(a) * .013, .47, -.644 + np.sin(a) * .013, .0062], [np.cos(a) * .018, .41 - .03 * rng.random(), -.646 + np.sin(a) * .018, .0012]], 'tail2', k=.003)
m.coats = [Coat(lambda P, N: np.where((P[:, 2] < -.5)[:, None], V(0, -1, 0), V(0, 1, -.75)), lambda P: (.05, .0036), height=.0013, cover=2.4, fray=1., seed=9)]
m.paint = lambda c: mix(mix(C['dark'] * .9, C['coat'], sst(.2, .8, c.id)), C['tan'], sst(.030, .11, np.interp(c.z, S[::-1, 2], S[::-1, 1]) * -1 + c.y) * (c.z > -.4) * .60 * sst(.1, .6, c.id)) * strokes(c, 'fur4', .5)
m.veins = lambda c: curse_veins(c.P, 9) * .7
Creature('boar', 'heartwood', 'Wild boar', BONES, atlas=1024 if '--big' not in sys.argv else 2048, vein=8).add(b, ey, hoof, n, t, m).bake(OUT, preview=PRE, q=(76, 34, 56, 40))
