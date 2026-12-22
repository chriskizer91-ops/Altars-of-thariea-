"""The stones of the lands: boulders (five looks), shingle, sea stack, rock face, canyon wall, butte, crystals.
  python places/stones.py <granite|wet|frost|red|tan|crystal|shingle|seastack|rockface|canyonwall|butte> ... [--preview]     writes work/h/stones/kits/<name>.baked.js
High models are made with numbers (numpy) on dense meshes: cleaved by planes, layered, cracked; painted with the photos' grain and moss."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import bakekit as bk, sculptkit as sk, math, numpy as np, bpy, bmesh
from PIL import Image
OUT = '/home/claude/work/h/stones/kits/'; F = np.float32; PRE = bk.PREVIEW
unit = sk.unit
def fb(P, size, oct=4, seed=0): return sk.fbm(np.asarray(P, F), 1.0 / np.asarray(size, F), oct, seed).astype(F)          # about -.6 .. .6, size in metres (one number or x, y, z)
def ss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def mixc(a, b, k): return a + (np.asarray(b, F) - a) * np.asarray(k)[..., None]
def rng(s): return np.random.default_rng(s)

_ICO = {}
def ico(n):
    if n not in _ICO: bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=n, radius=1); bm.verts.ensure_lookup_table(); _ICO[n] = (np.array([v.co[:] for v in bm.verts], F), np.array([[v.index for v in f.verts] for f in bm.faces], np.int32)); bm.free()
    return _ICO[n]
def vnormals(P, T):
    a, b, c = P[T[:, 0]], P[T[:, 1]], P[T[:, 2]]; n = np.cross(b - a, c - a); N = np.stack([np.bincount(T.ravel(), np.repeat(n[:, k], 3), len(P)) for k in range(3)], 1); return unit(N).astype(F)
def cavity(P, T, it=6):
    "how hollow (+) or proud (-) each point is, in metres: the mean of its neighbours against itself, over a few rings"
    E = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); n = np.bincount(E.ravel(), minlength=len(P)).astype(F); Q = P.copy()
    for _ in range(it): Q = np.stack([np.bincount(E[:, 0], Q[E[:, 1], k], len(P)) + np.bincount(E[:, 1], Q[E[:, 0], k], len(P)) for k in range(3)], 1).astype(F) / n[:, None]
    return ((Q - P) * vnormals(P, T)).sum(1)
def hull(U, seed, n=16, spread=(.72, 1.0), p=22, up=None):
    "a lump cleaved by n planes: the distance from its middle along each direction U; p = how sharp its edges are"
    R = rng(seed); g = (1 + 5 ** .5) / 2; i = np.arange(n) + .5; z = 1 - 2 * i / n; a = 2 * math.pi * i / g; D = np.stack([np.cos(a) * np.sqrt(1 - z * z), np.sin(a) * np.sqrt(1 - z * z), z], 1); D = unit(D + R.normal(0, .28, D.shape)); d = R.uniform(*spread, n)
    if up: D = np.concatenate([D, np.asarray(up[0], F).reshape(-1, 3)]); d = np.concatenate([d, up[1]])
    return np.minimum((np.power(np.maximum(U @ D.T.astype(F), 0) / d.astype(F), p).sum(1) ** (-1 / p)).astype(F), 1.16)
def cracks(P, seed, n, depth, width, wob=.12, tilt=.35):
    "long joints: planes through the rock, a groove where each one comes out"
    R = rng(seed); h = np.zeros(len(P), F); m = np.zeros(len(P), F); lo, hi = P.min(0), P.max(0)
    for k in range(n):
        D = unit(R.normal(0, 1, 3) * (1, 1, tilt)); c = R.uniform(lo * .55 + hi * .45, lo * .45 + hi * .55); d = (P - c) @ D + wob * fb(P, .55, 3, seed + k * 3) + .02 * fb(P, .08, 2, k); keep = ss(-.12, .12, fb(P, 1.1, 2, seed + 40 + k)); w = width * R.uniform(.6, 1.5); g = np.exp(-(d / w) ** 2) * keep; h -= depth * g; m = np.maximum(m, g); h += depth * .35 * np.tanh(d / (w * 3)) * np.exp(-(d / (w * 14)) ** 2) * keep      # one side stands a little proud
    return h, m

# ---------------------------------------------------------------- painting: colour worked out at the points of the high model ('paint'), grain and moss from the photos
_LUM = {}
def lum(name):
    if name not in _LUM: f = next(d + name + '.webp' for d in bk.TEX if os.path.exists(d + name + '.webp')); a = np.asarray(Image.open(f).convert('RGB'), F) / 255; a = np.where(a < .04045, a / 12.92, ((a + .055) / 1.055) ** 2.4); _LUM[name] = (a @ F([.2126, .7152, .0722])).mean()
    return _LUM[name]
def grain(m, name, size, k=1.0):
    "a photo's light and dark as a number round 1 (k = how strong)"
    g = m.math('DIVIDE', m.grey(m.photo(name, size), 1.0), float(lum(name))); return m.math('POWER', m.math('MAXIMUM', g, .02), k)
def stone_mat(name, grains, moss=None, moss_gain=1.0, moss_tint=(.52, .60, .26), bump=.012, mossmask=True):
    """colour = the points' own colour x the photos' grain; where the points say moss (the paint's alpha: 'cover'), the moss or snow photo. grains: [(photo, metres, strength)]"""
    m = bk.Mat(name); g = None
    for ph, sz, k in grains: q = grain(m, ph, sz, k); g = q if g is None else m.math('MULTIPLY', g, q)
    c = m.mul(m.attr('paint'), m.math('MULTIPLY', g, 1.0)); cov = 0.0
    if moss:
        fine = m.math('MULTIPLY', m.math('SUBTRACT', m.noise(.05, 4), .5), .55); cov = m.step(m.math('ADD', m.math('MULTIPLY', m.attr('cover'), 1.0), fine), .38, .62)
        mg = grain(m, moss, .7, .8); mc = m.mul(m.attr('covercol'), mg); c = m.mix(c, mc, cov)
    return m.done(c, mask=cov if mossmask else 0.0, height=g, bump=bump)
def setattr3(o, name, A):
    A = np.asarray(A, F); A = np.repeat(A[:, None], 3, 1) if A.ndim == 1 else A; at = o.data.color_attributes.new(name, 'FLOAT_COLOR', 'POINT'); at.data.foreach_set('color', np.concatenate([A, np.ones((len(A), 1), F)], 1).ravel())
def make(P, T, mat, paint, cover=None, covercol=None, name='s'):
    o = bk.grid(P, T, name, mat); setattr3(o, 'paint', np.maximum(paint, 0)); setattr3(o, 'cover', np.zeros(len(P)) if cover is None else cover); setattr3(o, 'covercol', np.zeros((len(P), 3)) if covercol is None else covercol); return o
def info(P): return tuple(np.round(np.concatenate([P.min(0), P.max(0)]), 2))

# where a ray from the light model finds nothing the kit's pictures stay black: such spots take the nearest painted spot's colour, shade and mask
_px0, _MISS = bk._px, {}
def _px_filled(im):
    a = _px0(im); n = im.name
    if n.startswith('EMITCOL'): _MISS['m'] = a.sum(-1) <= 1e-6
    if n.startswith('EMITCOL') and _MISS.get('calm'): g = (a @ F([.2126, .7152, .0722]))[..., None]; a = (g + (a - g) * .80) * F(_MISS['calm'])      # red sandstone a little less orange, to sit in the evening light
    m = _MISS.get('m')
    if m is not None and m.shape == a.shape[:2] and m.any() and not n.startswith('NORMAL'): j = sk.ndi.distance_transform_edt(m, return_distances=False, return_indices=True); a[m] = a[j[0][m], j[1][m]]
    return a
bk._px = _px_filled
def bake(name, hi, out, soft=.36, own=False, **k):
    "the kit's bake; then the close-up grain made gentler (as it comes it draws black hairlines on a smooth stone), and a note for the game where the piece has its own colours"
    import json, io, base64
    _MISS['calm'] = {'boulder_red': (.92, .97, 1.15), 'rockface': (.92, .98, .75)}.get(name, (.90, .96, .73) if own else None); n = bk.bake(name, hi, out, **k); s = open(out).read(); i = s.index('export default ') + 15; d = json.loads(s[i:].rstrip().rstrip(';'))
    if 'det' in d:
        a = np.asarray(Image.open(io.BytesIO(base64.b64decode(d['det'].split(',')[1]))).convert('L'), F) / 255; a = sk.ndi.gaussian_filter(a, 1.2, mode='wrap'); d['det'] = bk._webp(.5 + soft * .5 * np.tanh((a - .5) / .28), 80)
    if own: d['meta']['ownColour'] = 1
    open(out, 'w').write(s[:i] + json.dumps(d, separators=(',', ':')) + ';\n'); return n

# ---------------------------------------------------------------- boulders
#            middle            size               turn  seed
LAYOUT = [((-.28, .10, .32), (1.34, 1.12, 1.18), .3, 11), ((1.02, -.38, -.05), (.86, .95, .92), 1.4, 23), ((-.72, -1.02, -.32), (.74, .62, .66), 2.2, 35), ((.62, 1.08, -.36), (.70, .56, .62), .8, 47)]
def turn(P, a): c, s = math.cos(a), math.sin(a); return P @ F([[c, s, 0], [-s, c, 0], [0, 0, 1]])
def boulders(look, layout=LAYOUT):
    res = (8, 7, 7, 7) if PRE else (9, 8, 7, 7); O = []; S = 0
    if look in ('granite', 'wet', 'frost'):
        if look == 'frost': mat = stone_mat('s', [('map_rock', 1.3, .7), ('thorn_rock_mossy', .8, .4)], 'shared_snow')
        else: mat = stone_mat('s', [('thorn_rock_mossy', 1.0, .42), ('map_rock', 1.1, .45), ('shared_rock_cliff', 1.7, .25)], 'thorn_moss_ground')
    else: mat = stone_mat('s', [('map_rock', 1.0, .38), ('map_sand', .8, .6), ('shared_rock_cliff', 1.5, .3)], 'map_sand' if look == 'tan' else None)
    for bi, (at, size, yaw, seed) in enumerate(layout):
        U, T = ico(res[bi]); size = F(size); at = F(at)
        if look in ('granite', 'wet', 'frost'):
            r = hull(U, seed + (100 if look == 'frost' else 300 if look == 'wet' else 0), 13 if look == 'frost' else 15, (.70, 1.0), {'granite': 26, 'wet': 13, 'frost': 60}[look]); P = turn(U * r[:, None] * size, yaw)
            N = vnormals(P, T); d = .085 * fb(P + seed, .9, 3, 1) + .03 * fb(P + seed, .25, 4, 2)
            if look == 'frost':      # split along flat joints by the frost: steps and sharp blades
                q = turn(P, .5) @ F([[1, 0, .35], [0, 1, .12], [-.35, -.12, 1]]).T; z = q[:, 2] / .21 + .5 * fb(P, .8, 2, 5); k = np.floor(z); fr = z - k; idh = np.sin(k * 12.9898 + seed) * .5 + .5; d += .10 * idh * ss(.0, .06, fr) * (1 - ss(.94, 1., fr)) - .05
                x = q[:, 0] / .55 + .6 * fb(P, .7, 2, 9) + k * .37; kx = np.floor(x); fx = x - kx; d += .06 * (np.sin(kx * 7.1 + k * 3.7) * .5) * ss(0, .05, fx) * (1 - ss(.95, 1, fx)); ck, cm = cracks(P, seed + 5, 4, .07, .018, .05)
            else:
                c1, c2, cid = sk.cells(P + seed + .12 * np.stack([fb(P, .5, 2, 7), fb(P, .5, 2, 8), fb(P, .5, 2, 9)], 1), 1.45); d += .075 * (cid - .5) * ss(.0, .10, c2 - c1)      # broad flakes gone from the face
                ck, cm = cracks(P, seed + 5, 6 if bi == 0 else 3, .075 if look == 'granite' else .05, .020, .10)
            d += ck + .011 * fb(P, .07, 3, 3) - .010 * ss(.1, .4, fb(P, .035, 2, 4)); P = P + N * d[:, None]
            cv = cavity(P, T, 8); N = vnormals(P, T); W = P + at; z = W[:, 2]
            if look == 'frost': base = F([.150, .152, .155]); alt = F([.085, .088, .094]); warm = F([.21, .185, .155])
            elif look == 'wet': base = F([.085, .088, .078]); alt = F([.048, .052, .048]); warm = F([.12, .105, .075])
            else: base = F([.185, .178, .162]); alt = F([.105, .103, .100]); warm = F([.235, .20, .155])
            n1 = fb(W, .7, 4, 21); n2 = fb(W, .3, 4, 22); c = mixc(np.broadcast_to(base, P.shape).copy(), alt, ss(-.05, .3, n1)); c = mixc(c, warm, .6 * ss(.02, .32, n2)); c *= (1 + .10 * math.sin(seed))
            c *= (1 - .55 * ss(.002, .02, cv) - .35 * cm)[:, None]; c *= (1 + .55 * ss(.002, .014, -cv))[:, None]      # dark cracks, pale worn edges
            streak = ss(.05, .3, fb(W, (.16, .16, 1.6), 3, 31)) * (1 - ss(.35, .8, np.abs(N[:, 2]))); c *= (1 - .38 * streak)[:, None]
            if look != 'frost':      # lichen: grey-green crusts and small ochre ones, on the drier upper faces
                li = ss(.20, .30, fb(W, .20, 4, 41) + .12 * fb(W, .9, 2, 42) + .08 * N[:, 2]) * ss(-.3, .3, N[:, 2]) * ss(-.1, .5, z); c = mixc(c, F([.29, .32, .235]) * (.5 if look == 'wet' else 1), li * .7)
                lo = ss(.31, .37, fb(W, .13, 3, 51) + .10 * fb(W, 1.1, 2, 52)) * ss(0, .5, z); c = mixc(c, F([.34, .215, .075]) * (.6 if look == 'wet' else 1), lo * .65)
            # wet earth at its foot
            c = mixc(c, F([.060, .050, .036]), .8 * ss(.10, -.22, z + .16 * fb(W, .3, 3, 61)))
            if look == 'frost': cov = ss(.50, .80, N[:, 2] + .45 * fb(W, .5, 3, 71)); cc = np.broadcast_to(F([.72, .77, .86]), P.shape); lift = .05
            else:
                k = 1.0 if look == 'wet' else 0.0; cov = ss(.62 - .30 * k, 1.02 - .22 * k, N[:, 2] * .8 + 1.0 * fb(W, .75, 4, 71) + .9 * ss(.002, .03, cv) * ss(-.2, .4, N[:, 2]) + .10); cov = np.maximum(cov, (.55 + .35 * k) * ss(.30 + .3 * k, -.05, z + .35 * fb(W, .5, 3, 72)))
                g = fb(W, .35, 3, 73)[:, None]; cc = F([.092, .118, .030]) + (F([.155, .158, .045]) - F([.092, .118, .030])) * np.clip(.5 + 1.4 * g, 0, 1); cc = cc * (.72 if look == 'wet' else 1.0); lift = .03
            P = P + N * (cov * (lift + .018 * fb(W, .045, 3, 74)))[:, None] * (1 if look != 'frost' else ss(0, 1, N[:, 2])[:, None])
        else: P, c, cov, cc = sandstone_boulder(U, T, size, at, yaw, seed, look, bi)
        W = P + at; O.append(make(W, T, mat, c, cov, cc)); S += len(T)
    A = np.concatenate([bk.points(o) for o in O]); bk.log(look, info(A)); return O
# sandstone: beds of many thicknesses, each with its own hardness and colour
RED = [F(c) for c in ([.40, .165, .062], [.31, .098, .038], [.44, .215, .088], [.185, .050, .026], [.47, .27, .135], [.36, .135, .050], [.255, .072, .032], [.45, .235, .105])]
TAN = [F(c) for c in ([.44, .33, .20], [.50, .39, .25], [.36, .25, .145], [.54, .44, .30], [.40, .28, .16])]
CLIFF = [F(c) for c in ([.335, .128, .043], [.285, .098, .034], [.375, .165, .062], [.31, .112, .036], [.19, .054, .025], [.35, .145, .050])]; THIN = [F(c) for c in ([.105, .030, .020], [.43, .245, .115], [.15, .040, .022])]
class Beds:
    "beds of rock from z0 to z1: thickness, how far each stands out, its colour"
    def __init__(s, seed, z0, z1, thick, pal, dark=.22):
        R = rng(seed); z = [z0]
        while z[-1] < z1: z.append(z[-1] + thick * float(np.exp(R.normal(0, .55))))
        n = len(z); s.z = np.array(z, F); s.out = R.uniform(-1, 1, n).astype(F); s.out[1:] = s.out[1:] * .8 - s.out[:-1] * .35; ix = []; 
        for i in range(n): q = int(R.integers(len(pal))); q = (q + 1) % len(pal) if ix and q == ix[-1] else q; ix.append(q)
        s.col = np.array([pal[q] * R.uniform(.85, 1.15) for q in ix], F); s.thin = R.uniform(size=n) < dark
        if pal is CLIFF:      # his map's cliffs: warm ochre and orange beds, parted by thin dark red and pale ones
            t = np.append(np.diff(s.z), thick)
            for i in range(n):
                if t[i] < thick * .62: s.col[i] = THIN[int(R.choice(3, p=[.45, .3, .25]))] * R.uniform(.85, 1.15)
            y = np.arange(z0, z1, .17); s.fz = (y + R.uniform(-.08, .08, len(y))).astype(F); s.fc = R.choice([1.0, 1.12, .80, .55], len(y), p=[.45, .25, .2, .10]).astype(F)
    def at(s, z):
        "-> which bed, how far up in it (0..1), its thickness"
        k = np.clip(np.searchsorted(s.z, z) - 1, 0, len(s.z) - 2); t = s.z[k + 1] - s.z[k]; return k, np.clip((z - s.z[k]) / t, 0, 1), t
    def profile(s, z, soft=.10):
        "how far the face stands out at height z (-1..1), rounded at each bed's top and cut back under it"
        k, f, t = s.at(z); e = np.minimum(.45, .035 / t); up = ss(1.0, 1 - np.maximum(e * 2.2, soft), f); dn = ss(0, np.maximum(e, soft * .4), f); return s.out[k] * .75 - (1 - up * dn) * .55, k, f, t
    def colour(s, z):
        k, f, t = s.at(z); c = s.col[k].copy(); a = f * t; fine = .5 + .5 * np.sin(z * 55 + 3 * np.sin(z * 17)); c *= (.90 + .16 * fine)[:, None]; c = c * (np.interp(z, s.fz, s.fc)[:, None] ** F([.8, 1.15, 1.25]) if hasattr(s, 'fz') else 1); line = np.where(s.thin[k], np.exp(-((a - t * .5) / .05) ** 2), 0); return mixc(c, F([.13, .038, .024]), .7 * line)
def sandstone_boulder(U, T, size, at, yaw, seed, look, bi):
    pal = TAN if look == 'tan' else RED; r = hull(U, seed + 200, 13, (.74, 1.0), 9 if look == 'tan' else 18, up=([[.12, .05, 1]], [.86])); P = turn(U * r[:, None] * size * (F([1.08, 1.06, .92]) if bi == 0 else F([1.1, 1.0, .74])), yaw); tilt = F([.10, -.06, 1]) if bi != 1 else F([.42, .2, 1]); tilt = tilt / np.linalg.norm(tilt)
    zz = P @ tilt + .05 * fb(P, .9, 2, seed); B = Beds(seed + 3, -1.8, 1.9, .16 if look == 'tan' else .125, pal, .4); pr, k, f, t = B.profile(zz); H = P - (P @ tilt)[:, None] * tilt; H = unit(H + 1e-6); N = vnormals(P, T); side = ss(1.0, .55, np.abs(N @ tilt))
    brk = .55 + .45 * ss(-.15, .2, fb(np.concatenate([P[:, :2], (k * .37)[:, None]], 1), (.45, .45, .5), 3, seed + 9)); amp = .06 if look == 'tan' else .15; P = P + H * (amp * pr * brk * side)[:, None]
    N = vnormals(P, T); ck, cm = cracks(P, seed + 6, 4 if bi == 0 else 2, .035 if look == 'tan' else .06, .022, .07, .12); P = P + N * (.05 * fb(P + seed, .7, 3, 1) + .014 * fb(P, .16, 3, 2) + ck + .006 * fb(P, .04, 2, 3))[:, None]
    cv = cavity(P, T, 8); N = vnormals(P, T); W = P + at; z = W[:, 2]; c = B.colour(zz + .02 * fb(P, .12, 3, 5)) * (.80 if look == 'red' else .9); c *= (1 + .28 * fb(W, .5, 4, 21))[:, None]; c *= (1 - .60 * ss(.003, .03, cv) - .35 * cm)[:, None]; c *= (1 + .32 * ss(.002, .018, -cv))[:, None]
    var = ss(.02, .30, fb(W, (.18, .18, 1.5), 3, 31) + .2 * fb(W, .9, 2, 32)) * (1 - ss(.3, .7, np.abs(N[:, 2]))); c = mixc(c, F([.075, .034, .028]) if look == 'red' else F([.18, .115, .07]), .55 * var)      # desert varnish
    dust = ss(.6, .95, N[:, 2] + .3 * fb(W, .3, 3, 33)); dc = F([.52, .29, .135]) if look == 'red' else F([.50, .40, .26]); c = mixc(c, dc, .55 * dust); c = mixc(c, dc * .8, .75 * ss(.06, -.25, z + .2 * fb(W, .3, 3, 61))); cov = np.zeros(len(P), F); cc = None
    if look == 'tan': cov = np.maximum(.9 * ss(.75, 1.05, N[:, 2] * .8 + .7 * fb(W, .5, 3, 34) + .2 * ss(.002, .02, cv)), .9 * ss(.05, -.2, z + .25 * fb(W, .4, 3, 62))); cc = np.broadcast_to(F([.52, .42, .28]), P.shape)
    return P, c, cov, cc

def boulder(look):
    O = boulders(look); det = {'granite': 'thorn_rock_mossy', 'wet': 'thorn_rock_mossy', 'frost': 'map_rock', 'red': 'map_mesa', 'tan': 'map_mesa'}[look]
    bake('boulder_' + look, O, OUT + f'boulder_{look}.baked.js', tris=470, far=72, atlas=640, cage=.27, ground=True, det=(det, .7), crease=42, voxel=.03, far_size=.35, q=(62, 46, 54, 35), src='places/stones.py')

# ---------------------------------------------------------------- columns of bedded rock: canyon walls, buttes, sea stacks, rock faces
def column(seed, at, R, z0, z1, prof, beds, amp=.5, sq=3.2, joint=2.4, jd=.35, gully=.09, top=.5, yaw=0, lean=(0, 0), nu=1100, nv=620, dip=(.02, -.015), rot=1.0, varnish=.5, dark=1.0):
    """one standing mass of layered rock. R = half widths; prof: [(share of the height, size there)]; beds: Beds; amp: how far ledges stand out (metres); sq: 2 round .. 6 square;
    joint: metres between upright cracks; jd: how far the blocks between them stand in or out; gully: how waisted its outline is; top: how ragged its top (metres)"""
    if PRE: nu, nv = nu * 2 // 3, nv * 2 // 3
    nt = max(24, nv // 7); th = np.linspace(0, 2 * math.pi, nu, endpoint=False); c, sn = np.cos(th), np.sin(th); rr = (np.abs(c) ** sq + np.abs(sn) ** sq) ** (-1 / sq); ex, ey = rr * c * R[0], rr * sn * R[1]
    d = np.hypot(np.roll(ex, -1) - ex, np.roll(ey, -1) - ey); arc = np.concatenate([[0], np.cumsum(d)[:-1]]); per = d.sum(); q = np.interp(np.linspace(0, per, nu, endpoint=False), arc, th); c, sn = np.cos(q), np.sin(q); rr = (np.abs(c) ** sq + np.abs(sn) ** sq) ** (-1 / sq); ex, ey = rr * c * R[0], rr * sn * R[1]; arc = np.linspace(0, per, nu, endpoint=False)
    g = np.stack([np.abs(ex / R[0]) ** (sq - 1) * np.sign(ex) / R[0], np.abs(ey / R[1]) ** (sq - 1) * np.sign(ey) / R[1]], 1); g /= np.linalg.norm(g, axis=1)[:, None]
    ztop = lambda x, y: z1 + top * (1.6 * fb(np.stack([x, y, 0 * x + seed], -1), (R[0] * .8, R[0] * .8, 9), 2, seed) + .5 * np.floor(2.2 * fb(np.stack([x, y, 0 * x], -1), 2.2, 2, seed + 1)))
    t = np.linspace(0, 1, nv); zt = ztop(ex, ey); Z = z0 + t[:, None] * (zt - z0)[None]; k = np.interp(np.clip((Z - z0) / (z1 - z0), 0, 1), [p[0] for p in prof], [p[1] for p in prof]).astype(F)
    X = ex[None] * k; Y = ey[None] * k; W = np.stack([X, Y, Z], -1).reshape(-1, 3).astype(F); G = np.broadcast_to(g[None], (nv, nu, 2)).reshape(-1, 2); A = np.broadcast_to(arc[None], (nv, nu)).reshape(-1)
    zz = W[:, 2] + W[:, 0] * dip[0] + W[:, 1] * dip[1] + .22 * fb(W, (5, 5, 9), 2, seed + 2) + .05 * fb(W, 1.1, 2, seed + 3); pr, kb, f, tb = beds.profile(zz, .06)
    side = gully * min(R) * 3.2 * fb(np.stack([W[:, 0], W[:, 1], W[:, 2] * .22], 1), min(R) * .85, 3, seed + 5)          # buttresses and bays running up the face
    # blocks between the upright joints of each bed: some fallen out, some standing proud
    kj = np.floor(kb * .5 + .5 * np.sin(kb * 2.3)); sp = joint * (.7 + .6 * (np.sin(kj * 5.17 + seed) * .5 + .5)); u = (A + .25 * fb(W, 1.6, 2, seed + 6)) / sp + kj * .618; n = np.maximum(1, np.round(per / sp)); iu = np.floor(u); fu = u - iu; hs = np.sin(iu * 78.233 + kj * 37.719 + seed) * 43758.5453; hs = hs - np.floor(hs); gap = np.minimum(fu, 1 - fu) * sp
    act = ss(-.25, .1, fb(W, (3, 3, 4), 2, seed + 7)); blk = jd * ((hs - .55) * 1.3 - .9 * (hs < .16)) * act; jgro = np.exp(-(gap / .055) ** 2) * act
    # great joints cutting the whole height
    J = joint * 3.1; v = (A + .5 * fb(W, 5, 2, seed + 8) + .10 * fb(W, .8, 2, seed + 9)) / J; gv = np.minimum(v - np.floor(v), np.ceil(v) - v) * J; big = np.exp(-(gv / .11) ** 2)
    brk = .5 + .5 * ss(-.2, .2, fb(np.stack([W[:, 0], W[:, 1], kb * .9], 1), (2.2, 2.2, 1.0), 3, seed + 10)); fade = ss(1.0, .985, np.repeat(t, nu)) * .5 + .5
    disp = side + amp * pr * brk + blk - .16 * jgro - .55 * big + .10 * fb(W, 1.4, 4, seed + 11) + .035 * fb(W, .35, 4, seed + 12); W[:, :2] += (G * (disp * fade)[:, None]).astype(F); W[:, 2] += .10 * fb(W, 1.2, 2, seed + 13) * fade
    # the top: rings closing over it, stepped and uneven
    rim = W[-nu:]; m = np.array([rim[:, 0].mean(), rim[:, 1].mean()], F); rows = []
    for i in range(1, nt + 1):
        s = 1 - (i / nt) ** .9 * .999; xy = m + (rim[:, :2] - m) * s; zc = ztop(xy[:, 0], xy[:, 1]) + .10 * fb(np.stack([xy[:, 0], xy[:, 1], 0 * xy[:, 0]], 1), .9, 4, seed + 14) + .12 * (1 - s); a = ss(1, .82, s); rows.append(np.stack([xy[:, 0], xy[:, 1], rim[:, 2] * (1 - a) + zc * a], 1))
    P = np.concatenate([W] + rows).astype(F); nr = nv + nt; i0 = (np.arange(nr - 1)[:, None] * nu + np.arange(nu)[None]).ravel(); i1 = (np.arange(nr - 1)[:, None] * nu + (np.arange(nu)[None] + 1) % nu).ravel(); T = np.concatenate([np.stack([i0, i1, i1 + nu], 1), np.stack([i0, i1 + nu, i0 + nu], 1)])
    P = np.concatenate([P, F([[*m, z0]])]); j = np.arange(nu); T = np.concatenate([T, np.stack([(j + 1) % nu, j, np.full(nu, len(P) - 1)], 1)]).astype(np.int32)      # closed below
    hz = (P[:, 2] - z0) / (z1 - z0); P[:, 0] += lean[0] * hz; P[:, 1] += lean[1] * hz
    N = vnormals(P, T); cv = cavity(P, T, 14); zc = P[:, 2] + P[:, 0] * dip[0] + P[:, 1] * dip[1]; zc[:len(zz)] = zz; col = beds.colour(zc + .05 * fb(P, .5, 3, seed + 15)); Q = P + seed * 3.7
    col *= (1 + .30 * fb(Q, 3.2, 4, 21) + .22 * fb(Q, .7, 4, 22))[:, None]; col = mixc(col, col * F([1.18, .98, .78]), ss(-.1, .35, fb(Q, 2.1, 3, 23))); full = lambda a: np.concatenate([a, np.zeros(len(P) - len(a), F)])
    col *= (1 - .55 * ss(.012, .10, cv) - .45 * full(jgro) - .5 * full(big))[:, None]; col *= (1 + .30 * ss(.008, .07, -cv))[:, None]
    # desert varnish: dark tongues hanging from the ledges
    vs = ss(.02, .28, fb(Q, (.42, .42, 7.0), 4, 31) + .30 * fb(Q, (3.0, 3.0, 5), 2, 32)) * (1 - ss(.35, .75, np.abs(N[:, 2]))); col = mixc(col, F([.085, .036, .028]), varnish * vs); pale = ss(.20, .34, fb(Q, (.30, .30, 5.0), 3, 33) + .2 * fb(Q, 4, 2, 34)) * (1 - ss(.3, .7, np.abs(N[:, 2]))); col = mixc(col, F([.44, .25, .125]), .30 * pale)
    dust = ss(.55, .92, N[:, 2] + .25 * fb(Q, .8, 3, 35)); col = mixc(col, F([.40, .20, .085]), .6 * dust); col *= dark; o = np.concatenate([P[:, :2] @ F([[math.cos(yaw), math.sin(yaw)], [-math.sin(yaw), math.cos(yaw)]]), P[:, 2:]], 1).astype(F) + F([at[0], at[1], 0]); return o, T, col
def block(size, at, yaw, seed, res=5, sink=0):
    "a fallen block of the same sandstone, size = half widths in metres"
    U, T = ico(res); s = F(size); k = float(s.max()); P, c, _, _ = sandstone_boulder(U, T, s / k, F([0, 0, .6]), yaw, seed, 'red', seed % 2); return P * k + F(at), T, c
def rock_mat(): return stone_mat('sandstone', [('map_rock', 3.4, .5), ('shared_rock_cliff', 5.0, .30), ('map_sand', 2.2, .2)], None, bump=.03)
def add(O, mat, PTc, k=(.664, .604, .642)): P, T, c = PTc; O.append(make(P, T, mat, c * F(k))); return O[-1]
def wrap(O, tris, voxel, floor=None):
    "the light skin: wrapped round the high model, only its outer shells, nothing under `floor`, then fewer triangles"
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    o = bk.low_from(O, 10 ** 9, voxel); P, T = bk.mesh_arrays(o); T = T.copy(); P = P.copy(); n, lab = connected_components(coo_matrix((np.ones(len(T) * 2), (np.concatenate([T[:, 0], T[:, 1]]), np.concatenate([T[:, 1], T[:, 2]]))), shape=(len(P), len(P))), directed=False)
    vol = np.bincount(lab[T[:, 0]], (P[T[:, 0]] * np.cross(P[T[:, 1]], P[T[:, 2]])).sum(1) / 6, n); ok = vol > max(vol.max() * 1e-5, (voxel * 4) ** 3); T = T[ok[lab[T[:, 0]]]]
    if floor is not None: T = T[P[T][:, :, 2].max(1) > floor]
    bpy.data.objects.remove(o); u, i = np.unique(T, return_inverse=True); o = bk.grid(P[u], i.reshape(-1, 3), 'low'); bk.log('  skin', n, 'shells,', int(ok.sum()), 'kept,', len(T), 'triangles'); return bk.thin(o, tris)
def finish(name, O, tris, far, atlas=896, tile=1.7, **k):
    A = np.concatenate([bk.points(o) for o in O]); bk.log(name, info(A)); size = float(np.ptp(A, 0).max())
    bake(name, O, OUT + name + '.baked.js', own=True, soft=.42, **{**dict(near=wrap(O, tris, size / 200, float(A[:, 2].min()) + size / 90), far=far, atlas=atlas, cage=size * .035, ground=False, det=('map_mesa', tile), crease=48, far_size=.38, q=(62, 46, 56, 25), src='places/stones.py'), **k})
def canyonwall():
    m = rock_mat(); O = []; B = Beds(71, -7, 20, .72, CLIFF, .35); B.out[(B.z > 14.6) & (B.z < 15.6)] = -1.3      # one soft bed under the cap: the overhang
    prof = [(0, 1.0), (.25, 1.0), (.5, .95), (.8, .90), (.9, .93), (1, .88)]
    add(O, m, column(301, (-2.6, -.6), (4.9, 3.0), -6.0, 17.2, prof, B, amp=.62, sq=4.5, joint=2.1, jd=.5, top=.6)); add(O, m, column(302, (3.9, -.9), (3.9, 2.9), -6.0, 14.6, prof, B, amp=.6, sq=4.2, joint=1.8, jd=.5, top=.7, nu=900, nv=520)); add(O, m, column(303, (1.0, 1.55), (2.3, 1.6), -6.0, 7.4, [(0, 1.15), (.5, 1.0), (.85, .8), (1, .6)], B, amp=.45, sq=3, joint=1.5, jd=.4, top=.8, nu=700, nv=420))
    R = rng(8)
    for i, (x, y, z, s) in enumerate([(-5.2, 3.0, .5, 1.25), (-3.1, 3.7, .2, .95), (4.6, 2.9, .4, 1.3), (6.2, 3.3, .1, .8), (3.0, 4.3, .0, .75), (-1.2, 4.4, 0, .7), (-6.4, 4.2, -.1, .55), (.8, 4.7, -.1, .5), (5.4, 4.6, -.1, .6), (-4.3, 4.9, -.15, .45)]): add(O, m, block((s * 1.15, s * .9, s * .62), (x, y, z), R.uniform(0, 6), 50 + i * 3, 6 if s > .9 else 5))
    finish('canyonwall', O, 3600, 540)
def rockface():
    m = rock_mat(); O = []; k = (.62, .56, .55); B = Beds(91, -10, 18, .95, CLIFF, .3); B.out *= .75
    add(O, m, column(401, (-2.3, .3), (3.1, 2.7), -8.9, 13.9, [(0, 1.08), (.4, 1), (.7, .86), (.88, .70), (1, .50)], B, amp=.5, sq=3.6, joint=1.9, jd=.55, gully=.17, top=1.7, lean=(.5, -.2), nu=900), k); add(O, m, column(402, (2.5, .0), (2.9, 2.6), -8.9, 11.2, [(0, 1.1), (.4, 1), (.68, .88), (.86, .72), (1, .50)], B, amp=.5, sq=3.4, joint=1.8, jd=.55, gully=.17, top=1.7, lean=(-.5, .2), nu=900), k); add(O, m, column(403, (.2, -1.5), (2.4, 1.9), -8.9, 6.0, [(0, 1.15), (.5, 1), (.8, .8), (1, .45)], B, amp=.42, sq=3, joint=1.5, jd=.45, gully=.17, top=1.7, nu=700, nv=440), k); add(O, m, column(404, (4.6, -1.2), (1.5, 1.4), -8.9, 2.6, [(0, 1.15), (.6, 1), (1, .6)], B, amp=.35, sq=2.8, joint=1.3, jd=.35, top=.7, nu=500, nv=320), k)
    finish('rockface', O, 3900, 590)
def butte():
    m = rock_mat(); O = []; B = Beds(111, -5, 17, .62, CLIFF, .35); B.out *= 1.1; B.out[(B.z > 9.6) & (B.z < 11.0)] = -1.5
    add(O, m, column(501, (0, 0), (3.0, 2.7), -4.0, 10.9, [(0, 1.55), (.27, 1.18), (.40, .98), (.60, .84), (.82, .74), (.93, .60), (1, .62)], B, amp=.42, sq=2.6, joint=1.6, jd=.42, gully=.12, top=.3, lean=(.15, -.1), nu=1000)); C = Beds(113, 9, 17, .8, [CLIFF[2], CLIFF[5], F([.40, .20, .085])], .2)
    add(O, m, column(502, (.2, -.1), (2.75, 2.45), 10.4, 13.5, [(0, .70), (.18, .98), (.5, 1.04), (.85, .97), (1, .78)], C, amp=.32, sq=3.2, joint=2.0, jd=.35, gully=.12, top=.55, nu=800, nv=300)); R = rng(4)
    for i in range(13): a = i * 2.4 + R.uniform(-.3, .3); r = R.uniform(3.3, 4.5); s = R.uniform(.35, .95) * (1 if i % 3 else 1.25); add(O, m, block((s * 1.2, s * .9, s * .6), (math.cos(a) * r, math.sin(a) * r * .93, .05 * s), R.uniform(0, 6), 80 + i * 3, 6 if s > .85 else 5))
    finish('butte', O, 2900, 400)
def seastack():
    m = rock_mat(); O = []; B = Beds(131, -8, 40, 1.35, CLIFF, .35)
    add(O, m, column(601, (0, 0), (6.1, 5.0), -6.0, 35.2, [(0, 1.15), (.16, 1.08), (.23, .93), (.34, 1.0), (.62, .88), (.86, .82), (1, .68)], B, amp=.85, sq=2.8, joint=3.4, jd=.8, gully=.13, top=1.7, lean=(-.8, .3), nu=1200, nv=900, varnish=.55)); add(O, m, column(602, (5.0, -1.5), (4.3, 3.6), -6.0, 20.0, [(0, 1.2), (.25, 1.0), (.33, .95), (.7, .86), (1, .6)], B, amp=.7, sq=2.7, joint=2.6, jd=.7, gully=.13, top=1.8, nu=900, nv=560)); add(O, m, column(603, (-8.7, -3.6), (1.9, 1.7), -6.0, 7.4, [(0, 1.25), (.5, 1), (.85, .8), (1, .5)], B, amp=.4, sq=2.5, joint=1.6, jd=.4, top=.8, nu=500, nv=340))
    for i, (x, y, s) in enumerate([(8.4, 2.9, 1.7), (-5.8, 4.3, 1.9), (-6.6, -5.2, 1.4), (3.2, 5.0, 1.5)]): add(O, m, block((s * 1.15, s, s * .8), (x, y, -.6), i * 1.3, 20 + i * 5, 6))
    for o in O:      # where the sea washes it: wet and dark, a line of weed and pale salt over it
        P = bk.points(o); at = o.data.color_attributes['paint'].data; a = np.empty(len(P) * 4, F); at.foreach_get('color', a); a = a.reshape(-1, 4); w = P[:, 2] + 2.2 * fb(P, 3.5, 3, 5); wet = ss(9.5, 5.5, w); a[:, :3] = mixc(a[:, :3], a[:, :3] * F([.38, .36, .38]), wet); a[:, :3] = mixc(a[:, :3], F([.060, .066, .026]), .65 * ss(6.8, 5.2, w) * ss(-.2, .25, fb(P, .8, 3, 6))); at.foreach_set('color', a.ravel())
    finish('seastack', O, 4100, 620, tile=2.2)

# ---------------------------------------------------------------- shingle: a bank of thousands of real pebbles in the coast's own reds, with a bleached log
def shingle():
    R = rng(6); m = stone_mat('pebbles', [('map_rock', .5, .35), ('map_sand', .35, .6)], None, bump=.004); O = []
    H = lambda x, y: .92 * np.exp(-((x / 2.45) ** 4 + (y / 1.42) ** 4)) * (1 + .16 * fb(np.stack([x, y, 0 * x], -1), 1.3, 3, 3)) - .34 + .10 * np.sin(y * 1.9 + .6) - .10 * np.maximum(0, np.abs(x) - 2.6)      # front (the sea) is +y
    n = 5200 if PRE else 11000; x = R.uniform(-3.35, 3.35, n); y = R.uniform(-1.98, 1.95, n); keep = (np.abs(x / 3.4) ** 3 + np.abs(y / 2.0) ** 3) < 1 - R.uniform(0, .35, n) ** 2; x, y = x[keep], y[keep]; big = ss(1.5, -1.2, y); r = np.exp(R.normal(-2.95, .34, len(x))) * (1 + .75 * big) * (1.35 if PRE else 1.08); r = np.minimum(r, .23); U, T = ico(3); U4, T4 = ico(4)
    pal = F([[.36, .14, .055], [.27, .085, .036], [.44, .26, .13], [.50, .40, .28], [.20, .185, .17], [.30, .28, .25], [.13, .065, .045], [.46, .20, .085]]); pw = [.2, .16, .16, .10, .12, .08, .08, .10]; C = pal[R.choice(8, len(x), p=pw)] * R.uniform(.62, 1.0, (len(x), 1)).astype(F) * F([.78, .80, .84]); Ps, Ts, Cs, b = [], [], [], 0
    for i in range(len(x)):
        A, B_ = (U4, T4) if r[i] > .11 else (U, T); q = A * (1 + .16 * np.sin(A @ R.normal(0, 1.6, 3) + R.uniform(0, 6)))[:, None] * (r[i] * F([R.uniform(.95, 1.35), R.uniform(.8, 1.05), R.uniform(.42, .66)])); a = R.uniform(0, 6.28); q = turn(q, a); tx, ty = R.normal(0, .22, 2); q[:, 2] += q[:, 0] * tx + q[:, 1] * (ty + .22); vein = .28 * ss(.80, .97, np.sin(A @ R.normal(0, 3, 3) + 1)) * (R.random() < .25); Ps.append(q + F([x[i], y[i], 0])); Cs.append(mixc(np.broadcast_to(C[i], A.shape).copy(), F([.55, .48, .4]), vein)); Ts.append(B_ + b); b += len(A)
    ctr = H(x, y) + R.uniform(-.35, .55, len(x)) * r; Ps = [p + F([0, 0, z]) for p, z in zip(Ps, ctr)]; P = np.concatenate(Ps); O.append(make(P.astype(F), np.concatenate(Ts), m, np.concatenate(Cs)))
    g = np.linspace(-1, 1, 260); gx, gy = np.meshgrid(g * 3.38, g * 2.0); gz = H(gx.ravel(), gy.ravel()) - .02 + .02 * fb(np.stack([gx.ravel(), gy.ravel(), 0 * gx.ravel()], 1), .1, 3, 9); i = (np.arange(259)[:, None] * 260 + np.arange(259)[None]).ravel(); e = (np.abs(gx.ravel() / 3.45) ** 3 + np.abs(gy.ravel() / 2.05) ** 3); gz -= .5 * ss(.8, 1.05, e); O.append(make(np.stack([gx.ravel(), gy.ravel(), gz], 1), np.concatenate([np.stack([i, i + 1, i + 261], 1), np.stack([i, i + 261, i + 260], 1)]), m, np.broadcast_to(F([.21, .115, .06]), (len(gz), 3)) * (1 + .4 * fb(np.stack([gx.ravel(), gy.ravel(), gz], 1), .08, 3, 2))[:, None]))
    w = bk.Mat('driftwood'); wg = w.math('MULTIPLY', grain(w, 'eldergrove_dead_bark', .8, .45), 1.0); wm = w.done(w.mul(w.attr('paint'), wg), height=wg, bump=.006); nu, nv = 150, 700; t = np.linspace(0, 1, nv)[:, None]; a = np.linspace(0, 2 * math.pi, nu, endpoint=False)[None]; cx = -2.3 + 4.6 * t; cy = -.95 + .32 * np.sin(t * 2.6) + .25 * t; cz = H(cx.ravel(), cy.ravel())[:, None] * .35 + .52 + .06 * np.sin(t * 5); rad = (.155 - .075 * t + .07 * np.exp(-t * 14)) * ss(0, .006, t) * ss(1.0, .985, t); rad = rad * (1 + .05 * np.sin(a * 3 + t * 7) + .02 * np.sin(a * 17 + 9 * t)); L = np.stack([cx + 0 * a, cy + rad * np.cos(a), cz + rad * np.sin(a)], -1).reshape(-1, 3).astype(F)
    i0 = (np.arange(nv - 1)[:, None] * nu + np.arange(nu)[None]).ravel(); i1 = (np.arange(nv - 1)[:, None] * nu + (np.arange(nu)[None] + 1) % nu).ravel(); T = np.concatenate([np.stack([i0, i0 + nu, i1], 1), np.stack([i1, i0 + nu, i1 + nu], 1)]); f = fb(L, (.9, .035, .035), 4, 3); N = vnormals(L, T); L = L + N * (.016 * f - .02 * ss(.12, .3, f))[:, None]; O.append(make(L, T, wm, F([.52, .44, .35]) * (1 + .7 * f - .5 * ss(.12, .3, f))[:, None])); A = np.concatenate([bk.points(o) for o in O]); bk.log('shingle', info(A), len(x), 'pebbles')
    nx, ny = 29, 17; hx, hy = np.meshgrid(np.sin(np.linspace(-1, 1, nx) * 1.35) / math.sin(1.35) * 3.42, np.sin(np.linspace(-1, 1, ny) * 1.3) / math.sin(1.3) * 2.03); hx, hy = hx.ravel(), hy.ravel(); e = np.abs(hx / 3.45) ** 3 + np.abs(hy / 2.05) ** 3; k = np.minimum(1, (1.0 / np.maximum(e, 1e-6)) ** (1 / 3)); hx, hy = hx * k, hy * k; hz = H(hx, hy) + .075 - .55 * ss(.72, 1.0, np.minimum(e, 1)); i = (np.arange(ny - 1)[:, None] * nx + np.arange(nx - 1)[None]).ravel(); lo = bk.obj(np.stack([hx, hy, hz], 1), np.stack([i, i + 1, i + nx + 1, i + nx], 1), 'lo')
    ns, sg = 13, 7; tt = np.linspace(0, 1, ns); ring = []; 
    for q in tt: c = np.array([-2.3 + 4.6 * q, -.95 + .32 * math.sin(q * 2.6) + .25 * q]); z = float(H(c[:1], c[1:])[0]) * .35 + .52 + .06 * math.sin(q * 5); rr = (.155 - .075 * q + .07 * math.exp(-q * 14)) * 1.03; ring += [(c[0], c[1] + rr * math.cos(b_), z + rr * math.sin(b_)) for b_ in np.arange(sg) * 2 * math.pi / sg]
    fc = [(a_ * sg + b_, (a_ + 1) * sg + b_, (a_ + 1) * sg + (b_ + 1) % sg, a_ * sg + (b_ + 1) % sg) for a_ in range(ns - 1) for b_ in range(sg)] + [tuple(range(sg)), tuple(reversed(range((ns - 1) * sg, ns * sg)))]; lo = bk.join([lo, bk.obj(ring, fc, 'lo')])
    bake('shingle', O, OUT + 'shingle.baked.js', soft=.3, near=lo, far=200, atlas=896, cage=.15, ground=False, det=('map_rock', .5), crease=60, far_size=.4, q=(60, 46, 54, 25), src='places/stones.py')

# ---------------------------------------------------------------- crystals: a cluster of real quartz points on a stone foot. The paint's own light is in the shader (kinds/stones.js); the mask says where it glows
def prism(at, d, h, r, seed, n=60):
    "one quartz crystal: six uneven sides, a pointed end of six uneven faces, growth lines across its sides. -> high mesh, light mesh"
    R = rng(seed); d = unit(F(d)[None])[0]; u = unit(np.cross(F([0, 0, 1]), d)[None] + 1e-6)[0]; w = np.cross(d, u); a = (np.arange(6) + R.uniform(-.16, .16, 6)) * math.pi / 3 + R.uniform(0, 1); rad = r * R.uniform(.84, 1.10, 6); C = np.stack([np.cos(a) * rad, np.sin(a) * rad], 1); sh = h - r * R.uniform(1.0, 2.1, 6); tip = F([R.uniform(-.35, .35) * r, R.uniform(-.35, .35) * r, h]); base = -.25
    low = np.concatenate([np.column_stack([C * .86, np.full(6, base)]), np.column_stack([C, sh]), tip[None]]); lt = []
    for i in range(6): j = (i + 1) % 6; lt += [(i, j, j + 6), (i, j + 6, i + 6), (i + 6, j + 6, 12)]
    wl = lambda p: (p[:, :1] * u + p[:, 1:2] * w + p[:, 2:] * d + F(at)).astype(F); V, T, L, b = [], [], [], 0
    for i in range(6):
        j = (i + 1) % 6; s = np.linspace(0, 1, n)
        for quad, hi in (((low[i], low[j], low[j + 6], low[i + 6]), 150), ((low[i + 6], low[j + 6], tip, tip), 50)):
            q = [F(k) for k in quad]; t = np.linspace(0, 1, hi)[:, None, None]; e = s[None, :, None]; p = (q[0] * (1 - e) + q[1] * e) * (1 - t) + (q[3] * (1 - e) + q[2] * e) * t; nn = np.cross(q[1] - q[0], q[2] - q[0]); nn = nn / np.linalg.norm(nn); p = p.reshape(-1, 3).astype(F); E = np.broadcast_to(np.minimum(e, 1 - e), (hi, n, 1)).ravel() * r; f = fb(np.stack([p[:, 0] * .15, p[:, 1] * .15, p[:, 2]], 1), .055, 3, seed + i) if hi == 150 else .5 * fb(p, .12, 3, seed + i); st = np.where(f > .06, .005, 0) + .010 * f; ch = ss(.22, .34, fb(p, .09, 3, seed + 9)) * ss(.035, 0, E); p = p + nn * (st - .02 * ch - .006 * ss(.012, 0, E))[:, None].astype(F)
            ii = (np.arange(hi - 1)[:, None] * n + np.arange(n - 1)[None]).ravel(); V.append(p); T.append(np.concatenate([np.stack([ii, ii + 1, ii + n + 1], 1), np.stack([ii, ii + n + 1, ii + n], 1)]) + b); L.append(np.stack([E, p[:, 2] / h, ch], 1)); b += len(p)
    return wl(np.concatenate(V)), np.concatenate(T).astype(np.int32), np.concatenate(L), wl(low), np.array(lt, np.int32)
def crystal():
    m = bk.Mat('crystal'); g = m.math('MULTIPLY', grain(m, 'shared_ice', .9, .40), grain(m, 'frozen_waterfall_ice', 1.4, .18)); mat = m.done(m.mul(m.attr('paint'), g), mask=m.attr('cover')); st = stone_mat('foot', [('thorn_rock_mossy', .8, .45), ('map_rock', .7, .4)], 'thorn_moss_ground', mossmask=False); O = []; lows = []; b = 0
    COL = {'v': F([.40, .15, .86]), 'c': F([.11, .60, .84]), 'p': F([.86, .20, .60]), 'l': F([.32, .25, .88])}
    pts = [((.05, .02, 0), (.10, .06, 1), 2.86, .30, 'v'), ((.36, .10, 0), (.42, .10, 1), 1.95, .22, 'l'), ((-.34, .02, 0), (-.40, .10, 1), 2.10, .235, 'c'), ((.10, -.34, 0), (.12, -.52, 1), 1.55, .19, 'p'), ((-.10, .36, 0), (-.10, .50, 1), 1.70, .20, 'v'), ((.48, -.24, 0), (.85, -.40, 1), 1.10, .14, 'c'), ((-.44, -.26, 0), (-.80, -.45, 1), 1.20, .155, 'l'), ((-.42, .36, 0), (-.85, .62, 1), .92, .125, 'p'), ((.40, .42, 0), (.7, .72, 1), .98, .13, 'v')]
    for i, (at, d, h, r, k) in enumerate(pts):
        P, T, L, lv, lt = prism(at, d, h, r, 700 + i); c0 = COL[k]; c1 = COL[pts[(i + 3) % 9][4]]; e, y, ch = L.T; veil = ss(.02, .22, fb(P * F([1, 1, .6]) + i, .22, 4, 41)); c = mixc(np.broadcast_to(c0 * .42, P.shape).copy(), c0, ss(0, .55, y)); c = mixc(c, c1, .30 * ss(.4, 1, y) + .12 * veil); c = mixc(c, F([.80, .82, .95]), .45 * veil * ss(1.0, .1, y) + .35 * ss(.82, 1.0, y)); c = mixc(c, F([.92, .92, 1.0]), .75 * ss(.016, .003, e) + .6 * ch); c *= (1 - .35 * ss(.10, .30, fb(P, (.5, .5, .10), 3, 43 + i)) * ss(.9, .3, y))[:, None]
        O.append(make(P, T, mat, c, cover=np.clip(.22 + .78 * ss(-.05, .75, y) + .25 * ss(.02, .004, e), 0, 1), name='c%d' % i)); lows.append((lv, lt))
    U, T = ico(6 if PRE else 7); foot = []
    for i, (at, size, yaw) in enumerate([((-.12, .08, -.12), (.80, .62, .40), .3), ((.48, -.30, -.16), (.46, .40, .32), 1.1), ((-.50, -.36, -.20), (.42, .36, .30), 2.0)]):
        r = hull(U, 900 + i, 14, (.7, 1.0), 20); P = turn(U * r[:, None] * F(size), yaw) + F(at); N = vnormals(P, T); ck, cm = cracks(P, 910 + i, 3, .03, .012, .05); P = P + N * (.05 * fb(P, .35, 4, 3) + .012 * fb(P, .06, 3, 4) + ck)[:, None]; N = vnormals(P, T); cv = cavity(P, T, 8); c = mixc(np.broadcast_to(F([.15, .145, .14]), P.shape).copy(), F([.085, .083, .085]), ss(-.1, .3, fb(P, .3, 4, 5))); c *= (1 - .5 * ss(.001, .012, cv) - .3 * cm)[:, None]; near = ss(.75, .1, np.hypot(P[:, 0], P[:, 1])) * ss(0, .3, P[:, 2] + .1); c = mixc(c, F([.30, .20, .46]), .45 * near); cov = ss(.55, .95, N[:, 2] * .7 + 1.0 * fb(P, .3, 3, 7)) * ss(.35, .6, np.hypot(P[:, 0], P[:, 1])); g_ = np.broadcast_to(F([.10, .125, .035]), P.shape); o = make(P, T, st, c, cov, g_, name='foot'); O.append(o); foot.append(o)
    near = bk.low_from(foot, 150, .03); lo = [near] + [bk.obj(v, t, 'lo', smooth=False) for v, t in lows]; near = bk.join(lo); A = np.concatenate([bk.points(o) for o in O]); bk.log('crystal', info(A))
    bake('crystal', O, OUT + 'crystal.baked.js', soft=.2, near=near, far=130, atlas=768, cage=.06, ground=False, det=('map_rock', .5), crease=18, far_size=.45, q=(82, 62, 64, 70), src='places/stones.py')
JOBS = {f'{k}': (lambda k=k: boulder(k)) for k in ('granite', 'wet', 'frost', 'red', 'tan')}
JOBS.update(crystal=crystal, shingle=shingle, seastack=seastack, rockface=rockface, canyonwall=canyonwall, butte=butte)
if __name__ == '__main__':
    for j in [a for a in sys.argv[1:] if not a.startswith('--')]: bk.start(5); JOBS[j]()
