"The wild horse of Harvest Downs, the Chalk Mare and the Heartisle's pony: one body, three coats."
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from sculptkit import *
KIND = sys.argv[1] if len(sys.argv) > 1 else 'horse'; OUT = sys.argv[2]; PRE = '--preview' in sys.argv
mare, pony = KIND == 'chalkmare', KIND == 'pony'
BONES = [('root', None, [0, 0, 0]), ('hips', 'root', [0, 1.16, -0.5]), ('spine', 'hips', [0, 1.1, -0.01]), ('chest', 'spine', [0, 1.12, 0.42]), ('neck0', 'chest', [0, 1.24, 0.62]), ('neck1', 'neck0', [0, 1.5, 0.82]), ('head', 'neck1', [0, 1.8, 1.02]), ('jaw', 'head', [0, 1.66, 1.1]), ('ear_l', 'head', [0.06, 1.88, 1.02]),
         ('tail0', 'hips', [0, 1.33, -0.8]), ('tail1', 'tail0', [0, 1.16, -0.9]), ('tail2', 'tail1', [0, 0.94, -0.93]), ('l_fu', 'chest', [0.13, 1.02, 0.6]), ('l_fl', 'l_fu', [0.145, 0.85, 0.46]), ('l_ff', 'l_fl', [0.14, 0.47, 0.49]), ('l_bu', 'hips', [0.12, 1.1, -0.5]), ('l_bl', 'l_bu', [0.155, 0.87, -0.3]), ('l_bf', 'l_bl', [0.145, 0.52, -0.66])]
b = Body('body', res=0.0052 if not PRE else 0.009, tris=11000, tex=1.0)
# trunk: ribcage, belly, loin and croup, one long form
b.tube([[0, 1.10, 0.66, .12, .20], [0, 1.115, 0.52, .19, .29], [0, 1.12, 0.34, .225, .315], [0, 1.10, 0.10, .255, .30], [0, 1.09, -0.15, .265, .285], [0, 1.11, -0.38, .25, .27], [0, 1.13, -0.58, .225, .245], [0, 1.13, -0.74, .15, .185]], [('chest', 0), ('spine', .38), ('hips', .66)], k=.02)
b.ball([0, 1.40, .34], [.055, .075, .20], 'chest', k=.09)                                   # withers
b.ball([0, .97, .58], [.13, .13, .13], 'chest', k=.09); b.ball([.070, 1.04, .675], [.072, .125, .060], 'chest', k=.035)     # breast, two muscles
b.ball([.115, 1.24, -.55], [.13, .14, .24], 'hips', k=.08, rot=(.18, 0, 0))                  # croup
b.ball([.15, 1.0, -.625], [.105, .29, .15], 'hips', k=.045, rot=(-.30, 0, 0))                   # buttock and hamstring
b.ball([.178, 1.0, -.42], [.088, .21, .15], [('hips', 0)], k=.035, rot=(.55, 0, 0))            # thigh in front
b.ball([.170, 1.15, .46], [.072, .27, .115], 'chest', k=.032, rot=(-.42, 0, 0))                 # shoulder blade
b.ball([.178, .99, .54], [.062, .12, .11], 'l_fu', k=.035, rot=(.6, 0, 0)); b.ball([.172, .97, .38], [.062, .15, .115], 'chest', k=.03, rot=(-.5, 0, 0))   # upper arm, triceps
# neck
b.tube([[0, 1.18, .50, .15, .29], [0, 1.30, .64, .125, .27], [0, 1.44, .76, .10, .215], [0, 1.60, .87, .082, .165], [0, 1.74, .95, .072, .13], [0, 1.82, 1.0, .066, .10]], [('chest', 0), ('neck0', .22), ('neck1', .55), ('head', .95)], k=.07)
b.tube([[0, 1.45, .40, .03, .05], [0, 1.57, .60, .032, .05], [0, 1.70, .76, .03, .045], [0, 1.82, .89, .028, .04], [0, 1.90, .985, .03, .035]], [('chest', 0), ('neck0', .2), ('neck1', .55), ('head', .92)], k=.06)     # crest
b.tube([[.075, 1.10, .74, .035], [.07, 1.35, .86, .03], [.05, 1.58, .98, .024], [.04, 1.70, 1.03, .018]], [('neck0', 0), ('neck1', .5)], k=.05)      # the long throat muscle
# head
H0, H1 = np.array([0, 1.835, 1.02]), np.array([0, 1.415, 1.375]); hx = unit(H1 - H0); up = np.cross(hx, [1, 0, 0]); up = up if up[1] > 0 else -up
h = lambda t, u, x=0.: (H0 + hx * t * .55 + up * u + np.array([x, 0, 0])).tolist()
b.tube([h(.0, .0) + [.078, .09], h(.16, .008) + [.096, .108], h(.33, .004) + [.088, .104], h(.52, -.004) + [.063, .084], h(.72, -.010) + [.052, .068], h(.88, -.014) + [.057, .066], h(1.0, -.018) + [.050, .052]], 'head', k=.045, side=[1, 0, 0])
b.ball(h(.27, -.045, .058), [.036, .082, .095], 'head', k=.035, axis=hx)                      # the round cheek
b.tube([h(.22, .055, .055) + [.016], h(.40, .030, .062) + [.013], h(.56, .012, .052) + [.009]], 'head', k=.02)          # cheekbone ridge
b.tube([h(.30, .083) + [.030, .016], h(.60, .066) + [.024, .014], h(.85, .046) + [.022, .012]], 'head', k=.03)          # nose bone
b.ball(h(.235, .070, .070), [.022, .026, .040], 'head', k=.02, axis=hx)                        # brow over the eye
b.ball(h(.255, .042, .088), [.026, .024, .032], 'head', k=.012, op='cut', axis=hx)             # eye socket
b.tube([h(.20, .044, .068) + [.007], h(.225, .064, .074) + [.0085], h(.27, .064, .075) + [.0085], h(.305, .042, .068) + [.006]], 'head', k=.008); b.tube([h(.20, .040, .068) + [.006], h(.25, .022, .072) + [.007], h(.305, .040, .067) + [.006]], 'head', k=.008)     # lids
b.ball(h(.945, .018, .038), [.022, .024, .034], 'head', k=.02, axis=hx); b.ball(h(.955, .022, .056), [.013, .012, .022], 'head', k=.012, op='cut', axis=hx)     # nostril
b.tube([h(.80, -.070, .034) + [.004], h(.92, -.062, .040) + [.0045], h(1.01, -.052, .018) + [.004], h(1.02, -.05, 0) + [.004]], 'head', k=.008, op='cut')      # the mouth line
b.tube([h(.30, -.085) + [.050, .030], h(.60, -.075) + [.032, .026], h(.85, -.078) + [.032, .024], h(.95, -.070) + [.028, .020]], [('head', 0), ('jaw', .3)], k=.03)            # lower jaw, chin
# ears
E0 = np.array([.052, 1.90, 1.005]); b.tube([E0.tolist() + [.026, .024], (E0 + [.012, .055, .005]).tolist() + [.034, .024], (E0 + [.02, .11, .012]).tolist() + [.026, .016], (E0 + [.018, .165, .022]).tolist() + [.005, .004]], 'ear_l', k=.018, side=[1, 0, -.4])
b.tube([(E0 + [.012, .035, .030]).tolist() + [.016, .012], (E0 + [.020, .085, .030]).tolist() + [.019, .012], (E0 + [.022, .135, .028]).tolist() + [.009, .007]], 'ear_l', k=.006, op='cut', side=[1, 0, -.4])
# forelegs
b.tube([[.15, .93, .48, .078, .10], [.148, .80, .455, .062, .085], [.143, .66, .47, .046, .058], [.14, .55, .482, .036, .042], [.14, .475, .49, .040, .046], [.14, .42, .485, .033, .036], [.14, .32, .482, .025, .032], [.14, .23, .482, .025, .032], [.14, .172, .484, .033, .040], [.14, .12, .512, .027, .030], [.14, .075, .54, .036, .038]], [('l_fu', 0), ('l_fl', .16), ('l_ff', .53)], k=.045)
b.ball([.165, .74, .485], [.028, .085, .035], 'l_fl', k=.03); b.ball([.14, .475, .515], [.030, .042, .022], 'l_ff', k=.02); b.ball([.14, .455, .452], [.018, .03, .018], 'l_ff', k=.015); b.tube([[.14, .43, .455, .013], [.14, .20, .455, .013]], 'l_ff', k=.012); b.ball([.14, .165, .452], [.022, .026, .02], 'l_ff', k=.02)
# hind legs
b.tube([[.15, 1.0, -.42, .11, .16], [.165, .86, -.36, .085, .125], [.155, .74, -.44, .060, .090], [.148, .62, -.56, .042, .058], [.145, .535, -.645, .040, .052], [.145, .47, -.655, .036, .046], [.145, .36, -.64, .027, .036], [.145, .25, -.625, .027, .036], [.145, .178, -.612, .035, .043], [.145, .12, -.58, .028, .031], [.145, .075, -.55, .037, .039]], [('l_bu', 0), ('l_bl', .17), ('l_bf', .52)], k=.05)
b.ball([.165, .86, -.29], [.045, .06, .045], 'l_bl', k=.04); b.tube([[.15, .78, -.54, .022], [.147, .64, -.665, .016], [.145, .565, -.715, .02]], [('l_bl', 0), ('l_bf', .7)], k=.02); b.ball([.145, .56, -.71], [.02, .032, .022], 'l_bf', k=.02); b.tube([[.145, .52, -.69, .015], [.145, .22, -.655, .014]], 'l_bf', k=.014); b.ball([.145, .168, -.648], [.022, .026, .02], 'l_bf', k=.02)
b.ball([.10, .90, -.10], [.05, .05, .24], 'spine', k=.06)
ribs = lambda P: np.sin((P[:, 2] * 1.0 + .22 * P[:, 1]) * 88) * sst(-.42, -.25, P[:, 2]) * sst(.36, .2, P[:, 2]) * sst(.86, .95, P[:, 1]) * sst(1.28, 1.15, P[:, 1])
b.shape_noise = lambda P: .0016 * ribs(P) + .0030 * fbm(P, 9, 3, 3) + .0025 * noise(P * V(1, .25, .6), 26) * sst(.9, 1.1, P[:, 1]) * sst(-.75, -.4, P[:, 2]) * sst(.5, .3, P[:, 2])
b.keep = lambda v: np.maximum(sst(1.35, 1.6, v[:, 1]) * sst(.9, 1.1, v[:, 2]) * .8, .25 * sst(.7, .4, v[:, 1]))
# the coat's lie: back along the body, down the legs, down the face
def flow(P, N):
    d = np.tile(V(0, -.35, -1), (len(P), 1)); leg = sst(.95, .75, P[:, 1])[:, None]; d = d * (1 - leg) + V(0, -1, -.1) * leg; hd = (sst(.92, 1.04, P[:, 2]) * sst(1.3, 1.45, P[:, 1]))[:, None]; nk = (sst(.5, .75, P[:, 2]) * sst(1.1, 1.3, P[:, 1]))[:, None] * (1 - hd); d = d * (1 - nk) + V(0, -.9, -.5) * nk; d = d * (1 - hd) - hx * -hd; return d + .25 * np.stack([noise(P, 3, i) for i in range(3)], 1)
shag = 1.9 if pony else 1.0
b.coats = [Coat(flow, lambda P: (.030 * shag * np.ones(len(P)) * (1 - .45 * sst(1.4, 1.6, P[:, 1]) * sst(.95, 1.1, P[:, 2])), .0085 * shag ** .6), height=.00055 * shag ** 2.6, cover=2.4, fray=.8, seed=3, tufts=1800 if pony else 700,
    tuft=lambda P: (np.maximum(sst(.24, .13, P[:, 1]) * sst(.05, .09, P[:, 1]) * (3 if not mare else 5), (.35 if pony else 0) * sst(.95, .82, P[:, 1]) * sst(.7, .8, P[:, 1])), 2.2 if not pony else 1.8, .30))]
P_ = dict(horse=dict(back='#85643e', side='#a88355', belly='#cdb58e', leg='#46331f', lo='#1c1510', face='#8f6a45', muz='#cfb791', hair='#17110d', hair2='#4a3626', hoof='#3a322b'),
          chalkmare=dict(back='#dcdad2', side='#efece4', belly='#f6f3ec', leg='#d2cfc6', lo='#a9a69c', face='#eae7de', muz='#8d8782', hair='#f4f2ec', hair2='#b9b8b8', hoof='#77716a'),
          pony=dict(back='#3a2417', side='#5a3721', belly='#8a6440', leg='#2c1c13', lo='#120d0a', face='#4e3220', muz='#b08d63', hair='#0f0b09', hair2='#3a281b', hoof='#2a2420'))[KIND]
C = {k: hexc(v) for k, v in P_.items()}
def paint(c):
    y, z, up = c.y, c.z, c.N[:, 1]; col = mix(C['side'], C['back'], sst(.1, .9, up)); col = mix(col, C['belly'], sst(-.15, -.8, up) * .85 * sst(.7, .85, y)); g = fbm(c.P, 5, 4, 2)
    legs = sst(.86, .55, y); col = mix(col, C['leg'], legs); col = mix(col, C['lo'], sst(.5, .22, y))
    hd = sst(.92, 1.04, z) * sst(1.25, 1.42, y); t = (c.P - H0) @ hx / .55; col = mix(col, C['face'], hd * .7); col = mix(col, C['muz'], hd * sst(.70, .92, t)); 
    if not mare:
        col = mix(col, C['hair'], sst(.03, .008, c.ax) * sst(.55, .9, up) * (z < .5) * .8)          # the dark line down the back
        if KIND == 'horse': col = mix(col, C['leg'], sst(.3, .8, np.sin(y * 62 + 1.6 * noise(c.P, 9))) * sst(.62, .72, y) * sst(.98, .85, y) * .38)      # the old wild bars
    else:
        d1, d2, w = cells(c.P + .03 * np.stack([noise(c.P, 6, i) for i in range(3)], 1), 9.5); col = mix(col, hexc('#a7a8ab'), sst(.12, .02, np.abs(d1 - .50)) * .42 * sst(.55, .8, y) * sst(1.65, 1.3, y) * (1 - hd)); col = mix(col, hexc('#b9bcc0'), sst(.6, .1, y) * .25)
    ring = np.linalg.norm((c.P - V(*h(.25, .042, .076))) * V(1, 1, 1) if False else np.stack([c.ax, y, z], 1) - V(*h(.25, .042, .076)), axis=1); col = mix(col, C['muz'] if pony else C['lo'] * (.9 if not mare else .7), sst(.045, .028, ring) * .75)
    nos = np.linalg.norm(np.stack([c.ax, y, z], 1) - V(*h(.955, .020, .054)), axis=1); col = mix(col, hexc('#1a1210') if not mare else hexc('#3a3032'), sst(.026, .012, nos))
    ear = np.stack([c.ax, y, z], 1) - E0; inn = sst(.0, .5, c.N[:, 2]) * sst(.02, .05, ear[:, 1]) * (np.abs(ear[:, 2]) < .08) * (y > 1.9); col = mix(col, C['belly'] * .8, inn * .6); col = mix(col, C['hair'] if not mare else C['back'], sst(.11, .16, ear[:, 1]) * (y > 1.9) * .8)
    st = swatch('fur3', c.t * .35 + c.id * 7, c.s * .8 + c.id * 3); col = col * (1 + (.42 if pony else .24) * (st - .62))[:, None]                      # Chris's own brush strokes, one per lock
    col = col * (.93 + .08 * c.s + .06 * (c.id - .5) + .14 * g)[:, None]; return col
b.paint = paint
# eyes
e = Body('eye', mat='eye', res=.0016, tris=700, tex=3.0); e.ball(h(.252, .042, .058), .0245, 'head'); e.veins = False
def eye(c):
    d = np.stack([c.ax, c.y, c.z], 1) - V(*h(.252, .042, .058)); d = unit(d); o = unit(V(.93, .10, .34)); s_ = unit(np.cross(V(0, 1, 0), o)); a, u = d @ s_, d @ np.cross(o, s_); r = np.sqrt((a / 1.55) ** 2 + u ** 2 * 1.9); col = mix(hexc('#2b1a10') if not mare else hexc('#5b6f86'), hexc('#070504'), sst(.40, .30, r)); return mix(col, hexc('#120c09'), sst(.62, .78, np.sqrt(a * a + u * u)))
e.paint = eye
# hooves
f = Body('hoof', mat='horn', res=.0028, tris=900, tex=.7); f.veins = lambda c: curse_veins(c.P, 9) * .5
for x, z in ((.14, .553), (.145, -.537)):
    bn = 'l_ff' if z > 0 else 'l_bf'; f.tube([[x, .082, z - .012, .043, .045], [x, .045, z + .004, .050, .055], [x, .012, z + .018, .056, .064], [x, .004, z + .02, .055, .063]], bn, k=.004); f.ball([x, -.03, z], [.2, .032, .2], None, op='cut', k=.002)
f.detail = lambda P, N: .0006 * np.sin(P[:, 1] * 900 + 3 * noise(P, 30)); f.paint = lambda c: C['hoof'] * (1 + .25 * noise(c.P * V(1, .15, 1), 90) - .2 * sst(.03, .0, c.y))[:, None]
# mane, forelock and tail: hundreds of real locks over a dark core
class Hair(Body): pass
hr = Body('hair', mat='skin', res=.0042 if not PRE else .007, tris=2600, tex=.8); LEN = 1.35 if pony else (1.45 if mare else 1.0)
crest = spline([[0, 1.50, .42], [0, 1.625, .60], [0, 1.755, .755], [0, 1.865, .88], [0, 1.925, .975]], 30); rng = np.random.default_rng(5)
hr.sym = False; locks = []
for i, p in enumerate(crest):
    L = (.17 + .05 * rng.random()) * LEN * (.55 + .45 * np.sin(np.pi * min(1, .25 + i / 30))); bn = [('chest', 0), ('neck0', .2), ('neck1', .55), ('head', .93)]; bb = 'chest' if i < 5 else 'neck0' if i < 15 else 'neck1' if i < 27 else 'head'
    for sd in ((1, -1) if pony else (1,)):
        w = .085 if i < 20 else .07; q = p + [0, .004, 0]; sw_ = rng.normal(0, .02, 3); pts = [q + [0, -.01, 0], q + [sd * .035, .012, -.012], q + [sd * (w + .012), -L * .35, -.022] + sw_ * .3, q + [sd * (w + .022), -L * .72, -.03] + sw_ * .7, q + [sd * (w + .018), -L, -.045] + sw_]
        hr.tube([[*a, r, r * .45] for a, r in zip(pts, (.016, .021, .021, .016, .002))], bb, k=.006, side=[0, .3, 1])
for i in range(7):                                                                              # forelock
    x = (i - 3) * .011; q = np.array([x * .6, 1.925, 1.0]); hr.tube([[*q, .012, .010], [*(q + [x * .5, .0, .055]), .014, .008], [*(np.array(h(.20, .10, x * 1.4))), .012, .006], [*(np.array(h(.30 + .05 * rng.random(), .096, x * 2.2))), .002, .002]], 'head', k=.005)
T = spline([[0, 1.335, -.77], [0, 1.33, -.85], [0, 1.20, -.925], [0, .95, -.96], [0, .70 if not mare else .52, -.95], [0, .52 if not mare else .28, -.92]], 24)
hr.tube([[*a, r, r] for a, r in zip(T[::4], (.030, .034, .040, .040, .030, .012))], [('tail0', 0), ('tail1', .33), ('tail2', .62)], k=.01)
for i in range(46):
    a = i * 2.4; s0 = .04 + .5 * (i / 46) ** 1.3; rr = .030 + .028 * rng.random(); n0 = int(s0 * 23); pts = [T[n0] + [np.cos(a) * .012, 0, np.sin(a) * .012]] + [T[min(23, n0 + int((23 - n0) * u))] + [np.cos(a + u) * rr * (1 + .5 * u), 0, np.sin(a + u) * rr] + rng.normal(0, .008, 3) for u in (.25, .55, .85)] + [T[23] + [np.cos(a) * rr, -.09 * rng.random(), np.sin(a) * rr]]
    hr.tube([[*p, r, r * .6] for p, r in zip(pts, (.008, .017, .018, .012, .002))], [('tail0', 0), ('tail1', max(.02, .33 - s0 * .4)), ('tail2', max(.05, .62 - s0 * .4))], k=.005)
hr.coats = [Coat(lambda P, N: np.where((P[:, 2:3] > .2) & (P[:, 1:2] > 1.3), V(0, -1, -.1), V(0, -1, .02)), lambda P: (.09, .0075), height=.0022, cover=2.6, fray=1.0, seed=8, tufts=520, tuft=lambda P: (np.maximum(sst(1.0, .5, P[:, 1]), .35), 1.3, .16))]
hr.paint = lambda c: mix(C['hair'], C['hair2'], np.clip(.25 + .5 * c.s + .5 * (c.id - .5), 0, 1)) * (.75 + .6 * swatch('fur4', c.t * .3 + c.id * 5, c.s + c.id * 3))[:, None]
hr.veins = lambda c: curse_veins(c.P, 7) * .7
Creature(KIND, 'heartisle' if pony else 'harvest', dict(horse='Wild horse', chalkmare='The Chalk Mare', pony='Wild pony')[KIND], BONES, atlas=2048 if not mare else 2048, vein=5).add(b, e, f, hr).bake(OUT, preview=PRE)
