# the Atlantic puffin (run by seabirds.py)
BONES = [('root', None, [0, 0, 0]), ('hips', 'root', [0, .072, -.018]), ('chest', 'hips', [0, .106, .030]), ('neck', 'chest', [0, .134, .053]), ('head', 'neck', [0, .150, .062]), ('jaw', 'head', [0, .145, .088]), ('tail', 'hips', [0, .070, -.066]),
         ('l_leg', 'hips', [.022, .062, .002]), ('l_foot', 'l_leg', [.022, .006, .006]), ('l_wing0', 'chest', [.034, .129, .050]), ('l_wing1', 'l_wing0', [.105, .127, 0]), ('l_wing2', 'l_wing1', [.150, .120, .02])]
C = {k: hexc(v) for k, v in dict(white='#e8e4db', soft='#b9b8b6', ink='#1f1f25', inkl='#3e3c42', inkb='#2b2623', face='#d9d8d4', faced='#a3a4a8', slate='#4f6077', yel='#e3bb4a', red='#cf3f1f', redd='#a52c18', org='#dd7527', orgd='#b4541a', claw='#241d19').items()}
R = .00082
b = Body('body', res=R * RK, tris=4600, tex=1.5)
b.tube([[0, .068, -.088, .010, .007], [0, .0705, -.070, .023, .018], [0, .0765, -.042, .040, .035], [0, .088, -.008, .0505, .0465], [0, .104, .020, .0520, .0490], [0, .120, .040, .0450, .0440], [0, .135, .053, .0350, .0360]], [('tail', 0), ('hips', .18), ('chest', .55)], k=.01)
b.ball([.020, .098, .040], [.030, .034, .026], 'chest', k=.022)                                                     # the full breast
b.ball([.0400, .110, .008], [.017, .027, .046], 'chest', k=.012, rot=(-.42, 0, -.12)); b.ball([.036, .088, -.034], [.012, .018, .036], 'hips', k=.012, rot=(-.38, .22, -.12))      # folded wing on the flank
b.tube([[0, .124, .044, .0390, .0390], [0, .140, .056, .0325, .0325], [0, .152, .064, .0300, .0295]], [('chest', 0), ('neck', .35), ('head', .8)], k=.014)
b.ball([0, .1600, .0680], [.0300, .0285, .0335], 'head', k=.010); b.ball([.0140, .1565, .0790], [.0165, .0190, .0185], 'head', k=.010); b.ball([0, .158, .092], [.0110, .0185, .0120], 'head', k=.010)
b.tube([[.0225, .1660, .062, .0016], [.0275, .1620, .055, .0018], [.0285, .1550, .044, .0016]], 'head', k=.004, op='cut')            # the crease behind the eye
b.ball([.0282, .1682, .0820], [.0046, .0036, .0042], 'head', k=.002, op='cut')
b.ball([.022, .062, .000], [.017, .020, .020], 'l_leg', k=.012); b.tube([[.022, .052, .000, .0095, .0110], [.022, .040, -.001, .0060, .0070]], 'l_leg', k=.006)
b.shape_noise = lambda P: .0007 * fbm(P * V(1, 1, .6), 60, 2, 3); b.keep = lambda v: np.maximum(sst(.130, .145, v[:, 1]) * .7, .15)
DV = unit(V(0, .84, -.54)); AX = unit(V(0, .50, .866))
def dors(P): return (P - V(0, .100, .012)) @ DV
def flow(P, N): h = sst(.135, .152, P[:, 1])[:, None]; d = np.tile(V(0, -.50, -.86), (len(P), 1)); f = sst(0, .035, P[:, 2] - .02)[:, None] * (1 - h); d = d * (1 - f) + V(0, -1, -.2) * f; return d * (1 - h) + V(0, -.25, -1) * h + .07 * np.stack([noise(P, 60, i) for i in range(3)], 1)
def sz(P): h = sst(.118, .146, P[:, 1]); d = sst(-.01, .02, dors(P)); L = .0155 + .003 * d; W = .0100 + .002 * d; return L * (1 - h) + .0085 * h, W * (1 - h) + .0040 * h
b.coats = [Plumage(flow, sz, kind='feather', height=lambda P: .00018 + .00038 * sst(.155, .125, P[:, 1]), cover=3.2, fray=.8, seed=5, curl=.08)]
def coat_col(c, base, dk, pl, es=.45, st=.26):
    at = np.abs(c.t); e = np.maximum(sst(.66, .97, c.s), sst(.70, 1., at) * sst(.2, .5, c.s)); col = mix(base, dk, sst(.70, .1, c.s) * .45); col = mix(col, pl, e * es); return col * (1 + st * (stroke('fur2', c) - .58))[:, None]
def paint(c):
    x, y, z = c.ax, c.y, c.z; n = noise(c.P, 90) * .0022; d = dors(c.P); q = (c.P - V(0, .100, .012)) @ AX
    side = tab(q, (-.10, -.012), (-.05, -.014), (-.005, -.013), (.014, .002), (.030, .03), (.04, .05)); blk = np.maximum(sst(-.002, .002, d - side + n) * sst(.012, .024, x + sst(.0, .03, d) * .05), sst(.004, .012, d + n)); col_ = sst(-.0025, .0025, q - .0580 + .0110 * sst(.024, .038, x) - .10 * (d + .02) + n)        # the black collar
    hd = sst(.142, .148, y - .35 * (z - .072)); fc = np.sqrt(((z - .0735) / .0270) ** 2 + ((y - .1585) / .0225) ** 2) + n * 12; face = sst(1.05, .95, fc) * sst(.0085, .0125, x) * hd; blk = np.clip(np.maximum(np.maximum(blk, col_), hd), 0, 1)
    ink = mix(C['ink'], C['inkb'], .5 * c.id); wh = mix(C['white'], C['soft'], .20 * sst(.1, -.9, c.N[:, 1]) + .25 * np.clip(c.id - .55, 0, 1)); fcol = mix(C['face'], C['faced'], .55 * sst(.60, 1.0, fc) * sst(.160, .145, y) + .25 * sst(.05, .045, z))
    a = coat_col(c, wh, C['soft'], C['white'], .5); k = coat_col(c, ink, C['ink'] * .75, C['inkl'], .55, .35); f = coat_col(c, fcol, C['faced'], C['face'], .3, .14); col = mix(mix(a, k, blk), f, face)
    p = np.stack([x, y, z], 1) - V(.0262, .1682, .0820); r = np.hypot(p[:, 1], p[:, 2]); on = (x > .015) & (y > .15); col = mix(col, hexc('#c23a22'), sst(.0051, .0044, r) * on); tri = sst(.0004, -.0004, np.maximum(np.abs(p[:, 2]) * 1.15 + (p[:, 1] - .0125) * .62, .0040 - p[:, 1])); bar = sst(.0004, -.0004, np.maximum(np.abs(p[:, 2]) - .0055, np.abs(p[:, 1] + .0060) - .0012)); col = mix(col, C['slate'], np.maximum(tri, bar) * on)
    cr = np.linalg.norm(np.stack([y - (.166 - .85 * (.064 - z) ** 1 * .55), np.maximum(0, np.abs(z - .053) - .010)], 1), axis=1); col = mix(col, C['faced'] * .55, sst(.0020, .0008, cr) * face * .7)
    return col * (.97 + .07 * noise(c.P, 40))[:, None]
b.paint = paint
# the great striped bill
u = Body('bill', mat='horn', res=.00055 * RK, tris=1000, tex=3.0); u.veins = False
u.tube([[0, .1605, .094, .0080, .0165], [0, .1600, .104, .0068, .0158], [0, .1578, .114, .0056, .0134], [0, .1535, .124, .0043, .0096], [0, .1488, .1315, .0028, .0056], [0, .1450, .1352, .0010, .0020]], 'head', k=.002, flat=2.3)
u.ball([.0062, .1490, .0945], [.0034, .0046, .0036], 'head', k=.0012); u.tube([[.0082, .1755, .0935, .0015], [.0088, .1650, .0945, .0017], [.0088, .1540, .0950, .0017]], 'head', k=.0015)      # the yellow rosette at the gape, the ridge at the root
band = lambda c, s=1.: c.z + s * 7.5 * (c.y - .149) ** 2 + .0004 * noise(c.P, 300)
def groove(P): b_ = P[:, 2] + 7.5 * (P[:, 1] - .149) ** 2; g = 0
for_ = (.1062, .1160, .1235)
u.detail = lambda P, N: sum(-.00045 * np.exp(-((P[:, 2] + 7.5 * (P[:, 1] - .149) ** 2 - q) / .0008) ** 2) for q in for_) + .00010 * fbm(P * V(1, 1, .4), 500, 3)
def bp(c):
    v = band(c); g = fbm(c.P * V(1, .4, 1), 260, 3); red = mix(C['red'], C['redd'], .25 + .5 * g); col = mix(C['slate'], red, sst(.1052, .1060, v)); col = mix(col, C['yel'], sst(.1022, .1028, v) * sst(.1068, .1060, v)); col = mix(col, C['yel'], .55 * sst(.0012, .0006, np.abs(v - .1160))); col = mix(col, C['yel'], .45 * sst(.0010, .0005, np.abs(v - .1235)))
    col = mix(col, hexc('#d9a53a'), sst(.0962, .0955, c.z)); ro = np.linalg.norm(np.stack([(c.ax - .0075) * .5, c.y - .1485, c.z - .0950], 1), axis=1); col = mix(col, hexc('#e39a35'), sst(.0052, .0046, ro)); return col * (1 + .14 * noise(c.P, 180))[:, None]
u.paint = bp
j = Body('jaw', mat='horn', res=.00055 * RK, tris=500, tex=2.6); j.veins = False; j.tube([[0, .1385, .0925, .0070, .0068], [0, .1385, .103, .0060, .0066], [0, .1400, .114, .0046, .0050], [0, .1420, .1235, .0030, .0032], [0, .1440, .1305, .0010, .0010]], 'jaw', k=.0015, flat=2.3)
j.detail = u.detail
def jp(c): v = c.z + 5.0 * (c.y - .146) ** 2; col = mix(C['slate'], mix(C['red'], C['org'], .35 + .3 * noise(c.P, 200)), sst(.1048, .1056, v)); col = mix(col, C['yel'], sst(.1018, .1024, v) * sst(.1066, .1058, v)); return mix(col, hexc('#c9854a'), sst(.6, .95, c.N[:, 1]) * sst(.004, .002, c.ax))
j.paint = jp
e = eyes([.0236, .1682, .0820], .0044, '#5a4433', pupil=.72, look=(.95, .05, .28))
g = Body('feet', mat='skin', res=.00062 * RK, tris=1500, tex=1.1); g.tube([[.022, .044, -.0010, .0046, .0054], [.022, .030, -.0025, .0042, .0050], [.022, .016, .0010, .0040, .0050], [.022, .009, .0045, .0046, .0052]], 'l_leg', k=.003)
tips = foot(g, None, (.022, .0052, .0060), [(-30, .031), (3, .036), (34, .031)], .0033, k=.003, web=.0012); scutes(g, .0036, .0038, .0003); g.veins = lambda c: curse_veins(c.P, 40)
g.paint = lambda c: mix(mix(C['org'], C['orgd'], sst(.55, .1, c.s) * .55), hexc('#e98f42'), sst(.4, 1, c.N[:, 1]) * .35) * (.94 + .12 * c.id)[:, None]
h = Body('claw', mat='horn', res=.0006 * RK, tris=320, tex=.8); h.veins = False; claws(h, tips, .0085, .0021); h.paint = lambda c: np.tile(C['claw'], (len(c.P), 1))
# wings: short, narrow, swept
w = Wing([[.010, .134, .036], [.034, .1385, .0400], [.080, .1375, .0385], [.125, .132, .029], [.155, .128, .026], [.190, .125, .016], [.225, .122, .000]], ((.010, .034, .08, .125, .155, .19, .225), (.034, .038, .036, .030, .025, .016, .007)), ((.010, .05, .1, .155, .225), (.0040, .0046, .0040, .0031, .0019)), .105, .150, bl=(.03, .02), chest=(1.0, .016, .050))
a = w.arm(R, 1000, .012, .226, tex=.8, droop=.35)
a.coats = [Plumage(lambda P, N: V(.25, 0, -1) + V(.5, 0, 0) * sst(.14, .19, np.abs(P[:, 0]))[:, None], lambda P: (.0070 + .0075 * np.clip(w.cf(P), 0, 1), .0045 + .003 * np.clip(w.cf(P), 0, 1)), kind='feather', height=.00036, cover=3.0, fray=.8, seed=11, curl=.07)]
a.paint = lambda c: coat_col(c, mix(C['ink'], C['inkb'], .6 * c.id), C['ink'] * .75, C['inkl'], .5, .35)
s = Quills('sec', res=R * RK, tris=1100, tex=.62); n = 13
for i in range(n): q = i / (n - 1); x = .030 + q * .128; r = w.at(x); c_ = np.interp(x, *w.ac); s.quill(r - A(0, .0014, c_ * .45), 5 + 8 * q, tab(q, (0, .040), (.2, .046), (1, .044)), .0082, .0012, tilt=.17, droop=.05, square=.6, f=q, grp='sec')
for i in range(11): q = i / 10; x = .032 + q * .122; r = w.at(x); c_ = np.interp(x, *w.ac); s.quill(r + A(0, .0013, -c_ * .55), 7 + 8 * q, .026, .0080, .0011, tilt=.14, square=.5, f=q, grp='gc')
s.relief(.00022); s.wmat = lambda P, names: w.W(P, names)
p = Quills('prim', res=R * RK, tris=1300, tex=.7); n = 10
for i in range(n): q = i / (n - 1); x = .158 + q * .060; r = w.at(x); c_ = np.interp(x, *w.ac); p.quill(r - A(0, .001, c_ * .5), tab(q, (0, 20), (.5, 40), (1, 58)), tab(q, (0, .046), (.5, .062), (1, .078)), .0080 - .0022 * q, .0012, tilt=.17, bend=.05 + .08 * q, f=q, grp='pri')
for i in range(8): q = i / 7; x = .160 + q * .05; r = w.at(x); c_ = np.interp(x, *w.ac); p.quill(r + A(0, .001, -c_ * .45), 18 + 34 * q, .028, .0066, .0011, tilt=.15, f=q, grp='gc')
p.relief(.00022); p.wmat = lambda P, names: w.W(P, names, hand=True)
def qp(body):
    def f(c):
        k = body.co(c.P); at = np.abs(k.t); un = sst(.15, -.25, c.N[:, 1]); st = swatch('fur2', k.v * 2.2 + k.rnd * 5, at * .35 + k.rnd * 3); base = mix(C['ink'], C['inkb'], .3 + .5 * k.rnd); base = mix(base, hexc('#4d4a4c'), un * .35 * sst(.8, .3, k.v)); col = mix(base, C['inkl'] * 1.15, np.maximum(sst(.85, 1, k.v), sst(.82, 1, at)) * .5); col = mix(col, hexc('#57514e'), sst(.075, .03, at) * .5); return col * (1 + .34 * (st - .58))[:, None]
    return f
s.paint, p.paint = qp(s), qp(p)
t = Quills('tail', res=.0009 * RK, tris=700, tex=.6)
for i in range(6): q = i / 5; t.quill((.002 + .005 * q, .0725 - .0012 * i, -.066), 2 + 17 * q, .052 - .006 * q, .0072, .0011, 'tail', tilt=-.10, pitch=-.12, square=.5, f=q, grp='t')
t.relief(.0002); t.wmat = lambda P, names: np.eye(len(names))[[names.index('tail')] * len(P)]; t.paint = qp(t)
Creature('puffin', 'stormwall', 'Puffin', BONES, atlas=1024, vein=38).add(b, u, j, e, g, h, a, s, p, t).bake(OUT, preview=PRE, q=(76, 52, 60, 50))
