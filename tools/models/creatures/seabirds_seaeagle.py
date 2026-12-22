# the white-tailed sea eagle (run by seabirds.py)
BONES = [('root', None, [0, 0, 0]), ('hips', 'root', [0, .24, -.036]), ('chest', 'hips', [0, .30, .097]), ('neck', 'chest', [0, .345, .165]), ('head', 'neck', [0, .405, .222]), ('jaw', 'head', [0, .392, .262]), ('tail', 'hips', [0, .275, -.190]),
         ('l_leg', 'hips', [.046, .235, 0]), ('l_foot', 'l_leg', [.046, .016, .006]), ('l_wing0', 'chest', [.062, .352, .119]), ('l_wing1', 'l_wing0', [.36, .372, .04]), ('l_wing2', 'l_wing1', [.64, .385, .08])]
C = {k: hexc(v) for k, v in dict(brown='#6a4c34', dark='#3b2a1e', pale='#b89a72', edge='#c9ad84', head='#c2a981', crown='#a88a62', white='#e6e1d6', quill='#33261d', bill='#e3b53a', billd='#b98722', foot='#dba92c', footd='#a87418', claw='#1a1613').items()}
b = Body('body', res=.0021 * RK, tris=6800, tex=1.5)
b.tube([[0, .272, -.235, .020, .014], [0, .276, -.19, .046, .038], [0, .282, -.11, .080, .072], [0, .290, -.02, .099, .096], [0, .306, .055, .103, .106], [0, .328, .115, .090, .096], [0, .350, .160, .062, .070]], [('tail', 0), ('hips', .22), ('chest', .62)], k=.02)
b.ball([.045, .287, .115], [.050, .060, .048], 'chest', k=.04)                                                      # the two breast muscles
b.ball([.074, .350, .085], [.036, .036, .060], 'chest', k=.035, rot=(.1, 0, 0))                                     # shoulder
b.ball([.083, .312, .0], [.030, .052, .115], 'chest', k=.022, rot=(.10, .06, -.25)); b.ball([.072, .297, -.115], [.026, .036, .085], 'hips', k=.022, rot=(.10, .28, -.2))   # the folded wing's coverts over the flank
b.tube([[0, .325, .105, .074, .080], [0, .358, .160, .057, .062], [0, .386, .198, .046, .050], [0, .405, .228, .041, .042]], [('chest', 0), ('neck', .35), ('head', .85)], k=.03)
# head: long and flat-crowned, a heavy brow
b.ball([0, .410, .240], [.0405, .0370, .054], 'head', k=.02, rot=(.06, 0, 0)); b.ball([0, .402, .272], [.028, .029, .030], 'head', k=.02)
b.ball([.020, .398, .250], [.020, .022, .032], 'head', k=.016)                                                       # cheek
b.tube([[.0250, .4285, .234, .0080], [.0345, .4268, .254, .0078], [.0325, .4215, .274, .0060], [.022, .4165, .288, .004]], 'head', k=.008)      # the brow shelf
b.ball([.0385, .4135, .2600], [.0110, .0085, .0125], 'head', k=.005, op='cut')
b.tube([[.0320, .4100, .248, .0035], [.0345, .4070, .2585, .0040], [.0305, .4085, .271, .0034]], 'head', k=.004)      # lower lid
# thighs: heavy feathered trousers
b.ball([.050, .232, .0], [.046, .074, .062], 'l_leg', k=.035, rot=(.12, 0, .06)); b.tube([[.051, .200, -.002, .038, .047], [.048, .155, -.014, .029, .035], [.046, .118, -.022, .0195, .024], [.046, .096, -.022, .0135, .0165]], 'l_leg', k=.022)
b.shape_noise = lambda P: .0022 * fbm(P * V(1, 1, .6), 24, 2, 3) + .0012 * noise(P, 60, 7) * sst(.40, .36, P[:, 1])
b.keep = lambda v: np.maximum(sst(.17, .22, v[:, 2]) * .75, .15)
def flow(P, N):
    d = np.tile(V(0, -.12, -1), (len(P), 1)); leg = sst(.225, .17, P[:, 1])[:, None]; d = d * (1 - leg) + V(0, -1, -.15) * leg; nk = (sst(.09, .17, P[:, 2]) * (1 - sst(.225, .245, P[:, 2])))[:, None]; d = d * (1 - nk) + V(0, -.72, -.75) * nk; hd = sst(.225, .25, P[:, 2])[:, None]; return d * (1 - hd) + V(0, -.10, -1) * hd + .10 * np.stack([noise(P, 20, i) for i in range(3)], 1)
def sz(P):
    h = sst(.12, .235, P[:, 2]); f = sst(.255, .29, P[:, 2]); l = sst(.19, .12, P[:, 1]); up = sst(.29, .36, P[:, 1]); L = .044 + .008 * up; L = L * (1 - h) + .026 * h; L = L * (1 - f) + .0145 * f; W = .027 + .004 * up; W = W * (1 - h) + .0085 * h; W = W * (1 - f) + .0066 * f; return L * (1 - l) + .030 * l, W * (1 - l) + .011 * l
b.coats = [Plumage(flow, sz, kind='feather', height=lambda P: .0007 + .0014 * sst(.26, .14, P[:, 2]), cover=3.4, fray=.8, seed=5, curl=.10, tufts=150, tuft=lambda P: (np.maximum(sst(.17, .12, P[:, 1]), .8 * sst(.15, .18, P[:, 2]) * sst(.24, .21, P[:, 2]) * sst(.35, .38, P[:, 1])), 1.25, .22))]
def coat_col(c, base, dk, pl, es=.45):
    at = np.abs(c.t); e = np.maximum(sst(.62, .95, c.s), sst(.62, .98, at) * sst(.2, .5, c.s)); col = mix(base, dk, sst(.75, .1, c.s) * .55); col = mix(col, pl, e * es); col = mix(col, dk, sst(.10, .02, at) * .35 * sst(1, .5, c.s)); st = stroke('fur2', c); return col * (1 + .30 * (st - .55))[:, None]
def paint(c):
    y, z, up = c.y, c.z, c.N[:, 1]; hd = sst(.10, .20, z + .5 * (y - .34)); base = mix(C['brown'], C['dark'], sst(.2, -.9, up) * .35); base = mix(base, C['pale'], np.clip(c.id - .62, 0, 1) * .8); base = mix(base, C['pale'], hd * .75); base = mix(base, C['head'], sst(.17, .23, z)); base = mix(base, C['crown'], sst(.2, .8, up) * sst(.2, .24, z) * .35)
    base = mix(base, C['dark'], sst(.20, .14, y) * .45); base = mix(base, C['white'], sst(-.205, -.235, z + .02 * noise(c.P, 40)) * .8)
    col = coat_col(c, base, mix(C['dark'], base * .72, hd), mix(C['edge'], C['white'], hd * .4), .60 - .25 * hd)
    q = np.stack([c.ax, y, z], 1); r = np.linalg.norm((q - V(.036, .4145, .260)) * V(.6, 1.15, .8), axis=1); col = mix(col, hexc('#4a3826'), sst(.0125, .007, r) * .85); lore = np.linalg.norm((q - V(.024, .408, .284)) * V(.7, 1, 1), axis=1); col = mix(col, hexc('#b59a55'), sst(.015, .006, lore) * .8)
    return col * (.96 + .10 * noise(c.P, 14))[:, None]
b.paint = paint
# the bill: massive, deep and hooked, with a cere; the lower half on the jaw
u = Body('bill', mat='horn', res=.0011 * RK, tris=1000, tex=2.4); u.veins = False
u.tube([[0, .407, .272, .0215, .0225], [0, .409, .294, .0172, .0205], [0, .409, .313, .0145, .0185], [0, .4040, .331, .0115, .0155], [0, .3930, .3445, .0080, .0115], [0, .378, .3500, .0047, .0070], [0, .3640, .3480, .0010, .0018]], 'head', k=.004)
u.tube([[0, .428, .276, .009, .005], [0, .4275, .300, .0070, .005], [0, .4215, .318, .006, .005], [0, .411, .336, .0045, .004]], 'head', k=.008)      # the culmen
u.ball([0, .411, .284], [.0205, .0215, .013], 'head', k=.003); u.ball([.0165, .4135, .2905], [.004, .0032, .0052], 'head', k=.002, op='cut', rot=(-.5, 0, 0))      # cere and nostril
u.tube([[.0215, .3945, .262, .0035], [.0195, .3935, .285, .0036], [.0150, .3945, .306, .0032], [.0100, .3930, .322, .0025]], 'head', k=.003)       # the cutting edge
u.detail = lambda P, N: .00022 * fbm(P * V(1, 1, .35), 420, 3) - .0004 * sst(.35, .7, noise(P * V(1, .3, 1), 170))
def bp(c): v = sst(.29, .358, c.z); col = mix(C['bill'], C['billd'], .25 + .35 * fbm(c.P * V(1, .5, 1), 120, 3)); col = mix(col, hexc('#eac75c'), sst(.3, .9, c.N[:, 1]) * .5); col = mix(col, hexc('#e8c23c'), sst(.297, .290, c.z) * .6); col = mix(col, hexc('#8d6a2c'), sst(.385, .366, c.y) * sst(.33, .35, c.z) * .7); return col * (1 - .75 * sst(.0062, .003, np.linalg.norm(np.stack([c.ax, c.y, c.z], 1) - V(.0165, .4135, .2905), axis=1)))[:, None]
u.paint = bp
j = Body('jaw', mat='horn', res=.0011 * RK, tris=420, tex=1.6); j.veins = False; j.tube([[0, .3875, .262, .0185, .0080], [0, .3860, .285, .0150, .0080], [0, .3850, .308, .0112, .0072], [0, .3850, .325, .0068, .0050], [0, .3870, .336, .002, .0016]], 'jaw', k=.002)
j.paint = lambda c: mix(mix(C['bill'], C['billd'], .35 + .3 * noise(c.P, 200)), hexc('#a8584a'), sst(.5, .9, c.N[:, 1]) * sst(.013, .009, c.ax))
e = eyes([.0318, .4140, .2590], .0088, '#d8b552', pupil=.54, look=(.84, .02, .54))
# feet: thick yellow scaled toes, black talons
g = Body('feet', mat='skin', res=.0013 * RK, tris=1900, tex=.9); g.tube([[.046, .118, -.022, .0125, .0145], [.046, .090, -.021, .0130, .0150], [.046, .060, -.012, .0118, .0135], [.046, .034, -.001, .0128, .0145], [.046, .018, .006, .0140, .0140]], 'l_leg', k=.006)
tips = foot(g, None, (.046, .013, .010), [(-28, .054), (4, .064), (38, .052)], .0100, k=.006, hind=(176, .036)); g.shape_noise = lambda P: .0005 * noise(P, 150)
scutes(g, .0085, .0085, .0009); g.veins = lambda c: curse_veins(c.P, 22); g.paint = lambda c: mix(mix(C['foot'], C['footd'], sst(.55, .1, c.s) * .6), hexc('#e6bf52'), sst(.3, .9, c.N[:, 1]) * .3) * (.92 + .16 * c.id)[:, None]
h = Body('claw', mat='horn', res=.0011 * RK, tris=620, tex=.8); h.veins = False; claws(h, tips, .034, .0062); h.paint = lambda c: C['claw'] * (1 + .5 * sst(.2, .9, c.N[:, 1]) + .3 * noise(c.P, 200))[:, None]
# wings: broad and square-ended, ten fingered primaries
w = Wing([[.02, .362, .135], [.10, .366, .140], [.24, .374, .150], [.40, .380, .148], [.54, .387, .160], [.64, .390, .164], [.76, .390, .150], [.88, .388, .120]], ((.02, .10, .24, .40, .55, .66, .78, .88), (.13, .165, .165, .145, .125, .105, .070, .030)), ((.02, .1, .3, .55, .7, .88), (.016, .019, .016, .012, .009, .005)), .36, .64, chest=(1.0, .035, .15))
a = w.arm(.0021, 2300, .03, .885, tex=.75, droop=.35)
acut = lambda P: sst(1.02, .72, w.cf(P))
a.coats = [Plumage(lambda P, N: V(.22, 0, -1) + V(.5, 0, 0) * sst(.6, .85, np.abs(P[:, 0]))[:, None], lambda P: (.020 + .034 * np.clip(w.cf(P), 0, 1), .0125 + .012 * np.clip(w.cf(P), 0, 1)), kind='feather', height=.0014, cover=3.2, fray=.8, seed=11, curl=.08)]
def ap(c): up = sst(-.2, .3, c.N[:, 1]); base = mix(mix(C['brown'], C['pale'], .14 * sst(.6, .1, w.cf(c.P)) + .3 * np.clip(c.id - .6, 0, 1)), C['dark'], (1 - up) * .35); return coat_col(c, base, mix(C['dark'], base, .45), mix(C['edge'], base, .3), .42)
a.paint = ap
s = Quills('sec', res=.0021 * RK, tris=2600, tex=.62)
n = 17
for i in range(n):                                                                                                 # tertials and secondaries
    q = i / (n - 1); x = .075 + q * .575; r = w.at(x); c_ = np.interp(x, *w.ac); s.quill(r - A(0, .004, c_ * .45), tab(q, (0, 4), (.3, 2), (.75, 4), (1, 9)), tab(q, (0, .185), (.15, .225), (.5, .235), (1, .245)), .0285, .0026, tilt=.17, droop=.05, square=.6, f=q, grp='sec')
n = 15
for i in range(n): q = i / (n - 1); x = .085 + q * .56; r = w.at(x); c_ = np.interp(x, *w.ac); s.quill(r + A(0, .0035, -c_ * .55), 6 + 6 * q, .125 - .012 * q, .0245, .0025, tilt=.15, droop=.03, square=.5, f=q, grp='gc')                       # greater coverts
s.relief(.0007); s.wmat = lambda P, names: w.W(P, names)
p = Quills('prim', res=.0021 * RK, tris=3000, tex=.62); n = 10
for i in range(n):
    q = i / (n - 1); x = .655 + q * .20; r = w.at(x); c_ = np.interp(x, *w.ac); p.quill(r - A(0, .003, c_ * .5), tab(q, (0, 13), (.3, 24), (.6, 44), (.85, 66), (1, 80)), tab(q, (0, .27), (.35, .33), (.65, .36), (.88, .335), (1, .265)), .0255 - .003 * q, .0027, tilt=.17, bend=.05 + .06 * q, lift=.05 * q, finger=tab(q, (0, 0), (.3, .15), (.5, .42), (1, .48)), f=q, grp='pri')
for i in range(9): q = i / 8; x = .66 + q * .19; r = w.at(x); c_ = np.interp(x, *w.ac); p.quill(r + A(0, .003, -c_ * .45), tab(q, (0, 14), (.5, 38), (1, 74)), .135 - .035 * q, .0205, .0024, tilt=.15, f=q, grp='gc')
p.relief(.0007); p.wmat = lambda P, names: w.W(P, names, hand=True)
def qp(body):
    def f(c):
        k = body.co(c.P); at = np.abs(k.t); up = sst(-.15, .15, c.N[:, 1]); gc = k.is_('gc'); st = swatch('fur2', k.v * 2.2 + k.rnd * 5, at * .35 + k.rnd * 3); base = mix(C['quill'], C['dark'], .4 + .4 * k.rnd); base = mix(base, mix(C['brown'], C['dark'], .25), gc * 1.); base = mix(base, hexc('#6f6154'), (1 - up) * .40 * sst(.75, .2, k.v))
        ed = np.maximum(sst(.80, .99, k.v), sst(.80, 1, at)); col = mix(base, C['edge'], ed * (.22 + .38 * gc)); col = mix(col, hexc('#8c7458'), sst(.075, .03, at) * .7 * sst(1, .7, k.v)); return col * (1 + .42 * (st - .55))[:, None]
    return f
s.paint, p.paint = qp(s), qp(p)
# the white wedge of the tail
t = Quills('tail', res=.0019 * RK, tris=1500, tex=.7)
for i in range(6): q = i / 5; t.quill((.006 + .016 * q, .276 - .0035 * i, -.185), 2 + 25 * q, .262 - .048 * q, .0220, .0026, 'tail', tilt=-.10, pitch=-.13, square=.35, f=q, grp='t')
t.relief(.0006); t.wmat = lambda P, names: np.eye(len(names))[[names.index('tail')] * len(P)]
def tp(c): k = t.co(c.P); at = np.abs(k.t); st = swatch('fur2', k.v * 2 + k.rnd * 5, at * .35 + k.rnd * 3); col = mix(C['white'], hexc('#b9b1a2'), .35 * sst(.5, 1, at) + .25 * sst(.35, 0, k.v) + .2 * (c.N[:, 1] < 0)); col = mix(col, hexc('#8f8676'), sst(.08, .03, at) * .6); col = mix(col, C['brown'], .55 * sst(.62, .9, noise(c.P * V(1, 1, .4), 55) * .5 + .5) * sst(.6, .1, k.v)); return col * (1 + .28 * (st - .6))[:, None]
t.paint = tp
Creature('seaeagle', 'stormwall', 'Sea eagle', BONES, atlas=1024, vein=16).add(b, u, j, e, g, h, a, s, p, t).bake(OUT, preview=PRE, q=(78, 56, 62, 55))
