# the herring gull (run by seabirds.py)
BONES = [('root', None, [0, 0, 0]), ('hips', 'root', [0, .15, -.026]), ('chest', 'hips', [0, .191, .070]), ('neck', 'chest', [0, .222, .112]), ('head', 'neck', [0, .270, .148]), ('jaw', 'head', [0, .263, .176]), ('tail', 'hips', [0, .178, -.140]),
         ('l_leg', 'hips', [.030, .15, 0]), ('l_foot', 'l_leg', [.030, .006, .008]), ('l_wing0', 'chest', [.042, .226, .086]), ('l_wing1', 'l_wing0', [.235, .275, .075]), ('l_wing2', 'l_wing1', [.385, .246, .06])]
C = {k: hexc(v) for k, v in dict(white='#e9e6de', soft='#bfc0bf', grey='#98a2ab', greyd='#7b858f', greyl='#b3bbc1', ink='#201f22', bill='#e4bb3c', billd='#c79a2c', red='#c4301f', foot='#d6a096', footd='#b37a72', claw='#2a2524').items()}
R = .00155
b = Body('body', res=R * RK, tris=4300, tex=1.5)
b.tube([[0, .175, -.172, .012, .009], [0, .176, -.142, .030, .024], [0, .178, -.090, .051, .045], [0, .181, -.025, .063, .060], [0, .189, .030, .066, .066], [0, .200, .072, .060, .062], [0, .213, .102, .042, .046]], [('tail', 0), ('hips', .20), ('chest', .60)], k=.012)
b.ball([.028, .176, .075], [.034, .040, .034], 'chest', k=.03); b.ball([.047, .219, .062], [.024, .023, .040], 'chest', k=.024)
b.ball([.056, .203, .004], [.019, .033, .078], 'chest', k=.012, rot=(.06, .03, -.30)); b.ball([.046, .191, -.082], [.014, .021, .060], 'hips', k=.012, rot=(.06, .26, -.3))            # the folded wing's shape on the flank
b.tube([[0, .205, .075, .050, .054], [0, .230, .108, .036, .040], [0, .252, .130, .0285, .031], [0, .270, .146, .0265, .027]], [('chest', 0), ('neck', .35), ('head', .85)], k=.022)
b.ball([0, .2745, .156], [.0268, .0262, .0345], 'head', k=.014, rot=(.10, 0, 0)); b.ball([0, .270, .176], [.0165, .0170, .021], 'head', k=.013); b.ball([.0125, .2655, .163], [.0135, .0140, .021], 'head', k=.010)
b.tube([[.0195, .2865, .158, .0042], [.0220, .2845, .170, .0040], [.0165, .2815, .183, .0030]], 'head', k=.006); b.ball([.0250, .2790, .1700], [.0070, .0056, .0074], 'head', k=.003, op='cut')
b.ball([.031, .143, -.004], [.024, .036, .034], 'l_leg', k=.02); b.tube([[.030, .130, -.006, .016, .020], [.030, .108, -.010, .0085, .0105], [.030, .096, -.010, .0050, .0060]], 'l_leg', k=.010)
b.shape_noise = lambda P: .0012 * fbm(P * V(1, 1, .6), 34, 2, 3)
b.keep = lambda v: np.maximum(sst(.12, .16, v[:, 2]) * .75, .15)
def flow(P, N):
    d = np.tile(V(0, -.10, -1), (len(P), 1)); leg = sst(.140, .110, P[:, 1])[:, None]; d = d * (1 - leg) + V(0, -1, -.15) * leg; nk = (sst(.06, .11, P[:, 2]) * (1 - sst(.150, .165, P[:, 2])))[:, None]; d = d * (1 - nk) + V(0, -.80, -.6) * nk; hd = sst(.150, .168, P[:, 2])[:, None]; return d * (1 - hd) + V(0, -.12, -1) * hd + .08 * np.stack([noise(P, 30, i) for i in range(3)], 1)
def sz(P):
    h = sst(.08, .145, P[:, 2]); up = sst(.19, .235, P[:, 1]); l = sst(.125, .105, P[:, 1]); L = .026 + .006 * up; W = .0165 + .003 * up; L = L * (1 - h) + .0125 * h; W = W * (1 - h) + .0062 * h; return L * (1 - l) + .012 * l, W * (1 - l) + .006 * l
b.coats = [Plumage(flow, sz, kind='feather', height=lambda P: .0004 + .0007 * sst(.15, .08, P[:, 2]), cover=3.2, fray=.8, seed=5, curl=.08)]
def coat_col(c, base, dk, pl, es=.45, st=.26):
    at = np.abs(c.t); e = np.maximum(sst(.66, .97, c.s), sst(.70, 1., at) * sst(.2, .5, c.s)); col = mix(base, dk, sst(.70, .1, c.s) * .45); col = mix(col, pl, e * es); return col * (1 + st * (stroke('fur2', c) - .58))[:, None]
def wingline(P): z = P[:, 2]; return tab(z, (-.16, .180), (-.10, .172), (-.03, .164), (.03, .168), (.065, .188), (.095, .222))        # lower edge of the grey (the folded wing on the flank)
def paint(c):
    y, z, up = c.y, c.z, c.N[:, 1]; n = noise(c.P, 50) * .004; g = sst(-.003, .003, y - wingline(c.P) + n) * sst(.098, .078, z + n * 2 - .25 * (y - .23)) * sst(-.150, -.128, z + n); cres = sst(-.100, -.112, z + .5 * (y - .19) + n) * g
    wh = mix(C['white'], C['soft'], .28 * sst(.1, -.9, up) + .30 * np.clip(c.id - .55, 0, 1)); gr = mix(C['grey'], C['greyl'], .5 * c.id); a = coat_col(c, wh, C['soft'], C['white'], .5); q = coat_col(c, gr, C['greyd'], C['greyl'], .55); col = mix(a, mix(q, a, cres), g)
    p = np.stack([c.ax, y, z], 1); r = np.linalg.norm((p - V(.0225, .2790, .1700)) * V(.5, 1.1, 1), axis=1); col = mix(col, hexc('#d08a34'), sst(.0088, .0070, r)); col = mix(col, hexc('#5a4a40'), sst(.0068, .0054, r) * .6)
    return col * (.97 + .07 * noise(c.P, 24))[:, None]
b.paint = paint
u = Body('bill', mat='horn', res=.0008 * RK, tris=560, tex=2.2); u.veins = False
u.tube([[0, .2700, .176, .0092, .0098], [0, .2705, .190, .0072, .0084], [0, .2700, .206, .0056, .0070], [0, .2690, .220, .0046, .0062], [0, .2655, .2305, .0032, .0046], [0, .2595, .2355, .0010, .0018]], 'head', k=.002); u.ball([.0062, .2722, .200], [.0020, .0012, .0040], 'head', k=.001, op='cut')
u.detail = lambda P, N: .00012 * fbm(P * V(1, 1, .3), 500, 3)
def bp(c): col = mix(C['bill'], C['billd'], .15 + .5 * fbm(c.P * V(1, 1, .4), 160, 3)); col = mix(col, hexc('#ecd27c'), sst(.215, .232, c.z) * .5); return mix(col, hexc('#6a4a20'), sst(.0042, .0022, np.linalg.norm((np.stack([c.ax, c.y, c.z], 1) - V(.0062, .2722, .200)) * V(1, 1, .5), axis=1)) * .8)
u.paint = bp
j = Body('jaw', mat='horn', res=.0008 * RK, tris=300, tex=2.2); j.veins = False; j.tube([[0, .2615, .172, .0078, .0046], [0, .2610, .190, .0062, .0044], [0, .2603, .207, .0050, .0046], [0, .2600, .2165, .0044, .0048], [0, .2618, .2265, .0024, .0026], [0, .2630, .2310, .0008, .0008]], 'jaw', k=.002)
def jp(c): col = mix(C['bill'], C['billd'], .3 + .4 * noise(c.P, 200)); col = mix(col, C['red'], sst(.0050, .0034, np.linalg.norm(np.stack([c.ax * .3, c.y - .2570, (c.z - .2150) * .8], 1), axis=1))); return mix(col, hexc('#c47a62'), sst(.6, .95, c.N[:, 1]) * sst(.005, .003, c.ax))
j.paint = jp
e = eyes([.0205, .2790, .1695], .0062, '#dccf86', pupil=.55, look=(.96, .05, .26))
g = Body('feet', mat='skin', res=.0008 * RK, tris=1300, tex=1.0); g.tube([[.030, .108, -.0100, .0046, .0054], [.030, .088, -.0110, .0052, .0062], [.030, .070, -.0080, .0040, .0050], [.030, .035, .0000, .0038, .0048], [.030, .012, .0060, .0048, .0054]], 'l_leg', k=.003)
tips = foot(g, None, (.030, .0055, .0080), [(-30, .044), (3, .050), (36, .043)], .0038, k=.003, web=.0015, hind=(176, .011)); scutes(g, .0042, .0046, .00035); g.veins = lambda c: curse_veins(c.P, 30)
g.paint = lambda c: mix(mix(C['foot'], C['footd'], sst(.55, .1, c.s) * .5), hexc('#e2b8ae'), sst(.4, 1, c.N[:, 1]) * .3) * (.94 + .12 * c.id)[:, None]
h = Body('claw', mat='horn', res=.0007 * RK, tris=300, tex=.8); h.veins = False; claws(h, tips, .0085, .0021); h.paint = lambda c: np.tile(C['claw'], (len(c.P), 1))
# wings: long, narrow and pointed
FL = KIND == 'gull_flock'
UP = lambda P: [[x, y + (.24 * max(0, min(x, .40) - .05) - .10 * max(0, x - .40)) * FL, z] for x, y, z in P]
w = Wing(UP([[.012, .220, .080], [.06, .230, .087], [.15, .237, .093], [.24, .242, .094], [.32, .247, .107], [.385, .249, .112], [.47, .248, .096], [.56, .245, .064]]), ((.012, .06, .15, .24, .32, .385, .47, .56), (.075, .085, .086, .078, .070, .058, .036, .015)), ((.012, .06, .2, .33, .45, .56), (.0085, .0095, .0082, .0064, .0048, .0032)), .235, .385, bl=(.06, .04), chest=(1.0, .022, .085))
a = w.arm(R, 1300, .018, .562, tex=.75, droop=.35)
a.coats = [Plumage(lambda P, N: V(.22, 0, -1) + V(.5, 0, 0) * sst(.36, .5, np.abs(P[:, 0]))[:, None], lambda P: (.012 + .016 * np.clip(w.cf(P), 0, 1), .0078 + .006 * np.clip(w.cf(P), 0, 1)), kind='feather', height=.0007, cover=3.0, fray=.8, seed=11, curl=.07)]
def under(c): return sst(.15, -.25, c.N[:, 1])
def ap(c): un = under(c) * sst(.12, .30, w.cf(c.P)); return mix(coat_col(c, mix(C['grey'], C['greyl'], .5 * c.id), C['greyd'], C['greyl'], .5, .22), coat_col(c, mix(C['white'], C['soft'], .3 * c.id), C['soft'], C['white'], .4, .2), un)
a.paint = ap
s = Quills('sec', res=R * RK, tris=1500, tex=.62); n = 17
for i in range(n): q = i / (n - 1); x = .050 + q * .345; r = w.at(x); c_ = np.interp(x, *w.ac); s.quill(r - A(0, .003, c_ * .45), tab(q, (0, 4), (.7, 6), (1, 15)), tab(q, (0, .098), (.2, .112), (.7, .112), (1, .104)), .0168, .0019, tilt=.17, droop=.05, square=.7, f=q, grp='sec')
for i in range(14): q = i / 13; x = .055 + q * .335; r = w.at(x); c_ = np.interp(x, *w.ac); s.quill(r + A(0, .0022, -c_ * .55), 6 + 6 * q, .062, .0160, .0018, tilt=.14, droop=.03, square=.5, f=q, grp='gc') if not FL else None
s.relief(.0004); s.wmat = lambda P, names: w.W(P, names)
p = s if FL else Quills('prim', res=R * RK, tris=1900, tex=.75); n = 10
for i in range(n): q = i / (n - 1); x = .388 + q * .162; r = w.at(x); c_ = np.interp(x, *w.ac); p.quill(r - A(0, .002, c_ * .5), tab(q, (0, 17), (.12, 25), (.4, 43), (.75, 58), (1, 66)), tab(q, (0, .104), (.12, .114), (.4, .155), (.8, .205), (1, .210)), .0155 - .0035 * q, .0019, tilt=.17, bend=.06 + .10 * q, finger=.12 * q, f=q, grp='pri')
for i in range(8): q = i / 7; x = .40 + q * .13; r = w.at(x); c_ = np.interp(x, *w.ac); p.quill(r + A(0, .002, -c_ * .45), tab(q, (0, 12), (.5, 34), (1, 60)), .072 - .012 * q, .0125, .0018, tilt=.15, f=q, grp='gc') if not FL else None
p.relief(.0004); p.wmat = lambda P, names: w.W(P, names, hand=not FL)
def qp(body):
    def f(c):
        k = body.co(c.P); at = np.abs(k.t); un = under(c); st = swatch('fur2', k.v * 2.2 + k.rnd * 5, at * .35 + k.rnd * 3); base = mix(C['grey'], C['greyl'], .3 * k.rnd); pr = k.is_('pri'); base = mix(base, mix(C['white'], C['soft'], .35), un * (1 - .3 * pr))
        base = mix(base, C['white'], k.is_('sec') * sst(.74, .84, k.v)); bk = pr * sst(.0, .06, k.v - (.76 - .46 * k.f)) * sst(.12, .3, k.f); base = mix(base, C['ink'], bk); base = mix(base, C['white'], pr * sst(.945, .965, k.v)); mir = pr * (k.f > .85) * sst(.70, .73, k.v) * sst(.86, .83, k.v) * sst(.99, .85, at); base = mix(base, C['white'], mir)
        col = mix(base, base * .72, sst(.075, .03, at) * .6); col = mix(col, C['greyl'], sst(.82, 1, at) * .5 * (1 - bk)); return col * (1 + .24 * (st - .58))[:, None]
    return f
s.paint, p.paint = qp(s), qp(p)
t = Quills('tail', res=.0014 * RK, tris=900, tex=.7)
for i in range(6): q = i / 5; t.quill((.004 + .009 * q, .178 - .0022 * i, -.140), 1 + 15 * q, .124 - .005 * q, .0135, .0018, 'tail', tilt=-.10, pitch=-.20, square=.6, f=q, grp='t')
t.relief(.00035); t.wmat = lambda P, names: np.eye(len(names))[[names.index('tail')] * len(P)]
def tp(c): k = t.co(c.P); at = np.abs(k.t); st = swatch('fur2', k.v * 2 + k.rnd * 5, at * .35 + k.rnd * 3); col = mix(C['white'], C['soft'], .4 * sst(.5, 1, at) + .2 * (c.N[:, 1] < 0)); return mix(col, C['soft'] * .8, sst(.08, .03, at) * .6) * (1 + .22 * (st - .6))[:, None]
t.paint = tp
if KIND == 'gull': Creature('gull', 'stormwall', 'Gull', BONES, atlas=1024, vein=24).add(b, u, j, e, g, h, a, s, p, t).bake(OUT, preview=PRE, q=(70, 47, 56, 46))
else:
    for part, n in ((b, 190), (a, 120), (s, 300), (t, 40), (u, 34), (j, 12), (e, 24)): part.tris = n
    for part in (b, a): part.keep = None
    b.ops = [o for o in b.ops if o['bone'] != 'l_leg']; b.keep = lambda v: .5 * sst(.12, .16, v[:, 2]); e.tex = 3.0; [o.update(k=.004) for o in s.ops]; f = Body('feet', mat='skin', res=.0011 * RK, tris=30, tex=.5); f.tube([[.024, .135, -.02, .008, .010], [.022, .140, -.075, .0035, .0045], [.020, .143, -.115, .004, .004], [.018, .143, -.160, .013, .002]], 'l_leg', k=.003); f.paint = g.paint; f.coats = g.coats; f.veins = g.veins
    Creature('gull_flock', 'stormwall', 'Gull (flock)', BONES, atlas=512, vein=24).add(b, u, j, e, f, a, s, t).bake(OUT, preview=PRE, q=(70, 47, 56, 46))
