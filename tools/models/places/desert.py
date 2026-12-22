"""The desert's plants of Christopher's map (tide.js "Outlying habitats": columnar cactus, prickly pear, blue agave, barrel cactus, dry bunchgrass) (Dec 22, 2026).
   python places/desert.py <cactus|pricklypear|agave|barrel|bunchgrass> ... [--preview] [--out folder]      see GUIDE-PLACES.md
Cacti and agave: every rib, areole, spine, pad, leaf and tooth is modelled for real (a million triangles and more a kind), photographed flat (colour, the way it faces, the shadow in
its hollows, what is empty) onto one picture, and laid on light solid models built here by rule: a rib or a pad is photographed once and repeated, so the picture stays sharp close by.
Three levels share the picture, and every point carries a tint and its own shadow (tone), so no two stems look the same. Written as kits/<name>.baked.js with `variants`
[[near, middle, far], ...] in place of near and far; game/shared/better/kinds/desert.js draws them. Bunchgrass: plants/bunchgrass.plant.js, the kit's own cards."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bakekit as bk, sculptkit as sk, math, json, numpy as np, bpy
from PIL import Image
from mathutils import Vector
from mathutils.bvhtree import BVHTree
F = np.float32; pi = math.pi; TAU = 2 * pi; ndi = sk.ndi
OUT = sys.argv[sys.argv.index('--out') + 1] if '--out' in sys.argv else '/home/claude/work/h/desert'; SRC = 'places/desert.py'
A3 = lambda *a: np.array(a, F)
def unit(v): v = np.asarray(v, F); return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
def sst(a, b, x): t = np.clip((np.asarray(x, F) - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def mixc(a, b, k): k = np.asarray(k, F)[..., None]; return np.asarray(a, F) * (1 - k) + np.asarray(b, F) * k
def fbm2(a, b, c=0.0, o=4): B = np.broadcast_arrays(np.asarray(a, F), np.asarray(b, F), np.asarray(c, F)); return sk.fbm(np.stack(B, -1).reshape(-1, 3).astype(F), 1.0, o, 0).reshape(B[0].shape)
_ph = {}
def photo(name, u, v):
    "a photo's own light and dark (1 on average) at (u, v) in widths of it"
    if name not in _ph: a = np.asarray(Image.open(next(d + name + '.webp' for d in bk.TEX if os.path.exists(d + name + '.webp'))).convert('L'), F) / 255; a = a ** 1.6; _ph[name] = a / ndi.gaussian_filter(a, a.shape[0] / 5, mode='wrap')
    a = _ph[name]; S = a.shape[0]; return ndi.map_coordinates(a, [np.mod(v * S, S).ravel(), np.mod(u * S, S).ravel()], order=1, mode='grid-wrap').reshape(np.shape(u)).astype(F)

# ---------------------------------------------------------------- high pieces: points, faces, a colour and a mask (1 = spine) per point
_mat = {}; T0 = [0]
_start = bk.start
def start(seed): T0[0] += 1; return _start(seed)
bk.start = start
def vmat():
    if _mat.get('scene') != T0[0]: _mat['scene'] = T0[0]; m = bk.Mat('paint'); k = m.done(m.attr('C'), mask=m.attr('M')); k.cycles.emission_sampling = 'NONE'; _mat['m'] = k
    return _mat['m']
def piece(P, f, C, M=0.0, name='p'):
    o = bk.grid(P, f, name, vmat()); n = len(P)
    for nm, v in (('C', np.broadcast_to(np.asarray(C, F), (n, 3))), ('M', np.repeat(np.broadcast_to(np.asarray(M, F), (n,))[:, None], 3, 1))): a = o.data.attributes.new(nm, 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.concatenate([v, np.ones((n, 1))], 1).astype(F).ravel())
    return o
def sheet(P, C, M=0.0, name='sheet'):
    "a surface from a grid of points (rows, columns, 3)"
    a, b = P.shape[:2]; i = np.arange(a * b).reshape(a, b); q = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4); return piece(P.reshape(-1, 3), q, np.broadcast_to(C, P.shape).reshape(-1, 3), np.broadcast_to(np.asarray(M, F), (a, b)).ravel(), name)
def spines(O, D, L, R, C0, C1, bend=None, seg=5, sides=5, name='spines'):
    "tapered needles: feet O, along D, L long, R thick at the foot, coloured C0 (foot) to C1 (tip); bend: how far the tip is drawn aside"
    O, D = np.asarray(O, F), unit(D); n = len(O); L = np.broadcast_to(np.asarray(L, F), (n,)); R = np.broadcast_to(np.asarray(R, F), (n,)); t = np.linspace(0, 1, seg + 1); a = unit(np.cross(D, np.where(np.abs(D[:, 2:3]) < .9, A3(0, 0, 1), A3(1, 0, 0)))); b = np.cross(D, a)
    c = O[:, None] + D[:, None] * (L[:, None] * t)[..., None] + (0 if bend is None else np.asarray(bend, F)[:, None] * (t ** 2)[None, :, None]); th = np.arange(sides) / sides * TAU; r = R[:, None] * (1 - t * .93)[None]
    P = c[:, :, None] + (a[:, None, None] * np.cos(th)[None, None, :, None] + b[:, None, None] * np.sin(th)[None, None, :, None]) * r[..., None, None]; m = (seg + 1) * sides
    q = np.array([(i * sides + k, i * sides + (k + 1) % sides, (i + 1) * sides + (k + 1) % sides, (i + 1) * sides + k) for i in range(seg) for k in range(sides)]); f = (q[None] + (np.arange(n) * m)[:, None, None]).reshape(-1, 4)
    C0, C1 = np.broadcast_to(np.asarray(C0, F), (n, 3)), np.broadcast_to(np.asarray(C1, F), (n, 3)); C = np.repeat(C0[:, None] * (1 - t[None, :, None] ** .7) + C1[:, None] * t[None, :, None] ** .7, sides, 1).reshape(-1, 3); return piece(P.reshape(-1, 3), f, C, 1.0, name)
def blobs(O, R, C, squash=(1, 1, 1), n=7, name='blobs'):
    O = np.asarray(O, F); k = len(O); R = np.broadcast_to(np.asarray(R, F), (k,)); u = np.linspace(.02, pi - .02, n + 1); th = np.arange(2 * n) / (2 * n) * TAU; U, H = np.meshgrid(u, th, indexing='ij'); V = np.stack([np.sin(U) * np.cos(H) * squash[0], np.sin(U) * np.sin(H) * squash[1], np.cos(U) * squash[2]], -1).reshape(-1, 3).astype(F); m = 2 * n
    q = np.array([(i * m + j, i * m + (j + 1) % m, (i + 1) * m + (j + 1) % m, (i + 1) * m + j) for i in range(n) for j in range(m)]); P = (O[:, None] + V[None] * R[:, None, None]).reshape(-1, 3); return piece(P, (q[None] + (np.arange(k) * len(V))[:, None, None]).reshape(-1, 4), np.repeat(np.broadcast_to(np.asarray(C, F), (k, 3)), len(V), 0), .4, name)

# ---------------------------------------------------------------- the picture: flat photographs side by side, every one with colour, direction, shadow, emptiness
class Pic:
    def __init__(s, size): s.S = size // 2 if bk.PREVIEW else size; s.k = s.S / size; S = s.S; s.rgb = np.zeros((S, S, 3), F); s.a = np.zeros((S, S), F); s.nx = np.zeros((S, S), F); s.ny = s.nx.copy(); s.ao = np.ones((S, S), F); s.m = np.zeros((S, S), F); s.hi = 0
    def snap(s, objs, xr, zr, at, size, axis='-y', low=None, wrap=(0, 0), flat=False, samples=20, solid=False, aogain=1.0):
        """photographs objs inside xr, zr to the place at (x, y) of size (w, h) picture points (of the full size). low(x, z): the light model's own direction there (default: straight at us).
        wrap: metres more on each side (so a repeating piece has no seam). solid: nothing of it is empty. -> (u0, v0, u1, v1)"""
        g = 4; (px, py), (pw, ph) = at, size; k = s.k; X, Y, W, H = [int(round(v * k)) for v in (px, py, pw, ph)]; dx, dz = wrap; mx = (xr[1] - xr[0]) / W; mz = (zr[1] - zr[0]) / H; gx = max(2, int(g * k)); fx, fz = (gx if dx else 0), (gx if dz else 0)
        w, h = W + 2 * fx, H + 2 * fz; x0, x1, z0, z1 = xr[0] - fx * mx, xr[1] + fx * mx, zr[0] - fz * mz, zr[1] + fz * mz
        S = bpy.context.scene; cam = bk.link(bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))); cam.data.type = 'ORTHO'; WW, HH = x1 - x0, z1 - z0; cam.data.ortho_scale = max(WW, HH * w / h) if w >= h else max(HH, WW * h / w); cx, cz = (x0 + x1) / 2, (z0 + z1) / 2
        if axis == 'z': cam.location = (cx, cz, 50); cam.rotation_euler = (0, 0, 0)
        else: cam.location = (cx, -50, cz); cam.rotation_euler = (pi / 2, 0, 0)
        cam.data.clip_end = 200; S.camera = cam; R = S.render; R.resolution_x, R.resolution_y, R.resolution_percentage = w, h, 100; R.pixel_aspect_x = 1; R.pixel_aspect_y = (HH / h) / (WW / w); R.film_transparent = True; R.filter_size = 1.0; R.image_settings.file_format = 'OPEN_EXR'; R.image_settings.color_depth = '32'; R.image_settings.color_mode = 'RGBA'; S.view_settings.view_transform = 'Raw'; S.cycles.samples = samples
        want = set(objs); [setattr(o, 'hide_render', o not in want) for o in bpy.data.objects]
        def pic(which):
            if which == 'NRM':
                m = bpy.data.materials.get('nrm') 
                if not m: m = bpy.data.materials.new('nrm'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); e = t.nodes.new('ShaderNodeEmission'); q = t.nodes.new('ShaderNodeNewGeometry'); o = t.nodes.new('ShaderNodeOutputMaterial'); t.links.new(q.outputs['Normal'], e.inputs[0]); mm = t.nodes.new('ShaderNodeVectorMath'); mm.operation = 'MULTIPLY_ADD'; mm.inputs[1].default_value = (.5,) * 3; mm.inputs[2].default_value = (.5,) * 3; t.links.new(q.outputs['Normal'], mm.inputs[0]); t.links.new(mm.outputs[0], e.inputs[0]); t.links.new(e.outputs[0], o.inputs[0]); m.cycles.emission_sampling = 'NONE'
                S.view_layers[0].material_override = m
            else: bk.show(which)
            f = f'/tmp/bk-{os.getpid()}.exr'; R.filepath = f; bpy.ops.render.render(write_still=True); im = bpy.data.images.load(f); a = np.empty(w * h * 4, F); im.pixels.foreach_get(a); bpy.data.images.remove(im); os.unlink(f); S.view_layers[0].material_override = None; return a.reshape(h, w, 4)[::-1].copy()
        c = pic('COL'); al = c[..., 3]; un = lambda q: q[..., :3] / np.maximum(q[..., 3:], 1e-4); rgb = un(c); msk = un(pic('MASK'))[..., 0]
        wd = S.world; wd.use_nodes = True; bg = wd.node_tree.nodes.get('Background') or wd.node_tree.nodes.new('ShaderNodeBackground'); bg.inputs[0].default_value = (1, 1, 1, 1); bg.inputs[1].default_value = 1.0; ow = wd.node_tree.nodes.get('World Output') or wd.node_tree.nodes.new('ShaderNodeOutputWorld'); wd.node_tree.links.new(bg.outputs[0], ow.inputs[0]); b = S.cycles.max_bounces; S.cycles.max_bounces = 1; S.cycles.samples = 24 if bk.PREVIEW else 64; ao = np.clip(un(pic('SOLID')).mean(-1) / .8 * aogain, 0, 1); S.cycles.max_bounces = b; S.cycles.samples = samples
        n = unit(un(pic('NRM')) * 2 - 1) if not flat else None; bpy.data.objects.remove(cam)
        if n is not None:
            zz, xx = np.meshgrid(z1 - (np.arange(h) + .5) * mz, x0 + (np.arange(w) + .5) * mx, indexing='ij'); fr, T, B = (A3(0, -1, 0), A3(1, 0, 0), A3(0, 0, 1)) if axis != 'z' else (A3(0, 0, 1), A3(1, 0, 0), A3(0, 1, 0)); N = np.broadcast_to(fr, n.shape) if low is None else unit(low(xx, zz)); d = lambda p, q: (p * q).sum(-1); TT = unit(T - N * d(N, T)[..., None]); BB = unit(B - N * d(N, B)[..., None]); nx, ny = d(n, TT), d(n, BB); nz = d(n, N); back = nz < .12; l = np.sqrt(nx ** 2 + ny ** 2) + 1e-6; nx, ny = np.where(back, nx / l * .99, nx), np.where(back, ny / l * .99, ny)
        else: nx = ny = np.zeros((h, w), F)
        u = al < .5
        if u.any() and (~u).any(): j = ndi.distance_transform_edt(u, return_distances=False, return_indices=True); rgb, nx, ny, ao, msk = [q[j[0], j[1]] for q in (rgb, nx, ny, ao, msk)]
        ya, xa = Y - fz, X - fx; sl = (slice(max(0, ya), min(s.S, ya + h)), slice(max(0, xa), min(s.S, xa + w))); cut = (slice(sl[0].start - ya, sl[0].stop - ya), slice(sl[1].start - xa, sl[1].stop - xa))
        s.rgb[sl], s.nx[sl], s.ny[sl], s.ao[sl], s.m[sl], s.a[sl] = rgb[cut], nx[cut], ny[cut], ao[cut], msk[cut], (np.ones_like(al) if solid else al)[cut]
        s.hi += sum(sum(len(p.vertices) - 2 for p in o.data.polygons) if len(o.data.polygons) < 1000 else len(o.data.loops) - 2 * len(o.data.polygons) for o in objs); bk.log('  photographed', w, 'x', h, 'cover %.0f%%' % (100 * (al > .5).mean()), f'{s.hi:,} triangles so far'); return (X / s.S, 1 - (Y + H) / s.S, (X + W) / s.S, 1 - Y / s.S)
    def maps(s, q=(72, 62, 60, 45, 70)):
        e = s.a < .02; 
        if e.any(): j = ndi.distance_transform_edt(e, return_distances=False, return_indices=True); [v.__setitem__(e, v[j[0][e], j[1][e]]) for v in (s.rgb, s.nx, s.ny, s.ao, s.m)]
        h = s.S // 2; return dict(col=bk._webp(bk.srgb(s.rgb), q[0], 'RGB'), nx=bk._webp(s.nx * .5 + .5, q[1]), ny=bk._webp(s.ny * .5 + .5, q[1]), ao=bk._webp(s.ao, q[2], size=h), moss=bk._webp(s.m, q[3], size=h), cut=bk._webp(s.a, q[4]))

# ---------------------------------------------------------------- the light models
class Low:
    def __init__(s): s.P, s.N, s.U, s.T, s.I, s.n = [], [], [], [], [], 0
    def add(s, P, N, U, I, tone=(1, 1, 1), ao=1.0):
        P = np.asarray(P, F).reshape(-1, 3); n = len(P); T = np.concatenate([np.broadcast_to(np.asarray(tone, F), (n, 3)), np.broadcast_to(np.asarray(ao, F), (n,))[:, None]], 1); s.P.append(P); s.N.append(unit(np.asarray(N, F).reshape(-1, 3))); s.U.append(np.asarray(U, F).reshape(-1, 2)); s.T.append(T); s.I.append(np.asarray(I, np.int64).reshape(-1, 3) + s.n); s.n += n; return s
    def cells(s, G, NG, U0, U1, V0, V1, tone, ao=1.0, rect=(0, 0, 1, 1), flip=False):
        "a grid of points G (rows, cols, 3) whose every cell shows its own part (U0..U1, V0..V1, shares of rect) of the picture"
        a, b = G.shape[0] - 1, G.shape[1] - 1; i, j = [q.ravel() for q in np.meshgrid(np.arange(a), np.arange(b), indexing='ij')]; bc = lambda v: np.broadcast_to(np.asarray(v, F), (a, b)).ravel(); u0, u1, v0, v1 = map(bc, (U0, U1, V0, V1)); r0, r1, r2, r3 = rect; T = np.broadcast_to(np.asarray(tone, F), G.shape); A = np.broadcast_to(np.asarray(ao, F), G.shape[:2])
        cs = [(i, j, u0, v0), (i, j + 1, u1, v0), (i + 1, j + 1, u1, v1), (i + 1, j, u0, v1)]; P = np.stack([G[p, q] for p, q, _, _ in cs], 1).reshape(-1, 3); N = np.stack([NG[p, q] for p, q, _, _ in cs], 1).reshape(-1, 3); U = np.stack([np.stack([r0 + (r2 - r0) * u, r1 + (r3 - r1) * v], -1) for _, _, u, v in cs], 1).reshape(-1, 2); TT = np.stack([T[p, q] for p, q, _, _ in cs], 1).reshape(-1, 3); AA = np.stack([A[p, q] for p, q, _, _ in cs], 1).ravel()
        k = np.arange(a * b)[:, None] * 4; I = np.concatenate([k + [[0, 1, 2]], k + [[0, 2, 3]]]); I = I[:, ::-1] if flip else I; return s.add(P, N, U, I, TT, AA)
    def done(s):
        P, N, U, T, I = [np.concatenate(q) for q in (s.P, s.N, s.U, s.T, s.I)]; key = np.concatenate([np.round(P * 1e4), np.round(N * 120), np.round(U * 8192), np.round(T * 100)], 1).astype(np.int64); _, w, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); I = inv.ravel()[I]; P, N, U, T = P[w], N[w], U[w], T[w]
        a, b, c = P[I[:, 0]], P[I[:, 1]], P[I[:, 2]]; ar = np.linalg.norm(np.cross(b - a, c - a), axis=1); I = I[ar > 1e-8]; return P, N, U, T, I
def shade(L, floor=True, reach=.9, rays=40, blockers=None):
    "each point's own shadow from the plant round it and the ground: rays into the half of the sky it faces"
    P, N, U, T, I = L; bp = blockers or L; tr = BVHTree.FromPolygons([Vector(map(float, p)) for p in bp[0]], [tuple(map(int, t)) for t in bp[4]]); r = np.random.default_rng(4); D = unit(r.normal(0, 1, (rays, 3))); out = np.ones(len(P), F); memo = {}
    for i in range(len(P)):
        key = (*np.round(P[i], 3), *np.round(N[i], 1))
        if key not in memo:
            d = unit(D + N[i] * 1.02); o = P[i] + N[i] * .012; h = 0.0
            for q in d:
                if floor and q[2] < -.02 and o[2] + q[2] * reach < 0: h += .55 * (1 - min(1, max(0, o[2]) / reach)); continue
                x = tr.ray_cast(Vector(map(float, o)), Vector(map(float, q)), reach)
                if x[0] is not None: h += 1 - .6 * x[3] / reach
            memo[key] = 1 - h / rays
        out[i] = memo[key]
    T = T.copy(); T[:, 3] *= np.clip(.12 + .98 * out, .12, 1); return P, N, U, T, I
def write(name, pic, variants, q=None):
    "variants: [[near, middle, far] of Low.done()]"
    al = np.concatenate([bk.game(l[0]) for v in variants for l in v]); bb = np.concatenate([al.min(0), al.max(0)]); u8 = lambda x: np.clip(np.round(x), 0, 255).astype(np.uint8)
    def pack(l):
        P, N, U, T, I = l; N = bk.game(N); assert len(P) < 65536; bad = ~(np.linalg.norm(N, axis=1) > .5); N[bad] = (0, 1, 0); return dict(verts=len(P), tris=len(I), index=16, pos=bk.b64(np.round(65535 * (bk.game(P) - bb[:3]) / np.maximum(bb[3:] - bb[:3], 1e-9)).astype(np.uint16)), nrm=bk.b64(np.round(127 * unit(N)).astype(np.int8)), uv=bk.b64(np.round(65535 * np.clip(U, 0, 1)).astype(np.uint16)), tone=bk.b64(np.concatenate([u8(T[:, :3] * 127.5), u8(T[:, 3:] * 255)], 1)), idx=bk.b64(I.astype(np.uint16)))
    A = pic.S; meta = dict(name=name, atlas=[A, A], maps=dict(col=A, nx=A, ny=A, ao=A // 2, moss=A // 2, cut=A), bbox=[float(b) for b in bb], hiTris=int(pic.hi)); d = dict(**(pic.maps(q) if q else pic.maps()), variants=[[pack(l) for l in v] for v in variants], meta=meta); tr = ' and '.join('/'.join(str(len(l[4])) for l in v) for v in variants)
    js = f"// Made by tools/models/{SRC}. Do not edit by hand.\n// {name}: {tr} triangles (near/middle/far), painted from a {pic.hi:,}-triangle model.\nexport default {json.dumps(d, separators=(',', ':'))};\n"; f = f'{OUT}/kits/{name}.baked.js'; os.makedirs(os.path.dirname(f), exist_ok=True); open(f, 'w').write(js); bk.log('wrote', f, '%.2f MB' % (len(js) / 1e6), tr, 'triangles')
    os.makedirs('/tmp/desert', exist_ok=True); b = np.where((((np.indices((A, A)) // 16).sum(0) % 2) > 0)[..., None], .5, .4); a = pic.a[..., None]; col = np.clip(bk.srgb(pic.rgb * pic.ao[..., None]) * a + b * (1 - a), 0, 1); nn = np.stack([pic.nx * .5 + .5, pic.ny * .5 + .5, np.ones_like(pic.nx)], -1); Image.fromarray((np.concatenate([col, nn], 1) * 255).astype(np.uint8)).save(f'/tmp/desert/{name}_pic.jpg', quality=90)
WHAT = {}
def thing(f): WHAT[f.__name__] = f; return f
def frames(path):
    p = np.asarray(path, F); t = unit(np.gradient(p, axis=0)); a = unit(np.cross(t[0], A3(0, 1, 0) if abs(t[0][1]) < .9 else A3(1, 0, 0))); out = [a]
    for i in range(1, len(p)): a = unit(out[-1] - t[i] * (out[-1] @ t[i])); out.append(a)
    a = np.array(out); return p, t, a, np.cross(t, a)
def resample(p, s):
    "a path at chosen distances along it"
    d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]); return np.stack([np.interp(s, d, p[:, k]) for k in range(3)], -1), d[-1]

# ---------------------------------------------------------------- a flower seen from above (its light model is a shallow cup of cut-out petals)
def flower(pic, at, px, seed, petals, tip, root, heart, stam, x0=20.0, layers=3, wide=.36):
    r = np.random.default_rng(seed); O = []; nu, nv = 60, 25; u = np.linspace(0, 1, nu); v = np.linspace(-1, 1, nv); U, V = np.meshgrid(u, v, indexing='ij'); P0 = []
    for l in range(layers):
        n = petals; R = 1 - .22 * l
        for i in range(n):
            a = (i + .5 * l) / n * TAU + r.normal(0, .05); w = wide * (.55 + .75 * np.sin(np.clip(U, 0, 1) * pi * .78) ** 1.2) * (1 - sst(.86, 1.02, U) * .82); L = R * r.uniform(.92, 1.06); z = .16 * l + .10 * U + .28 * U ** 2 - .10 * V * V * w + .02 * np.sin(V * 9 + i) * U + .05 * r.random(); x, y = U * L, V * w * L * .62
            P = np.stack([x * math.cos(a) - y * math.sin(a) + x0, x * math.sin(a) + y * math.cos(a), z], -1); k = .5 + .5 * np.cos(V * 26 + 1.2 * np.sin(U * 6)); C = mixc(root, tip, sst(.12, .85, U + .10 * (k - .5))); C = C * (.86 + .16 * k * (1 - U * .4) + .12 * r.normal())[..., None]; O.append(sheet(P, C))
    q = np.arange(150); rr = .27 * np.sqrt((q + .5) / 150); th = q * 2.39996; F0 = np.stack([x0 + rr * .4 * np.cos(th), rr * .4 * np.sin(th), np.full(150, .45)], -1); D = np.stack([np.cos(th) * rr * 2.0, np.sin(th) * rr * 2.0, np.ones(150)], -1); O.append(spines(F0, D, .26, .008, heart, stam)); O.append(blobs(F0 + unit(D) * .26, .022, stam, n=4)); O.append(blobs([(x0, 0, .72)], .06, (.45, .50, .16)))
    return pic.snap(O, (x0 - 1.03, x0 + 1.03), (-1.03, 1.03), at, (px, px), axis='z', flat=True, aogain=1.25)
def bloom(L, rect, at, up, size, seg=8, tone=(1, 1, 1), depth=.42, tube=None, rings=2):
    "the cup: its heart low, its rim out and up; tube = (picture place, colour): the short green neck under it"
    up = unit(up); a = unit(np.cross(up, A3(.3, 1, .2))); b = np.cross(up, a); th = np.arange(seg + 1) / seg * TAU; R = [(0, 0), (.55, .30), (1.0, 1.0)] if rings == 2 else [(0, 0), (1.0, 1.0)]; e = np.cos(th)[:, None] * a + np.sin(th)[:, None] * b; G = np.stack([at + e * (r * size) + up * (h * depth * size) for r, h in R]); N = np.stack([unit(up * (1.3 - .5 * r) - e * .2 * r + e * .25) for r, h in R]); cu, cv = (rect[0] + rect[2]) / 2, (rect[1] + rect[3]) / 2; hu, hv = (rect[2] - rect[0]) / 2 * .985, (rect[3] - rect[1]) / 2 * .985
    U = np.stack([np.stack([cu + hu * r * np.cos(th), cv + hv * r * np.sin(th)], -1) for r, h in R]); n = seg + 1; I = []
    for i in range(len(R) - 1): I += [(i * n + j, (i + 1) * n + j, (i + 1) * n + j + 1) for j in range(seg)] + ([(i * n + j, (i + 1) * n + j + 1, i * n + j + 1) for j in range(seg)] if i else [])
    L.add(G, N, U, I, tone, np.repeat([.62, .9, 1.0] if rings == 2 else [.7, 1.0], n))
    if tube: r_, c = tube; m = 5; t2 = np.arange(m + 1) / m * TAU; e = np.cos(t2)[:, None] * a + np.sin(t2)[:, None] * b; G = np.stack([at - up * size * 1.0 + e * size * .16, at + up * size * .20 * depth + e * size * .34]); L.cells(G, np.stack([e, e]), np.arange(m) / m, (np.arange(m) + 1) / m, .1, .5, c, .8, r_)

# ---------------------------------------------------------------- ribs: a repeating piece of ribbed skin with its areoles and spines
def ribs(n, p, H, depth, sharp, cols, rows, step, skin, seed, spine, x0=0.0, wool=(.42, .35, .24), crown=None, areole=.0062):
    """n ribs p wide and H tall lying in x, z facing -y (hollows at whole ribs, crests between), and what stands on the crests. spine(rng, O (areoles), t (height share)) -> pieces.
    crown: 0..1 over the height, how woolly and crowded it gets (barrel cactus)"""
    r = np.random.default_rng(seed); ex = p * 1.0; X, Z = np.meshgrid(np.linspace(-ex, n * p + ex, cols), np.linspace(-.05, H + .05, rows), indexing='xy'); q = X / p; f = np.abs(np.sin(pi * q)); per = lambda k: np.sin(TAU * Z / H * k)      # (whatever changes along the height repeats after H)
    w = .5 + .5 * np.sin(TAU * q / n); cy = lambda s, o=4, k=0.0: fbm2(np.cos(TAU * X / (n * p)) * n * p / TAU / s + 9 + k, np.sin(TAU * X / (n * p)) * n * p / TAU / s + (np.cos(TAU * Z / H) * H / TAU / s if not crown else Z / s) , (np.sin(TAU * Z / H) * H / TAU / s if not crown else 0) + k * 3, o)
    prof = f ** sharp; ar = (np.floor(Z / step) + .5) * step; bump_ = np.exp(-(((Z - ar) / (step * .33)) ** 2)) * sst(.72, .98, f); y = depth * (prof - 1) + .0035 * bump_ + .0011 * cy(.018, 4) + .0022 * cy(.10, 3, 2.0); C = skin(X, Z, q, f, bump_, cy); O = [sheet(np.stack([X, -y - depth * 0, Z], -1)[:, :, :] * A3(1, 1, 1) , C)]
    R = np.arange(-1, n + 1); K = np.arange(-2, int(round(H / step)) + 2); A = np.array([((i + .5) * p, -(.0035), (k + .5) * step) for i in R for k in K], F); own = np.array([((i % n) * 977 + (k % int(round(H / step))) * 13 if not crown else (i % n) * 977 + (k + 5) * 13) for i in R for k in K]); 
    O.append(blobs(A + A3(0, .001, 0), areole, mixc(wool, A3(*wool) * .62, np.array([np.random.default_rng(int(o)).random() for o in own])), (.85, .75, 1.35), name='wool')); O += spine(own, A); return O
def rng_rows(own, k, salt): "k random numbers for each areole, the same wherever that areole repeats"; return np.stack([np.random.default_rng(int(o) * 31 + salt).random(k) for o in own])

@thing
def cactus():
    bk.start(71); pic = Pic(1024); NR, p, H, dp = 4, .100, .80, .034; step = H / 18
    G0, G1, G2 = A3(.105, .130, .042), A3(.225, .262, .090), A3(.300, .335, .160)
    def skin(X, Z, q, f, b, cy):
        n1, n2, n3 = cy(.05, 4), cy(.012, 3, 4.0), cy(.21, 3, 7.0); C = mixc(G0, G1, sst(.15, .95, f + .25 * n1)); C = mixc(C, G2, .55 * sst(.78, 1, f + .2 * n2)); C = C * (1 + .16 * n3 + .10 * n2)[..., None] * (.94 + .10 * np.sin(Z / H * TAU * 9 + 2.0 * n1))[..., None]; g = photo('shared_bark_pine', X / .4, Z / .8); C = C * (1 + .16 * np.clip(g - 1, -1, 1))[..., None]
        sc = sst(.47, .56, cy(.040, 3, 11.0) + .08 * n2) * (1 - .4 * f); C = mixc(C, A3(.200, .160, .085) * (1 + .5 * n2)[..., None], .6 * sc); return mixc(C, A3(.20, .19, .10), .35 * b)
    def needles(k, long, thick, spread, scale=1.0):
        def f(own, A):
            a = rng_rows(own, k * 4, 1).reshape(len(A), k, 4); th = (np.arange(k)[None] / k + .5 * a[..., 0] / k * 2) * TAU; el = np.where(np.arange(k)[None] < k * .28, .55 + .5 * a[..., 1], .05 + spread * a[..., 1]); d = np.stack([np.cos(th) * np.cos(el), -np.sin(el), np.sin(th) * np.cos(el)], -1); L = long * (.55 + .55 * a[..., 2]) * np.where(np.arange(k)[None] < k * .28, 1.25, .8)
            O = np.repeat(A[:, None], k, 1) + d * .003; c = a[..., 3:4]; C0 = A3(.30, .13, .07) * (1 - c) + A3(.42, .30, .17) * c; C1 = A3(.62, .50, .32) * (1 - c) + A3(.70, .62, .47) * c; return [spines(O.reshape(-1, 3), d.reshape(-1, 3), L.ravel(), thick * (.8 + .5 * a[..., 1]).ravel(), C0.reshape(-1, 3), C1.reshape(-1, 3))]
        return f
    c, r = (330, 520) if bk.PREVIEW else (900, 1100); T = ribs(NR, p, H, dp, .62, c, r, step, skin, 5, needles(20, .036, .00115, .55)); tile = pic.snap(T, (0, NR * p), (0, H), (8, 8), (420, 840), wrap=(1, 1), solid=True)
    [bpy.data.objects.remove(o) for o in T]
    # the fringe: one crest from the side, its spines against the sky
    r = np.random.default_rng(3); n = 9; O, D, Ln, B = [], [], [], []
    for i in range(-1, n + 1):
        for k in range(15): a = r.uniform(-1.25, 1.25); O.append((40 + (i + .5) * step, r.normal(0, .001), 0)); D.append((math.sin(a), r.normal(0, .3), math.cos(a))); Ln.append(r.uniform(.024, .046)); B.append((0, 0, .004))
    S_ = [spines(O, D, Ln, .00165, (.40, .25, .14), (.72, .62, .45), B), blobs([(40 + (i + .5) * step, 0, 0) for i in range(-1, n + 1)], .0085, (.42, .35, .24), (1.3, 1, .6))]; fringe = pic.snap(S_, (40, 40 + n * step), (0, .046), (8, 868), (480, 58), wrap=(1, 0), flat=True); [bpy.data.objects.remove(o) for o in S_]
    # corky foot of an old stem
    def cork(X, Z, q, f, b, cy): n1, n2 = cy(.05, 4), cy(.012, 3, 4.0); g = photo('eldergrove_dead_bark', X / .5, Z / .9); k = sst(-.15, .25, n1 + .5 * (.5 - f)); C = mixc(A3(.17, .110, .060), A3(.36, .240, .130), sst(-.3, .4, n2 + .5 * n1)) * np.clip(.3 + .75 * g, .3, 1.7)[..., None]; return mixc(C, mixc(G0, G1, f) * .9, .30 * (1 - k))
    T = ribs(NR, p, .40, dp * .75, .8, 400, 420, .40 / 9, cork, 8, needles(7, .018, .0010, .3)); foot = pic.snap(T, (0, NR * p), (0, .40), (440, 8), (300, 300), wrap=(1, 1), solid=True); [bpy.data.objects.remove(o) for o in T]
    red = flower(pic, (752, 8), 256, 4, 11, (.78, .115, .10), (.80, .42, .30), (.70, .50, .16), (.86, .60, .16)); pale = flower(pic, (752, 272), 256, 9, 12, (.86, .36, .11), (.86, .56, .20), (.75, .50, .16), (.88, .66, .20), x0=30.)
    # -------------------------------- the light model
    def stem(L, path, R, nr, level, seed, flare=0.0, cap=1.1, foot_h=0.0, col=(1, 1, 1), root=0.0):
        "nr ribs round it (near: each rib's crest and hollow; middle: two ribs a side; far: a square post)"
        r = np.random.default_rng(seed); _, Ln = resample(path, 0); R0 = R; sc = R * TAU / nr / p; tl = H * sc; body = Ln - R * cap; per = {0: 3, 1: 1.5, 2: .55}[level]; m = max(2, int(round(body / tl * per))); s_ = np.linspace(0, body, m + 1); s_ = np.concatenate([s_, body + R * cap * np.sin(np.radians({0: [28, 55, 75, 90], 1: [45, 90], 2: [90]}[level]))])
        k = {0: .5, 1: 2 if nr % 2 == 0 else 1, 2: nr / 4}[level]; C = int(round(nr / k)); pts, _ = resample(path, s_); dense, _ = resample(path, np.linspace(0, Ln, 80)); _, t_, a_, b_ = frames(dense); ix = np.clip(s_ / Ln * 79, 0, 79); at = lambda v: unit(np.stack([np.interp(ix, np.arange(80), v[:, c]) for c in range(3)], -1)); t, a, b = at(t_), at(a_), at(b_)
        x = s_ / Ln; rad = R * (1 + .07 * np.sin(x * 9 + seed) * (x > .1)) * (1 - .10 * x); 
        if root: rad *= .62 + .38 * sst(0, root, s_)
        rad *= 1 + flare * np.exp(-(s_ / .30) ** 2); over = np.clip((s_ - body) / (R * cap), 0, 1); rad *= np.sqrt(np.clip(1 - over ** 2, 0, 1)); rad = np.maximum(rad, .001); th = np.arange(C + 1) / C * TAU; e = a[:, None] * np.cos(th)[None, :, None] + b[:, None] * np.sin(th)[None, :, None]
        cr = np.ones(C + 1) if level else np.where(np.arange(C + 1) % 2, 1.075, .885); rr = rad[:, None] * (1 + (cr - 1) * (1 - .8 * over[:, None])) * (1.0 if level < 2 else 1.10); G = pts[:, None] + e * rr[..., None]; N = unit(e * (1 - over ** 2)[:, None, None] + t[:, None] * (over ** 1.5)[:, None, None])
        rb = np.arange(C) * k; u0 = np.mod(rb, NR) / NR; u1 = u0 + k / NR; over_ = u1 > 1.0001; u0 = np.where(over_, 0, u0); u1 = np.where(over_, k / NR, u1); dv = np.diff(s_) / tl; v = s_[:-1] / tl; v0 = np.mod(v + 1e-5, 1); v1 = v0 + np.minimum(dv, 1); o_ = v1 > 1.001; v0 = np.where(o_, 0, v0); v1 = np.where(o_, np.minimum(dv, 1), v1); V0, V1 = np.repeat(v0[:, None], C, 1), np.repeat(v1[:, None], C, 1)
        h = pts[:, 2:3] * np.ones(C + 1); tint = np.ones((*h.shape, 3)) * np.asarray(col, F); tint = tint * (1 + .10 * np.sin(h * 3.1 + seed) + r.normal(0, .02, h.shape))[..., None]; top = sst(Ln - 5 * R, Ln, s_)[:, None]; tint = mixc(tint, tint * A3(1.14, 1.12, .92), np.broadcast_to(top, h.shape)); tint = mixc(tint, tint * A3(1.75, 1.35, 1.35), np.broadcast_to(sst(.80, 1, over)[:, None], h.shape)); low = 1 - sst(foot_h * .6, foot_h * 1.5 + 1e-3, h + .12 * np.sin(th * 3 + seed)); tint = mixc(tint, tint * A3(1.25, .95, .85), low * .7 if foot_h else 0 * low)
        nf = 0 if not foot_h or level == 2 else int((s_ < foot_h).sum()) - 1
        if nf > 0: L.cells(G[:nf + 1], N[:nf + 1], u0, u1, np.mod(np.arange(nf), 2)[:, None] / 2, (np.mod(np.arange(nf), 2)[:, None] + 1) / 2, np.ones(3) * 1.0, 1.0, foot)
        nf = max(nf, 0); L.cells(G[nf:], N[nf:], u0, u1, V0[nf:], V1[nf:], tint[nf:], 1.0, tile)
        if level == 0:      # the fringe of spines standing off every crest
            n_ = len(s_) - 1; i0 = max(0, nf)
            for j in range(1, C, 2):
                tl2 = n * step * sc; g0 = G[i0:, j] - e[i0:, j] * .004; w = .040 * (.75 + .25 * r.random()); g1 = g0 + N[i0:, j] * w; Gs = np.stack([g0, g1], 1); q = s_[i0:-1] / tl2 + r.random(); u = np.mod(q, 1); du = np.minimum(np.diff(s_[i0:]) / tl2, 1); bad = u + du > 1; u = np.where(bad, 0, u); rc = fringe; m_ = len(u)
                for i in range(m_): L.add([Gs[i, 0], Gs[i + 1, 0], Gs[i + 1, 1], Gs[i, 1]], [N[i0 + i, j], N[i0 + i + 1, j], N[i0 + i + 1, j], N[i0 + i, j]], [(rc[0] + (rc[2] - rc[0]) * u_, rc[1] + (rc[3] - rc[1]) * v_) for u_, v_ in ((u[i], 0), (u[i] + du[i], 0), (u[i] + du[i], 1), (u[i], 1))], [(0, 1, 2), (0, 2, 3)], (1, 1, 1), .95)
        return pts[-1], t[-1], R
    def arm(a, h, out, up, trunk, wig=0.0):
        d = A3(math.cos(a), math.sin(a), 0); o = trunk(h); q = np.linspace(0, pi / 2, 14); e = o + d * out * np.sin(q)[:, None] + A3(0, 0, 1) * (out * .62) * (1 - np.cos(q))[:, None]; k = np.linspace(0, 1, 12)[1:, None]; s2 = A3(-d[1], d[0], 0); return np.concatenate([e, e[-1] + A3(0, 0, up) * k + d * (.05 * np.sin(k * 3)) + s2 * wig * np.sin(k * pi * .8)])
    def tree(kind, level):
        L = Low(); r = np.random.default_rng(12 + kind)
        if kind == 0: Ht = 4.55; TR = np.stack([.05 * np.sin(np.linspace(0, 1, 30) * 3), .04 * np.sin(np.linspace(0, 1, 30) * 2 + 1) - .034, np.linspace(-.12, Ht, 30)], -1).astype(F); R = .205; arms = [(.2, 1.75, .60, 1.55, .138, 10, .06), (3.05, 1.22, .52, 1.10, .130, 10, -.05), (1.75, 2.45, .46, .72, .118, 8, .0)]
        else: Ht = 3.35; TR = np.stack([.07 * np.sin(np.linspace(0, 1, 30) * 2.6), .05 * np.sin(np.linspace(0, 1, 30) * 3), np.linspace(-.12, Ht, 30)], -1).astype(F); R = .185; arms = [(2.6, 1.45, .44, .62, .120, 8, .03)]
        tk = lambda h: np.array([np.interp(h, TR[:, 2], TR[:, c]) for c in range(3)], F); tops = [stem(L, TR, R, 12, level, 1 + kind, flare=-.10, foot_h=.52 if kind == 0 else .30)]
        for i, (a, h, out, up, ra, nr, wig) in enumerate(arms): tops.append(stem(L, arm(a, h, out, up, tk, wig), ra, nr if level < 2 else 8, level, 5 + i, col=(1.04, 1.03, .95), root=.35))
        for i, (o, up, R_) in enumerate(tops):      # a few flowers at the crown, and buds
            if level == 2 and i: continue
            nf = (6 if i == 0 else 4) if level < 2 else 1
            for j in range(nf): b = j * 2.4 + i * 1.3; tl = (.95 if j else .15) if nf > 1 else .2; d = unit(A3(math.cos(b) * tl, math.sin(b) * tl, 1.0)); at = o + A3(math.cos(b), math.sin(b), 0) * R_ * (.62 if j else .1) + A3(0, 0, .035 - (.060 if j else 0)); bloom(L, red if (j + i) % 3 else pale, at, d, (.068 if j % 3 else .080) * r.uniform(.85, 1.15) * (1 if level < 2 else 2.2), 8 if level == 0 else 5, tube=((tile[0], tile[1], tile[2], tile[1] + .2), (1.25, 1.1, .8)) if level == 0 else None, rings=2 if level == 0 else 1, depth=.85)
        return L.done()
    V = []
    for kind in (0, 1): lv = [tree(kind, l) for l in (0, 1, 2)]; V.append([shade(l, reach=.8, blockers=lv[1]) if i == 0 else shade(l, reach=.8, blockers=lv[1]) for i, l in enumerate(lv)])
    write('cactus', pic, V)

# ---------------------------------------------------------------- prickly pear
def outline(th, seed, w=.132, h=.165):
    "a pad's edge at angle th (0 = right, pi/2 = top), its foot at the bottom; obovate, narrow at the foot"
    s = np.sin(th); return np.stack([w * np.cos(th) * (1 + .17 * s - .12 * np.exp(-((s + 1) / .35) ** 2)) * (1 + .035 * np.sin(3 * th + seed)), h * s * (1 + .02 * np.sin(2 * th + seed * 2))], -1)
def pad_low_n(rho): return np.interp(rho, [0, .78, 1.0], [0, .22, 1.25])      # how far the light pad's own direction leans outward, from its middle to its rim
@thing
def pricklypear():
    bk.start(73); pic = Pic(1024); KEY = [((8, 8), A3(.150, .195, .055), A3(.255, .295, .090)), ((336, 8), A3(.125, .175, .080), A3(.225, .270, .125)), ((664, 8), A3(.205, .235, .060), A3(.325, .345, .110))]; places = []; W2, H2 = .158, .186
    for si, (at, c0, c1) in enumerate(KEY):
        r = np.random.default_rng(20 + si); x0 = si * 2.0; nr, nt = (150, 460) if bk.PREVIEW else (420, 1250); rho = np.linspace(.002, 1, nr) ** .85; th = np.linspace(0, TAU, nt); RR, TH = np.meshgrid(rho, th, indexing='ij'); E = outline(TH, si + 1.0); X, Z = E[..., 0] * RR, E[..., 1] * RR
        sp = .0335; ar = []      # areoles on slanting rows
        for i in range(-8, 9):
            for j in range(-8, 9):
                p = A3(sp * (i + .5 * (j % 2)) + r.normal(0, .0016), sp * .86 * j + r.normal(0, .0016)); e = outline(np.arctan2(p[1] / .165, p[0] / .132), si + 1.0); q = np.linalg.norm(p) / np.linalg.norm(e)
                if q < .93: ar.append((*p, q))
        ar = np.array(ar, F); near = np.full(X.shape, 9.0, F)
        for a in ar: near = np.minimum(near, np.hypot(X - a[0], Z - a[1]))
        thick = lambda q: .021 * np.sqrt(np.clip(1 - q ** 3.2, 0, 1)); n1, n2, n3 = fbm2(X / .06, Z / .06, si * 3.), fbm2(X / .012, Z / .012, si + 9., 4), fbm2(X / .16, Z / .16, si + 20., 3); bump = np.exp(-(near / .0075) ** 2); y = thick(RR) + .0030 * bump * (1 - RR ** 6) + .0016 * n1 + .0005 * n2 - .0014 * np.exp(-((near - .013) / .004) ** 2)
        C = mixc(c0, c1, sst(-.45, .5, n1 + .5 * n3 + .25)); C = C * (1 + .11 * n2)[..., None]; C = mixc(C, C * A3(1.15, 1.20, 1.45) + A3(.012, .016, .018), .35 * sst(-.1, .4, n3)); C = mixc(C, C * A3(1.75, .82, .95), .60 * sst(.90, 1.0, RR + .04 * n1)); g = photo('wick_leaf_canopy', X / .3, Z / .3); C = C * (1 + .10 * np.clip(g - 1, -1, 1))[..., None]
        sc = sst(.36, .46, fbm2(X / .035, Z / .035, si * 7. + 40, 3)) * .85; C = mixc(C, A3(.27, .205, .115) * (1 + .4 * n2)[..., None], sc); ft = sst(-.10, -.158, Z + .012 * n1); C = mixc(C, A3(.22, .165, .10) * (1 + .5 * n2)[..., None], ft * .8); C = mixc(C, C * A3(.80, .86, .80), .8 * np.exp(-((near - .011) / .005) ** 2))
        O = [sheet(np.stack([X + x0, -y, Z], -1), C), sheet(np.stack([X + x0, thick(RR), Z], -1), C)]; ya = -thick(ar[:, 2]) - .003; A = np.stack([ar[:, 0] + x0, ya, ar[:, 1]], -1); O.append(blobs(A, .0044, (.33, .23, .11), (1, .7, 1.25)))
        Oo, D, L, B, c, R = [], [], [], [], [], []
        for a in A:      # two to four long pale spines, spread and a little down, and a tuft of short red-brown glochids
            out = unit(A3((a[0] - x0) * 3.2, -1, a[2] * 2.4))
            for k in range(r.integers(2, 5)): Oo.append(a); D.append(out + r.normal(0, .55, 3) * A3(1, .25, 1) + A3(0, 0, -.25)); L.append(r.uniform(.018, .040)); R.append(.00105); c.append((.60, .50, .33))
            for k in range(26): Oo.append(a + r.normal(0, .0018, 3)); D.append(out + r.normal(0, .5, 3)); L.append(r.uniform(.004, .0075)); R.append(.0005); c.append((.40, .22, .07))
        c = np.array(c, F); O.append(spines(Oo, D, L, R, c * .72, c * 1.25))
        def low(xx, zz, x0=x0, si=si): t = np.arctan2(zz / .165, (xx - x0) / .132); e = outline(t, si + 1.0); q = np.hypot(xx - x0, zz) / np.maximum(np.hypot(e[..., 0], e[..., 1]), 1e-6); k = pad_low_n(q); l = np.maximum(np.hypot(xx - x0, zz), 1e-6); return np.stack([(xx - x0) / l * k, -np.ones_like(xx), zz / l * k], -1)
        places.append(pic.snap(O, (x0 - W2, x0 + W2), (-H2, H2), at, (320, 377), low=low)); [bpy.data.objects.remove(o) for o in O]
    # the rim's fringe of spines, a fruit, two flowers
    r = np.random.default_rng(5); O, D, Ln, c = [], [], [], []; n = 12; st = .0335
    for i in range(-1, n + 1):
        for k in range(4): O.append((20 + (i + .5) * st, 0, 0)); D.append((r.normal(0, .7), r.normal(0, .3), 1)); Ln.append(r.uniform(.018, .034)); c.append((.62, .52, .34))
        for k in range(24): O.append((20 + (i + .5) * st + r.normal(0, .002), 0, 0)); D.append((r.normal(0, .55), r.normal(0, .3), 1)); Ln.append(r.uniform(.004, .009)); c.append((.42, .24, .08))
    c = np.array(c, F); S_ = [spines(O, D, Ln, np.where(np.array(Ln) > .012, .00145, .0008), c * .75, c * 1.2)]; fringe = pic.snap(S_, (20, 20 + n * st), (0, .036), (8, 392), (470, 44), wrap=(1, 0), flat=True); [bpy.data.objects.remove(o) for o in S_]
    u = np.linspace(0, 1, 260); th = np.linspace(0, TAU, 700); U, T = np.meshgrid(u, th, indexing='ij'); rr = .0245 * np.sin(np.clip(U, 0, 1) * pi * .80 + .22) ** .7 * (1 - .75 * sst(.965, 1.0, U)); n1 = fbm2(np.cos(T) * 2, U * 6, np.sin(T) * 2); n2 = fbm2(np.cos(T) * 9, U * 26, np.sin(T) * 9); C = mixc(A3(.36, .020, .060), A3(.58, .060, .095), sst(-.4, .5, n1)); C = mixc(C, A3(.30, .27, .07), .75 * (1 - sst(.02, .30, U + .1 * n1))) * (1 + .15 * n2)[..., None]; C = mixc(C, A3(.42, .30, .14), sst(.955, .985, U)); FR = [sheet(np.stack([30 + rr * np.cos(T), rr * np.sin(T), U * .066], -1), C)]
    A = np.array([(30 + .0245 * math.cos(a), .0245 * math.sin(a), z) for z in (.018, .034, .050) for a in np.arange(7) / 7 * TAU + z * 40], F); FR.append(blobs(A, .0022, (.42, .26, .10))); k = np.repeat(A, 9, 0); FR.append(spines(k, (k - A3(30, 0, .034)) * A3(1, 1, .3) + r.normal(0, .011, k.shape), .0065, .0005, (.45, .27, .10), (.62, .42, .18))); fruit = pic.snap(FR, (29.972, 30.028), (0, .066), (500, 392), (96, 113), flat=False, low=lambda x, z: np.stack([(x - 30) * 34, -np.ones_like(x), (z - .033) * 6], -1)); [bpy.data.objects.remove(o) for o in FR]
    red = flower(pic, (610, 392), 200, 4, 10, (.86, .115, .125), (.88, .40, .20), (.72, .52, .14), (.90, .64, .14), x0=40., wide=.44); gold = flower(pic, (816, 392), 200, 9, 11, (.86, .34, .055), (.86, .60, .14), (.74, .54, .12), (.90, .66, .16), x0=50., wide=.44)
    # -------------------------------- the light model: a pad is a lens: its rim, a ring, its middle
    def pad(L, level, at, up, face, size, key, tone, thick=1.0, seg=None, fr=True, rnd=None):
        up, face = unit(up), unit(face); face = unit(face - up * (face @ up)); side = np.cross(up, face) * -1.0; rc = places[key]; sd = key + 1.0; uv = lambda P2: np.stack([rc[0] + (rc[2] - rc[0]) * (P2[..., 0] / W2 / 2 + .5), rc[1] + (rc[3] - rc[1]) * (P2[..., 1] / H2 / 2 + .5)], -1); put = lambda P2, d: at + (side * P2[..., :1] + up * (P2[..., 1:] + .160)) * size + face * (np.asarray(d, F)[..., None] * size * thick); hgt = lambda P2: np.asarray(tone, F)
        if level == 2:
            q = A3(1, 1); E = np.array([(-W2, -H2), (W2, -H2), (W2, H2), (-W2, H2)], F); L.add(put(E, np.zeros(4)), np.stack([face * .8 + A3(0, 0, .35)] * 4), uv(E), [(0, 1, 2), (0, 2, 3)], tone); return
        sg = seg or (16 if level == 0 else 9); th = np.arange(sg) / sg * TAU + (pi / 2 if level else 0); E = outline(th, sd); d = lambda k: side * E[:, :1] / .15 * k + up * E[:, 1:] / .165 * k; I0 = [(j, (j + 1) % sg, sg) for j in range(sg)]
        for s in (1, -1):
            if level == 0: P = np.concatenate([put(E * .985, np.zeros(sg)), put(E * .78, np.full(sg, s * .0165)), put(A3(0, 0)[None], [s * .0215])]); N = np.concatenate([d(1.25) + face * s, d(.22) + face * s, [face * s]]); U = np.concatenate([uv(E * .985), uv(E * .78), uv(A3(0, 0)[None])]); I = [(j, (j + 1) % sg, sg + (j + 1) % sg) for j in range(sg)] + [(j, sg + (j + 1) % sg, sg + j) for j in range(sg)] + [(sg + j, sg + (j + 1) % sg, 2 * sg) for j in range(sg)]
            else: P = np.concatenate([put(E * .99, np.zeros(sg)), put(A3(0, 0)[None], [s * .026])]); N = np.concatenate([d(.7) + face * s, [face * s]]); U = np.concatenate([uv(E * .99), uv(A3(0, 0)[None])]); I = I0
            L.add(P, N, U, I if s > 0 else [t[::-1] for t in I], tone)
        if level == 0 and fr:      # the spines round the rim
            f = fringe; q0 = (rnd.random() if rnd is not None else 0); a = np.linspace(-pi / 2 + .55, 1.5 * pi - .55, 15); E = outline(a, sd); k = 14
            for j in range(k):
                u0 = np.mod(q0 + j * .135, .84); P0, P1 = put(E[j:j + 2] * .97, np.zeros(2)); Q = [side * E[j + i, 0] / .15 + up * E[j + i, 1] / .165 for i in (0, 1)]; Q = [unit(x) for x in Q]; L.add([P0, P1, P1 + Q[1] * .034 * size, P0 + Q[0] * .034 * size], [Q[0], Q[1], Q[1], Q[0]], [(f[0] + (f[2] - f[0]) * x, f[1] + (f[3] - f[1]) * y) for x, y in ((u0, 0), (u0 + .13, 0), (u0 + .13, 1), (u0, 1))], [(0, 1, 2), (0, 2, 3)], (1, 1, 1))
    def berry(L, level, at, up, s, tone):
        up = unit(up); a = unit(np.cross(up, A3(.2, 1, .3))); b = np.cross(up, a); m = 6 if level == 0 else 4; th = np.arange(m + 1) / m * TAU; e = np.cos(th)[:, None] * a + np.sin(th)[:, None] * b; R = [(0, .35), (.30, .92), (.72, 1.0), (.98, .72)] if level == 0 else [(0, .4), (.6, 1.1)]; G = np.stack([at + up * (z * .066 * s) + e * (r_ * .0245 * s) for z, r_ in R] + [np.repeat((at + up * (.95 if level == 0 else 1.0) * .066 * s)[None], m + 1, 0)]); N = np.stack([e + up * k for k in ((-.4, 0, .1, .5, 3) if level == 0 else (-.3, .3, 3))]); vs = np.array([z for z, r_ in R] + [1.0]); us = np.linspace(.12, .88, m // 2 + 1); us = np.concatenate([us, us[::-1][1:]]); L.cells(G, N, us[:-1], us[1:], vs[:-1, None] * .97 + .01, vs[1:, None] * .97 + .01, tone, 1.0, fruit)
    def plant(kind):
        "the pads as a list: (foot, up, face, size, which, tint, depth), and what sits on them"
        r = np.random.default_rng((31, 47)[kind]); out, top = [], []; base = [(0.3, .34, 1.30), (2.3, .42, 1.18), (4.3, .55, 1.12), (5.5, .95, .95)] if kind == 0 else [(0.6, .80, 1.12), (1.9, 1.0, .98), (3.3, .72, 1.18), (4.6, 1.02, 1.0), (5.6, .5, .85)]
        def grow(at, up, face, size, depth):
            key = 1 if depth == 0 else (0 if r.random() < .6 else 1) if depth == 1 else 2 if r.random() < .55 else 0; t = 1 + r.normal(0, .06); out.append((at, unit(up), face, size, key, A3(1.02, .96, .95) * t if depth == 0 else A3(1.05, 1.05, .98) * t, 1.35 if depth == 0 else 1.0, depth)); up_ = unit(up); f_ = unit(face - up_ * (face @ up_)); sd = np.cross(up_, f_) * -1.0; rim = lambda a, k=.97: at + (sd * outline(np.array([a]), key + 1.0)[0, 0] + up_ * (outline(np.array([a]), key + 1.0)[0, 1] + .160)) * size * k; dirn = lambda a: unit(sd * math.cos(a) * 1.0 + up_ * math.sin(a))
            mx = 2 if kind == 0 else 1; n = (2 if r.random() < .75 else 3) if depth == 0 else (2 if r.random() < .45 else 1 if r.random() < .75 else 0) if depth == 1 else 0
            if depth < mx + 0:
                for a in np.array([pi / 2 - .62, pi / 2 + .55, pi / 2 + .02])[:n] + r.normal(0, .14, 3)[:n]: dd = dirn(a); grow(rim(a), unit(dd * .8 + A3(0, 0, .62) + r.normal(0, .12, 3)), unit(f_ + r.normal(0, .55, 3)), size * r.uniform(.72, .90), depth + 1)
            else:
                m = r.integers(1, 5) if kind == 1 else r.integers(0, 4); angs = pi / 2 + (np.arange(m) - (m - 1) / 2) * .36 + r.normal(0, .06, m)
                for a in angs: top.append((rim(a, 1.0), unit(dirn(a) + A3(0, 0, .25)), 'red' if r.random() < .34 else 'gold' if r.random() < .3 else 'fruit', r.uniform(.85, 1.15)))
        for a, lean, s in base: d = A3(math.cos(a), math.sin(a), 0); grow(d * (.05 + .05 * r.random()) - A3(0, 0, .055 * s), unit(d * math.sin(lean) + A3(0, 0, math.cos(lean))), unit(d * .8 + A3(-d[1], d[0], 0) * r.normal(0, .5) + A3(0, 0, .1)), s * 1.18, 0)
        return out, top
    def build(kind, level):
        L = Low(); pads, top = plant(kind); r = np.random.default_rng(3); bk.log('   pads', len(pads), 'on them', len(top)) if level == 0 else 0
        for at, up, face, s, key, t, tk, dep in pads: pad(L, level, at, up, face, s, key, t, tk, rnd=r)
        for i, (at, up, what, s) in enumerate(top):
            if level == 2 and (i % 2 or what == 'fruit'): continue
            if what == 'fruit': berry(L, level, at - up * .008, up, s * 1.12, (1, 1, 1))
            else:
                if level == 0: berry(L, 1, at - up * .008, up, s * .85, (.55, 1.6, .55))
                bloom(L, red if what == 'red' else gold, at + up * .045 * s, up, .058 * s * (1 if level < 2 else 1.5), 8 if level == 0 else 5, rings=2 if level == 0 else 1)
        return L.done()
    V = []
    for kind in (0, 1): lv = [build(kind, l) for l in (0, 1, 2)]; V.append([shade(l, reach=.35, blockers=lv[1]) for l in lv])
    write('pricklypear', pic, V)

# ---------------------------------------------------------------- blue agave
@thing
def agave():
    bk.start(75); pic = Pic(768); wid = lambda t: .066 * (.62 + .55 * np.sin(np.clip(.10 + .74 * t, 0, 1) * pi) ** .9) * (1 - sst(.62, 1.0, t) ** 1.25 * .985); places = []; Wp = .082
    for si, (px, c0, c1, old) in enumerate([(8, A3(.165, .215, .135), A3(.290, .335, .225), 0), (200, A3(.180, .225, .125), A3(.320, .355, .220), 0), (392, A3(.30, .205, .085), A3(.44, .315, .140), 1)]):
        r = np.random.default_rng(60 + si); x0 = si * 2.0; a, b = (420, 90) if bk.PREVIEW else (1500, 260); t = np.linspace(0, 1, a); v = np.linspace(-1, 1, b); T, V = np.meshgrid(t, v, indexing='ij'); w = wid(T); X = V * w; n1, n2, n3 = fbm2(X / .03, T * 9, si * 5.), fbm2(X / .004, T * 22, si + 7., 4), fbm2(X / .012, T * 70, si + 17., 4)
        y = -.013 * (1 - V * V) + .0009 * n1 + .00035 * n2 + (.004 * n1 + .002 * np.sin(V * 11 + 3 * n1) if old else 0); print_ = 0.0      # the ghost of the next leaf's edge, pressed into this one when both were in the bud
        for q, off in ((.60, -.10), (.80, .16)): e = np.abs(X - (wid(np.clip((T - (1 - q) * .8) / q, 0, 1)) * .80 * (1 if off > 0 else -1) + off * .02)); print_ = print_ + np.exp(-(e / .0016) ** 2) * sst(.12, .3, T) * (1 - sst(.75, .9, T))
        C = mixc(c0, c1, sst(-.5, .5, n1 + .35 * np.sin(T * 13 + 2 * n1) * .5)); C = C * (1 + .10 * n2 + .07 * n3)[..., None]; C = mixc(C, C * 1.35 + A3(.03, .035, .035), .45 * np.clip(print_, 0, 1)); C = mixc(C, A3(.44, .46, .26) if not old else A3(.50, .40, .22), .85 * sst(.86, .97, np.abs(V))); C = mixc(C, C * A3(1.25, 1.18, .95), .6 * (1 - sst(0, .16, T))); g = photo('shared_bark_pine', X / .12, T * 1.4); C = C * (1 + .10 * np.clip(g - 1, -1, 1))[..., None]; C = mixc(C, A3(.13, .060, .030), sst(.945, .965, T))
        spots = sst(.44, .52, fbm2(X / .02, T * 24, si * 3. + 60, 3)); C = mixc(C, A3(.24, .175, .10), .7 * spots); O = [sheet(np.stack([X + x0, -(y + .013) , T], -1), C)]
        m = 21; tt = np.linspace(.07, .92, m); tt = np.repeat(tt, 2) + r.normal(0, .006, 2 * m); sd = np.tile([-1, 1], m); ed = wid(tt); Of = np.stack([x0 + sd * (ed - .0008), np.full(2 * m, -.012), tt], -1); O.append(spines(Of, np.stack([sd * 1.0, np.full(2 * m, -.12), np.where(r.random(2 * m) < .75, .42, -.35)], -1), r.uniform(.0085, .0135, 2 * m), .0034, (.36, .20, .085), (.16, .070, .035), np.stack([np.zeros(2 * m), np.zeros(2 * m), np.full(2 * m, .004)], -1), 7, 8)); O.append(spines([(x0, -.012, .955)], [(0, 0, 1)], .043, .0042, (.17, .075, .035), (.07, .035, .02), None, 8, 10))
        places.append(pic.snap(O, (x0 - Wp, x0 + Wp), (0, 1.0), (px, 8), (184, 752))); [bpy.data.objects.remove(o) for o in O]
    def leaf(L, level, place, path, width, up0, tone, foot=1.0):
        "a thick leaf: a hollow upper face (cut to its teeth) and a keeled back"
        p = np.asarray(path, F); n = len(p); t = np.linspace(0, 1, n); tg = unit(np.gradient(p, axis=0)); sd = unit(np.cross(tg, np.broadcast_to(up0, tg.shape))); fn = unit(np.cross(sd, tg)); k = width / .066; w = (wid(t) + .0135 * (t > .02) * (1 - .55 * t)) * k; w = np.minimum(np.maximum(w, .010 * k), Wp * k * .99); thick = .024 * k * (1 - t * .9); cup = .34 * w; rc = place
        uv = lambda x, q: np.stack([rc[0] + (rc[2] - rc[0]) * (np.asarray(x) / (Wp * k) / 2 + .5), rc[1] + (rc[3] - rc[1]) * np.broadcast_to(q, np.shape(x))], -1); T3 = np.broadcast_to(np.asarray(tone, F), (n, 3)); ao = .50 + .50 * sst(0, .55, t) * foot
        if level == 2: L.add(np.concatenate([p - sd * w[:, None], p + sd * w[:, None]]), np.concatenate([fn, fn]), np.concatenate([uv(-w, t), uv(w, t)]), [q for i in range(n - 1) for q in ((i, n + i, n + i + 1), (i, n + i + 1, i + 1))], np.concatenate([T3, T3]), np.concatenate([ao, ao])); return
        El, Er = p - sd * w[:, None] + fn * cup[:, None], p + sd * w[:, None] + fn * cup[:, None]; G = np.concatenate([El, p, Er]); N = np.concatenate([fn + sd * .45, fn, fn - sd * .45]); U = np.concatenate([uv(-w, t), uv(0 * w, t), uv(w, t)]); I = [q for i in range(n - 1) for (c, d) in ((0, n), (n, 2 * n)) for q in ((c + i, d + i, d + i + 1), (c + i, d + i + 1, c + i + 1))]; L.add(G, N, U, I, np.concatenate([T3] * 3), np.concatenate([ao, ao * .92, ao]))
        if level == 0: wb = w * .80; Bl, Br = p - sd * wb[:, None] + fn * (cup * .62)[:, None], p + sd * wb[:, None] + fn * (cup * .62)[:, None]; K = p - fn * thick[:, None]; G = np.concatenate([Bl, K, Br]); N = np.concatenate([-fn * .5 - sd, -fn, -fn * .5 + sd]); U = np.concatenate([uv(-wb * .88, t), uv(0 * w, t), uv(wb * .88, t)]); L.add(G, N, U, [q[::-1] for q in I], np.concatenate([T3 * .94] * 3), np.concatenate([ao, ao * .9, ao]))
    def build(level):
        r = np.random.default_rng(8); L = Low(); n = (34, 17, 9)[level]; full = 34
        for i in range(n):
            q = (i + .5) / n; j = int(q * full); a = j * 2.39996 + r.normal(0, .05); d = A3(math.cos(a), math.sin(a), 0); el = math.radians(np.interp(q, [0, .10, .45, .85, 1], [4, 14, 42, 72, 84]) + r.normal(0, 3)); ln = np.interp(q, [0, .3, .8, 1], [.62, .70, .62, .50]) * r.uniform(.94, 1.06); wd = np.interp(q, [0, .5, 1], [.060, .066, .044]) * (1 if level == 0 else 1.32 if level == 1 else 1.9); m = (7, 4, 3)[level]; s_ = np.linspace(0, 1, m); x = s_[:, None]; sag = np.interp(q, [0, .3, 1], [.05, .10, .06]) * (1 + r.normal(0, .3))
            u = d * math.cos(el) + A3(0, 0, math.sin(el)); nr = -d * math.sin(el) + A3(0, 0, math.cos(el)); tw = A3(-d[1], d[0], 0); path = d * .035 * (1 - q * .7) + A3(0, 0, .02 + .10 * q) + u * ln * x + nr * sag * (x ** 2 * 1.7 - x * 1.0) + tw * r.normal(0, .035) * x ** 2; dead = q < .10; key = 2 if dead else int(r.random() < .5); t = 1 + r.normal(0, .06); tone = A3(1, 1, 1) * t if dead else A3(np.interp(q, [0, 1], [.98, 1.10]), np.interp(q, [0, 1], [.97, 1.08]), np.interp(q, [0, 1], [1.0, .98])) * t
            if dead: path = path * A3(1, 1, .5) + A3(0, 0, .008)
            leaf(L, level, places[key], path, wd, unit(nr), tone, 1.0)
        if level < 2: c = (6, 3)[level]; [leaf(L, 1, places[1], [A3(0, 0, .06), A3(math.cos(a), math.sin(a), 0) * .030 + A3(0, 0, .30), A3(math.cos(a), math.sin(a), 0) * .010 + A3(0, 0, .56)], .036, -A3(math.cos(a), math.sin(a), 0), A3(1.18, 1.14, .96)) for a in np.arange(c) / c * TAU]      # the bud of unopened leaves
        return L.done()
    lv = [build(l) for l in (0, 1, 2)]; write('agave', pic, [[shade(l, reach=.40, blockers=lv[1]) for l in lv]])

# ---------------------------------------------------------------- barrel cactus
@thing
def barrel():
    bk.start(77); pic = Pic(768); NR, NB, R0, HB = 3, 15, .285, .62; p = TAU * R0 / NB; tt = np.linspace(0, 1, 200)
    # its side from the ground to the middle of its crown, as (radius, height)
    prof = lambda s: np.stack([R0 * np.interp(s, *PX), HB * np.interp(s, *PZ)], -1); q = np.linspace(-.52, pi / 2, 300); px = np.cos(q) ** .80 * (1 - .06 * (q < 0) * np.abs(q)); pz = (np.sin(q) - math.sin(-.52)) / (1 - math.sin(-.52)); d = np.concatenate([[0], np.cumsum(np.hypot(np.diff(px * R0), np.diff(pz * HB)))]); H = float(d[-1]); PX, PZ = (d / H, px), (d / H, pz); PZ = (PZ[0], PZ[1] - .10 * np.clip(PZ[0] - .86, 0, 1) / .14 * .5); step = H / 17; dp = .040
    G0, G1 = A3(.120, .145, .036), A3(.265, .295, .078)
    def skin(X, Z, q, f, b, cy):
        n1, n2 = cy(.05, 4), cy(.012, 3, 4.0); C = mixc(G0, G1, sst(.1, .95, f + .25 * n1)) * (1 + .12 * n2)[..., None]; C = mixc(C, C * A3(1.3, 1.2, .9), .4 * sst(.8, 1, f)); C = mixc(C, A3(.25, .185, .10) * (1 + .5 * n2)[..., None], .85 * (1 - sst(.02, .16, Z / H + .06 * n1))); C = mixc(C, A3(.46, .36, .20) * (1 + .4 * n2)[..., None], .80 * sst(.86, .97, Z / H + .03 * n1)); g = photo('shared_bark_pine', X / .3, Z / .6); return C * (1 + .14 * np.clip(g - 1, -1, 1))[..., None]
    def needles(own, A):
        out = []
        for k, long, thick, lift, c0, c1, salt in ((15, .034, .0008, .18, (.50, .40, .26), (.70, .60, .44), 1), (5, .060, .0021, .75, (.36, .10, .045), (.66, .36, .15), 2)):      # a comb of thin pale ones, and four or five stout red-gold ones, hooked
            a = rng_rows(own, k * 3, salt).reshape(len(A), k, 3); th = (np.arange(k)[None] / k + .35 * a[..., 0] / k) * TAU + .3; el = lift + .22 * a[..., 1]; d = np.stack([np.cos(th) * np.cos(el), -np.sin(el), np.sin(th) * np.cos(el)], -1); L = long * (.75 + .5 * a[..., 2]); O = np.repeat(A[:, None], k, 1) + d * .003; B = np.zeros_like(O); B[..., 2] = -.016 if salt == 2 else 0; j = a[..., 1:2]; out.append(spines(O.reshape(-1, 3), d.reshape(-1, 3), L.ravel(), thick, (A3(*c0) * (.8 + .5 * j)).reshape(-1, 3), (A3(*c1) * (.8 + .4 * j)).reshape(-1, 3), B.reshape(-1, 3), 7, 6))
        return out
    c, r_ = (300, 520) if bk.PREVIEW else (760, 1400); T = ribs(NR, p, H, dp, .66, c, r_, step, skin, 9, needles, crown=True, wool=(.50, .40, .25), areole=.0078); tile = pic.snap(T, (0, NR * p), (0, H), (8, 8), (352, 752), wrap=(1, 0), solid=True); [bpy.data.objects.remove(o) for o in T]
    r = np.random.default_rng(3); n = 8; O, D, Ln, B, Rr, c0, c1 = [], [], [], [], [], [], []
    for i in range(-1, n + 1):
        for k in range(16): O.append((40 + (i + .5) * step, 0, 0)); D.append((r.uniform(-1.1, 1.1), r.normal(0, .3), 1)); st = k < 4; Ln.append(r.uniform(.040, .062) if st else r.uniform(.018, .034)); B.append((-.014 if st else 0, 0, 0)); Rr.append(.0022 if st else .0012); c0.append((.38, .12, .05) if st else (.50, .40, .26)); c1.append((.68, .40, .17) if st else (.70, .60, .44))
    S_ = [spines(O, D, Ln, Rr, c0, c1, B, 7), blobs([(40 + (i + .5) * step, 0, 0) for i in range(-1, n + 1)], .009, (.50, .40, .25), (1.3, 1, .6))]; fringe = pic.snap(S_, (40, 40 + n * step), (0, .062), (372, 8), (330, 72), wrap=(1, 0), flat=True); [bpy.data.objects.remove(o) for o in S_]
    orange = flower(pic, (372, 90), 190, 4, 13, (.86, .235, .045), (.88, .46, .10), (.66, .10, .06), (.88, .62, .14)); gold = flower(pic, (570, 90), 190, 9, 12, (.88, .56, .06), (.88, .70, .18), (.70, .30, .07), (.90, .70, .18), x0=30.)
    def ball_(L, level, at, size, lean, turn, seed, tone):
        rr = np.random.default_rng(seed); per = (.5, 1, 3)[level]; C = int(NB / per); m = (10, 5, 3)[level]; s_ = np.linspace(.0, 1, m + 1) if level else np.array([0, .10, .22, .34, .46, .57, .67, .76, .85, .93, 1.0]); PR = prof(s_); th = np.arange(C + 1) / C * TAU + turn; e = np.stack([np.cos(th), np.sin(th), 0 * th], -1); cr = np.where(np.arange(C + 1) % 2, 1.0, 0.0) if level == 0 else np.full(C + 1, .5); dr = np.gradient(PR, axis=0); nn = unit(np.stack([dr[:, 1], -dr[:, 0]], -1)); nn[-1] = (0, 1); nn[-2] = unit(nn[-2] + A3(0, .8)); k = (cr - .55) * .046 * (1 - sst(.78, 1.0, s_))[:, None]
        G = e[None] * (PR[:, None, :1] + nn[:, None, :1] * k[..., None]) + A3(0, 0, 1) * (PR[:, None, 1:] + nn[:, None, 1:] * k[..., None]); N = e[None] * nn[:, None, :1] + A3(0, 0, 1) * nn[:, None, 1:]; ln = lean; ca, sa = math.cos(ln), math.sin(ln); M = np.array([[ca, 0, sa], [0, 1, 0], [-sa, 0, ca]], F); X = lambda P: at + (P @ M.T) * size
        rb = np.arange(C) * per; u0 = np.mod(rb, NR) / NR; L.cells(X(G), N @ M.T, u0, u0 + per / NR, s_[:-1, None], s_[1:, None], tone, 1.0, tile)
        if level == 0:
            for j in range(1, C, 2):
                for sg in (-1, 1):
                    dv = np.cross(e[j], A3(0, 0, 1)) * sg; q0 = rr.random()
                    for i in range(1, len(s_) - 2):
                        du = (s_[i + 1] - s_[i]) * H / (n * step); u = np.mod(q0 + s_[i] * H / (n * step), 1); u = 0 if u + du > 1 else u; o0, o1 = G[i, j], G[i + 1, j]; w0, w1 = unit(N[i, j] + dv * .62) * .056, unit(N[i + 1, j] + dv * .62) * .056; L.add([X(o0), X(o1), X(o1 + w1), X(o0 + w0)], np.stack([N[i, j], N[i + 1, j], N[i + 1, j], N[i, j]]) @ M.T, [(fringe[0] + (fringe[2] - fringe[0]) * x, fringe[1] + (fringe[3] - fringe[1]) * y) for x, y in ((u, 0), (u + du, 0), (u + du, 1), (u, 1))], [(0, 1, 2), (0, 2, 3)], (1, 1, 1))
        nf = (7, 6, 2)[level]
        for i in range(nf): a = i * TAU / 7 + rr.normal(0, .12); pp = prof(np.array([.875 + .02 * (i % 2)]))[0]; o = A3(math.cos(a) * pp[0], math.sin(a) * pp[0], pp[1] + .010); bloom(L, orange if (i + seed) % 3 else gold, X(o), (A3(math.cos(a) * .55, math.sin(a) * .55, 1)) @ M.T, .056 * size * (1 if level < 2 else 1.7) * rr.uniform(.85, 1.15), 8 if level == 0 else 5, rings=2 if level == 0 else 1)
    def build(level): L = Low(); ball_(L, level, A3(0, 0, -.03), 1.0, .10, 0, 1, (1, 1, 1)); return L.done()
    lv = [build(l) for l in (0, 1, 2)]; write('barrel', pic, [[shade(l, reach=.40, blockers=lv[1]) for l in lv]])

# ---------------------------------------------------------------- dry bunchgrass with feathered awns (cards)
@thing
def bunchgrass():
    import undergrowth as ug; bk.start(79); at = ug.Atlas(1024); places, highs, wide = {}, {}, {}; BL = ug.blade(lambda t: .010 * (1 - t ** 1.7) + .0016, 12, 1, .5)
    ST = ug.leafmat('straw', (.40, .228, .060), (.56, .345, .105), tip=(.62, .42, .17), size=.8, k=.18, old=(.24, .150, .060), oldat=(.74, .92)); AW = ug.leafmat('awn', (.50, .285, .100), (.64, .395, .155), tip=(.70, .46, .20), size=.5, k=.12); CU = ug.plain('culm', (.50, .31, .085), (.70, .44, .15), size=.3, k=.3)
    def tuft(seed, n, lean, hgt):
        r = np.random.default_rng(seed); B = []
        for i in range(n): x = r.uniform(-1, 1); h = hgt * r.uniform(.55, 1.0); cx = x * lean; P = ug.spline([(x * .05, r.normal(0, .02), 0), (x * .05 + cx * .38, r.normal(0, .02), h * .62), (x * .05 + cx * .85, 0, h * .97), (x * .05 + cx * 1.25, 0, h * (.92 - .18 * abs(x)))], 14); B.append(ug.bend(ug.put(BL, (0, 0, 0), (0, 0, 1), (0, -1, 0), 1, 1, r.random(1)), P, (1, .25 * r.normal(), 0)))
        return [(ug.cat(B), ST)]
    def plume(seed, h):      # a culm with its feathery head: awns with fine hairs down both sides
        r = np.random.default_rng(seed); k = np.linspace(0, 1, 40); cv = r.uniform(.05, .13); p = np.stack([cv * k ** 2.2, 0 * k, h * k], -1); cu = [ug.tube(p, np.linspace(.0042, .0014, 40), 6, .5)]; O, D, N, Ln, U = [], [], [], [], []; T = []
        for i in range(34):
            t = .60 + .40 * (i / 33); q = p[min(39, int(t * 39))]; s_ = 1 if i % 2 else -1; ln = r.uniform(.07, .13) * (1.2 - .4 * (t - .6) / .4); a = s_ * r.uniform(.16, .55); d = A3(math.sin(a), r.normal(0, .2), math.cos(a)); x = np.linspace(0, 1, 9)[:, None]; pa = q + d * ln * x + A3(s_ * .25, 0, -.42) * ln * x * x; T.append(ug.tube(pa, np.linspace(.0015, .0005, 9), 4, r.random()))
            for j in range(34): y = .15 + .85 * j / 33; o = pa[min(8, int(y * 8))] + (pa[min(8, int(y * 8) + 1)] - pa[min(8, int(y * 8))]) * (y * 8 % 1); dv = ug.unit(d + A3(s_ * .5, 0, -.84) * y * .8); sd = A3(-dv[2], 0, dv[0]) * (1 if j % 2 else -1); O.append(o); D.append(dv * .9 + sd * .75); N.append((0, -1, 0)); Ln.append(.020 * (1 - .5 * y)); U.append(r.random())
        HB = ug.blade(lambda t: .030 * (1 - t) + .008, 4, 1, .2); return [(ug.cat(cu), CU), (ug.cat(T), AW), (ug.put(HB, np.array(O), np.array(D), np.array(N), np.array(Ln), np.array(Ln), np.array(U)), AW)]
    def add(key, H, w, h, px): o = ug.hide([ug.solid(p, m) for p, m in H]); places[key] = at.shoot(o, (-w / 2, w / 2), (0, h), px, shade=.55); highs[key] = ug.scaled(H, h); wide[key] = w / h
    add('a', tuft(1, 95, .17, .66), .56, .70, (250, 312)); add('b', tuft(2, 70, .11, .70), .42, .74, (180, 317)); add('c', tuft(3, 80, .22, .50), .66, .54, (250, 204)); add('s', [(ug.bend(ug.put(ug.blade(lambda t: .0105 * (1 - t ** 1.9) + .0004, 40, 2, .5), (0, 0, 0), (0, 0, 1), (0, -1, 0), 1, 1, r_.random(1)), [(0, 0, 0), (0, 0, .5), (0, 0, 1)], (1, 0, 0)), ST) for r_ in [np.random.default_rng(3)]], .024, 1.0, (14, 412)); add('p', plume(4, .92), .42, 1.02, (170, 412)); add('q', plume(5, .92), .42, 1.02, (170, 412))
    r = np.random.default_rng(12); cl = ug.Clump(places, highs, wide); fan = lambda o, d, h, out, droop: [o, o + d * out * .30 + A3(0, 0, h * .60), o + d * out * .68 + A3(0, 0, h * .96), o + d * out + A3(0, 0, h * (1 - droop))]
    for i in range(14): a = i * 2.39996 + r.normal(0, .15); q = math.sqrt((i + .3) / 14); d = A3(math.cos(a), math.sin(a), 0); h = r.uniform(.46, .66) * (1.10 - .36 * q); cl.add('abca'[i % 4], fan(d * .10 * q, d, h, h * (.10 + .62 * q) * r.uniform(.8, 1.2), .02 + .08 * q), (-d[1] + r.normal(0, .5), d[0] + r.normal(0, .5), 0))
    for i in range(8): a = i * 2.39996 + .8; d = A3(math.cos(a), math.sin(a), 0); h = r.uniform(.72, 1.04); cl.add('pq'[i % 2], fan(d * .05, d, h, r.uniform(.14, .46), r.uniform(.02, .14)), (-d[1] + r.normal(0, .4), d[0] + r.normal(0, .4), 0))
    cen = A3(0, 0, .12); ao = lambda p, i: (.34, .94 if p[-1][2] < .8 else 1.0); sw = (0, .62); one = [(d_ * .09 * r.random(), d_, r.uniform(.42, .78), r.uniform(.12, .62), r.uniform(.05, .42) ** 1.0) for a in r.uniform(0, TAU, 46) for d_ in [A3(math.cos(a), math.sin(a), 0)]]; near = bk.Leaves(); [near.card(places['s'], fan(o, d, h, out * 1.0, dr * out * 1.4), .024 * r.uniform(.8, 1.3), side=(-d[1], d[0], 0), bend=(0, .7), flutter=.5, ao=(.34, 1), soft=cen) for o, d, h, out, dr in one]; cl.light(near, 4, soft=cen, up=.45, ao=ao, bend=sw); mid = bk.Leaves(); cl.light(mid, 3, every=3, grow=1.45, soft=cen, up=.45, ao=ao, bend=sw); mid.n = mid.n
    m2 = [c for c in cl.c if c[0] in 'pq'][:3]; c2 = ug.Clump(places, highs, wide); c2.c = m2; c2.light(mid, 2, soft=cen, up=.45, ao=ao, bend=sw, grow=1.1)
    SI = at.shoot(ug.hide(cl.high()), (-.78, .78), (-.02, 1.08), (400, 282), shade=.55); far = ug.crossed(bk.Leaves(), SI, 1.56, 1.10, 2, -.02, ao=(.45, 1), bend=(0, .5), soft=(0, 0, .1)); bk.plant('bunchgrass', at, [[near, mid, far]], OUT + '/plants/bunchgrass.plant.js', src=SRC)

if __name__ == '__main__':
    skip = False
    for a in sys.argv[1:]:
        if skip: skip = False
        elif a == '--out': skip = True
        elif not a.startswith('--'):
            try: WHAT[a]()
            except Exception: import traceback; traceback.print_exc()
