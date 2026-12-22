"The wild horse of Harvest Downs, the Chalk Mare (chalk turf come alive) and the Heartisle's shaggy pony: one skeleton, three builds."
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from coldkit import *          # brings sculptkit; lids() for real eyelids
KIND = sys.argv[1] if len(sys.argv) > 1 else 'horse'; OUT = sys.argv[2]; PRE = '--preview' in sys.argv
mare, pony = KIND == 'chalkmare', KIND == 'pony'; rng = np.random.default_rng(5)
BONES = [('root', None, [0, 0, 0]), ('hips', 'root', [0, 1.16, -0.5]), ('spine', 'hips', [0, 1.1, -0.01]), ('chest', 'spine', [0, 1.12, 0.42]), ('neck0', 'chest', [0, 1.24, 0.62]), ('neck1', 'neck0', [0, 1.5, 0.82]), ('head', 'neck1', [0, 1.8, 1.02]), ('jaw', 'head', [0, 1.66, 1.1]), ('ear_l', 'head', [0.06, 1.88, 1.02]),
         ('tail0', 'hips', [0, 1.33, -0.8]), ('tail1', 'tail0', [0, 1.17, -0.95]), ('tail2', 'tail1', [0, 0.94, -1.0]), ('l_fu', 'chest', [0.13, 1.02, 0.6]), ('l_fl', 'l_fu', [0.145, 0.85, 0.46]), ('l_ff', 'l_fl', [0.14, 0.47, 0.49]), ('l_bu', 'hips', [0.12, 1.1, -0.5]), ('l_bl', 'l_bu', [0.155, 0.89, -0.33]), ('l_bf', 'l_bl', [0.145, 0.545, -0.70])]
W_ = 1.17 if pony else (1.03 if mare else 1.0)      # how broad
LG = 1.36 if pony else 1.0                          # how thick in the leg
ly = lambda y: float(np.interp(y, [0, .10, .48, .58, .95, 1.2], [0, .10, .415, .505, .92, 1.2])) if pony else y      # the pony's shorter shins
BONES = [(n, p, [q[0], ly(q[1]) if n[2:] in ('fl', 'ff', 'bl', 'bf') else q[1], q[2]]) for n, p, q in BONES]
b = Body('body', res=0.009 if PRE else (.0041 if mare else .0050), tris=9000 if pony else (15000 if mare else 11000), tex=1.0)
wd = lambda rows: [[x, y, z, a * W_, u] for x, y, z, a, u in rows]
# ---- trunk: deep at the elbow, rising to the flank, one long form. The pony is a barrel on short legs
if pony: b.tube(wd([[0, 1.10, .67, .115, .21], [0, 1.06, .54, .195, .345], [0, 1.035, .36, .245, .395], [0, 1.005, .10, .285, .395], [0, 1.005, -.14, .295, .39], [0, 1.05, -.38, .265, .345], [0, 1.115, -.58, .22, .26], [0, 1.14, -.735, .145, .185]]), [('chest', 0), ('spine', .38), ('hips', .66)], k=.02)
else: b.tube(wd([[0, 1.12, .67, .10, .19], [0, 1.115, .53, .165, .29], [0, 1.105, .36, .205, .33], [0, 1.095, .10, .245, .305], [0, 1.105, -.15, .255, .275], [0, 1.13, -.38, .235, .245], [0, 1.15, -.58, .205, .225], [0, 1.16, -.74, .135, .165]]), [('chest', 0), ('spine', .38), ('hips', .66)], k=.02)
b.ball([0, 1.385, .33], [.055 * W_, .085, .21], 'chest', k=.10)                               # withers
b.ball([0, 1.01, .57], [.125 * W_, .135, .12], 'chest', k=.11); b.ball([.068, 1.08, .645], [.070, .125, .062], 'chest', k=.045)      # breast, two muscles
b.ball([.105, 1.255, -.54], [.12 * W_, .14, .25], 'hips', k=.09, rot=(.16, 0, 0)); b.ball([.075, 1.33, -.40], [.06, .05, .09], 'hips', k=.08)      # croup, point of the hip
b.tube([[.085, 1.27, -.70, .070], [.120, 1.12, -.745, .085], [.140, .97, -.72, .080], [.150, .84, -.655, .058], [.150, .73, -.655, .038]], [('hips', 0), ('l_bu', .45), ('l_bl', .72)], k=.055)      # the long muscle from the seat bone to the gaskin
b.tube([[.115, 1.23, -.42, .085], [.155, 1.07, -.37, .095], [.165, .95, -.335, .078]], [('hips', 0), ('l_bu', .5)], k=.07)      # thigh in front, down to the stifle
b.ball([.150, 1.05, -.56], [.080, .17, .13], [('hips', 0)], k=.07)
b.tube([[.075, 1.375, .35, .030, .060], [.125, 1.25, .45, .045, .085], [.150, 1.13, .56, .050, .085], [.150, 1.045, .64, .046, .052]], 'chest', k=.060, side=[1, .25, 0])      # the long sloping shoulder
b.tube([[.150, 1.04, .625, .052], [.155, .955, .50, .062], [.150, .90, .45, .058]], [('chest', 0), ('l_fu', .3)], k=.045); b.ball([.150, 1.05, .40], [.055, .15, .115], 'chest', k=.055, rot=(-.45, 0, 0))      # upper arm, triceps
b.ball([.10, .92, -.12], [.06, .06, .24], 'spine', k=.09)
# ---- neck
n_ = 1.42 if pony else 1.0; nh = 1.27 if pony else 1.0
b.tube([[0, 1.20, .50, .135 * n_, .27 * nh], [0, 1.32, .64, .108 * n_, .245 * nh], [0, 1.46, .765, .086 * n_, .200 * nh], [0, 1.61, .875, .073 * n_, .160 * nh], [0, 1.735, .95, .068 * n_, .130 * nh], [0, 1.82, 1.0, .064, .10]], [('chest', 0), ('neck0', .22), ('neck1', .55), ('head', .95)], k=.085)
b.tube([[0, 1.43, .38, .030, .05], [0, 1.56, .60, .030 * n_, .05], [0, 1.70, .76, .028 * n_, .045], [0, 1.825, .89, .026 * n_, .04], [0, 1.90, .985, .030, .035]], [('chest', 0), ('neck0', .2), ('neck1', .55), ('head', .92)], k=.07)      # crest
b.tube([[.085, 1.10, .72, .036], [.072, 1.34, .855, .030], [.052, 1.56, .97, .024], [.042, 1.69, 1.035, .018]], [('neck0', 0), ('neck1', .5)], k=.05)      # the long throat muscle and the groove behind it
# ---- head: broad flat forehead, the round jowl, the hard ridge under the eye, a fine square muzzle
HL = .51 if pony else .55; H0, H1 = np.array([0, 1.835, 1.02]), np.array([0, 1.415, 1.375]); hx = unit(H1 - H0); up = np.cross(hx, [1, 0, 0]); up = up if up[1] > 0 else -up
h = lambda t, u, x=0.: (H0 + hx * t * HL + up * u + np.array([x, 0, 0])).tolist(); hw = 1.10 if pony else 1.0
b.tube([h(.0, .0) + [.078, .088], h(.15, .008) + [.092 * hw, .100], h(.30, .004) + [.084 * hw, .096], h(.48, .002) + [.060 * hw, .078], h(.68, -.004) + [.049 * hw, .064], h(.86, -.010) + [.053 * hw, .062], h(.99, -.016) + [.048 * hw, .050]], 'head', k=.045, side=[1, 0, 0])
b.ball(h(.245, -.058, .056), [.030, .082, .092], 'head', k=.012, axis=hx)                      # the jowl, a round plate
b.tube([h(.225, .036, .079) + [.013], h(.36, .018, .0765) + [.0125], h(.50, .006, .062) + [.0095], h(.60, .002, .051) + [.005]], 'head', k=.011)          # the ridge of the cheekbone
b.tube([h(.28, .080) + [.036, .016], h(.55, .066) + [.026, .013], h(.82, .044) + [.021, .011]], 'head', k=.028, flat=2.6)          # nose bone
b.ball(h(.175, .066, .070), [.022, .026, .042], 'head', k=.018, axis=hx); b.ball(h(.40, .034, .070), [.012, .020, .07], None, k=.03, op='cut', axis=hx); b.ball(h(.15, -.01, .080), [.018, .03, .03], 'head', k=.02, axis=hx)          # brow; behind the eye
E_, RE = np.array(h(.232, .044, .066 if not pony else .068)), .0265; O = unit(V(.92, .12, .34)); b.ball(h(.232, .044, .090), [.022, .026, .034], None, k=.014, op='cut', axis=hx)
_, S_, U_ = lids(b, E_, RE, O, ('head', 'head'), wide=1.55, up=.62, low=.66, t=.0042, k=.007, cant=.22)
b.tube([h(.175, .060, .076) + [.004], h(.215, .078, .082) + [.0048], h(.27, .072, .080) + [.004]], 'head', k=.007)      # the fold over the lid
b.ball(h(.935, .014, .040), [.024, .030, .038], 'head', k=.018, axis=hx); b.tube([h(.905, .034, .054) + [.0055], h(.935, .040, .060) + [.0065], h(.970, .028, .062) + [.0065], h(.975, .008, .056) + [.005]], 'head', k=.008)      # the soft rim of the nostril
b.tube([h(.915, .020, .064) + [.0055], h(.940, .024, .060) + [.0105], h(.960, .014, .054) + [.0095]], None, k=.006, op='cut')
b.tube([h(.30, -.082) + [.046, .028], h(.60, -.072) + [.030, .024], h(.84, -.074) + [.031, .023], h(.94, -.070) + [.027, .021]], [('head', 0), ('jaw', .3)], k=.028)            # lower jaw, chin
b.tube([h(.775, -.054, .050) + [.0035], h(.88, -.054, .050) + [.0045], h(.985, -.044, .030) + [.0045], h(1.005, -.042, 0) + [.0045]], None, k=.007, op='cut')      # the mouth
b.ball(h(1.0, -.026, .018), [.022, .015, .016], 'head', k=.014, axis=hx); b.ball(h(.965, -.074, 0), [.026, .016, .020], 'jaw', k=.014, axis=hx)      # lips
# ---- ears, the tips curving in
el = .84 if pony else 1.0; E0 = np.array([.050, 1.895, 1.000]); ep = lambda x, y, z: (E0 + np.array([x, y, z]) * el).tolist()
b.tube([ep(0, -.01, 0) + [.024, .024], ep(.013, .045, .004) + [.033, .026], ep(.022, .098, .010) + [.028, .019], ep(.020, .142, .016) + [.014, .010], ep(.011, .172, .022) + [.004, .003]], 'ear_l', k=.018, side=[1, 0, -.45])
b.tube([ep(.012, .020, .030) + [.010, .010], ep(.020, .055, .033) + [.021, .014], ep(.027, .100, .030) + [.018, .011], ep(.022, .145, .027) + [.007, .006]], None, k=.006, op='cut', side=[1, 0, -.45])
# ---- forelegs: forearm, the flat box of the knee, cannon with its tendon behind, fetlock, sloping pastern
L = lambda rows: [[x, ly(y), z, a * LG, u * LG] for x, y, z, a, u in rows]
b.tube(L([[.148, .93, .47, .070, .098], [.147, .82, .455, .060, .080], [.143, .69, .470, .044, .056], [.140, .575, .484, .0345, .042], [.140, .50, .492, .040, .043], [.140, .455, .490, .040, .043], [.140, .405, .484, .0275, .032], [.140, .30, .482, .0235, .029], [.140, .225, .482, .0255, .031], [.140, .175, .486, .0325, .038], [.140, .130, .508, .0255, .029], [.140, .078, .540, .036, .039]]), [('l_fu', 0), ('l_fl', .14), ('l_ff', .53)], k=.045)
b.ball([.163, ly(.76), .487], [.028 * LG, .085, .034 * LG], 'l_fl', k=.03); b.ball([.140, ly(.478), .518], [.030 * LG, .038, .020 * LG], 'l_ff', k=.014); b.ball([.140, ly(.478), .446], [.016, .034, .017], 'l_ff', k=.012)
b.tube([[.140, ly(.43), .450, .0125 * LG], [.140, ly(.30), .448, .0115 * LG], [.140, ly(.20), .452, .013 * LG]], 'l_ff', k=.008); b.ball([.140, ly(.170), .450], [.024 * LG, .026, .020 * LG], 'l_ff', k=.016)
# ---- hind legs: gaskin, the hock with its point, the cannon upright under it
b.tube(L([[.152, 1.0, -.44, .098, .150], [.160, .90, -.385, .082, .118], [.155, .78, -.485, .058, .084], [.149, .67, -.605, .040, .055], [.145, .580, -.690, .035, .050], [.145, .515, -.712, .034, .046], [.145, .43, -.708, .0265, .035], [.145, .32, -.700, .0245, .031], [.145, .235, -.694, .0265, .033], [.145, .180, -.688, .0335, .040], [.145, .130, -.660, .0265, .030], [.145, .078, -.628, .036, .039]]), [('l_bu', 0), ('l_bl', .17), ('l_bf', .52)], k=.05)
b.tube([[.150, ly(.80), -.61, .024], [.148, ly(.68), -.700, .015 * LG], [.146, ly(.600), -.752, .016 * LG]], [('l_bl', 0), ('l_bf', .8)], k=.018); b.ball([.145, ly(.588), -.756], [.017 * LG, .030, .019 * LG], 'l_bf', k=.014); b.ball([.145, ly(.545), -.675], [.029 * LG, .042, .022], 'l_bf', k=.02)
b.tube([[.145, ly(.56), -.752, .014 * LG], [.145, ly(.40), -.738, .0125 * LG], [.145, ly(.22), -.722, .0135 * LG]], 'l_bf', k=.010); b.ball([.145, ly(.172), -.722], [.024 * LG, .026, .020 * LG], 'l_bf', k=.016)
FOOT = [('l_ff', .140, .556), ('l_bf', .145, -.612)]
# ---- turf (the Chalk Mare): a strip of the down still lies along her back, crest and rump, its edge cut like the edge of the hill figure
spineY = lambda z: np.interp(z, [-.80, -.6, -.3, 0, .3, .45, .60, .76, .89, .985], [1.31, 1.37, 1.39, 1.385, 1.46, 1.49, 1.61, 1.745, 1.865, 1.93])
def turf(P):
    if not mare: return np.zeros(len(P), F)
    z = P[:, 2]; dn = spineY(z) - P[:, 1]; d = np.sqrt(P[:, 0] ** 2 + (np.maximum(dn, 0) * 1.1) ** 2); n = noise(P * V(0, 0, 1) + V(.3, 0, 0) * np.sign(P[:, :1]), 7, 4); w = np.interp(z, [-.82, -.70, -.45, -.1, .2, .40, .62, .9, .99], [.02, .06, .10, .085, .10, .085, .048, .040, .03]) * (1 + .50 * n + .45 * np.maximum(0, noise(P * V(0, 0, 1) + V(.7, 0, 0) * np.sign(P[:, :1]), 17, 2))) + .010 * noise(P, 38, 6)
    return sst(.006, -.006, d - w) * sst(.945, .93, z) * (z > -.83) * sst(.0, .04, P[:, 1] - 1.12)
b.shape_noise = lambda P: (.0035 * fbm(P, 8, 3, 3) + (.0022 if mare else .0010) * noise(P, 24, 5) * sst(1.55, 1.2, P[:, 1] + .2 * (P[:, 2] > .9)) + .0055 * turf(P) * (1 + .5 * noise(P, 60, 8)) + (0 if (mare or pony) else .0006 * np.sin((P[:, 2] + .22 * P[:, 1]) * 88) * sst(-.42, -.25, P[:, 2]) * sst(.36, .2, P[:, 2]) * sst(.86, .95, P[:, 1]) * sst(1.28, 1.15, P[:, 1]))) * sst(.028, .05, np.linalg.norm(np.stack([np.abs(P[:, 0]), P[:, 1], P[:, 2]], 1) - E_, axis=1))
hdm = lambda P: sst(.92, 1.04, P[:, 2]) * sst(1.30, 1.42, P[:, 1])
b.keep = lambda v: np.maximum(hdm(v) * .85, .3 * sst(.75, .5, v[:, 1]))
# ---- the coat's lie: back along the body, down the legs, down the face
def flow(P, N):
    d = np.tile(V(0, -.35, -1), (len(P), 1)); leg = sst(.95, .75, P[:, 1])[:, None]; d = d * (1 - leg) + V(0, -1, -.1) * leg; hd = hdm(P)[:, None]; nk = (sst(.5, .75, P[:, 2]) * sst(1.1, 1.3, P[:, 1]))[:, None] * (1 - hd); d = d * (1 - nk) + V(0, -.9, -.5) * nk; d = d * (1 - hd) + hx * hd; return d + .25 * np.stack([noise(P, 3, i) for i in range(3)], 1)
class Thick(Coat):
    def near(s, Q, k=14): return Coat.near(s, Q, 30)      # more neighbours, so no bald spots between long locks
eyeD = lambda P: np.linalg.norm(np.stack([np.abs(P[:, 0]), P[:, 1], P[:, 2]], 1) - E_, axis=1)
if not mare:
    sz = lambda P: ((.044 if pony else .030) * (1 - .50 * hdm(P)) * (1 - .3 * sst(.6, .4, P[:, 1])), (.0150 if pony else .0085) * (1 - .3 * hdm(P)))
    def shagwhere(P):      # the winter coat stands out under the belly and jaw, at the elbow, down the breast and behind the thighs
        y, z = P[:, 1], P[:, 2]; bel = sst(1.04 if pony else .88, .72, y) * sst(.64, .70, y) * (z < .62) * (z > -.45); jaw = hdm(P) * sst(-.045, -.075, (P - H0) @ up) * sst(.75, .5, (P - H0) @ hx / HL); br = sst(.55, .68, z) * sst(1.35, 1.15, y) * sst(.82, .95, y); th = sst(-.62, -.72, z) * sst(1.1, .95, y) * sst(.66, .74, y); arm = sst(.42, .36, z) * (z > .25) * sst(.96, .88, y) * sst(.7, .78, y)
        return np.maximum.reduce([bel, .8 * jaw, .45 * br, .8 * th, .8 * arm, (.11 if pony else .04) * (1 - hdm(P)) * sst(.7, .8, y)]) * (eyeD(P) > .09)
    b.coats = [Thick(flow, sz, height=.0015 if pony else .00045, cover=3.4, fray=.45, seed=3, tufts=1450 if pony else 260, tuft=lambda P: (shagwhere(P), 1.7 if pony else 1.25, .26 if pony else .30))]
def crack(P):
    q = P + .035 * np.stack([noise(P, 7, i) for i in range(3)], 1) + .010 * np.stack([noise(P, 26, i + 4) for i in range(3)], 1); a1, a2, w = cells(q, 6.2, 2); c1, c2, w2 = cells(q, 17, 5); g = noise(P, 3.2, 9); return np.maximum(sst(.021, .004, a2 - a1) * sst(-.30, .20, g + .3 * noise(P, 9, 1)), .6 * sst(.030, .006, c2 - c1) * sst(.15, .5, noise(P, 4.1, 12))), w, w2
if mare:      # chalk: soft, broken, a little powdery, with hairline cracks and pits
    def chalk(P, N):
        c, w, w2 = crack(P); t = turf(P); soft = .0011 * fbm(P, 34, 3, 7) + .0007 * noise(P, 150, 2) - .0010 * sst(.55, .8, noise(P, 62, 3)); face = 1 - .7 * hdm(P); return (soft - .0011 * c + .0007 * (w - .5)) * (1 - t) * face + t * (.0022 * noise(P, 120, 5) + .0016 * noise(P, 60, 6))
    b.detail = chalk
P_ = dict(horse=dict(back='#85643e', side='#a88355', belly='#cdb58e', leg='#46331f', lo='#1c1510', face='#8f6a45', muz='#cfb791', hair='#17110d', hair2='#4a3626', hoof='#3a322b'),
          chalkmare=dict(back='#dedad0', side='#e8e4da', belly='#e4dfd3', leg='#d3cdbf', lo='#aaa594', face='#e6e2d8', muz='#8b827c', hair='#d9d6cd', hair2='#f0ede5', hoof='#6d675c'),
          pony=dict(back='#53371f', side='#75502f', belly='#bb986b', leg='#33231a', lo='#17110d', face='#5e4127', muz='#b99a70', hair='#2a1f17', hair2='#80603f', hoof='#2c2621'))[KIND]
C = {k: hexc(v) for k, v in P_.items()}
def paint(c):
    y, z, u = c.y, c.z, c.N[:, 1]; col = mix(C['side'], C['back'], sst(.1, .9, u)); col = mix(col, C['belly'], sst(-.10, -.8, u) * .85 * sst(.7, .85, y)) if not pony else mix(col, C['belly'], np.maximum(sst(.05, -.7, u), .8 * sst(1.0, .74, y + .05 * noise(c.P, 9))) * .9 * sst(.60, .66, y) * sst(-.62, -.40, z) * sst(.56, .40, z)); g = fbm(c.P, 5, 4, 2); hd = hdm(c.P)
    lg = 1 if mare else np.maximum(np.maximum(sst(.35, .43, z), sst(-.27, -.37, z)), sst(.62, .56, y)); col = mix(col, C['leg'], sst(.86, .55, y) * lg); col = mix(col, C['lo'], sst(.5, .22, y)); t = (c.P - H0) @ hx / HL; col = mix(col, C['face'], hd * .7); col = mix(col, C['muz'], hd * sst(.70, .92, t)); er = eyeD(c.P)
    if not mare:
        col = mix(col, C['hair'], sst(.034, .010, c.ax) * sst(.55, .9, u) * (z < .5) * .8)          # the dark line down the back
        col = mix(col, C['leg'], sst(.3, .8, np.sin(y * 62 + 1.6 * noise(c.P, 9))) * sst(.62, .72, y) * sst(.98, .85, y) * .38 * lg)      # the old wild bars
        if pony: col = mix(col, C['muz'], sst(.062, .038, er) * .75)
        col = mix(col, C['lo'] * .8, sst(.036, .029, er) * .9)
    else:
        ck, w, w2 = crack(c.P); tf = turf(c.P); n2 = fbm(c.P, 13, 3, 6); col = mix(col, hexc('#cfc7b2'), sst(.05, .5, g) * .55 * (1 - .6 * hd)); col = mix(col, hexc('#c9cbc8'), sst(.0, .5, n2) * .30); col = col * (1 + .07 * (w - .5) + .05 * (w2 - .5))[:, None]
        col = mix(col, hexc('#77736a'), ck * (.58 - .25 * hd) * (1 - tf)); col = mix(col, hexc('#8f9168'), sst(.46, .16, y + .10 * n2) * .42)      # the green of the grass has crept up her legs
        fl = cells(c.P + .01 * noise(c.P, 30)[:, None], 8.5, 21); col = mix(col, hexc('#54555a'), sst(.105, .085, fl[0]) * (fl[2] > .90) * (1 - hd) * (y > .7) * .85)      # a flint here and there
        low = turf(c.P + V(0, .016, 0)); col = mix(col, hexc('#6e5a41'), np.clip(low + sst(.02, .4, tf) - 1.0 * sst(.6, 1., tf), 0, 1) * .85)      # the dark line of soil at the cut edge
        gr = mix(hexc('#59663a'), hexc('#8b8f55'), np.clip(.5 + .6 * fbm(c.P, 24, 3, 2), 0, 1)); gr = gr * (.80 + .30 * noise(c.P * V(1, 1, .35), 170, 3))[:, None]; col = mix(col, gr, sst(.55, .95, tf))
        col = mix(col, hexc('#4a403a'), sst(.037, .029, er) * .75); col = mix(col, hexc('#a39a90'), sst(.060, .036, er) * .30)
    nos = np.linalg.norm(np.stack([c.ax, y, z], 1) - V(*h(.942, .020, .056)), axis=1); col = mix(col, hexc('#1a1210') if not mare else hexc('#453b38'), sst(.017, .009, nos))
    lip = np.abs((c.P - H0) @ up + .052) ; col = mix(col, C['lo'] * .8 if not mare else hexc('#5d5450'), sst(.0045, .002, lip) * hd * sst(.76, .80, t) * .7)
    ear = (np.stack([c.ax, y, z], 1) - E0) / el; inn = sst(.0, .5, c.N[:, 2]) * sst(.015, .05, ear[:, 1]) * (np.abs(ear[:, 2]) < .08) * (y > 1.9); col = mix(col, C['belly'] * .72 if not mare else hexc('#b8aca2'), inn * .7); col = mix(col, C['hair'] if not mare else C['back'], sst(.11, .165, ear[:, 1]) * (y > 1.9) * .75 * (1 - inn * .5))
    if mare: return col * (1 + .13 * (swatch('skin', c.z * 2.2 + c.x, c.y * 2.6) - .55) + .05 * g)[:, None]
    st = swatch('fur3', c.t * .35 + c.id * 7, c.s * .8 + c.id * 3); col = col * (1 + (.46 if pony else .24) * (st - .62))[:, None]                      # Chris's own brush strokes, one per lock
    return col * (.90 + .10 * c.s + .07 * (c.id - .5) + .16 * g)[:, None]
b.paint = paint; b.veins = lambda c: curse_veins(c.P, 5) * sst(.03, .045, eyeD(c.P))
# ---- eyes: large, dark, calm; the slot of the pupil lies level
e = Body('eye', mat='eye', res=.0016, tris=640, tex=2.2 if mare else 3.0); e.ball(E_.tolist(), RE, 'head'); e.veins = False
def eye(c):
    d = unit(np.stack([c.ax, c.y, c.z], 1) - E_); f, a, u = d @ np.asarray(O, float), d @ S_, d @ U_; q = np.sqrt(a * a + u * u); pu = np.sqrt((a / .42) ** 2 + (u / .20) ** 2); th = np.arctan2(u, a); fib = noise(np.stack([th * 7, q * 4, 0 * q], 1), 2, 1); ir = hexc('#3a2415') if not mare else hexc('#33261d'); col = mix(ir, ir * 1.7, sst(-.2, .7, fib) * .5 + .35 * sst(.0, -.5, u)); col = mix(col, hexc('#060404'), sst(1.15, .85, pu)); col = mix(col, hexc('#0d0908'), sst(.60, .74, q)); return mix(col, hexc('#5c4a40'), sst(.86, .95, q) * (f > 0) * .7)
e.paint = eye
# ---- hooves, standing on the ground
f = Body('hoof', mat='horn', res=.0028, tris=900, tex=.7); f.veins = lambda c: curse_veins(c.P, 9) * .5
for bn, x, z in FOOT: s_ = 1.10 if pony else 1.0; f.tube([[x, .084, z - .016, .040 * s_, .043 * s_], [x, .050, z + .000, .046 * s_, .052 * s_], [x, .022, z + .012, .051 * s_, .059 * s_], [x, .006, z + .018, .053 * s_, .062 * s_]], bn, k=.004); f.ball([x, -.0288, z], [.2, .030, .2], None, op='cut', k=.002); f.ball([x, .030, z - .068], [.012, .05, .022], None, op='cut', k=.01)
f.detail = lambda P, N: .0006 * np.sin(P[:, 1] * 900 + 3 * noise(P, 30)); f.paint = lambda c: C['hoof'] * (1 + .25 * noise(c.P * V(1, .15, 1), 90) - .25 * sst(.03, .0, c.y) + .15 * sst(.055, .08, c.y))[:, None]
# ---- hair. A small painted card (never drawn itself) holds strands, grass and flowers; every lock, blade and petal reads its colours from it
card = Body('card', res=.0022, sym=False, tris=60, tex=9 if not mare else 11); CY = .36; card.tube([[0, CY, -.10, .095, .004], [0, CY, .10, .095, .004]], 'hips', k=.001, flat=12); card.veins = lambda c: curse_veins(c.P, 16) * .5
FL = [('#f1ede0', '#d9a92f', -.066), ('#e2bf3a', '#a8741c', -.022), ('#8d8fc9', '#e8e4f0', .022), ('#c98fb0', '#e9dccf', .066)]      # daisy, vetch, harebell, thyme
def cardpaint(c):      # x -.09..0.02 hair (8 colours), .02.. .055 grass, .06.. .09 flowers; z -.10 root, .10 tip
    x, z = c.x, c.z; v = np.clip((z + .10) / .20, 0, 1); q = np.clip((x + .09) / .11, 0, .999) * 8; i = np.floor(q); r_ = np.modf(np.abs(np.sin(i * 12.99 + 4.1) * 43758.5))[0]; st = noise(np.stack([x * 900, z * 14, 0 * x], 1), 1, 2) * .6 + noise(np.stack([x * 2300, z * 22, 0 * x], 1), 1, 7) * .4; sw_ = swatch('fur4', x * 9, z * 4)
    hr = mix(C['hair'], C['hair2'], np.clip(.05 + .55 * v ** 1.3 + .55 * (r_ - .5) + .25 * st, 0, 1)); hr = hr * ((.74 if not mare else .74) + (.26 if not mare else .24) * sst(0, .28, v) + .16 * st + .30 * (sw_ - .55))[:, None]
    gi = np.floor((x - .02) / .035 * 4); gr = mix(hexc('#55632f'), hexc('#8d9150'), sst(.1, .8, v)); gr = mix(gr, hexc('#c0b277'), sst(.65, 1, v) * (.3 + .23 * gi)); gr = gr * (.72 + .28 * sst(0, .3, v) + .14 * st)[:, None]; col = np.where((x < .02)[:, None], hr, gr)
    for a, m_, zc in FL: r = np.hypot(x - .075, z - zc) / .017; th = np.arctan2(x - .075, z - zc); fc = mix(hexc(a) * (.86 + .10 * np.sin(th * 5) + .08 * r)[:, None], hexc(m_), sst(.36, .28, r)); col = np.where((r < 1.25)[:, None], fc, col)
    return np.clip(col, 0, 1)
card.paint = cardpaint; card.detail = lambda P, N: (P[:, 0] < .055) * (.00035 * noise(np.stack([P[:, 0] * 900, P[:, 2] * 14, 0 * P[:, 0]], 1), 1, 2) + .0002 * noise(np.stack([P[:, 0] * 2300, P[:, 2] * 22, 0 * P[:, 0]], 1), 1, 7))
class Locks:
    "gathers locks: curves with a width, an outward normal and a strip of the card"
    def __init__(s): s.P, s.N, s.C, s.W, s.I, s.n = [], [], [], [], [], 0
    def lock(s, pts, wide, nrm, col, wt, roof=.35, tip=1.0):
        P = np.asarray(pts, float); n = len(P); T = np.gradient(P, axis=0); N = np.asarray(nrm, float); N = np.broadcast_to(N, P.shape); X = unit(np.cross(N, T)); N = unit(np.cross(T, X)); w = np.asarray(wide, float)[:, None]; Lft, Mid, Rgt = P - X * w, P + N * w * roof, P + X * w; m = n - 1; v = np.linspace(-.098, -.098 + .194 * tip, n); vs, ns, cs = [], [], []
        for i in range(m): vs += [Lft[i], Mid[i], Rgt[i]]; ns += [unit(N[i] - X[i] * .75), N[i], unit(N[i] + X[i] * .75)]; cs += [[col[0], v[i]], [(col[0] + col[1]) / 2, v[i]], [col[1], v[i]]]
        vs.append(P[-1]); ns.append(N[-1]); cs.append([(col[0] + col[1]) / 2, v[-1]]); I = []
        for i in range(m - 1): a = i * 3; I += [[a, a + 1, a + 4], [a, a + 4, a + 3], [a + 1, a + 2, a + 5], [a + 1, a + 5, a + 4]]
        a = (m - 1) * 3; I += [[a, a + 1, 3 * m], [a + 1, a + 2, 3 * m]]; vs = np.array(vs); I = np.array(I); q = np.cross(vs[I[0, 1]] - vs[I[0, 0]], vs[I[0, 2]] - vs[I[0, 0]])
        if q @ (N[0] - X[0] * .5) < 0: I = I[:, ::-1]
        s.P.append(vs); s.N.append(np.array(ns)); s.C.append(np.array(cs)); s.W.append(np.concatenate([np.repeat(wt[:-1], 3, 0), wt[-1:]])); s.I.append(I + s.n); s.n += len(vs)
    def flower(s, p, nrm, r, k, wt):
        nrm = unit(nrm); a = unit(np.cross(nrm, V(.3, .2, 1))); c = np.cross(nrm, a); th = np.arange(6) / 6 * 2 * np.pi; rim = p + r * (np.cos(th)[:, None] * a + np.sin(th)[:, None] * c) + nrm * r * .30; vs = np.concatenate([[p], rim]); cc = np.concatenate([[[.075, FL[k][2]]], np.stack([.075 + .0165 * np.sin(th), FL[k][2] + .0165 * np.cos(th)], 1)]); I = np.array([[0, 1 + i, 1 + (i + 1) % 6] for i in range(6)])
        q = np.cross(vs[1] - vs[0], vs[2] - vs[0]); I = I[:, ::-1] if q @ nrm < 0 else I; s.P.append(np.concatenate([vs, vs - nrm * r * .04])); s.N.append(np.concatenate([np.tile(nrm, (7, 1)), np.tile(unit(nrm * .8 + V(0, .4, 0)), (7, 1))])); s.C.append(np.concatenate([cc, cc])); s.W.append(np.repeat(wt[None], 14, 0)); s.I.append(np.concatenate([I, I[:, ::-1] + 7]) + s.n); s.n += 14
def outof(p, gap):
    "keeps a point at least gap above the skin"
    for _ in range(3): d = float(b.sdf(p[None].astype(F))[0]); p = p + b.normal(p[None].astype(F))[0] * max(0, gap - d) * 1.0
    return p
def fall(p, d, n, step, grav, gap, spread=0., stiff=.55, floor=.012):
    "a lock leaves p along d, falls, and lies on the body"
    P = [np.array(p, float)]; d = unit(np.array(d, float)); j = rng.normal(0, spread, 3)
    for i in range(n - 1):
        d = unit(d * stiff + (np.asarray(grav, float) + j) * (1 - stiff)); q = outof(P[-1] + d * step, gap); q[1] = max(q[1], floor); d = unit(q - P[-1]); P.append(q)
    return np.array(P)
ribbon = lambda n, w, a=.55: w * np.minimum(1, a + (1 - a) * np.linspace(0, 3, n)) * (1 - np.linspace(0, 1, n) ** 3.2)
def dress(names):
    LK = Locks(); I = {n: i for i, n in enumerate(names)}
    def wts(P, only): W = b.weights(P.astype(F), names=names); m = np.zeros(len(names)); m[[I[q] for q in only]] = 1; W = W * m + 1e-9 * m; return W / W.sum(1, keepdims=True)
    hc = lambda: (lambda i: (-.09 + .01375 * (i + .04), -.09 + .01375 * (i + .96)))(rng.integers(0, 8)); gc = lambda: (lambda i: (.02 + .00875 * (i + .1), .02 + .00875 * (i + .9)))(rng.integers(0, 4)); NK = ('chest', 'neck0', 'neck1', 'head')
    crest = spline([[0, 1.485, .40], [0, 1.615, .60], [0, 1.750, .765], [0, 1.870, .893], [0, 1.925, .975]], 200); crest = np.array([outof(p + V(0, .03, 0), .002) if b.sdf((p + V(0, .03, 0))[None])[0] < .002 else p for p in crest]); cl = np.linspace(0, 1, 200)
    # mane
    sides = ((1, 92, 1.0), (-1, 84, .95)) if pony else ((1, 78, 1.0), (-1, 16, .45)) if mare else ((1, 60, 1.0), (-1, 10, .4))
    for sd, cnt, lk in sides:
        for layer in (0, 1):
            m = cnt // 2
            for i in range(m):
                u = (i + rng.random() * .9 + .5 * layer) / (m + .5); u = min(u, .995); p = crest[int(u * 199)]; ln = (.43 if pony else .33 if mare else .23) * lk * (.62 + .38 * np.sin(np.pi * min(1, .22 + u * .70))) * (1 + .22 * rng.normal()) * (1 - .12 * layer); ln = max(ln, .10); n = 7 if ln > .2 else 5
                P = fall(p + [sd * .006, -.004, rng.normal(0, .004)], [sd * 1., .30 + .2 * layer, -.15], n, ln / (n - 1), [sd * .05, -1, -.24], .006 + .007 * layer + .004 * rng.random(), spread=.20 if pony else .13); N = unit(b.normal(P.astype(F)) + V(sd * .25, .15, 0)); LK.lock(P, ribbon(n, (.0210 if pony else .0165) * (1 + .25 * rng.random())), N, hc(), wts(P, NK))
    for i in range(36 if pony else 9 if not mare else 16):      # forelock, down the forehead between the eyes
        x = rng.uniform(-1, 1); ln = (.27 if pony else .20) * (1 - .25 * abs(x)) * (.8 + .35 * rng.random()); n = 6; p = np.array([x * .022, 1.915, .99 + .012 * rng.random()]); P = fall(p, [x * .25, .25, 1.], n, ln / (n - 1), unit(hx + V(x * (.24 if pony else .16), 0, 0)), .005 + .010 * rng.random(), spread=.05, stiff=.4); P[:, 0] = np.clip(P[:, 0], -.050, .050) if not pony else np.clip(P[:, 0], -.066, .066); P = np.array([outof(q, .005) for q in P]); LK.lock(P, ribbon(n, .0195 if pony else .013), unit(b.normal(P.astype(F)) + up * .4), hc(), wts(P, ('head',)))
    # tail: from the dock, layer on layer
    T = spline([[0, 1.335, -.775], [0, 1.332, -.865], [0, 1.22, -.955], [0, .95, -1.02], [0, .60, -1.045], [0, .30, -1.035]], 100); nt = 86 if pony else 96 if mare else 64; end = dict(pony=.16, chalkmare=.17, horse=.42)[KIND]
    def tw(P): y = P[:, 1]; z = P[:, 2]; a = sst(1.26, 1.06, y); c_ = sst(1.04, .84, y); W = np.zeros((len(P), len(names))); W[:, I['tail0']] = 1 - a; W[:, I['tail1']] = a * (1 - c_); W[:, I['tail2']] = a * c_; return W
    for i in range(nt):
        s0 = .02 + .40 * (i / nt); a = i * 2.39996; j0 = int(s0 * 99); o = np.array([np.cos(a), .0, np.sin(a) * .9]); lt = 1 if i < nt * .7 else .7; yend = end + .22 * rng.random() ** 1.5 + (0 if lt == 1 else .25); R = (.072 if pony else .064 if mare else .050) * (.35 + .75 * rng.random()); n = 7 if pony else 9; js = np.linspace(j0, 99, n); P = []
        for q, u in zip(js, np.linspace(0, 1, n)): c_ = T[int(q)].copy(); c_[1] = mix(c_[1], T[j0][1] + (yend - T[j0][1]) * u, u ** 1.5); P.append(c_ + o * (R * (np.sin(np.pi * min(1, .18 + .62 * u)) * 1.12) * (1.35 if (pony and u > .3) else 1.) * (1 if u else .45)) + rng.normal(0, .006, 3) * u)
        P = np.array(P); P[1:, 2] = np.minimum(P[1:, 2], np.where(P[1:, 1] > 1.0, -.80, -.825)); LK.lock(P, ribbon(n, (.025 if pony else .022) * (1 + .3 * rng.random()), .5), np.tile(o + V(0, .15, 0), (n, 1)), hc(), tw(P))
    # feathering behind the fetlocks
    for bn, x, z in FOOT:
        for sg in (1, -1):
            nm = bn if sg > 0 else 'r_' + bn[2:]
            for i in range(34 if pony else 30 if mare else 6):
                a = rng.uniform(-1, 1) * (1.9 if pony else 1.45); y0 = .155 + (.13 if pony else .08) * rng.random() ** 1.3; zc = z - .066 + .02 * sst(.2, .3, y0); o = np.array([np.sin(a), 0, -np.cos(a)]); p = np.array([sg * x, y0, zc]) + o * .034; p = outof(p, .0); ln = (.105 if pony else .075) * (.7 + .5 * rng.random()); n = 4
                P = fall(p, o + [0, -.35, 0], n, ln / (n - 1), [0, -1, -.25], .004, spread=.10, stiff=.45, floor=.016); W = np.zeros((n, len(names))); W[:, I[nm]] = 1; LK.lock(P, ribbon(n, .0125 if pony else .0085), np.tile(o + V(0, .4, 0), (n, 1)), hc(), W, roof=.4, tip=.8)
    if mare: grass(LK, names, wts, gc, crest)
    log('locks', len(LK.P), 'triangles', sum(len(q) for q in LK.I)); return LK
def grass(LK, names, wts, gc, crest):
    v, _ = b.lv; cand = v[(turf(v) > .75)]; k = rng.choice(len(cand), 5000); Q = cand[k] + rng.normal(0, .016, (5000, 3)); Q = b.project(Q.astype(F), 3); t = turf(Q); Q = Q[(t > .55)]; Q = Q[(np.abs(Q[:, 0]) > .012) | (Q[:, 2] < .42)][:980]; N = b.normal(Q); W = b.weights(Q, names=names); edge = turf(Q + V(.0, 0, 0) + np.stack([np.sign(Q[:, 0]) * .02, 0 * Q[:, 0] - .012, 0 * Q[:, 0]], 1)) < .5
    for p, n, w, ed in zip(Q, N, W, edge):
        side = np.sign(p[0]) if abs(p[0]) > .01 else rng.choice((-1, 1)); lean = V(side * .45, 0, -.55) + rng.normal(0, .30, 3); ln = (.030 + .030 * rng.random() ** 2) * (1.25 if ed else 1) * (.8 if p[2] > .45 else 1); d = unit(n * (.55 if ed else 1.0) + lean * .8); a = p - n * .002; m = a + d * ln * .55; e_ = m + unit(d + V(0, -.55 if ed else -.25, 0) + lean * .4) * ln * .5; LK.lock([a, m, e_], [.0030, .0026, .001], unit(np.cross(np.cross(d, V(0, 1, .2)), d) + n * .3), gc(), np.repeat(w[None], 3, 0), roof=.3)
    for i in range(34):      # long grass hanging among the mane
        p = crest[int(rng.random() * 185)]; sd = 1 if rng.random() < .72 else -1; ln = .11 + .13 * rng.random(); P = fall(p, [sd, .6, -.2], 5, ln / 4, [sd * .06, -1, -.3], .020, spread=.22); LK.lock(P, ribbon(5, .0045, .8), unit(b.normal(P.astype(F)) + V(sd * .3, .2, 0)), gc(), wts(P, ('chest', 'neck0', 'neck1', 'head')))
    c = 0
    for p, n, w in zip(Q[::-1], N[::-1], W[::-1]):
        if noise(p[None], 9, 3)[0] < -.05 or rng.random() < .55: continue
        side = np.sign(p[0]) if abs(p[0]) > .01 else 1.; d = unit(n + V(side * .25, .25, -.15) + rng.normal(0, .22, 3)); hgt = .020 + .024 * rng.random(); top = p + d * hgt; LK.lock([p, p + d * hgt * .5, top], [.0014, .0013, .0010], unit(V(side, .2, .6)), gc(), np.repeat(w[None], 3, 0)); k = rng.choice(4, p=(.46, .26, .18, .10)); LK.flower(top, d + rng.normal(0, .2, 3), (.0115, .0095, .0095, .0080)[k] * (1 + .3 * rng.random()), k, w); c += 1
        if c >= 105: break
    log('flowers', c)
# ---- the kit's own tufts, coloured along the lock from the skin it grows on
def tufts(k, B, uvs, idx, P0, names):
    r2 = np.random.default_rng(k.seed + 9); ch, lx, lift = k.tuft(k.P); lx, lift = np.broadcast_to(lx, len(k.P)), np.broadcast_to(lift, len(k.P)); pr = np.clip(ch.astype(float), 0, 1); n = min(k.tufts, int((pr > 0).sum())); o = r2.choice(len(k.P), n, replace=False, p=pr / pr.sum()); P, N, D, X, L, W = k.P[o], k.N[o], k.D[o], k.X[o], k.L[o] * lx[o], k.W[o] * 1.2; a = lift[o] * (.6 + .8 * r2.random(n)); D = unit(D + V(0, -.45, 0)); D = unit(D - N * (D * N).sum(1)[:, None]); X = np.cross(N, D)
    d1 = unit(D * np.cos(a)[:, None] + N * np.sin(a)[:, None]); d2 = unit(D * np.cos(a * .35)[:, None] + N * np.sin(a * .35)[:, None] + V(0, -.25, 0)); r0 = P - N * (W * .2)[:, None]; m = r0 + d1 * (L * .5)[:, None]; tip = m + d2 * (L * .55)[:, None]; U = unit(np.cross(d1, X)); U = U * np.sign((U * N).sum(1))[:, None]; w = W[:, None]
    v = np.stack([r0 - X * w * .5, r0 + U * w * .22, r0 + X * w * .5, m - X * w * .42, m + U * w * .16, m + X * w * .42, tip], 1); nn = np.stack([unit(N * .9 - X * .45), N, unit(N * .9 + X * .45)] * 2 + [unit(N + d2 * .3)], 1); T = np.array([[0, 1, 4], [0, 4, 3], [1, 2, 5], [1, 5, 4], [3, 4, 6], [4, 5, 6]]); f_ = v[:, T]; g = np.cross(f_[:, 0, 1] - f_[:, 0, 0], f_[:, 0, 2] - f_[:, 0, 0]); s = (g * (N - X * .5)).sum(1) < 0; I = np.arange(n)[:, None, None] * 7 + T; I[s] = I[s][:, :, ::-1]
    tr = cKDTree((P0[idx[:, 0]] + P0[idx[:, 1]] + P0[idx[:, 2]]) / 3); j = tr.query(P)[1]; A, Bq, Cq = P0[idx[j, 0]], P0[idx[j, 1]], P0[idx[j, 2]]; ua, ub, uc = uvs[idx[j, 0]], uvs[idx[j, 1]], uvs[idx[j, 2]]; e0, e1 = Bq - A, Cq - A; d00, d01, d11 = [(x * y).sum(1) for x, y in ((e0, e0), (e0, e1), (e1, e1))]; de = np.maximum(d00 * d11 - d01 * d01, 1e-14)
    def at(Q): q = Q - A; d20, d21 = (q * e0).sum(1), (q * e1).sum(1); a1, a2 = np.clip((d11 * d20 - d01 * d21) / de, .02, .96), np.clip((d00 * d21 - d01 * d20) / de, .02, .96); s_ = np.maximum(a1 + a2, 1); a1, a2 = a1 / s_ * .98, a2 / s_ * .98; return ua * (1 - a1 - a2)[:, None] + ub * a1[:, None] + uc * a2[:, None]
    u = np.stack([at(P - X * w * .4), at(P), at(P + X * w * .4), at(P + D * (L * .4)[:, None] - X * w * .3), at(P + D * (L * .4)[:, None]), at(P + D * (L * .4)[:, None] + X * w * .3), at(P + D * (L * .8)[:, None])], 1)
    return v.reshape(-1, 3).astype(F), nn.reshape(-1, 3).astype(F), u.reshape(-1, 2), np.repeat(B.weights(P, names=names), 7, 0), I.reshape(-1, 3)
K._tufts = tufts
_dc2 = K._decimate
def _dkeep(v, f_, n, keep):
    a, t = _dc2(v, f_, n, keep)
    if getattr(b, 'lv', None) is None: b.lv = (a, t)
    return a, t
K._decimate = _dkeep
class Horse(Creature):
    def _write(s, out, G, *a):
        i = s.parts.index(card); P0, N0, uv, _, idx = G[i][1][0]; LK = dress([q[0] for q in s.bones]); P, N, Cc, W, I = [np.concatenate(q) for q in (LK.P, LK.N, LK.C, LK.W, LK.I)]
        top = np.flatnonzero((N0[idx].mean(1)[:, 1] > .7)); T = P0[idx[top]][:, :, [0, 2]]; U = uv[idx[top]]; best = np.full(len(Cc), -9.); u_ = np.zeros((len(Cc), 2)); 
        for t, q in zip(T, U):
            M = np.linalg.pinv(np.array([[*t[0], 1], [*t[1], 1], [*t[2], 1]]).T); bc = np.concatenate([Cc, np.ones((len(Cc), 1))], 1) @ M.T; lo = bc.min(1); m = lo > best; best[m] = lo[m]; bb = np.clip(bc[m], 0, 1); u_[m] = (bb / bb.sum(1, keepdims=True)) @ q
        G[i] = ('skin', [(P.astype(F), N.astype(F), u_.astype(F), W, I)]); log('card triangles', len(top), 'worst fit %.3f' % best.min()); return Creature._write(s, out, G, *a)
Horse(KIND, 'heartisle' if pony else 'harvest', dict(horse='Wild horse', chalkmare='The Chalk Mare', pony='Wild pony')[KIND], BONES, atlas=2048 if mare else 1024, vein=5).add(b, e, f, card).bake(OUT, preview=PRE, q=(78, 46, 60, 50) if mare else (80, 46, 60, 50))
