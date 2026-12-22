"The swan of the Heartisle's shore, and the Hearth Swan, the great black bird of the First Coven whose raised feathers smoulder. The wings are modelled open, as the moves want them (heartisle/plans.js folds them away into the body); the folded wing one sees on the water is laid on the back feather by feather."
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from waterbirds_kit import *
N0, N1, N2, HJ = [0, .425, .352], [0, .680, .318], [0, .918, .288], [0, 1.042, .478]
BONES = [('root', None, [0, 0, 0]), ('hips', 'root', [0, .3, -.08]), ('chest', 'hips', [0, .388, .216]), ('neck', 'chest', N0), ('neck2', 'neck', N1), ('neck3', 'neck2', N2), ('head', 'neck3', HJ), ('jaw', 'head', [0, 1.028, .512]), ('tail', 'hips', [0, .40, -.44]),
         ('l_leg', 'hips', [.084, .29, 0]), ('l_foot', 'l_leg', [.084, .018, .033]), ('l_wing0', 'chest', [.105, .445, .225]), ('l_wing1', 'l_wing0', [.54, .465, .249]), ('l_wing2', 'l_wing1', [.852, .475, .219])]
C = {k: hexc(v) for k, v in (dict(body='#efece4', shade='#c9c6c0', head='#ebdfc8', bill='#df7424', billd='#a34612', tip='#1a1512', skin='#14110f', leg='#2b2926', legd='#151413', prim='#f0ede6', edge='#f0ece4', deep='#9c9a99') if not HEARTH else
     dict(body='#211e27', shade='#15131a', head='#1c1922', bill='#b01c1c', billd='#6b0f12', tip='#e6d9c4', skin='#8c1518', leg='#24202a', legd='#121015', prim='#e9e4d9', edge='#45404f', deep='#0f0d12', ember='#e8641c', emberl='#ffc860')).items()}
RES = (.00215 if not HEARTH else .00175) * (1 if not PRE else 1.8)
BR = [(.435, .425, .055, .065), (.385, .405, .108, .122), (.29, .388, .160, .168), (.14, .380, .192, .188), (-.05, .380, .196, .184), (-.24, .392, .168, .158), (-.39, .412, .115, .104), (-.50, .425, .062, .054), (-.56, .428, .030, .024)]
H = Hull([(z, y + .004, rx + .010, ry + .008) for z, y, rx, ry in BR[:-1]] + [(-.60, .436, .030, .028), (-.74, .446, .018, .018)])
# ---------------------------------------------------------------- body, neck and head: one skin
b = Body('body', res=RES, tris=6200 if not HEARTH else 10500, tex=.8)
b.tube([[0, y, z, rx, ry] for z, y, rx, ry in BR], [('chest', 0), ('hips', .34), ('tail', .86)], k=.02)
b.tube([[0, y_, z, r, .05] for z, y_, r in ((.27, .520, .052), (.14, .566, .080), (-.05, .574, .084), (-.22, .560, .068), (-.36, .532, .046), (-.46, .492, .028))], [('chest', 0), ('hips', .35)], k=.03)      # the ridge of the back, between the folded wings
b.ball([.062, .345, .285], [.088, .105, .105], 'chest', k=.05); b.ball([.135, .425, .10], [.066, .090, .20], [('chest', 0)], k=.05); b.ball([.120, .430, -.14], [.060, .080, .20], 'hips', k=.05)          # breast, the folded wing under its feathers
b.tube([[.080, .270, -.01, .050, .060], [.084, .205, .012, .036, .044], [.084, .160, -.004, .022, .026], [.084, .138, -.014, .014, .016]], 'l_leg', k=.022)                                                                 # drumstick
NP = [[0, .385, .235], [0, .405, .325], [0, .485, .376], [0, .580, .362], N1, [0, .800, .283], N2, [0, 1.000, .338], [0, 1.043, .415], [0, 1.046, .462]]; NR = [.105, .084, .0585, .0465, .0400, .0360, .0335, .0325, .0320, .0315]
b.tube([[*p, r * .94, r * 1.05] for p, r in zip(NP, NR)], [('chest', 0), ('neck', .16), ('neck2', .40), ('neck3', .66), ('head', .93)], k=.035)
h = lambda x, y, z: [x, 1.045 + y, .478 + z]
b.tube([h(0, -.002, -.036) + [.0280, .0315], h(0, .009, -.008) + [.0345, .0365], h(0, .0085, .026) + [.0330, .0345], h(0, -.002, .056) + [.0230, .0265], h(0, -.0085, .076) + [.0192, .0200]], 'head', k=.018)
b.tube([h(.020, .0310, -.004) + [.0070], h(.0285, .0265, .018) + [.0072], h(.0225, .0140, .046) + [.0058]], 'head', k=.012)                                      # brow
b.ball(h(.021, -.012, .008), [.0140, .0170, .0250], 'head', k=.016); b.ball(h(.0370, .0110, .0245), [.0110, .0100, .0115], 'head', k=.007, op='cut')                # cheek, socket
b.tube([h(.0290, .0145, .0125) + [.0021], h(.0325, .0195, .0235) + [.0027], h(.0285, .0145, .0350) + [.0021]], 'head', k=.003); b.tube([h(.0290, .0120, .0125) + [.0019], h(.0318, .0035, .0235) + [.0023], h(.0285, .0110, .0350) + [.0018]], 'head', k=.003)      # lids
b.tube([h(.0255, -.0125, .040) + [.0016], h(.0215, -.0150, .062) + [.0021], h(.0195, -.0160, .085) + [.0022]], 'head', k=.003, op='cut')                              # the corner of the mouth
b.keep = lambda v: .85 * sst(.44, .47, v[:, 2]) * sst(.99, 1.01, v[:, 1])
LN = Line([[0, 1.036, .60], [0, 1.050, .50]] + NP[::-1][1:-1] + [[0, .395, .20], [0, .390, 0], [0, .400, -.25], [0, .425, -.50], [0, .43, -.60]]); gN = LN.g(np.array([NP[1]]))[0]
hd_ = lambda P: sst(.44, .47, P[:, 2]) * sst(.985, 1.005, P[:, 1])
def flow(P, N_): lg = (sst(.27, .22, P[:, 1]) * sst(.03, .05, np.abs(P[:, 0])) * (np.abs(P[:, 2]) < .09))[:, None]; return LN.d(P) * (1 - lg) + V(0, -1, 0) * lg + V(0, -.10, 0)
def fsize(P): t = sst(gN - .22, gN + .08, LN.g(P)); hd = hd_(P); return (.0185 + .0335 * t) * (1 - .50 * hd), (.0095 + .0225 * t) * (1 - .45 * hd)
bare = lambda P: 1 - hd_(P) * sst(.535, .545, P[:, 2] + .35 * np.maximum(0, P[:, 1] - 1.045))
b.coats = [Down(flow, fsize, kind='feather', height=lambda P: fsize(P)[1] * .075, cover=2.6, fray=.12, seed=3, where=bare, curl=.08, tufts=700 if not HEARTH else 1100, tuft=lambda P: ((.25 + sst(gN - .10, gN, LN.g(P))) * (1 - hd_(P)) * sst(.24, .30, P[:, 1]), 1.15, .16))]
def lore(x, y, z): t = np.clip((z - .515) / .045, 0, 1); return sst(.0035, -.0015, np.abs(y - (1.052 - .012 * t)) - (.0035 + .020 * t)) * sst(.505, .512, z)               # the bare black skin, a wedge from the eye to the bill
def paint(c):
    P, up, x, y, z = c.P, c.N[:, 1], c.ax, c.y, c.z; gg = LN.g(P); hd = hd_(P); nk = sst(gN + .02, gN - .15, gg); s, t = np.where(c.hair > 0, c.s, .5), np.abs(c.t)
    col = mix(C['body'], C['head'], nk * (.55 if not HEARTH else .8) + .25 * hd); col = mix(col, C['shade'], sst(.0, -.8, up) * .35 + .15 * sst(.1, .7, fbm(P, 7, 3)))
    col = mix(col, C['deep'], sst(.35, .0, s) * .35 * c.hair); col = mix(col, C['edge'], sst(.70, .95, np.maximum(t, s)) * (.5 if not HEARTH else .65)); col = col * lock(c, 'fur2', .20 if not HEARTH else .45)[:, None]
    if HEARTH: e_ = embers_body(c); col = mix(col, C['ember'] * .8, e_ * .9)
    lo = hd * lore(x, y, z); col = mix(col, C['skin'], lo); ec = np.linalg.norm(np.stack([x, y, z], 1) - V(*h(.0290, .0115, .0238)), axis=1); col = mix(col, C['skin'], sst(.0140, .0118, ec)); return col
def embers_body(c): return sst(.86, .99, np.maximum(np.abs(c.t), c.s)) * sst(.30, .15, c.z) * c.hair * sst(.1, .5, noise(c.P, 11, 2) + .5 * (c.id - .5)) * sst(gN - .12, gN + .02, LN.g(c.P)) * sst(.30, .44, c.y) * .55
b.paint = paint
if HEARTH: b.glow = lambda c: embers_body(c) * .55
# ---------------------------------------------------------------- the bill
R1 = .0015 * (1.5 if PRE else 1); q = Body('billU', mat='horn', res=R1 * .8, tris=620 if not HEARTH else 1100, tex=1.5); q.veins = False
q.tube([h(0, .0020, .056) + [.0185, .0205], h(0, -.0040, .080) + [.0172, .0150], h(0, -.0120, .108) + [.0160, .0092], h(0, -.0160, .134) + [.0172, .0070], h(0, -.0195, .152) + [.0118, .0056], h(0, -.0225, .160) + [.0050, .0036]], 'head', k=.004)
q.ball(h(0, -.0175, .1535), [.0072, .0050, .0085], 'head', k=.002); q.ball(h(.0105, .0010, .100), [.0042, .0028, .0085], 'head', k=.002, op='cut', rot=(-.25, 0, 0)); q.ball(h(0, -.0305, .100), [.05, .0125, .085], None, op='cut', k=.001)
if not HEARTH: q.ball(h(0, .0215, .0640), [.0125, .0120, .0165], 'head', k=.007)                                                                                 # the mute swan's knob
j = Body('billL', mat='horn', res=R1 * .8, tris=420 if not HEARTH else 700, tex=1.2); j.veins = False
j.tube([h(0, -.0190, .048) + [.0170, .0070], h(0, -.0215, .080) + [.0155, .0060], h(0, -.0225, .120) + [.0140, .0046], h(0, -.0225, .146) + [.0120, .0036], h(0, -.0225, .1545) + [.0050, .0022]], 'jaw', k=.003)
q.detail = j.detail = lambda P, N_: .00035 * fbm(P * V(1, 1, .2), 260, 3)
def pbill(c):
    z = c.z - .478; col = mix(C['bill'], C['billd'], sst(.0, -.9, c.N[:, 1]) * .5 + .25 * sst(.2, .9, fbm(c.P * V(1, 1, .25), 120, 3) + .4))
    if HEARTH: col = mix(col, C['tip'], sst(.129, .1325, z) * sst(.1455, .142, z) * (c.y > 1.0245) * .95); col = mix(col, C['tip'] * .8, sst(.149, .152, z) * (c.y > 1.022) * .8)
    else: col = mix(col, C['tip'], np.maximum(sst(.148, .152, z), np.maximum(sst(.0725, .068, z - .25 * np.maximum(0, c.y - 1.053)), sst(1.0560, 1.0600, c.y) * sst(.095, .085, z)))); 
    nos = np.linalg.norm((np.stack([c.ax, c.y, c.z], 1) - V(*h(.0125, .0005, .100))) * V(1, 1.3, .5), axis=1); col = mix(col, C['tip'] * (.5 if not HEARTH else .08), sst(.0060, .0040, nos) * .9); col = mix(col, col * .5, sst(.0016, .0004, np.abs(c.y - 1.0265)) * .8); return col * (.90 + .20 * swatch('fur3', c.y * 14, c.z * 3))[:, None]
q.paint = j.paint = pbill
e = eyeball(h(.0262, .0112, .0236), .0092, [.95, .05, .30], 'head', '#4a3018' if not HEARTH else '#e02c18', '#1d120a' if not HEARTH else '#7a0d0a', .0012, pupil=.50 if not HEARTH else .40, tex=2.2, tris=360 if not HEARTH else 700)
# ---------------------------------------------------------------- legs and webbed feet
g = Body('legs', mat='horn', res=.0021 * (1.5 if PRE else 1), tris=1900 if not HEARTH else 3200, tex=.4); FT = np.array([.084, .020, .033])
tips = leg(g, [.084, .27, .0], [.084, .215, .012], [.084, .112, -.026], FT.tolist(), .0118, [(-.44, .128, 3), (.02, .146, 3), (.48, .128, 3), (pi, .048, 1)], ('l_leg', 'l_leg', 'l_leg', 'l_foot'), knob=1.35)
for a0, a1, L_ in ((-.44, .02, .124), (.02, .48, .124)):                                                                                                         # the webs
    am = (a0 + a1) / 2; d = np.array([np.sin(am), 0, np.cos(am)]); sd = np.array([np.cos(am), 0, -np.sin(am)]); g.tube([[*(FT * [1, 0, 1] + d * L_ * t + [0, .0052 - .0018 * t, 0]), max(.006, np.sin((a1 - a0) / 2) * L_ * t * 1.02), .0027] for t in (.12, .4, .7, .90)], 'l_foot', k=.004, side=sd)
claws(g, tips, .013, 'l_foot'); g.coats = [Down(lambda P, N_: np.where(P[:, 1:2] > .030, V(0, -1, 0), unit(np.stack([np.sign(P[:, 0]) * (np.abs(P[:, 0]) - .084), P[:, 0] * 0, P[:, 2] - .02], 1))), lambda P: (.0100, .0085), kind='scale', height=.0007, cover=2.2, seed=5, curl=.03)]
g.paint = lambda c: mix(C['leg'], C['legd'], .45 * sst(.75, 1., np.abs(c.t)) + .3 * (c.id - .5) + .3 * sst(.2, -.8, c.N[:, 2])) * (1 + .4 * (swatch('fur3', c.t * .3 + c.id * 5, c.s * .6 + c.id) - .6))[:, None]
g.veins = lambda c: curse_veins(c.P, 9) * .7
# ---------------------------------------------------------------- the open wing: its arm in small feathers
w = Body('arm', res=.0031 * (1.5 if PRE else 1), tris=1500 if not HEARTH else 2600, tex=.45)
WB = [('l_wing0', 0), ('l_wing1', .46), ('l_wing2', .78)]
AR = spline([[.085, .438, .238, .058, .026], [.30, .456, .226, .058, .021], [.54, .467, .212, .050, .017], [.70, .474, .222, .043, .015], [.852, .477, .228, .036, .013], [.94, .476, .205, .024, .009], [1.01, .473, .172, .010, .005]], 60)
w.tube(AR[::6].tolist() + [AR[-1].tolist()], WB, k=.004, side=[0, 0, 1])
w.coats = [Down(lambda P, N_: np.tile(V(0, 0, -1), (len(P), 1)) + np.sign(P[:, :1]) * V(.25, 0, 0), lambda P: (.045, .026), kind='feather', height=.0020, cover=2.6, fray=.12, seed=9)]
w.paint = lambda c: mix(mix(C['body'], C['shade'], sst(.2, -.5, c.N[:, 1]) * .5), C['edge'], sst(.7, .95, np.maximum(np.abs(c.t), c.s)) * .5) * lock(c, 'fur2', .3)[:, None]
arm = lambda x: AR[np.argmin(np.abs(AR[:, 0] - x))][:3]
def wb(x): a, c_ = sst(.46, .62, x), sst(.78, .93, x); return {'l_wing0': float(1 - a), 'l_wing1': float(a * (1 - c_)), 'l_wing2': float(a * c_)}
Q = Quills(); Q.barb = .035; UP = [0, 1, 0]
def fan(n, x0, x1, dz, L, ang, y, wd, kind, grp, up=UP, droop=0., **k):
    "a row along the open wing: roots on the arm from x0 to x1, set dz behind its middle; ang: how far each points outward from straight back"
    for i in range(n):
        u = i / (n - 1); f = lambda p: p if np.isscalar(p) else (np.interp(u, np.linspace(0, 1, len(p)), p)); x = f((x0, x1)); a = f(ang); ln = f(L) * (1 + .03 * rng.normal()); r = arm(x) + [0, f(y), f(dz)]; d = np.array([np.sin(a), 0, -np.cos(a)]); sgn = np.sign(up[1]); P = [r + d * ln * t + [0, -droop * ln * t * t, 0] for t in (0, .35, .7, 1)]
        Q.add(P, f(wd), up, wb(x), None, kind, grp, q=u, roll=k.get('roll', -.09), asym=k.get('asym', 0), cam=k.get('cam', .13), rows=k.get('rows'))
nx = 1 if not HEARTH else 1.25; R5 = [0, .4, .75, .93, 1]
fan(int(15 * nx), .155, .800, -.020, (.375, .345, .315), (.0, .06, .16), (-.004, -.002), .030 / nx ** .8, 'flight', 'osec', droop=.05, rows=R5)
fan(10, .815, .985, (-.012, -.004), (.315, .345, .350, .325, .255), (.20, .42, .66, .90, 1.10), (-.001, .004), (.024, .021), 'flight', 'oprim', asym=-.2, droop=.03)
fan(4, .100, .150, -.02, (.30, .35), (-.10, -.02), .004, .030, 'flight', 'osec', droop=.05, rows=R5)
fan(int(15 * nx), .115, .800, (-.010, -.006), (.185, .165, .150), (.0, .08, .18), (.007, .006), .029 / nx ** .8, 'covert', 'ogc')
fan(8, .800, .960, 0, (.150, .150, .120), (.24, .60, 1.0), (.008, .007), .018, 'covert', 'ogc')
fan(int(15 * nx), .105, .900, (.012, .008), (.115, .105, .085), (.0, .08, .35), (.014, .009), .028 / nx ** .8, 'covert', 'omc')
fan(int(14 * nx), .100, .930, (.032, .020), (.080, .070, .055), (.0, .08, .4), (.019, .010), .025 / nx ** .8, 'covert', 'olc', rows=[0, .5, .85, 1])
fan(int(12 * nx), .130, .880, (-.005, -.002), (.150, .135, .110), (.0, .08, .3), (-.014, -.008), .032 / nx ** .8, 'covert', 'ouc', up=[0, -1, 0], roll=.09)
# ---------------------------------------------------------------- the folded wing on the back
CH, HP = {'chest': 1}, {'hips': 1}; MX = {'chest': .5, 'hips': .5}; k_ = 1 if not HEARTH else 1.25; n_ = lambda n: int(round(n * k_)); wd = lambda x: x / k_ ** .75
Q.row(H, 5, (-.14, -.20), (1.20, .80), (-.575, -.700), (.85, .45), (.012, .016), (.016, .026), .0235, HP, None, 'flight', 'prim', asym=-.2)
Q.row(H, n_(10), (.03, -.17), (1.72, .72), (-.36, -.555), (1.42, .34), (.016, .022), (.024, .034), wd(.036), HP, None, 'flight', 'sec', arch=(.0, .022))
if HEARTH:                                                                                            # her raised wings: two ranks of great feathers standing over the back like sails, curling in at the tips
    for rk, (n, z0, z1, a0, a1, hi, L_, w_) in enumerate([(10, .07, -.30, 1.22, .72, (.105, .225), (.33, .30), .034), (9, .10, -.24, .90, .46, (.175, .300), (.35, .29), .033), (7, .10, -.16, .58, .26, (.205, .285), (.33, .30), .030)]):
        for i in range(n):
            u = i / (n - 1); f = lambda p: p[0] + (p[1] - p[0]) * u; r, nn = H.at(f((z0, z1)), f((a0, a1)), .020); L1 = f(L_) * rng.uniform(.94, 1.06); up_ = f(hi) * (1 - .25 * sst(.7, 1, u)) * rng.uniform(.94, 1.06); ox = .046 + .014 * (1 - u) - .020 * rk
            P = [r, r + [ox * .8, up_ * .40, -L1 * .32], r + [ox * 1.05, up_ * .78, -L1 * .66], r + [ox * .45, up_, -L1]]; Q.add(P, w_, [nn * .8 + [.5, 0, 0], [.95, .30, 0], [.95, .15, .1], [.75, .60, .15]], CH if u < .3 else MX if u < .6 else HP, None, 'flight', 'sail%d' % rk, q=u, cam=.20, roll=.06, rows=[0, .3, .58, .76, .88, .955, 1])
Q.row(H, n_(10), (.12, -.06), (1.86, .64), (-.13, -.345), (1.78, .46), (.020, .030), (.028, .040), wd(.034), MX, None, 'covert', 'gc', arch=(0, .012))
Q.row(H, n_(10), (.20, .04), (1.88, .58), (.02, -.175), (1.86, .46), (.022, .036), (.032, .046), wd(.031), MX, None, 'covert', 'mc')
Q.row(H, n_(9), (.265, .125), (1.82, .54), (.125, -.03), (1.88, .44), (.020, .038), (.034, .048), wd(.027), CH, None, 'covert', 'lc')
Q.row(H, n_(8), (.315, .205), (1.66, .50), (.21, .065), (1.80, .42), (.010, .036), (.034, .048), wd(.025), CH, None, 'covert', 'lc')
Q.row(H, n_(6), (.20, .12), (.58, .06), (-.22, -.38), (.56, .07), (.042, .056), (.046, .054), .027, CH, HP, 'lance', 'scap', roll=.14)
Q.row(H, 5, (.30, .24), (.50, .06), (.10, .04), (.52, .07), (.026, .030), (.050, .056), .025, CH, None, 'covert', 'mant', roll=.12)
for i in range(6):                                                                                    # tail
    a = i / 5; P = [[.004 + .040 * a, .438 - .006 * a, -.47], [.010 + .058 * a, .440 - .010 * a, -.56], [.013 + .078 * a, .436 - .014 * a, -.655 + .045 * a]]; Q.add(P, .021, [.15 * a, 1, 0], {'tail': 1}, None, 'flight', 'tail', q=a, roll=-.06)
if HEARTH:                                                                                            # a swept crown and a mane down the back of the neck
    for i in range(9):
        u = i / 8; x0 = .003 + .026 * u; L_ = (.235 - .110 * u) * rng.uniform(.9, 1.1); lf = .030 - .022 * u
        Q.strand([h(x0, .042 - .012 * u ** 2, .012 - .02 * u), h(x0 * 1.2, .047 + lf * .5 - .012 * u, -.035), h(x0 * 1.35, .046 + lf - .024 * u, -.035 - L_ * .5), h(x0 * 1.5 + .004, .030 + lf * .5 - .05 * u, -.035 - L_)],   .0092 - .002 * u, [[.6 * u, 1, .1], [.6 * u, 1, .1], [.6 * u, 1, -.2], [.6 * u, .8, -.6]], {'head': 1}, None, 'crest', q=u, kind='lance', cam=.2)
    gt = LN.g(np.array([N2]))[0]
    for i in range(26):
        u = i / 25; k = gt * .55 + (gN - gt * .55) * u * .96; m = int(k * 239); c0, t0 = LN.C[m], LN.T[m]; bk = unit(np.cross(t0, [1., 0, 0])); bk = bk if bk[2] < 0 else -bk; r = float(np.interp(u, [0, .5, .8, 1], [.032, .037, .046, .075])); x = [.003, .014, .024][i % 3] * (1 + u); bn = 'neck3' if u < .33 else 'neck2' if u < .66 else 'neck'; p = c0 + bk * r * (.94 - .16 * (i % 3)) + [x, 0, 0]; L_ = .085 + .06 * u
        Q.strand([p, p + t0 * L_ * .4 + bk * .016, p + t0 * L_ + bk * (.020 + .014 * u)], .0135 + .004 * u, bk + [.45 * (i % 3), 0, 0], {bn: 1}, None, 'ruff', q=u, kind='lance', cam=.14)
Q.build([n for n, _, _ in BONES] + ['r_' + n[2:] for n, _, _ in BONES if n.startswith('l_')], (.0095 if not HEARTH else .0058) * (1.7 if PRE else 1), .0065)
top, bot = Blades('quills', Q, 1, 1.0), Blades('under', Q, -1, .30)
def ember(c):                                                                                         # fire along the feathers' edges, dying toward the root; sparks between
    s, a, i = c.fs, np.abs(c.ft), c.fid; P = c.P; on = lambda *n: np.isin(c.grp, n); lit = sst(.12, .62, .5 + .5 * noise(P, 6.5, 3) + .55 * (i - .5)); edge = sst(.74, .99, a) ** 1.4 * sst(.15, .60, s); tip = sst(.86, .995, s) ** 1.3; rim = np.maximum(edge, tip) * (.22 + .78 * lit)
    d1, _, id_ = cells(P * V(1, .7, 1) + 3, 42); sp = sst(.24, .07, d1) * (id_ > .62) * lit; vein = sst(.05, .0, np.abs(np.mod(s * c.fl / .021 - a * 1.4, 1) - .5)) * sst(.35, .95, s) * sst(.2, .6, lit) * .55
    k = on('sail0', 'sail1', 'sail2') * 1. + on('gc', 'mc') * .95 + on('lc', 'scap', 'mant') * .75 + on('sec') * .6 + on('ogc', 'omc') * .95 + on('olc') * .7 + on('osec') * .55 + on('crest') * .8 + on('ruff') * .55 + on('tail') * .5 + on('oprim', 'prim') * .22 + on('ouc') * .4
    return np.clip(np.maximum(np.maximum(rim, vein), sp * .9) * k, 0, 1)
def feather(c):
    c = quill_ctx(c); s, a = c.fs, np.abs(c.ft); on = lambda *n: np.isin(c.grp, n); col = np.tile(C['body'], (len(s), 1)); g_ = .5 + .5 * noise(c.P, 9)
    if HEARTH:
        wh = on('oprim') * 1. + on('osec') * sst(.25, .55, c.fq) + on('prim') * sst(.30, .60, s); col = mix(col, C['shade'], .5 * g_ * (1 - wh)); col = mix(col, C['edge'], sst(.45, .95, a) * .55 * (1 - wh)); col = mix(col, C['prim'], np.clip(wh, 0, 1) * .95); col = mix(col, hexc('#8d8790'), np.clip(wh, 0, 1) * sst(.5, .0, s) * .5)
    else: col = mix(col, C['shade'], .30 * g_ + sst(.45, .0, s) * .4); col = mix(col, C['deep'], sst(.2, .0, s) * .25); col = mix(col, C['edge'], sst(.60, .95, np.maximum(a, s)) * .8)
    shaft = sst(.070, .02, a) * sst(1., .75, s); col = mix(col, mix(col * .72, C['deep'], .3) if not HEARTH else mix(col, C['edge'], .6), shaft * .6); st = swatch('fur2', c.ft * .32 + c.fid * 7, s * c.fl * 2.4 + c.fid * 3); bb = np.sin((s * c.fl / Q.pitch - a * c.fw * 1.5 / Q.pitch) * 2 * pi); col = col * (1 + (.17 if not HEARTH else .40) * (st - .62) + .012 * bb + .06 * (c.fid - .5))[:, None]; col = mix(col, col * (.62 if HEARTH else .86), c.sp * .7)
    if HEARTH: e_ = ember(c); col = mix(col, mix(C['ember'], C['emberl'], sst(.55, 1., e_)), sst(.05, .7, e_))
    if c.under: col = mix(col, C['shade'], .25)
    return col
top.paint = bot.paint = feather
if HEARTH: top.glow = lambda c: ember(c) ** 1.5 * .85; bot.glow = lambda c: ember(c) ** 1.5 * .5
top.veins = bot.veins = lambda c: curse_veins(c.P, 7) * .8
if __name__ == '__main__': Creature(KIND, 'heartisle', 'The Hearth Swan' if HEARTH else 'Swan', BONES, atlas=2048 if HEARTH else 1024, vein=12 if not HEARTH else 10).add(b, q, j, e, g, w, top, bot).bake(OUT, preview=PRE, q=(78, 34, 60, 54) if not HEARTH else (76, 26, 55, 50))
