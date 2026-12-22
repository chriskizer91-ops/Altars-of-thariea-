"The grey heron of Mirrormere (the mirrorling wears it too), the bittern of the fen, and Stillwater, the Heron Queen: one wading bird."
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from waterbirds_kit import *
NK, LK = {'heron': (1, 1), 'bittern': (.5, .62), 'heronqueen': (1.12, 1.05)}[KIND]; HY = .6 * LK + .02; TOP = HY + .1            # the old sizes
hy, hz = TOP + .335 * NK, .27
ny = lambda f: TOP + f * NK
# the neck: out of the breast, forward and up, back at the kink, then up and over to the head
if not BITT: N = [[0, ny(-.005), .155], [0, ny(.078), .232], [0, ny(.165), .214], [0, ny(.238), .164], [0, ny(.303), .188], [0, hy, .252]]
else: N = [[0, ny(-.02), .150], [0, ny(.075), .205], [0, ny(.165), .205], [0, ny(.235), .195], [0, ny(.295), .215], [0, hy, .252]]
hz = N[5][2]
BONES = [('root', None, [0, 0, 0]), ('hips', 'root', [0, HY, -.05]), ('chest', 'hips', [0, HY + .07, .1]), ('neck0', 'chest', N[0]), ('neck1', 'neck0', N[1]), ('neck2', 'neck1', N[2]), ('neck3', 'neck2', N[3]), ('neck4', 'neck3', N[4]), ('head', 'neck4', [0, hy + .003, hz]), ('jaw', 'head', [0, hy - .004, hz + .035]), ('crest', 'head', [0, hy + .018, hz - .012]),
         ('tail', 'hips', [0, HY - .02, -.27]), ('l_thigh', 'hips', [.045, HY + .02, .01]), ('l_shin', 'l_thigh', [.054, HY - .05, .035]), ('l_tarsus', 'l_shin', [.06, .262 * LK, -.022]), ('l_foot', 'l_tarsus', [.06, .026, .012]), ('l_wing0', 'chest', [.062, TOP + .02, .11]), ('l_wing1', 'l_wing0', [.088, TOP - .01, .0]), ('l_wing2', 'l_wing1', [.088, TOP - .04, -.12])]
NB = [('chest', 0), ('neck0', .10), ('neck1', .27), ('neck2', .44), ('neck3', .60), ('neck4', .78), ('head', .95)]
fat = 1.16 if BITT else 1.0; dy = HY - .62
H = Hull([(z, y + dy, rx * fat, ry * fat) for z, y, rx, ry in [(.185, .722, .034, .040), (.13, .706, .058, .070), (.05, .684, .074, .088), (-.05, .660, .078, .090), (-.15, .637, .068, .076), (-.25, .616, .047, .052), (-.35, .597, .028, .030), (-.46, .577, .013, .016)]])
C = {k: hexc(v) for k, v in dict(
    heron=dict(back='#8d99a8', dark='#5c6776', prim='#272b33', neck='#e6e2da', under='#dcd9d3', stripe='#17181d', bill='#d59f3c', billd='#86652c', leg='#a08a50', legd='#5f5230', skin='#c9b545', plume='#cfd3d6'),
    bittern=dict(back='#a07c4a', dark='#5b3f22', prim='#6a4626', neck='#cda873', under='#dcc391', stripe='#2b1c0f', bill='#b7a04e', billd='#65562a', leg='#83934b', legd='#4c5a2a', skin='#a9a550', plume='#c39c62'),
    heronqueen=dict(back='#aebbc8', dark='#66768a', prim='#38445a', neck='#efede8', under='#e8e7e4', stripe='#2a3446', bill='#dcb865', billd='#8d6d34', leg='#a9986a', legd='#5e5742', skin='#d9b24a', plume='#e9edf0'))[KIND].items()}
RES = (.00108 if not QUEEN else .00092) * (1 if not PRE else 2.0)
# ---------------------------------------------------------------- body, neck and head: one skin
b = Body('body', res=RES, tris=5600 if not QUEEN else 9500, tex=1.0 if not BITT else 1.5)
b.tube([[*(H.pt(z, 0, -.012) * [0, 1, 1]), r, .014] for z, r in ((.11, .018), (.05, .024), (-.05, .024), (-.16, .018), (-.24, .010))], [('chest', 0), ('hips', .4)], k=.006)      # the ridge of the back, between the wings
zs = [.165, .12, .05, -.05, -.15, -.25, -.33, -.38]; b.tube([[*H.pt(z, 0) * [0, 0, 1] + [0, float(H.f(z)[0]), 0], float(H.f(z)[1]) - .005, float(H.f(z)[2]) - .004] for z in zs], [('chest', 0), ('hips', .36), ('tail', .84)], k=.01)
b.ball([0, .668 + dy, .115], [.050 * fat, .062 * fat, .062], 'chest', k=.03); b.ball([.028, .640 + dy, .06], [.036, .044, .075], 'chest', k=.025, rot=(-.25, 0, 0))         # keel and breast
b.ball([.045 * fat, .628 + dy, .0], [.036, .058, .052], [('l_thigh', 0)], k=.028, rot=(.2, 0, 0))                                                      # thigh in its feathers
b.tube([[.045, HY + .0, .008, .034, .042], [.053, HY - .045, .030, .0225, .029], [.0565, HY - .045 - .075 * LK, .0215, .0125, .0150], [.0578, HY - .045 - .125 * LK, .0115, .0088, .0100]], [('l_thigh', 0), ('l_shin', .42)], k=.016)     # the feathered shank
nr = [.058, .047, .036, .0285, .0245, .0215, .0195, .0190] if not BITT else [.072, .066, .060, .054, .047, .040, .032, .025]
np_ = [[0, .672 + dy, .085], N[0], [0, (N[0][1] + N[1][1]) / 2 + .0, N[1][2] - .022 if not BITT else N[1][2] - .018], N[1], N[2], N[3], N[4], [0, hy - .002, hz - .012]]
b.tube([[*p, r * .92, r * 1.06] for p, r in zip(np_, nr)], NB, k=.022)
if BITT: b.ball([0, ny(.06), .19], [.046, .055, .045], 'neck0', k=.03)
h = lambda x, y, z: [x, hy + y, hz + z]
b.tube([h(0, -.002, -.030) + [.0135, .0150], h(0, .007, -.010) + [.0200, .0205], h(0, .0085, .012) + [.0205, .0215], h(0, .005, .034) + [.0158, .0175], h(0, .001, .056) + [.0112, .0130]], 'head', k=.012)
b.tube([h(.0125, .0195, -.004) + [.0045], h(.0172, .0185, .010) + [.0050], h(.0162, .0135, .026) + [.0042], h(.0110, .008, .046) + [.0025]], 'head', k=.006)     # the brow: a hard line over the eye
b.ball(h(.0125, -.006, .004), [.0085, .011, .016], 'head', k=.010)                                                                                          # cheek
b.ball(h(.0225, .0085, .0165), [.0090, .0080, .0090], 'head', k=.005, op='cut')                                                                              # socket
b.tube([h(.0165, .0125, .0055) + [.0016], h(.0196, .0143, .0145) + [.0024], h(.0176, .0095, .0250) + [.0018]], 'head', k=.002); b.tube([h(.0165, .0095, .0065) + [.0014], h(.0185, .0028, .0150) + [.0017], h(.0165, .0070, .0245) + [.0014]], 'head', k=.002)   # lids
b.tube([h(.0150, .0035, .029) + [.0022], h(.0115, .0022, .050) + [.0020]], 'head', k=.004, op='cut')                                                          # the groove from eye to bill
b.tube([h(.0165, -.0055, .016) + [.0012], h(.0135, -.0058, .036) + [.0015], h(.0125, -.0055, .062) + [.0016]], 'head', k=.002, op='cut')                        # the gape, back under the eye
b.keep = lambda v: .85 * sst(hz - .035, hz - .01, v[:, 2]) * sst(hy - .03, hy - .015, v[:, 1])
LN = Line([[0, hy + .001, hz + .10], [0, hy + .003, hz + .02], [0, hy - .002, hz - .015], N[4], N[3], N[2], N[1], [0, N[0][1] - .02, .175], [0, .675 + dy, .09], [0, .66 + dy, -.05], [0, .615 + dy, -.25], [0, .57 + dy, -.46]])
gN, gB = LN.g(np.array([N[0], [0, .66 + dy, -.05]])); headz = lambda P: sst(hz - .034, hz - .012, P[:, 2]) * sst(hy - .04, hy - .02, P[:, 1])
def flow(P, N_):
    d = LN.d(P); leg_ = (sst(HY - .01, HY - .045, P[:, 1]) * sst(.02, .03, np.abs(P[:, 0])))[:, None]; return d * (1 - leg_) + V(0, -1, -.15) * leg_ + (V(0, -.35, 0) if BITT else V(0, -.12, 0))
def fsize(P):
    g = LN.g(P); hd = headz(P); t = sst(gN - .16, gB - .05, g); L = .0125 + .0165 * t; W = .0062 + .0088 * t
    if BITT: L = L * 1.35 + .008 * sst(.06, .16, g) * sst(gN + .1, gN, g); W = W * 1.1
    lg = sst(HY - .02, HY - .06, P[:, 1]); return L * (1 - .55 * hd) * (1 - .45 * lg), W * (1 - .50 * hd) * (1 - .45 * lg)
bald = lambda P: 1 - headz(P) * sst(hz + .022, hz + .034, P[:, 2]) * sst(hy + .012, hy + .004, P[:, 1])
b.coats = [Down(flow, fsize, kind='feather', height=lambda P: fsize(P)[1] * (.10 if not BITT else .16), cover=2.6, fray=.12, seed=3, where=bald, curl=.10, tufts=700 if not QUEEN else 1300,
    tuft=lambda P: ((.12 + 1.2 * sst(gN + .1, gN - .05, LN.g(P)) * sst(.10, .2, LN.g(P)) * sst(.5, .9, np.abs(P[:, 0]) * 0 + 1)) * (1 - headz(P)) * sst(-.02, .06, P[:, 2]) * sst(HY - .045, HY - .02, P[:, 1]) + .25 * sst(hz + .0, hz - .02, P[:, 2]) * headz(P), 1.25, .20 if not BITT else .30))]
def lock(c, name, a=.35, m=.62): return 1 + a * (swatch(name, c.t * .3 + c.id * 7, c.s * .7 + c.id * 3) - m)              # Chris's own brush strokes, one stroke per feather
def paint(c):
    P, up, x, y, z = c.P, c.N[:, 1], c.ax, c.y, c.z; g = LN.g(P); hd = headz(P); nk = sst(gN + .08, gN - .03, g); fr = c.N[:, 2]; col = mix(C['under'], C['back'], sst(-.30, .35, up)); col = mix(col, C['dark'], sst(.5, .95, up) * .35)
    T = LN.d(P); front = -(c.N * np.cross(np.cross(T, V(0, 0, 1)), T)).sum(1) * -1; front = c.N[:, 2] * .9 - up * .35                       # toward the throat side
    ncol = mix(C['neck'], mix(C['back'], C['neck'], .45), sst(.05, -.75, front) * .75); col = mix(col, ncol, nk); s, t = np.where(c.hair > 0, c.s, .5), np.abs(c.t); col = mix(col, mix(C['under'], C['back'], .22), sst(HY - .015, HY - .05, y))
    if not BITT:
        dcol = C['stripe'] if not QUEEN else mix(C['stripe'], C['dark'], .45); dash = sst(.014, .008, np.abs(x - .0075)) * sst(.35, .75, front) * nk * sst(gN - .01, gN - .07, g) * sst(.17, .24, g); col = mix(col, dcol, dash * sst(.62, .35, t) * sst(.25, .45, s) * (c.id > .28) * .92)        # the broken lines down the throat
        if not QUEEN: col = mix(col, C['stripe'], sst(.55, .1, np.abs(up + .12)) * sst(.10, .04, z) * sst(-.22, -.1, z) * (1 - nk) * sst(HY - .015, HY + .005, y) * .5)
        col = mix(col, C['stripe'] if not QUEEN else mix(C['stripe'], C['dark'], .35), hd * sst(.0055, .0085, x) * sst(hy + .0165, hy + .0205, y) * sst(hz + .036, hz + .022, z) * .95)          # the dark brow running back into the crest
        col = mix(col, C['stripe'], hd * sst(hz + .004, hz - .012, z) * sst(hy + .004, hy + .014, y) * sst(.004, .008, x) * (.85 if not QUEEN else .6))
    else:
        big = sst(gN - .10, gB, g); col = mix(col, C['stripe'], sst(.40, .16, t + .25 * noise(P, 90)) * sst(.12, .3, s) * (.45 + .45 * sst(.3, .8, c.id)) * (1 - .75 * hd)); col = mix(col, C['dark'], sst(.2, .8, np.sin(s * 15 + c.id * 5)) * sst(.35, .7, t) * .30 * big)     # a dark shaft streak, fine bars at the edge
        col = mix(col, C['stripe'], hd * sst(hy + .012, hy + .0195, y) * .9); mou = sst(.006, .003, np.abs(y - (hy - .010 - (hz + .03 - z) * .35))) * hd * sst(hz + .036, hz + .02, z); col = mix(col, C['stripe'], mou * .85)                     # dark cap, moustache
        col = mix(col, C['under'], sst(.75, 1.0, front) * nk * .4)
    col = mix(col, col * .70, sst(.86, 1.0, t) * .55); col = mix(col, col * 1.10, sst(.55, .95, s) * .6); col = col * lock(c, 'fur2', .34)[:, None]
    lore = hd * sst(hz + .020, hz + .034, z) * sst(hy + .0115, hy + .006, y); col = mix(col, C['skin'], lore * .95); ec = np.linalg.norm(np.stack([x, y, z], 1) - V(*h(.0165, .0095, .0155)), axis=1); col = mix(col, C['skin'] * .85, sst(.0125, .0105, ec) * .9); col = mix(col, C['stripe'], sst(.0098, .0088, ec) * .8)
    col = mix(col, C['stripe'] * .8, hd * sst(.0022, .0010, np.abs(y - (hy - .0056))) * sst(hz + .012, hz + .02, z) * .8); return col * (1 + .10 * fbm(P, 14, 3))[:, None]
b.paint = paint
# ---------------------------------------------------------------- the bill
BL = {'heron': .155, 'bittern': .125, 'heronqueen': .172}[KIND]; R1 = .0011 * (1.6 if PRE else 1); q = Body('billU', mat='horn', res=R1 * .8, tris=520 if not QUEEN else 900, tex=1.8); q.veins = False
q.tube([h(0, .0035, .040) + [.0108, .0090], h(0, .0042, .062) + [.0102, .0086], h(0, .0035, .040 + BL * .45) + [.0072, .0066], h(0, .0008, .040 + BL * .8) + [.0036, .0038], h(0, -.0022, .040 + BL) + [.0007, .0008]], 'head', k=.002)
q.tube([h(0, .0100, .046) + [.0034], h(0, .0095, .040 + BL * .4) + [.0022], h(0, .0036, .040 + BL * .85) + [.0010]], 'head', k=.004); q.tube([h(.0088, .0052, .060) + [.0011], h(.0078, .0050, .082) + [.0010]], 'head', k=.0015, op='cut'); q.tube([h(.0100, .0040, .058) + [.0008], h(.0062, .0025, .040 + BL * .6) + [.0006]], 'head', k=.001, op='cut')
q.ball(h(0, -.0162, .040 + BL * .5), [.03, .0135, BL * .75], None, op='cut', k=.0008)
j = Body('billL', mat='horn', res=R1 * .8, tris=380 if not QUEEN else 700, tex=1.6); j.veins = False
j.tube([h(0, -.0058, .036) + [.0100, .0056], h(0, -.0068, .062) + [.0092, .0052], h(0, -.0062, .040 + BL * .45) + [.0064, .0038], h(0, -.0045, .040 + BL * .8) + [.0032, .0021], h(0, -.0036, .040 + BL * .97) + [.0006, .0006]], 'jaw', k=.002)
q.detail = j.detail = lambda P, N_: .00022 * fbm(P * V(1, 1, .16), 420, 3)
def pbill(c):
    t = (c.z - hz - .040) / BL; col = mix(C['bill'], C['billd'], np.clip(sst(.25, .95, c.N[:, 1]) * .65 * (c.y > hy) + sst(.55, 1.0, t) * .55, 0, .85)); col = mix(col, C['skin'], sst(.16, .0, t) * .6); return col * (.88 + .22 * swatch('fur3', c.y * 40, c.z * 5) + .10 * fbm(c.P * V(1, 1, .1), 300, 2))[:, None]
q.paint = j.paint = pbill
e = eyeball(h(.0132, .0090, .0158), .0078, [.95, .05, .34], 'head', {'heron': '#f0c93c', 'bittern': '#eebf36', 'heronqueen': '#ffb52e'}[KIND], {'heron': '#b67a18', 'bittern': '#a86a18', 'heronqueen': '#b4470f'}[KIND], .0009, pupil=.42, tex=3.0 if QUEEN else 2.6, tris=360 if not QUEEN else 700)
# ---------------------------------------------------------------- legs
g = Body('legs', mat='horn', res=.00125 * (1.5 if PRE else 1), tris=2600 if not QUEEN else 4200, tex=.85)
tips = leg(g, [.048, HY - .02, .015], [.054, HY - .05, .030], [.06, .262 * LK, -.022], [.06, .018, .010], .0080, [(-.52, .088, 3), (.03, .104, 3), (.60, .090, 3), (pi + .15, .062, 2)], ('l_thigh', 'l_shin', 'l_tarsus', 'l_foot')); claws(g, tips, .010, 'l_foot')
g.coats = [Down(lambda P, N_: np.where(P[:, 1:2] > .032, V(0, -1, 0), unit(np.stack([np.sign(P[:, 0]) * (np.abs(P[:, 0]) - .06), P[:, 0] * 0, P[:, 2] - .01], 1))), lambda P: (.0072, .0062), kind='scale', height=.00055, cover=2.2, seed=5, curl=.03)]
g.keep = lambda v: .5 * sst(.05, .03, v[:, 1])
def pleg(c):
    col = mix(C['leg'], C['legd'], sst(.2, -.9, c.N[:, 2]) * .45 + .20 * (c.id - .5)); col = mix(col, C['legd'], sst(.80, 1.0, np.abs(c.t)) * .5 + sst(.2, 0, c.s) * .3 * c.hair); ank = sst(.03, .01, np.abs(c.y - .262 * LK)); col = mix(col, C['legd'], ank * .35)
    cl = np.min([np.linalg.norm(np.stack([c.ax, c.y, c.z], 1) - V(*(t + d * .007)), axis=1) for t, d, _ in tips], 0); col = mix(col, hexc('#1b1712'), sst(.0080, .0055, cl)); return col * (1 + .28 * (swatch('fur3', c.t * .3 + c.id * 5, c.s * .6 + c.id) - .6))[:, None]
g.paint = pleg; g.veins = lambda c: curse_veins(c.P, 12) * .7
# ---------------------------------------------------------------- the folded wing: a feathered hand under the quills
w = Body('wing', res=.0016 * (1.6 if PRE else 1), tris=1300 if not QUEEN else 2400, tex=.55)
def hp(z, a, l): return H.pt(z, a, l)
rows = []
for z, a, rs in [(.126, 1.25, .016), (.105, 1.25, .044), (.04, 1.18, .058), (-.05, 1.08, .058), (-.14, .98, .044), (-.21, .90, .024)]: rows.append([*hp(z, a, .004), rs * fat, .0065])
w.tube(rows, [('l_wing0', 0), ('l_wing1', .42), ('l_wing2', .80)], k=.004, side=H.pt(0, .9) - H.pt(0, 1.4))
w.coats = [Down(lambda P, N_: np.tile(V(0, -.25, -1), (len(P), 1)), lambda P: (.024, .013), kind='feather', height=.0012, cover=2.4, fray=.12, seed=9)]
w.paint = lambda c: mix(mix(C['back'], C['dark'], .35), C['under'], sst(.1, -.4, c.N[:, 0] * np.sign(c.x)) * .8) * lock(c, 'fur2', .3)[:, None]
# ---------------------------------------------------------------- quills
Q = Quills(); Q.barb = .055 if not QUEEN else .036; HOLD = .12                                                                                  # how far a wing's rear is held to the body when the wing opens
W0, W1, W2 = {'l_wing0': 1}, {'l_wing0': .5, 'l_wing1': .5}, {'l_wing0': .3, 'l_wing1': .4, 'l_wing2': .3}
def held(d, k, to='hips'): r = {n: x * (1 - k) for n, x in d.items()}; r[to] = r.get(to, 0) + k; return r
xk = 1.0 if not QUEEN else 1.35
def row(n, z0, a0, z1, a1, h0, h1, wd, b0, b1, kind, grp, jit=.15, **k):
    for i in range(n):
        u = i / max(1, n - 1); f = lambda p: p[0] + (p[1] - p[0]) * u; r = rng.normal(0, jit, 2) * [.02, .04]; P, U = H.lay((f(z0), f(a0)), (f(z1) + r[0], f(a1) + r[1]), f(h0), f(h1), arch=k.get('arch', 0), sag=k.get('sag', 0)); Q.add(P, wd if np.isscalar(wd) else f(wd), U, b0, b1, kind, grp, q=u, roll=k.get('roll', .10), cam=k.get('cam', .14), asym=k.get('asym', 0), rows=k.get('rows'), thick=k.get('thick', .05))
# from the lowest layer to the top one; u = 0 is the lower edge of the wing, u = 1 near the back
row(6, (-.10, -.14), (1.22, .95), (-.375, -.455), (1.15, .55), (.007, .012), (.010, .016), .0125 * fat, held(W2, .0), held(W2, .25), 'flight', 'prim', asym=-.25)
row(9 if not QUEEN else 12, (.035, -.10), (1.88, .92), (-.205, -.375), (1.62, .62), (.010, .015), (.013, .020), .0170 * fat, W1, held(W1, HOLD), 'flight', 'sec')
row(9 if not QUEEN else 12, (.075, -.045), (1.92, .72), (-.075, -.215), (1.82, .60), (.013, .020), (.0165, .024), .0150 * fat, W1, held(W1, .25), 'covert', 'gc')
row(9 if not QUEEN else 12, (.105, .015), (1.90, .66), (.0, -.105), (1.90, .58), (.015, .023), (.0195, .027), .0135 * fat, W0, W0, 'covert', 'mc')
row(8 if not QUEEN else 11, (.128, .065), (1.84, .64), (.058, -.02), (1.90, .56), (.016, .025), (.0215, .029), .0115 * fat, W0, W0, 'covert', 'lc')
row(7 if not QUEEN else 9, (.146, .105), (1.70, .70), (.092, .040), (1.86, .60), (.012, .024), (.022, .030), .0100 * fat, W0, W0, 'covert', 'lc')
B0, B1 = {'chest': 1}, {'hips': 1}
row(6 if not QUEEN else 7, (.085, .055), (.95, .16), (-.135, -.235), (.98, .16), (.022, .012), (.029, .012), (.0125, .0135), {'chest': .7, 'l_wing0': .3}, held({'l_wing0': .3, 'chest': .3}, .5), 'lance', 'scap', roll=.16)
row(5, (.13, .10), (.70, .05), (.0, -.05), (.85, .07), (.010, .004), (.028, .005), .0120, {'chest': 1}, {'chest': .8, 'l_wing0': .2}, 'covert', 'mant', roll=.12)
for i in range(4):                                                                                        # tail
    a = .10 + .20 * i; P, U = H.lay((-.23, a * 1.6), (-.415 + .008 * i, a * 1.5), -.002, .002); P[-1, 0] += .010 * i; P[:, 1] += np.linspace(0, -.012, 5); Q.add(P, .0140, U, {'tail': 1}, None, 'flight', 'tail', q=i / 3, roll=.05)
def strand(P, wd, up, b0, b1, grp, q=0, n=1, spread=.004, kind='plume', **k):
    P = np.asarray(P, float)
    for i in range(n): o = rng.normal(0, spread, (len(P), 3)) * np.linspace(0, 1, len(P))[:, None] ** 1.2; o[:, 0] = np.where(P[:, 0] + o[:, 0] < .0005, -P[:, 0] + .0005, o[:, 0]); Q.add(P + o, wd, up, b0, b1, kind, grp, q=q, **k)
TH = N[1]
# breast plumes: long soft feathers from the foot of the neck
nb = {'heron': 6, 'bittern': 9, 'heronqueen': 13}[KIND]
for i in range(nb):
    u = (i + .5) / nb; x0 = .003 + .026 * u; L_ = {'heron': .15, 'bittern': .085, 'heronqueen': .27}[KIND] * (1 - .45 * u) * rng.uniform(.8, 1.08); y0 = N[0][1] + (.035 if not BITT else .02 + .07 * rng.random()) - .022 * u; z0 = (.208 if not BITT else .236) - .030 * u * u + (0 if BITT else 0)
    P = [[x0, y0, z0 - .008], [x0 * 1.10, y0 - L_ * .28, z0 + .010], [x0 * 1.10, y0 - L_ * .65, z0 + .004 - .010 * u], [x0 * 1.05, y0 - L_, z0 - .012 - .03 * u + (.02 if QUEEN else 0) * np.sin(i)]]
    strand(P, {'heron': .0052, 'bittern': .0085, 'heronqueen': .0062}[KIND], [.25 * u + .1, .1, 1], {'neck0': .8, 'chest': .2}, {'neck0': .35, 'chest': .65}, 'breast', q=u, n=1 if not QUEEN else 2, kind='plume' if not BITT else 'lance', cam=.10)
if not BITT:                                                                                              # plumes trailing from the shoulders over the wing and past the tail
    for i in range(5 if not QUEEN else 12):
        n = (5 if not QUEEN else 12); u = i / (n - 1); a0, a1 = .15 + .95 * u, .10 + .85 * u; zt = (-.27 - .05 * rng.random()) if not QUEEN else (-.46 - .20 * (1 - u) * rng.uniform(.7, 1.1) - .04); P, U = H.lay((.075 - .02 * u, a0), (max(zt, -.40), a1 * (1 if not QUEEN else 1.35)), .024, .030 if not QUEEN else .036, sag=.05 * rng.normal())
        if QUEEN: ex = np.array([[P[-1][0] * 1.10 + .012 * u, P[-1][1] - .012 - .02 * u, (zt - .40) / 2], [P[-1][0] * 1.15 + .022 * u, P[-1][1] - .065 - .05 * rng.random(), zt]]); P = np.concatenate([P[[0, 1, 2, 4]], ex]); U = np.concatenate([U[[0, 1, 2, 4]], [[.4, .9, -.1], [.5, .7, -.5]]])
        strand(P, .0050 if not QUEEN else .0068, U, {'chest': .8, 'l_wing0': .2}, {'hips': .75, 'chest': .1, 'l_wing0': .15} if not QUEEN else {'hips': .6, 'tail': .4}, 'plume', q=u, n=2, spread=.004 if not QUEEN else .006, cam=.12)
if KIND == 'heron':
    for i in range(2): strand([h(.0035 + .004 * i, .021 - .002 * i, -.006), h(.005 + .004 * i, .025, -.05), h(.007 + .004 * i, .012 - .006 * i, -.115), h(.008 + .005 * i, -.022 - .012 * i, -.170 + .02 * i)], .0034, [.15, 1, .1], {'crest': 1}, None, 'crest', q=i, cam=.2)
    for i in range(4): strand([h(.004 + .003 * i, .022 - .003 * i, -.002), h(.006 + .003 * i, .022 - .004 * i, -.030), h(.007 + .003 * i, .010 - .006 * i, -.060)], .0048, [.3 * i, 1, .1], {'crest': .8, 'head': .2}, None, 'crest', q=i / 4, kind='lance')
if QUEEN:                                                                                                 # the crown: swept back in three ranks, the longest curling at the ends
    for i in range(13):
        u = i / 12; x0 = .0015 + .014 * u; L_ = (.395 - .255 * u ** .8) * rng.uniform(.86, 1.10); lift = (.072 - .056 * u) * rng.uniform(.75, 1.15); y0 = .0225 - .009 * u ** 2
        P = [h(x0, y0 - .002, .010 - .012 * u), h(x0 * 1.3, y0 + lift * .35, -.028), h(x0 * 1.7 + .002, y0 + lift * .85, -.028 - L_ * .33), h(x0 * 2.2 + .006, y0 + lift * .62 - .010 * u, -.028 - L_ * .68), h(x0 * 2.6 + .012, y0 - .020 - .035 * u, -.028 - L_)]
        strand(P, .0088 - .0020 * u, [[.2 + .5 * u, 1, .2], [.3 + .5 * u, 1, .15], [.45, 1, 0], [.5, .9, -.4], [.5, .7, -.7]], {'crest': .7, 'head': .3}, {'crest': 1}, 'crest', q=u, n=1, cam=.22, kind='plume')
    for i in range(6): u = i / 5; strand([h(.003 + .015 * u, .022 - .010 * u, .016 - .012 * u), h(.005 + .017 * u, .031 - .014 * u, -.012), h(.006 + .017 * u, .026 - .020 * u, -.050 - .02 * (1 - u))], .0062, [.35 * u, 1, .15], {'head': .7, 'crest': .3}, None, 'crown', q=u, kind='lance')
    for i in range(16):                                                                                   # ruff down the back of the neck
        u = i / 15; k = LN.g(np.array([N[4]]))[0] * .55 + u * (gN - LN.g(np.array([N[4]]))[0]) * .9; m = int(k * 239); c0, t0 = LN.C[m], LN.T[m]; bk = unit(np.cross(t0, [1, 0, 0])); bk = bk if bk[2] < 0 else -bk; r = .020 + .008 * u; x = .010 * (i % 2) + .003; bn = ['neck4', 'neck3', 'neck2', 'neck1'][min(3, int(u * 4))]; p = c0 + bk * r * .92 + [x, 0, 0]
        strand([p, p + t0 * .035 + bk * .010, p + t0 * .085 + bk * (.014 + .012 * u)], .0058, bk + [.4 * (i % 2), 0, 0], {bn: 1}, None, 'ruff', q=u, kind='lance', cam=.12)
Q.build([n for n, _, _ in BONES] + ['r_' + n[2:] for n, _, _ in BONES if n.startswith('l_')], (.0044 if not QUEEN else .0036) * (1.7 if PRE else 1), .0032)
top, bot = Blades('quills', Q, 1, 1.0), Blades('under', Q, -1, .28)
# half of the light model's bones must match the kit's order
ORDER = [n for n, _, _ in BONES]
def feather(c):
    c = quill_ctx(c); s, t, a = c.fs, c.ft, np.abs(c.ft); is_ = lambda *n: np.isin(c.grp, n); col = np.tile(C['back'], (len(s), 1)); fl, br = is_('prim', 'sec'), is_('breast')
    col = mix(col, C['prim'], is_('prim', 'tail') * (.95 if KIND != 'bittern' else .8)); col = mix(col, mix(C['dark'], C['prim'], .35 + .35 * (1 - c.fq)), is_('sec') * .85); col = mix(col, mix(C['back'], C['dark'], .35), is_('gc') * 1.); col = mix(col, C['back'] * 1.03, is_('mc') * 1.); col = mix(col, mix(C['back'], C['under'], .25), is_('lc') * 1.)
    if KIND == 'heron': col = mix(col, C['stripe'], is_('lc') * sst(.16, .04, c.fq) * .9)                    # the black bend of the wing
    col = mix(col, C['plume'], is_('plume', 'scap') * (.70 if not BITT else 0)); col = mix(col, C['back'], is_('scap', 'mant') * .5); col = mix(col, mix(C['neck'], C['plume'], .5), br * .9)
    if not BITT: col = mix(col, C['stripe'] if not QUEEN else mix(C['plume'], C['dark'], sst(.62, 1.0, s) * .7 * sst(.75, .2, c.fq)), is_('crest', 'crown') * (1. if not QUEEN else .95)); col = mix(col, C['neck'], is_('ruff') * .8)
    if QUEEN: col = mix(col, mix(C['dark'], C['stripe'], .4), sst(.35, .95, s) * is_('scap', 'gc', 'mc', 'lc') * .42); col = mix(col, C['plume'], sst(.72, .90, a) * fl * sst(.05, .3, s) * .55); col = mix(col, C['plume'], sst(.80, .97, s) * is_('gc', 'mc', 'lc', 'scap', 'sec') * .75); col = mix(col, C['dark'], sst(.30, .05, a) * is_('plume', 'crest') * .35)
    if BITT:
        bar = sst(.0, .55, np.sin(s * c.fl * 420 + a * 2.2 + c.fid * 6 + 1.1 * np.sin(c.fid * 40))); col = mix(col, C['stripe'], bar * fl * .62); col = mix(col, C['under'], is_('breast') * .55 + is_('gc', 'mc', 'lc') * sst(.55, .85, a) * .55)
        col = mix(col, C['stripe'], sst(.50, .18, a + .22 * np.sin(s * 22 + c.fid * 9)) * sst(.08, .3, s) * is_('scap', 'mant', 'gc', 'mc', 'lc') * .82); col = mix(col, C['stripe'], sst(.42, .12, a) * br * .65)
    elif not QUEEN: col = mix(col, C['under'], sst(.75, .98, a) * is_('gc', 'mc', 'lc', 'sec') * .30 + sst(.86, 1., s) * is_('gc', 'mc', 'lc') * .35)
    col = mix(col, col * .62, sst(.22, .0, s) * .7 * (1 - is_('crest', 'crown', 'plume'))); shaft = sst(.075, .02, a) * sst(1., .7, s); col = mix(col, mix(col * .55, C['neck'], .25), shaft * .6)
    st = swatch('fur2', t * .32 + c.fid * 7, s * c.fl * 5 + c.fid * 3); bb = np.sin((s * c.fl / Q.pitch - a * c.fw * 1.5 / Q.pitch) * 2 * pi); col = col * (1 + .36 * (st - .62) + .05 * bb + .16 * (c.fid - .5))[:, None]; col = mix(col, col * .55, c.sp * (.70 * fl + .15))
    if c.under: col = mix(col, C['under'] * (.85 if not BITT else .8), (.45 if not QUEEN else .5) * (1 - is_('crest', 'plume', 'breast') * 1.))
    return col
top.paint = bot.paint = feather
top.veins = bot.veins = lambda c: curse_veins(c.P, 10) * .8
parts = [b, q, j, e, g, w, top, bot]
if QUEEN:                                                                                                 # water-worn pearls: one on her brow, a string round the foot of her neck
    pr = Body('pearls', mat='eye', res=.0010 * (1.5 if PRE else 1), tris=3000, tex=.8); pr.veins = False; pr.ball(h(0, .0262, .0060), [.0074, .0070, .0086], 'head', k=.0003)
    for i, (x, y, z, r) in enumerate([(.0078, .0238, -.0010, .0040), (.0122, .0200, -.0080, .0033), (.0150, .0150, -.0145, .0027)]): pr.ball(h(x, y, z), r, 'head', k=.0003)
    neck_ = [o for o in b.ops if o['op'] == 'add']
    for m, (n, f_, drop, r0) in enumerate([(17, .50, .030, .0072), (21, .12, .040, .0058)]):
        c0 = np.array(N[0]) * (1 - f_) + np.array(N[1]) * f_
        for i in range(n):
            u = i / (n - 1); a = pi * u; r = r0 * (1 - .50 * sst(0, .8, u)); p = hug(neck_, c0 + [0, -drop * sst(.42, 0, u), 0], [np.sin(a), 0, np.cos(a)], r * .55)
            if p is None: continue
            pr.ball(p * [1, 1, 1] if u > 0 else p * [0, 1, 1], [r, r * .94, r], [('neck0', 0)] if m == 0 else 'chest', k=.0003)
            if i == 0: pr.ball(p * [0, 1, 1] + [0, -r - .0085, .003], [.0078, .0098, .0078] if m == 0 else [.0098, .0125, .0098], 'neck0' if m == 0 else 'chest', k=.0003)
    pr.glow = lambda c: .42 * sst(.013, .010, np.linalg.norm(c.P - V(*h(0, .0262, .0060)), axis=1)) + .05
    pr.paint = lambda c: mix(mix(hexc('#d6cfd6'), hexc('#b3c2d4'), .5 + .5 * noise(c.P, 160)), hexc('#d8bfbb'), sst(.2, .8, noise(c.P, 90, 4)) * .5) * (.92 + .1 * c.N[:, 1])[:, None]
    parts.append(pr)
Creature(KIND, 'bogmire' if BITT else 'mirrormere', dict(heron='Grey heron', bittern='Bittern', heronqueen='Stillwater, the Heron Queen')[KIND], BONES, atlas=2048 if QUEEN else 1024, vein=26 if not QUEEN else 20).add(*parts).bake(OUT, preview=PRE, q=(78, 38, 60, 54) if not QUEEN else (74, 22, 52, 48))
