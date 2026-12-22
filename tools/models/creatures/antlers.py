"""The antlers the game hangs on the deer body: red (the stag's royal lyre), elk (the lake bull's great swept beams) and
grove (the Elder Hart's: gnarled beams that carry birch saplings in leaf, moss, hanging lichen and a twig nest).
   python antlers.py red|elk|grove <out> [--preview]     Space: their own; [0, 1.5, .43] sits on the skull (deer.js OLD_BASE)."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import sculptkit as sk
from sculptkit import *
KIND, OUT = sys.argv[1], sys.argv[2]; PRE = '--preview' in sys.argv; B0 = np.array([0, 1.5, .43]); GR = KIND == 'grove'; rng = np.random.default_rng({'red': 3, 'elk': 5, 'grove': 21}[KIND])
w = Body('antler', mat='horn', res={'red': .0013, 'elk': .0015, 'grove': .0018}[KIND] * (1.8 if PRE else 1), tris={'red': 8000, 'elk': 9500, 'grove': 5000}[KIND], tex=1.0)
LINES = []                                                                                    # centre lines: the grooves of the bone run along them
def limb(rows, k=.016, beam=False):
    Q = np.array([[*(B0 + r[:3]), r[3]] for r in rows]); w.tube(Q, 'root', k=k); S = spline(Q, 80); LINES.append((S, beam)); return S
def at(S, v): x = v * (len(S) - 1); i = min(int(x), len(S) - 2); return S[i] + (S[i + 1] - S[i]) * (x - i)
def tine(S, v, d, L, r, rise=.45, k=.016, bend=None):
    p = at(S, v)[:3] - B0; d = unit(np.array(d, float)); u = np.array([0, 1., 0]); b2 = np.zeros(3) if bend is None else np.array(bend, float) * L
    return limb([[*p, r * 1.30], [*(p + d * L * .22 + u * L * rise * .02), r * 1.02], [*(p + d * L * .55 + u * L * rise * .28 + b2 * .4), r * .80], [*(p + d * L * .86 + u * L * rise * .72 + b2 * .85), r * .46], [*(p + d * L + u * L * rise + b2), .0022]], k)
def burr(r):
    for i in range(15):                                                                      # the coronet: a ring of rough pearls
        a = i / 15 * 6.283; q = rng.random(); c = B0 + [.0385, .006, -.003] + unit(np.array([.93, -.36, 0])) * np.cos(a) * r + np.array([0, 0, 1]) * np.sin(a) * r; w.ball(c, np.array([.0066, .0056, .0066]) * (r / .0225) ** .8 * (.8 + .6 * q), 'root', k=.005)
if KIND == 'red':       # a lyre: out, up and in, with brow, bez and trez tines and a crowned top
    S = limb([[.030, -.032, .002, .0190], [.038, .002, -.002, .0215], [.060, .050, -.022, .0250], [.132, .140, -.075, .0245], [.258, .300, -.145, .0225], [.345, .500, -.140, .0205], [.332, .680, -.072, .0185], [.262, .800, -.012, .0175]], beam=True); burr(.0225)
    tine(S, .085, [.16, .10, 1], .265, .0150, .62); tine(S, .175, [.30, .26, 1], .185, .0120, .55); tine(S, .46, [.42, .22, 1], .225, .0125, .60, bend=[-.12, 0, 0])
    tine(S, .90, [.75, .62, .42], .175, .0115, .55, bend=[-.30, 0, 0]); tine(S, .965, [-.42, .95, .34], .165, .0115, .20, bend=[.18, 0, 0]); tine(S, .97, [.10, .85, -.62], .160, .0110, .30, bend=[0, 0, .15]); tine(S, .985, [.18, 1, .25], .120, .0090, .1)
elif KIND == 'elk':     # swept up and back in one long curve; the great dagger tine stands in the middle
    S = limb([[.030, -.034, .002, .0215], [.039, .002, -.002, .0250], [.066, .058, -.022, .0300], [.155, .175, -.070, .0290], [.312, .370, -.220, .0265], [.402, .590, -.430, .0235], [.388, .795, -.610, .0185], [.328, .935, -.735, .0120], [.290, 1.010, -.790, .0026]], beam=True); burr(.0260)
    tine(S, .085, [.12, .04, 1], .330, .0165, .60); tine(S, .145, [.34, .20, 1], .285, .0150, .60); tine(S, .335, [.46, .25, 1], .235, .0135, .62, bend=[-.12, 0, 0]); tine(S, .530, [.16, 1, .42], .400, .0185, .12, bend=[-.10, 0, -.12]); tine(S, .715, [.06, 1, .10], .250, .0140, .10, bend=[-.12, 0, -.10]); tine(S, .845, [-.10, 1, .02], .150, .0095, .10, bend=[-.10, 0, -.1])
else:                   # the grove: old, heavy, branching wood of bone
    S = limb([[.030, -.036, .002, .0240], [.040, .004, -.003, .0280], [.070, .062, -.018, .0360], [.140, .175, -.050, .0340], [.235, .330, -.115, .0315], [.300, .480, -.140, .0290], [.372, .640, -.085, .0260], [.420, .810, .000, .0220], [.400, .960, .070, .0165], [.372, 1.050, .100, .0090]], beam=True); burr(.0295)
    BR = {}
    for nm, v, d, L, r, rise, bend in (('brow', .085, [.14, .06, 1], .290, .0165, .55, None), ('bez', .190, [.42, .28, 1], .235, .0140, .60, None), ('trez', .400, [.60, .20, .95], .300, .0160, .60, [-.1, 0, 0]), ('out', .590, [1, .30, .20], .285, .0165, .80, [-.15, 0, 0]), ('in', .720, [-.62, .60, .55], .240, .0135, .50, [.1, 0, 0]), ('back', .470, [.20, .42, -1], .360, .0200, .75, [0, 0, .12]), ('top', .860, [.72, .80, -.40], .240, .0125, .30, [-.1, 0, 0]), ('up', .930, [-.45, .9, -.2], .190, .0100, .2, None)):
        q = BR[nm] = tine(S, v, d, L, r, rise, bend=bend); 
        if L > .235: d_ = unit(np.array(d)); tine(q, .50, d_ * .6 + rng.normal(0, .45, 3) + [0, .55, 0], L * .42, r * .52, .3, k=.009); tine(q, .74, d_ * .6 + rng.normal(0, .5, 3) + [0, .4, 0], L * .28, r * .40, .3, k=.007)
# ---- grooves, pearls and colour, read along the centre lines
rows = []
for S_, bm in LINES:
    P = S_[:, :3]; T = unit(np.gradient(P, axis=0)); l = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); X = unit(np.cross(T, [.3, .2, 1])); Y = np.cross(T, X); rows.append(np.concatenate([P, X, Y, S_[:, 3:4], l[:, None], (l[-1] - l)[:, None] + (.15 if S_[-1, 3] > .008 else 0), np.full((len(P), 1), float(bm))], 1))
CL = np.concatenate(rows); CT = cKDTree(CL[:, :3])
def along(P):
    Q = np.stack([np.abs(P[:, 0]), P[:, 1], P[:, 2]], 1).astype(float); d, j = CT.query(Q, k=14, workers=2); b = np.argmin(d - CL[j, 9], axis=1); j = j[np.arange(len(j)), b]; c = CL[j]; q = Q - c[:, :3]; a = np.arctan2((q * c[:, 6:9]).sum(1), (q * c[:, 3:6]).sum(1)); dl = (q * np.cross(c[:, 3:6], c[:, 6:9])).sum(1); return a, c[:, 9], c[:, 10] + dl, c[:, 11] - dl, c[:, 12] > .5
GROOVE = {'red': 230, 'elk': 200, 'grove': 170}[KIND]
def bone(P):
    a, r, l, e, bm = along(P); q = np.stack([np.cos(a) * r * 1.0, np.sin(a) * r, l * .10], 1); q = q * np.sign(P[:, :1] + 1e-9) ** 0; n = noise(q, GROOVE, 2); g = 1 - np.abs(n) * 2.2; g2 = noise(q, GROOVE * 2.7, 7); fade = sst(.02, .10, e); base = sst(.34, .02, l) * bm + .35 * sst(.05, .01, l) * ~bm; return g, g2, fade, base, r, l, e, bm
def relief(P, N):
    g, g2, fade, base, r, l, e, bm = bone(P); d1, d2, _ = cells(P, 170); return fade * (r * .060 * np.clip(g, -1, 1) * -1 * .55 + .00045 * g2) + base * .0016 * sst(.55, .15, d1)
w.detail = relief; w.keep = lambda v: np.zeros(len(v)); w.shape_noise = (lambda P: .0032 * fbm(P, 24, 3, 4) + .0018 * noise(P, 90)) if GR else (lambda P: .0009 * fbm(P, 30, 2, 4))
PAL = dict(red=('#3d2a1b', '#7a5836', '#a9875c', '#eee0c2'), elk=('#5a4029', '#94724a', '#c0a074', '#f0e4c8'), grove=('#3b3125', '#6f604a', '#988868', '#e2d8bc'))[KIND]; PAL = [hexc(x) for x in PAL]
MOSS = [hexc(x) for x in ('#2c3d1a', '#516a2c', '#8c9c44')]
def moss_at(P, N): return sst(.05, .55, N[:, 1] + .75 * fbm(P, 11, 3, 6)) * sst(.0, .06, P[:, 1] - B0[1] + .01)
def horn(c):
    g, g2, fade, base, r, l, e, bm = bone(c.P); col = mix(PAL[0], PAL[1], sst(-.2, .9, -g * .6 + .35 * g2 + .45 * sst(0, .6, l) + .3 * fbm(c.P, 14, 3)))
    col = mix(col, PAL[2], sst(.10, .7, l * bm) * .45 * sst(-.5, .8, -g)); tip = sst(.105 if not GR else .125, .022, e + .012 * g2); col = mix(col, PAL[3], tip * (.92 if not (GR or KIND == 'red') else .85)); col = mix(col, PAL[0] * .75, base * .45 * sst(.3, .7, cells(c.P, 170)[0]))
    st = swatch('bark', np.sin(np.arctan2(c.N[:, 2], c.N[:, 0])) * .9 + 3, l * .7); col = col * (1 + .14 * (st - .5) * (1 - tip))[:, None]
    if GR: m = moss_at(c.P, c.N) * (1 - tip); col = mix(col, mix(MOSS[0], MOSS[1], sst(-.4, .6, fbm(c.P, 60, 3, 2))), m * .9); li = cells(c.P, 55); col = mix(col, hexc('#b9bfa0'), sst(.34, .24, li[0]) * (li[2] > .72) * (1 - m) * (1 - tip) * .75)
    return col
w.paint = horn; w.veins = lambda c: curse_veins(c.P, 14) * .55
parts = [w]; LEAF = []
if GR:
    sk_box = {}
    # ---- moss: thick cushions lying along the tops of the beams, melting into them
    ms = Body('moss', mat='moss', res=.0024 * (1.5 if PRE else 1), tris=1800, tex=.8)
    def cushion(S_, v0, v1, k0=1.0):
        n_ = max(3, int((v1 - v0) * 14)); vs = np.linspace(v0, v1, n_); ms.tube([[*(at(S_, v)[:3] + [0, at(S_, v)[3] * .42, 0] + rng.normal(0, .002, 3)), at(S_, v)[3] * (.60 + .45 * np.sin(np.pi * (i + .5) / n_)) * k0 + .004] for i, v in enumerate(vs)], 'root', k=.012)
    for a_, b_ in ((.10, .22), (.25, .40), (.42, .58), (.60, .73), (.76, .88)): cushion(S, a_, b_)
    for nm, a_, b_ in (('brow', .05, .35), ('bez', .05, .40), ('trez', .05, .6), ('out', .05, .55), ('back', .05, .62), ('in', .05, .4)): cushion(BR[nm], a_, b_, .95)
    for i in range(70): v = rng.uniform(.08, .9); q = at(S, v); a = rng.uniform(-1.2, 1.2); ms.ball(q[:3] + [np.sin(a) * q[3] * .85, np.cos(a) * q[3] * .9, rng.normal(0, .010)], rng.uniform(.006, .014) * np.array([1.2, .8, 1.2]), 'root', k=.008)
    ms.shape_noise = lambda P: .0040 * fbm(P, 60, 3, 3) + .0020 * noise(P, 220)
    ms.coats = [Coat(lambda P, N: N * .4 + V(0, -.35, 0) + .9 * np.stack([noise(P, 60, i) for i in range(3)], 1), lambda P: (.0095, .0034), height=.0013, cover=2.8, fray=1, seed=3, curl=.8, tufts=60, tuft=lambda P: (np.ones(len(P)), 1.5, .9))]
    ms.paint = lambda c: mix(mix(MOSS[0], MOSS[1], np.clip(.35 + .5 * c.s + .5 * fbm(c.P, 20, 3), 0, 1)), MOSS[2], np.clip(.55 * (c.id - .35) * c.s + .35 * sst(.3, .9, c.N[:, 1]) * c.s, 0, 1)); ms.veins = lambda c: curse_veins(c.P, 30) * .3
    parts.append(ms)
    # ---- old man's beard: pale lichen hanging from the undersides
    def beard(side):
        b = Body('beard' + str(side), mat='skin', res=.0021 * (1.5 if PRE else 1), tris=1450, tex=.7, sym=False); r2 = np.random.default_rng(30 + side); b.box_r = .1
        for nm, n_ in (('S', 10), ('trez', 3), ('out', 4), ('back', 5), ('bez', 2), ('in', 2)):
            for i in range(n_):
                S_ = S if nm == 'S' else BR[nm]; q = at(S_, r2.uniform(.18, .86) if nm == 'S' else r2.uniform(.2, .75)); p = q[:3] - [0, q[3] * .75, 0]; L0 = r2.uniform(.07, .20) * (1.15 if nm == 'back' else 1)
                for j in range(r2.integers(3, 6)):
                    o = r2.normal(0, .012, 3) * [1, .2, 1]; L = L0 * r2.uniform(.5, 1.05); d = r2.normal(0, .012, 3); pp = [p + o * .5 + [0, .006, 0], p + o + [0, -L * .3, 0] + d * .3, p + o * 1.2 + [0, -L * .7, 0] + d, p + o + [0, -L, 0] + d * 1.6]; b.tube([[*(x * [side, 1, 1]), a] for x, a in zip(pp, (.0030, .0038, .0029, .0011))], 'root', k=.0025)
        b.coats = [Coat(lambda P, N: np.tile(V(0, -1, 0), (len(P), 1)), lambda P: (.030, .0018), height=.0006, cover=2.6, fray=1, seed=5)]; b.paint = lambda c: mix(hexc('#6f7d55'), hexc('#c4cba4'), np.clip(.25 + .5 * c.s + .5 * (c.id - .4), 0, 1)) * (.8 + .3 * swatch('fur4', c.t * .3 + c.id * 4, c.s))[:, None]; b.veins = False; return b
    parts += [beard(1), beard(-1)]
    # ---- the birches: white bark, real branches, and leaves on every twig
    TW = []
    def birch(side, k, root, H, lean, seed):
        t = Body(f'birch{side}{k}', mat='skin', res=.0016 * (1.3 if PRE else 1), tris=340 if k else 430, tex=1.5, sym=False); r2 = np.random.default_rng(seed); u = unit(np.array([lean[0], 1, lean[1]], float)); p = np.array(root) * [side, 1, 1]; u = u * [side, 1, 1]; R0 = .0145 + .0110 * H; bow = r2.normal(0, .05, 3) * H * [1, 0, 1]
        ln = [p - u * .015, p + u * H * .06, p + u * H * .35 + bow, p + u * H * .68 + bow * .7, p + u * H]; T_ = spline([[*x, r_] for x, r_ in zip(ln, (R0 * 1.18, R0 * 1.02, R0 * .82, R0 * .52, .0018))], 60); t.tube(T_[::6].tolist() + [T_[-1].tolist()], 'root', k=.01); t.axis = T_
        for i in range(3): a = i * 2.1 + r2.random(); t.tube([[*(p + u * .022), R0 * .42], [*(p + [np.cos(a) * R0 * 1.35, -.008, np.sin(a) * R0 * 1.35]), R0 * .30], [*(p + [np.cos(a) * R0 * 2.9, -.036, np.sin(a) * R0 * 2.6]), .002]], 'root', k=.005)          # roots gripping the bone
        n_ = int(9 + 9 * H); 
        for i in range(n_):
            v = .30 + .66 * (i + .5) / n_; q = T_[int(v * 59)]; a = i * 2.4 + r2.random() * .6; L = H * (.40 * (1 - v) ** .8 + .10) * r2.uniform(.85, 1.15); d = np.array([np.cos(a), .75, np.sin(a)]); m1 = q[:3] + d * L * .5; m2 = q[:3] + np.array([d[0], .30, d[2]]) * L * 1.0; m3 = m2 + np.array([d[0] * .35, -.42, d[2] * .35]) * L * .5; rr = max(.0023, q[3] * .42)
            t.tube([[*q[:3], rr * 1.3], [*m1, rr], [*m2, max(.0019, rr * .6)], [*m3, .0015]], 'root', k=.004); sp = spline([q[:3].tolist(), m1.tolist(), m2.tolist(), m3.tolist()], 16); TW.append((sp, p + u * H * .62, H, L, side, k)); 
        TW.append((T_[44:, :3], p + u * H * .62, H, H * .2, side, k))
        def bark(c):
            j = cKDTree(T_[:, :3]).query(c.P)[1]; l = j / 59 * H; dist = np.linalg.norm(c.P - T_[j, :3], axis=1); tw = sst(1.25, 1.7, dist / T_[j, 3]) * sst(.05, .1, l); an = np.arctan2(c.P[:, 2] - T_[j, 2], c.P[:, 0] - T_[j, 0]); q = np.stack([np.cos(an) * .8, np.sin(an) * .8, (c.P @ u) * 58], 1)
            col = mix(hexc('#e9e4d8'), hexc('#cfc4b2'), sst(-.3, .6, fbm(c.P, 40, 3))); col = mix(col, hexc('#d9b48f'), sst(.35, .7, noise(q, 1.0, 5)) * .35); mk = sst(.34, .50, noise(q * V(1.4, 1.4, 1.0), 1.0, 3)); col = mix(col, hexc('#221d1a'), mk * .92); fine = sst(.50, .66, noise(q * V(2.6, 2.6, 3.2), 1.0, 8)); col = mix(col, hexc('#4a4038'), fine * .6); col = mix(col, hexc('#2c2520'), sst(.07, .01, l + .02 * noise(c.P, 70)) * .8); col = mix(col, MOSS[1], sst(.05, .0, l) * sst(-.2, .5, noise(c.P, 60)) * .8); return mix(col, hexc('#57443a'), tw)
        t.paint = bark; t.detail = lambda P, N: .0007 * noise(P * V(1, 5, 1), 90); t.veins = lambda c: curse_veins(c.P, 16) * .35; return t
    sites = [('S', .565, .43, [.10, .12]), ('back', .80, .40, [.10, -.22]), ('S', .955, .655, [.02, -.06]), ('out', .80, .30, [.30, .10])]
    for side in (1, -1):
        for k, (nm, v, H, le) in enumerate(sites): q = at(S if nm == 'S' else BR[nm], v); parts.append(birch(side, k, q[:3] + [0, q[3] * .5, 0], H * (1 if side > 0 else (.94, 1.06, .93, 1.12)[k]), le, 50 + k + 10 * (side > 0)))
    # ---- the nest in the left crown, woven of twigs, three blue eggs
    NC = at(BR['trez'], .20)[:3] + np.array([-.010, .046, .004]); ne = Body('nest', mat='skin', res=.0013 * (1.5 if PRE else 1), tris=1000, tex=1.6, sym=False); r2 = np.random.default_rng(9); TWG = []
    ne.ball(NC + [0, -.014, 0], [.062, .032, .062], 'root'); ne.ball(NC + [0, .022, 0], [.046, .036, .046], 'root', op='cut', k=.004)
    for i in range(120):
        a = r2.uniform(0, 6.28); sw = r2.uniform(.5, 1.5); q = r2.uniform(-1, 1); R1 = .057 + .012 * np.cos(q * 1.5) + r2.normal(0, .003); y = q * .022 - .004; tl = r2.normal(0, .012); pt = [[*(NC + [np.cos(a + sw * s_) * (R1 + .010 * abs(s_ * 2 - 1) ** 3 * (r2.random() > .5)), y + tl * (s_ - .5), np.sin(a + sw * s_) * (R1 + .006 * s_)]), .0021 if 0 < s_ < 1 else .0012] for s_ in np.linspace(0, 1, 6)]; ne.tube(pt, 'root', k=.0012)
    ne.paint = lambda c: mix(mix(hexc('#4a3824'), hexc('#9c8258'), sst(-.5, .6, noise(c.P, 120))), hexc('#6d7d3c'), sst(.35, .6, noise(c.P, 45, 4)) * .6) * (.85 + .3 * swatch('bark', c.x * 30, c.y * 20))[:, None]; ne.veins = False; parts.append(ne)
    eg = Body('eggs', mat='wet', res=.0012 * (1.3 if PRE else 1), tris=210, tex=1.6, sym=False); [eg.ball(NC + [np.cos(a) * .017, -.001, np.sin(a) * .017], [.0125, .0125, .0165], 'root', k=.0005, rot=(.2, a, 0)) for a in (.3, 2.4, 4.5)]; eg.veins = False; eg.paint = lambda c: mix(hexc('#8fc3cc'), hexc('#5a4a40'), sst(.42, .55, noise(c.P, 380)) * .8); parts.append(eg)
    # ---- small lantern mushrooms in the moss: they give a little light
    sh = Body('shroom', mat='skin', res=.0013 * (1.4 if PRE else 1), tris=760, tex=1.2); r2 = np.random.default_rng(12); sh.veins = False
    for v, n_ in ((.13, 3), (.30, 4), (.49, 3), (.67, 3)):
        for i in range(n_): q = at(S, v + r2.normal(0, .018)); a = r2.uniform(-1.1, 1.1); d = unit(np.array([np.sin(a), np.cos(a) + .4, r2.normal(0, .3)])); h_ = r2.uniform(.016, .030); p = q[:3] + d * q[3] * .9; c_ = p + d * h_ + [0, .004, 0]; rr = r2.uniform(.0085, .0145); sh.tube([[*p, .0032], [*(p + d * h_ * .5 + [.002, 0, 0]), .0026], [*c_, .0030]], 'root', k=.003); sh.ball(c_, [rr, rr * .62, rr], 'root', k=.002); sh.ball(c_ - [0, rr * .62, 0], [rr * .86, rr * .50, rr * .86], 'root', op='cut', k=.001); sh.tube([[*(c_ - [0, rr * .5, 0]), .0030], [*(c_ + [0, rr * .1, 0]), .0030]], 'root', k=.002)
    sh.paint = lambda c: mix(hexc('#f0dcae'), hexc('#d08a3c'), sst(-.2, .9, c.N[:, 1])) * (.95 + .1 * noise(c.P, 200))[:, None]; sh.glow = lambda c: .30 + .35 * sst(.3, -.5, c.N[:, 1]); parts.append(sh)
    # ---- the leaves: small folded blades, thick along the twigs, hanging at their ends
    r3 = np.random.default_rng(77); want = 2450; wt_ = np.array([t_[3] * (1.25 if t_[5] == 2 else 1) + .02 for t_ in TW]); cnt = np.maximum(3, np.round(want * wt_ / wt_.sum())).astype(int); vs, ns, us, ix = [], [], [], []; nv = 0
    for (sp, C, H, L, side, k), n_ in zip(TW, cnt):
        for i in range(n_):
            v = r3.random() ** .75; x = v * (len(sp) - 1) * .999; j = int(x); p = sp[j] + (sp[j + 1] - sp[j]) * (x - j); T_ = unit(sp[j + 1] - sp[j]); o = unit(p - C + r3.normal(0, .02, 3)); a = unit(T_ * .5 + o * .55 + r3.normal(0, .55, 3) + [0, -.45 * v - .15, 0]); LL = r3.uniform(.032, .050); p = p + r3.normal(0, .015, 3); s_ = np.cross(a, o + r3.normal(0, .35, 3) + [0, .5, 0]); s_ = unit(s_); nn = np.cross(s_, a); W_ = LL * .36
            q = [p, p + a * LL * .42 + s_ * W_ + nn * LL * .10, p + a * LL - nn * LL * .10, p + a * LL * .42 - s_ * W_ + nn * LL * .10]; far = np.linalg.norm(p - C) / (H * .40); inner = far < .55; hue = int(np.clip(r3.normal(2.4 + 2.2 * (p[1] - C[1]) / H + 1.2 * far, 1.5), 0, 7)); cell = hue + (8 if inner else 0)
            nf, nb_ = [unit(o * .50 + sg_ * nn + [0, .28, 0]) for sg_ in (1, -1)]; uvq = np.array([[.5, .03], [.03, .42], [.5, .97], [.97, .42]]); 
            fr = np.sign(np.cross(q[1] - q[0], q[2] - q[0]) @ nn)                                      # which winding faces along nn
            for m, sg_ in ((nf, 1), (nb_, -1)): t_ = [[nv, nv + 1, nv + 2], [nv, nv + 2, nv + 3]]; ix += t_ if fr * sg_ > 0 else [x_[::-1] for x_ in t_]; vs += q; ns += [m, unit(m + s_ * .30), m, unit(m - s_ * .30)]; us += [(cell, *z) for z in uvq]; nv += 4
    LEAF = [np.array(vs, F), np.array(ns, F), np.array(us, F), np.array(ix)]
    def leaves(px):                                                                          # 16 painted leaves, px a side: albedo, relief, shadow
        y, x = (np.mgrid[0:px, 0:px] + .5) / px; out = []; hues = ['#3f6b22', '#4d7d27', '#5e8f2c', '#74a032', '#8cae3a', '#a5b93f', '#c4b63c', '#d9a83a']
        for k in range(16):
            c = hexc(hues[k % 8]); ax = np.abs(x - .5); sv = np.sin((y - ax * .9) * 46 + k) ; mid = sst(.035, .010, ax); vein_ = sst(.80, .98, sv) * sst(.0, .06, ax); wd = np.interp(y, [0, .42, 1], [.02, .47, .02]); ed_ = sst(.80, 1.0, ax / wd); sp_ = fbm(np.stack([x * 6, y * 6, x * 0 + k * 3.1], -1).reshape(-1, 3), 1, 3).reshape(px, px)
            col = c * (1 + .22 * sp_ + .15 * (y - .5))[..., None]; col = mix(col, hexc('#d6dc8c'), (mid * .55 + vein_ * .28)); col = mix(col, c * .55, ed_ * .35); st = swatch('cap', x * .5 + k * .37, y * .5 + k * .21); col = col * (1 + .25 * (st - .5))[..., None]; out.append(np.clip(col * (1 if k < 8 else .86), .03, .95))
        return np.concatenate(out, 1)
# ---- shadow: only near parts can darken a part (many small bodies)
_r0, _o0 = sk._raster, sk._open; ST = dict(i=-1)
def raster(*a): ST['i'] += 1; return _r0(*a)
def opened(Q, N, bodies, diag, **k):
    lo, hi = Q.min(0) - .12, Q.max(0) + .12; me = parts[ST['i']]
    def near(b): a = b.lo; e = b.lo + np.array(b.D.shape) * b.res; a = np.array([-e[0] if b.sym else a[0], a[1], a[2]]); return b is me or ((a < hi).all() and (e > lo).all())
    return _o0(Q, N, [b for b in bodies if near(b)], min(diag, 1.4), **k)
sk._raster, sk._open = raster, opened
def unwrap(L, AW, AH):                                                                      # the kit's charts, laid on shelves by hand: its own packer only fills squares
    import xatlas; from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    co = xatlas.ChartOptions(); co.max_iterations = 2; co.normal_deviation_weight = .9; co.max_cost = 7.0; po = xatlas.PackOptions(); po.padding = 1; po.resolution = 0; po.bilinear = False; po.bruteForce = False; area = sum(b.tex * np.linalg.norm(np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]), axis=1).sum() / 2 for v, f, b in L); po.texels_per_unit = float(np.sqrt(AW * AH * .5 / area))
    A = xatlas.Atlas(); [A.add_mesh((v * np.sqrt(b.tex)).astype(F), f.astype(np.uint32), b.normal(v)) for v, f, b in L]; A.generate(co, po); M = []; C = []
    for i in range(len(L)):
        vm, idx, uv = A[i]; uv = uv * np.array([A.width, A.height], float); e = np.concatenate([idx[:, [0, 1]], idx[:, [1, 2]]]).astype(int); n, l = connected_components(coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (len(vm), len(vm))), directed=False); M.append([vm, idx, uv, l])
        lo = np.full((n, 2), 1e9); hi = -lo; np.minimum.at(lo, l, uv); np.maximum.at(hi, l, uv); uv -= lo[l]; wh = hi - lo; t = wh[:, 1] > wh[:, 0]; tv = t[l]; uv[tv] = np.stack([uv[tv, 1], (wh[l, 0] - uv[:, 0])[tv]], 1); wh[t] = wh[t][:, ::-1]; C += [(i, k, *wh[k]) for k in range(n)]
    C.sort(key=lambda c: -c[3]); pad = max(2, AW // 700)
    def shelves(sc):
        x = y = pad; hh = 0; P = []
        for i, k, w_, h_ in C:
            w_, h_ = w_ * sc, h_ * sc
            if x + w_ + pad > AW: x = pad; y += hh + pad; hh = 0
            if w_ + 2 * pad > AW or y + h_ + pad > AH: return None
            P.append((x, y)); x += w_ + pad; hh = max(hh, h_)
        return P
    lo_, hi_ = .05, 3.
    for _ in range(26): m = (lo_ + hi_) / 2; lo_, hi_ = (m, hi_) if shelves(m) else (lo_, m)
    P = shelves(lo_); off = [np.zeros((M[i][3].max() + 1, 2)) for i in range(len(L))]
    for (i, k, *_), p in zip(C, P): off[i][k] = p
    log('  atlas used %.0f%%, charts %d' % (100 * sum(c[2] * c[3] for c in C) * lo_ ** 2 / AW / AH, len(C))); out = []
    for i, (vm, idx, uv, l) in enumerate(M): uv = (uv * lo_ + off[i][l]) / np.array([AW, AH]); uv[:, 1] = 1 - uv[:, 1]; out.append((vm.astype(int), idx.astype(np.int64), uv.astype(F)))
    return out
sk._unwrap = unwrap
class Antlers(Creature):
    def _write(s, out, G, alb, nx, ny, ao, ve, gl, hiT, AW, AH, q):
        if GR:                                                                               # a strip under the painting holds the leaves
            h_ = AW // 16; T = AH + h_; L = leaves(h_); up_ = lambda a, b: np.concatenate([a, np.asarray(b, F)], 0); z = np.zeros((h_, AW), F); shade = np.concatenate([np.full((h_, AW // 2), 1., F), np.full((h_, AW // 2), .80, F)], 1)
            alb, nx, ny, ao, ve, gl = up_(alb, L), up_(nx, z), up_(ny, z), up_(ao, shade), up_(ve, z + .05), up_(gl, z)
            G = [(m, [(P, N, np.stack([U[:, 0], 1 - (1 - U[:, 1]) * AH / T], 1), W, I) for P, N, U, W, I in l]) for m, l in G]
            P, N, U, I = LEAF; uv = np.stack([(U[:, 0] + U[:, 1]) * h_ / AW, 1 - (AH + U[:, 2] * h_) / T], 1).astype(F); G.append(('moss', [(P, N, uv, np.ones((len(P), 1), F), I)])); AH = T; log('leaves', len(P) // 8)
        G = [(m, [(P, N, U, np.concatenate([np.ones((len(P), 1), F), np.zeros((len(P), 3), F)], 1), I) for P, N, U, W, I in l]) for m, l in G]; super()._write(out, G, alb, nx, ny, ao, ve, gl, hiT, AW, AH, q)
        t = open(out).read(); a, _, d = t.partition('export default '); d = json.loads(d.strip().rstrip(';')); d['ji'] = base64.b64encode(bytes(4 * d['meta']['verts'])).decode(); open(out, 'w').write(a + 'export default ' + json.dumps(d, separators=(',', ':')) + ';\n')      # one bone
NM = dict(red='Red deer antlers', elk='Lake elk antlers', grove="The Elder Hart's grove antlers")[KIND]
Antlers('antlers_' + KIND, 'mirrormere' if KIND == 'elk' else 'heartwood', NM, [('root', None, [0, 0, 0])], atlas=(1024, 512) if not GR else (2048, 896), vein=14).add(*parts).bake(OUT, preview=PRE, q=(82, 66, 66, 58) if not GR else (80, 60, 62, 55))
