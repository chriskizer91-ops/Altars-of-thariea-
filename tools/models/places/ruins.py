"""The five ruins, remade stone by stone (tools in ruins_kit.py).   ruins.py <ruinwall|ruinhouse|ruinroof|barn|windmill> <out.baked.js> [--preview]
Blender's axes: x as in the game, y = the game's -z, z up. Walls and openings come from the game's own plans, so its collision, doors and window lights still fit."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ruins_kit import *
PIECE, OUT = sys.argv[1], sys.argv[2]
def sharp(c, t): return np.where(t[..., 2].max(1) < ZG + .03, .42, 1.0)
def scatter(n, rng, size=(.09, .2)): H = np.stack([rng.uniform(*size, n), rng.uniform(size[0] * .8, size[1] * .75, n), rng.uniform(size[0] * .6, size[1] * .55, n)], 1); return H
def finish(hi, near, far, name, atlas, cage, det, q, ao=1.3, nrm=1024):
    NRM.update(size=nrm, ao=atlas // 4 if atlas >= 2048 else 512, raw=name if os.environ.get('RAW') else None)
    bpy.context.scene.cycles.use_light_tree = False; bpy.context.scene.render.use_persistent_data = True; bpy.context.scene.cycles.max_bounces = 0
    for m in bpy.data.materials: m.cycles.emission_sampling = 'NONE'      # the paint shows as light: without this Cycles sorts a million little lamps first (minutes)
    hi = [bk.join(hi, 'high')]                                             # Blender bakes object by object and loads the whole scene again for each: one object is 30 times quicker
    FAR['mesh'] = lowmesh(far, 'far'); SHARP['f'] = sharp; lo = lowmesh(near); bk.log('light model', sum(len(f) - 2 for _, F0 in near for f in F0), 'far', sum(len(f) - 2 for _, F0 in far for f in F0))
    bk.bake(name, hi, OUT, near=lo, atlas=atlas, cage=cage, crease=35, ground=True, det=det, ao_reach=ao, ao_samples=20, q=q, src='places/ruins.py')
    t = open(OUT).read(); open(OUT, 'w').write(t.replace('"meta":{', '"meta":{"walls":true,', 1).replace('"meta": {', '"meta": {"walls": true,', 1))     # tells the material these are flat walls (patches/ruins.mjs)

def ruinwall():
    rng = np.random.default_rng(5); mats = dict(stone=mat_stone(), mortar=mat_stone('mortar', .4)); T = .66
    sec = [[-5, 5, -1.4, 3.0, [(-3.9, 3.0, -.95), (4.0, 3.0, 1.0)]], [-4.35, 3.3, 2.0, 4.31, [(-3.3, 4.31, -.78), (1.9, 4.31, .93), (-.2, 4.31, .07)]], [-3.95, -.6, 3.2, 5.69, [(-1.7, 5.69, 1.08), (-3.4, 5.69, -.7)]], [.5, 2.3, 3.3, 5.14, [(.95, 5.14, -.75), (1.75, 5.14, .98)]], [-3.55, -2.55, 5.0, 6.27, [(-2.85, 6.27, .9)]], [3.25, 4.0, 2.3, 3.48, [(3.75, 3.48, .8)]]]
    own = lambda x, k, z: (x > -5 + .34 * h1(k, 1)) & (x < 5 - .34 * h1(k, 2)); w = Wall('town wall', (0, 0), (1, 0), (0, 1), T, sec, own=own); warp = Warp(.05, 1.0)
    w.plan(courses([-1.4, 0, .5, 6.6], (.19, .36), 4), rag=.30, seed=2).lay(rng, size=(.26, .78), quoin=(.6, .36), depth=(.25, .42), jump=.18, proud=.02, hole=.03, holeface=(1, -1)); paint = painter({})
    hi = w.high(rng, mats, warp, paint=paint, round=(.02, .055)); ins = lambda x, z: z < float(w.top(np.array([x]))[0]) - .05 and any(a < x < b for k, I in enumerate(w.occ) if w.Z[k] <= z < w.Z[k + 1] for a, b in I); lm = mat_plain('leaf', 'thorn_moss_ground', .12, .35, .002)
    hi += ivy(w, [(-3.1, -.1, 4.2, 5), (.45, -.1, 2.3, 3), (3.7, -.1, 2.6, 4)], rng, warp, lm, ins, 1); hi += ivy(w, [(-1.6, -.1, 5.0, 6), (2.4, -.1, 3.2, 3)], rng, warp, lm, ins, -1)
    n = 26; x = rng.uniform(-4.8, 4.8, n); sd = rng.choice([-1, 1], n, p=[.45, .55]); y = sd * (T + .15 + rng.gamma(1.6, .28, n)); y = np.clip(y, -2.1, 2.1); H = scatter(n, rng, (.10, .27)); C = np.stack([x, y, H[:, 2] * .45], 1); o, lo = loose(C, H, quat(rng, n, .28), rng, mats['stone'], paint); hi.append(o); near = [w.low()]
    near = [(warp(v), f) for v, f in near + w.lowstones()] + [l for l, h in zip(lo, H) if h.max() > .14]
    o, lo = perch([w], rng, 44, (.12, .24), paint, mats, warp, .5, (.16, .36), (.09, .16)); hi.append(o); near += lo
    far = [w.low(far=.13)]; far = [(warp(v), f) for v, f in far] + lo[:14]
    finish(hi, near, far, 'ruinwall', 1536, .085, ('thorn_rock_mossy', 1.0), (46, 40, 55, 40), nrm=832)

def lintels(W, mats, warp):
    "the oak over the openings on the inside of the walls"
    r = []
    for w in W:
        for j, ((a, b), n, z0, z1, f) in enumerate(w.timber): z = (z0 + z1) / 2; r.append(beam(w.map([(a, n, z), ((a + b) / 2, n, z - .01), (b, n, z)]), w.T * .97, z1 - z0 - .012, mats['wood'], seed=j + 3 * len(r) + 1, warp=warp, moss=-.3)[0])
    return r
def strew(W, rng, n, size, paint, mats, warp, edge=(.12, 1.0), skip=lambda x, y: False, low=.13, faces=(1, -1)):
    "fallen stones along the walls' feet, more of them under the broken places"
    C, H = [], []
    while len(C) < n:
        w = W[rng.integers(len(W))]; a, b = min(q[0] for q in w.sections), max(q[1] for q in w.sections); x = rng.uniform(a, b); f = rng.choice(faces); t = float(w.top(np.array([x]))[0]); 
        if rng.random() < t / 9: continue
        p = w.map(np.array([x, f * (w.T + edge[0] + rng.gamma(1.5, edge[1] / 4)), 0.])); 
        if skip(p[0], p[1]) or any(abs(np.dot(p[:2] - v.O, v.N)) < v.T + .05 and min(q[0] for q in v.sections) < np.dot(p[:2] - v.O, v.D) < max(q[1] for q in v.sections) for v in W): continue
        h = scatter(1, rng, size)[0] * rng.uniform(.6, 1); C.append((p[0], p[1], h[2] * .4)); H.append(h)
    o, lo = loose(C, H, quat(rng, n, .26), rng, mats['stone'], paint); return o, [l for l, h in zip(lo, H) if h.max() > low]
def perch(W, rng, n, size, paint, mats, warp, minz=.7, L=(.13, .27), h=(.07, .13)):
    "what still lies on the broken tops: single stones of the next course, set in line, and loose ones"
    tr = [(w, t) for w in W for t in w.treads if t[1] - t[0] > .24 and t[2] > minz]; pr = np.array([t[1] - t[0] for _, t in tr]); pick = rng.choice(len(tr), n, p=pr / pr.sum()); C, H, R = [], [], []
    for i in pick:
        w, t = tr[i]; ok = rng.random() < .62; q = quat(rng, 1, .05 if ok else .2, yaw=not ok)[0]
        if ok: hh = arr(rng.uniform(*L), rng.uniform(.10, min(.2, w.T * .55)), rng.uniform(*h)); hh[0] = min(hh[0], (t[1] - t[0]) * .5); side = rng.choice([-1, 1]) * (w.T - hh[1]) if len(w.faces) > 1 else 0.; B = np.stack([np.append(w.D, 0), np.append(w.N, 0), arr(0, 0, 1)], 1); B[:, 1] *= -1 if w.flip else 1; q = B @ quat(rng, 1, .045, False)[0]
        else: hh = scatter(1, rng, size)[0]; side = rng.uniform(-w.T, w.T) * .5
        m = min(hh[0], (t[1] - t[0]) / 2); C.append(w.map(np.array([rng.uniform(t[0] + m, t[1] - m + 1e-6), side, t[2] + hh[2] * .92]))); H.append(hh); R.append(q)
    return loose(warp(np.array(C)), H, np.array(R), rng, mats['stone'], paint, moss=.3)

def coping(w, ap, m, rng, mats, warp, paint, keep=.62, skip=lambda s: False, lo=.4, hi=2.8, th=.05):
    "flat stones laid down the slope of a gable, a good third of them gone"
    C, H, R = [], [], []; L = math.hypot(1, m)
    for sg in (-1, 1):
        d = lo
        while d < hi:
            l = rng.uniform(.38, .6); c = d + l / 2 / L; d += l / L + .01
            if skip(sg * c) or rng.random() > keep or not w.solid(sg * c, ap - m * c - .45, 0): continue
            a = np.append(w.D, 0) * sg / L - arr(0, 0, m / L); b = np.append(w.N, 0); C.append(w.map(np.array([sg * c, 0, ap - m * c + th * .6]))); H.append((l / 2, w.T + .045, th * rng.uniform(.8, 1.3))); R.append(np.stack([a, b * np.sign(np.dot(np.cross(np.cross(a, b), a), b)) , np.cross(a, b)], 1) @ quat(rng, 1, .035, False)[0])
    R = np.array(R); R[:, :, 2] *= np.sign(R[:, 2, 2])[:, None]; f = np.linalg.det(R) < 0; R[f, :, 1] *= -1; return loose(warp(np.array(C)), H, R, rng, mats['stone'], paint, moss=.25, round=(.012, .03))

def ruinhouse():
    rng = np.random.default_rng(11); L = plans('/kits/ruins/layout.mjs'); Wl = {w['id']: w['sections'] for w in L['WALLS']}; T = L['T']; mats = dict(stone=mat_stone(), mortar=mat_stone('mortar', .4), wood=mat_wood()); leaf = mat_plain('leaf', 'thorn_moss_ground', .12, .35, .002)
    Z = courses([-1.2, 0, .9, 2.1, 2.3, 2.56, 3.4, 4.4, 4.62, 5.6, 5.84, 8.9], (.16, .27), 3); warp = Warp(.032, .8, calm=[(arr(x, y, z), arr(a, b, h)) for x, y, z, a, b, h in ((-2.3, 2.7, 1.5, .5, .35, .65), (-2.3, 2.7, 3.9, .5, .35, .55), (0, 2.7, 1.15, .65, .35, 1.2), (2.3, 2.7, 1.5, .5, .35, .65), (-3.7, 0, 5.1, .35, .5, .55), (3.7, -.05, 1.5, .35, .5, .65))])
    front = Wall('front', (0, 2.7), (1, 0), (0, 1), T, Wl['front'], [(-2.75, -1.85, .9, 2.1), (-2.75, -1.85, 3.4, 4.4), (-.6, .6, 0, 2.3), (1.85, 2.75, .9, 2.1)], corners=(-4, 4)).plan(Z, .16, 1)
    back = Wall('back', (0, -2.7), (1, 0), (0, -1), T, Wl['back'], corners=(-4, 4)).plan(Z, .2, 2)
    def own(side): return lambda x, k, z: ~(((x > 2.4) & any(a < side * 3.7 < b for a, b in front.occ[k])) | ((x < -2.4) & any(a < side * 3.7 < b for a, b in back.occ[k])))
    gable = Wall('gable', (-3.7, 0), (0, 1), (-1, 0), T, Wl['gable'], [(-.45, .45, 4.6, 5.6)], corners=(-3, 3), abut=(-2.4, 2.4), own=own(-1)).plan(Z, .09, 3)
    end = Wall('end', (3.7, 0), (0, 1), (1, 0), T, Wl['end'], [(-.5, .4, .9, 9.)], corners=(-3, 3), abut=(-2.4, 2.4), own=own(1)).plan(Z, .18, 4); W = [front, back, gable, end]
    for w in W: w.lay(rng, hole=.022)
    # the chimney on the gable's back half: a breast inside with its hearth, and what stands of the stack above
    Zc = courses([-.2, 0, 1.05, 1.34, 2.6, 6.4], (.16, .26), 8); breast = Wall('breast', (-3.27, 0), (0, 1), (1, 0), .18, [[-2.35, -2.0, -.2, 2.6, []], [-1.1, -.75, -.2, 2.6, []], [-2.0, -1.1, 1.05, 2.6, []], [-2.08, -1.02, 2.5, 6.4, []]], [(-2.0, -1.1, 0, 1.05, 'oak')], corners=(-2.35, -.75, -2.08, -1.02), faces=(1,)).plan(Zc, .0, 5).lay(rng, size=(.2, .45), quoin=(.38, .24), hole=0)
    stack = Wall('stack', (-3.58, 0), (0, 1), (1, 0), .42, [[-2.08, -1.02, 6.0, 8.25, [[-1.7, 8.1, -.9], [-1.25, 8.1, .5]]]], corners=(-2.08, -1.02)).plan(courses([6.0, 8.6], (.15, .22), 9), .15, 6).lay(rng, size=(.2, .42), quoin=(.42, .26), depth=(.2, .26), hole=.0)
    paint = painter(dict(soot=[((-3.2, -1.55, .55), (.6, .62, 1.25), .97), ((-3.0, -1.55, 1.7), (.5, .6, 1.3), .5), ((-3.58, -1.55, 8.1), (.5, .6, .6), .7)], room=((-3.42, -2.42), (3.42, 2.42))))
    pf = dict(faces=(-1,), where=lambda p: np.maximum(sst(1.75, .0, np.hypot((p[:, 0] + 3.4) / 1.0, (p[:, 2] - 2.7) / 1.5)), .9 * sst(1.6, .0, np.hypot((p[:, 0] - 1.3) / .7, (p[:, 2] - 2.0) / 1.0)))); pg = dict(faces=(-1,), where=lambda p: np.maximum(sst(1.75, .0, np.hypot((p[:, 0] - 2.4) / 1.5, (p[:, 2] - 2.3) / 1.5)), sst(1.6, .0, np.hypot((p[:, 0] + .2) / .8, (p[:, 2] - 3.4) / .7)))); pe = dict(faces=(-1,), where=lambda p: sst(1.6, .0, np.hypot((p[:, 0] + 1.6) / .9, (p[:, 2] - 1.5) / 1.1)))
    hi = []; 
    for w, pl in ((front, pf), (back, None), (gable, pg), (end, pe), (breast, None), (stack, None)): hi += w.high(rng, mats, warp, paint=paint, plaster=pl)
    hi += lintels(W + [breast], mats, warp)
    for w, f, st in ((front, 1, [(-3.5, -.1, 4.6, 6), (3.5, -.1, 2.3, 3), (1.0, 4.0, 2.7, 3)]), (gable, 1, [(1.7, -.1, 4.4, 6), (-2.3, -.1, 3.2, 4)]), (back, 1, [(-2.8, -.1, 2.2, 4), (2.6, -.1, 1.1, 3)]), (end, 1, [(-1.9, -.1, 3.2, 5)]), (gable, -1, [(-.9, 7.0, 5.0, 3)])): hi += ivy(w, st, rng, warp, leaf, None, f, density=1.15)
    near = [w.low() for w in W + [breast, stack]]; near = [(warp(v), f) for v, f in near + [b for w in W + [breast, stack] for b in w.lowstones()]]
    # the floor that fell: joists still in their sockets, sagging, snapped, one down along the end wall
    J = [([(-2.62, 2.55, 2.78), (-2.6, 0, 2.66), (-2.56, -2.85, 2.6)], (0, 0)), ([(-1.55, 2.55, 2.8), (-1.5, 1.2, 2.72), (-1.42, .1, 2.35)], (0, .55)), ([(.95, 2.55, 2.8), (.97, 2.0, 2.78), (1.0, 1.55, 2.74)], (0, .4)), ([(3.05, 2.55, 2.72), (3.12, .7, 1.75), (3.1, -1.35, .55)], (0, .35))]
    for i, (q, sn) in enumerate(J): o, l = beam(q, .15, .19, mats['wood'], seed=20 + i, snap=sn, segs=3 if i < 2 else 1); hi.append(o); near.append(l)
    # the heap where the back wall and the roof came down, stones at the walls' feet and on their tops, the hearthstone
    o, l, top = mound((1.4, -1.35), (2.1, 1.25), .5, rng, mats['stone'], yaw=-.3, paint=paint); hi.append(o); near.append(l); n = 80; a, r = rng.uniform(0, TAU, n), np.sqrt(rng.uniform(0, 1, n)); x, y = 1.4 + 2.0 * r * np.cos(a), -1.3 + 1.1 * r * np.sin(a); H = scatter(n, rng, (.07, .23)) * (1.15 - .5 * r[:, None]); C = np.stack([x, y, np.maximum(top(x, y), 0) + H[:, 2] * .3], 1); ok = (y > -2.35) & (x < 3.3); C, H = C[ok], H[ok]; o, lo = loose(C, H, quat(rng, len(C), .4), rng, mats['stone'], paint, tint=.92); hi.append(o); near += [l for l, h in zip(lo, H) if h.max() > .125]
    o, lo = strew(W, rng, 42, (.08, .24), paint, mats, warp, skip=lambda x, y: (abs(x) < .8 and y > 0) or ((x - 1.4) / 2.1) ** 2 + ((y + 1.35) / 1.3) ** 2 < 1 or (x < -2.2 and -2.4 < y < -.7)); hi.append(o); near += lo
    o, lo = perch(W, rng, 46, (.1, .2), paint, mats, warp); hi.append(o); near += lo
    o, lo = coping(gable, L['APEX'], 1.07, rng, mats, warp, paint, skip=lambda x: -2.35 < x < -.75); hi.append(o); near += lo; caps = lo
    o, lo = loose([(-2.8, -1.55, .03)], [(.36, .55, .06)], np.eye(3)[None], rng, mats['stone'], paint, moss=-.4); hi.append(o); near += lo
    far = [(warp(v), f) for v, f in [w.low(far=.2) for w in W] + [breast.low(far=.2), stack.low(far=.2)]] + [mound((1.4, -1.35), (2.1, 1.25), .5, rng, mats['stone'], yaw=-.3)[1]]; bpy.context.view_layer.objects.active = None
    far += [beam(J[0][0], .15, .19, mats['wood'], seed=20, segs=1)[1]] + caps[::2]; keep = set(hi); [bpy.data.objects.remove(o) for o in list(bpy.data.objects) if o.type == 'MESH' and o not in keep]
    finish(hi, near, far, 'ruinhouse', 2048, .075, ('thorn_rock_mossy', 1.0), (37, 30, 52, 40), nrm=896)

def clean(hi):
    keep = set(hi); [bpy.data.objects.remove(o) for o in list(bpy.data.objects) if o.type == 'MESH' and o not in keep]
def slope(foot, up, side, lift):
    "a sheet laid on a roof: s along the eave, z up the slope, n off it"
    u = arr(*up); u /= np.linalg.norm(u); n = np.cross(u, (1, 0, 0)); n = n if n[2] > 0 else -n
    def f(q): q = np.asarray(q, float); return arr(*foot) + q[..., 0:1] * arr(1, 0, 0) + q[..., 2:3] * u + (q[..., 1:2] + lift) * n
    w = Wall(side, (0, 0), (1, 0), (0, 1), .028, [], curve=f); w.flip = np.dot(np.cross((1, 0, 0), n), u) < 0; w.u, w.nn = u, n; return w
def tiles(w, rng, mat, there, row=.19, size=(.2, .32), th=.007, pal=None, long=1.9, moss=.2, seed=0, slip=.05, lod=None, rowlen=None):
    "slates or shingles, each its own, lapped over the row below; there(s, z) says where they still hang"
    C, H, R = [], [], []; z = 0.0; k = 0; top = max(q[3] for q in w.sections); a0, a1 = min(q[0] for q in w.sections), max(q[1] for q in w.sections)
    while z < top:
        x = a0 - rng.uniform(0, .2)
        while x < a1:
            b = rng.uniform(*size); m = x + b / 2
            if there(m, z + row / 2, k, rng): C.append((m, .012 + th + .006 * rng.random(), z + row * long / 2 - (rng.uniform(.02, .09) if rng.random() < slip else 0))); H.append((b / 2 - .003, th, row * long / 2)); R.append((rng.normal(0, .02 + (.12 if rng.random() < slip else 0)), .055 + rng.uniform(0, .02)))
            x += b
        z += row; k += 1
    C, H, R = np.array(C), np.array(H), np.array(R); P, Q = shapes(H, rng, (.002, .004), (.86, 1.0), .0025, .02, (3 if PIECE == 'ruinroof' else 0)); c, s = np.cos(R[:, 0])[:, None], np.sin(R[:, 0])[:, None]; X, Y, ZZ = P[..., 0] * c - P[..., 2] * s, P[..., 1] - P[..., 2] * R[:, 1][:, None], P[..., 0] * s + P[..., 2] * c
    loc = np.stack([X, Y, ZZ], -1) + C[:, None]; V, FF = many(w.map(loc), Q[:, ::-1] if w.flip else Q); n = len(C); st = np.repeat(np.arange(n), P.shape[1]); col = (pal[rng.choice(len(pal), n)] * rng.uniform(.75, 1.25, (n, 1)))[st]; N = vnormals(V, FF); M = np.zeros((len(V), 3)); M[:, 1] = .7; M[:, 0] = ((N @ w.nn if hasattr(w, "nn") else N[:, 2]) > .3) * (moss + 1.1 * nz(V, .6, 77) + .3 * sst(.1, -.1, P[..., 2].ravel())); return mesh(V, FF, mat, col, P.reshape(-1, 3) + rng.uniform(-9, 9, (n, 3))[st], M)
SLATE = np.array([(.105, .112, .122), (.085, .09, .10), (.13, .13, .13), (.11, .12, .105), (.12, .10, .095)])

def ruinroof():
    FINE['beam'] = .009
    rng = np.random.default_rng(31); mats = dict(wood=mat_wood(), slate=mat_stone('slate', .8, 'map_rock', 'shared_rock_cliff')); RY, EV = 8.35, 5.4; hi, near, far = [], [], []; i = [0]
    def b(path, w, h, snap=(0, 0), segs=2, fs=1, farther=True, **k): i[0] += 1; o, l = beam(path, w, h, mats['wood'], seed=i[0] * 1.3, snap=snap, segs=segs, **k); hi.append(o); near.append(l); k.pop('tint', 0); farther and far.append(l if segs <= fs else beam(path, w, h, mats['wood'], seed=i[0], snap=snap, segs=fs, **k)[1])
    b([(-3.95, 0, RY), (-2.2, 0, RY - .03), (-.4, -.03, RY - .18), (.95, -.08, RY - .58)], .2, .25, (0, .5), 5, 2); b([(-3.95, 2.7, EV + .07), (-1.0, 2.7, EV + .05), (.5, 2.72, EV - .07)], .2, .16, (0, .4), 3, 1)
    foot = lambda x: (x, 3.22, EV - .09); head = lambda x, d=0.: (x, .04, RY - .02 - d); at = lambda x, t, d=0.: tuple(np.array(foot(x)) * (1 - t) + np.array(head(x, d)) * t)
    for j, (x, d) in enumerate(((-3.42, 0), (-2.72, .02), (-2.02, .04), (-1.32, .07))): b([head(x, d), at(x, .5, d + .05), foot(x)], .095, .135, segs=2)
    b([head(-.62, .14), at(-.62, .55, .2), at(-.62, .36, .22)], .095, .135, (0, .5), 1); b([head(.05, .24), at(.05, .75, .3), at(.05, .62, .34)], .09, .13, (0, .45), 1)
    b([(-3.9, 1.72, 6.93), (-2.4, 1.72, 6.90), (-1.0, 1.73, 6.84), (-.3, 1.74, 6.76)], .11, .13, (0, .4), 3)                                     # the purlin under the front rafters
    b([(-2.35, -.06, RY - .1), (-2.42, -1.1, RY - 1.35), (-2.5, -1.75, RY - 2.7)], .095, .13, (0, .45), 2); b([(-1.55, -.06, RY - .15), (-1.5, -.8, RY - .95), (-1.42, -1.35, RY - 1.75)], .09, .12, (0, .5), 1)       # the back: loose from the wall that held them
    b([(.2, -.6, .95), (1.3, -1.55, .78), (2.65, -2.35, .36)], .1, .13, (.3, .4), 2); b([(-.4, -1.75, .22), (.9, -2.05, .55), (1.9, -1.35, .62)], .09, .12, (.4, .2), 1, farther=False)
    up = np.array(head(0)) - np.array(foot(0)); LEN = np.linalg.norm(up); w = slope(foot(0), up, 'front', .085); x1 = lambda z: -1.15 - 1.35 * sst(.0, 1.9, z) * 0 - .25 + .9 * np.sin(z * 1.9 + .4) * .35 - 1.1 * sst(1.5, .1, z) + .55 * sst(1.7, 3.3, z)
    w.sections = [[-3.98, .2, 0, LEN - .06, []]]; w.own = lambda x, k, z: (x < x1(z)) & ~((np.abs(x + 2.05) < .24) & (abs(z - 1.35) < .3)); Z = courses([0, LEN - .06], (.30, .34), 2); w.plan(Z, 0, 1)
    there = lambda x, z, k, r: w.own(np.array([x]), k, z)[0] and r.random() > .035 + .3 * (x > x1(z) - .2)
    hi.append(tiles(w, rng, mats['slate'], there, pal=SLATE, moss=.12)); near.append(w.low()); far.append(w.low(far=.3))
    for k in range(int(LEN / .19)):      # the battens the slates hang on, some sticking out beyond them, broken
        z = k * .19 + .12; e = float(x1(z)) + rng.uniform(-.1, .65) * (rng.random() < .7); e = max(e, -3.0); q = w.map(np.array([(-3.95, -.03, z), ((e - 3.95) / 2, -.034, z), (e, -.03 - .02 * rng.random(), z - .03 * rng.random())])); o, l = beam(q, .022, .042, mats['wood'], seed=60 + k, snap=(0, .12), up=w.nn, segs=1, moss=0); hi.append(o); 
        if e > float(x1(z)) + .18: near.append(l)
    fb, hb = np.array((0, -1.72, RY - 2.35)), np.array((0, -.1, RY - .06)); w2 = slope(fb, hb - fb, 'back', .08); L2 = np.linalg.norm(hb - fb); x2 = lambda z: -1.75 + .3 * np.sin(z * 3); w2.sections = [[-2.98, -1.2, 0, L2, []]]; w2.own = lambda x, k, z: (x < x2(z)) & (x > -2.98 + .5 * sst(1.1, .2, z)) & (z > .25 + .35 * np.sin(x * 3) ** 2); w2.plan(courses([0, L2], (.28, .34), 5), 0, 2)
    hi.append(tiles(w2, rng, mats['slate'], lambda x, z, k, r: w2.own(np.array([x]), k, z)[0] and r.random() > .1, pal=SLATE, moss=.25, slip=.14)); near.append(w2.low()); far.append(w2.low(far=.3))
    for k in range(int(L2 / .19)): z = k * .19 + .12; q = w2.map(np.array([(-3.0, -.03, z), (-2.3, -.034, z), (float(x2(z)) + .05, -.03, z)])); hi.append(beam(q, .022, .042, mats['wood'], seed=90 + k, up=w2.nn, segs=1, moss=0)[0])
    clean(hi); finish(hi, near, far, 'ruinroof', 1024, .05, ('shared_bark_pine', .7), (66, 50, 62, 45), ao=1.0, nrm=640)

FLINT = np.array([(.175, .168, .15), (.235, .222, .19), (.13, .128, .124), (.08, .08, .084), (.28, .265, .228), (.205, .172, .118)]); FLINTW = np.array([.25, .24, .17, .11, .08, .15])
def barn():
    rng = np.random.default_rng(21); L = plans('/kits/farm/layout.mjs'); Wl = {w['id']: w['sections'] for w in L['WALLS']}; T = L['T']; EV, AP = L['EAVE'], L['APEX']; mats = dict(stone=mat_stone(), mortar=mat_stone('mortar', .4), wood=mat_wood()); leaf = mat_plain('leaf', 'thorn_moss_ground', .12, .35, .002); hay = mat_plain('hay', 'eldergrove_dead_bark', .3, .6, .006)
    Z = courses([-1.0, 0, 3.9, 4.24, 4.99, 6.9, 7.16, 8.8], (.15, .235), 6); warp = Warp(.032, .85, calm=[(arr(x, y, z), arr(a, b, h)) for x, y, z, a, b, h in ((0, 3.65, 1.9, 1.95, .4, 2.0), (0, -3.65, 1.9, 1.95, .4, 2.0), (-6.65, 0, 5.95, .4, .75, 1.))]); cart = [(-1.9, 1.9, 0, 3.9, 'oak')]
    front = Wall('front', (0, 3.65), (1, 0), (0, 1), T, Wl['front'] + [[1.9, 2.62, -1.0, 3.92, []]], cart, corners=(-7, 7)).plan(Z, .16, 1); back = Wall('back', (0, -3.65), (1, 0), (0, -1), T, Wl['back'], cart, corners=(-7, 7)).plan(Z, .18, 2)
    def own(side): return lambda x, k, z: ~(((x > 3.3) & any(a < side * 6.6 < b for a, b in front.occ[k])) | ((x < -3.3) & any(a < side * 6.6 < b for a, b in back.occ[k])))
    west = Wall('west', (-6.65, 0), (0, 1), (-1, 0), T, Wl['west'], [(-.7, .7, 5.0, 6.9)], corners=(-4, 4), abut=(-3.3, 3.3), own=own(-1)).plan(Z, .09, 3); east = Wall('east', (6.65, 0), (0, 1), (1, 0), T, Wl['east'], corners=(-4, 4), abut=(-3.3, 3.3), own=own(1)).plan(Z, .2, 4); W = [front, back, west, east]
    for w in W: w.lod = 2; w.lay(rng, size=(.17, .46), quoin=(.62, .36), depth=(.18, .28), jump=.12, proud=.011, hole=.012)
    paint = painter(dict(room=((-6.32, -3.32), (6.32, 3.32)))); pl = dict(faces=(-1,), where=lambda p: np.maximum(sst(1.75, .0, np.hypot((p[:, 0] - 2.6) / 1.5, (p[:, 2] - 2.6) / 1.6)), .95 * sst(1.6, .0, np.hypot((p[:, 0] + 1.9) / 1.0, (p[:, 2] - 1.8) / .9))))
    hi = []; 
    for w in W: hi += w.high(rng, mats, warp, FLINT, FLINTW, paint, mortar=(.17, .16, .135), dressed=(.255, .235, .188), plaster=pl if w is west else None, round=(.018, .04))
    hi += lintels(W, mats, warp)
    for w, f, st in ((front, 1, [(-6.7, -.1, 4.2, 7), (6.3, -.1, 2.4, 4)]), (west, 1, [(3.2, -.1, 4.6, 6), (-2.6, -.1, 3.6, 5)]), (back, 1, [(-5.4, -.1, 3.6, 5), (4.6, -.1, 1.8, 4)]), (east, 1, [(-3.2, -.1, 3.4, 5)])): hi += ivy(w, st, rng, warp, leaf, None, f, density=1.1)
    near = [w.low() for w in W]; near = [(warp(v), f) for v, f in near + [b for w in W for b in w.lowstones()]]; far = [(warp(v), f) for v, f in [w.low(far=.22) for w in W]]
    n = [0]
    def b(path, w, h, snap=(0, 0), segs=1, farther=True, **k): n[0] += 1; o, l = beam(path, w, h, mats['wood'], seed=n[0] * 1.7, snap=snap, segs=segs, **k); hi.append(o); near.append(l); farther and far.append(l)
    b([(-6.7, 0, AP - .35), (-1.5, 0, AP - .39), (2.5, -.05, AP - .62)], .2, .27, (0, .6), 2); b([(-3.2, 3.6, EV - .04), (-3.2, 0, EV - .12), (-3.2, -3.6, EV - .05)], .26, .3, segs=2); b([(-3.2, 0, EV), (-3.2, 0, AP - .5)], .17, .17, up=(1, 0, 0))                    # ridge, tie beam, king post
    b([(-3.2, 2.3, EV + .1), (-3.2, .15, EV + 1.75)], .11, .14); b([(-3.2, -2.3, EV + .1), (-3.2, -.15, EV + 1.75)], .11, .14)
    for sy in (1, -1): b([(-6.6, sy * 1.85, 6.12), (-3.2, sy * 1.85, 6.06), ((-.2, 1.0)[sy > 0], sy * 1.87, 5.93)], .13, .16, (0, .5), 2)
    ri = 0
    for x in np.arange(-6.0, 2.2, 1.15):
        for sy in (1, -1):
            ri += 1; snapped = h1(ri, 3) < .3; 
            if h1(ri, 4) < .12 or (x > .5 and h1(ri, 5) < .5): continue
            t = .42 + .3 * h1(ri, 6) if snapped else 1; a, e = arr(x, sy * 3.62, EV + .02), arr(x, sy * .06, AP - .3 - max(0, x + 1.5) * .06); e = a + (e - a) * t; m = (a + e) / 2 - arr(0, 0, .05 * h1(ri, 7)); b([a, m, e], .1, .14, (0, .5 if snapped else 0), farther=not snapped)
    b([(1.2, 1.7, .13), (2.6, .4, .11), (3.9, -.9, .16)], .13, .15, (0, .4), farther=False); b([(3.0, -2.2, .12), (4.2, -1.7, .4), (5.2, -1.4, .95)], .12, .14, (.3, 0), farther=False); b([(-.6, -2.0, .14), (1.8, -2.55, .13), (4.0, -2.9, .2)], .17, .2, (0, .4), 2)
    o, l, top = mound((4.3, -.3), (1.9, 2.0), .5, rng, mats['stone'], yaw=.5, paint=paint); hi.append(o); near.append(l); far.append(l); m = 90; a, r = rng.uniform(0, TAU, m), np.sqrt(rng.uniform(0, 1, m)); x, y = 4.3 + 1.8 * r * np.cos(a), -.3 + 1.9 * r * np.sin(a); H = scatter(m, rng, (.06, .19)) * (1.2 - .5 * r[:, None]); o, lo = loose(np.stack([x, y, np.maximum(top(x, y), 0) + H[:, 2] * .3], 1), H, quat(rng, m, .4), rng, mats['stone'], paint, FLINT, FLINTW, .9); hi.append(o); near += [l for l, h in zip(lo, H) if h.max() > .125]
    o, l, _ = mound((-4.9, -1.8), (1.35, 1.15), .72, rng, hay, tint=(.20, .155, .075), yaw=1.1, straw=1); hi.append(o); near.append(l); far.append(l)
    o, lo = strew(W, rng, 46, (.07, .2), paint, mats, warp, skip=lambda x, y: abs(x) < 2.1 and abs(y) > 3 or ((x - 4.3) / 2) ** 2 + ((y + .3) / 2) ** 2 < 1 or (abs(x) < 3 and abs(y) < 3) or ((x + 4.9) / 1.4) ** 2 + ((y + 1.8) / 1.2) ** 2 < 1); hi.append(o); near += lo; o, lo = perch(W, rng, 44, (.09, .18), paint, mats, warp); hi.append(o); near += lo
    o, lo = coping(west, AP, 1.1, rng, mats, warp, paint, hi=3.8); hi.append(o); near += lo; far += lo[::2]
    clean(hi); finish(hi, near, far, 'barn', 2048, .075, ('thorn_rock_mossy', .9), (34, 28, 48, 40), nrm=832)

def windmill():
    rng = np.random.default_rng(37); mats = dict(stone=mat_stone(), mortar=mat_stone('mortar', .4), wood=mat_wood()); leaf = mat_plain('leaf', 'thorn_moss_ground', .12, .35, .002); HT = 11.1; R0 = 3.0; S = TAU * R0; T = .3; rad = lambda z: R0 - .07 * np.maximum(0, z); s0 = -2.35 * R0
    def cyl(q): q = np.asarray(q, float); b = q[..., 0] / R0; r = rad(q[..., 2]) + q[..., 1] - T; return np.stack([r * np.cos(b), r * np.sin(b), q[..., 2]], -1)
    def lean(P): P = P.copy(); k = sst(.5, 4, P[:, 2]) * sst(11.5, 9.5, P[:, 2]); P[:, 2] += .022 * P[:, 0] * k; P[:, 0] -= .07 * np.sin(np.clip(P[:, 2] / 11, 0, 1) * math.pi); return P      # it settled to one side long ago: the courses tip
    op = []; sec = []; x = s0
    for b, zm, w, h in sorted([(math.pi / 2, 1.02, 1.0, 2.04), (math.pi / 2 - 2.1, 4.2, .55, .8), (math.pi / 2 + 2.0 - TAU, 6.9, .55, .8), (math.pi / 2 - .3, 9.3, .55, .75)], key=lambda o: (o[0] * R0 - s0) % S):
        c = s0 + (b * R0 - s0) % S; hw = w / 2 * R0 / rad(zm); a, e = c - hw, c + hw; z0, z1 = zm - h / 2, zm + h / 2; sec += [[x, a, -1.0, HT, []], [a, e, -1.0, max(z0, .02), []], [a, e, z1, HT, []]]; op.append((a, e, max(z0, 0), z1)); x = e
    sec.append([x, s0 + S, -1.0, HT, []]); Z = courses(sorted({-1.0, 0, HT, *[round(v, 3) for o in op for v in o[2:]], *[round(o[3] + .2, 3) for o in op]}), (.17, .27), 5)
    w = Wall('tower', (0, 0), (1, 0), (0, 1), T, sec, op, abut=(s0, s0 + S), faces=(1,), curve=cyl); w.flip = True; n = 26; w.scuts = ([s0 + S * i / n for i in range(1, n)], [s0 + S * i / 20 for i in range(1, 20)]); w.zcuts = ((2.6, 5.4, 8.2), (5.4,)); warp = Warp(.03, .85, lean=lean, calm=[(cyl(np.array([(o[0] + o[1]) / 2, 0, (o[2] + o[3]) / 2])), arr(.6, .6, (o[3] - o[2]) / 2)) for o in op]); w.plan(Z, .0, 1)
    for k in range(len(Z) - 1):      # the rim, a few stones gone
        if Z[k] > HT - .6: w.occ[k] = [[a, b] for a, b in w.occ[k]] if Z[k] < HT - .3 else [[s0, s0 + S * .3], [s0 + S * .36, s0 + S * .62], [s0 + S * .7, s0 + S]]
    w.lay(rng, size=(.22, .56), quoin=(.34, .24), depth=(.2, .28), jump=.15, hole=.008, proud=.013); paint = painter({}); hi = w.high(rng, mats, warp, paint=paint, dressed=(.235, .21, .165)); near = [w.low()] + w.lowstones(); far = [w.low(far=.05)]
    hi += ivy(w, [(-math.pi / 2 * R0 + .3 + S, -.1, 5.2, 7), (.4, -.1, 3.4, 5), (2.75 * R0, -.1, 2.6, 4)], rng, warp, leaf, None, 1, density=1.15)
    near, far = [(warp(v), f) for v, f in near], [(warp(v), f) for v, f in far]; m = [0]
    def b(path, wd, h, snap=(0, 0), segs=1, farther=True, lowtoo=True, **k): m[0] += 1; o, l = beam(path, wd, h, mats['wood'], seed=m[0] * 1.7, snap=snap, segs=segs, **k); hi.append(o); lowtoo and near.append(l); farther and lowtoo and far.append(l)
    # the door: old planks, a little open; the dark behind the windows
    a, e, z0, z1 = op[[i for i, o in enumerate(op) if o[2] < .1][0]]; ang = math.pi / 2; hinge = arr(-.47, 2.72, 0); d = arr(math.cos(-.32), math.sin(-.32), 0)
    for i in range(5): p = hinge + d * (.1 + .19 * i); b([p + arr(0, 0, .04 + .03 * h1(i, 1)), p + arr(0, 0, 1.95 - .05 * h1(i, 2))], .18, .045, segs=1, farther=False, lowtoo=False, up=tuple(np.cross(d, (0, 0, 1))), tint=(.16, .125, .09))
    nn = arr(-d[1], d[0], 0); nn = nn if nn[1] > 0 else -nn
    for z in (.42, 1.6): b([hinge + d * .02 + nn * .045 + arr(0, 0, z), hinge + d * .94 + nn * .045 + arr(0, 0, z)], .035, .14, farther=False, lowtoo=False, tint=(.13, .1, .075))
    q0, q1 = hinge + nn * .03, hinge + d * .96 + nn * .03; door = (np.array([q0, q1, q1 + arr(0, 0, 1.96), q0 + arr(0, 0, 1.96), q0 - nn * .06, q1 - nn * .06, q1 - nn * .06 + arr(0, 0, 1.96), q0 - nn * .06 + arr(0, 0, 1.96)]), [(1, 0, 3, 2), (5, 1, 2, 6), (3, 7, 6, 2)]); near.append(door)
    dark = bk.Mat('dark'); dark = dark.done((.006, .006, .008))
    for a, e, z0, z1 in op: V = cyl(np.array([(a - .1, -T - .02, z0 - .1), (e + .1, -T - .02, z0 - .1), (e + .1, -T - .02, z1 + .1), (a - .1, -T - .02, z1 + .1)])); V = warp(V); hi.append(bk.obj(V, [(0, 1, 2, 3)], mat=dark)); near.append((V, [(0, 1, 2, 3)])); far.append((V, [(0, 1, 2, 3)]))
    # inside the rim: a floor of old boards
    zf = HT - .55
    for i in range(12): y = -1.9 + i * .33; L = math.sqrt(max(.1, 2.12 ** 2 - y * y)); b([(-L, y, zf), (0, y, zf - .02), (L, y, zf)], .31, .05, farther=False, lowtoo=False)
    disc = (np.array([(2.1 * math.cos(t), 2.1 * math.sin(t), zf + .02) for t in np.arange(12) / 12 * TAU]), [tuple(range(12))]); near.append(disc); far.append(disc); V = np.array([(2.0 * math.cos(t), 2.0 * math.sin(t), z) for z in (zf - .05, HT) for t in np.arange(16) / 16 * TAU]); inner = (V, [(j, 16 + j, 16 + (j + 1) % 16, (j + 1) % 16) for j in range(16)]); near.append(inner); Vh = np.array([(2.0 * math.cos(t), 2.0 * math.sin(t), z) for z in (zf - .05, HT) for t in np.arange(64) / 64 * TAU]); hi.append(mesh(Vh, np.array([(j, 64 + j, 64 + (j + 1) % 64, (j + 1) % 64) for j in range(64)]), mats['mortar'], (.14, .13, .11), Vh, (.2, 1, 0)))
    # what is left of the cap: its ring beam, bent ribs to a ridge, and the shingles still holding on the lee side
    RB = 2.28; H1 = 2.15; prof = lambda t: (RB * math.cos(t * 1.5) ** .75, HT + .18 + H1 * math.sin(t * 1.5) ** .9)
    for i in range(10): t0, t1 = i / 10 * TAU, (i + 1) / 10 * TAU; b([(RB * math.cos(t0), RB * math.sin(t0), HT + .1), (RB * math.cos(t1), RB * math.sin(t1), HT + .1)], .18, .2, moss=.5)
    here = lambda an: math.cos(an + 1.25) > -.25      # where the skin still stands: the back
    for i in range(10):
        t = i / 10 * TAU + .1; ok = here(t); e = 1.0 if ok else (.45, .62, .3)[i % 3]; P = [prof(q) for q in np.linspace(0, e, 7)]
        if i in (1, 3): continue
        b([(r * math.cos(t), r * math.sin(t), z) for r, z in P], .09, .12, (0, .35 if not ok else 0), 4 if ok else 2, farther=ok, up=(math.cos(t), math.sin(t), .3))
    LP = 0; ts = np.linspace(0, 1, 60); pr = np.array([prof(t) for t in ts]); dl = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(pr, axis=0), axis=1))]); LP = dl[-1]
    def skin(q): q = np.asarray(q, float); z = np.clip(q[..., 2], 0, LP); r, zz = np.interp(z, dl, pr[:, 0]), np.interp(z, dl, pr[:, 1]); dr, dz = np.gradient(pr[:, 0], dl), np.gradient(pr[:, 1], dl); nr, nzz = np.interp(z, dl, dz), -np.interp(z, dl, dr); a = q[..., 0] / RB; o = q[..., 1] + .11; return np.stack([(r + nr * o) * np.cos(a), (r + nr * o) * np.sin(a), zz + nzz * o], -1)
    c = Wall('cap', (0, 0), (1, 0), (0, 1), .025, [[-1.25 * RB - 4.2, -1.25 * RB + 4.2, 0, LP - .05, []]], curve=skin); c.flip = True; edge = lambda z: (3.75 + .4 * np.sin(z * 4.1), 3.9 - .9 * sst(.9, .1, z) + .35 * np.sin(z * 3.3 + 2)); off = lambda x: x + 1.25 * RB
    c.own = lambda x, k, z: (off(x) > -edge(z)[0]) & (off(x) < edge(z)[1]) & ~((np.abs(off(x) - 1.2) < .33) & (abs(z - 1.2) < .35)) & ~((np.abs(off(x) + 2.1) < .3) & (z < .5)); c.plan(courses([0, LP - .05], (.32, .40), 3), 0, 2); c.scuts = (list(np.arange(-7, 2, .72)), list(np.arange(-7, 2, 1.4))); c.zcuts = ((.5, 1.0, 1.5, 2.0, 2.45), (.9, 1.9))
    hi.append(tiles(c, rng, mats['wood'], lambda x, z, k, r: c.own(np.array([x]), k, z)[0] and r.random() > .05, row=.17, size=(.10, .2), th=.008, pal=np.array([(.19, .17, .145), (.15, .13, .105), (.22, .205, .18), (.13, .115, .10)]), moss=.15, slip=.08)); near.append(c.low()); far.append(c.low(far=.3))
    # the windshaft, the stock and the sails: just where they always stood
    hub = arr(0, 3.2, 10.6); sa, sb = arr(math.cos(.5), 0, math.sin(.5)), arr(-math.sin(.5), 0, math.cos(.5)); b([(0, .4, 10.95), (0, 1.9, 10.75), hub + arr(0, .22, -.02)], .40, .40, segs=2); b([hub - sa * 5.4, hub, hub + sa * 6.2], .22, .27, (.5, .2), 3, up=(0, 1, 0)); b([hub - sb * .75, hub + sb * .75], .2, .24, up=(0, 1, 0), farther=False)
    def sail(dr, ln, broken, seed):
        for k in range(2, int(ln / .5) + 1):
            if (broken and h1(k, seed) < .3) or h1(k, seed + 1) < .13: continue
            c = hub + sa * dr * k * .5; sh = h1(k, seed + 5) < .25; b([c - sb * dr * .12, c + sb * .85 * dr + arr(0, .02, 0), c + sb * dr * (1.0 if sh else 1.74) + arr(0, .05, 0)], .055, .075, (0, .2 if sh else 0), up=(0, 1, 0), farther=k % 2 == 0, moss=0)
        for t in ((1.7, .95) if not broken else (.95,)): b([hub + sa * dr * 1.0 + sb * t * dr + arr(0, .06, 0), hub + sa * dr * ln * .55 + sb * t * dr + arr(0, .07, 0), hub + sa * dr * (ln if not broken else ln * .8) + sb * t * dr + arr(0, .05, 0)], .06, .07, (0, .4), 2, up=(0, 1, 0), farther=t > 1, moss=0)
    sail(1, 6.0, False, 1); sail(-1, 3.4, True, 2)
    b([(1.5, 4.3, .14), (3.5, 5.0, .16), (5.6, 5.3, .2)], .2, .22, (.4, .3), 2)
    for k in range(5): x, y = 2.4 + k * .6, 4.0 + k * .15; b([(x, y + .8, .07), (x + .1, y + .1, .09), (x + .3, y - .6, .06)], .055, .06, farther=False)
    o, l, top = mound((-3.1, -1.6), (1.3, .95), .28, rng, mats['stone'], yaw=-.6, paint=paint); hi.append(o); near.append(l); n = 34; a, r = rng.uniform(0, TAU, n), np.sqrt(rng.uniform(0, 1, n)); x, y = -3.2 + 1.25 * r * np.cos(a), -1.7 + .95 * r * np.sin(a); H = scatter(n, rng, (.09, .24)); C = np.stack([x, y, np.maximum(top(x, y), 0) + H[:, 2] * .35], 1); ok = np.hypot(x, y) > 3.1; o, lo = loose(C[ok], H[ok], quat(rng, int(ok.sum()), .35), rng, mats['stone'], paint); hi.append(o); near += lo
    n = 18; a = rng.uniform(0, TAU, n); r = 3.2 + rng.gamma(1.4, .25, n); H = scatter(n, rng, (.08, .2)); C = np.stack([r * np.cos(a), r * np.sin(a), H[:, 2] * .4], 1); ok = np.abs(((a - math.pi / 2 + math.pi) % TAU) - math.pi) > .35; o, lo = loose(C[ok], H[ok], quat(rng, int(ok.sum()), .3), rng, mats['stone'], paint); hi.append(o); near += lo
    clean(hi); finish(hi, near, far, 'windmill', 2048, .075, ('thorn_rock_mossy', 1.0), (39, 33, 55, 45), nrm=896)

import faulthandler; faulthandler.dump_traceback_later(300, repeat=True)
bk.start(7); globals()[PIECE]()
