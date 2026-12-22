"""leftovers: the last weak landmarks (third round, Dec 22, 2026).   slot.sh <python> places/leftovers.py <piece> ... [--preview]
Northwood's frozen waterfall (frozenfall); more pieces below. Writes $LO_OUT (default /home/claude/work/h/leftovers/kits/)<piece>.baked.js
Blender axes: metres, z up. In the game x stays, blender y = -game z."""
import sys, os, math, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
OUT = os.environ.get('LO_OUT', '/home/claude/work/h/leftovers/kits/'); os.environ['IG_OUT'] = OUT
import bakekit as bk, sculptkit as sk, iceglass as ig, numpy as np, bpy, bmesh
from mathutils import Vector, Matrix, Euler
F = np.float32; PRE = bk.PREVIEW; sst = sk.sst; lerp = ig.lerp; fb = ig.fb; paint = ig.paint; TAU = 2 * math.pi

# ---------------------------------------------------------------- dark wet slate, in beds and blocks
def crag(objs, mat, voxel, seed=1, amp=1.0):
    o = bk.join(objs) if len(objs) > 1 else objs[0]; bk.remesh(o, voxel * (1.9 if PRE else 1)); P, N = bk.points(o).astype(float), bk.normals(o).astype(float); side = 1 - sst(.55, .9, np.abs(N[:, 2]))
    z = P[:, 2] + .05 * P[:, 0] - .10 * P[:, 1] + .22 * fb(P, .22, 3, seed); b = z / .52 + .8 * ig.n1(z * .6, seed); bi = np.floor(b); bf = b - bi; R = np.random.default_rng(seed); h1 = R.random(300)[(bi.astype(int) + 90) % 300]; Q = P * [1, 1, .35] + np.stack([bi * 3.7, bi * 1.9, bi * 0], 1) + .25 * fb(P, .8, 3, seed + 1)[:, None]
    d1, d2, c = sk.cells(Q, 1 / 1.05, seed + 2); j = d2 - d1; e1, e2, c2 = sk.cells(P * [1, 1, 1.8] + 5, 1 / .42, seed + 3); j2 = e2 - e1; bed = np.minimum(bf, 1 - bf) * .52
    H = side * ((h1 - .5) * .34 + (c - .5) * .26 * sst(0, .05, j) + (c2 - .5) * .07 * sst(0, .05, j2)) - side * .10 * np.exp(-(j / .03) ** 2) - side * .07 * np.exp(-(bed / .025) ** 2) + .05 * fb(P, .9, 4, seed + 4) + .014 * fb(P, 4, 4, seed + 5)
    bk.move(o, P + N * (amp * H)[:, None]); P = bk.points(o).astype(float); col = np.array([.072, .075, .080])[None] * (.72 + .62 * c + .28 * (h1 - .5))[:, None]; col = lerp(col, np.array([.105, .088, .066])[None], (.55 * sst(.05, .5, fb(P, .7, 3, seed + 6)))[:, None]); col = col * (1 - .6 * np.maximum(np.exp(-(j / .05) ** 2), np.exp(-(bed / .05) ** 2)) * side)[:, None]
    o.data.materials.clear(); o.data.materials.append(mat); return paint(o, np.clip(col, 0, 1))
def slate_mat(snow=(.62, .86)):
    m = bk.Mat('slate'); c = m.attr('col'); ph = m.grey(m.photo('shared_rock_cliff', 1.5, random=False)); c = m.mul(c, m.mix((.55, .56, .58), (1.7, 1.68, 1.62), m.step(ph, .03, .30))); c = m.mix(c, (.20, .20, .19), m.math('MULTIPLY', m.edge(.53, .62), .55)); c = m.mix(c, (.10, .115, .06), m.math('MULTIPLY', m.step(m.noise(.7, seed=3), .56, .72), .30))
    s, _ = ig.snow_col(m); k = m.up(*snow, .16, .3); return m.done(m.mix(c, s, k), mask=ig.mask2(m, 1.0, 0.0), height=ph, bump=.012)

# ---------------------------------------------------------------- ice hung in columns
def hang(x0, x1, top, foot, n, seed, r=(.16, .34), tips=0.0, flare=1.0, zend=None, spread=1.0, res=20):
    """meltwater frozen as it fell: n fused columns, each running over the lip (top = (y, z) back to front) and down to foot = (y, z); tips: share of them that end free, in points.
    spread: how much wider the foot is than the lip"""
    R = np.random.default_rng(seed); O = []; a = np.linspace(0, TAU, res, endpoint=False); xm = (x0 + x1) / 2
    for i in range(n):
        u = (i + R.uniform(.1, .9)) / n; xt = x0 + (x1 - x0) * u; xb = xm + (xt - xm) * spread + R.uniform(-.12, .12); rr = R.uniform(*r); free = R.random() < tips; zt = top[1] + R.uniform(-.10, .06); L = zt - foot[1]; full = 1.0 if not free else R.uniform(.35, .85)
        yo = R.uniform(-.16, .20); t = np.linspace(0, 1, 64); pts = [(xt + R.uniform(-.1, .1), top[0] - .9, zt + .03), (xt, top[0] - .25, zt), (xt, top[0] + .10 + yo * .4, zt - .22)]
        for s in np.linspace(.12, 1, 6): pts.append((xt + (xb - xt) * s + .03 * math.sin(s * 9 + i), top[0] + .16 + yo + (foot[0] - top[0] - .16) * s ** 1.3 * (1 if not free else .35), zt - .22 - (L - .22) * s * full))
        C = sk.spline(np.array(pts), 64); D = sk.unit(np.gradient(C, axis=0)); S = sk.unit(np.cross(D, np.array([0, 1., .02])[None]) + 1e-6); B = np.cross(S, D); z = (zt - C[:, 2]) / max(L, .1)
        q = rr * (.62 + .5 * sst(.05, .4, z) + .16 * np.sin(z * L * 5 + i) * sst(.1, .3, z) + .10 * np.sin(z * L * 11 + 2 * i)); q = q * (np.clip(1 - z / full, 0, 1) ** .55 + .02 if free else 1 + flare * sst(.72, 1.02, z) * 1.1)
        P = C[:, None] + S[:, None] * (np.cos(a)[None] * q[:, None])[..., None] + B[:, None] * (np.sin(a)[None] * q[:, None])[..., None]; m = res; I = [(k * m + j, (k + 1) * m + j, (k + 1) * m + (j + 1) % m, k * m + (j + 1) % m) for k in range(63) for j in range(m)] + [tuple(range(m)), tuple(63 * m + j for j in range(m))[::-1]]; P = P.reshape(-1, 3); O.append(bk.obj(P, ig.outward(P, I)))
    return O
def ice_skin(objs, mat, voxel, seed):
    "fused, fluted, ringed, painted by the point: white where the water ran last, deep blue between the columns"
    o = bk.join(objs); bk.remesh(o, voxel * (1.7 if PRE else 1)); sm = o.modifiers.new('s', 'SMOOTH'); sm.factor = .5; sm.iterations = 3; bk.apply(o); P, N = bk.points(o).astype(float), bk.normals(o).astype(float); side = 1 - sst(.6, .95, np.abs(N[:, 2])); fl = fb(P * [1, 1, .10], 3.4, 4, seed); rg = np.sin(P[:, 2] * 10 + 7 * fb(P * [1, 1, .3], 1.2, 3, seed + 3)); lump = fb(P * [1, 1, .55], 2.1, 3, seed + 8)
    bk.move(o, P + N * (side * (.045 * fl + .013 * rg * sst(-.2, .3, fb(P, .8, 2, 2))) + .035 * lump)[:, None]); P = bk.points(o).astype(float); N = bk.normals(o).astype(float); k = fb(P * [1, 1, .09], 2.4, 4, seed + 2); big = fb(P * [1, 1, .4], .35, 3, seed + 5); c = lerp(np.array([.13, .37, .52])[None], np.array([.34, .52, .63])[None], sst(-.16, .36, k + .25 * big)[:, None]); c = lerp(c, np.array([.030, .165, .345])[None], (.85 * np.maximum(sst(.05, -.40, k + .4 * big), .8 * sst(-.02, -.38, fl)))[:, None]); c = lerp(c, np.array([.50, .62, .68])[None], (.55 * sst(.012, .04, fl * .045 + .013 * rg))[:, None]); c = lerp(c, np.array([.20, .30, .24])[None], (.35 * sst(.12, .5, fb(P * [1, 1, .15], .8, 3, seed + 11)))[:, None])
    o.data.materials.clear(); o.data.materials.append(mat); return paint(o, np.clip(c, 0, 1), snow=.62 * sst(.62, .92, N[:, 2]) + .10 * sst(.2, .5, fb(P, 1.5, 3, 31)))

def frozenfall():
    bk.start(41); im, sm, rk = ig.ice_mat(.55), ig.snow_mat(), slate_mat(); B = ig.B_; vr, vi = .046, .031
    blocks = [B(.2, -2.7, 8.6, 5.0, 8.3, 1, .04, (.02, -.03), sink=3, sides=7, cut=(.82, .99), top=(.03, .16)), B(-4.9, -2.1, 4.8, 5.0, 6.3, 2, .15, (-.04, -.03), sink=3, sides=7, cut=(.78, .97), top=(.05, .3)), B(4.9, -2.4, 4.8, 5.2, 7.2, 3, -.12, (.05, -.02), sink=3, sides=7, cut=(.78, .97), top=(.05, .3)),
        B(-7.0, -2.2, 3.0, 4.2, 3.5, 4, .3, (-.10, 0), sink=3, cut=(.75, .97), top=(.1, .4)), B(7.1, -2.3, 2.8, 4.4, 4.4, 5, -.2, (.10, 0), sink=3, cut=(.75, .97), top=(.1, .4)), B(-.4, .1, 7.6, 3.6, 4.7, 6, .03, (0, -.02), sink=3, sides=7, cut=(.86, .99), top=(.02, .10)),
        B(.6, 1.45, 6.2, 2.0, 1.7, 7, -.05, sink=2.5, cut=(.8, .98), top=(.05, .2)), B(-4.6, .9, 3.2, 2.4, 2.6, 8, .2, (-.05, -.05), sink=2.5, cut=(.75, .97), top=(.1, .3)), B(5.0, .8, 3.0, 2.2, 2.1, 9, -.3, (.05, -.05), sink=2.5, cut=(.75, .97), top=(.1, .3)), B(0, -5.0, 11.5, 3.6, 5.0, 10, .02, (0, .10), sink=3, sides=7, cut=(.8, .98), top=(.1, .3)), B(-2.9, -2.0, 2.9, 3.8, 10.0, 11, .3, (-.03, 0), sink=1, cut=(.8, .98), top=(.1, .4)), B(3.2, -2.3, 2.6, 3.6, 9.5, 12, .1, (.04, 0), sink=1, cut=(.8, .98), top=(.1, .4))]
    rock = crag([ig.chunk(**b) for b in blocks], rk, vr, 5)
    # ---- the falls: over the lip to the ledge, off the ledge to the pool; one hanging free over a dry hollow, a thin one at the left
    PZ = .42      # the pool's ice stands this high over the piece's own ground line
    ice = hang(-1.45, 1.75, (.15, 8.35), (1.3, 4.55), 13, 1, (.20, .42), .10, .5, spread=1.25) + hang(-1.2, 1.5, (.6, 8.25), (1.55, 4.6), 8, 2, (.12, .22), .55, .3) + hang(-3.7, .75, (2.05, 4.65), (2.95, PZ - .1), 15, 3, (.20, .46), .06, 1.0, spread=1.10) + hang(1.65, 3.3, (2.0, 4.6), (2.8, PZ - .1), 7, 31, (.17, .34), .12, .9, spread=1.15) + hang(-3.1, .3, (2.4, 4.45), (3.25, PZ), 9, 4, (.12, .26), .55, .5) + hang(.7, 1.75, (2.15, 4.6), (2.5, 1.2), 5, 32, (.09, .16), 1.0, .0)
    ice += hang(-6.2, -4.6, (.65, 5.75), (1.55, 2.4), 9, 6, (.12, .24), .30, .6) + hang(-5.7, -4.3, (2.0, 2.5), (2.5, .2), 8, 7, (.12, .24), .25, .7)
    side = hang(4.0, 6.4, (.50, 6.75), (1.0, 2.0), 15, 5, (.11, .24), .90, .2) + hang(4.2, 6.2, (.72, 6.65), (1.1, 3.4), 9, 8, (.07, .13), 1.0, .0)
    R = np.random.default_rng(8)
    for i in range(16): u = R.uniform(-1, 1); r = R.uniform(.35, .8); P, I = ig.ball((3.6 * u, 3.15 + .45 * R.random() - .35 * u * u, PZ - .12), r, 28, 16, (1.25, .9, .55 + .5 * (1 - abs(u)))); ice.append(bk.obj(P, I))
    ice = ice_skin(ice, im, vi, 12); side = ice_skin(side, im, .024, 13)
    # ---- the plunge pool: a rock basin on the slope, its ice cracked in plates, pushed up at the fall's foot; the overflow frozen on the lip
    PX, PY = .1, 5.0; Rm = lambda a: 1 / np.sqrt((np.cos(a) / 4.9) ** 2 + (np.sin(a) / 3.35) ** 2) * (1 + .05 * np.sin(a * 3 + 1) + .035 * np.sin(a * 7))
    def pool(X, Y, q, fine):
        x, y = X, Y; p = np.stack([x, y, x * 0], -1); z = 0 * x
        if fine:
            w = .22 * fb(p, .7, 3, 4)[..., None]; d1, d2, c = sk.cells((p + w).reshape(-1, 3), 1 / 1.25, 6); d1, d2, c = [v.reshape(x.shape) for v in (d1, d2, c)]; j = d2 - d1; e1, e2, c2 = [v.reshape(x.shape) for v in sk.cells((p + w).reshape(-1, 3) + 9, 1 / .5, 7)]; near = sst(-1.2, -2.6, y); g = np.random.default_rng(3).random((512, 3)); k = (c * 511).astype(int); z = (g[k, 0] - .5) * .05 * (1 + 3 * near) + ((g[k, 1] - .5) * x * .02 + (g[k, 2] - .5) * (y + 1.5) * .07) * (1 + near) + .035 * np.exp(-(j / .07) ** 2) * (1 + near) - .13 * np.exp(-(j / .022) ** 2) - .02 * np.exp(-((e2 - e1) / .02) ** 2) * near + .010 * fb(p, 1.6, 4, 9) + .05 * sst(.62, .9, q)
        return z - 3.0 * sst(.90, 1.0, q) ** .8
    n = 420 if not PRE else 230; P, I = ig.disc(lambda X, Y, q: pool(X, Y, q, True), Rm, n * 2, n, power=.75); x, y = P[:, 0], P[:, 1]; p = P * [1, 1, 0]; w = .22 * fb(p, .7, 3, 4)[:, None]; d1, d2, c = sk.cells(p + w, 1 / 1.25, 6); j = d2 - d1; e1, e2, _ = sk.cells(p + w + 9, 1 / .5, 7); col = lerp(np.array([.035, .16, .27])[None], np.array([.12, .34, .44])[None], (.35 * c + .65 * sst(-.3, .4, fb(p, .6, 4, 3)))[:, None]); col = lerp(col, np.array([.45, .58, .64])[None], (np.maximum(.85 * np.exp(-(j / .045) ** 2), .5 * np.exp(-((e2 - e1) / .03) ** 2) * sst(0, -2.4, y)))[:, None]); col = lerp(col, np.array([.01, .05, .11])[None], np.exp(-(j / .018) ** 2)[:, None]); q = np.hypot(x, y) / Rm(np.arctan2(y, x))
    P = P + [PX, PY, PZ]; o = bk.grid(P, I, 'pool', im); paint(o, np.clip(col, 0, 1), snow=.9 * sst(.70, .93, q + .16 * fb(p, .9, 3, 5)) + .30 * sst(.15, .45, fb(p * [1, .5, 1], .8, 4, 15))); hi = [rock, ice, side, o]
    st = []; lowst = ig.Low()
    for i in range(23):      # the basin's lip: stones the water has dressed, ice run between and over them
        a = math.pi * (-.10 + 1.20 * (i + R.uniform(-.25, .25)) / 22); r = float(Rm(np.array([a]))[0]) * 1.0; s = R.uniform(.8, 1.35); cx, cy = PX + math.cos(a) * r, PY + math.sin(a) * r; st.append(ig.chunk(1.05 * s, .85 * s, .30 * s + .12, (cx, cy, PZ - .06), a + 1.57, (R.uniform(-.1, .1), R.uniform(-.1, .1)), 60 + i, sink=2.6, top=(.1, .4), sides=7, cut=(.72, .97)))
    lip = crag(st, rk, .040, 9, .55); hi.append(lip)
    sp = hang(PX - 1.5, PX + 1.6, (8.15, PZ + .18), (9.0, -1.75), 9, 21, (.13, .26), .12, .7, spread=1.25) + hang(PX - 3.4, PX - 2.5, (7.35, PZ + .12), (7.9, -1.4), 3, 22, (.10, .2), .3, .5) + hang(PX + 2.9, PX + 3.7, (6.95, PZ + .12), (7.4, -1.3), 3, 23, (.1, .2), .3, .5); sp = ice_skin(sp, im, vi, 14); hi.append(sp)
    # ---- snow lying on every ledge, and icicles along the edges it overhangs
    both = rock.copy(); both.data = rock.data.copy(); bk.link(both); ic2 = ice.copy(); ic2.data = ice.data.copy(); bk.link(ic2); both = bk.join([both, ic2]); s, ed = ig.caps(both, T=.30, wind=(.5, 1), mat=sm, zmin=.9, res=.055, up=.6); bpy.data.objects.remove(both); hi.append(s)
    near = bk.low_from([rock, ice, s], 3900, voxel=.075 if not PRE else .10); lo = ig.Low(); lo.add(*bk.mesh_arrays(near)); lo.add(*bk.mesh_arrays(bk.low_from([side], 760, voxel=.05))); near2 = bk.low_from([lip, sp], 800, voxel=.07); lo.add(*bk.mesh_arrays(near2)); P, I = ig.disc(lambda X, Y, q: pool(X, Y, q, False), Rm, 22, 4); lo.add(P + [PX, PY, PZ + .015], I)
    for i, e in enumerate(ig.pick_edges(ed, 30, 6, gap=.55, want=lambda e: e[1] > .2 and e[2] > 2)): L = .4 + 1.5 * R.random() ** 1.6; o, c = ig.icicle(e, L, .035 + .045 * L ** .7 * R.uniform(.8, 1.2), i, im); hi.append(o); lo.add(*c)
    ig.bake('frozenfall', hi, near=lo.make(), far=700, atlas=1152, cage=.13, crease=50, det=('shared_ice', 1.3), ao_reach=2.4, q=(74, 56, 60, 48), crystal=dict(ig.ICE, clear=.55, inner=.9, spec=1.3, glow=.62)); walls('frozenfall')

# ================================================================ wood, iron, turf: Bogmire's places (and the garden's)
OAK, GREY, PALE, IRONC, RUST = np.array([.135, .100, .072]), np.array([.235, .215, .185]), np.array([.33, .27, .19]), np.array([.066, .060, .058]), np.array([.128, .064, .034])
def stuff(name, photo=None, size=.8, lo=.10, hi=.40, amp=(.62, 1.45), edge=.35, moss=None, bump=.004, mask=0.0):
    "a material that shows the point's own colour ('col'), a photo's grain over it, worn pale edges"
    m = bk.Mat(name); c = m.attr('col'); h = None
    if photo: h = m.grey(m.photo(photo, size, random=False)); c = m.mul(c, m.mix((amp[0],) * 3, (amp[1],) * 3, m.step(h, lo, hi)))
    if edge: c = m.mix(c, m.mul(c, (1.7, 1.62, 1.5)), m.math('MULTIPLY', m.edge(.53, .62), edge)); c = m.mix(c, m.mul(c, (.4, .38, .38)), m.math('MULTIPLY', m.edge(.48, .40), .6))
    return m.done(c, mask=mask, height=h, bump=bump)
def rmf(p0, p1, up): d = np.asarray(p1, float) - p0; return d
def walls(name):
    "flat faces: the lands' cool edge light is kept off them (game/shared/better/patches/ruins.mjs reads meta.walls)"
    f = OUT + name + '.baked.js'; t = open(f).read(); t = t.replace('"meta":{', '"meta":{"walls":1,', 1); open(f, 'w').write(t)
class Kit:
    "gathers high parts (by material) and their light twins, bakes them as one piece"
    def __init__(k): k.hi, k.lo = [], ig.Low()
    def beam(k, path, w, h, mat, seed=1, sq=7, col=OAK, taper=1.0, lo=(4, 1), res=.012, up=(0, 0, 1), moss=0.0, wet=None, rag=.03, grain=1.0, bright=1.0, low=True, grey=.5, bulge=0.0, tone=.3, fat=1.0):
        """a timber along `path`: section w (side) x h (up), sq 2 = round, 7 = squared; grain, checks and ragged ends are real. lo = (corners, lengths) of the light twin.
        wet = height (metres) under which it is dark and slimed"""
        R = np.random.default_rng(seed); p = np.asarray(path, float); L = np.linalg.norm(np.diff(p, axis=0), axis=1).sum(); r = res * (1.7 if PRE else 1); n = max(16, int((w + h) * 2 / r)); m = max(6, int(L / (r * 1.7)))
        ch = sk.unit(p[-1] - p[0]) if np.linalg.norm(p[-1] - p[0]) > 1e-6 else np.zeros(3)
        if abs(ch @ sk.unit(np.asarray(up, float))) > .85: up = (0, 1, 0) if abs(ch[1]) < .8 else (1, 0, 0)      # (an upright timber needs another side to count from)
        def frame(t):
            C = sk.spline(p, 200) if len(p) > 2 else p[0] + (p[-1] - p[0]) * np.linspace(0, 1, 200)[:, None]; uu = np.linspace(0, 1, 200); c = np.stack([np.interp(t, uu, C[:, i]) for i in range(3)], 1); D = sk.unit(np.stack([np.interp(t, uu, np.gradient(C[:, i])) for i in range(3)], 1)); u = np.asarray(up, float); S = sk.unit(np.cross(D, u) + 1e-7); return c, D, S, np.cross(S, D)
        def body(t, a, fine):
            c, D, S, B = frame(t); ca, sa = np.cos(a), np.sin(a); rr = (np.abs(ca) ** sq + np.abs(sa) ** sq) ** (-1 / sq); tp = (1 + (taper - 1) * t) * (1 + bulge * np.sin(np.pi * t)); X, Y = (ca * rr * w / 2)[None] * tp[:, None], (sa * rr * h / 2)[None] * tp[:, None]; s = t[:, None] * L
            if fine:
                q = np.stack([X * 38 + seed, Y * 38, np.broadcast_to(s * 1.6, X.shape)], -1); g = fb(q, 1, 3, seed); q2 = np.stack([X * 9 + seed * 3, Y * 9, np.broadcast_to(s * .7, X.shape)], -1); g2 = fb(q2, 1, 3, seed + 4); ck = np.exp(-(g2 / .035) ** 2) * sst(.0, .35, fb(np.stack([X * 3, Y * 3, np.broadcast_to(s * 1.1, X.shape)], -1), 1, 2, seed + 9)); dh = grain * (.0045 * g + .010 * g2 - .016 * ck); k2 = 1 + dh / np.maximum(np.hypot(X, Y), 1e-3); e = rag * fb(np.stack([ca * 2, sa * 2, ca * 0 + seed], -1), 1.2, 3, seed)[None] * (np.exp(-s / .05) * -1 + np.exp(-(L - s) / .05)); X, Y = X * k2, Y * k2
                return c[:, None] + S[:, None] * X[..., None] + B[:, None] * Y[..., None] + D[:, None] * e[..., None], g, g2, ck
            return c[:, None] + S[:, None] * X[..., None] + B[:, None] * Y[..., None]
        a = np.linspace(0, TAU, n, endpoint=False) + .01; t = np.linspace(0, 1, m); P, g, g2, ck = body(t, a, True); cen = P[[0, -1]].mean(1); V = P.reshape(-1, 3); I = ig.quads(m, n); wrap = np.array([[i * n + n - 1, (i + 1) * n + n - 1, (i + 1) * n, i * n] for i in range(m - 1)]); I = np.concatenate([I, wrap]); caps = []; Vc = [V]; b = len(V); rgb = np.asarray(col, float) * bright * (1 + tone * (R.random() - .5)); cc = rgb[None, None] * (1 + .55 * g[..., None] + .35 * g2[..., None]) * (1 - .72 * ck[..., None]); N = sk.unit(np.cross(np.gradient(P, axis=1), np.gradient(P, axis=0))); N = N if (N * (P - P.mean(1, keepdims=True))).sum() > 0 else -N; top = sst(.1, .9, N[..., 2] + .3 * g2); cc = lerp(cc, GREY * bright * (1 + .5 * g[..., None]), (grey * (.35 + .65 * top))[..., None])
        if moss: q = fb(P, 1.7, 4, seed + 20); mk = moss * sst(.05, .45, q + .45 * N[..., 2] - .1); cc = lerp(cc, np.array([.075, .105, .032]) * (1 + .6 * fb(P, 14, 3, 5))[..., None], np.clip(mk, 0, 1)[..., None])
        if wet is not None: q = sst(wet + .25, wet - .1, P[..., 2] + .12 * g2); cc = lerp(cc, np.array([.040, .046, .026]), (.75 * q)[..., None])
        C_ = [cc.reshape(-1, 3)]
        for e, i0 in ((0, 0), (1, (m - 1) * n)):      # end grain
            rings = 9; prev = np.arange(n) + i0
            for j in range(1, rings): f = 1 - j / rings; Q = cen[e] + (P[0 if e == 0 else -1] - cen[e]) * f; d = .006 * np.sin(j * 2.2) - .010 * R.random(); D = frame(np.array([float(e)]))[1][0]; Q = Q + D * d * (1 if e else -1); Vc.append(Q); C_.append(np.repeat((rgb * (.62 + .35 * (j % 2)))[None], n, 0)); cur = np.arange(n) + b; b += n; q = np.stack([prev, np.roll(prev, -1), np.roll(cur, -1), cur], 1); caps.append(q if e else q[:, ::-1]); prev = cur
            Vc.append(cen[e][None]); C_.append((rgb * .5)[None]); q = np.stack([prev, np.roll(prev, -1), np.full(n, b), np.full(n, b)], 1); caps.append(q if e else q[:, ::-1]); b += 1
        V = np.concatenate(Vc); I = np.concatenate([I] + caps); T = np.concatenate([I[:, :3], I[:, [0, 2, 3]]]); T = T[(T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2])]; T = ig.outward(V, T); o = bk.grid(V, T, 'beam', mat); paint(o, np.clip(np.concatenate(C_), 0, 1)); k.hi.append(o)
        if low: ns, ml = lo; al = (np.arange(ns) + (.5 if ns == 4 else 0)) / ns * TAU; tl = np.linspace(0, 1, ml + 1); f = (2 ** .5 * .985 / (2 ** (1 / sq)) if ns == 4 else 1.04) * fat; Q = body(tl, al, False) if ns != 4 else None
        if low:
            if ns == 4: c, D, S, B = frame(tl); tp = (1 + (taper - 1) * tl) * (1 + bulge * np.sin(np.pi * tl)); f = (.99 if sq > 3 else .86) * fat; Q = np.stack([c + S * (x * w / 2 * f * tp)[:, None] + B * (y * h / 2 * f * tp)[:, None] for x, y in ((1, 1), (-1, 1), (-1, -1), (1, -1))], 1)
            else: c = Q.mean(1, keepdims=True); Q = c + (Q - c) * f
            I = [(i * ns + j, i * ns + (j + 1) % ns, (i + 1) * ns + (j + 1) % ns, (i + 1) * ns + j) for i in range(ml) for j in range(ns)] + [tuple(range(ns))[::-1], tuple(ml * ns + j for j in range(ns))]; V = Q.reshape(-1, 3); k.lo.add(V, ig.outward(V, I))
        return k
    def skin(k, P, mat, col, flip=None, lowP=None, thick=0.0):
        "a painted sheet from a grid of points (nu, nv, 3); lowP: its light twin's grid; thick: a closed slab"
        if thick: V, I = ig.skin(P, thick * np.ones(P.shape[:2])); col = np.concatenate([col.reshape(-1, 3)] * 2)
        else: V, I = P.reshape(-1, 3), ig.quads(*P.shape[:2], flip=bool(flip)); col = col.reshape(-1, 3)
        o = bk.grid(V, ig.outward(V, I) if thick else I, 'skin', mat); paint(o, np.clip(col, 0, 1)); k.hi.append(o)
        if lowP is not None:
            if thick: V, I = ig.skin(lowP, thick * np.ones(lowP.shape[:2])); k.lo.add(V, ig.outward(V, I))
            else: k.lo.add(lowP.reshape(-1, 3), ig.quads(*lowP.shape[:2], flip=bool(flip)))
        return k
    def lowbox(k, size, at, rot=(0, 0, 0), faces=None):
        w, d, h = [q / 2 for q in size]; M = Matrix.Translation(at) @ Euler(rot).to_matrix().to_4x4(); V = [tuple(M @ Vector((x * w, y * d, z * h))) for z in (-1, 1) for y in (-1, 1) for x in (-1, 1)]; I = [(4, 5, 7, 6), (0, 1, 5, 4), (2, 6, 7, 3), (0, 4, 6, 2), (1, 3, 7, 5)]; k.lo.add(V, I); return k
    def lump(k, size, at, rot, mat, col, seed, rough=.12, res=.014, lowk=None, sq=5, shade=.35, moss=0.0, low=True):
        "a rounded block (a sod, a peat brick, a stone): superellipsoid with real roughness"
        r = res * (1.7 if PRE else 1); n = max(16, int(2.2 * sum(size) / r / 2)); m = max(10, n // 2); u = np.linspace(-np.pi / 2, np.pi / 2, m); v = np.linspace(0, TAU, n, endpoint=False); s = lambda x: np.sign(x) * np.abs(x) ** (2 / sq); U, V_ = np.meshgrid(u, v, indexing='ij'); X = np.stack([s(np.cos(U)) * s(np.cos(V_)), s(np.cos(U)) * s(np.sin(V_)), s(np.sin(U))], -1) * np.asarray(size) / 2; q = X + seed * 3.7; f = fb(q, 1 / max(.12, min(size)), 4, seed); f2 = fb(q, 9, 4, seed + 1); f3 = fb(q, 34, 3, seed + 2); X = X * (1 + rough * f[..., None] * .8 + rough * .35 * f2[..., None] + rough * .12 * f3[..., None]); M = np.array(Euler(rot).to_matrix()); W = X @ M.T + np.asarray(at); I = ig.quads(m, n); wrap = np.array([[i * n + n - 1, (i + 1) * n + n - 1, (i + 1) * n, i * n] for i in range(m - 1)]); I = ig.outward(W.reshape(-1, 3), np.concatenate([I, wrap])); c = np.asarray(col, float) * (1 + shade * (np.random.default_rng(seed).random() - .5) * 1.6) * (1 + .55 * f2 + .45 * f3)[..., None]
        if moss: c = lerp(c, np.array([.085, .115, .035]) * (1 + .5 * f3)[..., None], np.clip(moss * sst(.1, .7, X[..., 2] / size[2] * 2 + f2 * .8), 0, 1)[..., None])
        o = bk.grid(W.reshape(-1, 3), I, 'lump', mat); paint(o, np.clip(c, 0, 1).reshape(-1, 3)); k.hi.append(o)
        if low == 'own': k.lo.add(*bk.mesh_arrays(bk.low_from([o], 28, voxel=min(size) / 8)))
        elif low: k.lowbox([x * .95 for x in size], at, rot)
        return k
    def tuft(k, at, mat, seed, n=5, h=.34, col=(.10, .13, .045), lean=(0, 0), w=.022):
        "blades of grass, the same thin spikes in the high and the light model"
        R = np.random.default_rng(seed)
        for i in range(n):
            a = R.uniform(0, TAU); b = R.uniform(.1, .45); H = h * R.uniform(.55, 1.15); d = np.array([math.cos(a) * b + lean[0], math.sin(a) * b + lean[1], 1]); d = d / np.linalg.norm(d); p = np.asarray(at) + [R.uniform(-.07, .07), R.uniform(-.07, .07), -.04]; s = np.array([-math.sin(a), math.cos(a), 0]) * w; o_ = np.array([math.cos(a), math.sin(a), 0]) * w; V = np.array([p - s, p + s, p + o_, p + d * H + np.array([0, 0, -.10 * H])]); I = [(0, 1, 3), (1, 2, 3), (2, 0, 3)]; I = ig.outward(V, I); o = bk.obj(V, I, mat=mat); c = np.asarray(col) * R.uniform(.7, 1.35); c = lerp(c, np.array([.22, .19, .09]), R.uniform(0, .6)); paint(o, np.array([c * .5, c * .5, c * .5, c * 1.3])); k.hi.append(o); k.lo.add(V, I)
        return k
    def bake(k, name, far=300, atlas=1024, cage=.05, **kw):
        hi = k.hi; by = {}; [by.setdefault(o.data.materials[0].name, []).append(o) for o in hi]; hi = [bk.join(v, n) if len(v) > 1 else v[0] for n, v in by.items()]; kw = dict(dict(crease=48, ground=True, ao_reach=.9, q=(80, 66, 70, 50)), **kw)
        ig.bake(name, hi, near=k.lo.make(), far=far, atlas=atlas, cage=cage, **kw); walls(name)
def wood_m(name='wood'): return stuff(name, 'eldergrove_dead_bark', .55, .02, .22, (.72, 1.35), .35)
def iron_m(): return stuff('iron', 'shared_rock_cliff', .35, .05, .35, (.7, 1.35), .30, bump=.0015)
def rusty(P, seed=1, k=.55):
    a = fb(P, 5, 4, seed); b = fb(P * [1, 1, .35], 14, 3, seed + 1); c = lerp(IRONC, RUST, sst(-.25, .3, a + .5 * b + (k - .5))[..., None]); return lerp(c, np.array([.21, .125, .065]), (.45 * sst(.25, .5, b))[..., None])

def turf_roof(K, m, tm, L, W, zr, ze, seed):
    "a gable of cut turves laid like shingles on a pole roof. L: length (x), W: half span (y), zr: the ridge's height, ze: the eaves'"
    R = np.random.default_rng(seed); r = .015 * (1.8 if PRE else 1); nu, nv = int(L / r), int(W * 1.18 / r); x = np.linspace(-L / 2, L / 2, nu); s = np.linspace(0, 1, nv); slope = (zr - ze) / W
    for sd in (-1, 1):
        def sh(x, s, fine):
            X, S_ = np.meshgrid(x, s, indexing='ij'); d = S_ * W; sag = -.10 * np.sin(np.pi * (X / L + .5)) * (1 - .4 * S_) - .05 * np.sin(np.pi * S_); y = sd * d; z = zr - slope * d + sag; X = X + .06 * np.sin(y * 3 + seed) * np.abs(X / L * 2) ** 3; hh = 0 * X; c = None
            if fine:
                row = np.floor(S_ * 4.6); fr = S_ * 4.6 - row; xx = X / .48 + .5 * (row % 2) + .3 * fb(np.stack([X, y, X * 0], -1), 1.5, 2, seed); cid = np.floor(xx); fx = np.abs(xx - cid - .5) * 2; h1 = np.random.default_rng(seed + 3).random((40, 60)); g = h1[(row.astype(int) + 8) % 40, (cid.astype(int) + 30) % 60]; q = np.stack([X, y, X * 0], -1); f = fb(q, 7, 4, seed); f2 = fb(q, 40, 3, seed + 2); e = np.maximum(sst(.86, 1.0, fx + .10 * f), sst(.90, 1.0, fr + .10 * f)); hh = .075 * fr + (g - .5) * .035 + .040 * f + .022 * f2 - .075 * e; gr = np.array([.100, .135, .046]) * (1 + .5 * (g - .5))[..., None]; dry = sst(-.2, .3, fb(q, 1.6, 4, seed + 5) + (g - .5) * .5); c = lerp(gr, np.array([.215, .180, .085]), (.75 * dry)[..., None]); c = c * (1 + .75 * f2 + .45 * f)[..., None]; c = lerp(c, np.array([.050, .034, .022]), (.85 * e)[..., None]); c = lerp(c, np.array([.15, .17, .10]), (.6 * sst(.25, .4, fb(q, 3.2, 3, seed + 8)))[..., None])
            up = np.array([0, sd * slope, 1]) / math.hypot(slope, 1); return np.stack([X, y, z], -1) + up * hh[..., None], c
        P, c = sh(x, s, True); Pl, _ = sh(np.linspace(-L / 2, L / 2, 6), np.array([0, .33, .66, 1.]), False); K.skin(P, tm, c, lowP=Pl + [0, 0, .035], thick=.17)
        for i in range(6): xx = -L / 2 + .2 + i * (L - .4) / 5; K.beam([(xx, sd * .1, zr - .24), (xx, sd * (W + .16), ze - .24 - slope * .16)], .10, .10, m, seed * 7 + i, 2, lo=(4, 1))
        for i in range(15): t = R.random(); xx = R.uniform(-L / 2, L / 2) if i % 3 else R.choice([-1, 1]) * L / 2; e = 1.0 if i % 3 else t; K.tuft((xx, sd * W * e, zr - slope * W * e + .03), tm, seed * 50 + i + (sd + 1) * 20, 4, .30, lean=(0, sd * .35))
    for i in range(9): K.tuft((R.uniform(-L / 2, L / 2), R.uniform(-.1, .1), zr + .02), tm, seed * 90 + i, 5, .36)
    K.beam([(-L / 2 - .2, 0, zr - .16), (0, .02, zr - .27), (L / 2 + .2, 0, zr - .15)], .14, .14, m, seed + 77, 2, lo=(5, 2))

def boghuts():
    bk.start(51); wm = wood_m(); tm = stuff('turf', 'bogmire_bank_grass', .7, .02, .30, (.65, 1.45), .2); pm = stuff('peat', 'thorn_moss_ground', .5, .02, .25, (.75, 1.3), .5); im = iron_m(); K = Kit(); R = np.random.default_rng(3)
    def hut(cx, cy, r, sd):
        n0, l0 = len(K.hi), len(K.lo.P); H = 1.62
        def wall(a, b, z0, z1, seed, cut=None):      # split logs, one on another; the light wall is one flat slab
            a, b = np.asarray(a, float), np.asarray(b, float); n = 8; dz = (z1 - z0) / n
            for i in range(n): j = R.uniform(.02, .16, 2); d = (b - a) / np.linalg.norm(b - a); K.beam([(*(a - d * j[0]), z0 + (i + .5) * dz), (*((a + b) / 2 + R.uniform(-.012, .012, 2)), z0 + (i + .5) * dz + R.uniform(-.01, .01)), (*(b + d * j[1]), z0 + (i + .5) * dz)], .21, dz * 1.10, wm, seed * 31 + i, 3, low=False, wet=.05, moss=.35 if i < 5 else .15, grey=.6)
            c = (a + b) / 2; L = np.linalg.norm(b - a) + .06; K.lowbox((L, .17, z1 - z0 + .02), (c[0], c[1], (z0 + z1) / 2), (0, 0, math.atan2(b[1] - a[1], b[0] - a[0])))
        wall((-1.7, 1.5), (1.7, 1.5), -.35, H, sd + 1); wall((-1.7, -1.5), (-1.7, 1.5), -.35, H, sd + 2); wall((1.7, -1.5), (1.7, 1.5), -.35, H, sd + 3); wall((-1.7, -1.5), (-.56, -1.5), -.35, H, sd + 4); wall((.56, -1.5), (1.7, -1.5), -.35, H, sd + 5)
        for x in (-.55, .55): K.beam([(x, -1.53, -.4), (x * .98, -1.52, H + .02)], .17, .22, wm, sd * 5 + int(x * 10), 6, up=(0, 1, 0), wet=.1, moss=.3)
        K.beam([(-.85, -1.55, H - .02), (0, -1.55, H + .03), (.85, -1.55, H - .04)], .20, .19, wm, sd + 8, 6, moss=.4, lo=(4, 2))
        for sx in (-1, 1):      # the gables: upright boards under the ridge
            for i in range(11): y = -1.38 + i * .276; zt = 2.52 - abs(y) * .64; K.beam([(sx * 1.72, y, H - .15), (sx * (1.72 + R.uniform(-.015, .015)), y + R.uniform(-.02, .02), zt + R.uniform(-.05, .02))], .26, .045, wm, sd * 9 + i + sx, 8, up=(sx, 0, 0), low=False, grey=.75, bright=1.1)
            V = [(sx * (1.72 + t), y, z) for t in (.03, -.05) for y, z in ((-1.52, H - .1), (1.52, H - .1), (1.52, 1.55), (0, 2.52), (-1.52, 1.55))]; I = [(0, 1, 2, 3, 4), (9, 8, 7, 6, 5)]; K.lo.add(V, [q[::sx] for q in I])
        turf_roof(K, wm, tm, 4.1, 1.88, 2.66, 1.50, sd)
        for i in range(17):      # turves banked against the back and the sides
            s = i / 16; q = [(-1.98, -1.2 + s * 9.0), (0, 0)][0]; per = s * 8.6; x, y = (-1.98, -1.3 + per) if per < 2.9 else (-1.9 + (per - 2.9), 1.80) if per < 6.0 else (1.98, 1.7 - (per - 6.0)); K.lump((.74, .70, .62 * R.uniform(.7, 1.25)), (x, y, .06), (R.uniform(-.15, .15), R.uniform(-.15, .15), R.uniform(0, 3)), pm, (.085, .066, .042), sd * 100 + i, .24, moss=1.25, res=.02, sq=2.8, low='own')
        T = Matrix.Translation((cx, cy, 0)) @ Matrix.Rotation(r, 4, 'Z'); M = np.array(T); [o.data.transform(T) for o in K.hi[n0:]]
        for i in range(l0, len(K.lo.P)): K.lo.P[i] = (K.lo.P[i] @ M[:3, :3].T + M[:3, 3]).astype(F)
    hut(-3, 0, .1, 1); hut(3.6, -1.2, -.25, 2)
    for k in range(4):      # cut peat, footed up to dry: bricks laid crosswise, course on course
        sx, sy, rz = -5 + k * 2.6, -4.2, .1 * k; c, s = math.cos(rz), math.sin(rz); n = 0
        for l in range(6):
            w = 1.62 - l * .17; h = .155; z = .06 + l * h; m = int(w / (.17 if l % 2 else .36)) 
            for i in range(m):
                for j in range(1 if l % 2 else 4):
                    if l == 5 and i % 3 == 2 and j % 2: continue
                    u = (i + .5) / m * w - w / 2; v = 0 if l % 2 else (j - 1.5) * .165; sz = (.155, .62, .145) if l % 2 else (.34, .155, .145); K.lump(sz, (sx + c * u - s * v, sy + s * u + c * v, z), (R.uniform(-.05, .05), R.uniform(-.05, .05), rz + R.uniform(-.09, .09)), pm, (.088, .058, .038), k * 1000 + n, .10, moss=.45 if l > 2 else .12, low=False, res=.016); n += 1
        for l in range(3): K.lowbox((1.60 - l * .34, .66 - .02 * l, .32), (sx, sy, .15 + l * .31), (0, 0, rz))
        for i in range(3): a = R.uniform(-1, 1); K.lump((.36, .17, .15), (sx + a, sy - .62 - .2 * R.random(), .07), (R.uniform(-.2, .2), 0, R.uniform(0, 3)), pm, (.088, .058, .038), k * 1000 + 900 + i, .10, moss=.4)
    K.beam([(1.20, -3.52, .12), (1.23, -3.40, .75), (1.17, -3.30, 1.42)], .045, .045, wm, 401, 2, lo=(4, 1), bright=1.3); K.beam([(1.05, -3.30, 1.42), (1.29, -3.30, 1.43)], .045, .045, wm, 402, 2, lo=(4, 1), bright=1.3)      # the slane, left standing
    x = np.linspace(-.10, .10, 40); z = np.linspace(-.16, .20, 60); X, Z = np.meshgrid(x, z, indexing='ij'); P = np.stack([1.20 + X, -3.53 + .25 * (Z - .2) + .02 * np.cos(X * 14), Z], -1); xl = np.array([-.1, .1]); XL, ZL = np.meshgrid(xl, np.array([-.16, .2]), indexing='ij'); K.skin(P, im, rusty(P, 4, .4), lowP=np.stack([1.20 + XL, -3.53 + .25 * (ZL - .2), ZL], -1), thick=.02)
    K.bake('boghuts', far=800, atlas=1024, cage=.075)

def bogbuoy():
    bk.start(52); wm, im = wood_m(), iron_m(); K = Kit(); R = np.random.default_rng(5); n = 20
    prof = [(1.02, -.62), (1.10, -.25), (1.12, .10), (1.08, .46)]      # a float of tarred staves, hooped with iron, decked with boards
    for i in range(n): a = i / n * TAU; K.beam([(math.cos(a) * r, math.sin(a) * r, z) for r, z in prof], .37, .10, wm, 10 + i, 6, up=(math.cos(a), math.sin(a), 0), low=False, wet=.05, moss=.5, grey=.35)
    la = np.arange(14) / 14 * TAU; K.lo.add(np.array([[(math.cos(a) * r, math.sin(a) * r, z) for a in la] for r, z in ((1.07, -.62), (1.16, 0), (1.13, .47))]).reshape(-1, 3), [(i * 14 + j, i * 14 + (j + 1) % 14, (i + 1) * 14 + (j + 1) % 14, (i + 1) * 14 + j) for i in range(2) for j in range(14)] + [tuple(28 + j for j in range(14))])
    def hoop(r, z, w=.075, t=.03, low=True, nl=14, mat=im, sd=1):
        a = np.linspace(0, TAU, 420); zz = np.linspace(-w / 2, w / 2, 14); A, Z = np.meshgrid(a, zz, indexing='ij'); rr = r + .006 * fb(np.stack([np.cos(A), np.sin(A), Z * 8], -1), 5, 3, sd); P = np.stack([np.cos(A) * rr, np.sin(A) * rr, z + Z], -1); AL, ZL = np.meshgrid(np.linspace(0, TAU, nl + 1), np.array([-w / 2, w / 2]), indexing='ij'); K.skin(P, mat, rusty(P, sd), lowP=np.stack([np.cos(AL) * r * 1.01, np.sin(AL) * r * 1.01, z + ZL], -1) if low else None, thick=t)
    hoop(1.16, .30, low=False, sd=2); hoop(1.165, -.05, low=False, sd=3); hoop(1.11, -.42, low=False, sd=4)
    for i in range(9): y = -.92 + i * .23; hw = math.sqrt(max(.02, 1.04 ** 2 - y * y)); K.beam([(-hw, y, .49), (0, y, .50 + R.uniform(-.01, .01)), (hw, y, .49)], .215, .07, wm, 60 + i, 7, low=False, moss=.45, grey=.7)
    legs = [(.72, 0), (-.36, -.62), (-.36, .62)]
    def bar(p, q, w, sd, lo=(4, 1), rnd=2):
        K.beam([p, q], w, w, im, sd, rnd, lo=lo, col=IRONC * 1.5, grey=0, rag=0, grain=.5, res=.010); o = K.hi[-1]; paint_over(o, sd)
    def paint_over(o, sd): P = bk.points(o).astype(float); c = rusty(P, sd); a = np.concatenate([c, np.ones((len(P), 1))], 1).astype(F); o.data.attributes['col'].data.foreach_set('color', a.ravel())
    for i, (x, y) in enumerate(legs): bar((x * 1.12, y * 1.12, .42), (x * .92, y * .92, 2.82), .095, 80 + i, (5, 1)); K.lump((.30, .30, .07), (x * 1.12, y * 1.12, .54), (0, 0, i), im, RUST, 90 + i, .05, low=False)
    for i in range(3):      # cross stays: one has rusted through and hangs
        (x0, y0), (x1, y1) = legs[i], legs[(i + 1) % 3]; bar((x0 * 1.08, y0 * 1.08, .85), (x1 * .98, y1 * .98, 2.2), .042, 100 + i); 
        if i != 1: bar((x1 * 1.08, y1 * 1.08, .85), (x0 * .98, y0 * .98, 2.2), .042, 110 + i)
        else: bar((x0 * .98, y0 * .98, 2.2), (x0 * .98 - .14, y0 * .98 + .04, 1.42), .042, 120)
    hoop(.70, 2.78, .06, .05, nl=12, sd=8); hoop(.80, 1.50, .05, .045, nl=12, sd=9)
    bar((-.68, 0, 2.70), (.70, 0, 2.70), .06, 130)
    a = np.linspace(0, TAU, 460); s = np.linspace(.02, 1, 130); A, S_ = np.meshgrid(a, s, indexing='ij'); seam = np.abs(((A / TAU * 8) % 1) - .5) * 2; rr = S_ * 1.0 * (1 + .03 * np.sin(A * 3 + 1) * S_); zz = 3.30 - .56 * S_ ** 1.15 + .02 * sst(.93, 1, seam) + .02 * fb(np.stack([np.cos(A) * S_, np.sin(A) * S_, S_ * 0], -1), 2, 3, 6) - .07 * sst(.8, 1, S_) * (np.sin(A * 2 + .5) > .93); P = np.stack([np.cos(A) * rr, np.sin(A) * rr, zz], -1); riv = np.exp(-(((S_ * 11) % 1 - .5) / .22) ** 2 - ((seam - .80) / .06) ** 2); P[..., 2] += .012 * riv
    AL, SL = np.meshgrid(np.linspace(0, TAU, 13), np.array([.02, .55, 1.]), indexing='ij'); K.skin(P, im, rusty(P, 11, .62) * (1 - .5 * sst(.95, .99, seam))[..., None], lowP=np.stack([np.cos(AL) * SL * 1.01, np.sin(AL) * SL * 1.01, 3.31 - .56 * SL ** 1.15], -1), thick=.035)
    a = np.linspace(0, TAU, 90, endpoint=False); b = np.linspace(0, TAU, 26, endpoint=False)      # the lifting ring
    rp = [(.10 * math.cos(t), 0, 3.40 + .10 * math.sin(t)) for t in np.linspace(-1.2, 4.3, 12)]; K.beam(rp, .035, .035, im, 140, 2, lo=(3, 5), up=(0, 1, 0), grain=.4, rag=0); paint_over(K.hi[-1], 7)
    for i in range(16): a = R.uniform(0, TAU); L = R.uniform(.25, .7); K.beam([(1.17 * math.cos(a), 1.17 * math.sin(a), .10), (1.22 * math.cos(a), 1.22 * math.sin(a), -.05), (1.23 * math.cos(a + .05), 1.23 * math.sin(a + .05), .05 - L)], .06, .016, wm, 150 + i, 2, col=(.075, .10, .035), grey=0, lo=(3, 1), low=i % 2 == 0, taper=.3, res=.012)      # weed
    K.bake('bogbuoy', far=300, atlas=768, cage=.05, ground=False)
def bogbell():
    bk.start(53); im = iron_m(); bm_ = stuff('bronze', 'shared_rock_cliff', .3, .05, .35, (.75, 1.3), .5, bump=.0012); K = Kit()
    pr = np.array([(.03, .33), (.12, .325), (.20, .29), (.225, .22), (.235, .08), (.26, -.08), (.31, -.19), (.40, -.285), (.42, -.30), (.40, -.305), (.33, -.24), (.25, -.10), (.20, .12), (.14, .24), (.03, .27)]); t = np.linspace(0, len(pr) - 1, 150); pq = np.stack([np.interp(t, range(len(pr)), pr[:, i]) for i in (0, 1)], 1); a = np.linspace(0, TAU, 330); A, Tt = np.meshgrid(a, t, indexing='ij'); r = pq[:, 0][None] * np.ones_like(A); z = pq[:, 1][None] * np.ones_like(A); out = Tt < 8; r = r + out * (.007 * np.exp(-((z - .17) / .012) ** 2) + .007 * np.exp(-((z - .13) / .008) ** 2) + .008 * np.exp(-((z + .17) / .010) ** 2)); P = np.stack([np.cos(A) * r, np.sin(A) * r, z], -1); f = fb(P, 7, 4, 3); f2 = fb(P * [1, 1, .25], 12, 3, 5); c = lerp(np.array([.215, .145, .072]), np.array([.120, .180, .150]), sst(-.1, .45, f + .4 * f2)[..., None]); c = c * (1 + .3 * f2)[..., None]; c = lerp(c, np.array([.035, .030, .025]), (~out)[..., None] * .8)
    il = [0, 1, 2, 3, 4.5, 5.5, 6.3, 7, 8, 10.5, 13]; AL, IL = np.meshgrid(np.linspace(0, TAU, 13), il, indexing='ij'); lr = np.interp(IL, range(len(pr)), pr[:, 0]) * 1.015; K.skin(P, bm_, c, flip=True, lowP=np.stack([np.cos(AL) * lr, np.sin(AL) * lr, np.interp(IL, range(len(pr)), pr[:, 1])], -1)); K.skin(P[:, :2] * [1, 1, 1], bm_, c[:, :2], flip=True)
    K.beam([(0, 0, .25), (.02, 0, -.10), (.0, 0, -.33)], .05, .05, im, 3, 2, col=IRONC * 1.6, grey=0, lo=(5, 1)); K.lump((.13, .13, .13), (0, 0, -.34), (0, 0, 0), im, IRONC * 1.6, 4, .05, sq=2.2); K.beam([(0, 0, .30), (0, 0, .52)], .06, .04, im, 5, 4, col=IRONC * 1.6, grey=0, lo=(4, 1))
    K.bake('bogbell', far=120, atlas=512, cage=.03, ground=False, ao_reach=.4)

def bogweir():
    "11 m along x, the water at z = 0: hazel stakes, withies woven through them; two eel baskets set on the front (-y); something long and pale caught on a stake"
    bk.start(54); wm = wood_m(); K = Kit(); R = np.random.default_rng(9); n = 21; xs = np.linspace(-5.5, 5.5, n); HZ = np.array([.20, .150, .095])
    tops = 1.0 + R.uniform(-.18, .30, n); lean = R.uniform(-.09, .09, (n, 2)); at = lambda i, z: np.array([xs[i] + lean[i, 0] * (z + .6), lean[i, 1] * (z + .6), z])
    for i in range(n): K.beam([at(i, -2.3), at(i, -.4) + [R.uniform(-.03, .03), R.uniform(-.03, .03), 0], at(i, tops[i])], .115, .115, wm, 10 + i, 2.3, col=HZ, taper=.72, lo=(4, 1), wet=.16, moss=.35, bright=1.1)
    zs = np.arange(-.62, .80, .062); hole = lambda x, z: (abs(x - 1.9) < .75 and z > .12 + .5 * abs(x - 1.9)) or (abs(x + 4.4) < .7 and z > .42)
    for j, z in enumerate(zs):      # each withy goes in front of one stake and behind the next; some are gone, some end loose
        run = []; sg = 1 if j % 2 else -1
        for i in range(n + 1):
            if i < n and not hole(xs[i], z) and R.random() > .018: run.append(i); continue
            if len(run) > 1:
                p = []; sag = R.uniform(.0, .05); 
                for q in run: b = at(q, z); p.append(b + [0, sg * (1 if q % 2 else -1) * .078, .018 * math.sin(q * 1.3 + j) - sag * .4])
                e = R.uniform(.05, .30); p = [p[0] + [-e, R.uniform(-.05, .05), R.uniform(-.06, .02)]] + p + [p[-1] + [e, R.uniform(-.08, .08), R.uniform(-.09, .02)]]; K.beam(p, .052, .050, wm, 100 + j * 7 + i, 2, col=HZ * R.uniform(.75, 1.25), low=False, res=.011, grey=.45, wet=.10, moss=.25, rag=.05, grain=.7)
            run = []
    # the light panel: a thick, gently waving sheet, open where the wattle has gone
    gone = lambda x, z: any(hole(x + d, z) for d in (-.42, 0, .42)); U = np.linspace(-5.62, 5.62, 34); Zl = np.array([-.66, -.2, .12, .42, .80]); wav = lambda x, z: .0 + .055 * np.sin((x + 5.5) / .55 * np.pi) * 0 + np.interp(x, xs, lean[:, 1] * (z + .6))
    for sd in (-1, 1):
        V = np.array([[(x, wav(x, z) + sd * .075, z + (0 if k < 4 else .03 * math.sin(x * 3))) for k, z in enumerate(Zl)] for x in U]); I = []
        for i in range(len(U) - 1):
            for j in range(4):
                if gone((U[i] + U[i + 1]) / 2, (Zl[j] + Zl[j + 1]) / 2): continue
                q = (i * 5 + j, (i + 1) * 5 + j, (i + 1) * 5 + j + 1, i * 5 + j + 1); I.append(q if sd < 0 else q[::-1])
        K.lo.add(V.reshape(-1, 3), I)
    V = np.array([[(x, wav(x, .8) + s * .075, .80 + .03 * math.sin(x * 3)) for s in (-1, 1)] for x in U]).reshape(-1, 3); K.lo.add(V, [(i * 2, i * 2 + 2, i * 2 + 3, i * 2 + 1) for i in range(len(U) - 1) if not gone((U[i] + U[i + 1]) / 2, .6)])
    for bx in (-2.5, 2.5):      # the eel baskets: ribs along, rings round, a narrowing mouth
        c0, d = np.array([bx, -.35, -.02]), np.array([.10, -1.62, -.30]); Lb = np.linalg.norm(d); D = d / Lb; S = sk.unit(np.cross(D, [0, 0, 1.])); B = np.cross(S, D); rad = lambda t: .42 * (1 - t) ** .75 * (1 - .15 * np.exp(-t * 14)) + .055
        for k in range(22): a = k / 22 * TAU; K.beam([c0 + d * t + (S * math.cos(a) + B * math.sin(a)) * rad(t) for t in np.linspace(0, 1, 9)], .030, .022, wm, 400 + k, 2, col=HZ, low=False, wet=-.1, res=.010, up=S * math.cos(a) + B * math.sin(a), grain=.6)
        for q in range(23): t = (q + .5) / 23; pts = [c0 + d * t + (S * math.cos(a) + B * math.sin(a)) * (rad(t) + .010 * math.sin(a * 11 + q * math.pi)) for a in np.linspace(0, TAU, 25)]; K.beam(pts, .034, .026, wm, 440 + q, 2, col=HZ * .9, low=False, wet=-.1, res=.011, up=D, grain=.6)
        tl = [0, .12, .45, .8, 1]; V = np.array([[c0 + d * t + (S * math.cos(a) + B * math.sin(a)) * (rad(t) + .012) for a in np.arange(9) / 9 * TAU] for t in tl]).reshape(-1, 3); I = [(i * 9 + j, i * 9 + (j + 1) % 9, (i + 1) * 9 + (j + 1) % 9, (i + 1) * 9 + j) for i in range(4) for j in range(9)] + [tuple(range(9))[::-1]]; K.lo.add(V, ig.outward(V, I))
    i = 13; b = at(i, tops[i]); E = [b + v for v in ((-.05, -.10, -.42), (-.03, -.10, -.12), (.0, -.05, .05), (.05, .06, .02), (.06, .10, -.30), (.02, .13, -.62), (.07, .12, -.88))]; K.beam(E, .085, .070, wm, 500, 2, col=(.36, .36, .31), grey=0, grain=.35, taper=.35, lo=(5, 5), rag=0, res=.008)
    K.bake('bogweir', far=330, atlas=896, cage=.09, ground=False, ao_reach=.5)

def bograft():
    "the sunk ferry: 3.2 wide (x), 5.2 long (y), its deck at z = .175; a rail down one side, an iron staple for the chain"
    bk.start(55); wm, im = wood_m(), iron_m(); K = Kit(); R = np.random.default_rng(4)
    for i, x in enumerate(np.linspace(-1.42, 1.42, 5)): K.beam([(x, -2.75, -.10), (x + R.uniform(-.03, .03), 0, -.12), (x, 2.7, -.10)], .42, .40, wm, 10 + i, 2, lo=(6, 1), wet=.02, moss=.4, col=OAK)
    n = 21
    for i in range(n):
        y = -2.5 + i * .25; 
        if i in (6, 14): continue
        a, b = (-1.66 + R.uniform(-.05, .05), 1.66 + R.uniform(-.05, .05)); b = b - (1.3 if i in (7, 15) else 0); t = R.uniform(-.03, .03); K.beam([(a, y, .14), ((a + b) / 2, y + t, .145), (b, y + t * 1.5, .14)], .235, .085, wm, 30 + i, 7, lo=(4, 1), moss=.55, grey=.75, bright=1.05, rag=.05, wet=None)
    for y in (-2.3, -.8, .8, 2.3): K.beam([(1.50, y, .10), (1.50 + R.uniform(-.04, .04), y, .98)], .13, .13, wm, 70 + int(y * 10), 5, lo=(4, 1), up=(0, 1, 0), moss=.3)
    K.beam([(1.50, -2.45, .92), (1.52, -.8, .94), (1.50, .75, .90)], .12, .09, wm, 80, 6, moss=.3, lo=(4, 1), grey=.8); K.beam([(1.48, .55, .86), (1.62, 1.6, .55), (1.75, 2.5, .28)], .12, .09, wm, 81, 6, moss=.3, lo=(4, 1), grey=.8)
    K.beam([(-1.5, -2.45, .22), (-1.5, -2.45, .50), (-1.1, -2.45, .50), (-1.1, -2.45, .22)], .06, .06, im, 90, 2, col=RUST, grey=0, lo=(4, 3), up=(0, 1, 0))
    K.bake('bograft', far=260, atlas=704, cage=.05, ground=False)
def bogpost():
    "a pile of bog oak, 4 m, its top worn to a crown; its foot in the mud"
    bk.start(56); wm = wood_m(); K = Kit(); K.beam([(0, 0, 0), (.05, .03, 1.3), (-.04, .02, 2.6), (.02, -.02, 4.0)], .30, .30, wm, 5, 2.4, taper=.80, lo=(7, 4), wet=None, moss=.25, rag=.16, grain=1.6, res=.010, grey=.6, bright=1.1)
    K.beam([(-.10, -.16, 3.35), (.13, .15, 3.42)], .09, .09, wm, 7, 2, lo=(4, 1)); K.bake('bogpost', far=36, atlas=512, cage=.04, ground=False, ao_reach=.4)
def bogwalk():
    "a length of the fallen walkway: 6 m along y, .95 wide"
    bk.start(57); wm = wood_m(); K = Kit(); R = np.random.default_rng(6)
    for x in (-.34, .34): K.beam([(x, -3.0, -.09), (x + .03, 0, -.12), (x, 3.0, -.08)], .13, .15, wm, 5 + int(x * 10), 6, lo=(4, 1), moss=.3)
    for i in range(23):
        if i in (5, 6, 13, 19): continue
        y = -2.9 + i * .264; K.beam([(-.52 + R.uniform(-.06, .06), y, 0), (.52 + R.uniform(-.06, .06), y + R.uniform(-.05, .05), R.uniform(-.015, .015))], .225, .05, wm, 20 + i, 7, moss=.5, grey=.8, bright=1.1, rag=.05)
    K.bake('bogwalk', far=60, atlas=512, cage=.04, ground=False, ao_reach=.4)
def bogchain():
    "one link, long way along x, .30 between the centres of its two bends"
    bk.start(58); im = iron_m(); K = Kit(); pts = []
    for i in range(33): a = i / 32 * TAU; pts.append((.10 * np.sign(math.cos(a)) * (abs(math.cos(a)) > .02) + .085 * math.cos(a), .085 * math.sin(a), 0))
    p = np.array(pts); K.beam(p, .055, .055, im, 3, 2, col=RUST, grey=0, rag=0, grain=.6, res=.006, lo=(4, 10), up=(0, 0, 1)); o = K.hi[-1]; P = bk.points(o).astype(float); o.data.attributes['col'].data.foreach_set('color', np.concatenate([rusty(P * 2.2, 5, .6), np.ones((len(P), 1))], 1).astype(F).ravel()); K.bake('bogchain', far=24, atlas=256, cage=.02, ground=False, ao_reach=.2)
def boglamp():
    "a dead lamp-pole, 3.9 m: a crooked bog-oak post, an iron arm forward (-y), a fire basket hung from it (the game's cold flame stands in it from 3.48 m up, .62 m out)"
    bk.start(59); wm, im = wood_m(), iron_m(); K = Kit(); R = np.random.default_rng(8)
    K.beam([(.02, .03, -.5), (.09, .02, .7), (-.06, -.05, 1.9), (.05, .02, 3.0), (0, 0, 3.92)], .25, .24, wm, 5, 2.5, taper=.62, lo=(6, 5), moss=.35, wet=.25, rag=.14, grain=1.8, res=.010, grey=.6, bright=1.15)
    def bar(p, w, sd, lo=(3, 1)):
        K.beam(p, w, w, im, sd, 2, col=IRONC * 1.5, grey=0, rag=0, grain=.5, res=.007, lo=lo); o = K.hi[-1]; P = bk.points(o).astype(float); o.data.attributes['col'].data.foreach_set('color', np.concatenate([rusty(P, sd, .45), np.ones((len(P), 1))], 1).astype(F).ravel())
    ZA = 3.72; bar([(0, .12, ZA - .02), (0, -.35, ZA), (0, -.62, ZA + .06), (0, -.70, ZA + .02)], .05, 11, (4, 2)); bar([(0, -.06, ZA - .52), (0, -.18, ZA - .22), (0, -.42, ZA - .01)], .035, 12, (3, 2))
    for z in (ZA - .03, ZA - .12):      # the strap round the post
        a = np.linspace(0, TAU, 90); w = np.linspace(-.025, .025, 7); A, Wd = np.meshgrid(a, w, indexing='ij'); P = np.stack([np.cos(A) * .105, np.sin(A) * .105, z + Wd], -1); K.skin(P, im, rusty(P, 3), thick=.012)
    cy, r = -.62, .155; zb, zt = 3.16, 3.52
    for k in range(6): a = k / 6 * TAU + .3; ca, sa = math.cos(a), math.sin(a); bar([(ca * .05, cy + sa * .05, zb), (ca * r, cy + sa * r, zb + .09), (ca * r * 1.05, cy + sa * r * 1.05, zt + .02), (ca * r * 1.25, cy + sa * r * 1.25, zt + .09)], .024, 20 + k, (3, 3))
    for z, q in ((zb + .10, r), (zt - .02, r * 1.06)): bar([(math.cos(a) * q, cy + math.sin(a) * q, z) for a in np.linspace(0, TAU, 19)], .022, 30 + int(z * 10), (3, 8))
    K.lump((.24, .24, .09), (0, cy, zb + .06), (0, 0, 0), im, (.05, .045, .045), 40, .2, sq=2.5, res=.008); bar([(0, cy - .02, ZA + .05), (0, cy, zt + .16)], .016, 41)
    for s in (-1, 1): bar([(0, cy, zt + .17), (s * r * 1.1, cy, zt + .02)], .014, 42 + s)
    K.bake('boglamp', far=130, atlas=512, cage=.035, ground=False, ao_reach=.5)

# ================================================================ stone: Mirrormere's pillars, the barrows' doors, the Heartwood's belfry and gate
SARSEN, LIME, RUBBLE = np.array([.265, .248, .218]), np.array([.255, .275, .262]), np.array([.158, .152, .143])
def stone_m(name='stone', photo='wilds_boulder_stone', size=1.1, amp=(.70, 1.34)): return stuff(name, photo, size, .04, .34, amp, .45, bump=.002)
def lichen(P, N, c, seed=1, k=.5, moss=.4, z0=None):
    "pale and rust lichen in patches, moss on what faces up, and (z0) green damp near the ground"
    a = fb(P, 2.6, 4, seed); b = fb(P, 11, 4, seed + 1); m = sst(.18, .32, a + .5 * b); c = lerp(c, np.array([.36, .36, .29]), (k * .75 * m)[..., None]); c = lerp(c, np.array([.30, .185, .065]), (k * .55 * sst(.22, .34, fb(P, 3.4, 4, seed + 5) + .4 * b))[..., None]); c = c * (1 - .30 * sst(.0, .5, fb(P * [1, 1, .22], 2.2, 4, seed + 7)))[..., None]
    g = moss * sst(.30, .85, N[..., 2] + .7 * fb(P, 1.8, 4, seed + 9)); 
    if z0 is not None: g = np.maximum(g, moss * sst(z0 + .5, z0 - .1, P[..., 2] + .5 * a) * sst(-.25, .3, a + .4 * b))
    return lerp(c, np.array([.082, .110, .034]) * (1 + .8 * fb(P, 20, 3, seed + 11))[..., None], np.clip(g, 0, .92)[..., None])
def rock(K, size, at, rot, mat, seed, col=SARSEN, sq=4, rough=.16, res=.014, k=.5, moss=.5, z0=0., low=True, strata=0.0, carve=None, cut=0, lt=None, wedge=0.0):
    "one dressed or natural stone: superellipsoid, flat breaks, pits, beds; painted in place"
    K.lump(size, at, rot, mat, col, seed, rough * .55, res, sq=sq, shade=0, low=False); o = K.hi[-1]; P, N = bk.points(o).astype(float), bk.normals(o).astype(float); R = np.random.default_rng(seed); c = np.repeat((np.asarray(col) * (1 + .34 * (R.random() - .5)) * (1 + np.array([.05, 0, -.05]) * R.uniform(-1, 1)))[None], len(P), 0); s = min(size); q = P + seed * 2.3
    ce = np.asarray(at, float); M = np.array(Euler(rot).to_matrix()); L = (P - ce) @ M
    for i in range(cut): a, e = R.uniform(0, TAU), R.uniform(-.5, .9); n = sk.unit(np.array([math.cos(a), math.sin(a), e])); d = np.abs(n) @ (np.asarray(size) / 2) * R.uniform(.62, .86); x = L @ n - d; L = L - n[None] * np.maximum(0, x)[:, None]
    P = L @ M.T + ce; f = fb(q, 1.6 / s ** .5, 4, seed); d1, d2, cid = sk.cells(q, 2.1 / s ** .6, seed); pit = sst(.35, .6, fb(q, 7, 3, seed + 3)); h = s * rough * (.30 * f) + .035 * s * (cid - .5) * sst(0, .1, d2 - d1) - .020 * pit + .006 * fb(q, 16, 3, seed + 4); h = h - .016 * np.exp(-((d2 - d1) / .03) ** 2) * sst(.05, .3, f)
    if strata: z = L[:, 2] / strata + .5 * fb(q, .9, 3, seed + 6); h = h + .016 * (np.random.default_rng(seed + 1).random(200)[(np.floor(z).astype(int) + 100) % 200] - .5) - .014 * np.exp(-(np.minimum(z - np.floor(z), 1 - z + np.floor(z)) / .07) ** 2)
    c = c * (1 + .30 * f + .22 * fb(q, 9, 4, seed + 8))[:, None] * (1 - .45 * pit)[:, None]
    P = P + N * h[:, None]; bk.move(o, P); N = bk.normals(o).astype(float); c = lichen(P, N, c, seed % 7 + 1, k, moss, z0)
    if carve is not None: g = carve(L) * sst(.35, .7, -(N @ M)[:, 1]); P = P - N * (.022 * g)[:, None]; bk.move(o, P); c = c * (1 - .62 * g)[:, None]
    o.data.attributes['col'].data.foreach_set('color', np.concatenate([np.clip(c, 0, 1), np.ones((len(P), 1))], 1).astype(F).ravel())
    if wedge: L = (bk.points(o).astype(float) - ce) @ M; L[:, 0] *= 1 + wedge * L[:, 2]; bk.move(o, L @ M.T + ce)
    if low: K.lo.add(*bk.mesh_arrays(bk.low_from([o], lt or (52 if max(size) > .9 else 32 if max(size) > .5 else 18), voxel=max(min(size) / 9, max(size) / 60))))      # (its own light twin: the breaks are in the outline)
    return K
def sheet_col(K, P, N, seed, col, mat, k=.4, moss=.4, z0=None, flip=False, lowP=None, wrap=False):
    f = fb(P, 1.3, 4, seed); c = np.asarray(col) * (1 + .28 * f + .20 * fb(P, 9, 4, seed + 2))[..., None]; return K.skin(P, mat, lichen(P, N, c, seed, k, moss, z0), flip=flip, lowP=lowP)

def merepillar():
    "4.4 m of a fluted column of pale lake stone, its head broken off; the lake's green on its foot"
    bk.start(61); m = stone_m('lake', 'shared_rock_cliff', .9); K = Kit(); H = 4.4; n, k = (300, 330) if PRE else (460, 640); th = np.linspace(0, TAU, n); top = lambda a: H - .34 - .34 * np.sin(a + .8) - .10 * np.sin(a * 3 + 2) - .05 * np.sin(a * 7); t = np.linspace(0, 1, k); A, T_ = np.meshgrid(th, t, indexing='ij'); Z = T_ * (top(A) + .03 * fb(np.stack([np.cos(A) * 4, np.sin(A) * 4, A * 0], -1), 1.5, 4, 3)); r0 = .505 - .075 * Z / H; Q = np.stack([np.cos(A) * r0, np.sin(A) * r0, Z], -1); u = (A / TAU * 16) % 1; wear = sst(-.1, .45, fb(Q, .9, 4, 2)); r = r0 - .040 * np.sqrt(np.clip(1 - ((u - .5) / .42) ** 2, 0, 1)) * (1 - .75 * wear) - .022 * wear
    jo = np.array([1.05, 2.02, 3.1]); dj = np.abs(Z[..., None] - jo).min(-1); r = r - .020 * np.exp(-(dj / .018) ** 2) - .07 * sst(.05, .4, fb(Q, 2.6, 4, 7)) * sst(.22, 0, dj) - .06 * sst(.22, .5, fb(Q, 1.4, 4, 9)) + .010 * fb(Q, 6, 4, 5) - .03 * sst(.35, 0, top(A) - Z) * (1 + fb(Q, 5, 3, 1)); r[-1] = r[0]; P = np.stack([np.cos(A) * r, np.sin(A) * r, Z], -1); N = np.stack([np.cos(A), np.sin(A), A * 0], -1); c = LIME * (1 + .25 * fb(Q, 1.1, 4, 3) + .22 * fb(Q, 8, 4, 4))[..., None]; c = c * (1 - .40 * sst(-.1, .5, fb(Q * [1, 1, .16], 3, 4, 6)))[..., None] * (1 - .5 * np.exp(-(dj / .02) ** 2))[..., None]; c = lichen(P, N, c, 4, .35, .0); wet = sst(.9, -.4, (H - Z) * 0 + fb(Q, 1.2, 4, 8) + (Z - 1.2)); c = lerp(c, np.array([.055, .085, .050]), (.70 * wet)[..., None]); c = lerp(c, np.array([.10, .125, .05]), (.6 * sst(.15, .45, fb(Q, 2.2, 4, 12) + .10))[..., None] * .7)
    la = np.linspace(0, TAU, 13); lt = np.array([0, .24, .5, .76, 1.]); AL, TL = np.meshgrid(la, lt, indexing='ij'); ZL = TL * top(AL); rl = .490 - .075 * ZL / H - .02 * (TL == 1); K.skin(P, m, c, flip=False, lowP=np.stack([np.cos(AL) * rl, np.sin(AL) * rl, ZL], -1))
    s = np.linspace(1, 0.004, 60); E = P[:, -1]; ce = np.array([.03, .0, H - .52]); D = ce + (E[:, None] - ce) * s[None, :, None]; D[..., 2] = E[:, 2][:, None] * s[None] + ce[2] * (1 - s[None]) + .07 * fb(D, 4, 4, 3) * sst(1, .9, s)[None] - .05 * np.sin(s * np.pi)[None]; c2 = LIME * 1.12 * (1 + .3 * fb(D, 7, 4, 2))[..., None]; c2 = lichen(D, D * 0 + [0, 0, 1.], c2, 6, .3, .45); el = np.stack([np.cos(la) * .40, np.sin(la) * .40, top(la)], -1); lowE = np.stack([el, np.repeat(ce[None], 13, 0)], 1); K.skin(D, m, c2, lowP=lowE)
    K.bake('merepillar', far=70, atlas=768, cage=.05, ground=False, ao_reach=.4)
def merecapital():
    bk.start(62); m = stone_m('lake', 'shared_rock_cliff', .9); K = Kit(); rock(K, (1.02, 1.02, .27), (0, 0, .24), (0, 0, 0), m, 5, LIME * 1.05, sq=9, rough=.10, k=.3, moss=.4, z0=None, cut=2)
    n = 300; th = np.linspace(0, TAU, n); s = np.linspace(0, 1, 120); A, S_ = np.meshgrid(th, s, indexing='ij'); r = .40 + .13 * S_ ** 2.2 + .02 * np.exp(-((S_ - .12) / .03) ** 2) - .018 * np.exp(-((S_ - .20) / .02) ** 2); leaf = np.abs(((A / TAU * 16) % 1) - .5) * 2; r = r - .018 * leaf * sst(.25, .5, S_) * sst(1, .9, S_); Z = -.26 + .38 * S_; P = np.stack([np.cos(A) * r, np.sin(A) * r, Z], -1); P = P * (1 + .02 * fb(P, 5, 4, 3))[..., None]; N = np.stack([np.cos(A), np.sin(A), 0 * A], -1); AL, SL = np.meshgrid(np.linspace(0, TAU, 11), np.array([0, .5, 1]), indexing='ij'); rl = .40 + .13 * SL ** 2.2; sheet_col(K, P, N, 3, LIME, m, lowP=np.stack([np.cos(AL) * rl, np.sin(AL) * rl, -.26 + .38 * SL], -1)); D = P[:, 0][:, None] * np.linspace(1, .01, 40)[None, :, None]; D[..., 2] = -.26 + .02 * fb(D, 6, 3, 2); sheet_col(K, D, D * 0 - [0, 0, 1.], 4, LIME, m, flip=True, lowP=np.stack([np.stack([np.cos(AL[:, 0]) * .40, np.sin(AL[:, 0]) * .40, 0 * AL[:, 0] - .26], -1), np.repeat([[0, 0, -.26]], 11, 0)], 1))
    K.bake('merecapital', far=60, atlas=512, cage=.05, ground=False, ao_reach=.4)

def barrowdoor():
    "a barrow's stone door, its mouth to the front (-y): two uprights, a great lintel with its old notches, a closing slab, kerbs that run back into the mound"
    bk.start(63); m = stone_m(); K = Kit(); R = np.random.default_rng(4); C = np.array([.52, .485, .42])
    def notches(L):
        g = np.zeros(len(L)); 
        for s in (-1, 1):
            for i in range(6): x = s * (.62 + i * .185) + .02 * math.sin(i * 7 + s); ln = np.exp(-((L[:, 0] - x - .10 * L[:, 2] * math.sin(i * 3 + s)) / .013) ** 2) * sst(.13 + .02 * math.sin(i * 5), .10, np.abs(L[:, 2] - .02)); g = np.maximum(g, ln); zz = .05 * math.sin(i * 2.3 + s * 2); g = np.maximum(g, np.exp(-((L[:, 2] - zz - .5 * (L[:, 0] - x)) / .012) ** 2) * sst(.055, .04, np.abs(L[:, 0] - x)) * (i % 2 == 0))
        return g
    def rings(L):      # rings pecked round a hollow, as the old people cut them on such slabs
        g = np.zeros(len(L))
        for cx, cz, n in ((-.02, .52, 4), (.26, .18, 2), (-.30, .20, 2)): r = np.hypot(L[:, 0] - cx, L[:, 2] - cz); g = np.maximum(g, sst(.035, .02, r)); [g.__setitem__(slice(None), np.maximum(g, np.exp(-((r - .062 * (i + 1)) / .011) ** 2))) for i in range(n)]
        return g
    rock(K, (.86, .84, 2.60), (-1.02, -.10, .10), (.02, .05, .05), m, 1, C, sq=4.5, rough=.20, z0=.0, cut=3, moss=.45); rock(K, (.80, .88, 2.56), (1.04, -.08, .08), (-.02, -.05, -.08), m, 2, C, sq=4.5, rough=.20, z0=.0, cut=3, moss=.45)
    rock(K, (3.66, 1.24, .44), (0, -.06, 1.42), (.015, .012, .01), m, 3, C * 1.06, sq=6, rough=.16, z0=None, carve=notches, moss=.75, cut=3, strata=.16)
    rock(K, (1.36, .26, 2.30), (.03, .22, .12), (-.05, .02, .03), m, 4, col=C * .85, sq=6, rough=.16, z0=.1, carve=rings, moss=.35, cut=2)
    for i, (x, y, h, w) in enumerate([(-1.78, .20, 1.25, .66), (1.78, .22, 1.15, .70), (-2.05, .62, .85, .55), (2.05, .66, .80, .6)]): rock(K, (w, .52, h + 1.3), (x, y, h / 2 - .65), (R.uniform(-.08, .08), -.08 * np.sign(x), R.uniform(-.3, .3) + .5 * np.sign(x)), m, 10 + i, C, sq=3.6, rough=.22, z0=.05, cut=3)
    rock(K, (1.55, .60, .46), (.0, -.60, -.14), (.03, 0, .04), m, 20, C, sq=5, rough=.18, z0=None, moss=.5, cut=2)
    for i in range(6): rock(K, (R.uniform(.25, .45), R.uniform(.22, .36), R.uniform(.16, .28)), (R.uniform(-1.9, 1.9), -.78 - .25 * R.random(), -.10), (R.uniform(-.3, .3), R.uniform(-.3, .3), R.uniform(0, 3)), m, 30 + i, C, sq=3, rough=.25, z0=None, cut=3)
    K.bake('barrowdoor', far=130, atlas=896, cage=.085, det=('shared_rock_cliff', .8), ao_reach=.9)

def masonry(K, m, p, q, t, hh, step, seed, hs=.40, ws=(.45, .95), col=RUBBLE, z0=-.2, res=.032):
    "a wall from p to q (its middle line), t thick; hh: its height over each `step` metres; real courses, broken off where the wall ends; high stones only"
    R = np.random.default_rng(seed); p, q = np.asarray(p, float), np.asarray(q, float); L = np.linalg.norm(q - p); d = (q - p) / L; yaw = math.atan2(d[1], d[0]); z, c = z0, 0
    while z < max(hh) + .1:
        h = hs * R.uniform(.8, 1.2); on = [z + h * .45 < x for x in hh]; i = 0
        while i < len(hh):
            if not on[i]: i += 1; continue
            j = i
            while j + 1 < len(hh) and on[j + 1]: j += 1
            a0, a1 = i * step, (j + 1) * step; s = a0 - R.uniform(0, .5)
            while s < a1 - .05:
                w = R.uniform(*ws); a, b = max(s, a0), min(s + w, a1); s += w
                if b - a < .16: continue
                if a1 - b < .22: b = a1; s = a1
                xy = p + d * (a + b) / 2; jj = R.uniform(-.022, .022, 2); rock(K, (b - a - .018, t * R.uniform(.97, 1.04), h - .016), (xy[0] + jj[0], xy[1] + jj[1], z + h / 2), (R.uniform(-.012, .012), R.uniform(-.012, .012), yaw + R.uniform(-.018, .018)), m, seed * 1000 + c, col, sq=7, rough=.12, res=res, k=.55, moss=.65, z0=.3, low=False, cut=1 if R.random() < .4 else 0); c += 1
            i = j + 1
        z += h
def belfry():
    "the fallen belfry's stump, 7 m square, and its top lying the way it fell (toward -x). Game z = -y"
    bk.start(64); m = stone_m('rubble', 'shared_rock_cliff', 1.3, (.68, 1.34)); wm = wood_m(); K = Kit(); H = [7.5, 4.2, 6.1, 3.0]; tp = lambda s, i: H[s] * (.7 + .3 * abs(math.sin(i * 2.3 + s))) + (i % 2) * .5; off = 3.5; T = 1.12
    def G(x, z): return (x, -z)
    for s in range(4):
        P = lambda u: G(*[(u, -off), (off, u), (-u, off), (-off, -u)][s]); a, b = P(-3.0), P(4.2); hh = [tp(s, i) if not (s == 2 and i in (2, 3)) else .6 for i in range(6)]
        masonry(K, m, a, b, T, hh, 1.2, 3 + s, .46, (.55, 1.15), res=.050)
        # the light wall: six columns as high as its stones, with a face to each side and a stepped, broken head
        d = (np.array(b) - a) / 7.2; nrm = np.array([-d[1], d[0]])
        for i in range(6):
            u0, u1 = i * 1.2, (i + 1) * 1.2; z1 = hh[i]; k0 = [(*(np.array(a) + d * u + nrm * v), 0) for u in (u0, u1) for v in (-T / 2 * .99, T / 2 * .99)]; Z = lambda j, z: (k0[j][0], k0[j][1], z); mid = z1 + .02; g = np.random.default_rng(s * 10 + i); u = u0 + g.uniform(.35, .85); xy = np.array(a) + d * u + nrm * g.uniform(-.2, .2); w = g.uniform(.45, .85); hi_ = g.uniform(.28, .5); rock(K, (w, g.uniform(.5, .9), hi_), (xy[0], xy[1], z1 + .02 + hi_ * .45), (g.uniform(-.08, .08), g.uniform(-.08, .08), math.atan2(d[1], d[0]) + g.uniform(-.3, .3)), m, 7000 + s * 10 + i, RUBBLE, sq=6, rough=.18, res=.04, moss=.8, z0=None, cut=2, lt=26); V = [Z(0, -.3), Z(2, -.3), Z(2, z1 - .06), Z(0, z1 + .06), Z(1, -.3), Z(3, -.3), Z(3, z1 - .06), Z(1, z1 + .06)]; c = np.mean([V[2], V[3], V[6], V[7]], 0); c[2] = mid; V.append(tuple(c)); zl = hh[i - 1] if i else -9; zr = hh[i + 1] if i < 5 else -9; I = [(0, 1, 2, 3), (5, 4, 7, 6), (3, 2, 8), (2, 6, 8), (6, 7, 8), (7, 3, 8)]
            if zl < z1: I.append((0, 3, 7, 4))
            if zr < z1: I.append((1, 5, 6, 2))
            V_ = np.array(V); C = np.array([(k0[0][0] + k0[3][0]) / 2, (k0[0][1] + k0[3][1]) / 2, z1 / 2]); I = [q if np.dot(np.cross(V_[q[1]] - V_[q[0]], V_[q[2]] - V_[q[0]]), V_[list(q)].mean(0) - C) > 0 else q[::-1] for q in I]; K.lo.add(V_, I)
    R = np.random.default_rng(8)
    for k in range(6):      # what fell: pieces of wall still holding together, and loose stones
        d = 5.5 + k * 2.6; w, h, dd = 2.4 - k * .12, 1.2, 2.2; yaw, roll = [.5, .2, .7, .1, .6, .35][k], [.1, -.15, .05, .18, -.1, .12][k]; cy = [.5, -.4, .3, -.6, .45, -.1][k]; M = Matrix.Translation((-d * .98, cy, .45)) @ Euler((0, roll, yaw)).to_matrix().to_4x4(); n0 = len(K.hi); c = 0
        for l in range(3):
            x = -w / 2 + R.uniform(-.25, 0)
            while x < w / 2:
                ww = R.uniform(.5, 1.0); a_, b_ = max(x, -w / 2 - .05), min(x + ww, w / 2 + .05); x += ww
                if b_ - a_ < .18: continue
                for y0, y1 in ((-dd / 2, R.uniform(-.2, .25)), (None, dd / 2)):
                    y0 = yy if y0 is None else y0; yy = y1; rock(K, (b_ - a_ - .02, y1 - y0 - .02, .385), ((a_ + b_) / 2, (y0 + y1) / 2, -h / 2 + .2 + l * .4), (R.uniform(-.03, .03), R.uniform(-.03, .03), R.uniform(-.05, .05)), m, 8000 + k * 100 + c, RUBBLE, sq=7, rough=.16, res=.05, k=.6, moss=.8, z0=None, low=False, cut=2); c += 1
        for o in K.hi[n0:]: o.data.transform(M)
        K.lowbox((w * .97, dd * .97, h * .97), (-d * .98, cy, .45), (0, roll, yaw))
        for i in range(3): s = R.uniform(.35, .7); rock(K, (s * 1.3, s, s * .8), (-d + R.uniform(-1.4, 1.4), cy + R.choice([-1, 1]) * R.uniform(1.3, 1.9), s * .22), (R.uniform(-.4, .4), R.uniform(-.4, .4), R.uniform(0, 3)), m, 9000 + k * 10 + i, RUBBLE, sq=5, rough=.18, res=.04, moss=.7, z0=None, cut=2)
    for i, (a, b, w) in enumerate([((-2.3, 1.6, .1), (2.6, -2.2, 4.0), .34), ((1.8, 2.4, .1), (-1.6, -2.7, 3.1), .30), ((-1.2, 2.2, .15), (2.2, 1.0, .4), .32)]): K.beam([a, np.mean([a, b], 0) + [0, 0, -.12], b], w, w, wm, 700 + i, 6, lo=(4, 1), moss=.5, rag=.2, res=.022, grey=.5)
    K.bake('belfry', far=430, atlas=1152, cage=.20, det=('shared_rock_cliff', 1.1), ao_reach=2.2)
def hwgate():
    "the town gate: two piers 6 m apart, their moulded caps, the arch over them of ten great wedge stones"
    bk.start(65); m = stone_m('rubble', 'shared_rock_cliff', 1.3, (.68, 1.34)); K = Kit(); R = np.random.default_rng(6)
    for s in (-1, 1):
        c = 0
        for l in range(11):
            z = -.25 + l * .455; cut_ = [(-.74, .02), (.02, .74)] if l % 2 else [(-.74, -.24), (-.24, .28), (.28, .74)]
            for a, b in cut_:
                for e, f in ((-.74, .0), (.0, .74)): rock(K, (b - a - .015, f - e - .015, .44), (s * 3.0 + (a + b) / 2 + R.uniform(-.015, .015), (e + f) / 2 + R.uniform(-.015, .015), z + .22), (R.uniform(-.01, .01), R.uniform(-.01, .01), R.uniform(-.015, .015)), m, 100 * (s + 2) + c, RUBBLE, sq=7, rough=.12, res=.030, moss=.6, z0=.6, low=False, cut=int(R.random() < .5)); c += 1
        V = [(s * 3.0 + x * .735, y * .735, z) for z in (-.3, 1.6, 3.2, 4.74) for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; K.lo.add(V, ig.outward(np.array(V), [(i * 4 + j, i * 4 + (j + 1) % 4, i * 4 + 4 + (j + 1) % 4, i * 4 + 4 + j) for i in range(3) for j in range(4)])); rock(K, (1.80, 1.74, .30), (s * 3.0, 0, 4.86), (0, 0, 0), m, 300 + s, RUBBLE * 1.08, sq=8, rough=.12, res=.028, moss=.7, z0=None)
    for k in range(10):
        a = math.pi * k / 9; x, z = -math.cos(a) * 3.0, 5.0 + math.sin(a) * 2.6; rock(K, (1.03, 1.40, 1.02), (x, R.uniform(-.03, .03), z), (0, a - math.pi / 2, 0), m, 400 + k, RUBBLE * 1.04, wedge=.30, sq=7, rough=.13, res=.028, moss=.65, z0=None, low=False, cut=1, strata=None)
    Q = np.array([[(-math.cos(a) * (3.0 + v * .47) , y * .69, 5.0 + math.sin(a) * (2.6 + v * .47)) for v, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))] for a in np.linspace(-.05, math.pi + .05, 13)]); I = [(i * 4 + j, i * 4 + (j + 1) % 4, i * 4 + 4 + (j + 1) % 4, i * 4 + 4 + j) for i in range(12) for j in range(4)]; K.lo.add(Q.reshape(-1, 3), ig.outward(Q.reshape(-1, 3), I))
    for i in range(7): s = R.uniform(.3, .65); rock(K, (s * 1.3, s, s * .8), (R.choice([-1, 1]) * R.uniform(1.9, 4.6), R.uniform(-1.8, 1.8), s * .18), (R.uniform(-.4, .4), R.uniform(-.4, .4), R.uniform(0, 3)), m, 500 + i, RUBBLE, sq=5, rough=.18, res=.03, moss=.7, z0=None, cut=2)
    K.bake('hwgate', far=170, atlas=896, cage=.10, det=('shared_rock_cliff', 1.1), ao_reach=1.4)

# ================================================================ Home Isle: the Sky Garden's moon pavilion and benches, the Lantern Mesa beacon
MARBLE = np.array([.47, .45, .42])
def gilt(P, seed=1, wear=.4):
    a = fb(P, 2.2, 4, seed); b = fb(P, 13, 3, seed + 1); c = lerp(np.array([.74, .49, .18]), np.array([.46, .28, .095]), sst(-.2, .4, a)[..., None]); return lerp(c, np.array([.12, .195, .150]), (.8 * wear * sst(.10, .48, a + .55 * b))[..., None]) * (1 + .25 * b)[..., None]
def recol(o, c): o.data.attributes['col'].data.foreach_set('color', np.concatenate([np.clip(c, 0, 1), np.ones((len(c), 1))], 1).astype(F).ravel())
def turned(K, prof, at, mat, col, seed, sides=9, n=260, m=None, lows=None, flutes=0, lich=(.25, .25), z0=None, gold=False, carve=None):
    "a turned (lathe) piece: prof = [(r, z)...]; lows = which points of it the light one keeps"
    m = m or 26 * len(prof); n = int(n * (.6 if PRE else 1)); pr = np.array(prof, float); t = np.linspace(0, len(pr) - 1, m); r = np.interp(t, range(len(pr)), pr[:, 0]); z = np.interp(t, range(len(pr)), pr[:, 1]); a = np.linspace(0, TAU, n); A, Q = np.meshgrid(a, np.arange(m), indexing='ij'); rr, zz = r[Q], z[Q]; X = np.stack([np.cos(A) * rr, np.sin(A) * rr, zz], -1); q = X + seed * 3.1
    if flutes: u = (A / TAU * flutes) % 1; on = (Q > m * .30) & (Q < m * .72); rr = rr - .10 * rr * np.sqrt(np.clip(1 - ((u - .5) / .40) ** 2, 0, 1)) * sst(m * .30, m * .34, Q) * sst(m * .72, m * .68, Q)
    if carve is not None: rr = rr + carve(A, zz)
    rr = rr + .006 * fb(q, 3, 4, seed) - .010 * sst(.35, .6, fb(q, 4.5, 4, seed + 1)); P = np.stack([np.cos(A) * rr, np.sin(A) * rr, zz], -1) + np.asarray(at); N = np.stack([np.cos(A), np.sin(A), A * 0], -1); dz = np.gradient(z); dr = np.gradient(r); up = (-dr / np.maximum(np.hypot(dz, dr), 1e-6))[Q]; N[..., 2] = np.clip(up, -1, 1)
    c = gilt(P, seed) if gold else lichen(P, N, np.asarray(col) * (1 + .16 * fb(q, 2, 4, seed + 3) + .12 * fb(q, 12, 3, seed + 4))[..., None], seed % 5 + 1, *lich, z0); lows = lows or list(range(len(prof))); AL, IL = np.meshgrid(np.linspace(0, TAU, sides + 1), lows, indexing='ij'); rl = pr[IL, 0] * 1.03; return K.skin(P, mat, c, lowP=np.stack([np.cos(AL) * rl, np.sin(AL) * rl, pr[IL, 1]], -1) + np.asarray(at))

def moonpavilion():
    "the moon pavilion: dais 7 m wide (its top at .30), six slender fluted columns on r = 2.85, a gilded ring beam and twelve ribs; a bench inside. Game z = -y"
    bk.start(71); m = stone_m('marble', 'shared_rock_cliff', 1.0, (.84, 1.16)); gm = stuff('gilt', 'shared_rock_cliff', .3, .05, .35, (.8, 1.25), .55, bump=.001); K = Kit(); R = np.random.default_rng(3)
    a = np.linspace(0, TAU, 700 if not PRE else 420); s = np.linspace(0, 1, 420 if not PRE else 240); A, S_ = np.meshgrid(a, s, indexing='ij'); poly = lambda A: math.cos(math.pi / 12) / np.cos(A % (math.pi / 6) - math.pi / 12); rad = S_ * 3.5 * lerp(1, poly(A) * 1.03, sst(.55, .9, S_)); X, Y = np.cos(A) * rad, np.sin(A) * rad; q = np.stack([X, Y, X * 0], -1)
    ring = np.array([0, .62, 1.30, 1.98, 2.55, 3.62]); k = np.clip(np.searchsorted(ring, rad.ravel(), 'right').reshape(rad.shape) - 1, 0, 4); cnt = np.array([1, 6, 12, 18, 12])[k]; u = (A / TAU * cnt + .5 * (k % 2)) % 1; du = np.minimum(u, 1 - u) / cnt * TAU * np.maximum(rad, .05); du = np.where(cnt == 1, 9, du); dr = np.minimum(np.abs(rad - ring[k]) + (k == 0) * 9, np.abs(ring[np.minimum(k + 1, 5)] - rad)); j = np.minimum(du, dr); sid = (np.floor(A / TAU * cnt + .5 * (k % 2)).astype(int) % cnt + k * 31); g = np.random.default_rng(5).random((400, 3)); z = .300 - .030 * np.exp(-(j / .012) ** 2) + (g[sid, 0] - .5) * .014 + .006 * fb(q, 2.2, 4, 3) + .003 * fb(q, 11, 3, 4) - .05 * sst(.985, 1, S_)
    P = np.stack([X, Y, z], -1); c = MARBLE * (.72 + .30 * g[sid, 1])[..., None] * (1 + .2 * fb(q, 3, 4, 7))[..., None] * (1 - .6 * np.exp(-(j / .014) ** 2))[..., None]; c = lerp(c, np.array([.15, .16, .21]) * (1 + .2 * fb(q, 5, 3, 2))[..., None], ((k == 2) * .8)[..., None]); c = lichen(P, P * 0 + [0, 0, 1.], c, 3, .25, .0); c = lerp(c, np.array([.085, .115, .035]) * (1 + .7 * fb(q, 14, 3, 5))[..., None], (.8 * sst(.1, .5, fb(q, .8, 4, 11) + .35 * sst(2.3, 3.4, rad) - .15 + .25 * np.exp(-(j / .05) ** 2)))[..., None])
    AL, SL = np.meshgrid(np.linspace(0, TAU, 13), np.array([.002, .56, 1.]), indexing='ij'); rl = SL * 3.5 * np.where(SL > .9, 1.03, 1); K.skin(P, m, c, flip=True, lowP=np.stack([np.cos(AL) * rl, np.sin(AL) * rl, .30 + 0 * AL], -1))
    zz = np.linspace(-.35, .29, 70); A, Z = np.meshgrid(a, zz, indexing='ij'); r = 3.5 * 1.03 * poly(A) * (1 - .02 * sst(.10, .02, np.abs(Z - .02)) + .012 * sst(.12, .2, Z)); P = np.stack([np.cos(A) * r, np.sin(A) * r, Z], -1); u = (A / TAU * 24) % 1; f = np.exp(-(np.minimum(u, 1 - u) / .012) ** 2); P = P * (1 + (.004 * fb(P, 3, 4, 2) - .006 * f)[..., None] * [1, 1, 0]); c = MARBLE * .9 * (1 + .25 * fb(P, 2, 4, 8))[..., None] * (1 - .5 * f)[..., None]; c = lichen(P, np.stack([np.cos(A), np.sin(A), 0 * A], -1), c, 5, .4, .7, -.05); AL, ZL = np.meshgrid(np.linspace(0, TAU, 13), np.array([-.35, .30]), indexing='ij'); K.skin(P, m, c, lowP=np.stack([np.cos(AL) * 3.6, np.sin(AL) * 3.6, ZL], -1))
    for i in range(6):
        t = i / 6 * TAU + .26; at = (math.cos(t) * 2.85, -math.sin(t) * 2.85, .30); leaves = lambda A, z: .030 * np.maximum(0, np.cos(A * 8)) ** 2 * np.exp(-((z - 2.98) / .10) ** 2) + .026 * np.maximum(0, np.cos(A * 8 + np.pi)) ** 2 * np.exp(-((z - 3.09) / .07) ** 2)
        K.lump((.62, .62, .15), (at[0], at[1], .365), (0, 0, -t), m, MARBLE, 20 + i, .05, sq=9, moss=.35)
        turned(K, [(.27, .14), (.285, .18), (.265, .225), (.225, .24), (.235, .27), (.215, .30), (.180, .34), (.172, .8), (.160, 1.7), (.146, 2.78), (.165, 2.81), (.165, 2.85), (.148, 2.87), (.16, 2.95), (.20, 3.06), (.275, 3.15)], at, m, MARBLE, 30 + i, sides=8, lows=[0, 2, 6, 9, 12, 15], flutes=14, lich=(.22, .20), z0=.35 + .5 * R.random(), carve=leaves, m=460 if not PRE else 260)
        K.lump((.60, .60, .10), (at[0], at[1], 3.50), (0, 0, -t), m, MARBLE, 50 + i, .05, sq=9, moss=.5)
    def rod(path, w, seed, lo, up=(0, 0, 1), h=None, **k): K.beam(path, w, h or w, gm, seed, k.pop('sq', 2), grey=0, rag=0, grain=.25, res=.011, lo=lo, up=up, **k); recol(K.hi[-1], gilt(bk.points(K.hi[-1]).astype(float), seed % 9 + 1))
    a = np.linspace(0, TAU, 620); b = np.linspace(0, TAU, 60); A, B = np.meshgrid(a, b, indexing='ij'); sg = lambda x, p: np.sign(x) * np.abs(x) ** p; bead = .012 * np.maximum(0, np.cos(A * 72)) * np.exp(-((np.cos(B) - 1) / .25) ** 2); r = 3.05 + sg(np.cos(B), .55) * .125 + bead; z = 3.63 + sg(np.sin(B), .55) * .10; P = np.stack([np.cos(A) * r, np.sin(A) * r, z], -1); c = gilt(P, 4); AL, BL = np.meshgrid(np.linspace(0, TAU, 25), np.linspace(0, TAU, 5) + TAU / 8, indexing='ij'); rl, zl = 3.05 + np.sign(np.cos(BL)) * .128, 3.63 + np.sign(np.sin(BL)) * .10; K.skin(P, gm, c, flip=True, lowP=np.stack([np.cos(AL) * rl, np.sin(AL) * rl, zl], -1))
    for i in range(12):
        t = i / 12 * TAU; pts = [(math.cos(t) * 3.05 * math.cos(e), math.sin(t) * 3.05 * math.cos(e), 3.70 + 2.2 * math.sin(e)) for e in np.linspace(0, np.pi / 2 * .985, 9)]; rod(pts, .085, 100 + i, (3, 5), up=(math.cos(t), math.sin(t), .3), h=.12, sq=3)
        x, y = math.cos(t) * 3.05, math.sin(t) * 3.05; K.lump((.17, .17, .17), (x, y, 3.79), (0, 0, t), gm, (1, 1, 1), 130 + i, .03, sq=2, low=False); recol(K.hi[-1], gilt(bk.points(K.hi[-1]).astype(float), 5))
    for e, rr in ((.62, None), (1.12, None)): q = 3.05 * math.cos(e); rod([(math.cos(t) * q, math.sin(t) * q, 3.70 + 2.2 * math.sin(e)) for t in np.linspace(0, TAU, 37)], .05, 150 + int(e * 10), (3, 12))
    turned(K, [(.02, 5.80), (.16, 5.83), (.20, 5.90), (.12, 5.98), (.05, 6.02), (.075, 6.08), (.02, 6.14)], (0, 0, 0), gm, MARBLE, 9, sides=7, gold=True, lows=[0, 2, 3, 6])
    K.lump((1.62, .52, .11), (-.5, 1.3, .665), (0, 0, 0), m, MARBLE, 200, .05, sq=9, moss=.3); [K.lump((.17, .44, .34), (-.5 + s * .56, 1.3, .46), (0, 0, 0), m, MARBLE, 202 + s, .06, sq=6, moss=.2) for s in (-1, 1)]
    K.bake('moonpavilion', far=820, atlas=1152, cage=.055, ground=False, ao_reach=.8)
def gardenbench():
    "a stone bench 1.7 m long (x), its seat's top at .54"
    bk.start(72); m = stone_m('marble', 'shared_rock_cliff', .8, (.84, 1.16)); K = Kit()
    def seat(L): return np.exp(-((np.abs(L[:, 0]) - .74) / .010) ** 2) * (np.abs(L[:, 2]) < .05) + np.exp(-((L[:, 2] + .012) / .008) ** 2) * (np.abs(L[:, 0]) < .74)
    rock(K, (1.72, .52, .125), (0, 0, .478), (0, 0, 0), m, 4, MARBLE, sq=9, rough=.12, res=.009, k=.35, moss=.55, z0=None, carve=seat, lt=44)
    for s in (-1, 1):
        rock(K, (.30, .46, .11), (s * .60, 0, .375), (0, 0, 0), m, 5 + s, MARBLE, sq=7, rough=.10, res=.009, k=.3, moss=.2, z0=None); rock(K, (.15, .36, .36), (s * .60, 0, .18), (0, 0, 0), m, 8 + s, MARBLE * .96, sq=5, rough=.10, res=.009, k=.3, moss=.5, z0=.0); rock(K, (.26, .47, .12), (s * .60, 0, .0), (0, 0, .03 * s), m, 11 + s, MARBLE * .92, sq=7, rough=.12, res=.010, k=.3, moss=.8, z0=.1)
        for y in (-1, 1): K.beam([(s * .60 - .075, y * .19, .30), (s * .60 + .075, y * .19, .30)], .13, .13, m, 20 + s * 3 + y, 2, col=MARBLE, grey=0, grain=.15, rag=0, low=False, res=.008)
    K.bake('gardenbench', far=50, atlas=512, cage=.045, ao_reach=.4)
def mesabeacon():
    "the Lantern Mesa beacon's post: a stepped stone foot, a wrought post 6 m tall with its collars, four gilded claws that hold the star globe (its middle at 6.6 m, .55 m round)"
    bk.start(73); m = stone_m('rubble', 'shared_rock_cliff', 1.0, (.72, 1.3)); im = iron_m(); gm = stuff('gilt', 'shared_rock_cliff', .3, .05, .35, (.8, 1.25), .5, bump=.001); K = Kit(); R = np.random.default_rng(5)
    for i in range(8): a = i / 8 * TAU; rock(K, (.88, .72, .42), (math.cos(a) * .76, math.sin(a) * .76, -.02), (R.uniform(-.03, .03), R.uniform(-.03, .03), a + math.pi / 2), m, 10 + i, SARSEN, sq=6, rough=.16, z0=.05, moss=.75, cut=1, res=.012)
    rock(K, (.98, .98, .34), (0, 0, .24), (0, 0, .4), m, 30, SARSEN * 1.08, sq=6, rough=.13, z0=None, moss=.6, cut=2, res=.011); rock(K, (.62, .62, .24), (0, 0, .48), (0, 0, .4), m, 31, SARSEN * 1.12, sq=7, rough=.12, z0=None, moss=.35, cut=1, res=.010)
    tw = lambda A, z: .014 * np.cos(4 * A - z * 9) * sst(1.1, 1.25, z) * sst(4.55, 4.4, z) + .010 * np.cos(4 * A) * sst(4.6, 4.7, z)
    def iron(prof, seed, lows, sides=8, carve=None, mm=None): n0 = len(K.hi); turned(K, prof, (0, 0, 0), im, IRONC, seed, sides=sides, lows=lows, carve=carve, n=230, m=mm); o = K.hi[-1]; recol(o, rusty(bk.points(o).astype(float), seed, .34) * 1.25)
    iron([(.24, .57), (.25, .62), (.17, .70), (.135, .80), (.15, .86), (.13, .92), (.108, 1.05), (.100, 2.8), (.092, 4.5), (.085, 5.45), (.12, 5.52), (.13, 5.60), (.10, 5.68), (.16, 5.80), (.17, 5.86), (.05, 5.95)], 3, [0, 2, 6, 7, 8, 9, 11, 13, 15], carve=tw, mm=1100 if not PRE else 600)
    for z, r in ((1.12, .15), (2.82, .135), (4.52, .13)): t = [(r * .82, z - .055), (r, z - .04), (r * 1.06, z), (r, z + .04), (r * .82, z + .055)]; turned(K, t, (0, 0, 0), gm, MARBLE, int(z * 10), sides=8, gold=True, lows=[0, 2, 4], n=200, m=60)
    def claw(pts, w, seed, lo): K.beam(pts, w, w, gm, seed, 2.4, grey=0, rag=0, grain=.3, res=.007, lo=lo, taper=.45, up=(0, 0, 1)); recol(K.hi[-1], gilt(bk.points(K.hi[-1]).astype(float), seed, .3))
    for k in range(4): a = k / 4 * TAU; c, s = math.cos(a), math.sin(a); claw([(c * .05, s * .05, 5.78), (c * .34, s * .34, 5.86), (c * .62, s * .62, 6.18), (c * .69, s * .69, 6.58), (c * .58, s * .58, 6.98), (c * .42, s * .42, 7.22), (c * .47, s * .47, 7.33)], .080, 40 + k, (4, 6)); claw([(c * .60, s * .60, 6.16), (c * .74, s * .74, 6.06), (c * .80, s * .80, 6.18), (c * .74, s * .74, 6.25)], .045, 50 + k, (3, 3))
    for k in range(3): a = k / 3 * TAU + .5; c, s = math.cos(a), math.sin(a); K.beam([(c * .10, s * .10, 5.02), (c * .34, s * .34, 5.10), (c * .44, s * .44, 5.32), (c * .34, s * .34, 5.46), (c * .26, s * .26, 5.36)], .040, .040, im, 60 + k, 2, col=IRONC * 1.5, grey=0, rag=0, grain=.3, res=.008, lo=(3, 5)); recol(K.hi[-1], rusty(bk.points(K.hi[-1]).astype(float), 3, .3) * 1.2)
    K.bake('mesabeacon', far=170, atlas=768, cage=.045, ao_reach=.6, det=('shared_rock_cliff', .6))

# ================================================================ the Glass Desert: the buried caravan
def caravan():
    "a caravan wagon sunk to its arched roof (5.2 m along x, 2.5 m wide), another gone but for three hoops and a rag, a wheel, the draw pole, jars. The sand is at z = 0"
    bk.start(81); wm = wood_m(); cm = stuff('cloth', 'map_desert', .5, .1, .5, (.85, 1.15), .2, bump=.001); pm = stuff('clay', 'shared_rock_cliff', .4, .05, .35, (.85, 1.15), .4, bump=.001); im = iron_m(); K = Kit(); R = np.random.default_rng(3); BRD = np.array([.235, .135, .070]); PAINT = [np.array([.27, .070, .035]), np.array([.060, .185, .165])]
    n0, l0 = 0, 0; Hw, ze, zc, Lh = 1.25, .55, 1.80, 2.6; arc = lambda t: (math.sin(t * 1.48) * Hw / math.sin(1.48), ze + (zc - ze) * (math.cos(t * 1.48) - math.cos(1.48)) / (1 - math.cos(1.48))); nor = lambda t: sk.unit(np.array([0, (arc(t + .01)[1] - arc(t - .01)[1]) * -1, arc(t + .01)[0] - arc(t - .01)[0]]))
    n = 16
    for b in range(n):      # the roof's boards, laid along it
        t = -1 + (b + .5) * 2 / n; y, z = arc(t); up = nor(t); w = 2 * 1.48 / n * 1.32; gap = b in (4, 5); x0, x1 = (-.55 if gap else -Lh - R.uniform(.0, .10)), Lh + R.uniform(.0, .10)
        if b == 11: x1 -= .9
        K.beam([(x0, y, z), ((x0 + x1) / 2, y, z + R.uniform(-.01, .01)), (x1, y, z)], w * 1.02, .05, wm, 10 + b, 8, col=lerp(BRD, PAINT[1], .75 if b % 5 == 1 else .10), up=up, low=False, grey=.14, bright=1.05, rag=.07, res=.014)
    e = np.linspace(-1, 1, 9)
    def roof(xs, skip):
        for j in range(8):
            if j in skip: continue
            V = []; [V.extend([(x, arc(t)[0] + nor(t)[1] * d, arc(t)[1] + nor(t)[2] * d) for x in xs for t in (e[j], e[j + 1])]) for d in (.026, -.026)]; I = [(0, 2, 3, 1), (4, 5, 7, 6), (0, 1, 5, 4), (2, 6, 7, 3)] + ([(0, 4, 6, 2)] if j == 0 or j - 1 in skip else []) + ([(1, 3, 7, 5)] if j == 7 or j + 1 in skip else []); K.lo.add(np.array(V), ig.outward(np.array(V), I))
    roof((-Lh - .04, -.55), (2,)); roof((-.55, Lh - .85), ()); roof((Lh - .85, Lh + .04), (5,))
    for i, x in enumerate(np.linspace(-Lh + .12, Lh - .12, 6)): K.beam([(x, arc(t)[0] * .955, arc(t)[1] - .055) for t in np.linspace(-1, 1, 9)], .075, .06, wm, 40 + i, 6, up=(1, 0, 0), lo=(4, 6), col=OAK * 1.3, bright=1.2)
    for i, x in enumerate((-2.45, -1.55, -.2, 1.15, 2.40)): K.beam([(x + .02 * math.sin(i + tt * 3), arc(tt)[0] * 1.045, arc(tt)[1] + .052) for tt in np.linspace(-1, 1, 9)], .10, .055, wm, 45 + i, 7, up=(1, 0, 0), lo=(4, 8), col=lerp(BRD, PAINT[0], .7), bright=1.2, grey=.1)
    for sd in (-1, 1):      # what shows of the sides, and the eaves' rails
        for i in range(3): K.beam([(-Lh, sd * (Hw - .02 - .03 * i), ze - .10 - i * .23), (Lh, sd * (Hw - .02 - .03 * i), ze - .10 - i * .23)], .045, .225, wm, 50 + i + sd * 5, 8, col=lerp(BRD, PAINT[0], .5), low=False, bright=1.1, grey=.12, res=.016)
        K.lowbox((2 * Lh, .06, .72), (0, sd * (Hw - .04), ze - .32)); K.beam([(-Lh - .16, sd * (Hw + .05), ze + .02), (0, sd * (Hw + .05), ze - .01), (Lh + .16, sd * (Hw + .05), ze + .02)], .10, .13, wm, 60 + sd, 6, lo=(4, 2), col=PAINT[0], bright=1.3, grey=.1)
    for ex, op in ((Lh - .06, .30), (-Lh + .06, 0)):      # the ends: upright boards under the arch, a round window in one
        for i in range(10):
            y = -Hw + .13 + i * .248; t = math.asin(np.clip(y / Hw * math.sin(1.48), -1, 1)) / 1.48; zt = arc(t)[1] - .05; parts = [(-.45, zt)] if not op or abs(y) > op else [(-.45, 1.02 - math.sqrt(op * op - y * y)), (1.02 + math.sqrt(op * op - y * y), zt)]
            for a, b in parts:
                if b - a > .08: K.beam([(ex, y, a), (ex, y, b)], .24, .04, wm, 70 + i + int(ex * 10), 8, up=(1, 0, 0), col=lerp(BRD, PAINT[1], .35), low=False, bright=1.1, grey=.12, rag=.01)
        c = [(arc(t)[0] * .97, arc(t)[1] - .04) for t in np.linspace(-1, 1, 9)]; ring = [(math.sin(a) * op * .97, 1.02 + math.cos(a) * op * .97) for a in np.linspace(-np.pi, np.pi, 9)]
        for d in (.022, -.022):
            if op: V = [(ex + d, y, z) for y, z in c] + [(ex + d, y, z) for y, z in ring] + [(ex + d, -Hw * .97, -.45), (ex + d, Hw * .97, -.45), (ex + d, 0, -.45)]; I = [(j, j + 1, 9 + j + 1, 9 + j) for j in range(8)] + [(18, 0, 9), (8, 19, 17), (18, 9, 20), (17, 19, 20)]
            else: V = [(ex + d, y, z) for y, z in c] + [(ex + d, -Hw * .97, -.45), (ex + d, Hw * .97, -.45)]; I = [tuple(range(9)) + (10, 9)]
            V = np.array(V); f = [q if np.cross(V[q[1]] - V[q[0]], V[q[2]] - V[q[0]])[0] * d > 0 else q[::-1] for q in I]; K.lo.add(V, f)
        if op: K.beam([(ex + .02, math.sin(a) * (op + .03), 1.02 + math.cos(a) * (op + .03)) for a in np.linspace(0, TAU, 17)], .07, .08, wm, 90, 6, lo=(4, 8), up=(1, 0, 0), col=PAINT[0], bright=1.4, grey=.08)
    K.beam([(.9, .25, 1.70), (.9, .25, 2.12)], .15, .15, im, 95, 2, lo=(6, 1), col=RUST, grey=0, rag=.02); K.lump((.30, .30, .07), (.9, .25, 2.14), (.2, .1, 0), im, RUST, 96, .06, sq=2.4)      # its little stove pipe
    T = Matrix.Translation((.7, -.6, -.12)) @ Euler((.17, .075, .06)).to_matrix().to_4x4(); M = np.array(T); [o.data.transform(T) for o in K.hi]
    for i in range(len(K.lo.P)): K.lo.P[i] = (K.lo.P[i] @ M[:3, :3].T + M[:3, 3]).astype(F)
    def wheel(at, rot, r, seed):
        E_ = np.array(Euler(rot).to_matrix()); P_ = lambda x, y, z: np.asarray(at) + E_ @ np.array([x, y, z]); K.beam([P_(math.cos(a) * r, 0, math.sin(a) * r) for a in np.linspace(0, TAU, 25)], .085, .10, wm, seed, 6, up=E_ @ np.array([0, 1., 0]), lo=(4, 12), col=OAK * 1.6, bright=1.2, grey=.2, rag=0)
        for i in range(10):
            if i == 3: continue
            a = i / 10 * TAU; K.beam([P_(math.cos(a) * .10, 0, math.sin(a) * .10), P_(math.cos(a) * r, 0, math.sin(a) * r)], .05, .045, wm, seed + 1 + i, 2.4, lo=(3, 1), col=OAK * 1.6, bright=1.2, grey=.2)
        K.beam([P_(0, -.14, 0), P_(0, .14, 0)], .22, .22, wm, seed + 20, 2, lo=(6, 1), col=OAK * 1.4, bright=1.2)
    wheel((-1.35, -2.75, .12), (-.32, 0, .25), .78, 200)
    K.beam([(3.2, -.4, -.3), (4.0, -.25, .28), (4.75, -.1, .82)], .13, .13, wm, 230, 4, lo=(4, 2), col=OAK * 1.6, bright=1.2, grey=.2, taper=.8); K.beam([(4.45, -.75, .55), (4.52, .45, .68)], .09, .09, wm, 231, 3, lo=(4, 1), col=OAK * 1.6, bright=1.2, grey=.2)
    for k in range(3):      # the other wagon: three hoops out of the sand, a rag of its cover
        x = -3.3 + k * .95; y0 = 2.2 - k * .12; h = (1.15, 1.35, .95)[k]; K.beam([(x + .06 * math.sin(a * 2 + k) + .10 * k * math.sin(a), y0 + math.cos(a) * 1.0, -.25 + math.sin(a) * (h + .25)) for a in np.linspace(0, math.pi * (1 if k < 2 else .72), 11)], .06, .055, wm, 240 + k, 2.4, lo=(4, 8), col=OAK * 1.7, bright=1.2, grey=.2)
    nu, nv = 200, 260; a = np.linspace(.9, 2.55, nv); u = np.linspace(0, 1, nu); U, A_ = np.meshgrid(u, a, indexing='ij'); rag_ = lambda U, A_, fine: np.stack([-3.33 + .98 * U + .03 * np.sin(A_ * 3), 2.2 - .12 * U + np.cos(A_) * (1.04 - .10 * np.sin(U * np.pi)), -.25 + np.sin(A_) * (1.45 + .20 * U - .17 * np.sin(U * np.pi)) + (.018 * np.sin(A_ * 26 + 4 * U) * np.sin(U * np.pi) if fine else 0)], -1); P = rag_(U, A_, True); edge = .10 * fb(np.stack([U * 6, A_ * 3, U * 0], -1), 1, 3, 4); c = np.array([.40, .335, .235]) * (1 + .25 * fb(P, 2.5, 4, 3) + .12 * np.sin(A_ * 26 + 4 * U))[..., None]; c = lerp(c, PAINT[0] * 1.3, (.5 * (np.abs((A_ * 5) % 1 - .5) < .16))[..., None]); UL, AL = np.meshgrid(np.array([0, .5, 1.]), np.linspace(.9, 2.55, 8), indexing='ij'); K.skin(P, cm, c, lowP=rag_(UL, AL, False), thick=.02)
    for i, (x, y, s_, tl) in enumerate([(-2.6, -1.9, .62, (.5, .2)), (2.7, -2.7, .50, (-.35, .4)), (3.3, -2.2, .36, (1.2, .1))]):
        n1 = len(K.hi); l1 = len(K.lo.P); turned(K, [(.10, -.42), (.26, -.30), (.36, .0), (.33, .24), (.18, .42), (.13, .48), (.17, .56), (.15, .57), (.10, .50)], (0, 0, 0), pm, np.array([.30, .165, .095]), 300 + i, sides=8, lows=[0, 1, 2, 3, 4, 5, 6, 8], n=220, m=180, lich=(0, 0), carve=lambda A, z: .006 * np.sin(z * 60) * (np.abs(z - .12) < .10)); T = Matrix.Translation((x, y, .12)) @ Euler((*tl, i)).to_matrix().to_4x4() @ Matrix.Scale(s_ / .5, 4); K.hi[-1].data.transform(T); M = np.array(T); K.lo.P[-1] = (K.lo.P[-1] @ M[:3, :3].T + M[:3, 3]).astype(F)
    for o in K.hi:      # sand blown over everything that lies low or flat
        P, N = bk.points(o).astype(float), bk.normals(o).astype(float); k = np.maximum(sst(.42, .06, P[:, 2] + .16 * fb(P, 2.2, 4, 7)), .8 * sst(.55, .95, N[:, 2]) * sst(-.05, .35, fb(P, 1.3, 4, 9) + .15)); a = np.empty(len(P) * 4, F); at = o.data.attributes['col'].data; at.foreach_get('color', a); a = a.reshape(-1, 4); a[:, :3] = lerp(a[:, :3], np.array([.50, .265, .080])[None] * (1 + .3 * fb(P, 9, 3, 3))[:, None], (.9 * k)[:, None]); at.foreach_set('color', a.astype(F).ravel())
    K.bake('caravan', far=520, atlas=1024, cage=.06, ground=True, ao_reach=1.0)

if __name__ == '__main__':
    for p in [a for a in sys.argv[1:] if not a.startswith('--')]: globals()[p]()
