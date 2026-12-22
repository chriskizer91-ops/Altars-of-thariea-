"The glass scorpion of the Glass Desert: clear and amber plates over an amber body, eight jointed legs, a hooked sting. Sculpted ten times its size."
from shellkit import *
KIND, OUT, PRE = sys.argv[1], sys.argv[2], '--preview' in sys.argv
RA, RF = (.0034, .0040) if not PRE else (.0065, .007)
T = np.array([[0, .345, -.63], [0, .51, -.85], [0, .73, -.945], [0, .96, -.91], [0, 1.145, -.77], [0, 1.24, -.57]])
KN = [(.44, .47, .70), (.50, .52, .40), (.50, .53, .06), (.47, .50, -.30)]; FT = [(.70, 0, 1.02), (.84, 0, .54), (.84, 0, -.10), (.74, 0, -.72)]; RT = [(.15, .27, .47), (.17, .27, .33), (.17, .27, .19), (.15, .27, .05)]
BONES = [('root', None, [0, 0, 0]), ('body', 'root', [0, .3, .35]), ('abd', 'body', [0, .3, 0])] + [(('tail%d' % i) if i < 5 else 'sting', 'tail%d' % (i - 1) if i else 'abd', list(T[i])) for i in range(6)] + \
    [('l_arm0', 'body', [.16, .32, .58]), ('l_arm1', 'l_arm0', [.38, .37, .74]), ('l_claw', 'l_arm1', [.44, .34, .97]), ('l_finger', 'l_claw', [.385, .345, 1.17])]
for i in range(4): BONES += [('l_leg%da' % i, 'body' if i < 2 else 'abd', list(RT[i])), ('l_leg%db' % i, 'l_leg%da' % i, list(KN[i]))]
f = Body('flesh', mat='wet', res=RF, tris=6600, tex=.8); a = Body('armour', mat='glass', res=RA, tris=9200, tex=1.0); a.noao = True
TB = [('tail%d' % i, max(0, i / 5)) for i in range(5)]
# ---- the body: seven overlapping back plates behind a shield, a soft amber body inside
bd = [[0, .300, .66, .130, .060], [0, .312, .54, .185, .098], [0, .318, .36, .225, .112], [0, .318, .10, .252, .118], [0, .318, -.18, .240, .115], [0, .322, -.42, .180, .100], [0, .335, -.62, .105, .078]]
a.tube(bd, [('body', 0), ('abd', .30), ('tail0', .96)], k=.01, flat=2.5)
f.tube([[x, y - .004, z * .985, r * .66, u * .58] for x, y, z, r, u in bd], [('body', 0), ('abd', .30), ('tail0', .96)], k=.02, flat=2.2)
EDG = np.array([.66, .305, .185, .055, -.080, -.215, -.350, -.490, -.66])                          # where each back plate begins
def step(z): i = np.clip(np.searchsorted(-EDG, -z) - 1, 0, 7); return i, np.clip((EDG[i] - z) / (EDG[i] - EDG[i + 1]), 0, 1)
# ---- tail: five barrels with keels, a bulb and its hook
for i in range(5):
    p, q = T[i], T[i + 1]; d = unit(q - p); L = np.linalg.norm(q - p); r = .088 - .0052 * i; up_ = np.cross(d, [1, 0, 0]); P = lambda u, h=0.: p + d * L * u + up_ * h
    a.tube([[*P(-.02), r * .66, r * .66], [*P(.16), r * .98, r * .95], [*P(.50), r * .94, r * .90], [*P(.82), r * 1.08, r * 1.06], [*P(.98), r * .72, r * .72]], 'tail%d' % i, k=.004, flat=3.2, n=12)
    f.tube([[*P(-.12), r * .34, r * .34], [*P(.18), r * .50, r * .48], [*P(.5), r * .60, r * .55], [*P(.82), r * .48, r * .46], [*P(1.06), r * .34, r * .34]], 'tail%d' % i, k=.02, n=12)
    for sx, h in ((.72, .80), (.95, .1), (.66, -.82)):
        for j in range(6): u = .14 + .145 * j; e = r * (1.0 + .10 * (u > .7)); a.ball(P(u, h * e) + [sx * e * .92, 0, 0], [.0095, .0095, .017 + .004 * (j == 5)], 'tail%d' % i, k=.008, axis=d + up_ * .25 * np.sign(h))
S = T[5]; a.tube([[*(S + [0, .0, -.01]), .045, .045], [*(S + [0, .012, .05]), .080, .078], [*(S + [0, .004, .13]), .074, .070], [*(S + [0, -.020, .20]), .036, .034], [*(S + [0, -.045, .235]), .020, .018]], 'sting', k=.006, n=14)
f.tube([[*(S + [0, .0, -.02]), .028, .028], [*(S + [0, .006, .055]), .056, .052], [*(S + [0, -.002, .13]), .048, .044], [*(S + [0, -.03, .215]), .016, .016]], 'sting', k=.006, n=12)
h = Body('sting', mat='eye', res=.0030 if not PRE else .005, tris=420, tex=1.2); h.veins = False; hc = Body('toes', mat='eye', res=.0026 if not PRE else .004, tris=640, tex=.8); hc.veins = False
h.tube([[*(S + V(*q)), r] for q, r in (((0, -.020, .205), .029), ((0, -.052, .262), .0225), ((0, -.115, .305), .0165), ((0, -.190, .312), .0095), ((0, -.255, .288), .0032))], 'sting', k=.004, n=18)
# ---- legs: hip, thigh up to the knee, shin, a two-part foot with claws; amber sinew inside clear glass
def limb(pts, rs, gl, bone, res=.0): return pts
for i in range(4):
    R, K, E = np.array(RT[i]), np.array(KN[i]), np.array(FT[i]); la, lb = 'l_leg%da' % i, 'l_leg%db' % i; out = unit((E - R) * [1, 0, 1]); m = lambda p, q, u, h=0., o=0.: p + (q - p) * u + np.array([0, h, 0]) + out * o
    A1 = m(R, K, .30, .010); B1 = m(K, E, .34, .055, .030); B2 = m(K, E, .74, .035, .020); fr = i in (0,)
    for body, w, kk in ((a, 1.0, .004), (f, .40, .010)):
        t = 1.0 if body is a else 0.
        body.tube([[*m(R, A1, -.25), .046 * w, .050 * w], [*m(R, A1, .5), .046 * w, .052 * w], [*A1, .032 * w, .036 * w]], la, k=kk, n=8)
        body.tube([[*A1, .028 * w, .034 * w], [*m(A1, K, .30, .008), .036 * w, .050 * w], [*m(A1, K, .72, .006), .034 * w, .046 * w], [*K, .027 * w, .032 * w]], la, k=kk, n=12, side=np.cross(unit(K - A1), [0, 1, 0]))
        body.tube([[*K, .027 * w, .031 * w], [*m(K, B1, .35, .012), .030 * w, .038 * w], [*m(K, B1, .8, .006), .026 * w, .031 * w], [*B1, .021 * w, .024 * w]], lb, k=kk, n=12)
        body.tube([[*B1, .019 * w, .023 * w], [*m(B1, B2, .4, .006), .022 * w, .027 * w], [*B2, .0150 * w, .0175 * w]], lb, k=kk, n=10)
        body.tube([[*B2, .0135 * max(w, .8), .0155 * max(w, .8)], [*m(B2, E, .6, .008), .0125 * max(w, .8), .0140 * max(w, .8)], [*(E + [0, .010, 0]), .0085, .0085]], lb, k=kk, n=10)
    for p, r, bn in ((A1, .030, la), (K, .030, lb), (B1, .0215, lb), (B2, .0165, lb)): f.ball(p, r, bn, k=.006)                                      # the dark joints
    for sg in (-1, 1): sd = np.cross(out, [0, 1, 0]) * sg; hc.tube([[*(E + [0, .013, 0]), .0078], [*(E + out * .025 + sd * .014 + [0, .014, 0]), .0062], [*(E + out * .045 + sd * .022 + [0, .002, 0]), .0032]], lb, k=.002, n=7)
# ---- the arms and the strong pincers
A0, A1, A2 = np.array([.16, .32, .58]), np.array([.38, .37, .74]), np.array([.44, .34, .97])
for body, w, kk in ((a, 1.0, .004), (f, .50, .012)):
    body.tube([[*(A0 + [-.05, -.01, -.04]), .050 * w], [*(A0 + [.02, .0, .02]), .058 * w], [*((A0 + A1) / 2 + [.0, .012, -.01]), .062 * w], [*A1, .046 * w]], 'l_arm0', k=kk, n=12)
    body.tube([[*A1, .046 * w], [*(A1 * .7 + A2 * .3 + [.030, .014, 0]), .074 * w], [*(A1 * .3 + A2 * .7 + [.030, .008, 0]), .070 * w], [*A2, .044 * w]], 'l_arm1', k=kk, n=12)
    body.tube([[*(A2 + [0, 0, -.01]), .046 * w, .044 * w], [*(A2 + [.012, .004, .06]), .108 * w, .086 * w], [*(A2 + [.012, .004, .14]), .124 * w, .096 * w], [*(A2 + [.016, .002, .215]), .090 * w, .074 * w]], 'l_claw', k=kk, n=14)
    body.tube([[*(A2 + [.050, -.004, .20]), .052 * w, .056 * w], [*(A2 + [.072, -.006, .29]), .034 * w, .042 * w], [*(A2 + [.066, -.010, .39]), .025 * w, .032 * w], [*(A2 + [.030, -.012, .475]), .012 * max(w, .7), .015 * max(w, .7)]], 'l_claw', k=kk * 3, n=14)
    body.tube([[*(A2 + [-.052, .006, .185]), .040 * w, .048 * w], [*(A2 + [-.072, .006, .28]), .030 * w, .040 * w], [*(A2 + [-.050, .000, .39]), .023 * w, .030 * w], [*(A2 + [.004, -.006, .480]), .011 * max(w, .7), .014 * max(w, .7)]], 'l_finger', k=.004, n=14)
f.ball(A1, .044, 'l_arm1', k=.008); f.ball(A2, .042, 'l_claw', k=.008); f.ball(A2 + [-.052, .006, .185], [.034, .040, .034], 'l_finger', k=.008)
for u in np.linspace(.12, .9, 8): z = .205 + .27 * u; a.ball(A2 + [np.interp(z, [.2, .29, .39, .475], [.000, .040, .043, .022]) , -.004, z], [.0085, .010, .0105], 'l_claw', k=.004); a.ball(A2 + [np.interp(z, [.185, .28, .39, .48], [-.016, -.044, -.028, .012]), .002, z + .015], [.0080, .010, .0100], 'l_finger', k=.004)       # teeth
# ---- the little jaws in front, the comb below
for body, w in ((a, 1.), (f, .7)): body.tube([[.045, .30, .60, .040 * w], [.050, .302, .67, .042 * w], [.046, .292, .725, .026 * w], [.036, .280, .765, .008]], 'body', k=.004, n=10)
for j in range(7): u = j / 6; f.tube([[.05 + .13 * u, .205, .20 - .05 * u, .012], [.06 + .14 * u, .180, .165 - .05 * u, .009], [.066 + .145 * u, .172, .135 - .05 * u, .005]], 'body', k=.006, n=6)
# ---- plates, keels, grains
def ashape(P):
    x, y, z = np.abs(P[:, 0]), P[:, 1], P[:, 2]; bod = sst(-.64, -.60, z) * sst(.29, .27, x) * sst(.40, .36, np.abs(y - .20)) * (y < .47) * sst(.72, .66, z) * (1 - sst(.20, .26, x) * sst(.29, .27, y)); i, u = step(z); top = sst(.25, .33, y)
    d = bod * top * (.027 * u ** 1.5 - .012 + .009 * (i == 0) * 0) - .006 * bod * (1 - top) * sst(.75, 1, np.abs(np.sin(z * 24)))
    d += bod * top * (i > 0) * (.007 * sst(.012, .0, x) + .006 * sst(.012, .0, np.abs(x - .085 - .0 * u)))                                                # three keels down the back
    cara = bod * (i == 0) * top; d += cara * (-.010 * sst(.012, .0, np.abs(x - .030 - .13 * (.62 - z) ** 1.0 * .5)) + .010 * np.exp(-((x / .028) ** 2 + ((z - .475) / .04) ** 2))); return d
a.shape_noise = lambda P: ashape(P); a.detail = lambda P, N: .0016 * sst(.5, .15, cells(P, 42, 2)[0]) * sst(.24, .32, P[:, 1]) + .0008 * noise(P, 60)
f.shape_noise = lambda P: .004 * fbm(P, 14, 2, 3)
f.detail = lambda P, N: .0008 * noise(P, 50)
JT = cKDTree(np.array([q for i in range(4) for q in ((np.array(RT[i]) + (np.array(KN[i]) - np.array(RT[i])) * .30 + [0, .01, 0]), KN[i], np.array(KN[i]) + (np.array(FT[i]) - np.array(KN[i])) * .34 + [0, .055, 0] + unit((np.array(FT[i]) - np.array(RT[i])) * [1, 0, 1]) * .03, np.array(KN[i]) + (np.array(FT[i]) - np.array(KN[i])) * .74 + [0, .035, 0] + unit((np.array(FT[i]) - np.array(RT[i])) * [1, 0, 1]) * .02)] + [A1, A2] + list(T))); ab = lambda c: np.stack([c.ax, c.y, c.z], 1)
CL, CA, CD, CP = hexc('#b4d4cc'), hexc('#c8741c'), hexc('#4e2008'), hexc('#7db4ac')
def apaint(c):
    P = ab(c); x, y, z = P.T; i, u = step(z); trunk = (x < .27) * (z > -.64) * (y < .48) * (z < .68); jd = JT.query(P)[0]; col = mix(CL, CP, sst(-.3, .5, fbm(c.P, 7, 3))); e = trunk * np.maximum(sst(.55, .95, u), sst(.10, .0, u) * .5); col = mix(col, CA, np.maximum(e, (1 - trunk) * sst(.085, .025, jd))); col = mix(col, CD, np.maximum(trunk * sst(.84, .96, u) * .95, (1 - trunk) * sst(.036, .018, jd) * .7))
    cl = (z > .95) * sst(1.22, 1.42, z); col = mix(col, CA, cl * .8); col = mix(col, CD, (z > .95) * sst(1.34, 1.46, z) * .8); tl = sst(-.62, -.66, z) + (y > .5) * (z < .2) > .5; col = mix(col, CA, tl * .30 + tl * sst(.9, 1.3, y) * .45); col = mix(col, CD, tl * sst(.052, .020, np.abs(jd)) * .8); return col * (.92 + .10 * noise(c.P, 40))[:, None]
a.paint = apaint; a.veins = lambda c: curse_veins(c.P, 6)
def fpaint(c):
    P = ab(c); x, y, z = P.T; jd = JT.query(P)[0]; g = fbm(c.P, 9, 3, 2); col = mix(hexc('#8a430e'), hexc('#bb6c1b'), sst(-.3, .5, g)); trunk = (x < .2) * (z > -.64) * (y < .45) * (z < .60); gut = trunk * sst(.075, .035, x + .015 * np.sin(z * 26)) * sst(.0, .5, c.N[:, 1]); col = mix(col, hexc('#3a1406'), gut * .85); col = mix(col, hexc('#da9238'), (1 - trunk) * sst(.06, .12, jd) * .5); col = mix(col, hexc('#421a08'), (1 - trunk) * sst(.050, .024, jd) * .9); col = mix(col, hexc('#4a1c08'), sst(1.05, 1.35, y) * .8 + (z > 1.2) * sst(1.25, 1.42, z) * .7); return col * (1 - .22 * trunk)[:, None] * (.92 + .16 * swatch('skin', z * 3, x * 5))[:, None]
f.paint = fpaint; f.glow = lambda c: .015 + .045 * sst(.03, .10, JT.query(ab(c))[0]) * sst(.5, -.4, fbm(c.P, 9, 3, 2)); f.veins = lambda c: curse_veins(c.P, 6)
hc.paint = lambda c: np.tile(hexc('#2a1208'), (len(c.P), 1)); h.paint = lambda c: mix(hexc('#1c0e08'), hexc('#7a3a10'), sst(1.24, 1.14, c.y) * (c.y > .6) * sst(-.38, -.30, c.z) + 0 * c.x) if False else mix(hexc('#1a0d07'), hexc('#6a300e'), np.clip((c.y > .6) * sst(.04 + S[2] + .20, S[2] + .26, c.z) * 0 + (c.y > .6) * sst(S[1] - .10, S[1] - .02, c.y) + (c.y < .1) * .6, 0, 1))
# ---- eyes: a pair on top, three at each front corner
pr = Probe(a, .012); e = Body('eye', mat='eye', res=.0024 if not PRE else .004, tris=700, tex=1.0); e.veins = False
for o, d, r in (([.030, 2, .475], [0, -1, 0], .0185), ([.118, 2, .625], [0, -1, 0], .0100), ([.134, 2, .600], [0, -1, 0], .0105), ([.148, 2, .572], [0, -1, 0], .0100)): p, n = pr.hit(o, d); e.ball(p + n * r * .35, r, 'body', k=.001)
e.paint = lambda c: np.tile(hexc('#120b09'), (len(c.P), 1))
Small(KIND, 'desert', 'Glass scorpion', BONES, atlas=1024, vein=6, up=10.).add(f, h, hc, e, a).bake(OUT, preview=False, q=(78, 50, 60, 46))
