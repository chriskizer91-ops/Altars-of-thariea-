"""The deer: ONE body under five animals (red deer hind and stag, lake elk cow and bull, the Elder Hart).
Sculpted and baked once, painted three times (coats red, elk, hart), with the stag's mane as a real sculpted ruff that the
game's morph pulls out of the neck (mane 0 = hidden under the skin, 1 = full). Writes common/deer.data.js in the deer format
(creatures2/common/deer.js reads it).   python deer.py body <out> [--preview]"""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import sculptkit as sk
from sculptkit import *
from hairkit import *
OUT = sys.argv[2]; PRE = '--preview' in sys.argv; COATS = ['red', 'elk', 'hart']
HEAD = [0, 1.37, 0.875]                                                                          # deer.js seats the antlers by this bone
BONES = [('root', None, [0, 0, 0]), ('hips', 'root', [0, 1.0, -.40]), ('spine', 'hips', [0, 1.02, 0]), ('chest', 'spine', [0, 1.0, .38]), ('neck0', 'chest', [0, 1.02, .56]), ('neck1', 'neck0', [0, 1.17, .69]), ('head', 'neck1', HEAD), ('jaw', 'head', [0, 1.315, .925]), ('ear_l', 'head', [.047, 1.435, .862]),
         ('tail0', 'hips', [0, .99, -.62]), ('tail1', 'tail0', [0, .955, -.658]), ('tail2', 'tail1', [0, .912, -.675]), ('l_fu', 'chest', [.088, .85, .505]), ('l_fl', 'l_fu', [.095, .64, .425]), ('l_ff', 'l_fl', [.092, .335, .452]), ('l_bu', 'hips', [.10, .92, -.43]), ('l_bl', 'l_bu', [.115, .67, -.275]), ('l_bf', 'l_bl', [.10, .455, -.515])]
class Smooth(Body):
    "more steps along a tube, so no ladder of faint rings shows"
    def tube(s, pts, bone, k=0.02, op='add', side=None, n=None, name=None, flat=2.0):
        P = np.asarray(pts, float); R = P[:, 3:]; l = np.linalg.norm(np.diff(P[:, :3], axis=0), axis=1).sum(); return super().tube(pts, bone, k, op, side, n or int(np.clip(l / max(1e-6, R.min(initial=1, where=R > .002)) * 3.6, 12, 90)), name, flat)
b = Smooth('body', mat='moss', res=.0023 if not PRE else .0042, tris=12000, tex=1.0)
# ---- trunk: a deep chest, a level back, the belly drawn up to the flank
b.tube([[0, .915, .60, .062, .095], [0, .885, .52, .102, .185], [0, .855, .42, .130, .235], [0, .842, .28, .150, .247], [0, .852, .10, .163, .222], [0, .882, -.08, .158, .184], [0, .914, -.25, .142, .160], [0, .928, -.40, .130, .160], [0, .935, -.53, .108, .138], [0, .945, -.615, .062, .085]], [('chest', 0), ('spine', .36), ('hips', .64)], k=.02)
b.ball([0, 1.070, .345], [.040, .050, .17], 'chest', k=.09)                                       # withers
b.ball([0, .80, .545], [.060, .085, .075], 'chest', k=.07)                                        # brisket
b.ball([.050, .865, .585], [.050, .085, .045], 'chest', k=.03)                                    # breast, two muscles
b.ball([.070, 1.02, -.42], [.075, .085, .19], 'hips', k=.07, rot=(.12, 0, 0))                     # croup
b.ball([.100, .855, -.475], [.066, .205, .125], 'hips', k=.05, rot=(-.10, 0, 0))                 # the haunch
b.ball([.076, .865, -.575], [.055, .165, .070], 'hips', k=.035, rot=(-.16, 0, 0))                 # the buttock behind it
b.ball([.118, .785, -.355], [.050, .165, .082], [('hips', 0)], k=.035, rot=(-.42, 0, 0))          # thigh in front, down to the stifle
b.ball([.098, .775, -.235], [.026, .075, .075], 'spine', k=.05)                                   # the fold of the flank
b.ball([.094, .915, .410], [.036, .160, .085], 'chest', k=.085, rot=(-.38, 0, 0))                 # shoulder blade
b.ball([.112, .815, .490], [.040, .085, .066], 'l_fu', k=.030, rot=(.5, 0, 0))                    # point of the shoulder
b.ball([.116, .755, .405], [.040, .105, .072], [('chest', 0)], k=.028, rot=(-.55, 0, 0))          # triceps
b.tube([[.086, .800, -.545, .044, .070], [.098, .700, -.480, .040, .066], [.106, .605, -.445, .029, .046]], [('hips', 0), ('l_bl', .55)], k=.055)      # the hamstring runs down into the gaskin, no lump
# ---- neck: slim, deep at the root, a firm crest and two long throat muscles
NECK = [[0, .905, .445, .100, .185], [0, 1.015, .560, .078, .138], [0, 1.130, .662, .060, .100], [0, 1.240, .748, .050, .080], [0, 1.325, .808, .045, .067], [0, 1.385, .848, .044, .058]]
b.tube(NECK, [('chest', 0), ('neck0', .20), ('neck1', .55), ('head', .94)], k=.075)
b.tube([[0, 1.075, .40, .022, .03], [0, 1.165, .555, .020, .03], [0, 1.275, .670, .018, .026], [0, 1.375, .765, .018, .024], [0, 1.425, .835, .022, .024]], [('chest', 0), ('neck0', .22), ('neck1', .55), ('head', .92)], k=.05)
b.tube([[.052, .90, .600, .028], [.050, 1.04, .690, .022], [.040, 1.17, .775, .018], [.032, 1.275, .840, .014]], [('chest', 0), ('neck0', .12), ('neck1', .5)], k=.04)
b.tube([[0, .95, .665, .018], [0, 1.10, .765, .016], [0, 1.24, .848, .014]], [('neck0', 0), ('neck1', .4)], k=.035)       # windpipe
# ---- head: long and fine; broad at the eyes, a straight nose
H0, H1 = np.array([0, 1.400, .850]), np.array([0, 1.163, 1.122]); HL = float(np.linalg.norm(H1 - H0)); hx = unit(H1 - H0); up = np.cross(hx, [1, 0, 0]); up = up if up[1] > 0 else -up
h = lambda t, u, x=0.: (H0 + hx * t * HL + up * u + np.array([x, 0, 0])).tolist()
b.tube([h(-.03, -.004) + [.041, .046], h(.10, -.002) + [.048, .051], h(.22, -.007) + [.051, .054], h(.34, -.013) + [.049, .056], h(.47, -.017) + [.041, .050], h(.62, -.0155) + [.0335, .043], h(.77, -.013) + [.0295, .0365], h(.90, -.0125) + [.0290, .0325], h(.975, -.0140) + [.0235, .0245]], 'head', k=.035, side=[1, 0, 0])
b.ball(h(.33, -.036, .026), [.024, .044, .062], 'head', k=.030, axis=hx)                          # cheek
b.tube([h(.36, -.004, .046) + [.011], h(.50, -.014, .037) + [.009], h(.64, -.018, .028) + [.007]], 'head', k=.018)       # cheekbone
b.tube([h(.30, .033) + [.030, .012], h(.50, .024) + [.020, .010], h(.72, .0165) + [.0165, .009], h(.90, .012) + [.017, .008]], 'head', k=.018, side=[1, 0, 0])   # flat brow and nose bone
b.ball(h(.300, .026, .046), [.0125, .0125, .034], 'head', k=.020, axis=hx)                          # the bony brow over the eye
b.ball(h(.10, .029, .024), [.019, .019, .028], 'head', k=.02, axis=hx)                            # the two knobs the antlers grow from
EYE = h(.340, .008, .0435)
b.ball(h(.342, .008, .062), [.018, .0165, .0225], 'head', k=.010, op='cut', axis=hx)              # eye socket
b.tube([h(.272, .004, .050) + [.0045], h(.300, .0200, .0550) + [.0062], h(.345, .0228, .0565) + [.0068], h(.395, .0140, .0520) + [.0056], h(.418, .002, .0465) + [.0042]], 'head', k=.006)       # upper lid
b.tube([h(.272, .004, .050) + [.0045], h(.300, -.0070, .0540) + [.0050], h(.345, -.0105, .0550) + [.0053], h(.395, -.0050, .0505) + [.0048], h(.418, .002, .0465) + [.0042]], 'head', k=.006)     # lower lid
b.tube([h(.432, .000, .0480) + [.0036], h(.475, -.006, .0445) + [.0030], h(.505, -.009, .041) + [.0018]], 'head', k=.007, op='cut')      # the tear pit in front of it
b.ball(h(.945, -.004, .0195), [.0115, .016, .020], 'head', k=.012, axis=hx)                        # nostril wing
b.ball(h(.925, -.023, .016), [.016, .014, .032], 'head', k=.014, axis=hx)                         # the full upper lip
b.tube([h(.690, -.0420, .034) + [.0026], h(.80, -.0395, .0320) + [.0030], h(.92, -.0380, .0275) + [.0030], h(.985, -.0365, .013) + [.0028], h(1.0, -.0355, 0) + [.0026]], 'head', k=.006, op='cut')     # the mouth line
b.tube([h(.22, -.060) + [.037, .024], h(.42, -.061) + [.031, .022], h(.62, -.055) + [.024, .017], h(.80, -.050) + [.021, .0130], h(.93, -.0455) + [.0190, .0120], h(.968, -.043) + [.014, .010]], [('head', 0), ('jaw', .22)], k=.020, side=[1, 0, 0])        # lower jaw and chin
NOST = [h(.992, .0060, .0090) + [.0032], h(.977, .0050, .0165) + [.0054], h(.955, .0020, .0245) + [.0048], h(.936, -.0040, .0305) + [.0026]]
b.tube(NOST, 'head', k=.005, op='cut')
# ---- ears: long leaves, cupped, held out to the side
E0, ed = np.array([.040, 1.428, .860]), unit(np.array([.79, .56, -.25])); eo = np.array([.28, -.10, .95]); eo = unit(eo - ed * (eo @ ed)); es = unit(np.cross(eo, ed)); EL = .185
ear = lambda t, o, rs, ru, bow=.012: (E0 + ed * EL * t + eo * (o - bow * np.sin(np.pi * t)) + V(0, 1, 0) * .010 * t * t).tolist() + [rs, ru]
b.tube([ear(-.06, 0, .017, .018), ear(.10, 0, .021, .019), ear(.28, 0, .034, .0185), ear(.50, 0, .0405, .0150), ear(.70, 0, .0355, .0110), ear(.88, 0, .020, .0075), ear(1.0, 0, .0035, .0035)], 'ear_l', k=.016, side=es)
b.tube([ear(.12, .0170, .010, .0140), ear(.28, .0160, .0265, .0240), ear(.50, .0140, .0340, .0200), ear(.70, .0115, .0285, .0140), ear(.84, .0085, .0145, .0085), ear(.93, .0065, .004, .004)], 'ear_l', k=.004, op='cut', side=es)
b.tube([ear(.10, .010, .004, .006), ear(.24, .013, .0045, .006), ear(.40, .004, .003, .004)], 'ear_l', k=.006, side=es)      # the fold inside
# ---- forelegs: a slim forearm, a clear knee, a fine cannon with its cord behind
b.tube([[.100, .78, .455, .046, .072], [.102, .690, .425, .043, .062], [.100, .610, .432, .034, .046], [.097, .500, .443, .0245, .033], [.094, .400, .450, .0195, .0245], [.092, .345, .453, .0230, .0260], [.092, .300, .450, .0195, .0225], [.091, .240, .449, .0140, .0170], [.090, .165, .450, .0140, .0170], [.090, .118, .452, .0195, .0225], [.090, .082, .466, .0165, .0175], [.090, .052, .480, .0200, .0215]], [('l_fu', 0), ('l_fl', .15), ('l_ff', .60)], k=.035)
b.ball([.112, .575, .442], [.020, .075, .026], 'l_fl', k=.022); b.ball([.100, .655, .375], [.017, .030, .018], 'l_fl', k=.022)      # forearm muscle, point of the elbow
b.ball([.092, .348, .470], [.0185, .026, .0125], 'l_ff', k=.012); b.ball([.092, .322, .429], [.0110, .018, .0110], 'l_ff', k=.010)   # knee, front and back
b.tube([[.0915, .310, .430, .0085], [.0905, .220, .4315, .0078], [.090, .135, .4335, .0095]], 'l_ff', k=.007)                       # tendon
b.ball([.090, .114, .433], [.0165, .016, .0125], 'l_ff', k=.012)
# ---- hind legs: stifle, gaskin, a sharp hock with the great tendon standing clear, a long cannon
b.tube([[.108, .840, -.415, .055, .105], [.115, .735, -.330, .046, .088], [.113, .670, -.315, .040, .070], [.108, .595, -.375, .031, .047], [.103, .525, -.452, .0235, .034], [.101, .470, -.503, .0235, .0285], [.100, .420, -.513, .0205, .0270], [.099, .350, -.503, .0155, .0205], [.098, .250, -.490, .0145, .0185], [.097, .165, -.480, .0150, .0190], [.097, .118, -.474, .0200, .0235], [.097, .082, -.460, .0170, .0180], [.097, .052, -.446, .0205, .0220]], [('l_bu', 0), ('l_bl', .19), ('l_bf', .52)], k=.040)
b.ball([.118, .690, -.262], [.030, .042, .030], 'l_bl', k=.030)                                    # stifle
b.ball([.114, .640, -.385], [.026, .075, .036], 'l_bl', k=.028, rot=(.85, 0, 0))                   # the calf
b.tube([[.108, .660, -.428, .0170], [.104, .585, -.480, .0125], [.101, .520, -.528, .0105], [.100, .478, -.549, .0125]], [('l_bl', 0), ('l_bf', .74)], k=.016)       # the great tendon
b.ball([.100, .476, -.547], [.0125, .022, .0135], 'l_bf', k=.012)                                  # point of the hock
b.tube([[.100, .455, -.540, .0100], [.0985, .330, -.522, .0082], [.0975, .220, -.508, .0080], [.097, .135, -.497, .0098]], 'l_bf', k=.007)
b.ball([.097, .114, -.494], [.0170, .016, .0125], 'l_bf', k=.012); b.ball([.108, .452, -.498], [.012, .028, .018], 'l_bf', k=.014)
# ---- tail: short, hanging over the pale rump
b.tube([[0, 1.005, -.585, .026, .030], [0, .985, -.640, .027, .020], [0, .940, -.675, .029, .017], [0, .885, -.690, .025, .014], [0, .835, -.690, .009, .007]], [('hips', 0), ('tail0', .22), ('tail1', .5), ('tail2', .78)], k=.014, side=[1, 0, 0])
def zones(P):
    "where the coat is long: throat and breast, belly line, the rump and the back of the thighs, the tail"
    x, y, z = np.abs(P[:, 0]), P[:, 1], P[:, 2]; hd = np.maximum(sst(.84, .92, z) * sst(1.10, 1.16, y), sst(1.40, 1.44, y)); q = z - .55 - (y - .85) * .74                # q: ahead of the middle of the neck
    neck = sst(.40, .60, z) * sst(.84, 1.0, y) * (1 - hd); throat = sst(-.03, .04, q) * sst(.70, .80, y) * (1 - hd); breast = sst(.44, .56, z) * sst(.98, .86, y) * sst(.68, .74, y); belly = sst(.75, .68, y) * sst(.56, .63, y) * sst(-.32, -.18, z) * sst(.50, .36, z); rear = sst(-.49, -.58, z) * sst(.62, .74, y); tail = sst(-.645, -.67, z) * sst(.04, .03, x) * sst(1.03, .99, y); return dict(hd=hd, neck=neck, throat=throat, breast=breast, belly=belly, rear=rear, tail=tail, leg=sst(.66, .50, y))
def SHAG(P): r = zones(P); return np.clip(np.maximum.reduce([r['throat'], .8 * r['breast'], .6 * r['belly'], .55 * r['rear'], .4 * r['neck']]), 0, 1) * (1 - r['leg'])
ribs = lambda P: np.sin((P[:, 2] + .25 * P[:, 1]) * 105) * sst(-.22, -.05, P[:, 2]) * sst(.34, .18, P[:, 2]) * sst(.70, .78, P[:, 1]) * sst(1.03, .93, P[:, 1])
b.shape_noise = lambda P: 0.00018 * ribs(P) + .0022 * fbm(P, 11, 3, 3) * sst(.3, .6, P[:, 1]) + .0018 * noise(P * V(1, .25, .6), 30) * sst(.72, .9, P[:, 1]) * sst(-.62, -.3, P[:, 2]) * sst(.5, .3, P[:, 2]) + SHAG(P) * (.0030 * noise(P * V(1, .30, .8), 42, 5) + .0020 * noise(P * V(1, .35, 1), 85, 6))
hd_ = lambda P: sst(.84, .92, P[:, 2]) * sst(1.10, 1.16, P[:, 1])
b.keep = lambda v: np.maximum(np.maximum(hd_(v) * .80, sst(1.40, 1.45, v[:, 1]) * .8), .40 * sst(.60, .45, v[:, 1]))
def flow(P, N):                                                                                  # the lie of the coat
    d = np.tile(V(0, -.40, -1), (len(P), 1)); leg = sst(.80, .62, P[:, 1]); d = mix(d, V(0, -1, -.12), leg); hd = hd_(P); nk = sst(.46, .66, P[:, 2]) * sst(.86, 1.02, P[:, 1]) * (1 - hd)
    d = mix(d, V(0, -1, -.25), nk); d = mix(d, -hx.astype(F), hd); e = (np.abs(P[:, 0]) > .055) & (P[:, 1] > 1.41); d[e] = ed * np.stack([np.sign(P[e, 0]), 0 * P[e, 0] + 1, 0 * P[e, 0] + 1], 1); return d + .18 * np.stack([noise(P, 5, i) for i in range(3)], 1)
def earz(P): return sst(1.40, 1.44, P[:, 1]) * sst(.05, .07, np.abs(P[:, 0]))
def hscale(P): r = zones(P); return (1.0 + .55 * r['neck'] + .45 * r['throat'] + .5 * r['breast'] + .4 * r['belly'] + .45 * r['rear'] + .3 * r['tail']) * (1 - .42 * r['hd']) * (1 - .34 * r['leg'] * (1 - r['hd'])) * (1 + .15 * noise(P, 6, 3))
def hamount(P): r = zones(P); return (1 - .45 * r['hd'] * sst(1.0, 1.1, P[:, 1])) * (1 - .25 * r['leg']) * (1 + .35 * SHAG(P)) * (1 - .4 * earz(P))
hair = Hair(flow, hscale, w=(.0024, .0056, .0140), r=(13, 10, 7), depth=(.00050, .00050, .00050), amount=hamount, seed=2)
def lsize(P): S = SHAG(P); r = zones(P); return .034 + .042 * S + .012 * r['tail'], .0085 + .0045 * S
def lheight(P): return .0011 * SHAG(P) + .0001
def tsize(P):
    r = zones(P); L = .022 + .021 * r['throat'] + .024 * r['breast'] + .024 * r['belly'] + .019 * r['rear'] + .016 * r['tail'] + .010 * r['neck']; return L * (1 - .50 * r['hd']), .0088 * (1 - .4 * r['hd'])
def tuft(P):
    x, y, z = np.abs(P[:, 0]), P[:, 1], P[:, 2]; r = zones(P); N = b.normal(P); mid = sst(.075, .02, x); up_ = N[:, 1]; thr = r['throat'] * sst(.0, .45, N[:, 2] - .4 * up_)
    ridge = sst(.72, .97, up_) * mid * sst(.92, 1.0, y) * (1 - r['hd']); crest = r['neck'] * sst(-.1, -.5, N[:, 2]) * mid; belly = r['belly'] * sst(-.35, -.8, up_); back = sst(-.50, -.60, z) * sst(.60, .68, y) * sst(-.25, -.75, N[:, 2]); hock = sst(.43, .47, y) * sst(.60, .52, y) * sst(-.50, -.53, z) * sst(-.2, -.7, N[:, 2]); fet = sst(.150, .125, y) * sst(.085, .10, y) * sst(.0, -.5, N[:, 2])
    shin = r['leg'] * sst(-.3, -.8, N[:, 2]) * sst(.16, .22, y) ; cheek = sst(1.10, 1.17, y) * sst(.84, .90, z) * sst(-.35, -.8, up_) * sst(.95, .88, z); ear = earz(P) * sst(.07, .10, x)
    ch = 2.2 * thr + 1.2 * r['breast'] * sst(-.2, .3, N[:, 2]) + 2.0 * belly + 1.7 * back + .8 * r['tail'] + .50 * ridge + .7 * crest + .9 * hock + 1.6 * fet + .30 * shin + .5 * cheek + .25 * ear + .10 * SHAG(P) + .035 * (1 - r['hd']) * (1 - r['leg'])
    return ch, 1.0 + .25 * thr, .20 + .20 * thr + .26 * belly + .16 * back + .20 * fet + .1 * hock
b.detail = lambda P, N: hair.relief(P, N) + .0016                                                 # (the constant keeps the kit's own shading of hollows gentle)
b.coats = [Coat(flow, lsize, height=lheight, cover=2.6, fray=.8, seed=3, where=lambda P: SHAG(P) ** .5, curl=.14), Coat(flow, tsize, height=0., cover=.55, seed=5, curl=.12, tufts=430, tuft=tuft)]
sk._tufts = spikes(wide=.36); spikes.px = 1.3 / (2048 if not PRE else 1024)
b.wmat = None
# ---- colours: the three coats the old deer wore, laid out as on the living animals
C_ = dict(red=dict(back='#583826', side='#765039', belly='#a88f70', leg='#5f4330', lo='#3f2e23', neck='#6b4733', face='#7a5f49', muz='#3a2c24', rump='#dcc79e', edge='#41291b', tail='#96704e', ear='#e2d6c2', chin='#ddd0b8', ring='#c9b79a', hoof='#221c19'),
          elk=dict(back='#a08259', side='#b99c72', belly='#4a3826', leg='#3f2d1f', lo='#2d2119', neck='#48321f', face='#54402d', muz='#231a14', rump='#e6d7b0', edge='#38281a', tail='#ddcca2', ear='#d4c8b0', chin='#8a7458', ring='#7a6248', hoof='#1c1715'),
          hart=dict(back='#858374', side='#a5a293', belly='#84816f', leg='#6b695c', lo='#4a483f', neck='#9d9a8a', face='#bdb8a8', muz='#4a4740', rump='#e2decb', edge='#66655a', tail='#dcd8c4', ear='#e0d9c6', chin='#d6d2c2', ring='#5a574e', hoof='#2e2b26'))
CO = {k: {a: hexc(q) for a, q in v.items()} for k, v in C_.items()}
MOSS, MOSSD, LICH = hexc('#66803f'), hexc('#3d4f28'), hexc('#c3c69a')
def coat_paint(c, K, mane=False):
    C = CO[K]; elk, hart, red = K == 'elk', K == 'hart', K == 'red'; x, y, z, up_ = c.ax, c.y, c.z, c.N[:, 1]; g = c.g; g2 = c.g2; Q = np.stack([x, y, z], 1)
    col = mix(C['side'], C['back'], sst(.05, .95, up_ + .25 * g)); col = mix(col, C['belly'] * (1 if elk else 1.10), sst(.10, -.62, up_ + .15 * g) * sst(.60, .66, y) * (.95 if not elk else .8))
    nk = sst(-.08, .13, z - .50 + .45 * (y - 1.0) + .09 * g); col = mix(col, C['neck'] * (1.28 if mane and not hart else 1), nk)                       # the neck, down to the brisket
    if red: col = mix(col, C['back'] * .72, sst(.035, .010, x) * sst(.6, .92, up_) * (z < .80) * (z > -.6) * .75)                       # the dark line down the back
    if red: sp1, sp2, sp3 = cells(np.stack([x * 1.0, (y - .9) * 1.0, z], 1) * V(1, 1, .82), 15, 5); col = mix(col, C['rump'], sst(.32, .20, sp1 + .05 * g2) * (sp3 > .30) * sst(.030, .050, x) * sst(.82, .90, y) * sst(.0, .35, up_) * sst(.42, .30, z) * sst(-.50, -.42, z) * .30)       # the last of the fawn's spots, in rows beside the spine
    lg = sst(.76, .52, y + .05 * g); inner = sst(.1, .7, -c.N[:, 0] * np.sign(c.x)); col = mix(col, C['leg'], lg); col = mix(col, C['lo'], sst(.42, .20, y + .02 * g) * .85); col = mix(col, C['belly'] if not elk else C['side'], inner * sst(.16, .40, y) * sst(.90, .76, y) * .70)
    if not elk: col = mix(col, C['lo'], sst(.2, .9, c.N[:, 2]) * sst(.60, .35, y) * .35)                                              # darker down the shins
    # the rump patch round the tail, with its dark edge
    rz = -.555 if not elk else -.500; ry = .765 if not elk else .725; e = z + .030 * g + .16 * np.maximum(0, x - .055); top = y + .02 * g; a = sst(rz + .012, rz - .022, e) * sst(ry, ry + .05, top) * sst(1.065, 1.025, top); a = a * sst(.125 + .035 * elk, .095 + .035 * elk, x + .25 * np.maximum(0, .86 - y) + .25 * np.maximum(0, y - .98)); edge = sst(rz + .085, rz + .015, e) * sst(ry - .06, ry + .02, top) * sst(1.10, 1.03, top) * (1 - a)
    if not mane:
        col = mix(col, C['edge'], edge * (.34 if elk else .55 if red else .35)); col = mix(col, C['rump'], a)
        tl = sst(-.645, -.665, z) * sst(.035, .025, x) * sst(1.02, .98, y); col = mix(col, C['tail'], tl); 
        if red: col = mix(col, C['back'] * .8, tl * sst(-.2, -.7, c.N[:, 2]) * sst(.012, .003, x) * .7)
    # face
    hd = hd_(Q); t = (Q - H0) @ hx / HL; u = (Q - H0) @ up
    if not mane:
        col = mix(col, C['face'], hd * sst(.0, .25, t)); col = mix(col, mix(C['face'], C['back'], .65), hd * sst(.020, .008, x + .3 * np.maximum(0, .02 - u)) * sst(.25, .45, t) * sst(.93, .80, t) * (u > -.01) * .55)       # the darker nose bridge
        col = mix(col, C['face'] * 1.12, hd * sst(.0, .5, -u * 40) * .35)
        col = mix(col, C['chin'], hd * sst(.70, .86, t) * sst(-.030, -.042, u) * .95); col = mix(col, C['chin'], hd * sst(.86, .92, t) * sst(1.02, .97, t) * sst(.002, -.010, u) * sst(.012, .022, x) * .55)       # white chin, the pale band behind the nose
        col = mix(col, C['muz'], hd * sst(.80, .93, t) * sst(-.012, .006, u) * .85)
        ey = V(*h(.342, .008, .055)); d = np.linalg.norm((Q - ey), axis=1); col = mix(col, C['ring'], sst(.036, .028, d) * hd * (.30 if elk else .38)); col = mix(col, hexc('#120d0a'), sst(.0245, .0205, d) * hd)          # the pale ring, the black lids
        tr = np.min([np.linalg.norm(Q - V(*h(.428 + .07 * a_, .001 - .009 * a_, .049 - .007 * a_)), axis=1) for a_ in np.linspace(0, 1, 9)], 0); col = mix(col, hexc('#1a1210'), sst(.0065, .0025, tr) * .75)
        mo = np.abs(u + .0385) ; col = mix(col, hexc('#1c1412'), sst(.0040, .0015, mo) * sst(.68, .74, t) * hd * .8)
        nn = np.min([np.linalg.norm(Q - V(*p[:3]), axis=1) for p in NOST], 0); col = mix(col, hexc('#100c0b'), sst(.013, .0075, nn))
        q = Q - E0; et = (q @ ed) / EL; eu = q @ eo; ev = q @ es; er = (y > 1.40) * (x > .05) * sst(.06, .16, et); nIn = (np.stack([c.N[:, 0] * np.sign(c.x), c.N[:, 1], c.N[:, 2]], 1) @ eo); inn = sst(-.05, .45, nIn) * er
        col = mix(col, mix(C['face'], C['neck'], .5) * (.95 if not hart else 1), er * (1 - inn) * .8); col = mix(col, C['ear'], inn * .92); col = mix(col, mix(hexc('#8d6a5a'), C['ear'], .35), inn * sst(.020, .004, np.abs(ev)) * sst(.7, .2, et) * .6)
        wd = np.interp(et, [0, .1, .28, .5, .7, .88, 1], [.02, .021, .034, .0405, .0355, .020, .004]); rim = np.maximum(sst(.80, .97, np.abs(ev) / wd) * sst(.15, .3, et), sst(.86, .98, et)) * er; col = mix(col, hexc('#241a15') if not hart else hexc('#4a473e'), rim * .75)
        for q_ in (.35, -.35): col = mix(col, C['ear'] * .62, inn * sst(.0035, .001, np.abs(ev - q_ * wd)) * sst(.25, .4, et) * .35)
        dw = sst(.055, .035, y); col = mix(col, C['lo'] * .7, dw)
    if hart:                                                                                      # old silver: moss along the back and neck, lichen on the flanks
        top_ = sst(.22, .80, up_ + .55 * c.g3) * sst(.72, .9, y) * (1 - hd * .75) * (1 - a); m = np.clip(top_ + (.55 * nk * sst(-.1, .5, c.g3) if not mane else .75 * sst(-.35, .45, c.g3)), 0, 1); mc = mix(MOSSD, MOSS, sst(-.5, .6, c.g4)); col = mix(col, mc, m * .86)
        d1, d2, w = c.cl; li = sst(.42, .30, d1 + .22 * c.g4) * (w > .45) * sst(.45, .65, y) * (1 - hd) * sst(.75, .35, up_); col = mix(col, LICH * (.85 + .2 * sst(.30, .36, d1))[:, None], li * .55)
        col = mix(col, C['back'] * .72, sst(.25, .7, g) * .25)
    # the hairs: light and dark by hair, lock and clump, grey guard hairs, the under-wool in the partings, Chris's brush strokes in every lock
    fr, md, cl_ = c.lay; pale = sst(.52, .78, col.mean(1)); soft = (1 - .45 * hd) * (1 - .45 * pale) * (1 - .45 * earz(c.P)); lk = c.hair * (0 if not mane else 1) + (0 if mane else c.hair * c.shag)
    st = swatch('fur3' if not mane else 'fur4', c.t * .35 + c.id * 7, c.s * .8 + c.id * 3) - .62
    guard = mix(col, np.array([.62, .57, .50], F) * (.55 + .75 * float(C['side'].mean())), .55); col = mix(col, guard, sst(.55, 1.9, fr + .25 * md) * .34 * soft * (1 - .6 * lg))
    col = mix(col, mix(C['back'] * .55 if not elk else col * .55, col * .62, pale), sst(.7, 2.1, -(fr + .30 * md)) * .24 * soft)
    nap = noise(c.P * V(1, .7, .45), 9, 12) * .5 + noise(c.P * V(1, .6, .5), 21, 13) * .5
    col = shade(col, c.lay, (.105 * soft, .030 * soft, .018 * soft)) * (1 + .09 * nap * soft + .10 * g + lk * (1 if mane else .55) * (.30 * st + .22 * (c.s - .45) + .16 * (c.id - .5)))[:, None]
    return np.clip(col, .05, .94)
def ctx(c):
    c.g = fbm(c.P, 6, 4, 2); c.g2 = noise(c.P, 34); c.g3 = fbm(c.P, 5, 4, 9); c.g4 = fbm(c.P, 26, 3, 4); c.lay = hair.layers(c.P, c.N)[0] if c.body is not mn else mhair.layers(c.P, c.N)[0]; c.shag = SHAG(c.P); c.cl = cells(c.P + .012 * np.stack([noise(c.P, 22, i) for i in range(3)], 1), 13)
# the kit bakes one painting: keep the pixels, and lay the other two coats (and the mane mask) down beside it
LAY = {}; STATE = dict(part=-1)
_r0, _o0 = sk._raster, sk._open
def raster(uvs, idx, W, H): r = _r0(uvs, idx, W, H); STATE['part'] += 1; STATE['px'] = r[0]; STATE['WH'] = (W, H); return r
def opened(Q, N, bodies, diag, **k): return _o0(Q, N, bodies if parts[STATE['part']] is mn else [x for x in bodies if x is not mn], diag, **k)      # the hidden mane must not darken the hind's neck
sk._raster, sk._open = raster, opened
def lay(k, col):
    W, H = STATE['WH']; px = STATE['px']; a = LAY.setdefault(k, np.zeros((H, W, 3) if col.ndim == 2 else (H, W), F)); a[px[:, 1], px[:, 0]] = np.clip(col, 0, 1)
def three(f, mask=None):
    def p(c):
        for K in COATS: lay(K, np.broadcast_to(np.asarray(f(c, K), F), (len(c.P), 3)))
        lay('mane', np.zeros(len(c.P), F) if mask is None else np.broadcast_to(np.asarray(mask(c), F), len(c.P))); return np.zeros((len(c.P), 3), F)
    return p
def body_paint(c, K):
    if K == 'red': ctx(c)
    return coat_paint(c, K)
def nmask(c): return sst(.0, .17, c.z - .53 + .42 * (c.y - 1.0)) * (1 - hd_(np.stack([c.ax, c.y, c.z], 1))) * sst(1.44, 1.36, c.y) * sst(.70, .82, c.y) * .9
b.paint = three(body_paint, nmask)
# ---- eyes: large, dark, set to the side
e = Body('eye', mat='eye', res=.0011, tris=560, tex=5.0); e.ball(EYE, .0198, 'head'); e.veins = False
def eyep(c, K):
    d = unit(np.stack([c.ax, c.y, c.z], 1) - V(*EYE)); o = unit(V(.93, .16, .33)); s_ = unit(np.cross(V(0, 1, 0), o)); s_ = unit(s_ - .25 * V(0, 1, 0)); a, u = d @ s_, d @ np.cross(o, s_); r = np.sqrt((a / 1.7) ** 2 + u ** 2 * 1.7); ir = hexc(dict(red='#4a2a14', elk='#3d2412', hart='#a8772a')[K]); col = mix(ir * (.75 + .5 * noise(np.stack([np.arctan2(u, a) * 6, r * 3, a * 0], 1), 2))[:, None], hexc('#060404'), sst(.36, .28, r)); return mix(col, hexc('#0c0807'), sst(.55, .72, np.sqrt(a * a + u * u)))
e.paint = three(eyep)
# ---- nose: a bare wet pad between and round the nostrils
n = Body('nose', mat='wet', res=.0011, tris=420, tex=3.0); n.veins = False
n.tube([h(.930, .0090) + [.0140, .0075], h(.970, .0035) + [.0215, .0130], h(.996, -.0080) + [.0170, .0150], h(1.0, -.0240) + [.0095, .0085]], 'head', k=.004, side=[1, 0, 0]); n.ball(h(.957, .0030, .0175), [.0110, .0115, .0155], 'head', k=.008, axis=hx); n.tube(NOST, 'head', k=.004, op='cut'); n.tube([h(1.03, .006) + [.0012], h(1.022, -.012) + [.0014], h(1.012, -.030) + [.0012]], 'head', k=.003, op='cut')
n.detail = lambda P, N: .00035 * sst(.0, .5, cells(P, 620)[1] - cells(P, 620)[0])
n.paint = three(lambda c, K: mix(hexc('#1b1513'), hexc('#453a36'), .45 * sst(.1, .5, c.N[:, 1]) + .25 * noise(c.P, 300)))
# ---- hooves: two toes each, and the little claws behind
f = Body('hoof', mat='horn', res=.0017 if not PRE else .0024, tris=1600, tex=.8); f.veins = lambda c: curse_veins(c.P, 9) * .5
for x, z in ((.090, .482), (.097, -.444)):
    bn = 'l_ff' if z > 0 else 'l_bf'
    for s in (1, -1):
        f.tube([[x + s * .0110, .056, z - .014, .0125, .0185], [x + s * .0125, .036, z - .002, .0135, .0235], [x + s * .0130, .015, z + .012, .0135, .0255], [x + s * .0110, .006, z + .030, .0095, .0180], [x + s * .0080, .004, z + .050, .0045, .0065]], bn, k=.004, side=[1, 0, 0])
        f.ball([x + s * .0150, .085, z - .046], [.0065, .0125, .0070], bn, k=.002, rot=(.45, 0, 0))
    f.ball([x, -.03, z], [.2, .0305, .2], None, op='cut', k=.002); f.tube([[x, .060, z + .02, .0016, .02], [x, .012, z + .02, .0022, .05]], None, op='cut', k=.002, side=[1, 0, 0])
f.detail = lambda P, N: .0004 * np.sin(P[:, 1] * 1100 + 3 * noise(P, 30)); f.paint = three(lambda c, K: CO[K]['hoof'] * (1.1 + .3 * noise(c.P * V(1, .15, 1), 110) + .5 * sst(.02, .055, c.y) * noise(c.P, 40))[:, None])
# ---- the mane: a sculpted ruff of hanging locks round the neck, longest under the throat. The morph brings it out of the skin
mn = Body('mane', mat='moss', res=.0030 if not PRE else .0046, tris=3300, tex=.9, sym=False); rng = np.random.default_rng(4); Nk = spline(NECK, 60)
up_n = lambda i: unit(np.cross(unit(Nk[min(59, i + 1), :3] - Nk[max(0, i - 1), :3]), [1., 0, 0])) * -1                                 # toward the throat (forward and down)
mn.tube([[*(Nk[i, :3] + up_n(i) * (.012 + .016 * np.sin(np.pi * q))), Nk[i, 3] + .015, Nk[i, 4] + .016] for i, q in ((8, 0), (16, .25), (26, .5), (38, .75), (48, .9), (53, 1))], 'chest', k=.01, side=[1, 0, 0])
for i in range(560 if not PRE else 330):
    q = rng.random() ** .85; a = rng.normal(0, 1.55); a = a if abs(a) < 3 else rng.uniform(-1.6, 1.6); j = int(6 + 47 * q); T_ = unit(Nk[min(59, j + 1), :3] - Nk[max(0, j - 1), :3]); th = up_n(j); s = np.array([1., 0, 0]); dr = th * np.cos(a) + s * np.sin(a); thr = .5 + .5 * np.cos(a)
    r = np.sqrt((Nk[j, 3] * np.sin(a)) ** 2 + (Nk[j, 4] * np.cos(a)) ** 2); dn = np.array([0, -1., 0]) * .85 - T_ * .45; L = (.060 + .150 * thr ** 1.5 * np.sin(np.pi * min(1, .28 + .75 * (1 - q)))) * (.8 + .45 * rng.random()); w = .0070 + .0050 * rng.random(); p0 = Nk[j, :3] + dr * (r - .013) - dn * .012
    p1 = p0 + dr * (.017 + .026 * thr) + dn * L * .25; p2 = p1 + dn * L * .42 + dr * .008 * thr + rng.normal(0, .004, 3); p3 = p2 + dn * L * .40 + rng.normal(0, .009, 3) - dr * .006
    mn.tube([[*p0, w * .34, w * .28], [*p1, w * .92, w * .58], [*p2, w * 1.0, w * .6], [*p3, .0016, .0014]], 'chest', k=.007, side=np.cross(dr, dn))
mflow = lambda P, N: np.tile(V(0, -1, -.22), (len(P), 1)) + .35 * np.stack([noise(P, 7, i + 3) for i in range(3)], 1)
mhair = Hair(mflow, lambda P: np.full(len(P), 1.5), w=(.0026, .0056, .0140), r=(16, 13, 8), depth=(.0006, .0007, .0009), seed=9); mn.detail = lambda P, N: mhair.relief(P, N) + .0020
def mtuft(P): N = mn.normal(P); fr_ = sst(-.2, .7, N[:, 2]) ; return (.07 + 1.1 * fr_) * sst(1.40, 1.30, P[:, 1]) * sst(.0, .10, P[:, 2] - .47 + .42 * (P[:, 1] - 1.0)), 1.0 + .35 * fr_, .12 + .20 * fr_
mn.coats = [Coat(mflow, lambda P: (.062, .0095), height=.0010, cover=2.4, fray=1.0, seed=8), Coat(mflow, lambda P: (.068, .0100), height=0., cover=1.2, seed=9, tufts=240, tuft=mtuft)]
mn.paint = three(lambda c, K: (ctx(c) if K == 'red' else None, coat_paint(c, K, True))[1] * (.80 + .28 * c.s)[:, None], lambda c: .15 + .85 * sst(-.02, .17, c.z - .53 + .42 * (c.y - 1.0) + .03 * noise(c.P, 30)))
class Deer(Creature):
    def _hide(s, P, N, U, W, I):
        A = Nk[cKDTree(Nk[:, :3]).query(P)[1], :3].astype(F); dv = P - A; rr = np.linalg.norm(dv, axis=1); dv = dv / np.maximum(rr, 1e-6)[:, None]; rs = np.full(len(P), .30, F); done = np.zeros(len(P), bool)          # out from the middle of the neck to its skin
        for q_ in np.arange(.02, .30, .0015): o_ = (b.sdf(A + dv * q_) > 0) & ~done; rs[o_] = q_; done |= o_
        hh = rr - rs; P = P - dv * (.008 * sst(.009, .002, hh))[:, None]; sp = A + dv * rs[:, None]; base = A + dv * np.minimum(rs - .011, rr)[:, None]; W = body_w(sp, [x[0] for x in s.bones]); return (base.astype(F), N, U, W, I), (P - base).astype(F)
    def _write(s, out, G, alb, nx, ny, ao, ve, gl, hiT, AW, AH, q):
        sk_i = [k for k in range(len(G)) if parts[k] is mn][0]; m, L = G[sk_i]; new, Ds = [], []
        for P, N, U, W, I in L: r_ = s._hide(P, N, U, W, I); new.append(r_[0]); Ds.append(r_[1])
        G[sk_i] = (m, new); s._mane = np.concatenate(Ds)
        for k, a in LAY.items(): j_ = LAYFILL(AH, AW); a[...] = a[j_[0], j_[1]]
        s._out = {}
        super()._write(out, G, LAY['red'], nx, ny, ao, ve, gl, hiT, AW, AH, q)
        txt = open(out).read(); d_ = json.loads(txt.partition('export default ')[2].strip().rstrip(';')); wp = lambda a, ql, mode, half=False: (lambda im, bf: (im.resize((im.width // 2, im.height // 2), Image.LANCZOS) if half else im).save(bf, 'WEBP', quality=ql, method=6) or 'data:image/webp;base64,' + base64.b64encode(bf.getvalue()).decode())(Image.fromarray(np.clip(a * 255 + .5, 0, 255).astype(np.uint8), mode), io.BytesIO())
        meta = d_['meta']; meta.update(key='deer', region='common', name='Deer body', coats=COATS, glow=False)
        # where the mane's vertices landed in the file (parts are written material by material)
        order = []; [order.append(g[0]) for g in G if g[0] not in order]; off = 0; hit = None
        for mm in order:
            for k, g in enumerate(G):
                if g[0] != mm: continue
                for q_, l in enumerate(g[1]):
                    if k == sk_i and q_ == 0: hit = off
                    off += len(l[0])
        D = s._mane; sc = float(np.abs(D).max()) / 127; i8 = np.round(D / sc).astype(np.int8); meta['morph'] = dict(scale=sc, max=float(np.linalg.norm(D, axis=1).max()))
        o = dict(meta=meta, coats={K: wp(LAY[K], q[0], 'RGB') for K in COATS}, nx=d_['nx'], ny=d_['ny'], ao=d_['ao'], vein=d_['vein'], mane=wp(LAY['mane'][::-1], 70, 'L', True)); o.update({k: d_[k] for k in ('pos', 'nrm', 'uv', 'ji', 'jw', 'idx')}); o['morph'] = dict(off=hit, n=len(D), scale=sc, d=base64.b64encode(i8.tobytes()).decode())
        js = f"// Made by tools/models/creatures/deer.py (sculptkit). Do not edit by hand.\n// The deer body: game model {meta['tris']:,} triangles, baked from a {meta['hiTris']:,}-triangle source model; coats {', '.join(COATS)}.\nexport default " + json.dumps(o, separators=(',', ':')) + ";\n"
        open(out, 'w').write(js); log('deer', '%.2f MB' % (len(js) / 1e6), meta['tris'], 'triangles', 'source', meta['hiTris'], 'mane', hit, len(D), {k: round(len(v) / 1e6, 2) for k, v in {**o['coats'], 'nx': o['nx'], 'ny': o['ny'], 'ao': o['ao'], 'vein': o['vein']}.items()})
def LAYFILL(H, W):
    if 'j' not in STATE: STATE['j'] = ndi.distance_transform_edt(~STATE['cov'], return_distances=False, return_indices=True)
    return STATE['j']
_f0 = sk._fill
def fill(cov, A): STATE['cov'] = cov; return _f0(cov, A)
sk._fill = fill
# ---- skinning: the kit's own, but the long neck bends as one curve from the withers to the poll
NX = Nk[:, :3]
def body_w(P, names):
    W = b.weights(P, names=names); ix = {n_: i for i, n_ in enumerate(names)}; ch = [ix[k] for k in ('chest', 'neck0', 'neck1', 'head')]; tot = W[:, ch].sum(1)
    Q = P.astype(float) * [0, 1, 1]; s = np.array((Q - NX[0]) @ unit(NX[-1] - NX[0])) / np.linalg.norm(NX[-1] - NX[0])                   # 0 at the withers, 1 at the poll
    n0, n1, hd = sst(-.08, .44, s), sst(.38, .78, s), sst(.84, 1.02, s); nw = np.stack([1 - n0, n0 * (1 - n1), n1 * (1 - hd), hd], 1); r = sst(.36, .50, P[:, 2]) * sst(.68, .84, P[:, 1]) * (np.abs(P[:, 0]) < .16)
    hd2 = np.maximum(hd_(P), sst(1.40, 1.44, P[:, 1])); hd2 = hd2[:, None]; r = r[:, None]; nw = nw * (1 - hd2) + np.array([0, 0, 0, 1.]) * hd2; W[:, ch] = W[:, ch] * (1 - r) + nw * tot[:, None] * r; return W / np.maximum(W.sum(1, keepdims=True), 1e-9)
b.wmat = body_w
parts = [b, e, n, f, mn]
if __name__ == '__main__': Deer('deer', 'common', 'Deer body', BONES, atlas=2048, vein=8).add(*parts).bake(OUT, preview=PRE, q=(56, 30, 50, 45))
