"""bakekit: real models built in Blender (bpy, no window), baked with Cycles onto light game models, for stones, ice, ruins, houses, props
(.baked.js, the format of Eleven Altars' kits: edges/bake/baked.js) and for foliage (.plant.js, game/shared/better/plants.js).
Build in BLENDER's axes: metres, z up, the front looks along -y, x to the right. The kit turns it to the game's (y up, front +z). See GUIDE-PLACES.md."""
import bpy, bmesh, numpy as np, os, sys, io, json, base64, time, math
from mathutils import Vector, Matrix, noise as mnoise
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sculptkit as sk
F = np.float32; T0 = time.time(); PREVIEW = '--preview' in sys.argv
EA = '/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-/game/src'; TEX = [EA + '/edges/bake/tex/', EA + '/kits/tex/']
def log(*a): print('%6.1fs' % (time.time() - T0), *a, flush=True)
def game(v): v = np.asarray(v, F); return np.stack([v[..., 0], v[..., 2], -v[..., 1]], -1)      # blender -> game axes

# ---------------------------------------------------------------- scene
def start(seed=1):
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = 8; s.cycles.use_denoising = False
    s.render.threads_mode = 'FIXED'; s.render.threads = 2; w = bpy.data.worlds.new('w'); s.world = w; np.random.seed(seed); mnoise.seed_set(seed); return s
def link(o): bpy.context.scene.collection.objects.link(o); return o
def obj(v, f, name='o', mat=None, smooth=True):
    "a mesh object from points and faces (lists or arrays; faces may be of any size)"
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(map(float, p)) for p in v], [], [tuple(map(int, q)) for q in f]); me.update()
    if smooth: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    o = link(bpy.data.objects.new(name, me)); 
    if mat: me.materials.append(mat)
    return o
def grid(v, f, name='o', mat=None, smooth=True):
    "fast: numpy arrays, triangles or quads only"
    v = np.asarray(v, F); f = np.asarray(f, np.int32); n = f.shape[1]; me = bpy.data.meshes.new(name); me.vertices.add(len(v)); me.vertices.foreach_set('co', v.ravel()); me.loops.add(f.size); me.loops.foreach_set('vertex_index', f.ravel())
    me.polygons.add(len(f)); me.polygons.foreach_set('loop_start', np.arange(0, f.size, n, dtype=np.int32)); me.polygons.foreach_set('use_smooth', np.full(len(f), smooth)); me.update(calc_edges=True); me.validate()
    o = link(bpy.data.objects.new(name, me)); 
    if mat: me.materials.append(mat)
    return o
def box(size, at=(0, 0, 0), rot=(0, 0, 0), bevel=0.02, sub=0, mat=None, name='box'):
    "a block with rounded edges; sub = how finely it is cut (for displacement)"
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=size, verts=bm.verts)
    if bevel: bmesh.ops.bevel(bm, geom=bm.edges[:] + bm.verts[:], offset=min(bevel, min(size) * 0.45), segments=3, profile=0.6, affect='EDGES')
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o = link(bpy.data.objects.new(name, me)); o.location = at; o.rotation_euler = rot
    if mat: me.materials.append(mat)
    if sub: remesh(o, sub)
    return o
def apply(o):
    dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); old = o.data; o.data = me
    if old.users == 0: bpy.data.meshes.remove(old)
    return o
def remesh(o, voxel):
    m = o.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = voxel; m.use_smooth_shade = True; mats = list(o.data.materials); apply(o)
    if not o.data.materials: [o.data.materials.append(x) for x in mats]
    return o
def bake_transform(o): o.data.transform(o.matrix_world if o.parent else o.matrix_basis); o.matrix_basis = Matrix(); return o
def points(o): a = np.empty(len(o.data.vertices) * 3, F); o.data.vertices.foreach_get('co', a); return a.reshape(-1, 3)
def normals(o): a = np.empty(len(o.data.vertices) * 3, F); o.data.vertices.foreach_get('normal', a); return a.reshape(-1, 3)
def move(o, P): o.data.vertices.foreach_set('co', np.asarray(P, F).ravel()); o.data.update(); return o
def rough(o, *layers):
    "pushes the surface along its normals. layers: (size in metres, height in metres, kind) kind: 'fbm' lumps, 'ridge' cracks and ridges, 'chip' flat facets, 'cell' cobbles, 'strata' level beds (rock layers)"
    P, N = points(o), normals(o); h = np.zeros(len(P), F)
    for i, (sz, ht, kind) in enumerate(layers):
        q = P / sz + 13.7 * (i + 1); f = sk.fbm(q.astype(F), 1.0, 4, 0)
        if kind == 'fbm': h += ht * f
        elif kind == 'ridge': h += ht * (1 - 2 * np.abs(f) - .5)
        elif kind == 'chip': c = sk.cells(q.astype(F), 1.0, 0); c = c[0] if isinstance(c, tuple) else c; c = c[:, 0] if c.ndim > 1 else c; h += ht * (np.minimum(c, .5) * 2 - .5)
        elif kind == 'cell': c = sk.cells(q.astype(F), 1.0, 0); c = c[0] if isinstance(c, tuple) else c; c = c[:, 0] if c.ndim > 1 else c; h -= ht * c * c
        elif kind == 'strata': z = P[:, 2] / sz + .6 * f; k = z - np.floor(z); h += ht * (np.minimum(1, k * 6) * np.minimum(1, (1 - k) * 2.5) - .5) * (0.5 + 0.8 * (np.sin(np.floor(z) * 12.9898) * .5 + .5))
    return move(o, P + N * h[:, None])
def join(objs, name='all'):
    c = bpy.context; bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in objs]; c.view_layer.objects.active = objs[0]; bpy.ops.object.join(); o = c.view_layer.objects.active; o.name = name; return o
def copies(o, places, vary=0.0, rng=None):
    "linked copies: places = [(x, y, z, turn about z, size) or a 4x4 matrix]"
    out = []
    for p in places:
        k = link(bpy.data.objects.new(o.name, o.data)); k.matrix_world = p if isinstance(p, Matrix) else Matrix.Translation(p[:3]) @ Matrix.Rotation(p[3], 4, 'Z') @ Matrix.Scale(p[4] if len(p) > 4 else 1, 4); out.append(k)
    return out

# ---------------------------------------------------------------- materials: a Blender material that knows its colour ('COL') and its mask ('MASK')
class Mat:
    """a small way to paint from photos:  m = Mat('stone'); c = m.photo('shared_stone_wall_rough', 1.2); c = m.tint(c, (1.0, .97, .9), 1.1)
    c = m.mix(c, m.photo('thorn_moss_ground', .8), m.up(.55, .9, breakup=.4)); m.done(c, mask=...)      Every value is a node socket; use .N for raw nodes."""
    def __init__(s, name): s.m = bpy.data.materials.new(name); s.m.use_nodes = True; s.t = s.m.node_tree; s.t.nodes.clear(); s.co = s.t.nodes.new('ShaderNodeTexCoord'); s.geo = s.t.nodes.new('ShaderNodeNewGeometry'); s.info = s.t.nodes.new('ShaderNodeObjectInfo')
    def N(s, kind, **inp):
        n = s.t.nodes.new(kind)
        for k, v in inp.items():
            if k in n.inputs or k.isdigit(): 
                i = n.inputs[int(k)] if k.isdigit() else n.inputs[k]; s.put(i, v)
            else: setattr(n, k, v)
        return n
    def put(s, sock, v):
        if isinstance(v, bpy.types.NodeSocket): s.t.links.new(v, sock)
        else: 
            if sock.type == 'RGBA' and len(v) == 3: v = (*v, 1)
            sock.default_value = v
    def photo(s, name, size=1.0, at=None, random=True, blend=0.35):
        "a photo laid on from three sides (size = metres it covers). name: a file in edges/bake/tex or kits/tex without .webp, or a full path. random: each object starts elsewhere on it"
        f = name if os.path.exists(name) else next(d + name + '.webp' for d in TEX if os.path.exists(d + name + '.webp')); im = bpy.data.images.get(f) or bpy.data.images.load(f); im.name = f
        mp = s.N('ShaderNodeMapping'); s.put(mp.inputs['Vector'], at or s.co.outputs['Object']); mp.inputs['Scale'].default_value = (1 / size,) * 3
        if random: a = s.N('ShaderNodeCombineXYZ'); r = s.info.outputs['Random']; [s.put(a.inputs[i], s.math('MULTIPLY', r, 37.7 * (i + 1.3))) for i in range(3)]; s.put(mp.inputs['Location'], a.outputs[0])
        n = s.t.nodes.new('ShaderNodeTexImage'); n.image = im; n.projection = 'BOX'; n.projection_blend = blend; s.put(n.inputs['Vector'], mp.outputs[0]); return n.outputs['Color']
    def math(s, op, a, b=0.0, c=0.0, clamp=False): n = s.t.nodes.new('ShaderNodeMath'); n.operation = op; n.use_clamp = clamp; [s.put(n.inputs[i], v) for i, v in enumerate((a, b, c)) if i < len(n.inputs)]; return n.outputs[0]
    def tint(s, c, rgb, gain=1.0): return s.mul(c, tuple(x * gain for x in rgb))
    def mul(s, a, b, k=1.0): n = s.t.nodes.new('ShaderNodeMix'); n.data_type = 'RGBA'; n.blend_type = 'MULTIPLY'; n.clamp_result = False; s.put(n.inputs[0], k); s.put(n.inputs[6], a); s.put(n.inputs[7], b); return n.outputs[2]
    def mix(s, a, b, k): n = s.t.nodes.new('ShaderNodeMix'); n.data_type = 'RGBA'; s.put(n.inputs[0], k); s.put(n.inputs[6], a); s.put(n.inputs[7], b); return n.outputs[2]
    def grey(s, c, k=1.0): n = s.N('ShaderNodeHueSaturation', Saturation=1 - k); s.put(n.inputs['Color'], c); return n.outputs[0]
    def hue(s, c, h=.5, sat=1.0, val=1.0): n = s.N('ShaderNodeHueSaturation'); [s.put(n.inputs[k], v) for k, v in (('Hue', h), ('Saturation', sat), ('Value', val), ('Color', c))]; return n.outputs[0]
    def step(s, x, a, b): n = s.t.nodes.new('ShaderNodeMapRange'); n.interpolation_type = 'SMOOTHSTEP'; s.put(n.inputs[0], x); s.put(n.inputs[1], a); s.put(n.inputs[2], b); return n.outputs[0]
    def noise(s, size=1.0, detail=5.0, seed=0.0, rough=.55): n = s.t.nodes.new('ShaderNodeTexNoise'); n.noise_dimensions = '4D'; s.put(n.inputs['Vector'], s.co.outputs['Object']); s.put(n.inputs['W'], s.math('ADD', s.math('MULTIPLY', s.info.outputs['Random'], 50.), seed)); s.put(n.inputs['Scale'], 1 / size); s.put(n.inputs['Detail'], detail); s.put(n.inputs['Roughness'], rough); return n.outputs[0]
    def rand(s): return s.info.outputs['Random']                                                                   # one number per object (per stone)
    def up(s, a=.5, b=.9, breakup=.3, size=.5): z = s.N('ShaderNodeSeparateXYZ'); s.put(z.inputs[0], s.geo.outputs['Normal']); return s.step(s.math('ADD', z.outputs[2], s.math('MULTIPLY', s.math('SUBTRACT', s.noise(size), .5), breakup * 4)), a, b)
    def high(s, a, b): z = s.N('ShaderNodeSeparateXYZ'); s.put(z.inputs[0], s.geo.outputs['Position']); return s.step(z.outputs[2], a, b)          # by height in metres
    def edge(s, a=.52, b=.6): return s.step(s.geo.outputs['Pointiness'], a, b)                                     # worn edges (1) ; a > b: the hollows
    def attr(s, name): n = s.t.nodes.new('ShaderNodeAttribute'); n.attribute_name = name; return n.outputs['Color']
    def done(s, col, mask=0.0, height=None, bump=0.01):
        "height: a socket (0..1, e.g. the photo's own grey) that adds fine relief to the baked normal map, bump = metres"
        e = s.N('ShaderNodeEmission'); e.name = 'COL'; s.put(e.inputs[0], col); k = s.N('ShaderNodeEmission'); k.name = 'MASK'; 
        if isinstance(mask, bpy.types.NodeSocket): s.put(k.inputs[0], mask)
        else: k.inputs[0].default_value = (mask, mask, mask, 1)
        d = s.N('ShaderNodeBsdfDiffuse'); d.name = 'SOLID'
        if height is not None: b = s.N('ShaderNodeBump'); b.inputs['Distance'].default_value = bump; s.put(b.inputs['Height'], height); s.put(d.inputs['Normal'], b.outputs[0])
        o = s.N('ShaderNodeOutputMaterial'); o.name = 'OUT'; s.t.links.new(e.outputs[0], o.inputs[0]); return s.m
def show(which):
    for m in bpy.data.materials:
        if m.use_nodes and 'OUT' in m.node_tree.nodes and which in m.node_tree.nodes: t = m.node_tree; t.links.new(t.nodes[which].outputs[0], t.nodes['OUT'].inputs[0])

# ---------------------------------------------------------------- light models
def low_from(hi, tris, voxel=None, name='low', smooth=0.0):
    "a light model wrapped round the high one: voxel skin (default size/220), then fewer triangles. Give your own mesh to bake() instead where straight walls matter"
    dg = bpy.context.evaluated_depsgraph_get(); V, T, b = [], [], 0
    for o in hi:
        e = o.evaluated_get(dg); me = e.to_mesh(); me.calc_loop_triangles(); a = np.empty(len(me.vertices) * 3, F); me.vertices.foreach_get('co', a); a = a.reshape(-1, 3); M = np.array(o.matrix_world, F); a = a @ M[:3, :3].T + M[:3, 3]
        t = np.empty(len(me.loop_triangles) * 3, np.int32); me.loop_triangles.foreach_get('vertices', t); V.append(a); T.append(t.reshape(-1, 3) + b); b += len(a); e.to_mesh_clear()
    V, T = np.concatenate(V), np.concatenate(T); k = grid(V, T, name); size = float(np.ptp(V, 0).max()); remesh(k, voxel or size / 220)
    if smooth: m = k.modifiers.new('s', 'SMOOTH'); m.factor = .5; m.iterations = int(smooth); apply(k)
    return thin(k, tris)
def thin(o, tris):
    n = sum(len(p.vertices) - 2 for p in o.data.polygons)
    if n > tris: m = o.modifiers.new('d', 'DECIMATE'); m.ratio = tris / n; m.use_collapse_triangulate = True; apply(o)
    return o
def mesh_arrays(o):
    me = o.data; me.calc_loop_triangles(); t = np.empty(len(me.loop_triangles) * 3, np.int32); me.loop_triangles.foreach_get('vertices', t); return points(o), t.reshape(-1, 3)
def _uvmesh(L, atlas):
    "unwraps several meshes onto one picture with xatlas. L: [(points, faces, size of its picture beside the first)]; -> [(new points, faces, uv, texels a metre)]"
    import xatlas
    A = atlas; area = 0
    for v, f, k in L: tri = v[f] * k; area += np.linalg.norm(np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0]), axis=1).sum() / 2
    tpu = math.sqrt(A * A * .74 / area); co = xatlas.ChartOptions(); co.max_iterations = 2; co.normal_deviation_weight = 1.4; co.max_cost = 5.0; po = xatlas.PackOptions(); po.padding = max(2, A // 400); po.resolution = A; po.bilinear = True
    for _ in range(16):
        at = xatlas.Atlas(); [at.add_mesh((v * k).astype(F), f.astype(np.uint32)) for v, f, k in L]; po.texels_per_unit = tpu; at.generate(co, po)
        if at.atlas_count == 1 and at.width <= A and at.height <= A: break
        tpu *= .94
    else: raise RuntimeError('the light model does not fit its picture: use a larger atlas or fewer loose pieces')
    log('  picture used %.0f%%, %d pieces, %.0f texels a metre' % (100 * at.utilization, at.chart_count, tpu)); out = []
    for i, (v, f, k) in enumerate(L): vm, idx, uv = at[i]; out.append((v[vm], idx.astype(np.int64), np.clip(uv * np.array([at.width / A, at.height / A]), 0, 1).astype(F), tpu * k))
    return out
def _smooth_normals(P0, idx, o, crease):
    "vertex normals of the light model: weighted, split where faces turn more than `crease` degrees"
    a, b, c = P0[idx[:, 0]], P0[idx[:, 1]], P0[idx[:, 2]]; fn = np.cross(b - a, c - a); ar = np.linalg.norm(fn, axis=1); fu = fn / np.maximum(ar, 1e-12)[:, None]; key = np.round(P0 / max(1e-5, np.ptp(P0, 0).max() * 1e-5)).astype(np.int64); _, w = np.unique(key, axis=0, return_inverse=True); w = w.ravel()
    from collections import defaultdict; at = defaultdict(list)
    for t in range(len(idx)):
        for k in range(3): at[w[idx[t, k]]].append(t)
    N = np.zeros_like(P0); own = defaultdict(list)
    for t in range(len(idx)):
        for k in range(3): own[idx[t, k]].append(t)
    cc = math.cos(math.radians(crease))
    for i in range(len(P0)):
        mine = own.get(i)
        if not mine: N[i] = (0, 0, 1); continue
        m = fn[mine].sum(0); m = m / max(np.linalg.norm(m), 1e-12); near = at[w[i]]; k = [t for t in near if fu[t] @ m > cc] or mine; s = fn[k].sum(0); l = np.linalg.norm(s); N[i] = s / l if l > 1e-12 else m
    return N

def _image(n, S): im = bpy.data.images.new(n, S, S, alpha=False, float_buffer=True); im.colorspace_settings.name = 'Non-Color'; return im
def _px(im): a = np.empty(im.size[0] * im.size[1] * 4, F); im.pixels.foreach_get(a); return a.reshape(im.size[1], im.size[0], 4)[::-1, :, :3].copy()       # top row first
def _webp(a, q, mode='L', size=None):
    im = Image.fromarray(np.clip(a * 255 + .5, 0, 255).astype(np.uint8), mode); im = im.resize((size, size), Image.LANCZOS) if size and size != im.width else im; b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6); return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
b64 = lambda a: base64.b64encode(a.tobytes()).decode()
def srgb(x): x = np.clip(x, 0, 1); return np.where(x < .0031308, x * 12.92, 1.055 * x ** (1 / 2.4) - .055)

def bake(name, hi, out, near=None, tris=2500, far=400, atlas=1024, cage=None, crease=50, ground=False, det=None, ao_reach=None, ao_samples=48, q=(80, 72, 72, 60), voxel=None, src='', far_size=0.4):
    """hi: the high model's objects (materials made with Mat). near: your own light mesh object, or None to wrap one of `tris` triangles round the high model.
    far: triangles of the far model (its picture is far_size as sharp). det: (photo name, metres) a fine tiling grain seen close up. cage: how far the light model's skin may be from the high one (metres).
    ground: a floor under it darkens its foot. Writes <out>.baked.js"""
    S = bpy.context.scene; A = atlas // 2 if PREVIEW else atlas; dg = bpy.context.evaluated_depsgraph_get(); hiT = 0
    for o in hi: me = o.evaluated_get(dg).data; hiT += sum(len(p.vertices) - 2 for p in me.polygons) if len(me.polygons) < 20000 else len(me.loops) - 2 * len(me.polygons)
    log(name, 'high model', f'{hiT:,}', 'triangles in', len(hi), 'pieces')
    if near is None: near = low_from(hi, tris, voxel)
    bake_transform(near); v, f = mesh_arrays(near); fo = link(near.copy()); fo.data = near.data.copy(); thin(fo, far); fv, ff = mesh_arrays(fo); near.hide_render = fo.hide_render = True
    (P1, idx, uv, tpu), (FV, FI, FU, _) = _uvmesh([(v, f, 1.0), (fv, ff, far_size)], A); N1 = _smooth_normals(P1, idx, near, crease); FN = _smooth_normals(FV, FI, fo, 75)
    nI, nV = len(idx), len(P1); P0 = np.concatenate([P1, FV]); N0 = np.concatenate([N1, FN]); idx = np.concatenate([idx, FI + nV]); uv = np.concatenate([uv, FU])      # both are baked in one go, side by side on the picture
    lo = grid(P0, idx, name + '_lo'); L = lo.data.uv_layers.new(name='u'); L.data.foreach_set('uv', uv[idx.ravel()].astype(F).ravel()); lo.data.normals_split_custom_set_from_vertices([tuple(map(float, n)) for n in N0])
    m = bpy.data.materials.new('target'); m.use_nodes = True; node = m.node_tree.nodes.new('ShaderNodeTexImage'); m.node_tree.nodes.active = node; lo.data.materials.append(m); size = float(np.ptp(P0, 0).max()); cage = cage or size * .03
    def run(kind, which, samples, **k):
        im = _image(kind + which, A); node.image = im; show(which); S.cycles.samples = samples; bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in hi]; lo.select_set(True); bpy.context.view_layer.objects.active = lo
        bpy.ops.object.bake(type=kind, use_selected_to_active=True, cage_extrusion=cage, max_ray_distance=cage * 2.6, margin=max(4, A // 128), margin_type='EXTEND', use_clear=True, **k); a = _px(im); bpy.data.images.remove(im); log('  baked', kind, which); return a
    for o in bpy.data.objects:
        if o is not lo and o not in hi: o.hide_render = True
    col = run('EMIT', 'COL', 6); mask = run('EMIT', 'MASK', 4)[..., 0]; nw = run('NORMAL', 'SOLID', 4, normal_space='OBJECT') * 2 - 1
    S.world.light_settings.distance = ao_reach or size * .35; fl = None
    if ground: z = min((o.matrix_world @ Vector(c)).z for o in hi for c in o.bound_box); fl = box((size * 6, size * 6, .02), (float(P0[:, 0].mean()), float(P0[:, 1].mean()), max(z, 0.0) - .011), bevel=0, mat=hi[0].data.materials[0])
    ao = run('AO', 'SOLID', 12 if PREVIEW else ao_samples)[..., 0]; 
    if fl: bpy.data.objects.remove(fl)
    # the normal map in the frame the game's material works out for itself (as sculptkit)
    GP, GN = game(P0), game(N0); px, bc, tri = sk._raster(uv, idx, A, A); y, x = px[:, 1], px[:, 0]; Nt = sk.unit((GN[idx[tri]] * bc[..., None]).sum(1)); n1 = sk.unit(game(nw[y, x])); bad = (n1 * Nt).sum(1) < .05; n1[bad] = sk.unit(n1[bad] + Nt[bad] * 1.2); miss = np.abs(nw[y, x]).sum(1) < .1; n1[miss] = Nt[miss]
    tx, ty = sk._tangent(GP, idx, uv, tri, Nt, n1, A, A); nx = np.zeros((A, A), F); ny = nx.copy(); cov = np.zeros((A, A), bool); nx[y, x] = tx; ny[y, x] = ty; cov[y, x] = True; j = sk.ndi.distance_transform_edt(~cov, return_distances=False, return_indices=True); u = ~cov
    for a in (nx, ny, ao, mask): a[u] = a[j[0][u], j[1][u]]
    for c in range(3): a = col[..., c]; a[u] = a[j[0][u], j[1][u]]
    bb = np.concatenate([GP.min(0), GP.max(0)]); 
    def pack(P, N, U, I):
        n = len(P); it = 16 if n < 65536 else 32; return dict(verts=n, tris=len(I), index=it, pos=b64(np.round(65535 * np.clip((P - bb[:3]) / np.maximum(bb[3:] - bb[:3], 1e-9), 0, 1)).astype(np.uint16)), uv=b64(np.round(65535 * np.clip(U, 0, 1)).astype(np.uint16)), nrm=b64(np.round(127 * sk.unit(N)).astype(np.int8)), idx=b64(I.astype(np.uint16 if it == 16 else np.uint32)))
    h = A // 2; meta = dict(name=name, atlas=[A, A], maps=dict(col=A, nx=A, ny=A, ao=h, moss=h), bbox=[float(b) for b in bb], hiTris=int(hiT), near=nI, far=len(FI), texelsPerMetre=round(tpu, 1))
    d = dict(col=_webp(srgb(col), q[0], 'RGB'), nx=_webp(nx * .5 + .5, q[1]), ny=_webp(ny * .5 + .5, q[1]), ao=_webp(ao, q[2], size=h), moss=_webp(mask, q[3], size=h))
    if det:
        ph, tile = det; g = Image.open(next(p + ph + '.webp' for p in TEX if os.path.exists(p + ph + '.webp'))).convert('L').resize((256, 256), Image.LANCZOS); a = np.asarray(g, F) / 255; a = a - sk.ndi.gaussian_filter(a, 24, mode='wrap'); a = np.clip(.5 + a / max(a.std(), 1e-3) * .17, 0, 1); d['det'] = _webp(a, 70); meta['detail'] = dict(photo=ph, tile=tile, size=256)
    d['near'] = pack(GP[:nV], GN[:nV], uv[:nV], idx[:nI]); d['far'] = pack(game(FV), game(FN), FU, FI); d['meta'] = meta
    os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True); js = f"// Made by tools/models/bakekit.py{(' from ' + src) if src else ''}. Do not edit by hand.\n// {name}: near {nI:,} and far {len(FI):,} triangles, baked from a {hiT:,}-triangle model.\nexport default {json.dumps(d, separators=(',', ':'))};\n"
    open(out, 'w').write(js); log('wrote', out, '%.2f MB' % (len(js) / 1e6), 'near', nI, 'far', len(FI)); return near

# ---------------------------------------------------------------- foliage: high models of leaves and stems photographed flat onto an atlas, then cards
class Atlas:
    """a = Atlas(1024); r = a.shoot(objects, (x0, x1), (z0, z1), size=(w, h) in pixels, axis='-y' | 'z')   photographs the objects flat (no perspective), colour with alpha,
    puts them on the atlas and gives back the place (u0, v0, u1, v1). Objects need Mat materials. axis '-y': seen from the front; 'z': from above."""
    def __init__(s, size=1024): s.S = size // 2 if PREVIEW else size; s.k = s.S / size; s.rgb = np.zeros((s.S, s.S, 3), F); s.a = np.zeros((s.S, s.S), F); s.x = s.y = s.row = 0; s.hi = 0
    def shoot(s, objs, xr, zr, size, axis='-y', samples=24, shade=0.55):
        "shade: how much the leaves' own shadows on each other are painted in (0..1)"
        w, h = [max(4, int(round(q * s.k))) for q in size]; g = max(2, int(4 * s.k))
        if s.x + w + g > s.S: s.x = 0; s.y += s.row + g; s.row = 0
        if s.y + h > s.S: raise RuntimeError('the atlas is full')
        S = bpy.context.scene; cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); link(cam); cam.data.type = 'ORTHO'; W, H = xr[1] - xr[0], zr[1] - zr[0]; cam.data.ortho_scale = max(W, H * w / h) if w >= h else max(H, W * h / w); cx, cz = (xr[0] + xr[1]) / 2, (zr[0] + zr[1]) / 2
        if axis == 'z': cam.location = (cx, cz, 50); cam.rotation_euler = (0, 0, 0)
        else: cam.location = (cx, -50, cz); cam.rotation_euler = (math.pi / 2, 0, 0)
        cam.data.clip_end = 200; S.camera = cam; R = S.render; R.resolution_x, R.resolution_y, R.resolution_percentage = w, h, 100; R.pixel_aspect_x = 1; R.pixel_aspect_y = (H / h) / (W / w); R.film_transparent = True; R.filter_size = 1.0; R.image_settings.file_format = 'OPEN_EXR'; R.image_settings.color_depth = '32'; R.image_settings.color_mode = 'RGBA'; S.view_settings.view_transform = 'Raw'; S.cycles.samples = samples
        want = set(objs); was = {o: o.hide_render for o in bpy.data.objects}; [setattr(o, 'hide_render', o not in want) for o in bpy.data.objects]
        def pic(which):
            show(which); f = f'/tmp/bk-{os.getpid()}.exr'; R.filepath = f; bpy.ops.render.render(write_still=True); im = bpy.data.images.load(f); a = np.empty(w * h * 4, F); im.pixels.foreach_get(a); bpy.data.images.remove(im); os.unlink(f); return a.reshape(h, w, 4)[::-1].copy()
        c = pic('COL'); al = c[..., 3]; rgb = c[..., :3] / np.maximum(al[..., None], 1e-4)
        if shade:      # soft sky light from all sides on the plain model: the shadows inside the clump
            wd = S.world; wd.use_nodes = True; bg = wd.node_tree.nodes.get('Background') or wd.node_tree.nodes.new('ShaderNodeBackground'); bg.inputs[0].default_value = (1, 1, 1, 1); bg.inputs[1].default_value = 1.0; ow = wd.node_tree.nodes.get('World Output') or wd.node_tree.nodes.new('ShaderNodeOutputWorld'); wd.node_tree.links.new(bg.outputs[0], ow.inputs[0]); b = S.cycles.max_bounces; S.cycles.max_bounces = 1; d = pic('SOLID'); S.cycles.max_bounces = b; l = d[..., :3].mean(-1) / np.maximum(d[..., 3], 1e-4); l = l / max(np.percentile(l[al > .5], 90) if (al > .5).any() else 1, 1e-3); rgb = rgb * (1 - shade + shade * np.clip(l, 0, 1.15))[..., None]
        for o, k in was.items(): o.hide_render = k
        bpy.data.objects.remove(cam); X, Y = s.x, s.y; s.rgb[Y:Y + h, X:X + w] = rgb; s.a[Y:Y + h, X:X + w] = al; s.x += w + g; s.row = max(s.row, h); dg = bpy.context.evaluated_depsgraph_get(); s.hi += sum(sum(len(p.vertices) - 2 for p in o.evaluated_get(dg).data.polygons) for o in objs)
        log('  photographed', len(objs), 'objects', w, 'x', h, 'cover %.0f%%' % (100 * (al > .5).mean())); return (X / s.S, 1 - (Y + h) / s.S, (X + w) / s.S, 1 - Y / s.S)
    def finish(s):
        u = s.a < .02
        if u.any() and (~u).any(): j = sk.ndi.distance_transform_edt(u, return_distances=False, return_indices=True); [s.rgb.__setitem__((u, c), s.rgb[..., c][j[0][u], j[1][u]]) for c in range(3)]
        return np.dstack([srgb(s.rgb), s.a])
class Leaves:
    "the light plant: add cards (bent quads) and stems, with sway and shadow; then plant(...) writes it. Points in Blender axes"
    def __init__(s): s.P, s.N, s.U, s.W, s.R, s.A, s.I, s.n = [], [], [], [], [], [], [], 0
    def mesh(s, P, N, U, I, bend=0.0, flutter=0.0, leaf=True, ao=1.0):
        P = np.asarray(P, F); n = len(P); bc = lambda v: np.broadcast_to(np.asarray(v, F), (n,)); s.P.append(P); s.N.append(np.asarray(N, F)); s.U.append(np.asarray(U, F)); s.W.append(np.stack([bc(bend), bc(flutter)], 1)); s.R.append(np.full(n, 1.0 if leaf else 0.0, F)); s.A.append(bc(ao)); s.I.append(np.asarray(I, np.int64) + s.n); s.n += n; return s
    def card(s, place, path, width, bend=(0, 1), flutter=.5, ao=(.6, 1), normal=None, side=None, cup=0.0, soft=None):
        """a strip along `path` (points from root to tip), `width` = metres (one number or one per point), showing the atlas place from its foot to its head.
        normal: a fixed light direction, or soft=(centre) for rounded light as from a ball round that centre (best for bushes and crowns); side: which way its width runs; cup: folds it like a gutter (metres, adds a middle line)"""
        p = np.asarray(path, F); n = len(p); w = np.broadcast_to(np.asarray(width, F), (n,)) / 2; t = np.gradient(p, axis=0); t = sk.unit(t); sd = np.asarray(side if side is not None else (1, 0, 0), F); sd = sk.unit(sd - t * (t @ sd)[:, None]) if np.ndim(sd) == 1 else np.asarray(sd, F); fn = sk.unit(np.cross(sd, t)); d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]); d = d / d[-1]
        cols = [(-1, 0.0), (1, 0.0)] if not cup else [(-1, 1.0), (0, 0.0), (1, 1.0)]; m = len(cols); u0, v0, u1, v1 = place; P, N, U, B, AO = [], [], [], [], []
        for i in range(n):
            for c, k in cols:
                q = p[i] + sd[i] * w[i] * c + fn[i] * cup * k; P.append(q); N.append(normal if normal is not None else (sk.unit(q - np.asarray(soft, F)) if soft is not None else sk.unit(fn[i] - sd[i] * (.5 * c if cup else 0)))); U.append((u0 + (u1 - u0) * (c + 1) / 2, v0 + (v1 - v0) * d[i])); B.append(bend[0] + (bend[1] - bend[0]) * d[i]); AO.append(ao[0] + (ao[1] - ao[0]) * d[i])
        I = [(i * m + j, i * m + j + 1, (i + 1) * m + j) for i in range(n - 1) for j in range(m - 1)] + [(i * m + j + 1, (i + 1) * m + j + 1, (i + 1) * m + j) for i in range(n - 1) for j in range(m - 1)]; return s.mesh(P, N, U, I, B, np.asarray(B) * flutter, True, AO)
    def stem(s, place, path, r, sides=5, bend=(0, 0), ao=(.5, 1), tile=1.0):
        "a round stem or trunk; the atlas place (a solid patch of bark) runs round and along it"
        p = np.asarray(path, F); n = len(p); r = np.broadcast_to(np.asarray(r, F), (n,)); t = sk.unit(np.gradient(p, axis=0)); a = np.cross(t, np.where(np.abs(t[:, 2:3]) < .9, F([0, 0, 1]), F([1, 0, 0])).astype(F)); a = sk.unit(a); b = np.cross(t, a); d = np.linspace(0, 1, n); u0, v0, u1, v1 = place; P, N, U, B, AO = [], [], [], [], []
        for i in range(n):
            for k in range(sides + 1): th = k / sides * 2 * math.pi; q = a[i] * math.cos(th) + b[i] * math.sin(th); P.append(p[i] + q * r[i]); N.append(q); U.append((u0 + (u1 - u0) * k / sides, v0 + (v1 - v0) * d[i])); B.append(bend[0] + (bend[1] - bend[0]) * d[i]); AO.append(ao[0] + (ao[1] - ao[0]) * d[i])
        m = sides + 1; I = [(i * m + j, i * m + j + 1, (i + 1) * m + j) for i in range(n - 1) for j in range(sides)] + [(i * m + j + 1, (i + 1) * m + j + 1, (i + 1) * m + j) for i in range(n - 1) for j in range(sides)]; return s.mesh(P, N, U, I, B, 0, False, AO)
def plant(name, atlas, variants, out, q=82, src=''):
    "variants: [[Leaves near, Leaves middle, Leaves far], ...] on one atlas (an Atlas). Writes <out>.plant.js"
    pic = atlas.finish(); raw = [[(game(np.concatenate(L.P)), game(np.concatenate(L.N)), np.concatenate(L.U), np.concatenate(L.W), np.concatenate(L.R), np.concatenate(L.A), np.concatenate(L.I)) for L in v] for v in variants]; al = np.concatenate([l[0] for v in raw for l in v]); bb = np.concatenate([al.min(0), al.max(0)]); u8 = lambda a: np.round(255 * np.clip(a, 0, 1)).astype(np.uint8)
    def pack(l): P, N, U, W, R, A, I = l; assert len(P) < 65536; return dict(verts=len(P), tris=len(I), pos=b64(np.round(65535 * (P - bb[:3]) / np.maximum(bb[3:] - bb[:3], 1e-9)).astype(np.uint16)), nrm=b64(np.concatenate([np.round(127 * sk.unit(N)).astype(np.int8)], 1)), uv=b64(np.round(65535 * np.clip(U, 0, 1)).astype(np.uint16)), sway=b64(u8(W)), part=b64(u8(R)), ao=b64(u8(A)), idx=b64(I.astype(np.uint16)))
    b = io.BytesIO(); Image.fromarray(np.clip(pic * 255 + .5, 0, 255).astype(np.uint8), 'RGBA').save(b, 'WEBP', quality=q, alpha_quality=70, method=6, exact=False)
    d = dict(meta=dict(name=name, bbox=[float(x) for x in bb], atlas=atlas.S, hiTris=int(atlas.hi), tris=[[len(l[6]) for l in v] for v in raw]), atlas='data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode(), variants=[[pack(l) for l in v] for v in raw])
    os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True); js = f"// Made by tools/models/bakekit.py{(' from ' + src) if src else ''}. Do not edit by hand.\n// {name}: from {atlas.hi:,} triangles of leaves and stems.\nexport default {json.dumps(d, separators=(',', ':'))};\n"; open(out, 'w').write(js); log('wrote', out, '%.2f MB' % (len(js) / 1e6), 'triangles', d['meta']['tris'])
