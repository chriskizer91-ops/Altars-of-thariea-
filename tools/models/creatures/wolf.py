"The pine wolf of Northwood: a true wolf in its thick grey and pine-brown winter coat."
from catkit import *
OUT = sys.argv[2]; PRE = '--preview' in sys.argv
BONES = [('root', None, [0, 0, 0]), ('hips', 'root', [0, .70, -.36]), ('spine', 'hips', [0, .71, -.05]), ('chest', 'spine', [0, .69, .22]), ('neck0', 'chest', [0, .74, .37]), ('neck1', 'neck0', [0, .83, .47]), ('head', 'neck1', [0, .93, .555]), ('jaw', 'head', [0, .900, .625]), ('ear_l', 'head', [.052, 1.0, .565]),
         ('tail0', 'hips', [0, .735, -.49]), ('tail1', 'tail0', [0, .62, -.575]), ('tail2', 'tail1', [0, .47, -.615]), ('l_fu', 'chest', [.085, .60, .35]), ('l_fl', 'l_fu', [.095, .455, .27]), ('l_ff', 'l_fl', [.092, .165, .285]), ('l_bu', 'hips', [.08, .67, -.36]), ('l_bl', 'l_bu', [.10, .46, -.27]), ('l_bf', 'l_bl', [.092, .235, -.50])]
b = Body('body', res=.0021 if not PRE else .0042, tris=11400, tex=1.0)
# trunk: deep narrow chest, tucked loin
b.tube([[0, .625, .43, .075, .11], [0, .620, .35, .115, .165], [0, .612, .22, .132, .184], [0, .620, .03, .130, .172], [0, .642, -.16, .115, .147], [0, .660, -.33, .110, .130], [0, .665, -.46, .070, .095]], [('chest', 0), ('spine', .38), ('hips', .68)], k=.02)
b.ball([0, .775, .29], [.050, .040, .13], 'chest', k=.07)
b.ball([.062, .690, -.40], [.070, .090, .12], 'hips', k=.05)
b.ball([.078, .590, -.385], [.056, .145, .100], 'l_bu', k=.045, rot=(.22, 0, 0)); b.ball([.092, .52, -.315], [.046, .100, .070], 'l_bu', k=.035, rot=(.5, 0, 0))
b.ball([.092, .655, .315], [.040, .135, .070], 'chest', k=.04, rot=(-.40, 0, 0)); b.ball([.092, .54, .315], [.042, .085, .062], 'l_fu', k=.035, rot=(.5, 0, 0))
b.ball([0, .545, .415], [.070, .080, .055], 'chest', k=.05)
# neck inside its ruff
b.tube([[0, .665, .33, .125, .17], [0, .745, .42, .130, .165], [0, .835, .485, .126, .140], [0, .905, .525, .100, .105]], [('chest', 0), ('neck0', .22), ('neck1', .58), ('head', .93)], k=.05)
# head: long wedge, broad between the ears, a shallow stop
H0, H1 = A(0, .968, .530), A(0, .906, .806); HL = np.linalg.norm(H1 - H0); hx = unit(H1 - H0); up = unit(np.cross(hx, [1, 0, 0])); up = up if up[1] > 0 else -up
HS = 1.08; h = lambda t, u, x=0.: (H0 + (hx * t * HL + up * u + A(x, 0, 0)) * HS).tolist()                 # HS: how big the head is
def grow(B, i):
    for o in B.ops[i:]:
        o['k'] *= HS
        if o['t'] == 'tube': o['Q'][:, 3:] *= HS
        else: o['r'] = o['r'] * HS
ib = len(b.ops)
b.tube([h(-.02, -.012) + [.066, .064], h(.16, -.003) + [.084, .070], h(.31, -.006) + [.080, .066], h(.44, -.016) + [.058, .056], h(.58, -.022) + [.0475, .0490], h(.78, -.025) + [.0420, .0425], h(.92, -.021) + [.0350, .0345]], 'head', k=.03, side=[1, 0, 0])
b.ball(h(.24, -.032, .056), [.026, .040, .054], 'head', k=.024, axis=hx)                                  # cheek muscle
b.tube([h(.20, -.004, .072) + [.011], h(.36, -.010, .068) + [.012], h(.50, -.021, .045) + [.009]], 'head', k=.018)      # cheekbone
b.tube([h(.38, .038) + [.022, .011], h(.54, .020) + [.0195, .010], h(.78, .012) + [.0185, .009], h(.95, .007) + [.016, .008]], 'head', k=.014)        # nose bridge
b.ball(h(.375, .038, .035), [.022, .015, .030], 'head', k=.010, axis=hx)                                   # brow
b.ball(h(.82, -.026, .020), [.018, .022, .034], 'head', k=.012, axis=hx)                                  # whisker bed
b.tube([h(.965, -.034) + [.0014], h(1.01, -.014) + [.0014]], 'head', k=.002, op='cut')
b.tube([h(.26, -.060) + [.046, .024], h(.42, -.063) + [.038, .017], h(.52, -.064) + [.031, .009]], 'head', k=.012, side=[1, 0, 0])          # throat and jaw angle
def hf(P): return (P - H0) @ hx / HL / HS, (P - H0) @ up / HS
mo = Mouth(h, hf, [(.53, -.0530), (.62, -.0570), (.76, -.0555), (.87, -.0505), (.965, -.0440), (1.2, -.040)], [(.36, .034, .0110), (.54, .0325, .0110), (.70, .0270, .0100), (.82, .0225, .0095), (.905, .0165, .0085)], HS, .0012 if not PRE else .0020); mo.cut(b, .07, .028)
grow(b, ib)
ey = Eye(h(.415, .0165, .0505), .0146, unit(hx * .82 + A(.58, 0, 0) + up * .10), up=up, slant=.46, wide=1.14, tall=.50); ey.lids(b, k=.010, mound=1.32)
er = ear(b, h(.09, .044, .054), h(-.02, .130, .086), hx * .8 + A(.45, 0, 0), .038, .022, k=.020, tipr=.27)
# legs
b.tube([[.090, .52, .29, .046, .066], [.093, .44, .272, .041, .051], [.093, .36, .274, .034, .039], [.092, .26, .280, .0265, .030], [.092, .185, .284, .0275, .0305], [.092, .15, .286, .0255, .028], [.092, .10, .298, .0245, .026], [.093, .06, .312, .026, .026]], [('l_fu', 0), ('l_fl', .20), ('l_ff', .72)], k=.025)
b.ball([.093, .450, .235], [.018, .030, .020], 'l_fl', k=.02)                                              # elbow
b.tube([[.086, .56, -.34, .056, .102], [.097, .47, -.285, .050, .077], [.096, .385, -.345, .039, .054], [.094, .30, -.435, .0265, .035], [.092, .240, -.490, .0250, .033], [.092, .19, -.492, .0230, .027], [.092, .12, -.474, .0225, .025], [.093, .06, -.455, .026, .026]], [('l_bu', 0), ('l_bl', .24), ('l_bf', .66)], k=.03)
b.tube([[.094, .36, -.435, .011], [.092, .255, -.520, .012], [.092, .21, -.512, .010]], [('l_bl', 0), ('l_bf', .6)], k=.012)      # Achilles tendon and heel
cl = Body('claw', mat='horn', res=.0011, tris=560, tex=.5); cl.veins = False; cl.paint = lambda c: mix(hexc('#2a2420'), hexc('#5a4e42'), sst(.02, .0, c.y))
paw(b, cl, .094, .324, .046, .108, .037, 'l_ff', [.093, .080, .306, .025, .025]); paw(b, cl, .094, -.438, .042, .100, .035, 'l_bf', [.093, .080, -.460, .025, .025])
# tail
TL = [[0, .725, -.445, .040, .042], [0, .695, -.525, .042, .044], [0, .610, -.590, .052, .054], [0, .500, -.622, .060, .062], [0, .400, -.632, .052, .054], [0, .310, -.622, .030, .032], [0, .262, -.612, .006, .006]]
b.tube(TL, [('hips', 0), ('tail0', .10), ('tail1', .36), ('tail2', .62)], k=.03)
TS = spline(TL, 40)[:, :3]; TT = unit(np.gradient(TS, axis=0)); tt = cKDTree(TS)
reg = lambda P: dict(head=sst(-.06, .06, (P - H0) @ hx - .035) * sst(.80, .86, P[:, 1]), tail=sst(-.50, -.55, P[:, 2]) * sst(.40, .30, np.abs(P[:, 0]) * 4) * sst(.27, .30, P[:, 1] + (P[:, 2] < -.55) * 9), leg=sst(.50, .40, P[:, 1]) * (P[:, 2] > -.54), neck=sst(.33, .42, P[:, 2]) * sst(.62, .74, P[:, 1]), breast=sst(.36, .43, P[:, 2]) * sst(.74, .60, P[:, 1]), rear=sst(-.36, -.46, P[:, 2]))
def flow(P, N):
    P = np.stack([np.abs(P[:, 0]), P[:, 1], P[:, 2]], 1); sg = 1; r = reg(P); d = np.tile(A(0, -.16, -1), (len(P), 1)); d[:, 1] -= .9 * sst(.72, .50, P[:, 1])
    def put(v, w): nonlocal d; d = d * (1 - w[:, None]) + v * w[:, None]
    put(A(0, -1, -.55), r['rear'] * .8); put(A(.0, -.75, -.70), r['neck']); put(A(0, -1, -.15), r['breast']); put(A(0, -1, -.06), r['leg']); put(TT[tt.query(P)[1]], r['tail'])
    hd = -hx + np.stack([.35 * np.sign(N[:, 0]) * 0 + .30 * sst(.03, .06, P[:, 0]), -.35 * sst(.0, -.03, (P - H0) @ up / HS), 0 * P[:, 0]], 1); put(hd, r['head']); d = d.copy(); return d
def flow_s(P, N): d = flow(P, N); d[:, 0] *= np.sign(P[:, 0]) + (P[:, 0] == 0); return d + .16 * np.stack([noise(P, 7, i) for i in range(3)], 1)
face = lambda P: sst(.30, .52, (P - H0) @ hx / HL / HS) * sst(.82, .88, P[:, 1])
eara = lambda P: ((np.stack([np.abs(P[:, 0]), P[:, 1], P[:, 2]], 1) - er['B']) @ er['ax'] / er['L'] > .10) & (P[:, 1] > .985)
def cw(P, N): r = reg(P); return np.clip(1 - sst(.06, .16, (P - H0) @ hx / HL / HS) * sst(-.095, -.080, (P - H0) @ up / HS) * (P[:, 1] > .80), 0, 1) * (1 - eara(P)) * np.maximum(sst(.40, .47, P[:, 1]), r['tail'])
def cs(P): r = reg(P); ruff = np.maximum(r['neck'], .55 * r['breast']); L = .068 + .046 * ruff + .036 * r['tail'] + .012 * r['rear'] - .030 * sst(.58, .44, P[:, 1]) * (1 - r['tail']); hd = sst(.86, .94, P[:, 1]); L = L * (1 - .40 * hd); return L, L * .30
def chk(P, N): t, v = (P - H0) @ hx / HL / HS, (P - H0) @ up / HS; return sst(-.12, -.04, t) * sst(.42, .30, t) * sst(.030, .010, v) * sst(-.125, -.100, v) * sst(.048, .068, np.abs(P[:, 0]))
def cflow(P, N): return -hx * 1.0 - up * (.55 + 6 * np.clip(-((P - H0) @ up / HS), 0, .08))[:, None] + A(.25, 0, 0)
mid0 = clumps(b, 64, chk, lambda P: (.074, .024), cflow, lift=.70, seed=9, space=.50)
mid = clumps(b, 440, cw, cs, lambda P, N: flow(P, N), lift=.42, seed=4)
b.shape_noise = lambda P: .0014 * fbm(P, 16, 3, 3)
b.keep = lambda v: np.maximum(face(v) * .85, np.maximum(.55 * sst(.90, .96, v[:, 1]), .35 * sst(.12, .06, v[:, 1])))
def fsize(P): fc = np.maximum(face(P), eara(P) * .8); lg = sst(.46, .30, P[:, 1]) * (1 - reg(P)['tail']); L = .052 * (1 - .66 * fc) * (1 - .45 * lg); return L, .0125 * (1 - .46 * fc) * (1 - .3 * lg)
def fh(P): fc = np.maximum(face(P), eara(P) * .8); lg = sst(.46, .30, P[:, 1]) * (1 - reg(P)['tail']); return .0017 * (1 - (.45 + .28 * sst(.52, .66, hf(P)[0])) * fc) * (1 - .5 * lg)
def tuft(P):
    r = reg(P); back = sst(.74, .79, P[:, 1]) * (P[:, 1] < .84); ch = (.35 + 1.2 * r['neck'] + .9 * r['tail'] + .7 * back + .8 * r['rear'] + .7 * r['breast'] + .9 * sst(.50, .46, P[:, 1]) * sst(.40, .44, P[:, 1])) * (1 - face(P)) * (1 - eara(P)) * sst(.38, .46, P[:, 1] + r['tail']); hd = sst(.88, .95, P[:, 1]); return ch * (1 - .6 * hd), 1.15 - .2 * hd, .20
b.coats = [Fur(flow_s, fsize, height=fh, cover=4.0, fray=.7, seed=3, curl=.10),
    Fur(flow_s, lambda P: (cs(P)[0] * .72, cs(P)[0] * .72 * .21), height=lambda P: .0016 * (1 - face(P)) * (1 - eara(P)), cover=.9, where=lambda P: np.clip(cw(P, None) * (1 - .4 * sst(.88, .94, P[:, 1])), 0, 1), fray=1.0, seed=6, curl=.12, tufts=460, tuft=tuft)]
C = {k: hexc(v) for k, v in dict(saddle='#464442', tip='#1d1a18', side='#989690', tawny='#977a58', pale='#dcd3c3', cream='#ece5d8', leg='#a69174', dark='#37322d', nose='#171312', face='#797570').items()}
mid = np.concatenate([mid, mid0]); mt = cKDTree(mid) ; mid_id = np.random.default_rng(2).random(len(mid) // 3)
def paint(c):
    Pa = np.stack([c.ax, c.y, c.z], 1); y, z, u = c.y, c.z, c.N[:, 1]; r = reg(Pa); g = fbm(c.P, 7, 4, 2); g2 = noise(c.P, 3.2, 6); t = (Pa - H0) @ hx / HL / HS; v = (Pa - H0) @ up / HS
    dd, j = mt.query(Pa, workers=2); cid = mid_id[j // 3] - .5; ct = np.where(dd < .03, j % 3 / 2, .5)
    sad = np.clip(sst(-.05, .62, u + .12 * g + 1.6 * (y - .72)), 0, 1) * sst(.60, .70, y) * (1 - r['tail'])
    col = mix(C['side'], C['tawny'], np.clip(.12 + .50 * g2 + .35 * r['neck'] * sst(.4, -.2, u), 0, .8)); col = mix(col, C['saddle'], sad); bel = sst(-.10, -.70, u) * sst(.64, .54, y); col = mix(col, C['pale'], bel * .9)
    leg = sst(.50, .30, y) * (1 - r['tail']); col = mix(col, C['leg'], leg * .80); inn = sst(.1, -.5, c.N[:, 0] * np.sign(c.x)); col = mix(col, C['pale'], leg * inn * .75); fr = sst(.35, .85, c.N[:, 2]) * (z > .2) * sst(.44, .36, y) * sst(.13, .19, y); col = mix(col, C['dark'], fr * .45); col = mix(col, C['pale'], sst(.13, .05, y) * .30)
    cape = sst(.05, .0, np.abs(z - .10 + .5 * (y - .70))) * sst(.56, .64, y) * sst(.80, .74, y); col = mix(col, C['pale'], cape * .35); col = mix(col, C['pale'], r['breast'] * sst(.09, .04, c.ax) * .55); col = mix(col, C['pale'], np.maximum(sst(.25, -.4, u) * r['neck'] * sst(.44, .54, z), sst(.055, .02, c.ax) * r['neck'] * sst(.46, .56, z)) * .85)       # throat
    tl = r['tail']; tc = mix(C['side'], C['saddle'], sst(-.2, -.9, c.N[:, 2])); tc = mix(tc, C['tawny'], sst(.1, .8, c.N[:, 2]) * .6); tc = mix(tc, C['tip'], sst(.40, .31, y) * .9); tc = mix(tc, C['tip'], sst(.05, .0, np.linalg.norm(Pa - A(0, .655, -.60), axis=1)) * .7); col = mix(col, tc, tl)
    # the coat's own banding: pale in the middle of a hair, black at the tips along the back
    guard = np.clip(sad * .95 + tl * .4 + .10 * (1 - leg) * (1 - bel) + .5 * cid * (1 - leg), 0, 1) * (1 - sst(.3, .5, t) * (y > .84)); col = mix(col, C['cream'], guard * sst(.10, .35, c.s) * sst(.62, .45, c.s) * .22); col = mix(col, C['tip'], guard * sst(.50, 1.0, c.s) * .60)
    # face
    hd = np.clip(r['head'] * sst(.02, .16, t + .06 * g) * sst(-.125, -.075, v + .030 * noise(c.P, 26)) , 0, 1) * (y > .80); f = mix(C['face'], C['tawny'], .12 + .25 * sst(.3, .55, t) * sst(-.01, .02, v)); f = mix(f, C['saddle'], np.clip(sst(.015, .05, v) * sst(.46, .25, t) * .75 + sst(.45, .7, t) * sst(.004, .018, v) * .35 + .35 * sst(-.1, .6, noise(c.P, 34, 3)) * sst(.0, .02, v), 0, .85))
    ck = sst(.007, -.007, v + .006 + .010 * sst(.25, .45, t) * sst(.60, .50, t) - .004 * sst(.8, .95, t) + .005 * noise(c.P, 45)) * sst(-.25, -.05, t) ; f = mix(f, C['cream'], ck * .95); f = mix(f, C['cream'], sst(.016, .006, np.linalg.norm(Pa - A(*h(.375, .048, .030)), axis=1)) * .22)
    f = mix(f, C['tawny'] * .72, sst(.45, .85, t) * sst(.0, .012, v) * .40); f = mix(f, C['dark'], sst(.022, .004, np.abs((t - .30) * .27 + (v - .004) * 1.4)) * sst(.030, .045, c.ax) * .35)
    col = mix(col, f, hd); a, q, _ = ey.local(c); tear = sst(.012, .003, np.linalg.norm(Pa - A(*h(.50, .001, .036)), axis=1)); col = mix(col, C['nose'], np.maximum(ey.rim(c, .30), tear * .8))
    col = mix(col, C['nose'], sst(.0048, .0018, np.abs(v - mo.L(t))) * sst(.51, .55, t) * (y > .84) * (c.ax < .07) * .95); col = mix(mix(col, C['nose'], mo.inside(c, Pa, up)), hexc('#7d4640'), mo.inside(c, Pa, up) * mo.core(c, t))
    eh, eo, es = earuv(er, c); ea = (eh > .02) * (y > .965) * (np.abs(eo) < .05); inside = ea * sst(-.2, .35, c.N @ er['o'] if False else (np.stack([c.N[:, 0] * np.sign(c.x), c.N[:, 1], c.N[:, 2]], 1) @ er['o'])); col = mix(col, mix(C['tawny'], C['dark'], sst(.55, .95, eh)), ea * (1 - inside) * .85); col = mix(col, mix(C['pale'], hexc('#8c6f5c'), sst(.75, .3, np.abs(es)) * sst(.7, .2, eh) * .6), inside); col = mix(col, C['dark'], ea * sst(.82, .98, np.abs(es) + .25 * eh) * .6)
    st = strokes(c, 'fur2'); shrt = leg * .5; col = col * (1 + (.34 - .16 * shrt) * st)[:, None]
    col = col * (.95 + .12 * cid * (1 - hd) + .07 * (ct - .5) + .07 * (c.id - .5) + .10 * g)[:, None]; return np.clip(col, .06, .93)
b.paint = paint
nz = Body('nose', mat='wet', res=.0011, tris=420, tex=1.6); nz.ball(h(.990, -.002), [.0195, .0165, .0155], 'head', axis=hx, k=.004); nz.ball(h(.955, .007), [.0175, .0100, .022], 'head', axis=hx, k=.008)
nz.ball(h(1.038, .000, .0090), [.0046, .0054, .011], 'head', k=.002, op='cut', axis=hx); nz.tube([h(1.02, -.003, .0110) + [.0020], h(.990, -.006, .0195) + [.0018]], 'head', k=.002, op='cut'); nz.tube([h(1.05, -.018) + [.0012], h(1.05, .004) + [.0012]], 'head', k=.001, op='cut')
grow(nz, 0)
nz.detail = lambda P, N: .00025 * sst(.0, .25, (lambda q: q[1] - q[0])(cells(P, 520))); nz.paint = lambda c: C['nose'] * (1 + .25 * noise(c.P, 300))[:, None]; nz.veins = False
jw, tu, tl_ = mo.parts(Fur(lambda P, N: -hx - up * .15, lambda P: (.018, .0060), height=.0005, cover=4.0, fray=.7, seed=12), C['cream'] * .97, C['nose'], .017, up)
e = ey.ball('#cfa24a', '#7d5120', pupil=.27, size=.76)
Creature('pinewolf', 'northwood', 'Pine wolf', BONES, atlas=1024, vein=7).add(b, jw, tu, tl_, cl, nz, e).bake(OUT, preview=PRE, q=(66, 14, 40, 38))
