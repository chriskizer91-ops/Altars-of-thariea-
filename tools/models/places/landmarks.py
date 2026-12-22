"""landmarks: the named places' baked pieces: the Red Mesas' sun temple and cliff dwelling, the Stormwall lighthouse (Hearthstone Keep's whole tower).
   python places/landmarks.py suntemple|cliffdwelling|tower [--preview]        writes /home/claude/work/h/landmarks/kits/<name>.baked.js
Same frame, size, footprint and openings as Eleven Altars' pieces (kits/bake/pieces, heartisle/bake/pieces). Blender: x = game x, y = -game z, z = up."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import bakekit as bk, sculptkit as sk, math, numpy as np, bpy
from mathutils import Matrix, Vector, Euler
F = np.float32; pi = math.pi; TAU = 2 * pi; P = bk.PREVIEW; OUT = '/home/claude/work/h/landmarks/kits/'
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, F) - a) / (b - a), 0, 1))
def fb(p, size, seed=0, o=4): p = np.asarray(p, F); return sk.fbm((p.reshape(-1, 3) / size + seed * 7.31).astype(F), 1.0, o, 0).reshape(p.shape[:-1])
def cl(p, size, seed=0): p = np.asarray(p, F); a, b, c = sk.cells(p.reshape(-1, 3) / size, 1.0, seed); s = p.shape[:-1]; return a.reshape(s), b.reshape(s), c.reshape(s)
def surf(Q, mat, closed=False, flip=False, name='s'):
    "a sheet from a grid of points [i, j, 3]; closed: the j way round meets itself"
    n, m = Q.shape[:2]; i, j = np.meshgrid(np.arange(n - 1), np.arange(m if closed else m - 1), indexing='ij'); j2 = (j + 1) % m; f = np.stack([i * m + j, i * m + j2, (i + 1) * m + j2, (i + 1) * m + j], -1).reshape(-1, 4); f = f[:, ::-1] if flip else f; return bk.grid(Q.reshape(-1, 3), f, name, mat)
class Low:
    "the light model: flat faces laid by hand"
    def __init__(s): s.v = []; s.f = []
    def add(s, v, f): b = len(s.v); s.v += [tuple(map(float, p)) for p in v]; s.f += [tuple(b + i for i in q) for q in f]
    def grid(s, Q, closed=False, flip=False): n, m = Q.shape[:2]; f = [(i * m + j, i * m + (j + 1) % m, (i + 1) * m + (j + 1) % m, (i + 1) * m + j) for i in range(n - 1) for j in range(m if closed else m - 1)]; s.add(Q.reshape(-1, 3), [q[::-1] for q in f] if flip else f)
    def box(s, size, M, faces='xXyYZ'):
        w, d, h = [q / 2 for q in size]; c = [M @ Vector((x * w, y * d, z * h)) for z in (-1, 1) for y in (-1, 1) for x in (-1, 1)]; F_ = {'z': (0, 2, 3, 1), 'Z': (4, 5, 7, 6), 'y': (0, 1, 5, 4), 'Y': (2, 6, 7, 3), 'x': (0, 4, 6, 2), 'X': (1, 3, 7, 5)}; s.add(c, [F_[k] for k in faces])
    def done(s, name): return bk.obj(s.v, s.f, name, smooth=False)
def place(at, yaw=0, tilt=(0, 0)): return Matrix.Translation(at) @ Matrix.Rotation(yaw, 4, 'Z') @ Euler((tilt[0], tilt[1], 0)).to_matrix().to_4x4()
def blk(size, M, mat, sub=.03, bevel=.04, rough=((.7, .05, 'fbm'), (.3, .022, 'chip'), (.09, .008, 'fbm')), cuts=()):
    o = bk.box(size, bevel=bevel, mat=mat); sub = sub * (1.6 if P else 1.3); bk.remesh(o, sub)
    if rough: bk.rough(o, *rough)
    o.matrix_world = M; return o

def upw(m, a, b, breakup, size=.8): z = m.N('ShaderNodeSeparateXYZ'); m.put(z.inputs[0], m.geo.outputs['Normal']); return m.step(m.math('ADD', z.outputs[2], m.math('MULTIPLY', m.math('SUBTRACT', wnoise(m, size), .5), breakup * 4)), a, b)
def merge(hi):
    "one object a material (the baker asks every object about every dot of the picture, so hundreds are very slow); each stone keeps its own number in 'rn'"
    G = {}; g = np.random.default_rng(77)
    for o in hi:
        n = len(o.data.vertices); a = o.data.attributes.new('rn', 'FLOAT_COLOR', 'POINT'); c = np.ones((n, 4), F); c[:, :3] = g.random(3); a.data.foreach_set('color', c.ravel()); bk.bake_transform(o); G.setdefault(o.data.materials[0].name, []).append(o)
    return [bk.join(v, k) if len(v) > 1 else v[0] for k, v in G.items()]
def rn(m):
    "a stone's own number, and its own place on the photos"
    a = m.attr('rn'); x = m.N('ShaderNodeSeparateColor'); m.put(x.inputs[0], a); v = m.t.nodes.new('ShaderNodeVectorMath'); v.operation = 'MULTIPLY_ADD'; m.put(v.inputs[0], a); v.inputs[1].default_value = (31, 47, 23); m.put(v.inputs[2], m.geo.outputs['Position']); return x.outputs[0], v.outputs[0]
# ---------------------------------------------------------------- sandstone
def sandstone(name, base, dark, pale, sand, grain='map_mesa', beds=.35, varnish=.5, sandy=(.72, .95), soot=None, pat=(.60, .72), bnd=(.38, .62)):
    m = bk.Mat(name); R_, P_ = rn(m); g = m.grey(m.photo(grain, 1.3, at=P_, random=False)); g2 = m.grey(m.photo('shared_rock_cliff', .9, at=P_, random=False)); lum = m.math('MULTIPLY', m.N('ShaderNodeRGBToBW', Color=g).outputs[0], 7.5); lum2 = m.math('MULTIPLY', m.N('ShaderNodeRGBToBW', Color=g2).outputs[0], 9.0)
    v = m.math('ADD', m.math('MULTIPLY', lum, .5), m.math('MULTIPLY', lum2, .5)); v = m.math('ADD', .70, m.math('MULTIPLY', v, .32), clamp=False)
    mp = m.N('ShaderNodeMapping'); m.put(mp.inputs['Vector'], m.geo.outputs['Position']); mp.inputs['Scale'].default_value = (.12, .12, 1 / beds); n = m.N('ShaderNodeTexNoise', Vector=mp.outputs[0], Detail=6.0, Roughness=.62); b = m.step(n.outputs[0], *bnd)
    c = m.mix(dark, base, b); c = m.mix(c, pale, m.step(n.outputs[0], *pat)); c = m.mix(c, m.hue(c, .5, 1.0, 1.16), R_)
    mp2 = m.N('ShaderNodeMapping'); m.put(mp2.inputs['Vector'], m.geo.outputs['Position']); mp2.inputs['Scale'].default_value = (1.6, 1.6, .16); n2 = m.N('ShaderNodeTexNoise', Vector=mp2.outputs[0], Detail=5.0); st = m.step(n2.outputs[0], .52, .72); up = upw(m, .3, .8, .1); c = m.mix(c, m.mul(c, (.36, .29, .27)), m.math('MULTIPLY', m.math('MULTIPLY', st, varnish), m.math('SUBTRACT', 1.0, up)))
    vv = m.N('ShaderNodeCombineColor'); [m.put(vv.inputs[i], v) for i in range(3)]; c = m.mul(c, vv.outputs[0]); c = m.mix(c, m.mul(c, (1.35, 1.32, 1.28)), m.math('MULTIPLY', m.edge(.52, .60), .6)); c = m.mix(c, m.mul(c, (.5, .45, .42)), m.math('MULTIPLY', m.edge(.48, .40), .7))
    if soot: c = m.mix(c, (.018, .013, .011), soot(m))
    s = upw(m, *sandy, .25, .8); c = m.mix(c, m.mul(sand, vv.outputs[0]), m.math('MULTIPLY', s, .85)); return m, m.done(c, mask=m.math('MULTIPLY', s, .3), height=lum2, bump=.004)

def suntemple():
    bk.start(9); R = np.random.default_rng(5); SAND = (.29, .145, .07)
    m, stone = sandstone('stone', (.285, .138, .068), (.175, .070, .032), (.37, .22, .125), SAND); _, slab = sandstone('slab', (.295, .152, .080), (.20, .090, .043), (.36, .22, .13), SAND, sandy=(.80, 1.1))
    hi, low = [], Low(); Y = lambda gz: -gz
    # ---- the platform: three steps of long worn blocks and a paved top (4 cm over the ground the witches walk on)
    lev = [(10.6, .59, 1.45), (9.2, 1.14, 1.45), (7.9, 1.64, 1.5)]
    for li, (a, top, dep) in enumerate(lev):
        for side in range(4):
            T = Matrix.Rotation(side * pi / 2, 4, 'Z'); x = -a + (0 if side % 2 else .0); xs = [x]
            while xs[-1] < a - .9: xs.append(min(a, xs[-1] + R.uniform(1.15, 2.1)))
            if a - xs[-1] > .02: xs[-1] = a
            for k in range(len(xs) - 1):
                x0, x1 = xs[k], xs[k + 1]; w = x1 - x0; end = k in (0, len(xs) - 2)
                if end and k and li < 3: x1 -= 0; 
                h = .62; sink = R.uniform(0, .022) + (R.uniform(.02, .05) if R.random() < .16 else 0); tilt = (R.normal(0, .008), R.normal(0, .006)); M = T @ place(((x0 + x1) / 2, -a + dep / 2 + R.uniform(-.02, .02), top - h / 2 - sink), R.normal(0, .006), tilt)
                hi.append(blk((w - .03, dep, h), M, stone, .035, .06, ((.9, .06, 'fbm'), (.35, .04, 'chip'), (.12, .012, 'ridge'))))
        for side in range(4):       # (the light model: one long face and one long tread a side; the ground hides the rest)
            T = Matrix.Rotation(side * pi / 2, 4, 'Z'); q = lambda *p: tuple(T @ Vector(p)); inn = a - dep if li < 2 else 2.3; e = np.linspace(-1, 1, 4)
            for u0, u1 in zip(e[:-1], e[1:]): low.add([q(u0 * a, -a, top - .62), q(u1 * a, -a, top - .62), q(u1 * a, -a, top - .02), q(u0 * a, -a, top - .02), q(u1 * inn, -inn, top - .02), q(u0 * inn, -inn, top - .02)], [(0, 1, 2, 3), (3, 2, 4, 5)])
    g = 7.9 - 1.42; xs = np.linspace(-g, g, 10); ys = np.linspace(-g, g, 10)
    for i in range(9):
        for j in range(9):
            cx, cy = (xs[i] + xs[i + 1]) / 2, (ys[j] + ys[j + 1]) / 2
            if max(abs(cx), abs(cy)) < 1.6: continue
            M = place((cx, cy, 1.64 - .13 - R.uniform(0, .022)), R.normal(0, .006), (R.normal(0, .007), R.normal(0, .007))); s = xs[1] - xs[0]; hi.append(blk((s - .035, s - .035, .26), M, slab, .035, .03, ((.8, .022, 'fbm'), (.4, .010, 'chip'), (.12, .008, 'ridge'))))
    # ---- the columns
    def shaft(h, full, seed, r0=.62, z0=0.0, lowseg=22, rows=None):
        n = 256 if P else 336; k = max(8, int((h) / (.03 if P else .022))); th = np.arange(n) / n * TAU; z = np.linspace(0, 1, k)[:, None]; g = np.random.default_rng(seed); top = np.full(n, h) if full else h - (.25 + .55 * (0.5 + .5 * np.sin(th * 1.0 + seed)) + .16 * np.sin(th * 3 + seed * 2)) * min(1, h / 2.2); Z = z * top[None]; t = Z / 7.2
        # drums: each a little turned and shifted
        nd = max(1, round(h / 1.18)); jo = np.cumsum(g.uniform(.85, 1.2, nd)); jo = jo / jo[-1] * h; di = np.clip(np.searchsorted(jo, Z.ravel()).reshape(Z.shape), 0, nd - 1); tw = g.normal(0, .035, nd)[di]; ox = g.normal(0, .012, nd)[di]; oy = g.normal(0, .012, nd)[di]
        A = th[None] + tw; u = (A / TAU * 16) % 1; r = r0 - .055 * t - .02 * t * t + 0 * A; Q = np.stack([np.cos(A) * r, np.sin(A) * r, Z], -1).astype(F); q = Q + (seed * 3.1, 0, 0)
        wear = np.clip(fb(q, 1.1, 3) * 1.6 + .25, 0, 1); fl = np.sqrt(np.clip(1 - ((u - .5) / .43) ** 2, 0, 1)); r = r - .058 * fl * (1 - .55 * wear) - .022 * wear
        dj = np.min(np.abs(Z[..., None] - np.concatenate([[-9], jo[:-1]])), -1) if nd > 1 else np.full(Z.shape, 9.0); r = r - .022 * sm(.022, .004, dj); chip = sm(.12, .5, fb(q, .28, 5)); r = r - .075 * chip * sm(.16, .0, dj)
        c1, c2, _ = cl(q, .55, 2); r = r - .07 * sm(.25, .55, fb(q, .8, 7)) * (.4 + .6 * sm(0, .25, c2 - c1)); beds = np.sin(Z * 21 + 3 * fb(q, 2.0, 9)) * .5 + .5; r = r - .016 * beds * sm(.2, .8, fb(q * (1, 1, .3), 1.4, 11) + .5); r = r - .05 * sm(.9, .1, Z) * (.4 + .6 * np.clip(fb(q, .5, 13) + .5, 0, 1)); r = r + .006 * fb(q, .06, 15)
        Q = np.stack([np.cos(A) * r + ox, np.sin(A) * r + oy, Z], -1).astype(F); S = [surf(Q, stone, True)]
        for end in (0, 1):      # the ends
            E = Q[-1 if end else 0]; q_ = np.linspace(1, 0.002, 40)[:, None, None]; c = E.mean(0); D = c + (E - c) * q_; D[..., 2] = c[2] + (E[:, 2] - c[2]) * q_[..., 0] ** 1.4; D[..., 2] += (0 if full and end else (.10 if end else .02)) * fb(D + seed, .3, 17) * sm(1, .85, q_[..., 0]); S.append(surf(D.astype(F), stone, True, flip=not end))
        lr = rows or max(2, int(h / 1.2) + 1); lz = np.linspace(0, 1, lr)[:, None]; la = np.arange(lowseg) / lowseg * TAU; lt = np.interp(la, np.append(th, TAU), np.append(top, top[0])); lZ = lz * lt[None]; rr = r0 - .055 * lZ / 7.2 - .02 * (lZ / 7.2) ** 2 - .028; rr = rr - .03 * sm(.9, .1, lZ); L = np.stack([np.cos(la)[None] * rr, np.sin(la)[None] * rr, lZ], -1); cap = L[-1]; c = cap.mean(0); return S, L, c
    HS = [7.2, 1.99, 1.73, 7.2, 4.17, 7.2, 4.08, 3.16, 7.2, 4.17]
    def column(M, h, full, seed, ends=(1,), **k):
        S, L, c = shaft(h, full, seed, **k); [setattr(o, 'matrix_world', M) for o in S]; hi.extend(S); X = np.array([[tuple(M @ Vector(p)) for p in row] for row in L.tolist()]); low.grid(X, True)
        for e in ends: ring = X[-1 if e else 0]; n = len(ring); b = M @ Vector(c if e else (0, 0, 0)); low.add([*map(tuple, ring), tuple(b)], [(i, (i + 1) % n, n) if e else ((i + 1) % n, i, n) for i in range(n)])
    for i in range(10):
        a = i / 10 * TAU + .31; x, y = math.cos(a) * 6.4, Y(math.sin(a) * 6.4)
        if i == 6: continue
        full = i in (0, 3, 5, 8); h = HS[i]; g = np.random.default_rng(i + 40); lean = (g.normal(0, .008), g.normal(0, .008)); M = place((x, y, 1.6), g.uniform(0, 6), lean); column(M, h, full, 50 + i, ends=() if full else (1,))
        # its foot: a worn round moulding on a square plinth
        n = 200; th = np.arange(n) / n * TAU; pr = np.array([(.60, .34), (.66, .33), (.72, .29), (.75, .23), (.74, .17), (.71, .13), (.70, .08)]); s = np.linspace(0, 6, 40); pr = np.stack([np.interp(s, range(7), pr[:, k]) for k in (0, 1)], 1); Q = np.stack([pr[:, :1] * np.cos(th), pr[:, :1] * np.sin(th), np.repeat(pr[:, 1:], n, 1)], -1).astype(F); d = .035 * fb(Q + i, .3, 3) - .06 * sm(.1, .5, fb(Q + i, .45, 5)); Q[..., 0] += np.cos(th) * d; Q[..., 1] += np.sin(th) * d; o = surf(Q, stone, True, flip=True); o.matrix_world = place((x, y, 1.6)); hi.append(o)
        la = np.arange(16) / 16 * TAU; Lq = np.array([[(x + r * math.cos(t), y + r * math.sin(t), 1.6 + z) for t in la] for r, z in ((.72, .07), (.745, .22), (.585, .335))]); low.grid(Lq, True)
        M2 = place((x, y, 1.62), -a, (0, 0)); hi.append(blk((1.52, 1.52, .16), M2, stone, .03, .03, ((.5, .03, 'fbm'), (.25, .02, 'chip')))); low.box((1.52, 1.52, .16), M2, 'xXyYZ')
        if full:
            zt = 1.6 + h; ML = place((x, y, 1.6), 0, lean); pr = [(.565, h - .12), (.60, h - .10), (.60, h - .05), (.575, h - .03), (.60, h + .02), (.70, h + .10), (.80, h + .19), (.86, h + .27)]; s = np.linspace(0, 7, 60); pq = np.stack([np.interp(s, range(8), [p[k] for p in pr]) for k in (0, 1)], 1)
            Q = np.stack([pq[:, :1] * np.cos(th), pq[:, :1] * np.sin(th), np.repeat(pq[:, 1:], n, 1)], -1).astype(F); leaf = np.abs(((th / TAU * 16) % 1) - .5) * 2; Q[..., :2] *= (1 - .06 * sm(.55, 1, leaf)[None] * sm(h, h + .1, Q[..., 2]))[..., None]; Q[..., :2] *= (1 - .05 * sm(.05, .4, fb(Q + i, .4, 7)))[..., None]; o = surf(Q, stone, True); o.matrix_world = ML; hi.append(o)
            low.grid(np.array([[tuple(ML @ Vector((r * math.cos(t), r * math.sin(t), z))) for t in la] for r, z in ((.60, h - .09), (.60, h + .02), (.85, h + .27))]), True)
            M3 = ML @ place((0, 0, h + .41), -a + pi / 2 * 0); hi.append(blk((1.86, 1.86, .28), M3, stone, .028, .035, ((.6, .035, 'fbm'), (.3, .035, 'chip'), (.1, .01, 'fbm')))); low.box((1.86, 1.86, .28), M3, 'xXyYZz')
    # ---- the fallen column's drums, rolled apart
    a = 6 / 10 * TAU + .31; x0, z0 = math.cos(a) * 6.4, math.sin(a) * 6.4; dx, dz = -math.sin(a), math.cos(a)
    for k in range(4):
        t = k * 1.35 + .8 + .08 * k % .15; x, z = x0 + dx * t + .1 * (k % 2), z0 + dz * t; y = (1.62, 1.16, .62, .60)[k]; D = Vector((dx, -dz, 0)); ax = D.to_track_quat('Z', 'Y').to_matrix().to_4x4(); M = Matrix.Translation(Vector((x, Y(z), y + .56)) - D * .55) @ ax @ Matrix.Rotation(k * 1.3, 4, 'Z'); column(M, 1.1, True, 80 + k, ends=(0, 1), rows=2)
    # ---- fallen lintels, their faces cut in three long bands
    for i, (gx, gz, yaw, y) in enumerate([(3.0, -6.9, .4, 1.64), (-5.8, 3.6, 1.2, 1.64), (7.4, 1.0, -.6, 1.64)]):
        if i == 2: gx = 8.6; y = 1.16
        M = place((gx, Y(gz), y + .30), -yaw + 0, (.06 * (i - 1) + .05, .05 * (i - 1))); L = 3.7
        for zz, hh, dd in ((-.27, .26, .92), (0, .26, .97), (.28, .28, 1.04)): hi.append(blk((L, dd, hh), M @ Matrix.Translation((0, 0, zz)), stone, .03, .02, ((.8, .05, 'fbm'), (.35, .035, 'chip'), (.1, .008, 'fbm'))))
        low.box((L, .98, .82), M, 'xXyYZ')
    # ---- the sun disc: bronze, twelve points, its rays and rings still plain to read, gone green in the hollows
    b = bk.Mat('bronze'); gr = b.grey(b.photo('shared_rock_cliff', .7, at=b.geo.outputs['Position'], random=False)); l = b.math('MULTIPLY', b.N('ShaderNodeRGBToBW', Color=gr).outputs[0], 8.0); hollow = b.attr('hol'); hv = b.N('ShaderNodeRGBToBW', Color=hollow).outputs[0]; gn = b.math('ADD', b.math('MULTIPLY', hv, .9), b.math('MULTIPLY', b.math('SUBTRACT', wnoise(b, .5, 6), .5), 1.7)); gn = b.step(gn, .42, 1.0)
    c = b.mix((.50, .275, .10), (.28, .145, .055), b.step(wnoise(b, .35, 3), .35, .7)); c = b.mix(c, (.15, .30, .225), b.math('MULTIPLY', gn, .8)); run = b.step(wnoise(b, .12, 7, 5), .55, .75); c = b.mix(c, (.17, .33, .255), b.math('MULTIPLY', gn, b.math('MULTIPLY', run, .6))); c = b.mix(c, (.62, .39, .16), b.math('MULTIPLY', b.edge(.51, .57), .8)); vv = b.N('ShaderNodeCombineColor'); lv = b.math('ADD', .55, b.math('MULTIPLY', l, .45)); [b.put(vv.inputs[i], lv) for i in range(3)]; bronze = b.done(b.mul(c, vv.outputs[0]), height=l, bump=.004)
    ca = 1 / 10 * TAU + .31; ax = Vector((-math.cos(ca), math.sin(ca), .30)).normalized(); at = Vector((math.cos(ca) * 6.4 * .78, Y(math.sin(ca) * 6.4 * .78), 3.72)); Zup = Vector((0, 0, 1)); e1 = Zup.cross(ax).normalized(); e2 = ax.cross(e1); MD = Matrix.Translation(at) @ Matrix((e1, e2, ax)).transposed().to_4x4()
    n, k = (900, 260) if P else (1400, 380); th = np.arange(n) / n * TAU; q = np.linspace(.0015, 1, k)[:, None]; rim = 2.16 + .34 * np.clip(np.cos(th * 12), 0, 1) ** 5; r = q * rim; S_ = th / TAU * 12; u = np.abs((S_ % 1) - .5) * 2; u2 = np.abs(((S_ + .5) % 1) - .5) * 2      # u = 1 on the axis of a point, u2 = 1 between
    def relief(r):
        h = .16 * np.sqrt(np.clip(1 - (r / .50) ** 2, 0, 1)); ring = lambda c, w, a: a * np.sqrt(np.clip(1 - ((r - c) / w) ** 2, 0, 1)); h = h + ring(.60, .055, .05) + ring(1.52, .06, .055) + ring(1.98, .075, .06)
        w1 = .62 * (1.40 - r) / .72; long_ = np.clip((u - (1 - w1)) / np.maximum(w1, 1e-3), 0, 1) * (r > .68) * (r < 1.40); wv = u2 + .22 * np.sin((r - .7) * 11) * np.sign((S_ % 1) - .5) * 0; w2 = .34 * (1.24 - r) / .54; short = np.clip((wv - (1 - w2)) / np.maximum(w2, 1e-3), 0, 1) * (r > .70) * (r < 1.24); h = h + .075 * np.minimum(1, long_ * 1.3) ** .8 * sm(.68, .74, r) + .05 * short ** .8 * sm(.70, .76, r)
        bd = np.hypot((r - 1.75), r * (((S_ * 4) % 1) - .5) / 48 * TAU); h = h + .05 * np.sqrt(np.clip(1 - (bd / .072) ** 2, 0, 1)); h = h + .06 * sm(2.06, 2.5, r) * np.clip(1 - np.abs(np.sin(th * 6)) * 3.2, 0, 1); return h
    h = relief(r); XY = np.stack([np.cos(th) * r, np.sin(th) * r, 0 * r], -1).astype(F); lo = h - .5 * 0; bend = .07 * fb(XY, 2.2, 3, 2) - .05 * sm(1.4, 2.4, np.cos(th - 2.2) * r); ham = cl(XY, .055, 4)[0]; z = h + bend + .07 - .004 * (1 - np.clip(ham * 1.6, 0, 1)) - .03 * sm(.35, .6, fb(XY, .5, 9)) ; Q = XY.copy(); Q[..., 2] = z; e = Q[-1:].copy(); B = Q.copy(); B[..., 2] = bend - .07; o = surf(np.concatenate([Q, B[::-1]]), bronze, True); hol = np.concatenate([np.clip(1 - h / .035, 0, 1), np.full_like(h, .7)]).astype(F).ravel(); at_ = o.data.attributes.new('hol', 'FLOAT_COLOR', 'POINT'); at_.data.foreach_set('color', np.repeat(hol, 4)); o.matrix_world = MD; hi.append(o)
    la = np.arange(48) / 48 * TAU; lr = 2.16 + .34 * np.clip(np.cos(la * 12), 0, 1) ** 5; ln = [np.stack([np.cos(la) * f, np.sin(la) * f, z_], -1) for f, z_ in ((np.full(48, .02), np.full(48, .21)), (np.full(48, .30), np.full(48, .19)), (np.full(48, .50), np.full(48, .08)), (np.full(48, 1.9), np.full(48, .09)), (lr, np.full(48, .07)), (lr, np.full(48, -.07)), (np.full(48, .02), np.full(48, -.07)))]
    low.grid(np.array([[tuple(MD @ Vector(p)) for p in row] for row in np.array(ln).tolist()]), True)
    # ---- sand blown against the feet of things
    sd = bk.Mat('sand'); sc = sd.grey(sd.photo('map_sand', 1.2, at=sd.geo.outputs['Position'], random=False), .5); s_ = sd.N('ShaderNodeRGBToBW', Color=sc).outputs[0]; v3 = sd.N('ShaderNodeCombineColor'); [sd.put(v3.inputs[i], sd.math('ADD', .55, sd.math('MULTIPLY', s_, 1.0))) for i in range(3)]; sand = sd.done(sd.mul(SAND, v3.outputs[0]), mask=.3, height=s_, bump=.01)
    for i in range(10):
        if i == 6: continue
        a = i / 10 * TAU + .31; x, y = math.cos(a) * 6.4, Y(math.sin(a) * 6.4); g = np.random.default_rng(i + 7); rr = g.uniform(1.0, 1.5); wd = 2.4 + g.normal(0, .3); n = 96; th = np.arange(n) / n * TAU; q = np.linspace(0, 1, 30)[:, None]; k_ = .45 + .55 * np.cos(th - wd) ** 2 * (np.cos(th - wd) > 0) + .1 * np.sin(th * 3); r = q * rr * (.75 + .5 * k_); H = .30 * k_ * (1 - q) ** 1.7 - .03 * q; Q = np.stack([np.cos(th) * r, np.sin(th) * r, 0 * r + H], -1).astype(F); Q[..., 2] += .012 * np.sin((Q[..., 0] * .5 + Q[..., 1]) * 40) * (1 - q) * q * 2; o = surf(Q, sand, True); o.matrix_world = place((x, y, 1.635)); hi.append(o)
        j = np.arange(12) * 8; low.grid(np.array([[(x + Q[c, t, 0], y + Q[c, t, 1], 1.635 + Q[c, t, 2] + (.01 if c < 29 else -.02)) for t in j] for c in (29, 14, 4)]), True, flip=True)
    near = low.done('near'); bk.log('light', sum(len(p.vertices) - 2 for p in near.data.polygons)); return hi, near

# ---------------------------------------------------------------- walls of real stones, on a grid of points
def blocks(X, Y, W, edges, ws, seed):
    "courses between the heights `edges`, each cut in blocks `ws` wide, going round and meeting after W metres: distance to the block's edge, its number, place in it"
    g = np.random.default_rng(seed); X = np.asarray(X) % W; k = np.clip(np.searchsorted(edges, Y.ravel(), 'right').reshape(Y.shape) - 1, 0, len(edges) - 2); D = np.full(X.shape, 9.0, F); ID = np.zeros(X.shape, int); U = np.zeros(X.shape, F); V = np.zeros(X.shape, F); n0 = 0; last = []
    for c in range(len(edges) - 1):
        h = edges[c + 1] - edges[c]
        for _ in range(30):
            w = []
            while sum(w) < W - ws[0] * .5: w.append(g.uniform(*ws) * (.7 + .6 * h / max(np.diff(edges))))
            w = np.array(w) * W / sum(w); j = np.sort((np.cumsum(w) + g.uniform(0, W)) % W)
            if not len(last) or np.min(np.abs((j[:, None] - np.asarray(last)[None] + W / 2) % W - W / 2)) > .06: break
        last = j; m = k == c
        if m.any():
            x = X[m]; i = np.searchsorted(j, x); l = np.where(i > 0, j[i - 1], j[-1] - W); r = np.where(i < len(j), j[i % len(j)], j[0] + W); y = Y[m]; dx = np.minimum(x - l, r - x); dy = np.minimum(y - edges[c], edges[c + 1] - y); q = .045; D[m] = np.where((dx < q) & (dy < q), q - np.hypot(q - dx, q - dy), np.minimum(dx, dy)); ID[m] = n0 + i % len(j); U[m] = (x - l) / (r - l) * 2 - 1; V[m] = (y - edges[c]) / h * 2 - 1
        n0 += len(j)
    return D, ID, U, V, n0
def courses(z0, z1, hs, seed):
    g = np.random.default_rng(seed); h = []
    while sum(h) < z1 - z0 - hs[0] * .5: h.append(g.uniform(*hs))
    return z0 + np.concatenate([[0], np.cumsum(np.array(h) * (z1 - z0) / sum(h))])
def stonework(q, X, Y, W, edges, ws, seed, joint=.010, depth=.035, out=.022):
    "how far the stones stand out (metres), and three numbers a point for the paint: stone, joint, light and dark"
    wx = fb(q, .35, seed) * .012; D, ID, U, V, n = blocks(X + wx, Y + fb(q, .4, seed + 1) * .010, W, edges, ws, seed); g = np.random.default_rng(seed + 3); R = g.random((n + 1, 5))[ID]; chip = np.maximum(0, fb(q, .16, seed + 2)); D2 = D - joint - chip * .035; face = sm(0, .035, D2)
    h = face * out * (.7 + .9 * R[..., 0]) + face * ((R[..., 1] - .5) * U + (R[..., 2] - .5) * V) * .022 + face * (fb(q, .22, seed + 4) * .010 + fb(q, .05, seed + 5) * .005) - (1 - face) * depth; a, b, _ = cl(q, .42, seed); ck = sm(.03, .0, b - a) * sm(.80, .92, R[..., 3]); return h - ck * face * .016, R[..., 4], 1 - face, ck
def attr(o, name, *ch):
    c = np.ones((len(o.data.vertices), 4), F)
    for i, x in enumerate(ch): c[:, i] = np.broadcast_to(x, (len(c),)) if np.ndim(x) == 0 else np.asarray(x, F).ravel()
    a = o.data.attributes.new(name, 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', c.ravel()); return o
def wallmat(name, cols, mortar, grain='shared_rock_cliff', extra=None, spread=.45):
    "stone by stone colour from the numbers stonework() gave ('st': stone, joint, crack)"
    m = bk.Mat(name); at = m.N('ShaderNodeSeparateColor'); m.put(at.inputs[0], m.attr('st')); r, j, ck = at.outputs[0], at.outputs[1], at.outputs[2]; P0 = m.geo.outputs['Position']
    g = m.N('ShaderNodeRGBToBW', Color=m.photo(grain, 1.1, at=P0, random=False)).outputs[0]; g2 = m.N('ShaderNodeRGBToBW', Color=m.photo('map_rock', 1.7, at=P0, random=False)).outputs[0]; lum = m.math('ADD', m.math('MULTIPLY', g, 5.0), m.math('MULTIPLY', g2, 4.0)); v = m.math('ADD', .74, m.math('MULTIPLY', lum, .27))
    ra = m.t.nodes.new('ShaderNodeValToRGB'); ra.color_ramp.interpolation = 'CONSTANT'; e = ra.color_ramp.elements
    for i, c in enumerate(cols):
        el = e[i] if i < 2 else e.new(i / len(cols)); el.position = i / len(cols); el.color = (*c, 1)
    m.put(ra.inputs[0], r); c = ra.outputs[0]; t = m.math('FRACT', m.math('MULTIPLY', r, 91.7)); vt = m.math('MULTIPLY', v, m.math('ADD', 1 - spread / 2, m.math('MULTIPLY', t, spread))); vv = m.N('ShaderNodeCombineColor'); [m.put(vv.inputs[i], vt) for i in range(3)]; c = m.mul(c, vv.outputs[0]); c = m.mix(c, m.mul(c, (1.4, 1.38, 1.34)), m.math('MULTIPLY', m.edge(.515, .57), .55)); mv = m.N('ShaderNodeCombineColor'); [m.put(mv.inputs[i], v) for i in range(3)]; c = m.mix(c, m.mul(mortar, mv.outputs[0]), j); c = m.mix(c, m.mul(c, (.4, .38, .36)), ck)
    mask = 0.0
    if extra: c, mask = extra(m, c, r, j)
    return m.done(c, mask=mask, height=lum, bump=.0025)
def wnoise(m, size, seed=0.0, stretch=1.0, detail=5.0):
    mp = m.N('ShaderNodeMapping'); m.put(mp.inputs['Vector'], m.geo.outputs['Position']); mp.inputs['Location'].default_value = (seed * 3.3, seed * 1.7, seed); mp.inputs['Scale'].default_value = (1 / size, 1 / size, 1 / size / stretch); return m.N('ShaderNodeTexNoise', Vector=mp.outputs[0], Detail=detail, Roughness=.6).outputs[0]
def both(m, *k):
    x = k[0]
    for y in k[1:]: x = m.math('MULTIPLY', x, y)
    return x

# ---------------------------------------------------------------- the Stormwall lighthouse: a sea tower of dressed granite
def tower():
    bk.start(4); RR, TOP, ROOF, MER, OUTB = 6.2, 23.4, 22.2, 1.3, .5; hi, low = [], Low(); WA = -pi / 2; W0, WY0, WY1, WAP = .72, 12.6, 16.6, 17.9
    SL = [(k * .9 + .35, 3.0 + (k % 3) * .4, 4.7 + (k % 3) * .4) for k in range(7)] + [(k * 1.05 + .9, 8.2 + (k % 2) * .5, 9.9 + (k % 2) * .5) for k in range(6)] + [(k * 1.25 + .2, 13.6, 15.5) for k in range(5) if abs(((k * 1.25 + .2 - WA + pi * 3) % TAU) - pi) > .5]
    ad = lambda a, b: (a - b + pi) % TAU - pi
    def base(z): z = np.asarray(z, F); return RR + .9 * sm(4.2, 0, z) * .95 + OUTB * sm(20.75, 21.45, z)
    def weather(m, c, r, j):
        P0 = m.geo.outputs['Position']; z = m.high(0, 1); up = upw(m, .45, .85, .15); side = m.math('SUBTRACT', 1.0, up)
        run = m.step(wnoise(m, .55, 2, 9), .50, .70); c = m.mix(c, m.mul(c, (.46, .44, .41)), both(m, run, .8, side))                                             # rain runs
        salt = both(m, m.step(wnoise(m, 1.4, 5, 2.2), .42, .72), m.math('ADD', m.math('MULTIPLY', m.high(6.5, 1.0), .75), both(m, m.high(19.0, 21.5), side, .5))); c = m.mix(c, (.60, .60, .565), m.math('MULTIPLY', salt, .62))       # dried salt
        rust = both(m, m.step(wnoise(m, .5, 9, 12), .53, .68), m.math('ADD', m.high(16.5, 21.5), both(m, m.high(8.2, 13.0), .6))); c = m.mix(c, (.30, .125, .045), m.math('MULTIPLY', rust, both(m, side, .8)))        # rust from the iron
        weed = both(m, m.high(3.4, .4), m.step(wnoise(m, .7, 12), .22, .52)); c = m.mix(c, (.052, .066, .028), m.math('MULTIPLY', weed, .85))                          # sea weed's green at its foot
        lich = both(m, m.step(wnoise(m, .30, 15), .60, .68), m.step(wnoise(m, 2.4, 16), .42, .62)); c = m.mix(c, (.42, .27, .055), m.math('MULTIPLY', lich, .55)); l2 = both(m, m.step(wnoise(m, .22, 19), .62, .69), m.step(wnoise(m, 2.0, 18), .40, .6)); c = m.mix(c, (.46, .47, .40), m.math('MULTIPLY', l2, .6))
        mo = both(m, up, m.step(wnoise(m, .8, 21), .46, .64)); c = m.mix(c, (.085, .105, .036), m.math('MULTIPLY', mo, .8)); wet = m.high(1.4, .1); c = m.mix(c, m.mul(c, (.5, .5, .5)), wet); return c, both(m, mo, .5)
    GR = [(.255, .245, .222), (.215, .213, .205), (.285, .268, .232), (.18, .183, .183), (.26, .232, .192), (.232, .228, .216), (.31, .298, .27), (.20, .19, .17)]; stone = wallmat('granite', GR, (.19, .175, .15), extra=weather, spread=.34)
    # ---- the wall
    n = 1100 if P else 1640; rows = 520 if P else 800; th = np.arange(n) / n * TAU; zz = np.linspace(-1.2, TOP, rows)[:, None]; T_ = np.broadcast_to(th, (rows, n)); Z = np.broadcast_to(zz, (rows, n)); r0 = base(Z); q = np.stack([np.cos(T_) * RR, np.sin(T_) * RR, Z], -1).astype(F)
    strings = [(4.05, 4.40), (12.05, 12.35), (20.35, 20.70), (21.50, 21.80)]; E = [np.array([-1.2])]; prev = -1.2
    for k, (a, b) in enumerate(strings + [(TOP, TOP)]): E.append(courses(prev, a, (.42, .62), 20 + k)[1:]); E.append(np.array([b])) if b > a else None; prev = b
    E = np.concatenate(E); h, st, jn, ck = stonework(q, T_ * RR, Z, TAU * RR, E, (.85, 1.55), 31); r = r0 + h
    for a, b in strings: t = (Z - a) / (b - a); r = r + np.where((t > 0) & (t < 1), .10 * np.sqrt(np.clip(1 - (2 * t - 1) ** 4, 0, 1)), 0)
    # the slits and the tall window, with their own dressed surrounds
    dark = np.zeros_like(r)
    for sa, y0, y1 in SL:
        d = np.abs(ad(T_, sa) * RR); ins = sm(.115, .085, d) * sm(y0, y0 + .03, Z) * sm(y1, y1 - .03, Z); fr = sm(.40, .37, d) * sm(y0 - .34, y0 - .31, Z) * sm(y1 + .36, y1 + .33, Z); L = np.floor((Z - y0) / .42); jf = np.minimum(np.abs((Z - y0) / .42 - np.round((Z - y0) / .42)) * .42, np.abs(d - .385)); fj = fr * sm(.016, .008, jf); r = np.where(fr > .5, r0 + .035 - .03 * fj + .006 * fb(q, .09, 41), r); st = np.where(fr > .5, (L * .37 + sa) % 1, st); jn = np.where(fr > .5, fj, jn); ck = np.where(fr > .5, 0, ck); splay = sm(.26, .10, d) * sm(y0 - .05, y0 + .1, Z) * sm(y1 + .05, y1 - .1, Z); r = r - .07 * splay * (fr > .5) - .42 * ins; dark = np.maximum(dark, ins)
    dw = ad(T_, WA) * RR; hw = np.where(Z < WY1, W0, W0 * np.sqrt(np.clip(1 - ((Z - WY1) / (WAP - WY1)) ** 1.25, 0, 1))); inside = (np.abs(dw) < hw) & (Z > WY0) & (Z < WAP); fr = (np.abs(dw) < hw + .30) & (Z > WY0 - .30) & (Z < WAP + .28) & ~inside; hz = np.where(Z < WY1, np.floor((Z - WY0) / .5), 20 + np.floor(np.arctan2(Z - WY1, dw) / pi * 9)); jf = np.where(Z < WY1, np.abs((Z - WY0) / .5 - np.round((Z - WY0) / .5)) * .5, np.abs(np.arctan2(Z - WY1, dw) / pi * 9 - np.round(np.arctan2(Z - WY1, dw) / pi * 9)) * .3); fj = fr * sm(.016, .008, jf); r = np.where(fr, r0 + .075 - .03 * fj + .006 * fb(q, .09, 43), r); st = np.where(fr, (hz * .29) % 1, st); jn = np.where(fr, fj, jn); ck = np.where(fr, 0, ck)
    bars = np.minimum(np.abs((dw + .72) % .36 - .18), np.abs((Z - WY0) % .62 - .31)); r = np.where(inside, r0 - .72 + .05 * sm(.03, .015, bars), r); dark = np.where(inside, np.where(bars < .024, .72, 1.0), dark)
    wear = np.maximum(0, fb(q, 1.7, 45)) * .05 * (Z < 21); r = r - wear; Q = np.stack([np.cos(T_) * r, np.sin(T_) * r, Z], -1).astype(F)
    dk = bk.Mat('dark'); 
    o = attr(surf(Q, stone, True), 'st', st, np.clip(jn, 0, 1), np.clip(ck, 0, 1)); hi.append(o)
    # the openings' dark as thin faces of their own just over the recess
    dm = dk.done(dk.mix((.012, .013, .017), (.028, .026, .024), wnoise(dk, .3))); f = (dark[:-1] > .45) & (dark[1:] > .45) & (np.roll(dark, -1, 1)[:-1] > .45); i, j = np.nonzero(f); fc = np.stack([i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j], -1); Q2 = Q.copy(); Q2[..., 0] += np.cos(T_) * .006; Q2[..., 1] += np.sin(T_) * .006
    u, inv = np.unique(fc.ravel(), return_inverse=True); hi.append(bk.grid(Q2.reshape(-1, 3)[u], inv.reshape(-1, 4), 'dark', dm))
    # two iron hoops, put on when the wall began to spread
    ir = bk.Mat('iron'); iv = ir.N('ShaderNodeRGBToBW', Color=ir.photo('shared_rock_cliff', .5, at=ir.geo.outputs['Position'], random=False)).outputs[0]; iron = ir.done(ir.mix(ir.mix((.055, .048, .044), (.24, .095, .035), ir.step(wnoise(ir, .35, 3), .40, .62)), (.36, .17, .06), both(ir, ir.step(wnoise(ir, .10, 5), .56, .70), .7)), height=iv, bump=.003)
    for z_ in (18.55, 11.30): zz_ = np.linspace(-.13, .13, 24)[:, None]; TH = np.broadcast_to(th, (24, n)); rr = float(base(z_)) + .062 - .03 * (np.abs(zz_) / .13) ** 8 + .006 * fb(np.stack([np.cos(TH) * RR, np.sin(TH) * RR, zz_ + 0 * TH], -1), .15, 91) + .022 * sm(.045, .03, np.hypot(((th * RR + .4) % 1.62) - .8, zz_)); hi.append(surf(np.stack([np.cos(TH) * rr, np.sin(TH) * rr, z_ + zz_ + 0 * TH], -1).astype(F), iron, True))
    # ---- corbels under the parapet, the coping, the merlons, the paved roof
    cb = []; NC = 34
    for k in range(NC):
        a = (k + .5) / NC * TAU; M = Matrix.Rotation(a, 4, 'Z'); prof = [(6.05, 20.70), (6.42, 20.74), (6.62, 20.95), (6.62, 21.05), (6.80, 21.12), (6.90, 21.32), (6.90, 21.52), (6.05, 21.52)]; w = .20; v = [(x, s * w, z) for s in (-1, 1) for x, z in prof]; m_ = len(prof); fcs = [tuple(range(m_)), tuple(range(2 * m_ - 1, m_ - 1, -1))] + [(i, i + m_, (i + 1) % m_ + m_, (i + 1) % m_) for i in range(m_)]; o = bk.obj(v, fcs, 'corbel', stone); bk.remesh(o, .03 if P else .025); bk.rough(o, (.3, .02, 'chip'), (.08, .008, 'fbm')); o.matrix_world = M; attr(o, 'st', (k * .37) % 1, 0, 0); hi.append(o)
    C = TAU * (RR + OUTB); lost = lambda k: ((k * 2654435761) & 0xffffffff) % 100 < 18; ML = []
    for k in range(int(C / 2.7) + 1):
        s0, s1 = k * 2.7 + .55, min(k * 2.7 + 2.15, C)
        if s1 - s0 > .5: ML.append((s0 / C * TAU, s1 / C * TAU, lost(k), k))
    RI, RO = 6.17, 6.72
    def arcbox(a0, a1, r0_, r1_, z0, z1, seed, bev=.03, tint=None):
        w = (a1 - a0) * (r0_ + r1_) / 2; o = bk.box((r1_ - r0_, w, z1 - z0), bevel=bev, mat=stone); bk.remesh(o, .032 if P else .027); bk.rough(o, (.5, .035, 'fbm'), (.28, .03, 'chip'), (.08, .008, 'fbm')); p = bk.points(o); a = (a0 + a1) / 2 + p[:, 1] / ((r0_ + r1_) / 2); rr = (r0_ + r1_) / 2 + p[:, 0]; bk.move(o, np.stack([np.cos(a) * rr, np.sin(a) * rr, p[:, 2] + (z0 + z1) / 2], 1)); attr(o, 'st', (seed * .6180339) % 1, 0, 0); hi.append(o)
    g = np.random.default_rng(8); na = 40                                   # the parapet's inner face and top
    ia = np.arange(n) / n * TAU; iz = np.linspace(TOP, ROOF - .05, 60)[:, None]; IT, IZ = np.broadcast_to(ia, (60, n)), np.broadcast_to(iz, (60, n)); q = np.stack([np.cos(IT) * RI, np.sin(IT) * RI, IZ], -1).astype(F); h, st, jn, ck = stonework(q, IT * RI, IZ, TAU * RI, np.array([ROOF - .1, ROOF + .42, ROOF + .84, TOP + .02]), (.8, 1.4), 61); rr = RI - h; hi.append(attr(surf(np.stack([np.cos(IT) * rr, np.sin(IT) * rr, IZ], -1).astype(F), stone, True), 'st', st, np.clip(jn, 0, 1), ck))
    for k in range(26): arcbox(k / 26 * TAU + .004, (k + 1) / 26 * TAU - .004, RI - .03, RO + .10, TOP - .16, TOP, 100 + k)
    for a0, a1, gone, k in ML:
        if gone: arcbox(a0 + .02, a0 + (a1 - a0) * .7, RI + .02, RO - .02, TOP - .02, TOP + .30, 140 + k); continue
        md = (a0 + a1) / 2; arcbox(a0, md - .002, RI, RO, TOP - .02, TOP + .56, 160 + k); arcbox(md + .002, a1, RI, RO, TOP - .02, TOP + .56, 190 + k); arcbox(a0, a1, RI, RO, TOP + .56, TOP + 1.10, 220 + k); arcbox(a0 - .012, a1 + .012, RI - .06, RO + .07, TOP + 1.10, TOP + MER, 250 + k)
    rn = 260 if P else 420; rq = np.linspace(.01, RI + .05, rn)[:, None]; n2 = n // 2; ta = np.arange(n2) / n2 * TAU; T2, R2 = np.broadcast_to(ta, (rn, n2)), np.broadcast_to(rq, (rn, n2)); q = np.stack([np.cos(T2) * R2, np.sin(T2) * R2, 0 * R2 + ROOF], -1).astype(F); ed = np.array([-.01, .8, 1.62, 2.5, 3.42, 4.36, 5.3, 6.4])
    ring = np.clip(np.searchsorted(ed, R2.ravel()).reshape(R2.shape) - 1, 0, 6); H = np.zeros_like(R2); S_, J_, K_ = H.copy(), H.copy(), H.copy()
    for k in range(7):
        rm = (ed[k] + ed[k + 1]) / 2; m = ring == k; h, a, b, c = stonework(q[m][None], (T2[m] * rm)[None], R2[m][None], TAU * rm, ed[k:k + 2], (.75, 1.25), 300 + k, joint=.008, depth=.018, out=.005); H[m], S_[m], J_[m], K_[m] = h[0] * .7, a[0], b[0], c[0]
    q[..., 2] = ROOF + H - .02 * np.maximum(0, fb(q, 1.5, 71)); hi.append(attr(surf(q, stone, True, flip=True), 'st', S_, np.clip(J_, 0, 1), K_))
    # ---- the light model
    a = [WA + s * W0 / RR for s in (-1, 0, 1)]; rest = np.linspace(a[2], a[0] + TAU, 38)[1:-1]; A = np.array(a + list(rest)); zs = [-1.2, 0, .9, 1.9, 3.0, 4.2, 8.0, WY0, WY1, 17.35, WAP, 20.7]; N = len(A); pt = lambda i, z, dr=0.0, r=None: ((lambda rr: (math.cos(A[i % N]) * rr, math.sin(A[i % N]) * rr, z))((float(base(z)) if r is None else r) + dr))
    for z0, z1 in zip(zs[:-1], zs[1:]):
        for i in range(N):
            if i in (0, 1) and z0 >= WY0 and z1 <= WAP: continue
            low.add([pt(i, z0, .02), pt(i + 1, z0, .02), pt(i + 1, z1, .02), pt(i, z1, .02)], [(0, 1, 2, 3)])
    HW = [(WY0, 1.0), (WY1, 1.0), (17.35, .72), (WAP, 0.0)]; ang = lambda f: WA + f * W0 / RR; wp = lambda f, z, d: (math.cos(ang(f)) * (float(base(z)) + d), math.sin(ang(f)) * (float(base(z)) + d), z)
    for (z0, f0), (z1, f1) in zip(HW[:-1], HW[1:]):
        for s in (-1, 1):
            jam = [wp(s * f0, z0, .03), wp(s * f0, z0, -.70), wp(s * f1, z1, -.70), wp(s * f1, z1, .03)]; low.add(jam, [(0, 1, 2, 3) if s < 0 else (3, 2, 1, 0)])
            if f1 < 1: fill = [wp(s * 1, z0, .02), wp(s * 1, z1, .02), wp(s * f1, z1, .02), wp(s * f0, z0, .02)]; low.add(fill, [(0, 1, 2, 3) if s > 0 else (3, 2, 1, 0)])
        low.add([wp(-f0, z0, -.70), wp(f0, z0, -.70), wp(f1, z1, -.70), wp(-f1, z1, -.70)], [(0, 1, 2, 3)])
    low.add([wp(-1, WY0, .03), wp(1, WY0, .03), wp(1, WY0, -.70), wp(-1, WY0, -.70)], [(0, 1, 2, 3)])
    B = np.linspace(0, TAU, 49)[:-1] + .02; ringq = lambda prof: np.array([[(math.cos(b) * r_, math.sin(b) * r_, z) for b in B] for r_, z in prof]); low.grid(ringq([(6.22, 20.7), (6.66, 21.1), (6.76, 21.5), (6.74, TOP - .16), (6.83, TOP - .15), (6.83, TOP - .005), (6.13, TOP - .005), (6.15, TOP - .17), (6.15, ROOF)]), True)
    disc = ringq([(6.15, ROOF), (3.0, ROOF), (.02, ROOF)]); low.grid(disc, True)
    for a0, a1, gone, k in ML:
        z1 = TOP + .30 if gone else TOP + MER; aa = np.linspace(a0, a0 + (a1 - a0) * .7 if gone else a1, 4); lo_, hi_ = (RI + .02, RO - .02) if gone else (RI - .02, RO + .03); c = lambda r_, z: [(math.cos(x) * r_, math.sin(x) * r_, z) for x in aa]; a_, b_, c_, d_ = c(hi_, TOP - .02), c(hi_, z1), c(lo_, z1), c(lo_, TOP - .02)
        for p_, q_ in ((a_, b_), (b_, c_), (c_, d_)): low.grid(np.array([p_, q_]))
        low.add([a_[0], b_[0], c_[0], d_[0]], [(0, 1, 2, 3)]); low.add([a_[-1], b_[-1], c_[-1], d_[-1]], [(3, 2, 1, 0)])
    near = low.done('near'); bk.log('light', sum(len(p.vertices) - 2 for p in near.data.polygons)); return hi, near

# ---------------------------------------------------------------- the cliff dwelling
def cliffdwelling():
    bk.start(6); hi, low = [], Low(); B_ = lambda gz: -np.asarray(gz, F)      # into the cliff = game +z = blender -y
    SAND = (.27, .125, .055); soot = lambda m: both(m, m.high(2.6, 5.4), m.high(7.2, 6.2), m.step(wnoise(m, 1.6, 3), .28, .62), .86, m.up(-.1, -.55, .0) if False else 1.0)
    mc, cliff = sandstone('cliff', (.240, .088, .040), (.120, .040, .019), (.36, .205, .120), (.28, .145, .075), pat=(.64, .68), bnd=(.42, .53), beds=.9, varnish=.95, sandy=(.66, .95), soot=lambda m: both(m, m.attr('sut'), m.step(wnoise(m, 1.1, 3), .25, .6), .9))
    # ---- the cliff as one sheet: the foot, the ledge, the hollow's floor, back and roof, the brow, the face above
    nx = 560 if P else 800; X = 8.72 * np.sin(np.linspace(-pi / 2, pi / 2, nx)); al = np.clip(1 - (np.abs(X + .1) / 8.25) ** 3.2, 0, 1) ** .62; rnd = 8.95 * (1 - np.clip(1 - (np.abs(X) / 8.72) ** 5, 0, 1) ** .5); tp = -1.7 * np.clip(fb(np.stack([X / 3.2, 0 * X + 9.1, 0 * X], -1), 1.0, 8, 3) + .35, 0, 1.2) - 2.2 * (np.abs(X) / 8.72) ** 4; back = -2.0 + 2.36 * al + rnd * (1 - al); ce = 1.2 + 4.55 * al ** .8; br = 1.6 + 4.75 * al ** .7
    # profile corners for every x: (gz, z)
    jit = lambda sd, a_: a_ * fb(np.stack([X / 2.6, 0 * X + sd * 5.1, 0 * X], -1), 1.0, sd, 3); f0 = -2.35 + rnd; f1 = f0 + jit(1, .55) - .1; f2 = f0 + jit(2, .8) - .15; ce = ce + jit(3, .5); br = br + jit(4, .7); C = [(6.4 + 0 * X, -8.3 + 0 * X), (np.maximum(3.2, f0), -8.2 + 0 * X), (np.maximum(.6 + rnd * .5, f0), -5.4 + 0 * X), (f1 + .55, -3.0 + 0 * X), (f1 + .05, -1.3 + 0 * X), (f1 - .12, -.22 + 0 * X), (f1 + .12, 0 * X), (np.maximum(back - .6, f0 + .5), 0 * X + .02), (np.maximum(back, f0 + .6), .5 * al + .1), (np.maximum(back, f0 + .6), ce * .72), (np.maximum(back - .9, f0 + .5), ce), (f2 + .55 + .4 * al, br - .20), (f2 + .06, br), (f2 - .10, br + .7), (f2 + .15, 8.6 + 0 * X), (f2 + .55, 10.9 + tp), (np.minimum(f0 + 2.2, 6.3), 12.0 + tp), (6.4 + 0 * X, 12.25 + tp), (6.4 + 0 * X, 2.0 + 0 * X), (6.4 + 0 * X, -8.3 + 0 * X)]; C = [(np.minimum(a_, 6.4), b_) for a_, b_ in C]
    G = np.array([[c[0], c[1]] for c in C]); seg = np.linalg.norm(np.diff(G[:, :, nx // 2], axis=0), axis=1); cum = np.concatenate([[0], np.cumsum(seg)]); ns = 700 if P else 1000; s_ = np.linspace(0, cum[-1], ns); k = np.clip(np.searchsorted(cum, s_, 'right') - 1, 0, len(C) - 2); t = ((s_ - cum[k]) / seg[k])[:, None]; gz = G[k, 0] * (1 - t) + G[k + 1, 0] * t; z = G[k, 1] * (1 - t) + G[k + 1, 1] * t
    from scipy import ndimage as ndi
    w = 5 if P else 7; fl = np.exp(-(((s_ - cum[6] - .2) / (cum[7] - cum[6])) * 2 - 1) ** 6)[:, None]; gz = ndi.gaussian_filter1d(gz, w, axis=0, mode='nearest'); z = ndi.gaussian_filter1d(z, w, axis=0, mode='nearest'); X2 = np.broadcast_to(X, z.shape); Q = np.stack([X2, B_(gz), z], -1).astype(F); du, dv = np.gradient(Q, axis=1), np.gradient(Q, axis=0); N = sk.unit(np.cross(dv, du)); N *= np.sign((N[len(N) // 2 + 200 if not P else len(N) // 2 + 100, nx // 2, 1])) if False else 1.0
    if N[int(ns * (cum[4] / cum[-1])), nx // 2, 1] < 0: N = -N; fpl = True
    else: fpl = False
    fz = (k == 6)[:, None] | (k == 7)[:, None]; floor = ndi.gaussian_filter1d((fz * 1.0).astype(F), w * 2, axis=0) * np.broadcast_to(np.clip(al * 3, 0, 1), z.shape); zq = z + .35 * fb(Q, 5.0, 3); beds = np.zeros_like(z)
    for sz, a_, sd in ((1.35, .46, 1), (.52, .20, 2), (.19, .07, 3)):
        v = zq / sz + .25 * fb(Q, sz * 4, sd + 10); kk = np.floor(v); fr = v - kk; hard = np.sin(kk * 12.9898 + sd * 4.1) * .5 + .5; beds += a_ * (hard - .5) * (np.minimum(1, fr * 7) * np.minimum(1, (1 - fr) * 3)) 
    wall = np.clip(1 - np.abs(N[..., 2]) * 1.0, 0, 1); d = beds * (.25 + .75 * wall) + .34 * fb(Q, 3.4, 5) + .10 * fb(Q, 1.0, 6) + .02 * fb(Q, .2, 7); jx = X2 / 2.3 + .18 * fb(Q, 1.5, 31) + .35 * np.sin(np.floor(zq / 1.35) * 7.7); jf = np.abs(jx - np.round(jx)); d -= .13 * sm(.035, .0, jf) * wall * sm(.0, .5, fb(Q * (1, 1, .5), 2.0, 33) + .25); inb = ndi.gaussian_filter1d((((k >= 8) & (k <= 10)) * 1.0).astype(F), w * 2)[:, None] * np.clip(al * 2, 0, 1); bid = np.sin(np.round(jx) * 78.23 + np.floor(zq / 1.35 / 2) * 37.71) ; d = d + .30 * bid * wall; d = d * (1 - floor * .93) * (1 - .75 * inb); edge = sm(6.4, 5.6, gz) * sm(8.72, 8.5, np.abs(X2)); Q = Q + N * (d * edge)[..., None]; sut = np.zeros_like(z); m = (k >= 8) & (k <= 11); sut[m] = 1; sut = ndi.gaussian_filter1d(sut, w * 3, axis=0) * np.clip(al * 2, 0, 1) * sm(1.8, 4.6, z)
    hi.append(attr(surf(Q.astype(F), cliff, flip=not fpl), 'sut', sut, sut, sut))
    ii = np.unique(np.concatenate([np.searchsorted(s_, cum[1:-1]), [0, ns - 1]])); ex = np.searchsorted(s_, [(cum[3] + cum[4]) / 2, (cum[13] + cum[14]) / 2, (cum[14] + cum[15]) / 2, (cum[9] + cum[10]) / 2, (cum[6] + cum[7]) / 2]); ii = np.unique(np.concatenate([ii, ex])); ii = np.unique(np.concatenate([ii, np.searchsorted(s_, np.interp(np.linspace(0, 1, 15), [0, 1], [cum[2], cum[5]])), np.searchsorted(s_, np.linspace(cum[11], cum[15], 13))]).astype(int)); ii = ii[ii < ns]; ck_ = np.clip(np.searchsorted(s_, cum), 0, ns - 1); ii = np.unique(np.concatenate([ck_, [i for i in ii if np.min(np.abs(ck_ - i)) > ns * .008]]).astype(int)); ii = ii[np.concatenate([[True], np.diff(ii) > ns * .004])]; ii[-1] = ns - 1; jj = np.unique(np.linspace(0, nx - 1, 40).astype(int)); Qs = np.stack([ndi.gaussian_filter(Q[..., c], 3 if P else 4, mode='nearest') for c in range(3)], -1); Lq = Qs[np.ix_(ii, jj)]; Lq[:, 0], Lq[:, -1] = Q[ii, 0], Q[ii, -1]; low.grid(Lq, flip=not fpl)
    # ---- the rooms: stone and mud walls under old plaster
    def dress_(m, c, r, j):
        pl = m.step(m.math('ADD', wnoise(m, .9, 4, 1.0, 7), m.math('MULTIPLY', m.high(4.8, 0), .06)), .47, .515); g = m.N('ShaderNodeRGBToBW', Color=m.photo('map_desert', 1.2, at=m.geo.outputs['Position'], random=False)).outputs[0]; v = m.math('ADD', .80, m.math('MULTIPLY', g, 1.8)); vv = m.N('ShaderNodeCombineColor'); [m.put(vv.inputs[i], v) for i in range(3)]
        p = m.mix((.305, .158, .080), (.24, .112, .052), m.step(wnoise(m, 1.5, 6), .38, .64)); p = m.mix(p, (.35, .215, .125), both(m, m.step(wnoise(m, .5, 8), .55, .72), .5)); c = m.mix(c, m.mul(p, vv.outputs[0]), pl); run = m.step(wnoise(m, .22, 9, 7), .54, .70); c = m.mix(c, m.mul(c, (.55, .5, .46)), both(m, run, .6)); sk_ = both(m, m.attr('sm'), m.step(wnoise(m, .5, 11, 2.0), .22, .62)); c = m.mix(c, (.022, .016, .013), both(m, sk_, .9)); c = m.mix(c, m.mul(c, (1.25, 1.22, 1.18)), both(m, m.edge(.515, .56), .5)); s = upw(m, .8, 1.05, .2); return m.mix(c, SAND, both(m, s, .55)), 0.0
    adobe = wallmat('adobe', [(.26, .135, .07), (.21, .10, .05), (.30, .17, .095), (.18, .082, .04), (.245, .13, .07)], (.19, .10, .055), grain='map_mesa', extra=dress_)
    dk = bk.Mat('dark'); darkm = dk.done((.012, .008, .006)); wd = bk.Mat('wood'); wR, wP = rn(wd); wl = wd.N('ShaderNodeRGBToBW', Color=wd.photo('eldergrove_dead_bark', .5, at=wP, random=False)).outputs[0]; wv = wd.N('ShaderNodeCombineColor'); [wd.put(wv.inputs[i], wd.math('ADD', .4, wd.math('MULTIPLY', wl, 7.0))) for i in range(3)]; wood = wd.done(wd.mul(wd.mix((.20, .135, .085), (.13, .085, .055), wR), wv.outputs[0]), height=wl, bump=.01)
    ROOMS = [(-6.2, .6, 1.4, 1.5, 2.1, .7), (-3.6, .4, 1.3, 1.6, 2.6, 0), (-1.0, .8, 1.4, 1.7, 4.9, 0), (1.8, .7, 1.5, 1.6, 4.6, 0), (4.4, .9, 1.2, 1.5, 2.4, .4)]; OPEN = [(-6.4, .25, .7, 1.3, 1), (-3.5, .3, .75, 1.5, 1), (-.9, .3, .8, 1.6, 1), (-.7, 2.9, .45, .45, 0), (1.6, 2.7, .8, 1.5, 1), (2.3, .9, .4, .4, 0), (4.3, .3, .7, 1.4, 1)]
    DEP = .42
    def hole(x, zz, soft=.0):
        o = np.zeros(x.shape, F); 
        for ox, oy, w_, h_, T in OPEN:
            dy = zz - oy; ww = np.where(dy > h_ * .55, w_ * .62, w_ * .36) if T else w_ * .5; ww = ww; o = np.maximum(o, ((np.abs(x - ox) < ww) & (dy > 0) & (dy < h_)) * 1.0)
        return o
    for ri, (cx, cz, a, t_, hh, brk) in enumerate(ROOMS):
        a = a + .04; m_ = 560 if P else 800; per = np.arange(m_) / m_ * TAU; e = 9.0; cc, ss = np.cos(per), np.sin(per); rad = (np.abs(cc / a) ** e + np.abs(ss / t_) ** e) ** (-1 / e); L_ = np.cumsum(np.hypot(np.diff(np.append(cc * rad, cc[0] * rad[0])), np.diff(np.append(ss * rad, ss[0] * rad[0])))); per = np.interp(np.arange(m_) / m_ * L_[-1], np.concatenate([[0], L_]), np.concatenate([per, [TAU]])); cc, ss = np.cos(per), np.sin(per); rad = (np.abs(cc / a) ** e + np.abs(ss / t_) ** e) ** (-1 / e); arc = np.arange(m_) / m_ * L_[-1]
        px, py = cx + cc * rad, float(B_(cz)) + ss * rad; top = hh - brk * np.clip(sm(-.2, 1, cc * .9 - .3 * ss) + .25 * fb(np.stack([cc, ss, cc * 0], -1) * 1.0, .35, ri), 0, 1.2) if brk else hh + .05 * fb(np.stack([px, py, px * 0], -1), .8, ri); nz = int(hh / (.030 if P else .021)); q_ = np.linspace(0, 1, nz)[:, None]; zq = -.25 + q_ * (top + .25); PX, PY, ARC = np.broadcast_to(px, zq.shape), np.broadcast_to(py, zq.shape), np.broadcast_to(arc, zq.shape); q3 = np.stack([PX, PY, zq], -1).astype(F); nX, nY = np.sign(cc) * np.abs(cc / a) ** (e - 1) , np.sign(ss) * np.abs(ss / t_) ** (e - 1); ln = np.hypot(nX, nY); nX, nY = nX / ln, nY / ln
        h, st, jn, ck = stonework(q3, ARC, zq, L_[-1], courses(-.3, hh + .3, (.17, .27), 70 + ri), (.28, .55), 80 + ri, joint=.008, depth=.022, out=.012); plq = fb(q3, .9, 21); cover = sm(-.12, .02, plq); d = h * (1 - cover * .85) + .028 * cover + .05 * fb(q3, 1.3, 22) + .01 * fb(q3, .3, 23) - .06 * sm(.35, 0, zq) * (.5 + fb(q3, .4, 24)); front = ss > .8; inn = hole(PX, zq) * front; lintel = np.zeros_like(zq); d = d * (1 - inn) - DEP * inn; sm_ = np.zeros_like(zq)
        for ox, oy, w_, h_, T in OPEN: sm_ = np.maximum(sm_, np.exp(-((PX - ox) / (w_ * .55)) ** 2) * sm(oy + h_ - .25, oy + h_ + .05, zq) * sm(oy + h_ + 1.5, oy + h_, zq) * front * (1 if T else .4))
        lean = -.035 * np.clip(zq, 0, 9); Q = np.stack([PX + nX * (d + lean), PY + nY * (d + lean), zq], -1).astype(F); parts = [Q]; rim = Q[-1]
        for f_, dz in ((.02, .025), (.06, .035), (.14, .01), (.17, -.12), (.19, -.26), (.40, -.27), (.7, -.26), (.995, -.28)):
            c0 = np.array([cx, float(B_(cz)), 0]); p = rim.copy(); p[:, :2] = c0[:2] + (rim[:, :2] - c0[:2]) * (1 - f_); p[:, 2] = rim[:, 2] + dz if f_ < .15 else (np.minimum(rim[:, 2] - .02, hh - brk * .6 + dz) if not brk else rim[:, 2] * (1 - min(1, (f_ - .15) * 6)) + (hh - brk - .5) * min(1, (f_ - .15) * 6)); parts.append(p[None])
        cap = np.concatenate([parts[0][-1:]] + parts[1:]); ci = np.linspace(0, len(cap) - 1, 90); c0_ = np.floor(ci).astype(int); c1_ = np.minimum(c0_ + 1, len(cap) - 1); cap = cap[c0_] * (1 - (ci - c0_))[:, None, None] + cap[c1_] * (ci - c0_)[:, None, None]; cap[1:, :, 2] += (.02 * fb(cap, .3, 25))[1:]; o = attr(surf(Q, adobe, True), 'st', st, np.clip(jn, 0, 1), ck); attr(o, 'sm', sm_, sm_, sm_); hi.append(o); o = attr(surf(cap.astype(F), adobe, True), 'st', .3, 0, 0); attr(o, 'sm', 0, 0, 0); hi.append(o)
        f = (inn[:-1] > .5) & (inn[1:] > .5) & (np.roll(inn, -1, 1)[:-1] > .5); i, j = np.nonzero(f); fc = np.stack([i * m_ + j, i * m_ + (j + 1) % m_, (i + 1) * m_ + (j + 1) % m_, (i + 1) * m_ + j], -1); Q2 = Q.copy(); Q2[..., 1] += .01; u, inv = np.unique(fc.ravel(), return_inverse=True)
        if len(u): hi.append(bk.grid(Q2.reshape(-1, 3)[u], inv.reshape(-1, 4), 'dark', darkm))
        # its light model: rounded corners, the front cut for the openings
        y1 = float(B_(cz)) + t_; y0 = float(B_(cz)) - t_; c_ = .20; tops = lambda x, y: float(np.interp(math.atan2(y - float(B_(cz)), x - cx) % TAU, np.append(per, TAU), np.append(top, top[0]))); lx = lambda z_: .035 * max(z_, 0)
        ops = [o_ for o_ in OPEN if abs(o_[0] - cx) < a and o_[1] < hh]; xs = {cx - a + c_, cx + a - c_}; zs = {-.25, None}
        for ox, oy, w_, h_, T in ops: xs |= {ox - w_ * .5, ox + w_ * .5} if not T else {ox - w_ * .62, ox - w_ * .36, ox + w_ * .36, ox + w_ * .62}; zs |= {oy, oy + h_} | ({oy + h_ * .55} if T else set())
        xs = sorted(xs); zs = sorted(q for q in zs if q is not None) + ['top']; zv = lambda v, x: tops(x, y1) if v == 'top' else v; fp = lambda x, v, dp=0: (x, y1 - lx(zv(v, x)) - dp + .015, zv(v, x)); op = {}
        for i in range(len(xs) - 1):
            for j in range(len(zs) - 1):
                zm = (zv(zs[j], xs[i]) + zv(zs[j + 1], xs[i])) / 2; op[i, j] = hole(np.array([(xs[i] + xs[i + 1]) / 2]), np.array([zm]))[0] > .5; dp = DEP if op[i, j] else 0; low.add([fp(xs[i], zs[j], dp), fp(xs[i + 1], zs[j], dp), fp(xs[i + 1], zs[j + 1], dp), fp(xs[i], zs[j + 1], dp)], [(3, 2, 1, 0)])
        for (i, j), v in op.items():
            if not v: continue
            for di, dj, p_, q_ in ((-1, 0, (i, j), (i, j + 1)), (1, 0, (i + 1, j + 1), (i + 1, j)), (0, -1, (i + 1, j), (i, j)), (0, 1, (i, j + 1), (i + 1, j + 1))):
                if not op.get((i + di, j + dj), False): A_, C_ = p_, q_; low.add([fp(xs[A_[0]], zs[A_[1]]), fp(xs[C_[0]], zs[C_[1]]), fp(xs[C_[0]], zs[C_[1]], DEP), fp(xs[A_[0]], zs[A_[1]], DEP)], [(0, 1, 2, 3)])
        ring = [(cx + a - c_, y1), (cx + a - c_ * .3, y1 - c_ * .3), (cx + a, y1 - c_), (cx + a, y0 + c_), (cx + a - c_, y0), (cx - a + c_, y0), (cx - a, y0 + c_), (cx - a, y1 - c_), (cx - a + c_ * .3, y1 - c_ * .3), (cx - a + c_, y1)]
        inw = lambda p, k_: (cx + (p[0] - cx) * (1 - k_), float(B_(cz)) + (p[1] - float(B_(cz))) * (1 - k_)); lz = [(-.25, 0), ('t', 0), ('t', .15), ('r', .18), ('r', .99)]; R_ = []
        for kind, k_ in lz: row = []; [row.append((*inw(p, k_ + (.035 * (tops(*p) if kind != -.25 else 0) / a * .8)), -.25 if kind == -.25 else tops(*p) + .03 * (k_ > 0) if kind == 't' else (hh - .27 if not brk else hh - brk - .5))) for p in ring]; R_.append(row)
        R_ = np.array(R_); low.grid(R_[:2], flip=True); low.grid(R_[1:], True, flip=True)
    # ---- the round tower, its stones bare
    def dt(m, c, r, j): c = m.mix(c, m.mul(c, (.55, .5, .46)), both(m, m.step(wnoise(m, .25, 9, 7), .54, .70), .6)); return m.mix(c, SAND, both(m, upw(m, .7, 1.0, .2), .7)), 0.0
    twm = wallmat('towerstone', [(.27, .145, .078), (.215, .105, .054), (.31, .18, .105), (.185, .085, .043), (.25, .135, .073), (.285, .155, .085)], (.16, .082, .044), grain='map_mesa', extra=dt); n = 420 if P else 640; tq = np.arange(n) / n * TAU; hz = 5.2 - .9 * np.maximum(0, np.sin(-tq - .6)) ** 3 - .25 * np.maximum(0, np.sin(tq * 5 + 1)) ** 4; q_ = np.linspace(0, 1, 190 if P else 280)[:, None]; Z = -.3 + q_ * (hz + .3); T_ = np.broadcast_to(tq, Z.shape); r = 1.27 - .03 * Z / 5; q3 = np.stack([np.cos(T_) * r, np.sin(T_) * r, Z], -1).astype(F); h, st, jn, ck = stonework(q3, T_ * 1.25, Z, TAU * 1.25, courses(-.3, 5.6, (.14, .22), 91), (.24, .5), 92, joint=.007, depth=.026, out=.020); win = np.zeros_like(Z); x3 = 6.7 + q3[..., 0]
    for ox, oy, w_ in ((6.6, 3.0, .35), (6.4, 1.3, .3)): win = np.maximum(win, (np.abs(x3 - ox) < w_ / 2) & (Z > oy) & (Z < oy + w_) & (q3[..., 1] > 0))
    r = r + h * (1 - win) - .34 * win; Q = np.stack([np.cos(T_) * r + 6.7, np.sin(T_) * r + float(B_(.6)), Z], -1).astype(F); hi.append(attr(surf(Q, twm, True), 'st', st, np.clip(jn, 0, 1), ck)); f = (win[:-1] > .5) & (win[1:] > .5) & (np.roll(win, -1, 1)[:-1] > .5); i, j = np.nonzero(f); fc = np.stack([i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j], -1); Q2 = Q.copy(); Q2[..., 1] += .01; u, inv = np.unique(fc.ravel(), return_inverse=True); hi.append(bk.grid(Q2.reshape(-1, 3)[u], inv.reshape(-1, 4), 'dark', darkm))
    rim = Q[-1]; cn = np.array([6.7, float(B_(.6)), 0]); cp = []; 
    for f_, dz in ((0, 0), (.1, .02), (.24, 0), (.27, -.4), (.28, -1.0), (.6, -1.05), (.99, -1.0)): p = rim.copy(); p[:, :2] = cn[:2] + (rim[:, :2] - cn[:2]) * (1 - f_); p[:, 2] = rim[:, 2] + dz if f_ < .27 else np.minimum(rim[:, 2] - .1, 4.6 + dz * .8); cp.append(p)
    cp = np.array(cp); hi.append(attr(surf(cp.astype(F), twm, True), 'st', .4, 0, 0)); la = np.linspace(0, n, 17)[:-1].astype(int); lr = np.concatenate([[[(6.7 + math.cos(tq[c]) * 1.285, float(B_(.6)) + math.sin(tq[c]) * 1.285, -.3) for c in la]], [[tuple(cn[:2] + (rim[c, :2] - cn[:2]) * 1.01) + (rim[c, 2],) for c in la]], cp[[2, 4, 6]][:, la]]); low.grid(lr, True)
    # ---- the low wall and the rubble
    for sz, at, tl in (((1.75, .46, .95), (-7.75, .3, .42), (0, .05)), ((.8, .42, .4), (-7.2, .32, 1.05), (0, .12))): o = blk(sz, place(at, .05, tl), adobe, .02, .06, ((.4, .06, 'chip'), (.16, .03, 'cell'), (.05, .006, 'fbm'))); attr(o, 'st', .55, 0, 0); attr(o, 'sm', 0, 0, 0); hi.append(o); low.box(sz, place(at, .05, tl), 'xXyYZ')
    g = np.random.default_rng(4)
    for i in range(16): q = g.uniform(.13, .36); at = (g.uniform(-7.6, -4.6) if i < 11 else g.uniform(3.2, 7.4), float(B_(g.uniform(-2.1, -1.35))), q * .3); M = place(at, g.uniform(0, 6), (g.normal(0, .3), g.normal(0, .3))); sz = (q * 1.6, q * 1.1, q * .85); o = blk(sz, M, adobe, .014, .04, ((.25, .05, 'chip'), (.08, .01, 'fbm'))); attr(o, 'st', g.random(), 0, 0); attr(o, 'sm', 0, 0, 0); hi.append(o); low.box(sz, M, 'xXyYZ')
    # ---- beams, ladders
    def pole(a_, b_, r_, seed, sides=5, knots=True):
        a_, b_ = Vector(a_), Vector(b_); L_ = (b_ - a_).length; M = Matrix.Translation(a_) @ (b_ - a_).to_track_quat('Z', 'Y').to_matrix().to_4x4(); m_ = 26; k_ = max(8, int(L_ / .03)); tt = np.linspace(0, 1, k_)[:, None]; ph = np.arange(m_) / m_ * TAU; q = np.stack([np.cos(ph) * np.ones_like(tt), np.sin(ph) * np.ones_like(tt), tt * L_ * np.ones_like(ph)], -1).astype(F); rr = r_ * (1 + .12 * fb(q * (.2, .2, 1) + seed, .5, 1) + .10 * fb(q * (1, 1, .15) + seed, .5, 2)); bw = .35 * r_ * np.sin(tt * pi * (1 + seed % 2) + seed); Q = np.stack([np.cos(ph) * rr + bw, np.sin(ph) * rr, tt * L_ * np.ones_like(ph)], -1).astype(F); Q = np.concatenate([Q[:1] * (0.02, .02, 1), Q, Q[-1:] * (.02, .02, 1)]); o = surf(Q, wood, True); o.matrix_world = M; hi.append(o); la = np.arange(sides) / sides * TAU; low.grid(np.array([[tuple(M @ Vector((math.cos(x) * r_ * 1.02 * f_, math.sin(x) * r_ * 1.02 * f_, z_))) for x in la] for f_, z_ in ((1, 0), (1, L_), (.05, L_ + .01))]), True)
    for ri, (cx, cz, a, t_, hh, brk) in enumerate(ROOMS):
        if ri in (0,): continue
        nb = 5 if ri in (2, 3) else 4; yf = float(B_(cz)) + t_ - .035 * hh
        for i in range(nb): x = cx - a + .3 + i * (2 * a - .6) / (nb - 1) + g.normal(0, .04); z_ = hh - .42 - brk * .5 + g.normal(0, .015); pole((x, yf - .25, z_), (x + g.normal(0, .02), yf + g.uniform(.34, .56), z_ + g.normal(0, .02)), g.uniform(.065, .088), ri * 9 + i)
        if ri in (2, 3): [pole((cx - a + .3 + i * (2 * a - .6) / 3, yf - .2, 2.52), (cx - a + .3 + i * (2 * a - .6) / 3, yf + g.uniform(.25, .4), 2.53), .07, ri * 9 + 20 + i) for i in range(4) if not (ri == 3 and i in (1, 2) or ri == 2 and False)]
    for foot, headp, wd_, nr in ((((-3.05, 2.38, 0)), (-3.12, 1.42, 3.5), .28, 8), ((3.05, 2.25, 0), (3.0, 1.05, 4.15), .27, 0)):
        if not nr: continue
        for s in (-1, 1): pole((foot[0] + s * wd_, foot[1], foot[2]), (headp[0] + s * wd_ * .86, headp[1], headp[2]), .045, 60 + s)
        for i in range(nr): t = (i + .7) / (nr + .6); c = Vector(foot).lerp(Vector(headp), t); pole((c.x - wd_ - .07, c.y + .03, c.z), (c.x + wd_ + .07, c.y + .03, c.z + g.normal(0, .012)), .026, 70 + i, 4)
    near = low.done('near'); bk.log('light', sum(len(p.vertices) - 2 for p in near.data.polygons)); return hi, near

def go(name):
    if name == 'suntemple': hi, near = suntemple(); bk.bake(name, merge(hi), OUT + name + '.baked.js', near=near, far=1100, atlas=1536, cage=.10, ao_reach=2.5, det=('map_mesa', 1.1), q=(74, 36, 58, 30), src='places/landmarks.py', ao_samples=22, crease=40, far_size=.25)
    if name == 'tower': hi, near = tower(); bk.bake(name, merge(hi), OUT + name + '.baked.js', near=near, far=1400, atlas=1536, cage=.13, ao_reach=2.2, det=('shared_rock_cliff', 1.1), q=(76, 42, 58, 35), src='places/landmarks.py', ao_samples=22, crease=38, far_size=.25)
    if name == 'cliffdwelling': hi, near = cliffdwelling(); bk.bake(name, merge(hi), OUT + name + '.baked.js', near=near, far=1300, atlas=1536, cage=.36, ao_reach=3.0, det=('map_mesa', 1.2), q=(74, 36, 58, 30), src='places/landmarks.py', ao_samples=22, crease=42, far_size=.25)
go(sys.argv[1])
