"""The horned animals: one hoofed body (a wild sheep or goat about 1.12 m at the shoulder), reshaped five ways, each with its own skull, horns and coat:
Horncliff the great ram, the mountain goat, the cliff goat, the bighorn ram and the oryx. Everything is sculpted in ONE frame and scaled at the very end (U)."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from sculptkit import *
KIND = sys.argv[1] if len(sys.argv) > 1 else 'bighorn'; OUT = sys.argv[2]; PRE = '--preview' in sys.argv
ram, snow, cliff, big, oryx = [KIND == k for k in ('horncliff', 'snowgoat', 'cliffgoat', 'bighorn', 'oryx')]; sleek = big or oryx
from hairkit import *                                                                          # combed hair for the two with short coats
import sculptkit as _sk
def _tufts2(k, b, uvs, idx, P0, names):
    """the kit's standing locks, but each lock reads a small PATCH of its triangle's picture and not one point of it: with one point the shader
    has no direction to lay the relief in, and the locks came out speckled"""
    W0 = k.W; k.W = W0 * (.74 if shag else 1); v, n, uv, w, I = _kit_tufts(k, b, uvs, idx, P0, names); k.W = W0; v7 = v.reshape(-1, 7, 3); root = (v7[:, 0] + v7[:, 1]) / 2; tr = cKDTree((P0[idx[:, 0]] + P0[idx[:, 1]] + P0[idx[:, 2]]) / 3); j = tr.query(root)[1]; A, B, C = P0[idx[j, 0]], P0[idx[j, 1]], P0[idx[j, 2]]; e0, e1 = B - A, C - A
    d00, d01, d11 = [(x * y).sum(1) for x, y in ((e0, e0), (e0, e1), (e1, e1))]; de = np.maximum(d00 * d11 - d01 * d01, 1e-14); X = (v7[:, 1] - v7[:, 0]) * .30; tip = v7[:, 6] - root; sz = np.sqrt(np.sqrt(de)); D = unit(tip) * (sz * .30)[:, None]; X = unit(X) * np.minimum(np.linalg.norm(X, axis=1), sz * .22)[:, None]; ctr = (A + B + C) / 3; out = []
    for q in (-X - D, X - D, -D, -X * .8, X * .8, X * 0, D):
        q = ctr + q - A; d20, d21 = (q * e0).sum(1), (q * e1).sum(1); a = np.clip((d11 * d20 - d01 * d21) / de, .02, .96); c = np.clip((d00 * d21 - d01 * d20) / de, .02, .96); t = np.maximum((a + c) / .98, 1); a, c = a / t, c / t; out.append(uvs[idx[j, 0]] * (1 - a - c)[:, None] + uvs[idx[j, 1]] * a[:, None] + uvs[idx[j, 2]] * c[:, None])
    return v, n, np.stack(out, 1).reshape(-1, 2), w, I
_kit_tufts = _sk._tufts; _sk._tufts = _tufts2 if not sleek else spikes(wide=.36); spikes.px = 1.3 / (1536 if not PRE else 768)
K = dict(                       # leg length, chest depth, width, neck thickness, limb thickness, hump, head length, roman nose, head width, coat 0 sleek .. 1 shaggy, muzzle size, scale at the end
    horncliff=dict(L=.94, dep=1.13, w=1.28, nk=1.30, lb=1.36, hump=.060, HL=.375, roman=.026, hw=1.16, shag=.85, muz=1.16, U=.64),
    snowgoat=dict(L=.86, dep=1.10, w=1.08, nk=1.12, lb=1.16, hump=.085, HL=.36, roman=.002, hw=.98, shag=1.0, muz=.96, U=1),
    cliffgoat=dict(L=1.0, dep=1.02, w=.98, nk=.90, lb=.98, hump=.01, HL=.335, roman=-.004, hw=.96, shag=.62, muz=.92, U=.64),
    bighorn=dict(L=.98, dep=1.07, w=1.07, nk=1.14, lb=1.15, hump=.012, HL=.345, roman=.012, hw=1.04, shag=0, muz=1.06, U=1),
    oryx=dict(L=1.19, dep=1.0, w=1.0, nk=.96, lb=1.0, hump=.035, HL=.40, roman=.004, hw=1.0, shag=0, muz=1.10, U=1))[KIND]
L_, dep, W, nk, lb, hump, HL, roman, hw, shag, muz, U = [K[k] for k in ('L', 'dep', 'w', 'nk', 'lb', 'hump', 'HL', 'roman', 'hw', 'shag', 'muz', 'U')]
T0Y = .62; ym = lambda y: y * L_ if y < T0Y else y + T0Y * (L_ - 1); dy = T0Y * (L_ - 1)              # longer or shorter legs; all above rides along
Y = lambda y: np.where(np.asarray(y) < T0Y * L_, np.asarray(y) / L_, np.asarray(y) - dy)               # and back again, for the painting
ST = 1.14 if ram else 1.0; xs = lambda x, y: x * (1 + (ST - 1) * float(sst(.86, .66, y)))                         # a wider stance for the great ram
m = lambda rows: [[xs(r[0], r[1]), ym(r[1]), *r[2:]] for r in rows]; p_ = lambda x, y, z: [xs(x, y), ym(y), z]
BONES = [('root', None, [0, 0, 0]), ('hips', 'root', [0, .95, -.40]), ('spine', 'hips', [0, .95, 0]), ('chest', 'spine', [0, .93, .36]), ('neck0', 'chest', [0, .97, .54]), ('neck1', 'neck0', [0, 1.12, .69]), ('head', 'neck1', [0, 1.31, .85]), ('jaw', 'head', [0, 1.235, .925]), ('ear_l', 'head', [.072, 1.335, .855])]
BONES += dict(oryx=[('tail0', 'hips', [0, 1.02, -.62]), ('tail1', 'tail0', [0, .92, -.70]), ('tail2', 'tail1', [0, .74, -.72])], cliffgoat=[('tail0', 'hips', [0, 1.03, -.62]), ('tail1', 'tail0', [0, 1.09, -.68]), ('tail2', 'tail1', [0, 1.14, -.71])]).get(KIND, [('tail0', 'hips', [0, .99, -.62]), ('tail1', 'tail0', [0, .94, -.665]), ('tail2', 'tail1', [0, .885, -.685])])
BONES += [('l_fu', 'chest', [.095, .80, .48]), ('l_fl', 'l_fu', [.10, .625, .405]), ('l_ff', 'l_fl', [.10, .325, .455]), ('l_bu', 'hips', [.10, .87, -.42]), ('l_bl', 'l_bu', [.125, .645, -.285]), ('l_bf', 'l_bl', [.105, .415, -.52])]
BONES = [(a, b, p_(*c)) for a, b, c in BONES]
R0 = dict(horncliff=.0036, snowgoat=.0036, cliffgoat=.0034, bighorn=.0031, oryx=.0031)[KIND]
class Smooth(Body):
    "twice the kit's steps along a tube, so no ladder of faint rings shows on a sleek throat or thigh"
    def tube(s, pts, bone, k=0.02, op='add', side=None, n=None, name=None, flat=2.0):
        P = np.asarray(pts, float); R = P[:, 3:]; l = np.linalg.norm(np.diff(P[:, :3], axis=0), axis=1).sum(); return super().tube(pts, bone, k, op, side, n or int(np.clip(l / max(1e-6, R.min(initial=1, where=R > .002)) * 3.6, 14, 70)), name, flat)
b = Smooth('body', res=R0 if not PRE else .0068, tris=dict(horncliff=17000, oryx=11800, bighorn=11800).get(KIND, 10800), tex=1.0, mat='moss' if sleek else 'skin')
top = lambda y: y                                                                              # the back line stays, a deeper chest hangs lower
def trunk(z, y, rx, ry): lo = (y + ry) - 2 * ry * dep; return [0, ((y + ry) + lo) / 2, z, rx * W, ry * dep]
b.tube(m([trunk(*r) for r in ((.605, .865, .072, .115), (.53, .860, .128, .195), (.38, .845, .172, .255), (.18, .845, .192, .245), (-.06, .845, .200, .232), (-.26, .865, .186, .212), (-.44, .885, .165, .190), (-.58, .895, .115, .145), (-.65, .90, .06, .085))]), [('chest', 0), ('spine', .36), ('hips', .66)], k=.02)
b.ball(p_(0, 1.075, .30), [.045 * W, .055 + hump, .17 + hump * .9], 'chest', k=.09)                             # withers (the hump of the goat stands here)
if hump > .06: b.ball(p_(0, 1.055, .17), [.10, .105, .36], [('chest', 0)], k=.10)
b.ball(p_(0, .745, .535), [.090 * W, .09, .085], 'chest', k=.09); b.ball(p_(.055, .83, .585), [.058, .11, .055], 'chest', k=.045)     # the breast
b.ball(p_(.085, .955, -.44), [.105 * W, .115, .20], 'hips', k=.08, rot=(.12, 0, 0))                              # croup
b.ball(p_(.108, .83, -.515), [.076 * lb, .19, .115], 'hips', k=.05, rot=(-.16, 0, 0)); b.tube(m([[.112, .80, -.545, .050 * lb, .06], [.116, .66, -.50, .040 * lb, .06], [.113, .55, -.505, .024 * lb, .036]]), [('hips', 0), ('l_bl', .55)], k=.05)                            # buttock, hamstring
b.ball(p_(.132, .775, -.355), [.068 * lb, .175, .120], [('hips', 0)], k=.05, rot=(.42, 0, 0))                    # thigh in front
b.ball(p_(.110, .70, -.24), [.045, .075, .085], [('hips', 0)], k=.07)                                            # the fold of the flank
b.ball(p_(.124 * W, .885, .385), [.052, .175, .085], 'chest', k=.075, rot=(-.36, 0, 0))                             # shoulder blade
b.ball(p_(.128 * W, .765, .455), [.055, .10, .085], 'l_fu', k=.045, rot=(.6, 0, 0)); b.ball(p_(.128 * W, .74, .345), [.052, .125, .09], 'chest', k=.04, rot=(-.45, 0, 0))   # upper arm, triceps
# ---- neck
NK = [[.89, .42, .125, .225], [.985, .54, .112, .195], [1.09, .655, .096, .158], [1.195, .755, .080, .128], [1.285, .835, .066, .098]]
if oryx: NK = [[.89, .42, .120, .215], [.985, .545, .098, .185], [1.09, .665, .080, .148], [1.195, .765, .070, .118], [1.285, .84, .064, .094]]
b.tube(m([[0, y, z, r * (nk * (1 - .10 * i * (nk > 1))) , s * (nk * (1 - .035 * i * (nk > 1)))] for i, (y, z, r, s) in enumerate(NK)]), [('chest', 0), ('neck0', .22), ('neck1', .55), ('head', .95)], k=.07)
b.tube(m([[0, 1.10, .34, .035, .05], [0, 1.175, .50, .032, .05], [0, 1.26, .64, .030, .045], [0, 1.335, .77, .028, .035]]), [('chest', 0), ('neck0', .25), ('neck1', .6)], k=.07)     # crest of the neck
b.tube(m([[.070, .86, .60, .034], [.066, 1.0, .72, .030], [.05, 1.14, .82, .022]]), [('neck0', 0), ('neck1', .5)], k=.05)                                                               # throat muscle
if oryx: b.tube(m([[0, .86, .655, .022, .05], [0, .99, .755, .018, .045], [0, 1.10, .83, .015, .03]]), [('neck0', 0), ('neck1', .5)], k=.05)
# ---- head. h(t, u, x): t 0 poll .. 1 lips, u metres above the skull's axis, x to the left
H0 = np.array(p_(0, 1.335, .855)); hx = unit(np.array([0, -.68, .735])); up = np.array([0, .735, .68]); FX = HL / .345
h = lambda t, u, x=0.: (H0 + hx * t * HL + up * u * FX + np.array([x * hw, 0, 0])).tolist()
hr_ = lambda rows, s=1.: [h(r[0], r[1], r[2] if len(r) > 4 else 0) + [r[-2] * hw * s, r[-1] * FX * s] for r in rows]
rb = lambda t: roman * np.sin(np.pi * np.clip((t - .25) / .75, 0, 1)) ** .8
b.tube(hr_([(-.02, .0, .050, .055), (.12, .006, .062, .070), (.28, .006, .062, .070), (.45, .002 + rb(.45) * .5, .047, .058), (.62, -.003 + rb(.62) * .5, .038 * muz, .048), (.80, -.007 + rb(.8) * .5, .0355 * muz, .043 * muz), (.93, -.010, .036 * muz, .040 * muz), (1.0, -.014, .027 * muz, .029 * muz)]), 'head', k=.04, side=[1, 0, 0])
b.ball(h(.235, -.046, .040), [.027 * hw, .055, .062], 'head', k=.035, axis=hx)                                          # masseter, the round of the cheek
b.tube([h(.20, .006, .058) + [.013], h(.36, .010, .056) + [.012], h(.52, .002, .042) + [.008]], 'head', k=.02)           # cheekbone under the eye
b.tube(hr_([(.28, .054, 0, .026, .013), (.46, .046 + rb(.46), 0, .021, .013), (.64, .035 + rb(.64), 0, .019, .012), (.82, .025 + rb(.82), 0, .018, .011), (.92, .018, 0, .016, .010)]), 'head', k=.028)      # bridge of the nose
b.tube([h(.18, .046, .046) + [.018], h(.26, .050, .056) + [.017], h(.36, .044, .054) + [.013]], 'head', k=.022)           # brow ridge: the orbits of goats and sheep stand out sideways
EY = h(.315, .026, .0555); ER = .0178 * (1.05 if oryx else 1)
b.ball(h(.318, .026, .067), [.0135, .0145, .020], 'head', k=.010, op='cut', axis=hx)                                      # eye socket
b.tube([h(.252, .020, .0575) + [.0050], h(.278, .040, .0630) + [.0064], h(.325, .0425, .0640) + [.0066], h(.375, .029, .0570) + [.0050]], 'head', k=.007)      # upper lid
b.tube([h(.252, .018, .0575) + [.0046], h(.290, .009, .0620) + [.0050], h(.335, .010, .0615) + [.0050], h(.378, .026, .0560) + [.0044]], 'head', k=.007)       # lower lid
if not oryx: b.tube([h(.395, .020, .0530) + [.0052], h(.445, .008, .0480) + [.0046]], 'head', k=.008, op='cut')            # tear pit before the eye
NM = muz
b.ball(h(.905, .010, .021 * NM), [.0150 * NM, .016, .023], 'head', k=.018, axis=hx)                                       # wing of the nostril
b.tube([h(.885, .013, .0315 * NM) + [.0042], h(.925, .016, .0290 * NM) + [.0068], h(.965, .009, .0215 * NM) + [.0066], h(.985, -.002, .0150 * NM) + [.0040]], 'head', k=.006, op='cut')     # the comma of the nostril
b.tube([h(.66, -.032, .0385 * NM) + [.0030], h(.78, -.030, .0370 * NM) + [.0036], h(.90, -.031, .0345 * NM) + [.0036], h(.985, -.032, .0190 * NM) + [.0034], h(1.005, -.032, 0) + [.0034]], 'head', k=.007, op='cut')     # mouth
b.tube([h(1.032, .004, 0) + [.0026], h(1.03, -.012, 0) + [.0034], h(1.01, -.030, 0) + [.0030]], 'head', k=.006, op='cut')      # split upper lip
b.tube(hr_([(.20, -.066, 0, .036, .026), (.42, -.060, 0, .027, .026), (.64, -.051, 0, .024 * muz, .021), (.82, -.048, 0, .025 * muz, .018), (.93, -.046, 0, .021 * muz, .014)]), [('head', 0), ('jaw', .28)], k=.024)      # lower jaw and chin
# ---- ears: a leaf rolled into a cup, held out sideways under the horns
ED = dict(oryx=[.80, .42, -.22], horncliff=[.84, -.42, -.34], cliffgoat=[.93, .02, -.30], bighorn=[.84, -.36, -.40]).get(KIND, [.80, .36, -.38]); EL = dict(oryx=.165, horncliff=.115, bighorn=.100, cliffgoat=.150).get(KIND, .125); EW = dict(oryx=.041, horncliff=.030, bighorn=.028).get(KIND, .032)
E0 = np.array(h(.115, .026, .060)); ed = unit(np.array(ED)); ef = np.array([.30, .30, 1.]); ef = unit(ef - ed * (ef @ ed)); es = np.cross(ed, ef)          # along, open side, across
ea = lambda s, f, w, t: (E0 + ed * s * EL + ef * f).tolist() + [w, t]
b.tube([ea(-.08, 0, EW * .55, .015), ea(.15, .001, EW * .80, .016), ea(.45, .003, EW, .013), ea(.72, .004, EW * .80, .010), ea(.92, .005, EW * .40, .006), ea(1.0, .005, .003, .003)], 'ear_l', k=.014, side=es)
b.tube([ea(.10, .013, EW * .42, .011), ea(.35, .014, EW * .72, .011), ea(.62, .013, EW * .68, .009), ea(.88, .011, EW * .30, .006)], 'ear_l', k=.006, op='cut', side=es)
# ---- legs
lt = lambda rows: m([[x, y, z, a * lb, c * lb] for x, y, z, a, c in rows]); fz = .455
b.tube(lt([[.105, .74, .42, .062, .085], [.106, .64, .408, .054, .070], [.104, .53, .425, .041, .050], [.101, .42, .446, .031, .036], [.10, .345, .458, .0315, .037], [.10, .295, .456, .027, .031], [.10, .22, .452, .0205, .0265], [.10, .155, .450, .0215, .0275], [.10, .118, .454, .0275, .033], [.10, .085, .470, .0235, .025], [.10, .055, .484, .026, .028]]), [('l_fu', 0), ('l_fl', .14), ('l_ff', .54)], k=.045)
b.ball(p_(.118, .575, .432), [.022 * lb, .065, .030], 'l_fl', k=.03); b.ball(p_(.10, .335, .478), [.024 * lb, .032, .016], 'l_ff', k=.018); b.ball(p_(.10, .330, .424), [.014, .026, .014], 'l_ff', k=.014); b.tube(m([[.10, .30, .428, .010], [.10, .15, .425, .011]]), 'l_ff', k=.012)
b.tube(lt([[.108, .80, -.40, .078, .135], [.126, .675, -.345, .066, .110], [.124, .58, -.385, .051, .080], [.114, .495, -.455, .036, .052], [.106, .425, -.512, .0295, .040], [.105, .375, -.522, .027, .035], [.103, .29, -.514, .021, .0285], [.102, .18, -.500, .0215, .0285], [.101, .125, -.492, .0275, .034], [.10, .088, -.474, .0235, .026], [.10, .055, -.460, .026, .028]]), [('l_bu', 0), ('l_bl', .18), ('l_bf', .52)], k=.05)
b.tube(m([[.118, .62, -.43, .018], [.110, .51, -.515, .0125], [.106, .435, -.563, .0145]]), [('l_bl', 0), ('l_bf', .75)], k=.02); b.ball(p_(.105, .432, -.560), [.015, .026, .015], 'l_bf', k=.018); b.tube(m([[.105, .40, -.550, .011], [.102, .16, -.525, .011]]), 'l_bf', k=.013)
FEET = ((.10, .492, 'l_ff'), (.10, -.452, 'l_bf'))
for x, z, bn in FEET:                                                                                                   # two toes, two dewclaws
    for q in (-1, 1): b.tube([p_(x + q * .010, .085, z - .024) + [.0150 * lb, .021 * lb], p_(x + q * .0145 * lb, .056, z - .006) + [.0155 * lb, .024 * lb], p_(x + q * .016 * lb, .040, z + .004) + [.0150 * lb, .025 * lb]], bn, k=.009)
# ---- tail
if oryx: TL = m([[0, .99, -.60, .036], [0, 1.0, -.655, .027], [0, .92, -.70, .0165], [0, .78, -.715, .0125], [0, .66, -.715, .0115]])
elif cliff: TL = m([[0, .98, -.60, .036, .032], [0, 1.03, -.645, .032, .020], [0, 1.09, -.685, .030, .015], [0, 1.15, -.71, .014, .008]])
elif big: TL = m([[0, .985, -.60, .036, .032], [0, .985, -.662, .031, .022], [0, .935, -.700, .029, .017], [0, .862, -.712, .024, .013], [0, .815, -.708, .010, .007]])
else: TL = m([[0, .98, -.60, .038, .034], [0, .975, -.65, .034, .024], [0, .93, -.685, .030, .019], [0, .87, -.695, .018, .012]])
b.tube(TL, [('tail0', 0), ('tail1', .42), ('tail2', .72)], k=.03 if not big else .012)
# ---- long coats: the mass of the hair (a mantle, a skirt, trousers); the hanging ends themselves are real locks, planted by the coat below
if snow or ram:
    bl = .845 - .245 * (2 * dep - 1)                                                                                     # the belly line
    b.tube(m([[.05, bl + .075, .52, .090, .105], [.095, bl + .085, .30, .112, .125], [.105, bl + .090, .02, .112, .125], [.098, bl + .115, -.20, .100, .110], [.10, bl + .14, -.34, .080, .09]]), [('chest', 0), ('spine', .42), ('hips', .80)], k=.05)
    b.tube(m([[0, .69, .60, .115, .085], [0, .84, .685, .120, .085], [0, 1.0, .775, .102, .070], [0, 1.12, .845, .078, .045]]), [('chest', 0), ('neck0', .3), ('neck1', .65)], k=.06)
    b.tube(m([[.10, .92, -.60, .075, .05], [.115, .78, -.615, .075, .055], [.118, .64, -.575, .055, .055]]), 'hips', k=.05)
if snow:                                                                                                                   # trousers to the knee and the hock
    b.tube(m([[.112, .68, .41, .080, .095], [.111, .54, .42, .072, .082], [.108, .43, .435, .066, .072], [.106, .375, .445, .050, .056]]), [('l_fu', 0), ('l_fl', .3)], k=.035)
    b.tube(m([[.125, .68, -.38, .076, .14], [.121, .56, -.43, .068, .098], [.114, .47, -.49, .058, .072], [.111, .42, -.51, .044, .054]]), [('l_bu', 0), ('l_bl', .3)], k=.04)
if cliff:
    b.tube(m([[.05, .655, .50, .075, .080], [.085, .660, .28, .096, .095], [.09, .665, .0, .098, .095], [.085, .695, -.22, .085, .080]]), [('chest', 0), ('spine', .45), ('hips', .85)], k=.10)
    b.tube(m([[0, .74, .60, .085, .055], [0, .88, .675, .080, .055], [0, 1.03, .770, .066, .045]]), [('chest', 0), ('neck0', .3), ('neck1', .7)], k=.05)
if big or oryx: ribs = lambda P: (.00018 if oryx else .00012) * np.sin((P[:, 2] + .24 * (P[:, 1] - dy)) * 100) * sst(-.34, -.18, P[:, 2]) * sst(.32, .16, P[:, 2]) * sst(.64, .72, P[:, 1] - dy) * sst(1.0, .92, P[:, 1] - dy)
hcoord = lambda P: ((P - H0) @ hx / HL, (P - H0) @ up / FX)
def headw(P): t, u = hcoord(P); return sst(.02, .16, t + .9 * np.minimum(u + .04, 0)) * sst(-.16, -.10, u)
def zones(P):
    "where the short coats grow long"
    y, z = Y(P[:, 1]), P[:, 2]; hd = headw(P); q = z - .42 - (y - .89) * 1.05; return dict(hd=hd, neck=sst(.38, .56, z) * sst(.82, .97, y) * (1 - hd), throat=sst(.0, .07, q) * sst(.70, .80, y) * (1 - hd), breast=sst(.46, .57, z) * sst(.98, .84, y) * sst(.63, .69, y), belly=sst(.73, .66, y) * sst(.54, .61, y) * sst(-.32, -.18, z) * sst(.50, .36, z), rear=sst(-.50, -.60, z) * sst(.60, .70, y), leg=sst(.66, .50, y))
def molt(P):
    "the bighorn's old winter wool, still on in mats over the shoulders, the back and the haunches: 1 = old wool, 0 = the new coat"
    y, z = Y(P[:, 1]), P[:, 2]; w = P + .018 * np.stack([noise(P, 26, i + 20) for i in range(3)], 1); f = fbm(w * V(1, 1.0, .8), 8.0, 4, 31); return sst(-.02, .13, f + .05 * noise(P * V(1, .4, 1), 45, 9) - .10 * sst(.34, .50, z) + .10 * sst(.80, .95, y)) * sst(.62, .72, y) * (1 - headw(P)) * sst(.62, .50, z) * sst(-.60, -.52, z)
def shape(P):
    y = P[:, 1] - dy; n = .0026 * fbm(P, 9, 3, 3); hd = headw(P)
    if shag:
        bod = sst(.40, .55, P[:, 1] / L_) * (1 - hd); w = np.stack([noise(P, 7, i) for i in range(3)], 1) * .02; Q = P + w                    # hanging clumps, long in the fall of the hair
        n = n + bod * shag * (.0062 * (np.abs(noise(Q * V(1, .22, 1), 34)) * 2 - .75) + .0045 * noise(Q * V(1, .25, 1), 62, 4))
    else: n = n + ribs(P) + (0 if not big else sst(.50, .62, Y(P[:, 1])) * (1 - hd) * (.0030 * (np.abs(noise(P * V(1, .42, .75), 30, 2)) * 2 - .7) + .0018 * noise(P * V(1, .5, .9), 58, 4) + .0016 * molt(P))) + .0022 * noise(P * V(1, .28, .7), 24) * sst(.66, .8, y) * sst(-.62, -.3, P[:, 2]) * sst(.5, .3, P[:, 2])
    return n * (1 - .75 * hd)
b.shape_noise = shape
def keep(v): return np.clip(np.maximum(headw(v) * .85, .30 * sst(.45, .30, v[:, 1] / L_)), 0, 1)
b.keep = keep
# ---- the coat's lie
def flow(P, N):
    down = V(0, -1, -.38) if shag else V(0, -.38, -1); d = np.tile(down, (len(P), 1)); leg = sst(.70, .52, P[:, 1] / L_)[:, None]; d = d * (1 - leg) + V(0, -1, -.05) * leg
    hd = headw(P)[:, None]; nk_ = (sst(.42, .62, P[:, 2]) * sst(.72, .9, P[:, 1] - dy))[:, None] * (1 - hd); d = d * (1 - nk_) + V(0, -1, -.35) * nk_; d = d * (1 - hd) + hx * hd
    q = P * V(1, 1, 1) - E0; q = np.stack([np.abs(P[:, 0]), P[:, 1], P[:, 2]], 1) - E0; e = (sst(.15, .3, q @ ed / EL) * (np.linalg.norm(q - (q @ ed)[:, None] * ed, axis=1) < EW * 1.5))[:, None]; dd = np.tile(ed, (len(P), 1)); dd[:, 0] *= np.sign(P[:, 0]); d = d * (1 - e) + dd * e
    if not shag: tl = (sst(-.655, -.67, P[:, 2]))[:, None]; d = d * (1 - tl) + V(0, -1, 0) * tl
    return d + (.32 if shag else .22) * np.stack([noise(P, 4, i) for i in range(3)], 1)
def near_eye(P): q = np.stack([np.abs(P[:, 0]), P[:, 1], P[:, 2]], 1) - V(*EY); return np.linalg.norm(q, axis=1)
def size(P):
    hd = np.maximum(headw(P), sst(.03, .0, np.abs(near_eye(P)) - .03)); lo = sst(.44, .34, P[:, 1] / L_); q = np.stack([np.abs(P[:, 0]), P[:, 1], P[:, 2]], 1) - E0; e = np.linalg.norm(q - np.clip(q @ ed, 0, EL)[:, None] * ed, axis=1) < EW * 1.6
    s = np.maximum(np.maximum(hd, lo), e * 1.0)
    if shag: return .021 + (.066 * shag + .010) * (1 - s), .0062 + .0150 * shag * (1 - s)
    return .015 + .014 * (1 - s), .0052 + .0030 * (1 - s)
def hgt(P): l, w = size(P); return .0004 + (np.maximum(w - .0062, 0) * .24 if shag else 0)
NT = dict(horncliff=1880, snowgoat=1200, cliffgoat=1080, bighorn=350, oryx=250)[KIND]
def tuft(P):
    y = P[:, 1]; l, w = size(P); hd = headw(P); fet = sst(.19, .13, y / L_) * sst(.045, .07, y / L_)
    if shag:
        N = b.normal(P); s = sst(.0068, .0120, w); under = sst(-.15, -.75, N[:, 1]); front = sst(.35, .75, N[:, 2]) * sst(.40, .50, P[:, 2]); back = sst(-.4, -.8, N[:, 2]) * sst(-.5, -.58, P[:, 2]); hang = np.clip(under + front * .8 + back * .7, 0, 1)
        return s * (.40 + 1.5 * hang) + .20 * fet, .95 + .75 * hang * s, .11 + .12 * front + .95 * under
    return fet + .15 * sst(.88, .98, y - dy) * sst(.10, .02, np.abs(P[:, 0])) * sst(.3, .5, P[:, 2]) * (1 - hd), 1.5, .28
if not sleek: b.coats = [Coat(flow, size, height=hgt, cover=3.4, fray=1.0, seed=3, curl=.17, tufts=NT, tuft=tuft)]
else:                                                                                          # combed hair in the relief and the colour, loose locks where the coat is long, thin standing hairs along the outline
    def earz(P): q = np.stack([np.abs(P[:, 0]), P[:, 1], P[:, 2]], 1) - E0; return sst(.02, .15, q @ ed / EL) * (np.linalg.norm(q - (q @ ed)[:, None] * ed, axis=1) < EW * 1.5)
    def hscale(P): r = zones(P); return ((1.42 if big else 1.0) + .30 * r['neck'] + .35 * r['throat'] + .35 * r['breast'] + .3 * r['belly'] + .25 * r['rear']) * (1 - (.50 if big else .38) * r['hd']) * (1 - (.45 if big else .30) * r['leg'] * (1 - r['hd'])) * (1 + .16 * noise(P, 6, 3))
    def hamount(P): r = zones(P); return (1 - .45 * r['hd']) * (1 - .3 * r['leg']) * (1 - .3 * earz(P)) * (1 if oryx else 1 + .35 * molt(P))
    hair = Hair(flow, hscale, w=(.0030, .0062, .0145), r=(11, 9, 6) if big else (13, 10, 7), depth=(.00050, .00060, .00060), amount=hamount, seed=4); b.detail = lambda P, N: hair.relief(P, N) + .0016
    def LONG(P): r = zones(P); return np.clip(np.maximum.reduce([(.9 if big else .55) * r['throat'], r['breast'], .8 * r['belly'], .5 * r['rear'], (.5 if big else .2) * r['neck'], (.30 * molt(P) if big else 0 * P[:, 0])]) * (1 if big else .65), 0, 1) * (1 - r['leg'])
    def tsize(P): r = zones(P); return (.022 + .020 * r['throat'] + .020 * r['breast'] + .022 * r['belly'] + .014 * r['rear'] + .008 * r['neck'] + (.010 * molt(P) if big else 0)) * (1 - .5 * r['hd']), .0092 * (1 - .4 * r['hd'])
    def tuft2(P):
        y, z, x = Y(P[:, 1]), P[:, 2], np.abs(P[:, 0]); r = zones(P); N = b.normal(P); up_ = N[:, 1]; mid = sst(.07, .015, x); ridge = sst(.7, .96, up_) * mid * sst(.90, .98, y) * (1 - r['hd']); crest = r['neck'] * sst(-.1, -.5, N[:, 2]) * sst(.05, .01, x); thr = r['throat'] * sst(.0, .45, N[:, 2] - .4 * up_)
        belly = r['belly'] * sst(-.35, -.8, up_); back = sst(-.52, -.61, z) * sst(.58, .68, y) * sst(-.25, -.75, N[:, 2]); fet = sst(.165, .135, y) * sst(.085, .105, y) * sst(.0, -.5, N[:, 2]); hock = sst(.40, .45, y) * sst(.58, .50, y) * sst(-.50, -.54, z) * sst(-.2, -.7, N[:, 2]); jaw_ = r['hd'] * sst(-.3, -.8, up_) * (hcoord(P)[0] < .6) * sst(.06, .2, hcoord(P)[0])
        old = molt(P) if big else 0; edge = old * (1 - old) * 4 if big else 0
        return (1.7 * thr + 1.1 * r['breast'] * sst(-.2, .3, N[:, 2]) + 2.0 * belly + 1.5 * back + .55 * ridge + (.9 if oryx else .6) * crest + .7 * hock + 1.5 * fet + .5 * jaw_ + .25 * edge + .10 * old + .035 * (1 - r['hd']) * (1 - r['leg'])), 1.0 + .2 * thr + (.45 * crest if oryx else 0), .20 + .20 * thr + .26 * belly + .16 * back + .20 * fet + .1 * old + (.55 * crest if oryx else 0)
    b.coats = [Coat(flow, lambda P: (.034 + .034 * LONG(P), .0090 + .0045 * LONG(P)), height=lambda P: .0012 * LONG(P) + .0001, cover=2.6, fray=.8, seed=3, where=lambda P: LONG(P) ** .5, curl=.16), Coat(flow, tsize, height=0., cover=.55, seed=5, curl=.13, tufts=440 if big else 400, tuft=tuft2)]
# ---- colours
C = {k: hexc(v) for k, v in dict(
    horncliff=dict(back='#54453a', side='#6b5947', belly='#cbbca3', leg='#3d332b', lo='#4a4036', face='#7a6a58', muz='#d9cdb8', rump='#ddd2bd', tip='#a8967c', hoof='#2d2822', line='#352b24', skin='#2b2220', iris='#c79a3c', ear='#b79d88'),
    snowgoat=dict(back='#e6dfcd', side='#ece7d9', belly='#e2dac6', leg='#e6e0d0', lo='#ddd5c2', face='#ebe6da', muz='#e6dfd0', rump='#ece7d9', tip='#efebe0', hoof='#23201e', line='#dcd2ba', skin='#2a2524', iris='#6b4a26', ear='#cbb5a6'),
    cliffgoat=dict(back='#d6cab2', side='#e2d9c6', belly='#cfc3aa', leg='#c9bda5', lo='#b3a58b', face='#ddd3c0', muz='#cdbfa6', rump='#e2d9c6', tip='#ece5d6', hoof='#1f1c1a', line='#b5a486', skin='#332a28', iris='#cf9a34', ear='#caa994'),
    bighorn=dict(back='#69533f', side='#8a7057', belly='#e4dac8', leg='#4d3b2d', lo='#46362a', face='#78604b', muz='#e6ddcd', rump='#eae2d4', tip='#927a60', hoof='#2c2620', line='#48362a', skin='#2a201c', iris='#9a6d2b', ear='#cdb79f'),
    oryx=dict(back='#ece6d9', side='#eee9de', belly='#efeae0', leg='#4a3527', lo='#33241b', face='#ece7dc', muz='#e8e2d6', rump='#eee9de', tip='#f0ece2', hoof='#1d1a18', line='#e6dfd0', skin='#231c1a', iris='#3a2416', ear='#d8c3b2'))[KIND].items()}
def tone(c, k, name): return 1 + k * c.hair * (swatch(name, c.t * .38 + c.id * 7, c.s * .85 + c.id * 3) - .62)
def paint(c):
    P = c.P; y = Y(P[:, 1]); z = c.z; up_ = c.N[:, 1]; ax = c.ax; t, u = hcoord(P); hd = headw(P); g = fbm(P, 6, 4, 2); n1 = noise(P, 15, 7); th = 1 - hd
    col = mix(C['side'], C['back'], sst(.05, .85, up_ + .25 * g)); col = mix(col, C['belly'], sst(-.35 if not sleek else -.05, -.80, up_ + .12 * n1) * sst(.50, .58, y) * sst(.60, .48, z) * th)
    legs = sst(.70, .55, y); 
    if big:
        col = mix(col, C['leg'], legs * .9); col = mix(col, C['belly'], sst(.05, .6, -c.N[:, 2]) * sst(.62, .50, y) * sst(.10, .14, y) * .9)                       # the white line down the back of each leg
        rp = np.sqrt((ax / .135) ** 2 + ((y - .87) / .185) ** 2) + .12 * noise(P, 22); col = mix(col, C['rump'], sst(1.10, .92, rp) * sst(-.47, -.54, z) * sst(.55, .2, up_)); TQ = spline(TL, 80); dt_, it_ = cKDTree(TQ[:, :3]).query(P); tl_ = sst(.010, .001, dt_ - TQ[it_, 3]) * sst(-.625, -.655, z); col = mix(col, C['line'], np.maximum(tl_, sst(.030, .012, ax + .008 * n1) * sst(-.56, -.62, z) * sst(.93, .97, y)))   # the white rump, the dark tail
        col = mix(col, C['line'], sst(.028, .006, ax) * sst(.6, .95, up_) * th * .45)
    elif ram:
        col = mix(col, C['leg'], sst(.52, .40, y) * .9); col = mix(col, C['belly'], sst(.1, .7, -c.N[:, 2]) * sst(.44, .36, y) * sst(.10, .16, y) * .5)
        rp = np.sqrt((ax / .135) ** 2 + ((y - .87) / .16) ** 2) + .25 * noise(P, 22); col = mix(col, C['rump'], sst(1.12, .85, rp) * sst(-.52, -.60, z) * .85); col = mix(col, C['line'], sst(.036, .020, ax) * sst(-.60, -.63, z) * sst(.84, .87, y) * .6)
        ruff = sst(.42, .60, z) * sst(1.16, .98, y - .25 * (z - .6)) * sst(.56, .62, y) * th; col = mix(col, C['belly'], ruff * (.55 + .3 * n1)); col = mix(col, C['line'], sst(.05, .01, ax) * sst(.55, .95, up_) * th * .55)          # a pale old mane at the throat
        wx = sst(.05, .45, fbm(P * V(1, .5, 1), 5, 4, 9)) * th; col = mix(col, C['tip'], wx * .45 * sst(.5, .6, y)); col = mix(col, hexc('#8b8f6c'), sst(.30, .50, fbm(P, 13, 3, 4)) * sst(.35, .85, up_) * sst(.85, .95, y) * th * .45)      # bleached by weather, lichen caught in the back wool
    elif oryx:
        wob = .02 * noise(P, 12, 3); col = mix(col, hexc('#a98667'), sst(.70, .58, y + wob) * .55); col = mix(col, C['leg'], sst(.60, .50, y + wob)); col = mix(col, C['lo'], sst(.42, .30, y)); col = mix(col, C['belly'], sst(.150, .125, y + wob) * .96)      # dark legs, white socks
        fl = sst(.030, .012, np.abs(y - (.655 + .05 * sst(-.3, .4, z)) + wob)) * sst(.42, .34, z) * sst(-.36, -.28, z) * sst(.5, .2, np.abs(up_ + .35)); col = mix(col, hexc('#8a6a50'), fl * .32)
        th_ = sst(.020, .006, ax - .008) * sst(.2, .6, c.N[:, 2]) * sst(.80, .88, y) * sst(1.22, 1.16, y) * sst(.60, .64, z) * th; col = mix(col, C['leg'], th_ * .8)
        col = mix(col, C['lo'], sst(.72, .64, y) * sst(-.675, -.695, z))
    else:
        col = mix(col, C['leg'], legs * .6); col = mix(col, C['lo'], sst(.32, .10, y) * .7); col = mix(col, C['line'], sst(.05, .0, ax) * sst(.6, .95, up_) * th * (.35 if snow else .55)); col = mix(col, C['line'], sst(.0, .5, g) * th * .35)
    # the face
    fc = C['face']; q = np.stack([ax, P[:, 1], z], 1); eye = np.linalg.norm(q - V(*EY), axis=1)
    if oryx:
        bl1 = sst(.034, .022, ax - .004 * np.sin(t * 30)) * sst(.40, .48, t) * sst(.93, .86, t) * sst(.012, .024, u); br = np.abs(u - (.026 - .20 * (t - .32))); 
        st = sst(.023, .014, np.abs((t - .335) * HL * .90 + (u - .026) * .42)) * sst(.055, .03, u) * sst(-.095, -.07, u)                                         # the stripe from the horn through the eye to the jaw
        f = fc; f = mix(f, C['lo'], np.maximum(bl1, st) * .94); f = mix(f, C['lo'], sst(.030, .022, ax) * sst(.05, .066, u) * sst(.10, .16, t) * sst(.34, .26, t) * .8)
    else:
        f = mix(fc, C['back'], sst(.0, .06, u) * sst(.5, .2, t) * .5); f = mix(f, C['muz'], sst(.66, .86, t + .15 * (-u) * 8 * (big or ram) * .5)); f = mix(f, C['muz'], sst(-.03, -.065, u) * sst(.3, .5, t) * .8)
        if ram: f = mix(f, C['muz'], sst(-.1, .5, fbm(P * V(1, .5, .5), 70, 3, 6)) * .5)                                                                                        # grizzled with age
    col = mix(col, f, hd); col = mix(col, C['skin'], sst(.0275, .0205, eye) * .85); 
    if big or ram: col = mix(col, C['muz'], sst(.040, .030, eye) * sst(.022, .029, eye) * .5)
    nos = np.linalg.norm((q - V(*h(.940, .010, .0235 * NM))) , axis=1)
    if sleek:                                                                                 # the bare skin of the nose: a dark comma for each nostril, joined between them, and the split lip
        nos = np.min([np.linalg.norm(q - V(*h(a_, b_, c_ * NM)), axis=1) for a_, b_, c_ in ((.885, .013, .0315), (.905, .0155, .0305), (.925, .016, .0290), (.945, .013, .0252), (.965, .009, .0215), (.985, -.002, .0150))], 0)
        col = mix(col, C['skin'] * 1.5, hd * sst(.900, .955, t + .012 * n1) * sst(-.024, -.010, u) * sst(.027 * NM, .016 * NM, ax) * .72); col = mix(col, C['skin'], hd * sst(.0030, .0010, ax) * sst(.95, .97, t) * sst(-.034, -.028, u) * sst(-.004, -.012, u) * .8)
        col = mix(col, C['muz'] * V(.80, .74, .68), hd * sst(.80, .97, t) * sst(-.012, -.030, u) * .35)
    col = mix(col, C['skin'], np.maximum(sst(.0145, .0085, nos), sst(1.0, 1.02, t) * sst(-.028, -.018, u) * sst(.010, .003, ax) * .45))
    lip = sst(.0055, .002, np.abs(u + .0315)) * sst(.66, .72, t); col = mix(col, C['skin'], lip * .6)
    e = q - E0; es_ = e @ ed / EL; inn = sst(.15, .6, c.N @ ef if False else (np.stack([np.abs(c.N[:, 0]) * np.sign(1), c.N[:, 1], c.N[:, 2]], 1) @ ef)) * sst(.05, .18, es_) * (np.linalg.norm(e - (e @ ed)[:, None] * ed, axis=1) < EW * 1.25) * (es_ < 1.1); col = mix(col, C['ear'], inn * .75); col = col * (1 - (.38 * inn * sst(.62, .10, es_) if sleek else 0 * inn))[:, None]
    if oryx or snow: col = mix(col, C['skin'], sst(.86, 1.0, es_) * (np.linalg.norm(e - (e @ ed)[:, None] * ed, axis=1) < EW) * (es_ < 1.15) * (.55 if oryx else .25))
    if sleek:                                                                                 # the hairs: light and dark by hair, lock and clump; grey guard hairs, the darker wool in the partings
        fr, md, cg = hair.layers(P, c.N)[0]; pale = sst(.52, .80, col.mean(1)); ez = earz(P); soft = (1 - .45 * hd) * (1 - .45 * pale) * (1 - .15 * ez); LG = LONG(P)
        if big:
            old = molt(P); col = mix(col, mix(hexc('#93795d'), hexc('#ae9778'), sst(-1, 1, cg + 1.5 * g)), old * .55 * sst(.9, .3, pale)); col = col * (1 - .06 * (old * (1 - old) * 4))[:, None]          # the bleached old wool, a shadow at its ragged edge
        else:
            dust = sst(.86, .70, y + .06 * n1) * sst(.56, .62, y) * th; col = mix(col, hexc('#cdb899'), dust * .34); col = mix(col, hexc('#cfc0a6'), sst(.030, .006, ax) * sst(.6, .95, up_) * th * .45 + sst(.1, .7, g) * .30 * th * (y > .62))                    # sand in the lower coat, a warmer line down the back
        col = mix(col, mix(col, V(.62, .57, .50) * (.60 + .75 * float(C['side'].mean())), .55), sst(.55, 1.9, fr + .25 * md) * .34 * soft); col = mix(col, col * .60, sst(.7, 2.1, -(fr + .45 * md)) * .34 * soft)
        nap = .5 * noise(P * V(1, .7, .45), 9, 12) + .5 * noise(P * V(1, .6, .5), 21, 13); st = swatch('fur3', c.t * .35 + c.id * 7, c.s * .8 + c.id * 3) - .62; k_ = 1 if big else .9
        col = shade(col, (fr, md, cg), (.100 * soft * k_, .042 * soft * k_, .024 * soft * k_)) * (1 + .09 * nap * soft + .09 * g + c.hair * LG * (.26 * st + .20 * (c.s - .45) + .14 * (c.id - .5)))[:, None]
        return np.clip(col, .05, .93)
    long = shag * sst(.007, .014, size(P)[1]) if shag else 0
    col = mix(col, C['tip'], np.clip(c.s - .25, 0, 1) * .55 * long); k = (.32 + .04 * long) * (1 if not (snow or cliff or oryx) else .72)
    col = col * (tone(c, k, 'fur3') * (.93 + .07 * c.s + .07 * (c.id - .5) + .10 * g) - .05 * long * c.hair * (c.s < .25) * (1 - c.s * 4))[:, None]
    return np.clip(col, .055, .945)
b.paint = paint
# ---- eyes, with the bar pupil of goats and sheep
e = Body('eye', mat='eye', res=.0011, tris=700, tex=3.0); e.ball(EY, ER, 'head'); e.veins = False
def eye(c):
    d = unit(np.stack([c.ax, c.y, c.z], 1) - V(*EY)); o = unit(V(.95, .10, .28)); s_ = unit(np.cross(V(0, 1, 0), o)); a, u = d @ s_, d @ np.cross(o, s_); r = np.sqrt(a * a + u * u); pup = np.maximum(np.abs(a) / .46, np.abs(u) / .155) if not oryx else np.sqrt((a / .50) ** 2 + (u / .30) ** 2)
    col = mix(C['iris'] * 1.05, C['iris'] * .55, sst(.30, .62, r) + .25 * noise(np.stack([np.arctan2(u, a) * 4, r * 2, r * 0], 1), 3)); col = mix(col, hexc('#080605'), sst(1.08, .92, pup)); return mix(col, hexc('#17100d'), sst(.62, .72, r))
e.paint = eye
# ---- hooves and dewclaws
f = Body('hoof', mat='horn', res=.0021 if not PRE else .003, tris=2000 if ram else 1500, tex=.7); f.veins = False
for x, z, bn in FEET:
    for q in (-1, 1):
        X = x * ST + q * .0165 * lb; f.tube([[X, ym(.050), z - .006, .0150 * lb, .026 * lb], [X + q * .0015, ym(.028), z + .006, .0165 * lb, .031 * lb], [X + q * .002, .010, z + .015, .0170 * lb, .036 * lb], [X + q * .002, .003, z + .017, .0165 * lb, .036 * lb]], bn, k=.002, flat=2.6)
        f.ball(p_(x + q * .0135 * lb, .102, z - .038 - .0235 * lb), [.0088 * lb, .016, .0115 * lb], bn, k=.003, rot=(.45, 0, 0))
    f.ball([x, -.03, z], [.2, .032, .2], None, op='cut', k=.002)
f.detail = lambda P, N: .0006 * np.sin(P[:, 1] * 800 + 3 * noise(P, 30)); f.paint = lambda c: C['hoof'] * (1.05 + .30 * noise(c.P * V(1, .15, 1), 90) + .5 * sst(.02, .0, c.y))[:, None]
# ---- horns
hn = Body('horn', mat='horn', res=(.0022 if ram else .0021) if not PRE else .0036, tris=dict(horncliff=5200, bighorn=3400).get(KIND, 1700), tex=1.3)
B0 = np.array(h(.105, .064, .040) if ram else h(.125, .058, .038) if big else h(.150, .052, .036)); wup, wf = np.array([0, 1., 0]), np.array([0, 0, 1.])
if big or ram:                       # a true curl: up and back from the brow, round behind the ear, forward under the eye, the coil walking outward
    A0, A1 = (np.radians(48), np.radians(372)) if big else (np.radians(50), np.radians(560)); n = 60; rows = []
    for i in range(n):
        v = i / (n - 1); a = A0 + (A1 - A0) * v ** .92
        if big: R = .165 - .035 * v; x = .040 + .180 * v ** 1.1; r1, r2 = np.interp(v, [0, .1, .5, .85, 1], [.058, .061, .047, .025, .009]), np.interp(v, [0, .1, .5, .85, 1], [.054, .057, .042, .022, .008])
        else: R = .222 * (1 - .52 * v); x = .054 + .37 * v ** 1.08; r1, r2 = np.interp(v, [0, .08, .45, .8, 1], [.078, .083, .066, .037, .016]), np.interp(v, [0, .08, .45, .8, 1], [.070, .075, .058, .032, .014])
        rows.append([x, R * np.sin(a), R * np.cos(a), r1, r2])
    rows = np.array(rows); off = B0 - rows[0, :3]; tilt = .22 if big else .18; q = rows[:, :3] - rows[0, :3]; q = np.stack([q[:, 0], q[:, 1], q[:, 2] + tilt * q[:, 0]], 1); 
    if ram: q[:, 1] -= .18 * q[:, 0]
    rows[:, :3] = q + B0 + np.array([.006, 0, 0]); rows = np.concatenate([[[*(B0 - up * .055), rows[0, 3] * .95, rows[0, 4] * .95]], rows]); sd_ = [1, 0, 0]
elif snow: rows = np.array([[*(B0 + [-.008, -.03, -.012]), .0240, .0240], [*B0, .0235, .0245], [*(B0 + [.004, .085, .000]), .0185, .020], [*(B0 + [.012, .165, -.040]), .0115, .0125], [*(B0 + [.020, .225, -.100]), .0055, .006], [*(B0 + [.022, .245, -.130]), .0016, .0016]]); sd_ = [1, 0, 0]
elif cliff: rows = np.array([[*(B0 + [-.008, -.035, .008]), .030, .037], [*B0, .029, .037], [*(B0 + [.030, .115, -.030]), .026, .034], [*(B0 + [.070, .225, -.115]), .022, .029], [*(B0 + [.115, .290, -.240]), .017, .022], [*(B0 + [.155, .295, -.375]), .011, .014], [*(B0 + [.182, .245, -.485]), .005, .006], [*(B0 + [.190, .215, -.525]), .0016, .0016]]); sd_ = [1, 0, .15]
else: B0 = np.array(h(.150, .052, .030)); ax_ = unit(np.array([.055, .80, -.60])); rows = np.array([[*(B0 - ax_ * .04), .0225, .0245], [*B0, .0215, .0235]] + [[*(B0 + ax_ * s + np.array([0, -.10 * s * s, -.10 * s * s])), r, r * 1.04] for s, r in ((.12, .0195), (.28, .0165), (.44, .0128), (.58, .0085), (.68, .0042), (.715, .0014))]); sd_ = [1, 0, 0]
hn.tube(rows, 'head', k=.004, side=sd_, n=110 if ram else 80 if big else 60)
HQ = spline(rows, 900); hs_ = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(HQ[:, :3], axis=0), axis=1))]); hT = unit(np.gradient(HQ[:, :3], axis=0)); hS = unit(np.array(sd_, float) - hT * (hT @ np.array(sd_, float))[:, None]); hU = np.cross(hT, hS); tree = cKDTree(HQ[:, :3])
def hp(P):
    q = np.stack([np.abs(P[:, 0]), P[:, 1], P[:, 2]], 1); d, i = tree.query(q, workers=2); i2 = np.clip(i, 1, 898); r = q - HQ[i2, :3]; s = hs_[i2] + (r * hT[i2]).sum(1); a = np.arctan2((r * hU[i2]).sum(1), (r * hS[i2]).sum(1)); return s, s / hs_[-1], a, HQ[i2, 3]
gr = np.random.default_rng(4); step = dict(horncliff=.026, bighorn=.021, cliffgoat=.034, oryx=.0155).get(KIND, .010); yr = np.cumsum(step * (.6 + .8 * gr.random(120)))
def rings(s, sharp): j = np.clip(np.searchsorted(yr, s), 1, 119); w = yr[j] - yr[j - 1]; x = np.clip((s - yr[j - 1]) / w, 0, 1); return x ** .7 * np.clip((1 - x) / sharp, 0, 1) ** .6, x, j          # swells, then drops off into the groove
def horn_shape(P):
    s, v, a, r = hp(P); o = np.stack([a * 0 + np.cos(a), np.sin(a), s * 0], 1); s2 = s + r * (.16 * np.cos(a * 2 + 1) + .10 * noise(np.stack([np.cos(a), np.sin(a), s * 12], 1), 1.4)); g, x, j = rings(s2, .22); fade = sst(1.0, .75, v)
    if ram or big:
        k = .105 if ram else .075; tri = -.10 * np.cos(3 * (a - .5)) * sst(0, .1, v); ch = -.14 * sst(.62, .85, fbm(np.stack([np.cos(a) * 1.2, np.sin(a) * 1.2, s * 22], 1), 1.3, 3, 8) + .5) * (1.0 if ram else .5)      # three-cornered horn, deep year rings, chips and dents
        return r * (k * (g - .55) * fade + tri + ch + .03 * noise(np.stack([np.cos(a) * 3, np.sin(a) * 3, s * 8], 1), 1.6))
    if cliff: fr = np.clip(np.cos(a - np.pi / 2), 0, 1) ** 1.5 ; return r * (.26 * (g - .35) * sst(.92, .7, v) * (.25 + .75 * np.clip(hU_front(a), 0, 1)))
    if oryx: return r * .115 * (g - .5) * sst(.72, .58, v)
    return r * .07 * (g - .5) * sst(.5, .3, v)
hU_front = lambda a: (np.cos(a - FRONT)) ** 1 * .5 + .5
FRONT = np.arctan2((hU[450] @ np.array([0, .6, .8])), (hS[450] @ np.array([0, .6, .8])))
hn.shape_noise = lambda P: horn_shape(P)
def hgrain(P, N): s, v, a, r = hp(P); return .00042 * noise(np.stack([np.cos(a) * r * 900, np.sin(a) * r * 900, s * (50 if not big else 14)], 1), 1) * (1 if not big else .7) + (.0006 * (1 if not big else .25) * noise(np.stack([a * 0, v * 0, s * 420 + .6 * np.cos(a)], 1), 1) if (ram or big or cliff) else 0)
hn.detail = hgrain
HC = [hexc(q) for q in dict(horncliff=('#83725a', '#b5a588', '#453a2e', '#544536'), bighorn=('#8f785a', '#b8a27c', '#54422f', '#4d3d2d'), cliffgoat=('#3b332c', '#5a4e42', '#201b18', '#2a2420'), oryx=('#2d2622', '#4a4038', '#171311', '#1f1a18')).get(KIND, ('#262220', '#3a3430', '#121010', '#1b1817'))]
def hpaint(c):
    s, v, a, r = hp(c.P); s2 = s + r * (.16 * np.cos(a * 2 + 1) + .10 * noise(np.stack([np.cos(a), np.sin(a), s * 12], 1), 1.4)); g, x, j = rings(s2, .22); st = swatch('bark', a * .8 + j * .37, s * 5); st2 = swatch('fur3', a * 1.1, s * 7)
    col = mix(HC[0], HC[1], sst(.2, .9, g) * .65); yrs = np.random.default_rng(2).random(120)[j]; col = mix(col, HC[3], (yrs > .62) * .28); col = mix(col, HC[2], sst(.28, .04, 1 - x) * .75 * sst(1.02, .8, v)); col = mix(col, HC[3], sst(.12, .0, v) * .5)
    if ram or big: col = mix(col, HC[1] * 1.02, sst(.70, 1.0, v) * .4); col = mix(col, HC[2], sst(.93, 1.0, v) * .55)
    col = col * (.80 + .22 * st + .16 * st2)[:, None]
    if ram:                                                                                                                      # lichen in rosettes on the upper faces, dried salt in the grooves
        d1, d2, w = cells(c.P + .008 * np.stack([noise(c.P, 45, i) for i in range(3)], 1), 26); li = sst(.48, .34, d1 + .22 * noise(c.P, 85)) * (w > .42) * sst(-.25, .35, c.N[:, 1] + .3 * noise(c.P, 9)); rim = sst(.24, .36, d1 + .22 * noise(c.P, 85)); lc = mix(hexc('#a3aa86'), hexc('#cfd0aa'), rim); lc = mix(lc, hexc('#c08a3c'), (w > .88) * .8)
        col = mix(col, lc, li * .85); sa = sst(.30, .05, 1 - x) * sst(-.1, .35, fbm(c.P, 17, 3, 5)) + sst(.18, .5, fbm(c.P * V(1, .3, 1), 24, 4, 3)) * .5 * sst(.3, -.5, c.N[:, 1]); col = mix(col, hexc('#d9d6cb'), np.clip(sa, 0, 1) * .70 * (1 - li))
    return np.clip(col, .05, .92)
hn.paint = hpaint; hn.veins = lambda c: curse_veins(c.P, 9) * .5
# ---- beards, the oryx's tail tuft
parts = [b, e, f, hn]
if snow or cliff or ram or oryx:
    hr = Body('hair', mat='skin', res=.0026 if not PRE else .0045, tris=1500 if ram else 1000, tex=.7); hr.sym = False; r2 = np.random.default_rng(5)
    if oryx:
        T = [spline(np.array(m([[0, .74, -.716, 1], [0, .62, -.716, 1], [0, .47, -.708, 1]])), 20)[:, :3]][0]
        hr.tube([[*T[0], .011, .011], [*T[7], .022, .022], [*T[13], .020, .020], [*T[19], .004, .004]], 'tail2', k=.005)
        for i in range(20): a = i * 2.4; o_ = np.array([np.cos(a), 0, np.sin(a)]); j = r2.integers(0, 9); hr.tube([[*(T[j] + o_ * .008), .006, .006], [*(T[j + 4] + o_ * .022), .010, .010], [*(T[min(19, j + 9)] + o_ * .024), .008, .008], [*(T[min(19, j + 12)] + o_ * .014 + [0, -.03 * r2.random(), 0]), .0015, .0015]], 'tail2', k=.004)
        hr.paint = lambda c: C['lo'] * (.55 + .7 * swatch('fur4', c.t * .3 + c.id * 5, c.s + c.id * 3))[:, None]
    else:
        n, ln, wd = (26, .17, .026) if snow else (20, .15, .016) if cliff else (22, .10, .024); cb = np.array(h(.80, -.060)); 
        for i in range(n):
            x = r2.normal(0, .5) * wd; z = r2.random(); q0 = cb - hx * z * (.075 if not cliff else .035) + [x, .010, 0]; l = ln * (.6 + .5 * r2.random()) * (1 - .35 * abs(x) / wd); q3 = q0 + [x * .15, -l, -.030 + .012 * r2.normal()]
            hr.tube([[*q0, .008, .008], [*(q0 + [x * .45, -l * .33, .004]), .0105, .0105], [*(q0 + [x * .4, -l * .7, -.012]), .0075, .0075], [*q3, .0015, .0015]], 'jaw', k=.005)
        hr.paint = lambda c: mix(C['belly'], C['tip'], c.s * .6) * (.80 + .35 * swatch('fur4', c.t * .3 + c.id * 5, c.s + c.id * 3))[:, None]
    hr.coats = [Coat(lambda P, N: np.tile(V(0, -1, -.1), (len(P), 1)), lambda P: (.055, .0062), height=.0012, cover=2.4, fray=1.0, seed=8, tufts=70 if not ram else 150, tuft=lambda P: (1.0, 1.1, .12))]; hr.veins = False; parts.append(hr)
class Scaled(Creature):
    "sculpted at one size, written at the animal's own"
    def _write(s, out, G, *a):
        s.bones = [(n, p, [x * U for x in q]) for n, p, q in s.bones]; s._U = 1
        super()._write(out, [(mt, [(P * U, N, uv, w, I) for P, N, uv, w, I in L]) for mt, L in G], *a)
Scaled(KIND, dict(horncliff='stormwall', cliffgoat='stormwall', snowgoat='frostcrown', bighorn='mesas', oryx='desert')[KIND], dict(horncliff='Horncliff, the great ram', cliffgoat='Cliff goat', snowgoat='Mountain goat', bighorn='Bighorn sheep', oryx='Oryx')[KIND], BONES, atlas=2048 if ram else 1536 if sleek else 1024, vein=8).add(*parts).bake(OUT, preview=PRE, q=(76, 34, 58, 50) if ram else (78, 34, 58, 48) if shag else (54, 26, 46, 42))
