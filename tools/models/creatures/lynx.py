"The lynx of Northwood and the snow lynx of Frostcrown: one Eurasian lynx, two coats (snowlynx: shorter in the back, paler, shaggier)."
from catkit import *
from hairkit import *
KIND, OUT = sys.argv[1], sys.argv[2]; PRE = '--preview' in sys.argv; SN = KIND == 'snowlynx'; SQ = .24 if SN else 0.
wz = lambda z: z - SQ * (np.clip(z, -.16, .22) - .03)                      # the snow lynx's shorter back
def uz(z):
    if not SN: return z
    zz = np.linspace(-1, 1, 2001); return np.interp(z, wz(zz), zz)
W3 = lambda p: [p[0], p[1], float(wz(p[2]))]; T = lambda rows: [[r[0], r[1], float(wz(r[2]))] + list(r[3:]) for r in rows]
BONES = [(n, p, W3(q)) for n, p, q in [('root', None, [0, 0, 0]), ('hips', 'root', [0, .535, -.205]), ('spine', 'hips', [0, .52, 0]), ('chest', 'spine', [0, .50, .19]), ('neck0', 'chest', [0, .555, .33]), ('neck1', 'neck0', [0, .62, .41]), ('head', 'neck1', [0, .69, .485]), ('jaw', 'head', [0, .665, .535]), ('ear_l', 'head', [.040, .750, .500]),
         ('tail0', 'hips', [0, .580, -.345]), ('tail1', 'tail0', [0, .560, -.410]), ('tail2', 'tail1', [0, .515, -.465]), ('l_fu', 'chest', [.068, .46, .29]), ('l_fl', 'l_fu', [.078, .34, .245]), ('l_ff', 'l_fl', [.076, .12, .268]), ('l_bu', 'hips', [.070, .49, -.235]), ('l_bl', 'l_bu', [.086, .36, -.155]), ('l_bf', 'l_bl', [.080, .165, -.335])]]
b = Body('body', res=.0017 if not PRE else .0034, tris=12000 if not SN else 11600, tex=1.0, mat='moss' if SN else 'skin'); fat = 1.10 if SN else 1.0
tr = [[0, .500, .37, .050, .080], [0, .495, .29, .084, .122], [0, .490, .18, .098, .134], [0, .496, .02, .098, .126], [0, .516, -.14, .095, .116], [0, .532, -.26, .092, .110], [0, .535, -.345, .060, .078]]
b.tube(T([[x, y - .004 * (fat > 1), z, a * fat, c * fat] for x, y, z, a, c in tr]), [('chest', 0), ('spine', .40), ('hips', .70)], k=.02)
b.ball(W3([0, .600, .235]), [.040, .030, .10], 'chest', k=.05); b.ball(W3([.045, .570, -.27]), [.058, .070, .10], 'hips', k=.04)
b.ball(W3([.066, .475, -.225]), [.050, .125, .092], 'l_bu', k=.04, rot=(.25, 0, 0)); b.ball(W3([.080, .425, -.185]), [.040, .080, .060], 'l_bu', k=.03, rot=(.5, 0, 0))
b.ball(W3([.074, .510, .255]), [.036, .112, .062], 'chest', k=.035, rot=(-.38, 0, 0)); b.ball(W3([.076, .425, .268]), [.037, .070, .052], 'l_fu', k=.03, rot=(.4, 0, 0)); b.ball(W3([0, .440, .340]), [.055, .070, .045], 'chest', k=.04)
b.tube(T([[0, .530, .27, .090 * fat, .118 * fat], [0, .575, .355, .086 * fat, .102 * fat], [0, .630, .425, .080 * fat, .086 * fat], [0, .682, .475, .068, .070]]), [('chest', 0), ('neck0', .24), ('neck1', .58), ('head', .93)], k=.045)
# head: a short broad round skull, big eyes, a small square muzzle
Z = float(wz(.40)) - .40; H0, H1 = A(0, .716, .487 + Z), A(0, .676, .640 + Z); HL = np.linalg.norm(H1 - H0); hx = unit(H1 - H0); up = unit(np.cross(hx, [1, 0, 0])); up = up if up[1] > 0 else -up
HS = 1.15; h = lambda t, u, x=0.: (H0 + (hx * t * HL + up * u + A(x, 0, 0)) * HS).tolist()                 # HS: how big the head is
def grow(B, i):
    for o in B.ops[i:]:
        o['k'] *= HS
        if o['t'] == 'tube': o['Q'][:, 3:] *= HS
        else: o['r'] = o['r'] * HS
ib = len(b.ops)
b.tube([h(.0, -.004) + [.054, .050], h(.22, .003) + [.0635, .0565], h(.42, .000) + [.0600, .0520], h(.60, -.008) + [.0455, .0420], h(.76, -.016) + [.0325, .0320], h(.92, -.020) + [.0245, .0250]], 'head', k=.024, side=[1, 0, 0])
b.ball(h(.40, -.022, .042), [.023, .026, .032], 'head', k=.016, axis=hx)                                  # cheekbone and cheek
b.tube([h(.46, .036) + [.018, .009], h(.66, .021) + [.0140, .0085], h(.84, .007) + [.0125, .0080], h(.97, .000) + [.0115, .0065]], 'head', k=.010)     # bridge of the nose
b.ball(h(.50, .031, .027), [.018, .010, .020], 'head', k=.010, axis=hx)                                   # brow
b.ball(h(.875, -.0245, .0150), [.0165, .0155, .0205], 'head', k=.007, axis=hx)                            # whisker pads
b.tube([h(1.005, -.028) + [.0015], h(1.03, -.010) + [.0015]], 'head', k=.002, op='cut')
# the ruff: a cheek beard hanging in two points
b.tube([h(.14, .014, .050) + [.014, .022], h(.17, -.022, .066) + [.016, .030], h(.21, -.062, .062) + [.015, .028], h(.25, -.098, .044) + [.007, .014]], 'head', k=.014, side=[1, .3, .0])
b.tube([h(.38, -.044) + [.038, .017], h(.54, -.047) + [.031, .0115], h(.60, -.0475) + [.026, .007]], 'head', k=.010, side=[1, 0, 0])          # throat and jaw angle
def hf(P): return (P - H0) @ hx / HL / HS, (P - H0) @ up / HS
mo = Mouth(h, hf, [(.60, -.0350), (.70, -.0385), (.80, -.0392), (.90, -.0380), (.985, -.0335), (1.3, -.030)], [(.42, .026, .0085), (.62, .0265, .0085), (.76, .0210, .0080), (.88, .0165, .0078), (.945, .0120, .0066)], HS, .0010 if not PRE else .0017, 800); mo.cut(b, .06, .022)
grow(b, ib)
ey = Eye(h(.610, .0105, .0325), .0126 * HS, unit(hx * .88 + A(.50, 0, 0) + up * .04), up=up, slant=.32, wide=1.14, tall=.62); ey.lids(b, k=.008, mound=1.30)
er = ear(b, h(.14, .042, .037), h(.06, .108, .062), hx * .88 + A(.42, 0, 0), .0315 * HS, .018 * HS, k=.016, tipr=.16)
# legs, long behind
b.tube(T([[.070, .43, .268, .040, .060], [.077, .345, .250, .037, .046], [.077, .25, .257, .032, .038], [.076, .16, .264, .0285, .032], [.076, .115, .269, .0285, .031], [.076, .065, .284, .030, .030]]), [('l_fu', 0), ('l_fl', .24), ('l_ff', .76)], k=.022); b.ball(W3([.077, .335, .222]), [.016, .025, .017], 'l_fl', k=.018)
b.tube(T([[.068, .47, -.205, .050, .092], [.085, .370, -.165, .044, .068], [.085, .295, -.220, .037, .052], [.081, .220, -.302, .0265, .035], [.080, .168, -.336, .0255, .031], [.079, .12, -.326, .0255, .0275], [.078, .065, -.297, .029, .029]]), [('l_bu', 0), ('l_bl', .26), ('l_bf', .66)], k=.026); b.tube(T([[.083, .26, -.295, .010], [.080, .175, -.362, .0105], [.079, .14, -.352, .009]]), [('l_bl', 0), ('l_bf', .6)], k=.012)
cl = Body('claw', mat='horn', res=.001, tris=200, tex=.4); cl.veins = False; cl.paint = hexc('#cfc2ac')
g_ = 1.12 if SN else 1.0; paw(b, cl, .077, float(wz(.302)), .046 * g_, .104 * g_, .042 * g_, 'l_ff', [.076, .085, float(wz(.280)), .029, .029], claw=.008); paw(b, cl, .077, float(wz(-.274)), .043 * g_, .100 * g_, .040 * g_, 'l_bf', [.078, .085, float(wz(-.305)), .028, .028], claw=.008)
TL = T([[0, .572, -.315, .030, .032], [0, .575, -.365, .031, .033], [0, .555, -.415, .033, .034], [0, .515, -.460, .034, .035], [0, .478, -.485, .029, .030], [0, .452, -.497, .012, .012]]); b.tube(TL, [('hips', 0), ('tail0', .16), ('tail1', .42), ('tail2', .68)], k=.022)
TS = spline(TL, 40)[:, :3]; TT = unit(np.gradient(TS, axis=0)); tt = cKDTree(TS)
ab = lambda P: np.stack([np.abs(P[:, 0]), P[:, 1], P[:, 2]], 1)
def reg(P):
    z, y, x = uz(P[:, 2]), P[:, 1], np.abs(P[:, 0]); t, v = hf(P)
    return dict(head=sst(-.05, .16, t) * sst(-.165, -.130, v) * (y > .56), tail=sst(-.335, -.375, z) * sst(.052, .040, x) * sst(.43, .45, y), leg=sst(.38, .28, y) * (1 - sst(-.35, -.38, z) * (y > .43)), neck=sst(.28, .36, z) * sst(.50, .58, y), breast=sst(.31, .37, z) * sst(.57, .48, y), rear=sst(-.24, -.34, z))
def flow(P, N):
    P = ab(P); r = reg(P); t, v = hf(P); d = np.tile(A(0, -.18, -1), (len(P), 1)); d[:, 1] -= .9 * sst(.54, .38, P[:, 1])
    def put(a, w): nonlocal d; d = d * (1 - w[:, None]) + a * w[:, None]
    put(A(0, -1, -.5), r['rear'] * .8); put(A(0, -.8, -.7), r['neck']); put(A(0, -1, -.12), r['breast']); put(A(0, -1, -.05), r['leg']); put(TT[tt.query(P)[1]], r['tail'])
    ck = sst(.60, .38, t) * sst(.010, -.020, v); put(-hx + A(.35, 0, 0) * sst(.02, .05, P[:, 0])[:, None] - up * (1.6 * ck)[:, None] + hx * (.55 * ck)[:, None], r['head']); return d
def flow_s(P, N): d = flow(P, N); d[:, 0] *= np.where(P[:, 0] < 0, -1, 1); return d + .15 * np.stack([noise(P, 9, i) for i in range(3)], 1)
def face(P): t, v = hf(P); return sst(.22, .42, t) * sst(-.085, -.065, v) * (P[:, 1] > .6)
eara = lambda P: ((ab(P) - er['B']) @ er['ax'] / er['L'] > .10) & (P[:, 1] > .735)
def cw(P, N): r = reg(P); t, v = hf(P); return sst(.026, .042, np.linalg.norm(ab(P) - er['B'], axis=1)) * (1 - sst(.02, .12, t) * sst(-.140, -.12, v)) * (1 - eara(P)) * np.maximum(sst(.33, .42, P[:, 1]), r['tail'])
sh = 1.20 if SN else 1.0
def cs(P): r = reg(P); L = (.044 + .016 * np.maximum(r['neck'], .8 * r['breast']) + .006 * r['tail'] + .002 * r['rear'] + .010 * sst(.46, .40, P[:, 1])) * sh; return L, L * .31
def rw(P, N): t, v = hf(P); return sst(-.05, .05, t) * sst(.46, .36, t) * sst(.004, -.014, v) * sst(.036, .050, np.abs(P[:, 0]) / HS + .35 * np.clip(-v - .05, 0, .06)) * sst(-.138, -.122, v)
m0 = clumps(b, 60, rw, lambda P: ((.050 + .010 * SN) * (1 + .3 * sst(-.04, -.08, hf(P)[1])), .0160), lambda P, N: -up * 1.0 - hx * .22 + A(.22, 0, 0), lift=.75, seed=9, space=.50, res=.005, droop=.15)
if SN:                                                                                         # the snow lynx: soft winter fur. Locks with mass only where it hangs (breast, throat, belly, britches, tail), combed hair everywhere
    def hang(P): r = reg(P); y = P[:, 1]; return np.clip(np.maximum.reduce([r['breast'], .6 * r['neck'] * sst(.66, .58, y), sst(.44, .39, y) * sst(.34, .38, y) * (1 - r['leg']), r['rear'] * sst(.58, .50, y) * sst(.34, .40, y), .7 * r['tail']]), 0, 1)
    m1 = clumps(b, 70, lambda P, N: cw(P, N) * hang(P) * (1 - .9 * np.maximum(reg(P)['neck'], reg(P)['breast'])), cs, flow, lift=.24, seed=4, res=.006, fat=.20)
else: m1 = clumps(b, 330, cw, cs, flow, lift=.30, seed=4, res=.006, fat=.42)
mid = np.concatenate([m1, m0])
b.shape_noise = lambda P: .0009 * fbm(P, 22, 3, 3) + (0 if not SN else .0022 * (np.abs(noise(P * A(1, .8, .55), 46, 2)) * 2 - .6) * (1 - face(P)) * (1 - .7 * reg(P)['leg']) * (1 - eara(P)))
b.keep = lambda v: np.maximum(face(v) * .9, np.maximum(.6 * sst(.68, .72, v[:, 1]), .35 * sst(.09, .05, v[:, 1])))
short = lambda P: np.maximum(face(P), eara(P) * .8)
def fsize(P): fc = short(P); lg = reg(P)['leg']; return .036 * sh * (1 - .66 * fc) * (1 - .40 * lg), .0088 * (1 - .48 * fc) * (1 - .15 * lg)
def tuft(P): r = reg(P); t, v = hf(P); ch = (1 - sst(.28, .40, t) * sst(-.20, -.18, v) * (P[:, 1] > .5)) * (.45 + .8 * r['neck'] + .8 * r['tail'] + .1 * r['rear'] + .7 * r['breast'] + .9 * sst(.40, .36, P[:, 1]) + .35 * rw(P, None)) * (1 - face(P)) * (1 - eara(P)) * np.maximum(sst(.30, .37, P[:, 1]), r['tail']); return ch, 1.1, .22
b.coats = [Fur(flow_s, fsize, height=lambda P: .0011 * (1 - (.58 + .2 * sst(.60, .75, hf(P)[0])) * short(P)) * (1 - .3 * reg(P)['leg']), cover=4.0, fray=.7, seed=3, curl=.10),
    Fur(flow_s, lambda P: (cs(P)[0] * .80, cs(P)[0] * .80 * .21), height=lambda P: .0010 * sh * (1 - face(P)) * (1 - eara(P)), cover=.9, where=lambda P: np.clip(cw(P, None) + rw(P, None), 0, 1), fray=1.0, seed=6, curl=.12, tufts=440 if not SN else 500, tuft=tuft)]
if SN:
    sk._tufts = spikes(wide=.36, long_=.050); spikes.px = 1.2 / PIC
    def hscale(P): r = reg(P); return (1.0 + .40 * np.maximum(r['neck'], r['breast']) + .3 * r['rear'] + .3 * r['tail']) * (1 - .50 * short(P)) * (1 - .30 * r['leg'])
    def hamount(P): return (1 - .60 * face(P)) * (1 - .65 * eara(P)) * (1 - .3 * reg(P)['leg'])
    hair = Hair(flow_s, hscale, w=(.0021, .0044, .0105), r=(13, 10, 6.5), depth=(.00034, .00042, .00050), amount=hamount, seed=6); b.detail = lambda P, N: hair.relief(P, N) + .0011
    def tsize(P): r = reg(P); hg = hang(P); return (.024 + .022 * hg + .006 * r['neck'] + .010 * rw(P, None)) * (1 - .45 * short(P)), .0080 * (1 - .35 * short(P))
    def tuft(P):
        r = reg(P); N = b.normal(P); u = N[:, 1]; hg = hang(P); ridge = sst(.65, .95, u) * sst(.04, .01, np.abs(P[:, 0])) * (P[:, 1] > .5) * (1 - r['head']); toes = sst(.050, .035, P[:, 1]) * sst(.012, .02, P[:, 1]) * .0
        return (.16 * (1 - r['leg']) + .05 * r['leg'] + 1.3 * hg * (.35 + .65 * np.maximum(sst(-.1, -.7, u), np.maximum(sst(.2, .7, N[:, 2]) * r['breast'], sst(-.2, -.7, N[:, 2]) * r['rear']))) + .6 * ridge + .4 * r['neck'] + 1.0 * rw(P, None) + 1.1 * r['tail'] + .35 * r['leg'] * sst(-.2, -.7, N[:, 2])) * (1 - face(P)) * (1 - eara(P)) * sst(.09, .13, P[:, 1]), 1.0 + .15 * hg, .17 + .20 * hg + .10 * r['tail']
    b.coats = [Coat(flow_s, lambda P: (.030 + .020 * hang(P), .0072 + .0020 * hang(P)), height=lambda P: .0002 + .0007 * hang(P), cover=2.6, fray=.7, seed=3, curl=.14, where=lambda P: np.maximum(hang(P), rw(P, None))), Coat(flow_s, tsize, height=0., cover=.7, seed=5, curl=.15, tufts=640, tuft=tuft)]
C = {k: hexc(v) for k, v in (dict(coat='#a58d6e', back='#877158', pale='#e2d6c2', cream='#ece3d3', spot='#2f2319', black='#15110f', grey='#968c7c', leg='#ae9470', face='#a68a68', nose='#8a5a4e', tip='#d8c7a8') if not SN else
    dict(coat='#cbc3b4', back='#a99e8c', pale='#e6e1d6', cream='#ece8df', spot='#61584c', black='#1c1816', grey='#b7b2a9', leg='#d0c9bb', face='#b3a896', nose='#8f655c', tip='#e6e0d4')).items()}
mt = cKDTree(mid); mid_id = np.random.default_rng(2).random(len(mid) // 3)
def spots(P, f, sd=0, lo=.20, hi=.34): d1, d2, i = cells(P + .006 * np.stack([noise(P, 30, k) for k in range(3)], 1), f, sd); r = lo + (hi - lo) * i; return sst(r + .10, r - .04, d1) * sst(.12, .30, i)
def paint(c):
    Pa = np.stack([c.ax, c.y, uz(c.z)], 1); Pw = np.stack([c.ax, c.y, c.z], 1); y, z, u = c.y, Pa[:, 2], c.N[:, 1]; r = reg(Pw); g = fbm(c.P, 10, 4, 2); g2 = noise(c.P, 5, 6); t, v = hf(Pw); Na = np.stack([c.N[:, 0] * np.where(c.x < 0, -1, 1), c.N[:, 1], c.N[:, 2]], 1)
    dd, j = mt.query(Pw, workers=2); cid = mid_id[j // 3] - .5; ct = np.where(dd < .02, j % 3 / 2, .5); hd = r['head']; leg = r['leg']
    back = sst(.10, .75, u + 1.8 * (y - .56)) * sst(.46, .54, y); col = mix(C['coat'], C['grey'], np.clip(.30 + .5 * g2, 0, .7)); col = mix(col, C['back'], back * .85); col = mix(col, C['leg'], leg * .7)
    bel = sst(-.15, -.70, u) * sst(.53, .42, y); inn = sst(.15, -.45, Na[:, 0]) * sst(.44, .34, y); pl = np.maximum(bel, inn * .75); col = mix(col, C['pale'], pl * .92); col = mix(col, C['pale'], r['breast'] * sst(.06, .02, c.ax) * .5 + sst(.0, -.5, u) * r['neck'] * .8); col = mix(col, C['pale'], sst(.09, .03, y) * .35)
    # spots: bigger on the flanks, small on the legs, drawn into short lines along the back and neck
    Q = Pa * A(1, 1, .72); s1 = spots(Q, 25, 3); s2 = spots(Pa * A(1, .75, 1), 40, 7, .22, .36); s3 = spots(Pa * A(1.6, .9, .42), 34, 11, .20, .34); sp = mix(s1, s2, sst(.40, .33, y)); sp = sp * (1 - back) + s3 * back; sp = sp * (1 - .75 * pl) * (1 - hd) * (1 - r['tail']) * sst(.045, .085, y) * (1 - .5 * r['breast'])
    col = mix(col, C['spot'], sp * (.84 if not SN else .80) * np.where((c.hair > 0) & (not SN), sst(-.05, .12, c.s), 1))
    tl = r['tail']; q = tt.query(Pw)[1] / 39; tc = mix(mix(C['coat'], C['back'], .5), C['pale'], sst(-.1, -.8, u) * .7); tc = mix(tc, C['spot'], sst(.055, .03, np.abs(q - .46)) * .5); tc = mix(tc, C['black'], sst(.60, .68, q + .04 * (c.id - .5))); col = mix(col, tc, tl * sst(.10, .22, q))
    col = mix(col, C['tip'], (1 - sp) * (1 - tl) * (1 - hd) * sst(.55, 1.0, c.s) * (.20 if not SN else 0))
    # the face
    f = mix(C['face'], C['grey'], .25 + .2 * g2); f = mix(f, C['back'], sst(.018, .045, v) * .5); lx = c.ax / HS
    f = mix(f, C['cream'], sst(.004, -.014, v + .010 * sst(.75, .60, t)) * .95)                                    # muzzle, chin and lower cheek
    a, qv, _ = ey.local(c); rr = np.sqrt((a / 1.45) ** 2 + (qv / 1.15) ** 2); f = mix(f, C['cream'], sst(1.45, 1.05, rr) * .85)                       # the white spectacles
    f = mix(f, C['cream'], sst(.012, .002, np.abs(lx - .021 - .18 * (.62 - t) * HL)) * sst(.44, .52, t) * sst(.02, .032, v) * .5)
    line = np.abs(v - .006 + .20 * (.50 - t) * HL * 2.2); f = mix(f, C['black'], sst(.0050, .0018, line) * sst(.034, .042, lx) * sst(.50, .44, t) * sst(.02, .10, t) * .85)          # the dark line from the eye to the ruff
    for x0, w0 in ((.006, .0022), (.0175, .0024), (.030, .0022)): f = mix(f, C['spot'], sst(w0 * 1.8, w0 * .6, np.abs(lx - x0 - .05 * (.40 - t) * HL)) * sst(.50, .40, t) * sst(.030, .042, v) * (.75 if not SN else .7) * sst(-.5, .1, noise(c.P, 60, 4) + .4))          # brow stripes
    wr = np.minimum.reduce([np.linalg.norm(Pw - A(*h(.93 - .055 * i - .02 * (k % 2), -.0165 - .0062 * k, .0245 + .0035 * i)), axis=1) for i in range(4) for k in range(3)]); f = mix(f, C['black'], sst(.0024, .0010, wr) * .8)
    ruff = rw(Pw, None); f = mix(f, C['cream'], ruff * .85); f = mix(f, C['grey'], ruff * sst(.6, .1, c.s) * .35); bar = np.abs(lx - .070 + .30 * np.maximum(0, -v - .045)); f = mix(f, C['black'], sst(.0070, .0025, bar + .002 * noise(c.P, 60)) * sst(-.030, -.046, v) * sst(-.128, -.112, v) * sst(.0, .5, Na[:, 0] * .8 + .4) * sst(.10, .18, t) * (.85 if not SN else .62) * sst(-.115, -.095, v))
    f = mix(f, C['black'], sst(.0040, .0015, np.abs(v - mo.L(t))) * sst(.58, .63, t) * (lx < .05) * .95); f = mix(f, C['black'], np.maximum(ey.rim(c, .22), sst(.0085, .003, np.linalg.norm(Pw - A(*h(.74, .000, .0195)), axis=1))) * .97)
    col = mix(col, f, hd); col = mix(mix(col, C['black'], mo.inside(c, Pw, up)), hexc('#8a4e48'), mo.inside(c, Pw, up) * mo.core(c, t))
    eh, eo, es = earuv(er, c); ea = (eh > .02) * (y > .735) * (np.abs(eo) < .04); ins = ea * sst(-.2, .35, Na @ er['o']); bk = mix(C['black'], C['grey'], sst(.42, .28, np.hypot(es * .9, (eh - .42) * 1.1)) * .85); col = mix(col, bk, ea * (1 - ins) * sst(.06, .22, eh)); col = mix(col, mix(C['cream'], hexc('#a07c6c'), sst(.6, .2, np.abs(es)) * sst(.7, .2, eh) * .55), ins); col = mix(col, C['black'], ea * np.maximum(sst(.74, .9, eh), sst(.78, .95, np.abs(es) + .2 * eh) * .8))
    if SN:                                                                                    # long pale guard hairs over a warm grey under-wool; no lock has an edge
        fr, md, cg = hair.layers(c.P, c.N)[0]; sf = 1 - .72 * np.maximum(face(Pw), .9 * ins); lg = c.hair * hang(Pw); st = strokes(c, 'fur2'); dk = 1 - sst(.30, .18, col.mean(1))
        col = mix(col, C['tip'], sst(.5, 1.8, fr + .3 * md) * .40 * sf * dk); col = mix(col, col * V(.60, .57, .54), sst(.6, 2.0, -(fr + .35 * md)) * .28 * sf); nap = .5 * noise(c.P * V(1, .8, .5), 20, 12) + .5 * noise(c.P * V(1, .7, .5), 44, 13)
        col = shade(col, (fr, md, cg), (.085 * sf, .026 * sf, .014 * sf)) * (1 + .07 * nap * sf + .08 * g + lg * (.22 * st + .14 * (c.s - .45) + .08 * (c.id - .5)))[:, None]
        return np.clip(col, .06, .92)
    st = strokes(c, 'fur2'); s_ = np.maximum(face(Pw), leg * .4); col = col * (1 + (.30 - .16 * s_) * st)[:, None]
    return np.clip(col * (.96 + .10 * cid * (1 - hd) + .06 * (ct - .5) + .06 * (c.id - .5) + .09 * g)[:, None], .06, .93)
b.paint = paint
nz = Body('nose', mat='wet', res=.0008, tris=360, tex=1.6); nz.ball(h(1.010, -.0065), [.0125, .0078, .0080], 'head', axis=hx, k=.003); nz.ball(h(1.015, -.0125), [.0062, .0070, .0070], 'head', axis=hx, k=.004)
nz.ball(h(1.062, -.0085, .0062), [.0030, .0026, .008], 'head', k=.0012, op='cut', axis=hx); nz.tube([h(1.05, -.0092, .0070) + [.0012], h(1.03, -.0060, .0118) + [.0010]], 'head', k=.001, op='cut'); nz.tube([h(1.07, -.022) + [.0009], h(1.07, -.006) + [.0009]], 'head', k=.001, op='cut')
grow(nz, 0)
nz.paint = lambda c: mix(C['nose'], C['black'], np.maximum(sst(.0085, .0125, c.ax / HS) * .8, sst(.0045, .002, np.linalg.norm(np.stack([c.ax, c.y, c.z], 1) - A(*h(1.045, -.0085, .0068)), axis=1)) * .9)) * (1 + .12 * noise(c.P, 500))[:, None]; nz.veins = False
jw, tu, tl_ = mo.parts(Fur(lambda P, N: -hx - up * .15, lambda P: (.012, .0042), height=.0003, cover=4.0, fray=.7, seed=12), C['cream'] * .98, C['black'], .012, up)
e = ey.ball('#d8ae48' if not SN else '#d0b060', '#94682a', pupil=.36, size=.88)
# the black ear tufts, and whiskers
tf = Body('eartuft', mat='skin', res=.0009, tris=520, tex=.5); tf.veins = False; tp = er['B'] + er['ax'] * er['L']; rng = np.random.default_rng(4)
for i in range(8): a = np.clip(rng.normal(0, 1, 3), -1.4, 1.4) * .0036; q0 = tp - er['ax'] * .012 + a * .35; tf.tube([[*q0, .0030], [*(q0 + er['ax'] * .018 + a * .5), .0026], [*(q0 + er['ax'] * (.034 + .006 * rng.random()) + a * .9 - hx * .003), .0019], [*(q0 + er['ax'] * (.050 + .010 * rng.random()) + a * .9 - hx * .010), .0005]], 'ear_l', k=.001)
tf.paint = C['black']
wk = Body('whisker', mat='horn', res=.0006, tris=620, tex=.25); wk.veins = False
for i in range(6): k, m_ = i % 3, i // 3; q0 = A(*h(.90 - .07 * m_, -.0175 - .0065 * k, .0255 + .003 * m_)); Lw = .066 + .014 * rng.random(); d = unit(A(1, 0, 0) - hx * (.10 + .30 * m_) - up * (.05 + .28 * k) + up * .22); wk.tube([[*q0, .00085], [*(q0 + d * Lw * .5), .00080], [*(q0 + d * Lw - A(0, .010, .006)), .00055]], 'head', k=.0004, n=10)
wk.paint = hexc('#ece6da')
Creature(KIND, 'frostcrown' if SN else 'northwood', 'Snow lynx' if SN else 'Lynx', BONES, atlas=1024, vein=9).add(b, jw, tu, tl_, cl, nz, e, tf, wk).bake(OUT, preview=PRE, q=(70 if not SN else 74, 24 if not SN else 34, 46, 42))
if SN: rescale(OUT, .93)                                                    # its old height
