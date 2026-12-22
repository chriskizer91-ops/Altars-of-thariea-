"""The meadow's two pictures: grass.py <out folder> [--preview]
  grass.tex.js    four tufts of real modelled blades (fine meadow, low thick clump, seed heads, tall wisps with dry straws), 256 x 256 each.
                  Not colours but three greys, so every land paints them its own colour in the grass shader:
                  red = light and dark (grain, folds, the blades' shadows on each other), green = how dry (straw, seed heads), blue = how far up its own blade
  flowers.tex.js  six blooms and six stems with leaves and buds (ox-eye daisy, cornflower, poppy, buttercup, clover, harebell), in colour
Both are written as two pictures side by side: the colours, then the outline (alpha) in grey, so no colour is lost along the edges."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import bakekit as bk, bpy, math, numpy as np, io, json, base64
from PIL import Image
OUT = next(a for a in sys.argv[1:] if not a.startswith('--')); WHAT = [a for a in ('grass', 'flowers') if '--' + a in sys.argv] or ['grass', 'flowers']
F = np.float32; bk.start(5); bpy.context.scene.cycles.samples = 24; R = np.random.default_rng(11); pi = math.pi

class Mesh:
    "gathers strips and petals into one mesh, with one colour (three numbers) per point"
    def __init__(s): s.P, s.C, s.I, s.n = [], [], [], 0
    def sheet(s, G, C, close=False):
        "G: points (rows, columns, 3); C: colours that fit (rows, columns, 3)"
        a, b = G.shape[:2]; k = np.arange(a * b).reshape(a, b) + s.n; s.P.append(G.reshape(-1, 3)); s.C.append(np.broadcast_to(C, G.shape).reshape(-1, 3)); s.n += a * b
        q = np.stack([k[:-1, :-1], k[:-1, 1:], k[1:, 1:], k[1:, :-1]], -1).reshape(-1, 4); s.I.append(q)
    def tube(s, path, r, C, sides=8):
        sides *= 3
        p = np.asarray(path, F); n = len(p); r = np.broadcast_to(np.asarray(r, F), (n,)); t = np.gradient(p, axis=0); t /= np.linalg.norm(t, axis=1, keepdims=True) + 1e-9
        a = np.cross(t, (0.31, 0.9, 0.29)); a /= np.linalg.norm(a, axis=1, keepdims=True) + 1e-9; b = np.cross(t, a); th = np.linspace(0, 2 * pi, sides + 1)
        G = p[:, None] + (a[:, None] * np.cos(th)[None, :, None] + b[:, None] * np.sin(th)[None, :, None]) * r[:, None, None]; C = np.asarray(C, F); s.sheet(G, C[:, None] if C.ndim == 2 else C)
    def blob(s, at, r, C, axis=(0, 0, 1), k=1.0, n=8):
        n *= 3
        "a ball (k: longer along its axis)"
        ax = np.asarray(axis, F); ax = ax / np.linalg.norm(ax); a = np.cross(ax, (.3, .8, .52)); a /= np.linalg.norm(a); b = np.cross(ax, a); u = np.linspace(0, pi, n)[:, None]; v = np.linspace(0, 2 * pi, n + 1)[None]
        s.sheet(np.asarray(at, F) + r * (np.sin(u) * np.cos(v))[..., None] * a + r * (np.sin(u) * np.sin(v))[..., None] * b + r * k * (-np.cos(u) * np.ones_like(v))[..., None] * ax, np.asarray(C, F))
    def object(s, mat, name='o'):
        o = bk.grid(np.concatenate(s.P), np.concatenate(s.I), name, mat); a = o.data.color_attributes.new('par', 'FLOAT_COLOR', 'POINT'); c = np.concatenate(s.C).astype(F)
        a.data.foreach_set('color', np.concatenate([c, np.ones((len(c), 1), F)], 1).ravel()); return o

def write(name, rgb, a, meta, q):
    "rgb (already as it should be stored, 0..1) and the outline, side by side"
    u = a < .04; j = bk.sk.ndi.distance_transform_edt(u, return_distances=False, return_indices=True); rgb = rgb[j[0], j[1]]
    im = np.concatenate([rgb, np.repeat(a[..., None], 3, 2)], 1); pic = Image.fromarray(np.clip(im * 255 + .5, 0, 255).astype(np.uint8), 'RGB'); b = io.BytesIO(); pic.save(b, 'WEBP', quality=q, method=6)
    s = f"// Made by tools/models/places/grass.py. Do not edit by hand. {meta.pop('say')}\nexport default {json.dumps(dict(meta=meta, pic='data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()), separators=(',', ':'))};\n"
    os.makedirs(OUT, exist_ok=True); open(os.path.join(OUT, name), 'w').write(s); pic.save(f'/tmp/grass/{name}.png'); print('wrote', name, '%.2f MB' % (len(s) / 1e6), pic.size, 'cover %.0f%%' % (100 * (a > .45).mean()))

# ---------------------------------------------------------------- the grass
def blade(M, x, y, h, lean, curve, w, dry, turn=None, fold=.35, tip=1.0, side=None):
    "one blade: a folded, twisting, tapering strip. lean, curve: how far its tip goes sideways (metres); the end droops when it curves far"
    n = 90; t = np.linspace(0, 1, n); th = R.uniform(-1.1, 1.1) if turn is None else turn; d = np.array([math.cos(th) * (side or R.choice([-1, 1])), math.sin(th) * .6])
    off = lean * t + curve * t ** 2.6; z = h * (t - .22 * abs(curve) / h * t ** 4); wob = .006 * np.sin(t * R.uniform(3, 7) + R.uniform(0, 6))
    p = np.stack([x + d[0] * off + wob, y + d[1] * off, z + (R.uniform(0, .045) if turn is None and h < .3 else R.uniform(0, .02))], 1); wd = w * (np.minimum(1, .55 + 2.2 * t) * (1 - t ** 2.4) ** .8) + 3e-4; tw = R.uniform(-.7, .7) + R.uniform(-1.3, 1.3) * t; s = np.stack([np.cos(tw), np.sin(tw), 0 * t], 1); nn = np.stack([-np.sin(tw), np.cos(tw), .0 * t], 1)
    k = np.linspace(-1, 1, 11); G = p[:, None] + s[:, None] * (k[None, :, None] * wd[:, None, None] * .5) + nn[:, None] * ((np.abs(k)[None, :, None] - .5) * fold * wd[:, None, None])
    C = np.zeros((n, 11, 3), F); C[..., 0] = R.uniform(.72, 1) * (.88 + .12 * np.sign(k + .01))[None] * (1 - .18 * (np.abs(k) < .2))[None]; C[..., 1] = np.clip(dry + .5 * np.clip(t - .82, 0, 1)[:, None] * R.uniform(0, 3), 0, 1); C[..., 2] = t[:, None] * tip; M.sheet(G, C)
    return p
def head(M, p, L, kind):
    "a seed head on the end of a stalk p: 'rye' two rows of spikelets, 'bent' an airy branching plume, 'cock' tight bunches"
    e = p[-1]; d = p[-1] - p[-4]; d = d / np.linalg.norm(d); sd = np.array([d[2], 0, -d[0]]); c = lambda: (R.uniform(.5, .8), R.uniform(.45, .8), R.uniform(.6, .85))
    if kind == 'rye':
        for i in range(15): u = i / 15; g = 1 if i % 2 else -1; ax = d * .95 + sd * g * .2 + np.array([0, R.uniform(-.2, .2), 0]); M.blob(e + d * L * u + sd * g * .0016, .0021 * (1.1 - u * .55), c(), ax, 2.6)
        M.tube([e, e + d * L], .0011, c())
    elif kind == 'bent':
        for i in range(26):
            u = R.uniform(0, 1) ** .8; b = e + d * L * u; r = L * .2 * (1 - u * .8) * R.uniform(.4, 1); a = R.uniform(0, 2 * pi); q = b + sd * math.cos(a) * r + np.array([0, math.sin(a) * r, 0]) + d * r * 1.1; m = (b + q) / 2 + d * r * .12; M.tube([b, m, q], .0007, c(), 5)
            for v in (.55, .8, 1.0): M.blob(b + (q - b) * v + R.normal(0, .001, 3), .0012, c(), d + R.normal(0, .3, 3), 2.0, 6)
        M.tube([e, e + d * L], .001, c())
    else:
        for i in range(7):
            u = i / 7; b = e + d * L * u + sd * (.008 if i % 2 else -.008) * (1.2 - u)
            for _ in range(9): M.blob(b + R.normal(0, .0042, 3), .0032, c(), d + R.normal(0, .5, 3), 1.9, 6)
        M.tube([e, e + d * L], .0013, c())
def tuft(kind):
    M = Mesh(); W = .25; stalks = lambda n, h0, h1, K, dry: [head(M, blade(M, R.uniform(-.13, .13), R.uniform(-.03, .03), R.uniform(h0, h1), R.uniform(-.05, .05), R.uniform(.01, .06), .0066, dry(), fold=.8), R.uniform(.045, .07), R.choice(K)) for _ in range(n)]
    def many(n, h0, h1, w0, w1, sp, cur, drys=.08, bias=0.0):
        for _ in range(n):
            x = np.clip(R.normal(0, sp), -W * .8, W * .8); o = x / (W * .8); h = R.uniform(h0, h1) * (1 - .3 * o * o); s = 1 if R.random() < .5 + .5 * np.clip(o * 2.2 + bias, -1, 1) else -1
            blade(M, x, R.uniform(-.05, .05), h, R.uniform(.0, .34) * h + abs(o) * h * .25, R.uniform(*cur) * h, R.uniform(w0, w1), R.uniform(.6, 1) if R.random() < drys else R.uniform(0, .22), side=s)
    # rooted close together and fanning out, so a tuft has no straight foot; a few loose blades at its sides
    if kind == 0: many(80, .2, .44, .0044, .0074, .065, (.05, .6)); many(46, .08, .22, .004, .0062, .085, (.1, .6), .15); many(14, .05, .15, .004, .006, .17, (.1, .6), .1)
    if kind == 1: many(96, .16, .37, .005, .0085, .07, (.15, .8)); many(54, .06, .18, .0045, .007, .09, (.1, .7), .12); many(14, .05, .13, .004, .006, .18, (.1, .6), .1)
    if kind == 2: many(76, .18, .41, .0042, .007, .075, (.05, .6), .1, .35); many(50, .08, .2, .004, .006, .09, (.05, .6), .15, .2); many(14, .05, .15, .004, .006, .17, (.1, .6), .2)
    if kind == 3: many(60, .22, .45, .0038, .0064, .06, (.08, .65), .2, -.2); many(46, .08, .22, .004, .006, .085, (.05, .6), .3); stalks(2, .36, .42, ['bent', 'rye'], lambda: R.uniform(.35, .7))
    return M

if 'grass' in WHAT:
    m = bk.Mat('blade'); sp = m.N('ShaderNodeSeparateColor'); m.put(sp.inputs[0], m.attr('par')); g = m.N('ShaderNodeSeparateColor'); m.put(g.inputs[0], m.grey(m.photo('bogmire_bank_grass', .16, random=False)))
    grain = m.step(g.outputs[0], .02, .5); co = m.N('ShaderNodeCombineColor'); m.put(co.inputs[0], m.math('MULTIPLY', sp.outputs[0], m.math('MULTIPLY_ADD', grain, .42, .62))); m.put(co.inputs[1], sp.outputs[1]); m.put(co.inputs[2], sp.outputs[2]); mat = m.done(co.outputs[0])
    A, B = bk.Atlas(512), bk.Atlas(512); pl = []; tris = 0
    for i in range(4): o = tuft(i).object(mat, 'tuft%d' % i); A.shoot([o], (-.3, .3), (.012, .5), (250, 250), shade=.85); pl.append(B.shoot([o], (-.3, .3), (.012, .5), (250, 250), shade=0)); tris += len(o.data.polygons) * 2
    tops = []                                                                                                   # each picture ends where its tallest blade does: empty picture costs a phone as much as grass
    for p in pl: y0, y1, x0, x1 = [int(round(v * A.S)) for v in (1 - p[3], 1 - p[1], p[0], p[2])]; rows = np.where((A.a[y0:y1, x0:x1] > .42).sum(1) > 1)[0]; tops.append(round(1 - float(rows[0]) / (y1 - y0), 4))
    pl = [(p[0], p[1], p[2], p[1] + (p[3] - p[1]) * t) for p, t in zip(pl, tops)]
    ra = A.rgb[..., 0]; rb = B.rgb; print('light', ra[A.a > .5].min(), ra[A.a > .5].mean(), ra[A.a > .5].max()); ra = np.clip(ra / np.percentile(ra[A.a > .5], 97), 0, 1) ** .8
    write('grass.tex.js', np.dstack([ra, rb[..., 1], rb[..., 2]]), A.a, dict(say=f'Four tufts of grass photographed from {tris:,} triangles of modelled blades and seed heads.', place=[[round(float(v), 5) for v in p] for p in pl], top=tops, tris=tris), 88)

# ---------------------------------------------------------------- the flowers (metres; from above they look up the z axis)
GREEN = np.array([.11, .2, .055], F); lerp = lambda a, b, t: np.asarray(a, F) * (1 - t) + np.asarray(b, F) * t
def petal(M, az, r0, L, w, shape, lift, col, tipc, cup=.25, wave=0.0, streak=.12, at=(0, 0, 0), nu=22, nv=13, basec=None, frame=None):
    "a petal from r0 outward: shape(u) its half width share, lift(u) its height, cup folds its sides up; col at the root to tipc at the tip, with fine lengthwise lines"
    nu, nv = nu * 3, nv * 3; u = np.linspace(0, 1, nu)[:, None]; v = np.linspace(-1, 1, nv)[None]; hw = w * .5 * shape(u); x = r0 + L * u; y = v * hw; z = lift(u) * L + cup * w * (np.abs(v) ** 2) * np.sin(np.clip(u, 0, 1) * pi * .9) + wave * L * np.sin(v * 7 + u * 5 + az * 3) * u ** 2 * .5
    x = x + 0 * v; z = z + 0 * v; c, s = math.cos(az), math.sin(az); G = np.stack([x * c - y * s, x * s + y * c, z], -1)
    if frame is not None: G = G @ frame.T
    ln = 1 - streak * (.5 + .5 * np.sin(v * 17 + 1.3 * np.sin(u * 6))) * (.3 + .7 * u); C = lerp(col, tipc, np.clip(u * 1.1, 0, 1)[..., None]) * ln[..., None]
    if basec is not None: C = lerp(C, basec, (np.clip(1 - u * 3.2, 0, 1) ** 1)[..., None] + 0 * C)
    M.sheet(G + np.asarray(at, F), C * R.uniform(.93, 1.05))
def daisy(M):
    n = 21
    for i in range(n): petal(M, i / n * 2 * pi + R.uniform(-.07, .07), .008, .0175 * R.uniform(.92, 1.06), .0062, lambda u: np.minimum(1, .45 + 1.6 * u) * np.clip((1 - u ** 7), .0, 1) ** .5, lambda u: .16 * u - .3 * u * u, (.62, .62, .44), (.72, .71, .66), .2, .02, .2, at=(0, 0, .0006 * (i % 3)))
    for i in range(150): r = .0088 * math.sqrt((i + .5) / 150); a = i * 2.39996; M.blob((r * math.cos(a), r * math.sin(a), .0045 * (1 - (r / .0098) ** 2)), .00095, lerp((.75, .5, .05), (.55, .24, .02), (r / .0088) ** 3) * R.uniform(.8, 1.1), k=1.6, n=6)
def cornflower(M):
    for i in range(11):
        a = i / 11 * 2 * pi + R.uniform(-.1, .1); L = .017 * R.uniform(.9, 1.1)
        for k in range(-2, 3): petal(M, a + k * .13, .0055, L * (1 - .05 * abs(k)), .0042, lambda u: (.35 + .9 * u) * np.clip(1 - u ** 3.5, 0, 1) ** .8, lambda u, k=k: .38 * u - .15 * u * u + .03 * k, (.10, .13, .5), (.13, .2, .74), .3, .0, .22)
    for i in range(26): a = R.uniform(0, 2 * pi); r = R.uniform(0, .007); q = np.array([r * math.cos(a), r * math.sin(a), .0]); M.tube([q, q * 1.5 + (0, 0, .007)], [.0009, .0006], (.26, .08, .4) if i % 3 else (.12, .05, .2), 6); M.blob(q * 1.5 + (0, 0, .0075), .0009, (.5, .4, .55), n=5)
def poppy(M):
    for j, (a0, lf, sc) in enumerate(((0, .28, 1.0), (pi / 2, .42, .9))):
        for i in range(2): petal(M, a0 + .35 + i * pi, .001, .034 * sc, .056 * sc, lambda u: np.clip(np.sin(np.clip(u * 1.02 + .04, 0, 1) * pi * .62) ** .75 * np.clip(1 - u ** 9, 0, 1) ** .45, .03, 1), lambda u, lf=lf: lf * u ** 1.4, (.5, .035, .02), (.66, .075, .03), .16, .07, .1, at=(0, 0, .002 * j), nu=34, nv=31, basec=(.05, .01, .02))
    M.blob((0, 0, .006), .0042, (.16, .24, .1), k=1.2); [M.tube([(.0042 * math.cos(t) * g, .0042 * math.sin(t) * g, .0112) for g in (0, .5, 1)], .0005, (.06, .03, .05), 5) for t in np.linspace(0, 2 * pi, 10)[:-1]]
    for i in range(44): a = R.uniform(0, 2 * pi); r = R.uniform(.006, .0105); q = np.array([r * math.cos(a), r * math.sin(a), R.uniform(.007, .011)]); M.tube([(q[0] * .4, q[1] * .4, .003), q], .0003, (.05, .02, .05), 5); M.blob(q, .00095, (.035, .025, .045), k=1.4, n=5)
def buttercup(M):
    for i in range(5): petal(M, i / 5 * 2 * pi + .2, .001, .0145, .0165, lambda u: np.clip(np.sin(np.clip(u + .05, 0, 1) * pi * .66) ** .8 * np.clip(1 - u ** 8, 0, 1) ** .5, .05, 1), lambda u: .42 * u ** 1.5, (.55, .36, .015), (.8, .58, .04), .2, .02, .08, at=(0, 0, .0009 * (i % 2)))
    for i in range(40): a = R.uniform(0, 2 * pi); r = .0045 * math.sqrt(R.random()); q = np.array([r * math.cos(a), r * math.sin(a), .004 + .002 * R.random()]); M.tube([(q[0] * .5, q[1] * .5, 0), q], .0003, (.5, .4, .06), 5); M.blob(q, .0007, (.7, .48, .06), k=1.5, n=5)
    M.blob((0, 0, .003), .002, (.3, .4, .06))
def clover(M, at=(0, 0, 0), r=.0135):
    for i in range(120):
        z = 1 - 1.55 * (i + .5) / 120; a = i * 2.39996; s = math.sqrt(max(0, 1 - z * z)); d = np.array([s * math.cos(a), s * math.sin(a), z * .95]); d2 = d + (0, 0, .35); d2 /= np.linalg.norm(d2); p0 = np.asarray(at) + d * r * .45; p1 = p0 + d2 * r * R.uniform(.62, .8); k = np.clip((z + .6) / 1.5, 0, 1); c = lerp((.4, .2, .3), (.5, .13, .34), k) * R.uniform(.8, 1.1)
        M.tube([p0, (p0 + p1) / 2, p1, p1 + d2 * r * .06], [r * .06, r * .085, r * .1, r * .02], np.stack([lerp((.55, .42, .46), c, .1), lerp((.6, .4, .46), c, .6), c, c * .8]), 6)
def bell(M, at, tilt, r=.0095, L=.018):
    "a harebell hanging from `at`: five lobes flaring at the mouth, frame turned by tilt (radians) to the side"
    n = 78; a = np.linspace(0, 2 * pi, 161)[None]; u = np.linspace(0, 1, n)[:, None]; lobe = .5 + .5 * np.cos(a * 5); rr = r * (np.clip(u * 7, 0, 1) ** .6 * (.62 + .16 * u) + .5 * np.clip(u - .62, 0, 1) ** 1.4 * 2.2 * (.75 + .25 * lobe)); z = -L * (u + .26 * np.clip(u - .66, 0, 1) * 3 * lobe)
    G = np.stack([rr * np.cos(a), rr * np.sin(a), z + 0 * a], -1); c, s = math.cos(tilt), math.sin(tilt); T = np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]]); C = lerp((.2, .19, .5), (.36, .33, .74), u[..., None] + 0 * G) * (1 - .22 * np.abs(np.cos(a * 2.5)) ** 14)[..., None]; M.sheet(G @ T.T + np.asarray(at, F), C)
    M.blob(np.asarray(at), r * .3, GREEN * 1.2, k=.8, n=6); [petal(M, k / 5 * 2 * pi, 0, r * .8, r * .12, lambda u: 1 - u, lambda u: -.2 * u, GREEN, GREEN, at=at, nu=5, nv=3) for k in range(5)]; q = np.asarray(at) + T @ np.array([0, 0, -L * 1.15]); M.tube([np.asarray(at) + T @ np.array([0, 0, -L * .5]), q], .0005, (.6, .6, .5), 5)
def harebell(M):
    top = np.array([-.012, 0, .068]); P = [np.array([.002, 0, 0]) * 1.0, np.array([-.002, 0, .03]), np.array([-.007, 0, .055]), top]; M.tube(np.array([lerp(P[int(t)], P[min(3, int(t) + 1)], t % 1) for t in np.linspace(0, 2.99, 20)]), .0006, GREEN, 6)
    for a, b, t in ((P[3], (-.024, -.003, .06), .28), (P[2], (.014, .004, .062), -.3), (P[1], (.024, 0, .04), -.2)): b = np.asarray(b); M.tube([a, (a + b) / 2 + (0, 0, .006), b], .0005, GREEN, 5); bell(M, b, t, .0085, .0165)
def leaf(M, at, d, L, w, shape, col, droop=.35, teeth=0.0, nu=30, nv=9):
    "a leaf from `at` leaning along d (x, z), flat to the viewer; a light middle vein and side veins"
    u = np.linspace(0, 1, nu)[:, None]; v = np.linspace(-1, 1, nv)[None]; d = np.asarray(d, F) / np.linalg.norm(d); q = np.array([-d[1], d[0]]); hw = w * .5 * shape(u) * (1 + teeth * (np.abs((u * 9) % 1 - .5) * 2 - .5)); x = L * u; y = v * hw; X = d[0] * x + q[0] * y; Z = d[1] * x + q[1] * y - droop * L * u * u
    G = np.stack([X + 0 * v, -.002 - .1 * L * np.sin(u * pi) - np.abs(v) * hw * .5, Z + 0 * v], -1); c = np.asarray(col, F) * (.78 + .32 * np.exp(-(v * 7) ** 2) + .1 * np.sin(u * 60 - np.abs(v) * 9))[..., None] * (.8 + .35 * u[..., None]); M.sheet(G + np.asarray(at, F), c)
spoon = lambda u: np.sin(np.clip(.12 + u * .88, 0, 1) * pi) ** .8 * (.45 + .75 * u); lance = lambda u: np.sin(np.clip(.03 + u * .97, 0, 1) * pi) ** .7 * (1.15 - .5 * u); strap = lambda u: np.clip(.6 + u, 0, 1) * np.clip(1 - u ** 3, 0, 1) ** .7
def stem(kind):
    M = Mesh(); H = .4; z = np.linspace(0, 1, 40); sway = {0: .004, 1: .006, 2: .009, 3: .007, 4: .004, 5: .006}[kind]; ph = R.uniform(0, 6); X = sway * np.sin(z * 4 + ph) * np.sin(z * pi); p = np.stack([X, 0 * z, z * H], 1); at = lambda t: np.array([np.interp(t, z, X), -.001, t * H])
    th = [.0016, .0015, .0014, .0013, .0015, .0009][kind]; g = [GREEN, (.15, .21, .12), (.13, .2, .07), GREEN * 1.05, GREEN, (.12, .2, .08)][kind]; M.tube(p, np.linspace(th * 1.15, th * .8, 40), np.asarray(g, F))
    if kind == 0:
        for t, s, L in ((.03, 1, .05), (.04, -1, .055), (.09, 1, .045), (.2, -1, .036), (.33, 1, .032), (.47, -1, .026), (.62, 1, .02), (.77, -1, .015)): leaf(M, at(t), (s, .9 + t), L, L * .3, spoon if t < .15 else lance, GREEN * R.uniform(.85, 1.15), .25, .5)
        b = at(.55); e = b + (.024, 0, .06); M.tube([b, (b + e) / 2 + (.006, 0, 0), e], .0009, GREEN); M.blob(e, .0045, (.2, .28, .08), k=.9); [petal(M, k / 9 * 2 * pi, .001, .006, .002, lance, lambda u: .8 * u, (.4, .45, .25), (.62, .6, .45), at=e, nu=6, nv=3) for k in range(9)]
    if kind == 1:
        for t, s in ((.04, 1), (.07, -1), (.16, 1), (.24, -1), (.36, 1), (.45, -1), (.58, 1), (.7, -1), (.82, 1)): leaf(M, at(t), (s, 2.0), .09 * (1 - .55 * t), .0055, strap, (.15, .21, .13), .3)
        b = at(.5); e = b + (-.03, 0, .1); M.tube([b, (b + e) / 2 + (-.007, 0, 0), e], .0009, (.15, .21, .12)); M.blob(e, .0052, (.16, .2, .09), k=1.35); [petal(M, k / 8 * 2 * pi, .0005, .006, .0018, lance, lambda u: 1.3 * u, (.1, .12, .42), (.14, .2, .7), at=e + (0, 0, .005), nu=6, nv=3) for k in range(8)]
        for k in range(30): a = k * 2.4; M.blob(at(.985) + (.0042 * math.cos(a), .0042 * math.sin(a), -.006 + .0004 * k), .0014, (.14, .19, .08), k=1.5, n=5)
    if kind == 2:
        for t, s, L in ((.02, 1, .075), (.03, -1, .085), (.08, 1, .07), (.14, -1, .06), (.28, 1, .04)):
            d = np.array([s, 1.1]); d /= np.linalg.norm(d); M.tube([at(t) + np.array([d[0], 0, d[1]]) * L * q - (0, 0, .25 * L * q * q) for q in np.linspace(0, 1, 8)], .0008, GREEN)
            for q in np.linspace(.2, 1, 6):
                for w in (-1, 1): e = np.array([d[0] + w * -d[1] * .8, d[1] + w * d[0] * .8]); leaf(M, at(t) + np.array([d[0], 0, d[1]]) * L * q - (0, 0, .25 * L * q * q), e, L * .3 * (1.2 - .6 * q), L * .075, lance, (.12, .2, .08), .2, .8, 14, 5)
        b = at(.42); e = b + (.03, 0, .1); M.tube([b, b + (.016, 0, .08), b + (.024, 0, .112), e], .0009, (.13, .2, .08)); M.blob(e + (.002, 0, -.009), .0058, (.14, .2, .07), k=1.7); M.tube([e + (.002, -.0055, -.02), e + (.002, -.006, 0)], .0009, (.55, .07, .03))
        for i in range(260): t = R.uniform(.05, .98); a = R.uniform(0, 2 * pi); q = at(t); M.tube([q, q + np.array([math.cos(a), math.sin(a), .15]) * .0032], .00016, (.3, .32, .2), 3)
    if kind == 3:
        for t, s, L in ((.03, 1, .06), (.05, -1, .065), (.16, 1, .05), (.32, -1, .04), (.5, 1, .028)):
            for w in (-.75, -.35, 0, .35, .75): leaf(M, at(t) + np.array([s, 0, 1.0]) * L * .35, (s * math.cos(w) - math.sin(w), math.cos(w) + s * math.sin(w)), L * .75 * (1 - .25 * abs(w)), L * .17, lance, GREEN * R.uniform(.85, 1.2), .18, .7, 18, 5)
            M.tube([at(t), at(t) + np.array([s, 0, 1.0]) * L * .36], .0008, GREEN)
        b = at(.5); e = b + (-.028, 0, .13); M.tube([b, (b + e) / 2 + (-.007, 0, 0), e], .0009, GREEN); M.blob(e, .0042, (.5, .42, .05), k=1.1); [petal(M, k / 5 * 2 * pi, .001, .006, .004, lance, lambda u: 1.1 * u, GREEN * 1.3, (.35, .38, .08), at=e - (0, 0, .004), nu=6, nv=3) for k in range(5)]
    if kind == 4:
        for t, s, L in ((.05, 1, .05), (.08, -1, .06), (.3, 1, .05), (.48, -1, .045), (.84, 1, .018), (.86, -1, .02)):
            q = at(t) + np.array([s * .62, 0, .8]) * L; M.tube([at(t), q], .0007, GREEN)
            for w in (-1.15, 0, 1.15):
                d = (s * .5 * math.cos(w) - math.sin(w), math.cos(w) + s * .5 * math.sin(w)); leaf(M, q, d, .024 * (.6 + L * 9), .016 * (.6 + L * 9), spoon, GREEN * 1.05, .1); leaf(M, q + np.array([d[0], 0, d[1]]) * .009 + (0, -.004, 0), d, .006, .012, lance, (.3, .38, .2), .1, 0, 6, 5)
        clover(M, at(.62) + (.02, 0, .05), .0075); M.tube([at(.5), at(.62) + (.02, 0, .046)], .0008, GREEN)
    if kind == 5:
        for t, s in ((.03, 1), (.05, -1), (.1, 1), (.2, -1), (.33, 1), (.47, -1), (.6, 1), (.75, -1)): leaf(M, at(t), (s, 1.7), .055 * (1 - .4 * t), .0026, strap, (.12, .2, .08), .3)
        for s in (-1, 1): leaf(M, at(.015), (s, .7), .03, .017, spoon, GREEN, .1)
    return M

if 'flowers' in WHAT:
    m = bk.Mat('petal'); c = m.attr('par'); g = m.N('ShaderNodeSeparateColor'); m.put(g.inputs[0], m.grey(m.photo('wick_leaf_canopy', .02, random=False))); k = m.math('MULTIPLY_ADD', m.step(g.outputs[0], .02, .5), .24, .82); cc = m.N('ShaderNodeCombineColor'); [m.put(cc.inputs[i], k) for i in range(3)]; mat = m.done(m.mul(c, cc.outputs[0]))
    A = bk.Atlas(512); S = []; blooms = []; stems = []; tris = 0
    for i, (f, r) in enumerate(((daisy, .0275), (cornflower, .0255), (poppy, .038), (buttercup, .0165), (clover, .0165), (harebell, .037))):
        M = Mesh(); f(M); o = M.object(mat, f.__name__); tris += len(o.data.polygons) * 2
        if i < 4: pl = A.shoot([o], (-r, r), (-r, r), (120, 120), axis='z', shade=.75)
        elif i == 4: pl = A.shoot([o], (-r, r), (-r * .85, r * 1.15), (120, 120), shade=.8)
        else: pl = A.shoot([o], (-r, r), (0, 2 * r), (120, 120), shade=.7)
        blooms.append([round(float(v), 5) for v in pl]); S.append(r)
    A.x = 0; A.y += A.row + 4; A.row = 0
    for i in range(6): o = stem(i).object(mat, 'stem%d' % i); tris += len(o.data.polygons) * 2; stems.append([round(float(v), 5) for v in A.shoot([o], (-.05, .05), (0, .4), (62, 248), shade=.8)])
    write('flowers.tex.js', bk.srgb(A.rgb), A.a, dict(say=f'Six meadow flowers, their blooms and their stems, photographed from {tris:,} triangles.', bloom=blooms, half=S, stem=stems, tris=tris), 90)
