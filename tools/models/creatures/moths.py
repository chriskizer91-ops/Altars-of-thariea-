"The marsh lantern of Bogmire Fen and the desert moth of the Glass Desert: one great tailed moth, two patterns."
from shellkit import *
KIND, OUT, PRE = sys.argv[1], sys.argv[2], '--preview' in sys.argv
des = KIND == 'desertmoth'; RW, RY, RN = (.00135, .00135, .00085) if not PRE else (.0026, .0026, .0016)
BONES = [('root', None, [0, 0, 0]), ('body', 'root', [0, 0, 0]), ('head', 'body', [0, .01, .12])] + [('abd%d' % i, 'abd%d' % (i - 1) if i else 'body', [0, -.005, -.05 - .06 * i]) for i in range(4)] + [('l_fw', 'body', [.055, .03, .05]), ('l_hw', 'body', [.045, .022, -.02])]
C = {k: hexc(v) for k, v in (dict(base='#c2a880', mid='#8d8072', dark='#4b433d', pale='#e6d8ba', ring='#241d1a', spot='#7cc4dc', core='#dff4fb', fuzz='#e6d8bf', fuzz2='#a89880', lamp='#dfeaff', skin='#6a5c4e', rust='#a88a70') if des else
    dict(base='#8a531f', mid='#5f3517', dark='#2b1b13', pale='#e0ab5a', ring='#1a0f0a', spot='#ffcf74', core='#fff0c0', fuzz='#d9c49c', fuzz2='#8a6236', lamp='#f0b65a', skin='#3a281c', rust='#b8651e')).items()}
# ---------------------------------------------------------------- the wings: an outline, veins fanning from the root, bands that follow the edge
def close(L, n=170):
    Q = spline([[x, z, 0] for x, z in L], n)[:, :2]; return Q
FO = close([(.040, .070), (.075, .108), (.15, .138), (.27, .166), (.39, .176), (.48, .160), (.532, .125), (.549, .088), (.534, .050), (.512, .018), (.494, -.020), (.474, -.062), (.440, -.088), (.36, -.096), (.24, -.090), (.13, -.062), (.06, -.026), (.034, .010)])
HO = close([(.030, .002), (.10, .012), (.20, .002), (.29, -.040), (.352, -.100), (.374, -.160), (.362, -.215), (.335, -.262), (.322, -.306), (.332, -.350), (.352, -.385), (.360, -.412), (.345, -.430), (.318, -.418), (.296, -.380), (.276, -.334), (.250, -.300), (.200, -.272), (.13, -.222), (.072, -.150), (.036, -.070), (.026, -.030)] if des else
    [(.030, .002), (.10, .012), (.20, .002), (.29, -.040), (.352, -.100), (.374, -.160), (.362, -.215), (.336, -.262), (.326, -.310), (.340, -.365), (.366, -.420), (.386, -.462), (.384, -.494), (.360, -.502), (.334, -.478), (.314, -.430), (.294, -.375), (.268, -.325), (.235, -.292), (.190, -.265), (.13, -.222), (.072, -.150), (.036, -.070), (.026, -.030)])
class Wing:
    def __init__(w, O, root, y0, veins, bone, cam):
        w.root, w.y0, w.bone, w.cam = np.array(root), y0, bone, cam; w.g0 = Grid2(O, .0015, .03); v = O - w.root; a = np.unwrap(np.arctan2(v[:, 1], v[:, 0])); r = np.linalg.norm(v, axis=1); T = np.linspace(-np.pi, np.pi, 721); R = np.zeros(721)
        for q in range(len(a) - 1): lo, hi = sorted((a[q], a[q + 1])); m = (T >= lo) & (T <= hi); R[m] = np.maximum(R[m], np.interp(T[m], *(([a[q], a[q + 1]], [r[q], r[q + 1]]) if a[q] < a[q + 1] else ([a[q + 1], a[q]], [r[q + 1], r[q]]))))
        w.T, w.R, w.va = T, ndi.gaussian_filter1d(np.maximum(R, .02), 1.2), np.array(veins)
        # a scalloped edge between the veins
        t, k, s = w.co(O[:, 0], O[:, 1]); d = unit(v); w.O = O - d * (.0055 * (1 - s) * sst(.6, .9, r / r.max()))[:, None]; w.g = Grid2(w.O, .0015, .03)
    def co(w, x, z):
        "-> t (0 root..1 edge), vein number (float), s (0 on a vein, 1 between two)"
        dx, dz = x - w.root[0], z - w.root[1]; a = np.arctan2(dz, dx); r = np.hypot(dx, dz); t = r / np.interp(a, w.T, w.R); a2 = a + .10 * np.sin(np.clip(t, 0, 1) * 3.0) * (a - w.va.mean()) ; k = np.interp(a2, w.va, np.arange(len(w.va))); return t, k, np.sin(np.pi * np.mod(k, 1)) ** 2
    def y(w, x, z): t, k, s = w.co(x, z); return w.y0 + w.cam * np.sin(np.clip(t, 0, 1.1) * 2.6) + .0035 * (s - .5) * sst(.1, .5, t) * sst(1.1, .9, t) + .006 * np.sin(t * 9 + k) * sst(.5, 1, t) * .4
    def f(w, P): x, y, z = P[:, 0], P[:, 1], P[:, 2]; d = w.g(x, z); t, k, s = w.co(x, z); th = max(.0024, RW * 1.05) + .0016 * sst(.06, .0, s) * sst(1, .4, t) + .003 * sst(.25, .0, t) + .0016 * sst(-.012, -.002, d) * sst(.0, .05, z - np.interp(x, [0, .55], [.02, .02])); return smax(d, np.abs(y - w.y(x, z)) - th, .0015)
    def body(w, name, tris):
        b = Body(name, res=RW, tris=tris, tex=1.0); lo, hi = w.O.min(0), w.O.max(0); fn(b, w.f, [lo[0] - .004, w.y0 - .035, lo[1] - .004], [hi[0] + .004, w.y0 + .055, hi[1] + .004], w.bone, k=.001); b.keep = lambda v: .35 * sst(-.012, .0, w.g(np.abs(v[:, 0]), v[:, 2]))
        b.coats = [Coat(lambda P, N: np.stack([P[:, 0] - np.sign(P[:, 0]) * w.root[0], 0 * P[:, 0], P[:, 2] - w.root[1]], 1), lambda P: (.0105, .0052), kind='scale', height=.0007, cover=2.6, seed=6)]
        b.detail = lambda P, N: (lambda q: .0010 * sst(.09, .0, q[2]) * sst(1.02, .9, q[0]) + .0004 * np.sin(q[0] * 130 + 2 * noise(P, 20)))(w.co(np.abs(P[:, 0]), P[:, 2])); b.veins = lambda c: curse_veins(c.P, 11); return b
FW = Wing(FO, (.045, .035), .034, np.radians([-62, -40, -27, -16, -6, 3, 11, 19, 27, 38, 60]), 'l_fw', .018); HW = Wing(HO, (.035, -.028), .019, np.radians([-100, -78, -66, -57, -49, -40, -29, -17, -4, 12, 32]), 'l_hw', -.004)
SPOT = [(FW, .345, .052, .040), (HW, .225, -.120, .032)]
def wpaint(W, front):
    sx, sz, sr = SPOT[0 if front else 1][1:]
    def paint(c):
        x, z, P = c.ax, c.z, c.P; t, k, s = W.co(x, z); low = c.N[:, 1] < 0; j = (c.id - .5); wob = .020 * (s - .5) + .012 * noise(P, 16) + .008 * j; q = t + wob; col = mix(C['mid'], C['base'], sst(.05, .55, q)); col = mix(col, C['rust'], sst(.35, .6, q) * sst(.76, .64, q) * .75); col = mix(col, C['pale'], sst(.10, .60, fbm(P, 9, 3, 2) + .2) * .30)
        col = mix(col, C['dark'], np.exp(-((q - .27) / .018) ** 2) * .85); col = mix(col, C['pale'], np.exp(-((q - .305) / .014) ** 2) * .8)                       # inner band
        q2 = t + .045 * (s - .4) + .008 * noise(P, 20) + .006 * j; col = mix(col, C['dark'], np.exp(-((q2 - .735) / .016) ** 2) * .9); col = mix(col, C['pale'], np.exp(-((q2 - .765) / .015) ** 2) * .9); col = mix(col, C['dark'], sst(.79, .86, q2) * sst(.965, .92, q2) * .62)     # outer band, dusky border
        lun = np.hypot((np.mod(k, 1) - .5) * .9, (t - .885) / .05); col = mix(col, C['spot'] * .85 if des else C['pale'], sst(.42, .24, lun) * (t > .8) * .8)                          # little moons along the border
        col = mix(col, C['pale'], sst(.945, .985, t) * .75); col = mix(col, C['dark'], sst(.10, .0, s) * sst(1.0, .5, t) * .55)
        if des and front: col = mix(col, C['dark'], sst(.45, .95, np.sin((x * .8 + z * 1.6 + .018 * noise(P, 8)) * 165)) * sst(.33, .4, t) * sst(.72, .66, t) * .28)       # dune ripples
        d = np.hypot((x - sx), (z - sz) * 1.12) / sr * (1 + .05 * noise(P, 30)); a = np.arctan2(z - sz, x - sx); col = mix(col, C['pale'], sst(1.42, 1.30, d) * .9); col = mix(col, C['ring'], sst(1.17, 1.10, d)); irr = mix(C['spot'], C['core'], sst(-.4, .8, np.sin(a * 2 + .6)) * .5); col = mix(col, C['rust'] if not des else C['spot'] * .55, sst(.98, .92, d)); col = mix(col, irr, sst(.80, .70, d)); col = mix(col, C['ring'], sst(.42, .34, d)); col = mix(col, C['core'], sst(.17, .11, np.hypot(x - sx - .010, z - sz - .010) / sr))
        if not front: col = mix(col, C['pale'], sst(-.33, -.47 if not des else -.41, z) * .8); col = mix(col, C['fuzz'], sst(.16, .04, t) * .7)
        col = np.where(low[:, None], mix(col, C['mid'] * 1.15, .45), col); col = mix(col, C['fuzz'], sst(.14, .03, t) * .6); return col * (.88 + .10 * c.s + .16 * (c.id - .5) + .10 * swatch('cap', x * 3, z * 3 + c.id))[:, None]
    def glow(c): d = np.hypot((c.ax - sx), (c.z - sz) * 1.12) / sr; g = sst(.86, .70, d) * sst(.32, .42, d) * (.46 if not des else .34) * (1 if front else .8); return np.maximum(g, 0 if front else sst(-.36, -.48 if not des else -.42, c.z) * .16)
    return paint, glow
fw, hw = FW.body('forewing', 1500), HW.body('hindwing', 1500); (fw.paint, fw.glow), (hw.paint, hw.glow) = wpaint(FW, True), wpaint(HW, False)
# ---------------------------------------------------------------- the furry body
b = Body('body', res=RY, tris=2500, tex=1.35)
b.ball([0, .004, .040], [.064, .062, .082], 'body', k=.01); b.ball([0, .035, .055], [.048, .036, .060], 'body', k=.03); b.ball([.040, .020, .045], [.034, .036, .060], 'body', k=.03)
sg = [(-.050, .054), (-.086, .056), (-.122, .055), (-.156, .051), (-.188, .046), (-.218, .039), (-.246, .031)]; ab_ = ['abd0', 'abd0', 'abd1', 'abd1', 'abd2', 'abd2', 'abd3']
for (z, r), bn in zip(sg, ab_): b.ball([0, -.004 + z * .075, z], [r, r * .93, .024], bn, k=.010)
b.tube([[0, -.003, -.02, .050, .048], [0, -.012, -.13, .046, .043], [0, -.022, -.235, .027, .025]], [('body', 0), ('abd0', .1), ('abd1', .40), ('abd2', .68), ('abd3', .93)], k=.008); b.ball([0, -.024, -.268], [.020, .018, .022], 'abd3', k=.012)
b.ball([0, .012, .128], [.043, .040, .036], 'head', k=.012); b.ball([.028, .016, .142], [.022, .025, .022], 'head', k=.006, op='cut'); b.tube([[.011, -.012, .152, .010], [.013, -.004, .172, .009], [.011, .012, .184, .005]], 'head', k=.006)     # face, the furry palps
seg = lambda z: np.sin((z + .068) / .0345 * 2 * np.pi)
def flow(P, N): d = np.stack([np.sign(P[:, 0]) * .25, np.full(len(P), .05), np.full(len(P), -1.)], 1); h = sst(.10, .13, P[:, 2])[:, None]; d = d * (1 - h) + np.stack([P[:, 0] * 9, (P[:, 1] - .01) * 9, np.full(len(P), -.35)], 1) * h; return d + .22 * np.stack([noise(P, 14, i) for i in range(3)], 1)
thx = lambda P: sst(-.055, -.03, P[:, 2])
b.coats = [Coat(flow, lambda P: (.012 + .017 * thx(P) * sst(.16, .11, P[:, 2]), .0034 + .0012 * thx(P)), height=.0013, cover=2.6, fray=.9, seed=4, tufts=520 if not PRE else 500, tuft=lambda P: (np.maximum(thx(P) * 1.0, .30 * sst(.2, .8, seg(P[:, 2])) + .4 * sst(-.24, -.27, P[:, 2])) * sst(.128, .108, P[:, 2]), 1.35, .62))]
def bpaint(c):
    P, z = c.P, c.z; t = thx(P); col = mix(C['fuzz2'], C['fuzz'], np.clip(.15 + .75 * c.s + .5 * (c.id - .5), 0, 1)); st = sst(.0, .5, np.abs(np.sin(c.ax * 60 + .6)) - .55) * t * sst(.0, .5, c.N[:, 1]); col = mix(col, C['mid'], st * .65); col = mix(col, C['dark'], sst(.02, .055, z) * sst(.115, .09, z) * sst(.55, .9, c.N[:, 1]) * .35)
    win = (1 - t) * sst(.15, -.55, seg(z)); lan = sst(-.06, -.20, z); col = mix(col, mix(C['rust'], C['lamp'], lan * .8 + .2), (1 - t) * (.25 + .60 * lan)); col = mix(col, C['dark'] if not des else C['mid'], (1 - t) * sst(.55, .95, seg(z)) * .55 * (1 - .5 * lan)); col = mix(col, C['lamp'], win * lan * .8); return col * (.86 + .20 * swatch('fur3', c.t * .3 + c.id * 5, c.s + c.id * 3))[:, None]
b.paint = bpaint; b.glow = lambda c: (1 - thx(c.P)) * sst(-.07, -.22, c.z) * (.16 + .52 * sst(.35, -.55, seg(c.z))) * (1.0 if not des else .75); b.veins = lambda c: curse_veins(c.P, 11); b.keep = lambda v: .4 * sst(.09, .12, v[:, 2])
e = Body('eye', mat='eye', res=.0010 if not PRE else .0018, tris=420, tex=1.4); e.ball([.027, .016, .141], [.0195, .0225, .0195], 'head'); e.veins = False; e.detail = lambda P, N: .0004 * sst(.5, .1, cells(P, 480)[0]); e.paint = lambda c: mix(hexc('#0e0806') if not des else hexc('#0c1116'), hexc('#55290f') if not des else hexc('#2c4c60'), sst(.45, .05, cells(c.P, 480)[0]) * .5 + .3 * sst(.2, .9, c.N[:, 1])); 
# ---------------------------------------------------------------- feathered feelers and six furry legs
a = Body('feelers', res=RN, tris=2700, tex=.8); a.veins = False
Q = spline([[.017, .044, .146, .0030], [.040, .092, .182, .0028], [.080, .138, .220, .0022], [.128, .165, .250, .0010]], 48); Tn = unit(np.gradient(Q[:, :3], axis=0)); sd = unit(np.cross(Tn, [-.55, .25, .75]))
a.tube(Q[::4], 'head', k=.001, n=14)
for i in range(3, 46, 2):
    u = i / 47; L = .046 * np.sin(np.pi * min(1, .12 + u * .92)) ** .8 + .002; w = max(.00115, RN * 1.05) * 1.1
    for g in (1, -1): p = Q[i, :3]; d = unit(sd[i] * g + Tn[i] * .55); m_ = p + d * L * .55 + np.array([0, .0012, 0]); a.tube([[*p, w * 1.15], [*m_, w], [*(p + d * L + Tn[i] * L * .18), w * .55]], 'head', k=.0008, n=4)
a.paint = lambda c: mix(C['skin'], C['pale'] if not des else C['fuzz'], .55 + .35 * noise(c.P, 30))
g = Body('legs', res=.0013 if not PRE else .0022, tris=1000, tex=.8); g.veins = False
for (x, z), (kx, ky, kz), (fx, fy, fz) in (((.030, .085), (.062, -.075, .125), (.050, -.105, .175)), ((.034, .050), (.078, -.080, .050), (.082, -.122, .085)), ((.032, .015), (.070, -.075, -.030), (.080, -.120, -.070))):
    g.tube([[x, -.035, z, .0085], [(x + kx) / 2, (-.035 + ky) / 2 + .003, (z + kz) / 2, .0080], [kx, ky, kz, .0052], [(kx + fx) / 2, (ky + fy) / 2, (kz + fz) / 2, .0058], [fx, fy, fz, .0024]], 'body', k=.002, n=16); g.tube([[fx, fy, fz, .0024], [fx + .004, fy - .010, fz + .012, .0022], [fx + .008, fy - .010, fz + .022, .0013]], 'body', k=.001, n=5)
g.detail = lambda P, N: .0008 * noise(P * V(1, .4, 1), 260); g.paint = lambda c: mix(C['fuzz2'], C['dark'], sst(-.06, -.105, c.y)) * (.85 + .3 * noise(c.P, 120))[:, None]
Creature(KIND, 'desert' if des else 'bogmire', 'Desert moth' if des else 'Marsh lantern', BONES, atlas=1024, vein=10).add(b, e, fw, hw, a, g).bake(OUT, preview=PRE, q=(72, 34, 50, 40))
