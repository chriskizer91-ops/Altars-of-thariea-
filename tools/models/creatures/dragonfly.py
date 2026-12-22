"Mirrormere's dragonfly, the size of a hand: great meeting eyes, a striped chest, a jointed tail, four clear veined wings. Sculpted ten times its size."
from shellkit import *
KIND, OUT, PRE = sys.argv[1], sys.argv[2], '--preview' in sys.argv
RB, RW, RV = (.0024, .0024, .0022) if not PRE else (.0045, .0045, .0040)
BONES = [('root', None, [0, 0, 0]), ('body', 'root', [0, 0, .2]), ('head', 'body', [0, .02, .395])] + [('abd%d' % i, 'abd%d' % (i - 1) if i else 'body', [0, 0, -.05 - .25 * i]) for i in range(4)] + [('l_fw', 'body', [.045, .075, .245]), ('l_hw', 'body', [.045, .070, .09])]
C = {k: hexc(v) for k, v in dict(teal='#16838c', deep='#0a3b4c', blue='#1f62a8', lime='#c9d24c', yel='#e6cf52', black='#10191c', eye='#25b3b4', eye2='#1a4f8c', green='#3f9a5a').items()}
b = Body('body', mat='wet', res=RB, tris=3900, tex=1.2)
b.ball([0, .004, .185], [.088, .102, .150], 'body', k=.01, rot=(.25, 0, 0)); b.ball([.040, .040, .215], [.052, .060, .100], 'body', k=.03, rot=(.3, 0, 0)); b.ball([0, -.045, .235], [.062, .062, .095], 'body', k=.03); b.ball([0, .028, .328], [.060, .055, .034], 'body', k=.012); b.ball([0, .020, .365], [.034, .036, .034], 'body', k=.010)      # chest, collar, neck
b.ball([.035, .082, .235], [.020, .014, .030], 'body', k=.008); b.ball([.035, .078, .100], [.020, .014, .030], 'body', k=.008)                                                       # wing hinges
AZ = [.045, -.010, -.085, -.190, -.305, -.425, -.545, -.660, -.765, -.855, -.920, -.965]; AR = [.050, .052, .041, .029, .028, .030, .032, .035, .040, .043, .038, .028]; NB = lambda z: 'body' if z > -.05 else 'abd%d' % int(np.clip((-.05 - z) // .25, 0, 3)); ay = lambda z: .004 + .030 * sst(-.4, -1.0, z) - .012 * np.sin(np.clip((-z) / 1.0, 0, 1) * np.pi)
for i in range(11):
    z0, z1, r0, r1 = AZ[i], AZ[i + 1], AR[i], AR[i + 1]; m = (z0 + z1) / 2
    b.tube([[0, ay(z0), z0 + .004, r0 * .93, r0 * .90], [0, ay(m), m, (r0 + r1) / 2 * .97, (r0 + r1) / 2 * .93], [0, ay(z1), z1 + .008, r1 * 1.08, r1 * 1.04], [0, ay(z1), z1 + .001, r1 * .92, r1 * .90]], NB(m), k=.0022, n=8)
for sx in (1,): sprout(b, [[.012, ay(-.97) + .010, -.955, .0095], [.022, ay(-.97) + .014, -1.005, .0090], [.014, ay(-.97) + .008, -1.050, .0055]], None, 'abd3', k=.004, n=8)                    # the claspers
b.ball([0, .012, .408], [.066, .056, .038], 'head', k=.006); b.ball([0, -.012, .455], [.044, .034, .030], 'head', k=.010); b.ball([0, .020, .466], [.030, .018, .020], 'head', k=.010); b.ball([0, -.044, .446], [.040, .018, .030], 'head', k=.004)     # face, brow, lips
for sx in (1,): sprout(b, [[.012, .036, .486, .0032], [.022, .056, .508, .0026], [.030, .070, .532, .0022]], None, 'head', k=.002, n=7)
su = lambda P: P[:, 2] + .55 * P[:, 1]                                                         # the slant of the chest's plates
chest = lambda P: sst(.02, .06, P[:, 2]) * sst(.36, .33, P[:, 2])
b.shape_noise = lambda P: -.0040 * chest(P) * sst(.007, .0, np.minimum(np.abs(su(P) - .16), np.abs(su(P) - .245))) * sst(.03, .05, np.abs(P[:, 0])) - .004 * chest(P) * sst(.006, .0, np.abs(P[:, 0])) * sst(.05, .07, P[:, 1])
b.detail = lambda P, N: .0007 * noise(P, 90) + .0006 * noise(P * V(1, 1, .3), 160) + .0012 * sst(.006, .0, np.abs(P[:, 0])) * (P[:, 2] < -.05) * (N[:, 1] > .3)
b.keep = lambda v: .5 * sst(.38, .42, v[:, 2])
def bpaint(c):
    P = c.P; x, y, z, up = c.ax, c.y, c.z, c.N[:, 1]; ir = .5 + .5 * np.sin(up * 3 + z * 7 + 2 * fbm(P, 6, 2)); col = mix(C['teal'], C['blue'], ir * .55); col = mix(col, C['green'], sst(.2, .8, noise(P, 5, 3)) * .4); s_ = su(P) + .006 * noise(P, 18)
    ch = chest(P); st = np.maximum(sst(.020, .012, np.abs(s_ - .125)), sst(.024, .016, np.abs(s_ - .285))) * sst(-.09, -.05, y) * sst(.030, .042, x); col = mix(col, C['yel'], ch * st * .92); col = mix(col, C['black'], ch * np.maximum(sst(.007, .003, np.abs(np.abs(s_ - .125) - .021)), sst(.007, .003, np.abs(np.abs(s_ - .285) - .025))) * (x > .03) * .8); sh = ch * sst(.012, .006, np.abs(x - .026)) * sst(.04, .07, y) * (z > .2); col = mix(col, C['yel'], sh * .85); col = mix(col, C['deep'], ch * sst(-.2, -.8, up) * .6)
    i = np.clip(np.searchsorted(-np.array(AZ), -z) - 1, 0, 10); A0, A1 = np.array(AZ)[i], np.array(AZ)[i + 1]; u = np.clip((A0 - z) / (A0 - A1), 0, 1); ab = (z < .035); base = mix(mix(C['blue'], C['teal'], sst(.1, .8, up)), C['eye'], .30); base = mix(base, C['black'], np.maximum(sst(.72, .84, u), sst(.10, .02, u))); base = mix(base, C['black'], sst(.012, .005, x) * sst(.2, .6, up) * .8); base = mix(base, C['yel'], sst(.16, .10, np.abs(u - .30)) * sst(.0, -.35, up) * .8); base = mix(base, C['eye'], (i >= 8) * sst(.0, .5, up) * sst(.7, .5, u) * .8); col = np.where(ab[:, None], base, col)
    hd = z > .385; f = mix(C['lime'], C['yel'], sst(-.03, .02, y)); f = mix(f, C['black'], sst(.006, .002, np.abs(y + .020 + .25 * x * x * 10)) * .8 + sst(.030, .040, y) * .9); col = np.where(hd[:, None], f, col); return col * (.90 + .14 * swatch('cap', z * 4, x * 5 + y * 3))[:, None]
b.paint = bpaint; b.veins = lambda c: curse_veins(c.P, 9)
e = Body('eyes', mat='eye', res=.0020 if not PRE else .0036, tris=900, tex=1.6); e.ball([.0470, .036, .416], [.0600, .0660, .0640], 'head', k=.002, rot=(0, .45, -.35)); e.veins = False
e.detail = lambda P, N: .0008 * sst(.5, .1, cells(P, 150)[0])
def epaint(c): u = (c.y - .034) / .066; col = mix(C['eye2'], C['eye'], sst(-.5, .55, u)); col = mix(col, C['lime'], sst(-.3, -.9, u) * .7); d = np.linalg.norm(np.stack([c.ax - .080, c.y - .028, c.z - .468], 1), axis=1); col = mix(col, hexc('#07141c'), sst(.026, .012, d) * .8); return col * (.80 + .30 * sst(.45, .05, cells(c.P, 150)[0]))[:, None]
e.paint = epaint
g = Body('legs', mat='horn', res=RV, tris=1500, tex=.5); g.veins = False
for (x, z), (kx, ky, kz), (fx, fy, fz) in (((.030, .300), (.105, -.118, .375), (.062, -.150, .485)), ((.036, .245), (.125, -.135, .300), (.095, -.185, .420)), ((.036, .190), (.130, -.140, .200), (.120, -.215, .310))):
    H, K, E = np.array([x, -.080, z]), np.array([kx, ky, kz]), np.array([fx, fy, fz]); g.tube([[*H, .0135], [*(H * .5 + K * .5 + [0, .010, 0]), .0115], [*K, .0085]], 'body', k=.003, n=10); g.tube([[*K, .0080], [*(K * .5 + E * .5 + [0, .004, 0]), .0062], [*E, .0042]], 'body', k=.003, n=10); g.tube([[*E, .0042], [*(E + (E - K) * .30 + [0, -.012, 0]), .0036]], 'body', k=.001, n=5)
    for u in (.2, .4, .6, .8): p = K + (E - K) * u; g.tube([[*p, .0030], [*(p + [.0, -.018, .010]), .0026]], 'body', k=.001, n=4)
g.paint = lambda c: mix(C['black'], hexc('#5a4a2a'), sst(-.12, -.08, c.y) * .5)
# ---- the wings
Us = np.linspace(0, 1, 60); FWc = smooth([0, .06, .15, .35, .6, .8, .92, .98, 1], [.050, .075, .105, .150, .178, .172, .128, .066, .008]); HWc = smooth([0, .05, .12, .25, .45, .7, .87, .97, 1], [.070, .130, .190, .240, .240, .200, .142, .062, .008])
FWl = lambda u: .285 + .012 * np.sin(np.pi * u) - .035 * u ** 2 - .040 * sst(.90, 1.0, u) ** 1.5; HWl = lambda u: .118 - .010 * u - .050 * u ** 2 - .040 * sst(.90, 1.0, u) ** 1.5
WG = []
for nm, ld, ch, L, bn, y0 in (('fore', FWl, FWc, .86, 'l_fw', .074), ('hind', HWl, HWc, .82, 'l_hw', .066)):
    X = .040 + L * Us; O = np.concatenate([np.stack([X, ld(Us)], 1), np.stack([X, ld(Us) - ch(Us)], 1)[::-1]]); WG.append((nm, ld, ch, L, bn, y0, Grid2(O, .002, .06)))
wy = lambda x, z, y0, lz: y0 + .030 * x ** 1.3 + .0035 * np.sin((lz - z) * 95) * sst(.02, .08, lz - z) * .6
w = Body('membrane', mat='glass', res=RW, tris=1500, tex=1.0); w.veins = False; w.noao = True; w.keep = lambda v: .2 + 0 * v[:, 0]
v_ = Body('wingveins', mat='horn', res=RV, tris=5000, tex=.45); v_.veins = False; v_.noao = True
def pt(W, u, c): nm, ld, ch, L, bn, y0, G = W; x = .040 + L * u; z = ld(u) - ch(u) * c; return [x, float(wy(x, z, y0, ld(u))), z]
for W in WG:
    nm, ld, ch, L, bn, y0, G = W
    def memb(P, W=W): nm, ld, ch, L, bn, y0, G = W; u = np.clip((P[:, 0] - .04) / L, 0, 1); return smax(G(P[:, 0], P[:, 2]), np.abs(P[:, 1] - wy(np.maximum(P[:, 0], 0), P[:, 2], y0, ld(u))) - max(.0026, RW * 1.1), .001)
    fn(w, memb, [.03, y0 - .02, G.lo[1] + .05], [.92, y0 + .06, G.hi[1] - .05], bn, k=.0005); T_ = lambda pts, r0, r1, n=16: v_.tube([[*pt(W, u, c), r0 + (r1 - r0) * u] for u, c in pts], bn, k=.0015, n=n); q = max(.0030, RV * 1.15)
    T_([(u, .0) for u in np.linspace(0, .985, 14)], q * 1.5, q * 1.05, 26); T_([(0, .22), (.12, .13), (.3, .075), (.5, .02)], q * 1.4, q); T_([(0, .30), (.15, .18), (.4, .13), (.7, .12), (.97, .13)], q * 1.6, q, 20); T_([(0, .42), (.15, .32), (.4, .30), (.7, .40), (.90, .62), (.95, .92)], q * 1.4, q * .9, 20); T_([(0, .55), (.12, .48), (.35, .52), (.6, .72), (.75, .985)], q * 1.3, q * .9, 18); T_([(0, .72), (.10, .66), (.24, .74), (.40, .99)], q * 1.2, q * .9, 14); T_([(.2, .31), (.45, .24), (.7, .26), (.93, .36), (.985, .7)], q, q * .9, 18)
    T_([(0, .95), (.08, .985), (.3, .985), (.6, .985), (.85, .985), (.965, .95), (.995, .5)], q * 1.0, q * .8, 26); T_([(.5, .0), (.503, .06), (.50, .13)], q * 1.6, q * 1.3, 6)                         # hem, knot
    for u in (.835,): v_.tube([[*pt(W, u - .035, .055), .0095, .0045], [*pt(W, u + .045, .06), .0095, .0045]], bn, k=.001, side=[0, 0, 1], n=5, flat=3.5)                   # the wing mark
w.detail = None
def cellw(P): x = np.abs(P[:, 0]); fa = x * 0 + np.where(P[:, 2] > .125 - .06 * x, 0, 1); c1, c2, h = cells(np.stack([x * 1.0 + 3 * fa, 0 * x, P[:, 2] * 1.7], 1), 23, 4); return c2 - c1, h
def wp(c): d, h = cellw(c.P); g = fbm(c.P, 5, 2, 7); col = mix(hexc('#cfeae6'), hexc('#d9cfe8'), sst(-.3, .4, g)); col = mix(col, hexc('#a8dcd8'), sst(.3, .9, h) * .5); col = mix(col, hexc('#e0b04a'), sst(.22, .05, c.ax) * .85); return mix(col, hexc('#1c2a28'), sst(.12, .03, d) * .85)
w.paint = wp; v_.paint = lambda c: mix(mix(C['black'], hexc('#33433a'), .4), hexc('#8a5a24'), (np.abs(c.ax - .775) < .052) * sst(.02, .03, c.ax * 0 + .03) * .7 * (np.minimum(np.abs(c.z - .268), np.abs(c.z - .075)) < .016))
Small(KIND, 'mirrormere', 'Dragonfly', BONES, atlas=512 if PRE else 768, vein=9, up=10.).add(b, e, g, v_, w).bake(OUT, preview=False, q=(80, 58, 64, 50))
