"The shore crab of the Stormwall: a wide toothed shell, jointed legs, strong claws (the right one bigger). Sculpted ten times its size."
from shellkit import *
KIND, OUT, PRE = sys.argv[1], sys.argv[2], '--preview' in sys.argv
RB, RL, RC = (.0030, .0030, .0032) if not PRE else (.0060, .0055, .0060)
RT = [(.34, .235, .15), (.36, .235, .03), (.345, .235, -.10), (.30, .235, -.22)]; KN = [(.60, .375, .25), (.635, .385, .05), (.60, .385, -.18), (.50, .37, -.38)]; FT = [(.80, 0, .44), (.88, 0, .08), (.82, 0, -.34), (.66, 0, -.66)]
BONES = [('root', None, [0, 0, 0]), ('body', 'root', [0, .3, 0]), ('l_arm', 'body', [.25, .27, .24]), ('l_claw', 'l_arm', [.47, .30, .49]), ('l_pinch', 'l_claw', [.365, .31, .695]), ('l_eye', 'body', [.128, .335, .30])]
for i in range(4): BONES += [('l_leg%da' % i, 'body', list(RT[i])), ('l_leg%db' % i, 'l_leg%da' % i, list(KN[i]))]
SH = {k: hexc(v) for k, v in dict(olive='#59602c', dark='#2c3119', moss='#7f8340', under='#dcb878', orange='#c87a34', cream='#cfc596', leg='#66683a', tip='#17130f').items()}
# ---- the shell: an outline seen from above, domed
V2 = [(-.03, .372), (0, .372), (.032, .386), (.060, .370), (.088, .380), (.108, .356), (.120, .322), (.150, .306), (.168, .322), (.182, .368), (.206, .322), (.226, .300), (.262, .322), (.280, .268), (.298, .243), (.340, .258), (.350, .200), (.362, .172), (.408, .180), (.410, .118), (.418, .092), (.468, .092), (.452, .030), (.428, -.02), (.375, -.12), (.315, -.215), (.262, -.285), (.215, -.318), (.140, -.332), (0, -.338), (-.03, -.338)]
V2 = [(x + .10 * max(0, x - .10), z) for x, z in V2 if x >= 0]; G = Grid2(V2 + [(-x, z) for x, z in V2[::-1] if x > 0], .003, .10); YM = lambda x, z: .272 + .020 * np.exp(-((x - .10) / .10) ** 2) * sst(.2, .36, z) - .02 * sst(.2, .45, x)
def dome(P, k=.30): t = np.clip((-G(P[:, 0], P[:, 2]) - .030) / k, 0, 1); return np.sqrt(np.clip(1 - (1 - t) ** 2.0, 0, 1))
def carap(P): d2 = G(P[:, 0], P[:, 2]); m = dome(P); ym = YM(P[:, 0], P[:, 2]); y = P[:, 1]; ed_ = .010 + .012 * sst(-.002, -.035, d2); up = y - (ym + ed_ + .145 * m); dn = (ym - ed_ - .115 * m ** .8) - y; return smax(d2, np.maximum(up, dn) * .72, .012)
b = Body('shell', mat='wet', res=RB, tris=5200, tex=1.25)
fn(b, carap, [-.03, .12, -.36], [.53, .46, .41], 'body', k=.004)
b.ball([.044, .218, .318], [.040, .058, .030], 'body', k=.004, rot=(-.15, .15, 0)); b.ball([.098, .222, .300], [.022, .050, .026], 'body', k=.005)                                 # mouth plates
b.ball([.128, .318, .300], [.030, .026, .034], 'body', k=.008, op='cut')                                                                                         # the eye's socket
b.tube([[0, .168, .16, .050, .022], [0, .148, .0, .060, .026], [0, .158, -.18, .080, .026], [0, .200, -.31, .095, .024]], 'body', k=.006)                                       # the tail tucked beneath
sprout(b, [[.128, .312, .296, .016], [.136, .345, .312, .0150], [.141, .368, .322, .0165]], None, 'l_eye', k=.006); b.ball([.142, .380, .327], [.0225, .0205, .0225], 'l_eye', k=.004)
for u in (0, 1): sprout(b, [[.082 - .022 * u, .290, .365, .0066], [.096 - .02 * u, .312, .44 + .03 * u, .0050], [.104 - .02 * u, .345, .53 + .04 * u, .0036]], None, 'body', k=.004)       # feelers
rgn = lambda x, z: (.020 * np.exp(-((x / .105) ** 2 + ((z - .15) / .10) ** 2) * 1.3) + .013 * np.exp(-((x / .075) ** 2 + ((z + .09) / .085) ** 2) * 1.4) + .013 * np.exp(-(((x - .215) / .085) ** 2 + ((z + .06) / .15) ** 2) * 1.4) + .009 * np.exp(-(((x - .24) / .06) ** 2 + ((z - .16) / .07) ** 2) * 1.4) + .007 * np.exp(-((x / .06) ** 2 + ((z + .24) / .05) ** 2)))
def cerv(x, z): return np.abs(z - (.035 + .16 * sst(.10, .30, x) - .02 * np.cos(x * 20))) + .3 * np.maximum(0, x - .30) + .8 * np.maximum(0, .055 - x)
def bshape(P):
    x, y, z = np.abs(P[:, 0]), P[:, 1], P[:, 2]; top = sst(.27, .32, y); shell = top * sst(.02, -.01, G(x, z)); d = shell * (rgn(x, z) - .011 * sst(.020, .0, cerv(x, z)) - .008 * sst(.014, .0, np.abs(x - .098 - .02 * np.sin(z * 14))) * sst(-.30, -.2, z) * sst(.06, -.02, z)); un = sst(.25, .20, y); d -= un * sst(.21, .17, y) * .007 * sst(.012, .0, np.abs(np.mod(z + .30, .078) - .039)) * sst(.30, .34, np.linalg.norm(np.stack([x, z], 1), axis=1) + .2) * (x > .05); return d + shell * .004 * fbm(P, 12, 3, 2)
b.shape_noise = bshape
gran = lambda P, f, s: sst(.46, .12, cells(P, f, s)[0])
b.detail = lambda P, N: sst(.26, .30, P[:, 1]) * (.0019 * gran(P, 44, 1) * sst(-.2, .3, noise(P, 7, 3)) + .0009 * gran(P, 88, 2)) + .0007 * noise(P, 90)
b.keep = lambda v: .5 * sst(.05, .0, np.abs(G(np.abs(v[:, 0]), v[:, 2]))) * sst(-.05, .1, v[:, 2])
def base(c):
    P = c.P; g = fbm(P, 5.5, 4, 2); g2 = fbm(P, 17, 3, 6); col = mix(SH['olive'], SH['dark'], sst(-.15, .35, g) * .85); col = mix(col, SH['moss'], sst(.05, .4, g2) * .6); d1, d2, w = cells(P, 26, 5); col = mix(col, SH['cream'], sst(.30, .12, d1) * (w > .62) * .55); return mix(col, SH['dark'] * .7, sst(.24, .10, cells(P, 38, 9)[0]) * .4)
def bpaint(c):
    P = c.P; x, y, z = c.ax, c.y, c.z; col = base(c); top = sst(.25, .30, y); d2 = G(x, z); shell = top * sst(.02, -.01, d2); col = mix(col, SH['dark'] * .8, shell * sst(.018, .0, cerv(x, z)) * .7); cr = .9 * np.exp(-(((x - .06) / .03) ** 2 + ((z - .05) / .07) ** 2)); col = mix(col, SH['cream'], shell * sst(.4, .9, cr + .35 * noise(P, 22)) * .6)                                 # the pale H on its back
    col = mix(col, SH['orange'], sst(-.035, -.004, d2) * sst(.02, .0, d2) * sst(-.1, .1, z) * (y > .24) * (y < .33) * .6); un = sst(.0, -.45, c.N[:, 1]) * sst(.29, .24, y); col = mix(col, mix(SH['under'], SH['cream'], sst(-.3, .4, fbm(P, 9, 3, 4))), un * .9); mo = sst(.27, .30, z) * (x < .13) * sst(.29, .27, y); col = mix(col, mix(SH['olive'], SH['under'], .55), mo * .7)
    st = sst(.33, .36, y) * (np.abs(x - .14) < .05) * (z > .27); col = mix(col, SH['moss'], st * .4); return col * (.88 + .20 * swatch('bark', z * 2.2 + .3 * c.x, x * 2.6))[:, None]
b.paint = bpaint; b.veins = lambda c: curse_veins(c.P, 6)
e = Body('eye', mat='eye', res=.0016 if not PRE else .003, tris=300, tex=1.0); e.veins = False; e.ball([.1445, .3905, .3315], [.0215, .0205, .0215], 'l_eye'); e.paint = lambda c: mix(hexc('#0b0a0c'), hexc('#2c2a1c'), gran(c.P, 260, 1) * .5)
# ---- legs: hip, a flat thigh to the knee, the wrist, the shin, a dark needle of a toe
l = Body('legs', mat='wet', res=RL, tris=4600, tex=1.0); JP = []
for i in range(4):
    R, K, E = np.array(RT[i]), np.array(KN[i]), np.array(FT[i]); la, lb = 'l_leg%da' % i, 'l_leg%db' % i; out = unit((E - R) * [1, 0, 1]); w = (.92, 1.0, .98, .84)[i]; Rr = R - out * .10; H = R + (K - R) * .16; W1 = K + (E - K) * .20 + np.array([0, .028, 0]) + out * .034; W2 = K + (E - K) * .60 + np.array([0, .018, 0]) + out * .034; sd = np.cross(out, [0, 1, 0])
    l.tube([[*Rr, .042 * w, .046 * w], [*R, .046 * w, .050 * w], [*H, .034 * w, .040 * w]], la, k=.004, side=sd, n=8)
    l.tube([[*H, .030 * w, .038 * w], [*(H + (K - H) * .30 + [0, .016, 0]), .036 * w, .060 * w], [*(H + (K - H) * .72 + [0, .014, 0]), .034 * w, .058 * w], [*K, .028 * w, .040 * w]], la, k=.0035, side=sd, n=14, flat=2.3)
    l.tube([[*K, .027 * w, .036 * w], [*(K * .45 + W1 * .55 + [0, .010, 0]), .034 * w, .046 * w], [*W1, .024 * w, .030 * w]], lb, k=.0035, side=sd, n=9)
    l.tube([[*W1, .024 * w, .030 * w], [*(W1 * .6 + W2 * .4 + out * .010), .032 * w, .043 * w], [*W2, .021 * w, .028 * w]], lb, k=.0035, side=sd, n=12, flat=2.3)
    l.tube([[*W2, .019 * w, .026 * w], [*(W2 * .6 + E * .4 + out * .014), .0175 * w, .024 * w], [*(W2 * .22 + E * .78 + out * .010), .0110 * w, .0145 * w], [*(E + [0, .006, 0]), .0045, .0050]], lb, k=.0030, side=sd, n=14)
    JP += [H, K, W1, W2]
JT = cKDTree(np.array(JP)); FTn = np.array(FT)
def lshape(P): d = JT.query(np.abs(P) * [1, 0, 0] + P * [0, 1, 1])[0]; return .0025 * fbm(P, 16, 2, 1) - .003 * sst(.016, .004, d)
l.shape_noise = lshape; l.detail = lambda P, N: .0014 * gran(P, 60, 3) * sst(.0, .5, N[:, 1]) + .0010 * gran(P, 110, 4)
def lpaint(c):
    P = np.stack([c.ax, c.y, c.z], 1); d = JT.query(P)[0]; col = mix(base(c), SH['leg'], .45); col = mix(col, SH['dark'], sst(.2, .7, np.sin(np.linalg.norm(P - V(.1, .2, 0), axis=1) * 52 + 2 * noise(c.P, 8))) * .40); col = mix(col, SH['under'], sst(-.1, -.7, c.N[:, 1]) * .55); col = mix(col, SH['orange'] * .85, sst(.040, .012, d) * .5); tp = np.linalg.norm(P[:, None] - FTn[None], axis=2).min(1); return mix(col, SH['tip'], sst(.13, .05, tp) * .92) * (.90 + .16 * swatch('bark', c.y * 5, c.ax * 4))[:, None]
l.paint = lpaint; l.veins = lambda c: curse_veins(c.P, 6)
# ---- the claws, each its own size
q = Body('claws', mat='wet', res=RC, sym=False, tris=4400, tex=1.1)
for s in (1, -1):
    g = 1.0 if s > 0 else 1.17; sdn = 'l_' if s > 0 else 'r_'; C0 = np.array([.47, .30, .49]); D0 = np.array([.365, .31, .695]); X = lambda p, r, o=C0: [[*((o + (np.array(a) - o) * g) * [s, 1, 1]), *(np.array(rr) * g)] for a, rr in zip(p, r)]; m = lambda p, o=C0: (o + (np.array(p) - o) * g) * [s, 1, 1]; B = lambda p, r, bn, k, **kw: q.ball(m(p), np.array(r) * g, sdn + bn, k=k, **kw)
    q.tube([[s * .20, .245, .20, .050], [s * .30, .262, .275, .060], [s * .405, .285, .385, .066], [s * .465, .297, .465, .044]], sdn + 'arm', k=.004, n=14)
    B([.500, .305, .515], [.066, .060, .062], 'claw', .005); q.tube(X([[.455, .315, .535], [.415, .325, .575], [.395, .325, .600]], [[.022], [.013], [.003]]), sdn + 'claw', k=.008, n=7)                      # the wrist and its thorn
    q.tube(X([[.500, .300, .555], [.500, .298, .620], [.482, .295, .705], [.462, .288, .765]], [[.050, .052], [.092, .078], [.096, .082], [.060, .060]]), sdn + 'claw', k=.005, n=14, flat=2.2)
    B([.415, .300, .690], [.060, .066, .062], 'claw', .035)
    q.tube(X([[.478, .284, .740], [.470, .272, .815], [.425, .262, .890], [.345, .258, .945]], [[.050, .052], [.034, .040], [.025, .030], [.007, .008]]), sdn + 'claw', k=.03, n=14)
    q.tube(X([[.372, .312, .690], [.330, .318, .760], [.312, .308, .840], [.322, .286, .915], [.342, .272, .950]], [[.036, .044], [.034, .044], [.027, .036], [.017, .022], [.006, .007]]), sdn + 'pinch', k=.004, n=16)
    for i, u in enumerate(np.linspace(.1, .88, 6)):
        z = .765 + .165 * u; B([np.interp(z, [.765, .815, .89, .945], [.428, .432, .400, .338]), np.interp(z, [.765, .945], [.280, .262]), z], [.016 - .006 * u, .015, .012], 'claw', .004); B([np.interp(z, [.76, .84, .915, .95], [.366, .342, .336, .340]), np.interp(z, [.76, .95], [.306, .274]), z + .012], [.014 - .005 * u, .014, .0115], 'pinch', .004)
q.shape_noise = lambda P: .003 * fbm(P, 12, 3, 5)
q.detail = lambda P, N: (.0024 * gran(P, 46, 7) + .0009 * gran(P, 95, 8)) * sst(-.3, .4, N[:, 1])
def qpaint(c):
    P = c.P; g = np.where(c.x > 0, 1, 1.17); zz = .49 + (c.z - .49) / g; col = mix(base(c), SH['olive'] * 1.1, .35); un = sst(.15, -.55, c.N[:, 1]); col = mix(col, SH['orange'], un * .75); col = mix(col, SH['under'], sst(-.5, -.95, c.N[:, 1]) * .5); col = mix(col, SH['orange'] * .8, sst(.035, .010, np.abs(c.z - (.485))) * (c.ax > .4) * .4); tp = sst(.80, .90, zz + .012 * noise(P, 20)); col = mix(col, SH['orange'] * .7, sst(.74, .82, zz) * .4); return mix(col, SH['tip'], tp * .93) * (.90 + .16 * swatch('bark', c.z * 3, c.y * 5))[:, None]
q.paint = qpaint; q.veins = lambda c: curse_veins(c.P, 6)
# ---- a few barnacles it carries
pr = Probe(b, .012); n_ = Body('barnacles', mat='horn', res=.0028 if not PRE else .005, sym=False, tris=420, tex=.8); n_.veins = False; BN = []
for x, z, r in ((-.22, -.10, .026), (-.255, -.155, .019), (-.185, -.165, .016), (.27, .07, .021), (.11, -.24, .017), (.31, .035, .014)): p, n = pr.hit([x, 2, z], [0, -1, 0]); n_.tube([[*(p - n * r * .4), r * 1.2], [*(p + n * r * .4), r], [*(p + n * r * .95), r * .62]], 'body', k=.003, n=5); BN.append((p, n, r))
for p, n, r in BN: n_.ball(p + n * r * 1.15, r * .50, 'body', k=.002, op='cut')
n_.detail = lambda P, N: .002 * np.sin(np.arctan2(*(np.min(np.stack([np.where(np.linalg.norm(P - p, axis=1)[:, None] < r * 2, P - p, 9) for p, n, r in BN]), 0)[:, [0, 2]].T)) * 10); n_.paint = lambda c: mix(hexc('#b9ad93'), hexc('#e6dfcd'), sst(-.4, .5, noise(c.P, 60)))
Small(KIND, 'stormwall', 'Shore crab', BONES, atlas=1024, vein=6, up=10.).add(b, e, l, q, n_).bake(OUT, preview=False, q=(76, 40, 56, 44))
