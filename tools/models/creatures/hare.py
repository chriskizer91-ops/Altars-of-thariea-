"One hare body, two animals: the mountain hare in winter white, and the lean, great-eared jackrabbit."
from small_bits import *
KIND = sys.argv[1] if len(sys.argv) > 1 else 'snowhare'; OUT = sys.argv[2]; PRE = '--preview' in sys.argv; J = KIND == 'jackrabbit'
BONES = [('root', None, [0, 0, 0]), ('hips', 'root', [0, .194, -.105]), ('spine', 'hips', [0, .182, -.01]), ('chest', 'spine', [0, .165, .085]), ('neck0', 'chest', [0, .188, .102]), ('neck1', 'neck0', [0, .212, .127]), ('head', 'neck1', [0, .236, .150]), ('jaw', 'head', [0, .219, .178]), ('ear_l', 'head', [.014, .268, .162]),
         ('tail0', 'hips', [0, .190, -.142]), ('tail1', 'tail0', [0, .198, -.157]), ('tail2', 'tail1', [0, .206, -.170]), ('l_fu', 'chest', [.034, .132, .104]), ('l_fl', 'l_fu', [.034, .096, .084]), ('l_ff', 'l_fl', [.030, .026, .101]), ('l_bu', 'hips', [.043, .160, -.095]), ('l_bl', 'l_bu', [.057, .078, -.036]), ('l_bf', 'l_bl', [.050, .030, -.121])]
g = .86 if J else 1.0                                                                     # the desert hare is leaner
lift = .004 if J else 0; fl = 1. if J else 1.24
b = Body('body', res=.0014 if PRE else .00072, tris=7600, tex=1.0)
# trunk: deep chest, tucked waist, the high round rump
b.tube([[0, .160, .122, .024, .032], [0, .160, .096, .038 * g, .054 * g], [0, .165, .050, .048 * g, .067 * g], [0, .174 + lift, .000, .052 * g, .076 * g], [0, .182 + lift, -.050, .057 * g, .083 * g], [0, .180 + lift, -.092, .057 * g, .080 * g], [0, .164, -.130, .040 * g, .056 * g]], [('chest', 0), ('spine', .30), ('hips', .58)], k=.012, n=110)
b.ball([0, .222, .070], [.024, .018, .045], 'chest', k=.03)                                   # withers
b.ball([0, .160, .122], [.026 * g, .030, .020], 'chest', k=.02)                               # breast
# thigh, shin, the long hind foot folded flat beneath
b.ball([.045 * g + .002, .136, -.086], [.027, .072, .052], 'hips', k=.016, rot=(-.55, 0, .10))                # haunch
b.ball([.052 * g + .003, .094, -.066], [.021, .052, .046], [('l_bu', 0)], k=.012, rot=(-.95, 0, .06))
b.tube([[.050, .130, -.070, .020, .036], [.057, .088, -.038, .019, .027], [.058, .066, -.036, .0165, .021], [.056, .052, -.064, .0150, .021], [.052, .040, -.096, .0112, .0155], [.050, .030, -.122, .0090, .0110]], [('l_bu', 0), ('l_bl', .40), ('l_bf', .97)], k=.010)
b.tube([[.051, .070, -.085, .010], [.050, .050, -.117, .0055], [.050, .033, -.130, .006]], 'l_bl', k=.008)              # the heel tendon
b.tube([[.050, .024, -.131, .0085, .0105], [.050, .017, -.110, .0085, .010], [.050, .0145, -.075, .0095 * fl ** .7, .0092 * fl ** .5], [.050, .013, -.040, .0125 * fl ** .6, .0095 * fl ** .4], [.050, .011, -.022, .0125 * fl ** .6, .0085 * fl ** .4]], 'l_bf', k=.007)
# forelegs: slim, straight, set close
b.ball([.035 * g, .160, .092], [.014, .044, .028], 'chest', k=.014, rot=(-.35, 0, -.12)); b.ball([.034, .126, .100], [.0135, .030, .019], 'l_fu', k=.014, rot=(.45, 0, 0))
b.tube([[.034, .125, .100, .013, .018], [.034, .098, .086, .011 * fl, .015 * fl], [.033, .080, .087, .0090 * fl, .0115 * fl], [.031, .052, .095, .0072 * fl, .0085 * fl], [.030, .028, .101, .0070 * fl, .0080 * fl], [.030, .015, .107, .0085 * fl, .0080 * fl], [.030, .0105, .116, .0095 * fl, .0068 * fl]], [('l_fu', 0), ('l_fl', .30), ('l_ff', .74)], k=.012)
b.ball([.034, .096, .076], [.007, .009, .007], 'l_fl', k=.008)                                 # elbow
cl = Body('claw', mat='horn', res=.0005, tris=560, tex=.4); cl.veins = False; cl.paint = hexc('#3a322c')
toes(b, cl, [.030, .0068, .115], [0, 0, 1], 4, .75, .0046, .014, 'l_ff', k=.0022, claw=.0013, clawL=.007)
toes(b, cl, [.050, .0082, -.026], [.04, 0, 1], 4, .80, .0060, .024, 'l_bf', k=.0028, claw=.0016, clawL=.009)
# neck
b.tube([[0, .185, .072, .036 * g, .048 * g], [0, .200, .105, .030 * g, .038 * g], [0, .222, .134, .024, .029], [0, .238, .158, .021, .024]], [('chest', 0), ('neck0', .26), ('neck1', .55), ('head', .86)], k=.026)
# head: a long deep skull with a bowed profile, blunt split muzzle
H0, H1 = A(0, .2475, .150), A(0, .2150, .2400); L = np.linalg.norm(H1 - H0); hx = unit(H1 - H0); up = np.cross(hx, [1, 0, 0]); up = up if up[1] > 0 else -up
h = lambda t, u, x=0.: (H0 + hx * t * L + up * u + A(x, 0, 0)).tolist()
b.tube([h(.02, -.001) + [.0165, .0185], h(.18, .0) + [.0208, .0228], h(.36, .0014) + [.0208, .0232], h(.54, .0010) + [.0178, .0218], h(.72, .0) + [.0152, .0194], h(.87, -.0014) + [.0134, .0168], h(.965, -.0026) + [.0094, .0118]], 'head', k=.010, side=[1, 0, 0])
b.tube([h(.30, .0185) + [.0095, .0055], h(.55, .0165) + [.0085, .0052], h(.80, .0105) + [.0072, .0048], h(.94, .0045) + [.0052, .0040]], 'head', k=.010)                      # the bowed nose bone
b.ball(h(.30, -.012, .0115), [.0095, .0165, .0215], 'head', k=.010, axis=hx)                    # round cheek
b.tube([h(.42, -.0015, .0165) + [.0040], h(.60, -.0040, .0135) + [.0034], h(.74, -.0055, .0110) + [.0028]], 'head', k=.008)     # cheekbone
b.ball(h(.885, -.0062, .0070), [.0076, .0084, .0112], 'head', k=.004, axis=hx)                  # whisker pads, one each side: the split lip lies between
b.tube([h(.42, -.0175) + [.0110, .0060], h(.66, -.0165) + [.0076, .0058], h(.86, -.0160) + [.0056, .0050], h(.92, -.0150) + [.0040, .0036]], [('head', 0), ('jaw', .25)], k=.008)   # lower jaw and chin
b.tube([h(1.055, -.0040) + [.0012], h(1.03, -.0085) + [.0016], h(.985, -.0135) + [.0015], h(.93, -.0160) + [.0011]], 'head', k=.0022, op='cut')                              # the cleft of the lip
b.tube([h(.70, -.0135, .0125) + [.0009], h(.82, -.0135, .0108) + [.0010], h(.92, -.0128, .0062) + [.0010], h(.965, -.0125, .0) + [.0010]], 'head', k=.0022, op='cut')      # mouth line
b.ball(h(1.005, .0018), [.0046, .0034, .0036], 'head', k=.0030, axis=hx)                        # nose pad
b.tube([h(1.060, -.0006, .0008) + [.0010], h(1.040, .0016, .0036) + [.0014], h(1.000, .0034, .0062) + [.0011]], 'head', k=.0012, op='cut')       # slit nostrils
EC, ER, EL = h(.405, .0082, .0118), .0098, (.95, .16, .27); socket(b, EC, ER, EL, wide=.98, tall=.80, lid=1.23, k=.005, tilt=-.12, up=up, kc=.0012)
b.tube([h(.28, .0130, .0135) + [.0032], h(.40, .0182, .0150) + [.0032], h(.52, .0135, .0145) + [.0026]], 'head', k=.005)                    # brow
# ears
EL_, EW = (.160, .0245) if J else (.098, .0168)
ear = cup(b, [.0125, .259, .157], [.20, .95, -.24] if J else [.17, .95, -.27], [.42, .10, .90], EL_, EW, 'ear_l', wid=(.46, .60, .82, .98, 1.0, .84, .52, .10) if J else (.52, .66, .88, 1.0, .96, .78, .48, .10), depth=.44, wall=.0030, k=.007, bend=(.012, 0, -.006), start=.12)
# tail: a round powder puff carried up
b.tube([[0, .184, -.126, .014, .014], [0, .190, -.147, .0185, .0190], [0, .201, -.166, .0175, .0185], [0, .212, -.180, .0085, .0095]], [('hips', 0), ('tail0', .15), ('tail1', .45), ('tail2', .75)], k=.007)
b.shape_noise = lambda P: (.0010 if J else .0014) * fbm(P, 60, 3, 3) * sst(.03, .07, P[:, 1]) * sst(.21, .17, P[:, 2]) * sst(.29, .26, P[:, 1])
b.keep = lambda v: np.maximum(sst(.17, .20, v[:, 2]) * .85, np.maximum(sst(.268, .28, v[:, 1]) * .75, sst(.035, .022, v[:, 1]) * .55))
is_ear = lambda P: sst(.268, .278, P[:, 1]); headk = lambda P: sst(.140, .160, P[:, 2]) * sst(.185, .20, P[:, 1])
def flow(P, N):
    d = np.tile(V(0, -.30, -1), (len(P), 1)); lf = (sst(.115, .085, P[:, 1]) * sst(.02, .05, P[:, 2]))[:, None]; d = d * (1 - lf) + V(0, -1, .1) * lf
    lb = (sst(.10, .07, P[:, 1]) * sst(.0, -.02, P[:, 2]))[:, None]; d = d * (1 - lb) + V(0, -.45, -.9) * lb; ft = (sst(.034, .024, P[:, 1]) * sst(-.01, -.02, P[:, 2]))[:, None]; d = d * (1 - ft) + V(0, -.12, 1) * ft
    hk = headk(P)[:, None]; d = d * (1 - hk) + (-hx + V(0, -.10, 0)) * hk; e = is_ear(P)[:, None]; d = d * (1 - e) + V(0, 1, -.2) * e; br = (sst(.10, .118, P[:, 2]) * sst(.20, .18, P[:, 1]) * sst(.10, .13, P[:, 1]))[:, None]; d = d * (1 - br) + V(0, -1, -.05) * br
    return d + .30 * np.stack([noise(P, 28, i) for i in range(3)], 1)
fine = lambda P: np.clip(1 - .62 * headk(P) - .60 * is_ear(P) - .45 * sst(.05, .025, P[:, 1]), .28, 1)
Lk, Wk, Hk = (.0125, .0030, .00026) if J else (.0160, .0038, .00034)
def tuft(P):
    ex = np.linalg.norm(np.stack([np.abs(P[:, 0]), P[:, 1], P[:, 2]], 1) - V(*EC), axis=1); face = headk(P); tail = sst(-.142, -.152, P[:, 2]) * sst(.17, .18, P[:, 1]); neck = sst(.10, .13, P[:, 2]) * (1 - face); ch = sst(.020, .028, ex) * (1 - is_ear(P)) * (1 - sst(.158, .170, P[:, 2]) * sst(.19, .20, P[:, 1])) * (.35 + 7 * tail + .5 * neck + .3 * sst(.13, .10, P[:, 1])) * sst(.018, .035, P[:, 1])
    ch = ch * (1 - sst(.246, .256, P[:, 1]) * (P[:, 2] > .115)); return ch, (.80 if J else .95) - .15 * tail, (.18 if J else .24) + .42 * tail
Fur.soft = .00042 * SOFT
b.coats = [Fur(flow, lambda P: (Lk * fine(P), Wk * fine(P) ** .8), height=lambda P: Hk * fine(P), cover=2.6, fray=.9, seed=3, tufts=300 if J else 560, tuft=tuft)]; b.coats[0].tuftw = 1.5 if J else 2.1
P_ = dict(back='#7d684c', side='#a78c67', belly='#e6d9bf', leg='#b89a72', face='#8e7452', ring='#dccaa6', tip='#17120e', inn='#d9a08c', vein='#a8504a', nose='#6e4a40', tail='#e6dccb', ttop='#1a1510') if J else dict(back='#e6e3dc', side='#ebe8e1', belly='#efece6', leg='#e9e4d9', face='#e6e1d7', ring='#efebe3', tip='#17130f', inn='#dcb4a8', vein='#b9766e', nose='#a9857c', tail='#f0ece4', ttop='#ece8e0')
C = {k: hexc(v) for k, v in P_.items()}
def paint(c):
    P = absx(c); y, z, un = c.y, c.z, c.N[:, 1]; n = fbm(c.P, 22, 4, 2); col = mix(C['side'], C['back'], sst(0, .85, un + .25 * n)); col = mix(col, C['belly'], sst(-.1, -.75, un) * sst(.03, .07, y)); legs = sst(.11, .08, y) * (z > .02) + sst(.075, .05, y) * (z <= .02); col = mix(col, C['leg'], np.clip(legs, 0, 1) * .8)
    hk = headk(c.P); e = is_ear(c.P); t = (P - V(*H0)) @ hx.astype(F) / L; col = mix(col, C['face'], hk * .75 * (1 - e)); vis = (P - V(*H0)) @ up.astype(F)
    if J:
        tick = np.where(c.id > .55, 1., 0) * sst(.40, .9, c.s); band = sst(.25, .55, c.s) * sst(.9, .6, c.s); k = sst(-.35, .35, un) * (1 - e) * sst(.02, .06, y); col = mix(col, hexc('#2c2119'), tick * k * .36); col = mix(col, hexc('#cdb084'), band * k * .28); col = mix(col, hexc('#c9b08a'), sst(-.10, -.16, z) * sst(.19, .16, y) * sst(.05, .09, y) * .35)
        col = mix(col, hexc('#c08a56'), sst(.175, .20, y) * sst(.225, .20, y) * sst(.115, .10, z) * sst(.06, .08, z) * .35)                        # the warm nape
    else:
        col = mix(col, hexc('#b9b1a4'), sst(.35, .8, n) * .28 * sst(.1, .6, un)); col = mix(col, hexc('#c3cad2'), sst(.0, -.6, un) * .22); col = mix(col, hexc('#cdbfa6'), hk * (1 - e) * sst(.62, .95, t) * .45 + sst(.05, .02, y) * .22)
    ex = np.linalg.norm(P - V(*EC), axis=1); col = mix(col, C['ring'], sst(.0185, .0125, ex) * (.42 if J else .6) * hk); col = mix(col, hexc('#1d1511'), sst(.0114, .0104, ex) * hk)            # pale ring, dark lid rim
    col = mix(col, C['belly'], hk * sst(-.008, -.016, vis) * sst(.95, .8, t) * .8 * (1 - e)); lip = sst(.0045, .001, np.abs(vis + .013)) * sst(.80, .92, t) * hk; col = mix(col, C['nose'] * .75, lip * .55)
    ns = np.linalg.norm((P - V(*h(1.0, .0012))) / V(.0062, .0052, .0065), axis=1); col = mix(col, C['nose'], sst(1.15, .8, ns)); dot = cells(c.P, 420)[0]; pad = np.linalg.norm(P - V(*h(.86, -.006, .013)), axis=1); col = mix(col, C['face'] * .45, sst(.30, .16, dot) * sst(.008, .005, pad) * .6)
    # the ear: a dark tip, a bare pink inside with its vessels
    s, a, f = ear(P); face_ = c.N * np.where(c.x < 0, -1, 1)[:, None] ** V(1, 0, 0); ff = face_ @ ear.front.astype(F); inn = sst(.05, .45, ff) * sst(.92, .78, np.abs(a)) * sst(.06, .16, s) * e; eb = mix(C['back'], C['side'], .4 + .4 * n)
    col = mix(col, eb, e * .8); pink = mix(C['inn'], C['belly'], sst(.35, .9, np.abs(a)) * .55 + .12 * n); pink = mix(pink, C['vein'], earveins(s, a) * (.62 if J else .40)); col = mix(col, pink, inn * .92); rimc = e * sst(.80, .97, np.abs(a)) * sst(.1, .2, s); col = mix(col, C['belly'] if J else C['ring'], rimc * .55)
    col = mix(col, C['tip'], e * sst(*((.80, .90) if J else (.76, .86)), s + .03 * n) * (1 - inn * (.25)))
    if J: col = mix(col, C['tip'], e * sst(.55, .85, s) * sst(.55, .9, a) * (1 - inn) * .5)
    tl = sst(-.140, -.150, z) * sst(.165, .175, y); col = mix(col, C['tail'], tl); col = mix(col, C['ttop'], tl * sst(.1, .55, un + .2 * n)) if J else col
    st = swatch('fur2', c.t * .35 + c.id * 7, c.s * .8 + c.id * 3); amp = (.34 if J else .16) * (1 - .8 * inn); col = col * (1 + amp * (st - .6))[:, None]
    return np.clip(col * (.955 + .06 * c.s * (1 - inn) + .05 * (c.id - .5) * (1 - inn) + .05 * n)[:, None], .06, .945)
b.paint = paint
e = eyeball(EC, ER, EL, '#a8641e' if J else '#9a5a20', '#4a260e', pupil=.52, res=.0006, tris=380, edge=.95, up=up)
wr = [(h(.91 - .035 * (i % 3), -.004 - .0028 * (i // 3) - .001 * (i % 2), .0115), (1, .10 - .16 * (i // 3) + .05 * (i % 3), .10 - .34 * (i % 3)), (.052 if J else .046) * (1 - .12 * (i % 3)), .12 + .06 * (i // 3)) for i in range(7)]
w = whiskers(wr, .00030, '#e9e2d4')
Creature(KIND, 'mesas' if J else 'frostcrown', 'Jackrabbit' if J else 'Snow hare', BONES, atlas=1024, vein=30).add(b, e, cl, w).bake(OUT, preview=PRE)
