# the vulture of the Red Mesas (run by seabirds.py)
BONES = [('root', None, [0, 0, 0]), ('hips', 'root', [0, .200, -.072]), ('chest', 'hips', [0, .400, .060]), ('neck', 'chest', [0, .510, .150]), ('head', 'neck', [0, .580, .212]), ('tail', 'hips', [0, .240, -.215]),
         ('l_leg', 'hips', [.067, .205, 0]), ('l_foot', 'l_leg', [.070, .020, .022]), ('l_wing0', 'chest', [.12, .42, .072]), ('l_wing1', 'l_wing0', [-.031, .43, .429]), ('l_wing2', 'l_wing1', [.734, .44, .327])]
C = {k: hexc(v) for k, v in dict(black='#2b2420', dark='#1b1715', brown='#4b3a2e', edge='#7d6753', grey='#6d655d', greyd='#4c4641', red='#b23a2c', redd='#6e1f1c', redl='#cf6a55', wart='#d9a08c', bone='#ddd2bb', boned='#a8977c', leg='#c9b3a2', legd='#8d7566', claw='#231e1b').items()}
R = .0024
b = Body('body', res=R * RK, tris=6000, tex=1.2)
b.tube([[0, .236, -.245, .022, .016], [0, .248, -.205, .050, .040], [0, .274, -.140, .082, .080], [0, .312, -.060, .107, .120], [0, .368, .005, .117, .132], [0, .435, .052, .112, .108], [0, .475, .092, .090, .086], [0, .500, .122, .066, .062]], [('tail', 0), ('hips', .16), ('chest', .52)], k=.02)
b.ball([0, .235, -.035], [.098, .080, .105], 'hips', k=.06); b.ball([.050, .375, .085], [.058, .080, .055], 'chest', k=.05); b.ball([.070, .455, .048], [.050, .046, .062], 'chest', k=.045); b.ball([0, .505, .055], [.070, .040, .070], 'chest', k=.05)         # breast, shoulders, the hump
b.tube([[.0, .533, .118, .020], [.036, .523, .124, .022], [.057, .497, .137, .023], [.050, .465, .152, .022], [.0, .448, .160, .021]], [('neck', 0)], k=.022)      # the ruff
b.ball([.066, .200, -.030], [.044, .075, .062], 'l_leg', k=.06, rot=(.15, 0, .05)); b.tube([[.068, .165, -.028, .036, .046], [.070, .128, -.034, .026, .032], [.070, .098, -.034, .0185, .023], [.070, .084, -.032, .0125, .015]], 'l_leg', k=.02)
b.shape_noise = lambda P: .0030 * fbm(P * V(1, 1, .6), 20, 2, 3) + .0030 * noise(P, 46, 7) * sst(.44, .48, P[:, 1]) * sst(.08, .12, P[:, 2]); b.keep = lambda v: np.maximum(.5 * sst(.42, .48, v[:, 1]) * sst(.07, .12, v[:, 2]), .15)
ruff = lambda P: sst(.090, .125, P[:, 2] - .15 * (P[:, 1] - .49)) * sst(.415, .455, P[:, 1])
def flow(P, N):
    d = np.tile(V(0, -.75, -.72), (len(P), 1)); f = (sst(.02, .08, P[:, 2]) * sst(.5, .42, P[:, 1]))[:, None]; d = d * (1 - f) + V(0, -1, -.25) * f; leg = sst(.21, .15, P[:, 1])[:, None] * (np.abs(P[:, 2:3] + .03) < .09); d = d * (1 - leg) + V(0, -1, -.12) * leg
    q = P - V(0, .492, .138); r = ruff(P)[:, None]; return d * (1 - r) + (unit(q * V(1, 1, .3)) * .8 + V(0, -.45, -.55)) * r + .12 * np.stack([noise(P, 16, i) for i in range(3)], 1)
def sz(P):
    r = ruff(P); up = sst(.0, -.08, P[:, 2]); l = sst(.17, .11, P[:, 1]); L = .046 + .010 * up; W = .028 + .006 * up; L = L * (1 - r) + .036 * r; W = W * (1 - r) + .0125 * r; return L * (1 - l) + .030 * l, W * (1 - l) + .012 * l
b.coats = [Plumage(flow, sz, kind='feather', height=lambda P: .0014 + .0010 * ruff(P), cover=3.4, fray=1.0, seed=5, curl=.13, tufts=330, tuft=lambda P: (np.maximum(sst(.14, .10, P[:, 1]) * .5, ruff(P)), 1.15, .30))]
def coat_col(c, base, dk, pl, es=.45, st=.30):
    at = np.abs(c.t); e = np.maximum(sst(.62, .95, c.s), sst(.62, .98, at) * sst(.2, .5, c.s)); col = mix(base, dk, sst(.75, .1, c.s) * .55); col = mix(col, pl, e * es); return col * (1 + st * (stroke('fur2', c) - .55))[:, None]
def paint(c):
    base = mix(C['black'], C['brown'], .15 + .45 * np.clip(c.id - .4, 0, 1) + .20 * sst(.0, .8, c.N[:, 1])); base = mix(base, C['dark'], ruff(c.P) * .45 * (1 - c.id)); base = mix(base, C['dark'], sst(.18, .10, c.y) * .4); return coat_col(c, base, C['dark'], C['edge'], .52 - .25 * ruff(c.P)) * (.95 + .12 * noise(c.P, 12))[:, None]
b.paint = paint
# the bare head and neck: red wrinkled skin
k = Body('headskin', res=.0011 * RK, tris=2300, tex=2.6)
k.tube([[0, .478, .112, .040, .040], [0, .508, .148, .0325, .034], [0, .537, .177, .0268, .0285], [0, .560, .197, .0245, .0265], [0, .578, .214, .0240, .0260]], [('chest', 0), ('neck', .22), ('head', .82)], k=.02)
k.ball([0, .5860, .2280], [.0275, .0265, .0375], 'head', k=.016, rot=(.18, 0, 0)); k.ball([0, .5770, .2580], [.0190, .0190, .0260], 'head', k=.014, rot=(.22, 0, 0)); k.ball([.0135, .5690, .2360], [.0150, .0160, .0270], 'head', k=.012)
k.tube([[.0130, .6055, .2170, .0045], [.0215, .6035, .2320, .0052], [.0205, .5975, .2460, .0046], [.0150, .5930, .2570, .0034]], 'head', k=.007)          # brow fold
k.ball([.0275, .5925, .2360], [.0085, .0066, .0092], 'head', k=.004, op='cut'); k.tube([[.0225, .5895, .2270, .0024], [.0250, .5862, .2360, .0028], [.0220, .5880, .2450, .0023]], 'head', k=.003)
k.tube([[.0195, .5850, .2100, .0042], [.0215, .5790, .2075, .0046], [.0195, .5730, .2095, .0040]], 'head', k=.004); k.ball([.0265, .5795, .2115], [.0050, .0056, .0042], 'head', k=.002, op='cut')       # the ear
for a, bb in (((.0145, .5600, .205), (.0175, .5480, .180)), ((.0030, .5560, .222), (.0020, .5350, .196))): k.tube([[*a, .0040], [(a[0] + bb[0]) / 2 + .001, (a[1] + bb[1]) / 2 - .001, (a[2] + bb[2]) / 2, .0055], [*bb, .0045]], [('head', 0), ('neck', .4)], k=.007)       # slack folds under the throat
NX = unit(V(0, .70, .71))
def wr(P): s_ = (P - V(0, .50, .14)) @ NX; w = np.sin((s_ + .006 * noise(P, 55)) * 620) * sst(.105, .06, s_); cr = np.sin((P[:, 0] * 1.0 + .004 * noise(P, 70)) * 800) * sst(.600, .606, P[:, 1]); return w, cr
k.shape_noise = lambda P: .0013 * wr(P)[0] * (.6 + .4 * noise(P, 30)) + .0006 * wr(P)[1] + .0007 * noise(P, 130)
def wrinkle(P): d1, d2, i = cells(P * V(1, 1, 1), 230); n = np.abs(noise(P + .004 * np.stack([noise(P, 90, q) for q in range(3)], 1), 150)); return sst(.0, .22, n), sst(.42, .12, d1) * (i > .72)
def kd(P, N): n, w = wrinkle(P); return .00055 * n + .0007 * w
k.detail = kd; k.keep = lambda v: sst(.55, .57, v[:, 1]) * .5
def kp(c):
    n, w = wrinkle(c.P); g = fbm(c.P, 60, 3); a, cr = wr(c.P); col = mix(C['red'], C['redl'], .30 * sst(.1, .6, g) + .25 * sst(.3, .9, c.N[:, 1])); col = mix(col, C['redd'], np.clip(.55 * (1 - n) + .35 * sst(.0, -.9, a) * sst(.60, .56, c.y) + .3 * sst(.0, -.6, g), 0, .85)); col = mix(col, C['wart'], w * .55); col = mix(col, C['redd'] * .8, sst(.545, .500, c.y - .3 * (c.z - .15)) * .5)
    p = np.stack([c.ax, c.y, c.z], 1); r = np.linalg.norm((p - V(.0235, .5925, .2360)) * V(.4, 1.1, .85), axis=1); col = mix(col, hexc('#4a2230'), sst(.0125, .0070, r) * .8); er = np.linalg.norm(p - V(.0235, .5795, .2110), axis=1); col = mix(col, hexc('#3a1416'), sst(.0060, .0030, er)); br = sst(.62, .75, noise(c.P * V(1, 1, .5), 330)) * sst(.594, .604, c.y); col = mix(col, C['dark'], br * .55)
    st = swatch('skin', c.x * 9 + c.z * 4, c.y * 9); return col * (1 + .30 * (st - .5))[:, None]
k.paint = kp; k.veins = lambda c: curse_veins(c.P, 26)
u = Body('bill', mat='horn', res=.0009 * RK, tris=900, tex=2.0); u.veins = False
u.tube([[0, .5775, .2690, .0140, .0145], [0, .5745, .2850, .0118, .0135], [0, .5700, .3000, .0104, .0135], [0, .5630, .3140, .0084, .0118], [0, .5525, .3230, .0058, .0086], [0, .5405, .3255, .0032, .0050], [0, .5305, .3230, .0009, .0014]], 'head', k=.003); u.ball([0, .5820, .2790], [.0092, .0080, .0150], 'head', k=.006)
u.ball([.0095, .5800, .2815], [.0070, .0032, .0064], 'head', k=.0015, op='cut', rot=(.3, 0, 0)); u.tube([[.0135, .5665, .2660, .0026], [.0118, .5635, .2830, .0026], [.0092, .5590, .2990, .0022]], 'head', k=.002)
u.detail = lambda P, N: .00020 * fbm(P * V(1, 1, .35), 420, 3)
def bp(c): f = sst(.292, .278, c.z + .3 * (c.y - .57)); col = mix(C['bone'], C['boned'], .2 + .6 * fbm(c.P * V(1, .5, 1), 130, 3) * .5 + .3 * sst(.560, .535, c.y)); col = mix(col, mix(C['red'], C['redl'], .35), f); return mix(col, hexc('#2c1211'), sst(.0064, .0036, np.linalg.norm((np.stack([c.ax, c.y, c.z], 1) - V(.0085, .5800, .2815)) * V(.4, 1.3, .8), axis=1)))
u.paint = bp
j = Body('jaw', mat='horn', res=.0009 * RK, tris=360, tex=1.6); j.veins = False; j.tube([[0, .5590, .2620, .0118, .0062], [0, .5560, .2800, .0096, .0060], [0, .5520, .2960, .0074, .0056], [0, .5475, .3080, .0040, .0036], [0, .5465, .3135, .0010, .0010]], 'head', k=.002); j.paint = lambda c: mix(mix(C['bone'], C['boned'], .4 + .4 * noise(c.P, 160)), C['red'], sst(.286, .270, c.z))
e = eyes([.0208, .5925, .2362], .0072, '#7a4a2a', pupil=.62, look=(.90, .02, .42))
g = Body('feet', mat='skin', res=.0014 * RK, tris=1900, tex=.8); g.tube([[.070, .102, -.0330, .0110, .0125], [.070, .078, -.0300, .0122, .0140], [.070, .050, -.0120, .0100, .0118], [.070, .028, .0060, .0112, .0125], [.070, .016, .0160, .0125, .0125]], 'l_leg', k=.006)
tips = foot(g, None, (.070, .0105, .0200), [(-26, .062), (3, .078), (32, .060)], .0082, k=.006, hind=(172, .036)); g.shape_noise = lambda P: .0006 * noise(P, 120); scutes(g, .0078, .0080, .0008); g.veins = lambda c: curse_veins(c.P, 20)
g.paint = lambda c: mix(mix(C['leg'], C['legd'], sst(.55, .1, c.s) * .65 + .2 * sst(0, .6, noise(c.P, 40))), hexc('#ddcbbb'), sst(.3, .9, c.N[:, 1]) * .25) * (.90 + .18 * c.id)[:, None]
h = Body('claw', mat='horn', res=.0012 * RK, tris=520, tex=.7); h.veins = False; claws(h, tips, .024, .0052); h.paint = lambda c: C['claw'] * (1 + .4 * noise(c.P, 180))[:, None]
# wings: long and broad, seven ragged fingers
class VW(Wing):
    def W(s, P, names, hand=False):
        ax = np.abs(P[:, 0]); back = np.interp(ax, s.E[:, 0], s.E[:, 2]) - P[:, 2]; u_ = ax - s.tr * back; w1 = sst(.108, .608, u_); w2 = np.ones(len(P)) if hand else sst(.405, .739, u_); wc = sst(.125, .055, ax) * (0 if hand else 1); M = np.zeros((len(P), len(names)))
        for sd, on in (('l_', P[:, 0] >= 0), ('r_', P[:, 0] < 0)):
            for n, w in (('wing0', 1 - np.maximum(w1, w2)), ('wing1', np.maximum(w1, w2) - w2), ('wing2', w2)): M[:, names.index(sd + n)] = w * (1 - wc) * on
        M[:, names.index('chest')] = wc; return M / M.sum(1, keepdims=True)
w = VW([[.03, .428, .112], [.12, .430, .125], [.26, .434, .115], [.40, .438, .092], [.54, .441, .100], [.64, .442, .108], [.78, .440, .085], [.90, .437, .045]], ((.03, .12, .26, .40, .54, .64, .78, .90), (.130, .150, .160, .145, .120, .100, .065, .028)), ((.03, .12, .3, .55, .7, .90), (.014, .017, .015, .011, .008, .005)), .40, .64)
a = w.arm(R, 2300, .035, .905, tex=.62, droop=.3)
a.coats = [Plumage(lambda P, N: V(.22, 0, -1) + V(.5, 0, 0) * sst(.6, .85, np.abs(P[:, 0]))[:, None] + .15 * np.stack([noise(P, 14, i) for i in range(3)], 1), lambda P: (.022 + .036 * np.clip(w.cf(P), 0, 1), .0140 + .013 * np.clip(w.cf(P), 0, 1)), kind='feather', height=.0016, cover=3.2, fray=1.0, seed=11, curl=.12)]
a.paint = lambda c: coat_col(c, mix(C['black'], C['brown'], .30 + .5 * np.clip(c.id - .4, 0, 1)), C['dark'], C['edge'], .50)
rg = np.random.default_rng(12); J = lambda q=1.: q * rg.uniform(-1, 1)
s = Quills('sec', res=R * RK, tris=2500, tex=.55); n = 17
for i in range(n): q = i / (n - 1); x = .085 + q * .565; r = w.at(x); c_ = np.interp(x, *w.ac); s.quill(r - A(0, .004, c_ * .45), tab(q, (0, 3), (.75, 6), (1, 14)) + J(2.5), tab(q, (0, .205), (.3, .210), (.6, .185), (1, .165)) * (1 + J(.08)), .0275, .0029, tilt=.17, droop=.04, square=.5, f=q, grp='sec')
for i in range(15): q = i / 14; x = .09 + q * .56; r = w.at(x); c_ = np.interp(x, *w.ac); s.quill(r + A(0, .0038, -c_ * .55), 6 + 6 * q + J(2), .120 - .015 * q, .0255, .0027, tilt=.15, droop=.03, square=.5, f=q, grp='gc')
s.relief(.0008); s.wmat = lambda P, names: w.W(P, names)
p = Quills('prim', res=R * RK, tris=2700, tex=.55); n = 10
for i in range(n): q = i / (n - 1); x = .655 + q * .215; r = w.at(x); c_ = np.interp(x, *w.ac); p.quill(r - A(0, .003, c_ * .5), tab(q, (0, 26), (.3, 39), (.6, 55), (.85, 69), (1, 79)) + J(2), tab(q, (0, .165), (.35, .220), (.65, .265), (.88, .255), (1, .200)) * (1 + J(.05)), .0250 - .003 * q, .0029, tilt=.17, bend=.05 + .06 * q, lift=.05 * q, finger=tab(q, (0, 0), (.3, .18), (.5, .40), (1, .42)), f=q, grp='pri')
for i in range(9): q = i / 8; x = .66 + q * .19; r = w.at(x); c_ = np.interp(x, *w.ac); p.quill(r + A(0, .003, -c_ * .45), tab(q, (0, 18), (.5, 40), (1, 72)), .115 - .030 * q, .0205, .0026, tilt=.15, f=q, grp='gc')
p.relief(.0008); p.wmat = lambda P, names: w.W(P, names, hand=True)
def qp(body):
    def f(c):
        k_ = body.co(c.P); at = np.abs(k_.t); un = sst(.15, -.15, c.N[:, 1]); gc = k_.is_('gc'); st = swatch('fur2', k_.v * 2.2 + k_.rnd * 5, at * .35 + k_.rnd * 3); base = mix(C['black'], C['dark'], .5 * k_.rnd); base = mix(base, C['brown'], gc * .5); base = mix(base, mix(C['grey'], C['greyd'], .25 + .5 * k_.rnd), un * (1 - gc) * sst(.98, .55, k_.v) * .85)
        ed = np.maximum(sst(.82, .99, k_.v), sst(.80, 1, at)); col = mix(base, C['edge'], ed * (.28 + .28 * gc) * (1 - .4 * un)); col = mix(col, hexc('#8a7a69'), sst(.075, .03, at) * .6); tear = sst(.30, .55, noise(np.stack([k_.v * k_.L * 60 - at * 1.5, k_.rnd * 40, k_.t * .3], 1), 1.0)) * sst(.35, 1, at); return mix(col, C['dark'], tear * .5) * (1 + .42 * (st - .55))[:, None]
    return f
s.paint, p.paint = qp(s), qp(p)
t = Quills('tail', res=.0022 * RK, tris=1400, tex=.55)
for i in range(6): q = i / 5; t.quill((.005 + .011 * q, .244 - .0035 * i, -.205), 1 + 6 * q + J(.6), (.245 - .02 * q) * (1 + J(.05)), .0190, .0029, 'tail', tilt=-.10, pitch=-.34, square=.4, f=q, grp='t')
t.relief(.0007); t.wmat = lambda P, names: np.eye(len(names))[[names.index('tail')] * len(P)]; t.paint = qp(t)
Creature('vulture', 'mesas', 'Vulture', BONES, atlas=1024, vein=12).add(b, k, u, j, e, g, h, a, s, p, t).bake(OUT, preview=PRE, q=(78, 56, 62, 55))
