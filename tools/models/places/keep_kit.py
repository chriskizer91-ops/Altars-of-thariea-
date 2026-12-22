"""keep_kit: the tools of places/keep.py. Light models of old masonry, built from the walls' own plan in the game's axes (metres, x, y up, z): courses that step where a wall is broken, string
courses, openings with dressed frames and real depth, blocks and fallen heaps, each face knowing what it is made of (keep_tiles.py) and how open to the sky it is (rays).
A wall is a Wall: P(x, v, w) gives the place x metres along it, v up, w = 1 its outer face, -1 its inner one."""
import numpy as np, math, base64, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from keep_tiles import edges, ASH
F = np.float32; LAY = dict(ashlar=0, block=1, paving=2, core=3); E0 = edges(ASH['seed'], ASH['W'], ASH['hs']); TW = ASH['W']
def lines(a, b):
    "the tile's own course lines between two heights (a and b themselves included)"
    k = np.concatenate([E0[:-1] + TW * i for i in range(-2, 8)]); k = k[(k > a + .16) & (k < b - .16)]; return [a, *k.tolist(), b]
def sst(a, b, x): t = min(1.0, max(0.0, (x - a) / (b - a))); return t * t * (3 - 2 * t)
def h1(*k): v = math.sin(sum(x * c for x, c in zip(k, (12.9898, 78.233, 37.719, 94.673))) + 4.1) * 43758.5453; return v - math.floor(v)
def n1(x, seed=0): i = math.floor(x); f = x - i; f = f * f * (3 - 2 * f); return (h1(i, seed) * (1 - f) + h1(i + 1, seed) * f) * 2 - 1
def cross(a, b): return (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0])

class Mesh:
    def __init__(s, lod=0): s.lod = lod; s.f = []          # faces: (points, uvs, layer, tone, moss, forced ao or None)
    def face(s, p, uv, lay='ashlar', tone=.5, moss=0.0, ao=None): s.f.append((p, uv, LAY[lay], tone, moss, ao)); return s
    def quad(s, a, b, c, d, uv, lay='ashlar', tone=.5, moss=0.0, ao=None): return s.face([a, b, c, d], uv, lay, tone, moss, ao)

    # ---- a wall's faces
    def strip(s, W, w, a, b, v0, v1, lay='ashlar', tone=.5, moss=0.0, d0=0.0, d1=0.0, ao=None, flip=False):
        "an upright stretch of the wall's outer (w = 1) or inner (w = -1) face, d metres in front of it"
        n = max(1, math.ceil((b - a) / W.step - 1e-6)) if W.step else 1
        for i in range(n):
            x0, x1 = a + (b - a) * i / n, a + (b - a) * (i + 1) / n; q = [W.P(x0, v0, w, d0), W.P(x1, v0, w, d0), W.P(x1, v1, w, d1), W.P(x0, v1, w, d1)]; k = W.k; uv = [(x0 * k, v0), (x1 * k, v0), (x1 * k, v1), (x0 * k, v1)]
            if (w * W.hand < 0) != flip: q = q[::-1]; uv = [(-u, v) for u, v in uv[::-1]]
            s.quad(*q, uv, lay, tone, moss, ao)
    def grid(s, W, w, xs, vs, holes=(), **k):
        xs, vs = sorted(set(np.round(xs, 4))), sorted(set(np.round(vs, 4)))
        for i in range(len(xs) - 1):
            for j in range(len(vs) - 1):
                x, v = (xs[i] + xs[i + 1]) / 2, (vs[j] + vs[j + 1]) / 2
                if any(a < x < b and c < v < d for a, b, c, d in holes): continue
                s.strip(W, w, xs[i], xs[i + 1], vs[j], vs[j + 1], **k)
    def face_wall(s, W, w, x0, x1, vs, holes=(), dx=2.1, **k):
        "one face, its columns cut at each opening's sides, row by row (a row only where an opening is)"
        vs = sorted(set(np.round(list(vs) + [q for h in holes for q in h[2:] if vs[0] < q < vs[-1]], 4))); dx = dx if not s.lod else dx * 3
        for v0, v1 in zip(vs[:-1], vs[1:]):
            hs = [h for h in holes if h[2] < (v0 + v1) / 2 < h[3]]; xs = [x0, x1] + [q for h in hs for q in h[:2]]; n = max(1, round((x1 - x0) / dx)); xs += [q for q in (x0 + (x1 - x0) * i / n for i in range(1, n)) if all(abs(q - r) > .35 for r in xs)]; s.grid(W, w, xs, [v0, v1], hs, **k)
    def across(s, W, a, b, v, w0=1, w1=-1, lay='core', tone=.5, moss=.5, up=True, d0=0.0, d1=0.0, uvk=1.0):
        "a flat stretch through the wall's thickness: tops and ledges (up) or undersides"
        n = max(1, math.ceil((b - a) / W.step - 1e-6)) if W.step else max(1, round((b - a) / 2.6)) if not s.lod else 1
        for i in range(n):
            x0, x1 = a + (b - a) * i / n, a + (b - a) * (i + 1) / n; j = (lambda x: .0) if s.lod else (lambda x: .03 * n1(x * 2.3 + v)); q = [W.P(x0, v + j(x0), w1, d1), W.P(x1, v + j(x1), w1, d1), W.P(x1, v + j(x1 + 9), w0, d0), W.P(x0, v + j(x0 + 9), w0, d0)]; dd = math.dist(q[0], q[3]); uv = [(x0 * uvk, 0), (x1 * uvk, 0), (x1 * uvk, dd), (x0 * uvk, dd)]
            nrm = cross([q[1][c] - q[0][c] for c in range(3)], [q[3][c] - q[0][c] for c in range(3)])
            if (nrm[1] > 0) != up: q, uv = q[::-1], uv[::-1]
            s.quad(*q, uv, lay, tone, moss)
    def end(s, W, x, v0, v1, sg, lay='core', tone=.5, moss=0.0, w0=1, w1=-1):
        "the wall's end at x, looking along it (sg = 1: toward more x)"
        q = [W.P(x, v0, w0), W.P(x, v0, w1), W.P(x, v1, w1), W.P(x, v1, w0)]; dd = math.dist(q[0], q[1]); uv = [(0, v0), (dd, v0), (dd, v1), (0, v1)]; nrm = cross([q[1][c] - q[0][c] for c in range(3)], [q[3][c] - q[0][c] for c in range(3)]); a, b = W.P(x - .05, v0, 0), W.P(x + .05, v0, 0); t = sum((b[c] - a[c]) * nrm[c] for c in range(3)) * sg
        if t < 0: q, uv = q[::-1], uv[::-1]
        s.quad(*q, uv, lay, tone, moss)

    # ---- the broken top of a wall: courses that stand or are gone, stone by stone
    def crest(s, W, x0, x1, base, top, seed=1, ends=(False, False), ring=False, vmax=None, moss=.65, core='core', cut=None):
        """from the level `base` up: top(x) = how high the wall stands there. ends: whether each end is open (a face is made); ring: x runs round and meets itself. Returns the highest course"""
        V = lines(base, vmax if vmax else max(top(x0 + (x1 - x0) * i / 200) for i in range(201)) + .6); V = V[::1] if not s.lod else [V[0], *V[2:-1:2], V[-1]] if len(V) > 3 else V; g = np.random.default_rng(seed); prev = [(x0, x1)]
        for k in range(len(V) - 1):
            v0, v1 = V[k], V[k + 1]; vm = v0 + (v1 - v0) * .55; x = x0; run = []; w = lambda: g.uniform(.5, 1.05) * (2.2 if s.lod else 1)
            while x < x1 - 1e-6:
                e = x + w(); e = x1 if x1 - e < .4 else e
                if top((x + e) / 2) + (g.random() - .5) * .34 >= vm:
                    if run and abs(run[-1][1] - x) < 1e-6: run[-1][1] = e
                    else: run.append([x, e])
                x = e
            run = [[max(a, p), min(b, q)] for a, b in run for p, q in prev if min(b, q) - max(a, p) > .24]
            for a, b in run:
                for w_ in (1, -1): s.strip(W, w_, a, b, v0, v1)
                full = ring and b - a > x1 - x0 - 1e-6
                if not full:
                    if a > x0 + 1e-6 or ends[0] or ring: s.end(W, a, v0, v1, -1, tone=.4 + .2 * h1(a, k), lay='block' if h1(a, k, 3) < .5 else 'core')
                    if b < x1 - 1e-6 or ends[1] or ring: s.end(W, b, v0, v1, 1, tone=.4 + .2 * h1(b, k), lay='block' if h1(b, k, 3) < .5 else 'core')
            for p, q in prev:      # what the course above leaves bare
                x = p
                for a, b in sorted(r for r in run if r[0] >= p - 1e-6 and r[1] <= q + 1e-6) + [[q, q]]:
                    if a - x > .02: s.across(W, x, a, v0, lay=core, moss=moss, tone=.5)
                    x = b
            prev = [tuple(r) for r in run]
            if not run: break
        for p, q in prev: s.across(W, p, q, V[-1], lay=core, moss=moss)

    # ---- dressed work
    def string(s, W, w, a, b, v0, v1, proud, stone=1.25, moss=.35, slope=.6, ends=True):
        "a projecting course, stone by stone: underside, face, weathered top"
        if s.lod: s.strip(W, w, a, b, v0, v1, 'block', .55, d0=proud * .8, d1=proud * .5); return
        n = max(1, round((b - a) / stone)); h = v1 - v0
        for i in range(n):
            x0, x1 = a + (b - a) * i / n, a + (b - a) * (i + 1) / n; t = .30 + .4 * h1(i, v0, a); j = .012 * (h1(i, v0, 7) - .5); pr = [(0, v0), (proud + j, v0 + h * .22), (proud + j, v1 - h * slope * .6), (.0, v1)]
            for (d0, a0), (d1, a1), m in zip(pr[:-1], pr[1:], (0, 0, moss)): s.strip(W, w, x0, x1, a0, a1, 'block', t, m, d0, d1)
    def stone(s, W, w, x0, x1, v0, v1, d0, d1, bev=.03, lay='block', tone=None, moss=0.0, sides='lrtb', topmoss=.4):
        "a block set on (or in) the wall's face, standing out from d0 to d1, its edges worn round"
        k = w * W.hand; tone = tone if tone is not None else .3 + .4 * h1(x0, v0); P = lambda x, v, d: W.P(x, v, w, d); B = 0 if s.lod else bev; fr = [(x0 + B, v0 + B), (x1 - B, v0 + B), (x1 - B, v1 - B), (x0 + B, v1 - B)]; ou = [(x0, v0), (x1, v0), (x1, v1), (x0, v1)]; o = h1(x0, v1) * 7
        def q(L, m=moss): p = [P(*a) for a in L]; uv = [(a[0] + o, a[1] + (d1 - a[2])) for a in L]; p, uv = (p[::-1], uv[::-1]) if k < 0 else (p, uv); s.face(p, uv, lay, tone, m)
        q([(*a, d1) for a in fr])
        for i, nm in enumerate('brtl'):
            if nm not in sides: continue
            a, b = i, (i + 1) % 4; m = topmoss if nm == 't' else moss
            if B: q([(*ou[a], d1 - B), (*ou[b], d1 - B), (*fr[b], d1), (*fr[a], d1)], m)
            q([(*ou[a], d0), (*ou[b], d0), (*ou[b], d1 - B), (*ou[a], d1 - B)], m)
    def opening(s, W, w, u0, u1, v0, vs, kind='flat', depth=.5, frame=.28, proud=.05, back='dark', sill=True, rise=None, n=5, splay=0.0, lay='block'):
        """an opening in one face: jambs, a flat or pointed head, a sill, a real recess of `depth`; back: 'dark' | 'none' (open right through) | 'wall'. vs: the height of the head (flat) or of the springing.
        Returns the hole to leave in the face: (x0, x1, v0, v1)"""
        c, hw = (u0 + u1) / 2, (u1 - u0) / 2; pt = kind == 'point'; R = 2 * hw; up = R * math.sin(math.pi / 3) if rise is None else rise; f = frame; n = n if not s.lod else 2; k = w * W.hand; kk = W.k
        P = lambda x, v, d: W.P(x, v, w, d)
        def q(L, lay_=lay, tone=.5, moss=0.0, ao=None, uv=None):
            p = [P(*a) for a in L]; uv = uv or [(a[0] * kk, a[1]) for a in L]
            if k < 0: p, uv = p[::-1], [(-u, v) for u, v in uv[::-1]]
            s.face(p, uv, lay_, tone, moss, ao)
        arc = [(hw, vs)] if not pt else [(hw * 2 * math.cos(math.pi / 3 * i / n) - hw, vs + up * math.sin(math.pi / 3 * i / n) / math.sin(math.pi / 3)) for i in range(n + 1)]      # the right half, from springing to point
        ex = [(hw + f, vs)] if not pt else [((2 * hw + f) * math.cos(t) - hw, vs + (2 * hw + f) * math.sin(t) * up / (R * math.sin(math.pi / 3))) for t in [math.acos(hw / (2 * hw + f)) * i / n for i in range(n + 1)]]
        top = ex[-1][1] if pt else vs + f * 1.15; hole = (u0 - f, u1 + f, v0 - (f * .9 if sill else 0), top); pr = proud if not s.lod else 0
        if not s.lod:
            js = lines(v0, vs) if vs - v0 > .5 else [v0, vs]
            for sg in (-1, 1):
                for i in range(len(js) - 1):
                    t = .32 + .4 * h1(i, u0, sg, v0); a, b = (c + hw, c + hw + f) if sg > 0 else (c - hw - f, c - hw); q([(a, js[i], pr), (b, js[i], pr), (b, js[i + 1], pr), (a, js[i + 1], pr)], tone=t); e = b if sg > 0 else a; L = [(e, js[i], pr), (e, js[i], 0), (e, js[i + 1], 0), (e, js[i + 1], pr)]; q(L if sg > 0 else L[::-1], tone=t)
                if pt:
                    for i in range(n):
                        t = .32 + .4 * h1(i, u1, sg, vs); L = [(c + sg * arc[i][0], arc[i][1], pr), (c + sg * ex[i][0], ex[i][1], pr), (c + sg * ex[i + 1][0], ex[i + 1][1], pr), (c + sg * arc[i + 1][0], arc[i + 1][1], pr)]; q(L if sg > 0 else L[::-1], tone=t, uv=None); L = [(c + sg * ex[i][0], ex[i][1], pr), (c + sg * ex[i][0], ex[i][1], 0), (c + sg * ex[i + 1][0], ex[i + 1][1], 0), (c + sg * ex[i + 1][0], ex[i + 1][1], pr)]; q(L if sg > 0 else L[::-1], tone=t, moss=.2)
                        L = [(c + sg * ex[i][0], ex[i][1], 0), (c + sg * (hw + f), ex[i][1], 0), (c + sg * (hw + f), ex[i + 1][1], 0), (c + sg * ex[i + 1][0], ex[i + 1][1], 0)]
                        if i: q(L if sg > 0 else L[::-1], 'ashlar')
                        else: L = [L[0], L[2], L[3]]; q(L if sg > 0 else L[::-1], 'ashlar')
            if not pt: q([(u0 - f, vs, pr), (u1 + f, vs, pr), (u1 + f, top, pr), (u0 - f, top, pr)], tone=.6); q([(u0 - f, top, pr), (u1 + f, top, pr), (u1 + f, top, 0), (u0 - f, top, 0)], tone=.6, moss=.3); [q(L, tone=.6) for L in ([(u1 + f, vs, pr), (u1 + f, vs, 0), (u1 + f, top, 0), (u1 + f, top, pr)], [(u0 - f, vs, 0), (u0 - f, vs, pr), (u0 - f, top, pr), (u0 - f, top, 0)])]
            if sill: s.stone(W, w, u0 - f, u1 + f, v0 - f * .9, v0, -.02, pr + .07, .025, tone=.55, topmoss=.5)
        else: f = 0
        if s.lod:
            hole = (u0, u1, v0, arc[-1][1]); 
            for sg in (-1, 1):
                for i in range(len(arc) - 1): L = [(c + sg * arc[i][0], arc[i][1], 0), (c + sg * hw, arc[i][1], 0), (c + sg * hw, arc[i + 1][1], 0), (c + sg * arc[i + 1][0], arc[i + 1][1], 0)]; L = L if i else [L[0], L[2], L[3]]; q(L if sg > 0 else L[::-1], 'ashlar')
        # the recess: jambs, head, sill, back
        so = lambda x: c + (x - c) * (1 - splay); out = [(c + hw, v0)] + [(c + a, b) for a, b in arc] + [(c - a, b) for a, b in arc[::-1][1 if pt else 0:]] + [(c - hw, v0)]
        if not s.lod and depth > .7 and vs - v0 > 1.2: J = lines(v0, vs); out = [(c + hw, y) for y in J[:-1]] + out[1:-1] + [(c - hw, y) for y in J[:-1][::-1]]      # its jambs stone by stone
        for i in range(len(out) - 1):
            a, b = out[i], out[i + 1]; dl = math.hypot(a[0] - b[0], a[1] - b[1]); lo = i * .9; q([(*a, pr), (*b, pr), (so(b[0]), b[1], -depth), (so(a[0]), a[1], -depth)], tone=.3 + .34 * h1(i, u0, v0), uv=[(lo, 0), (lo + dl, 0), (lo + dl, depth), (lo, depth)])
        q([(c - hw, v0, pr), (c + hw, v0, pr), (so(c + hw), v0, -depth), (so(c - hw), v0, -depth)], tone=.45, moss=.35, uv=[(0, 0), (2 * hw, 0), (2 * hw, depth), (0, depth)])
        if back != 'none':
            m = [(so(c - a), b) for a, b in arc]; mr = [(so(c + a), b) for a, b in arc]; lay_, ao, t = ('block', .03, .2) if back == 'dark' else ('ashlar', None, .4); q([(so(c - hw), v0, -depth), (so(c + hw), v0, -depth), (so(c + hw), vs, -depth), (so(c - hw), vs, -depth)], lay_, t, ao=ao)
            for i in range(len(arc) - 1): L = [(*m[i], -depth), (*mr[i], -depth), (*mr[i + 1], -depth), (*m[i + 1], -depth)]; q(L if i < len(arc) - 2 else L[:3], lay_, t, ao=ao)
        return hole

    # ---- loose stone
    def rock(s, at, size, turn=(0, 0, 0), bev=.12, seed=1, lay='block', moss=.35, tone=None, sharp=0.0):
        "a fallen block: a box with its edges and corners broken off, a little askew"
        g = np.random.default_rng(int(seed * 977) % 2 ** 31); h = np.array(size) / 2; tone = tone if tone is not None else g.uniform(.25, .75); c = {}; ca, cb, cc = [math.cos(t) for t in turn]; sa, sb, sc = [math.sin(t) for t in turn]
        Ry = np.array([[ca, 0, sa], [0, 1, 0], [-sa, 0, ca]]); Rx = np.array([[1, 0, 0], [0, cb, -sb], [0, sb, cb]]); Rz = np.array([[cc, -sc, 0], [sc, cc, 0], [0, 0, 1]]); M = Ry @ Rx @ Rz; b = min(h) * bev * 2; W = g.uniform(-.09, .09, (8, 3)) * h
        def v(sx, sy, sz, ax):      # each corner has three points, one on each face's inset
            i = (sx > 0) * 4 + (sy > 0) * 2 + (sz > 0); p = np.array([sx, sy, sz]) * h + W[i]; q = p.copy(); bb = b * (.6 + .9 * h1(i, seed));
            for a in range(3):
                if a != ax: q[a] -= (sx, sy, sz)[a] * bb
            return tuple(np.array(at) + M @ q)
        def add(L): 
            a, b_, c_ = (np.array(L[k]) for k in (0, 1, 2)); n = np.cross(b_ - a, c_ - a); mid = np.mean(np.array(L), 0) - at; L = L if n @ mid > 0 else L[::-1]; n = np.abs(np.cross(np.array(L[1]) - L[0], np.array(L[2]) - L[0])); ax = int(np.argmax(n)); u, w = [(2, 1), (0, 2), (0, 1)][ax]; o = seed * 1.7; up = np.cross(np.array(L[1]) - L[0], np.array(L[2]) - L[0]); up = up[1] / (np.linalg.norm(up) + 1e-9); s.face(L, [(p[u] + o, p[w]) for p in L], lay, tone, moss * max(0, up))
        S = (-1, 1)
        for ax in range(3):
            for sg in S:
                q = []
                for a, b2 in ((-1, -1), (1, -1), (1, 1), (-1, 1)): k = [0, 0, 0]; k[ax] = sg; k[(ax + 1) % 3] = a; k[(ax + 2) % 3] = b2; q.append(v(*k, ax))
                add(q)
        if s.lod or bev < .05: return
        for ax in range(3):      # the twelve worn edges, the eight corners
            a1, a2 = (ax + 1) % 3, (ax + 2) % 3
            for p in S:
                for r in S:
                    k0, k1 = [0, 0, 0], [0, 0, 0]; k0[ax], k1[ax] = -1, 1; k0[a1] = k1[a1] = p; k0[a2] = k1[a2] = r; add([v(*k0, a1), v(*k1, a1), v(*k1, a2), v(*k0, a2)])
        for a in S:
            for b2 in S:
                for d in S: add([v(a, b2, d, 0), v(a, b2, d, 1), v(a, b2, d, 2)])
    def heap(s, at, height, half, seed, yaw=0.0, n=20):
        "what fell: a low bank of rubble with the larger blocks lying on it"
        g = np.random.default_rng(seed); cy, sy = math.cos(yaw), math.sin(yaw); hh = lambda x, z: height * max(0, 1 - (x * x + z * z)) ** .8 * (.8 + .2 * n1(x * 3 + seed, seed) + .15 * n1(z * 4 + 7, seed)); na, nr = (12, 4) if not s.lod else (6, 2); w = lambda x, z, y: (at[0] + (x * half[0] * cy + z * half[1] * sy), y, at[2] + (-x * half[0] * sy + z * half[1] * cy))
        G = [[(r / nr * 1.12 * math.cos(a / na * 6.2832) * (1 + .12 * n1(a * 1.3, seed)), r / nr * 1.12 * math.sin(a / na * 6.2832) * (1 + .12 * n1(a * 1.3, seed))) for a in range(na)] for r in range(nr + 1)]; pt = lambda r, a: (lambda q: w(q[0], q[1], hh(*q) * .8 - (.12 if r == nr else 0)))(G[r][a % na])
        for r in range(nr):
            for a in range(na):
                L = [pt(r, a), pt(r, a + 1), pt(r + 1, a + 1), pt(r + 1, a)]; L = L if r else [L[0], L[2], L[3]]; nn = cross([L[1][c] - L[0][c] for c in range(3)], [L[2][c] - L[0][c] for c in range(3)]); L = L if nn[1] > 0 else L[::-1]; s.face(L, [(p[0], p[2]) for p in L], 'core', .5, .25 + .6 * h1(r, a, seed))
        for i in range(n if not s.lod else n // 4):
            t = g.uniform(0, 6.28); r = math.sqrt(g.random()) * 1.05; x, z = r * math.cos(t), r * math.sin(t); k = g.uniform(.6, 1.25) * (1.0 if not s.lod else 1.5); sz = (g.uniform(.5, .95) * k, g.uniform(.3, .5) * k, g.uniform(.35, .6) * k); s.rock(w(x, z, hh(x, z) * .8 + sz[1] * .18), sz, (g.uniform(0, 6.28), g.uniform(-.5, .5), g.uniform(-.5, .5)), seed=seed * 31 + i, moss=.5, bev=.12 if i % 3 == 0 else .02)

# ---------------------------------------------------------------- walls
class Flat:
    "a straight wall along x: middle z = zc, half its thickness th(v), its outer face toward sg * z"
    step = 0; k = 1.0
    def __init__(s, th, zc=0.0, sg=-1): s.th = th if callable(th) else (lambda v, t=th: t); s.zc, s.sg = zc, sg; s.hand = sg
    def P(s, x, v, w, d=0.0): return (x, v, s.zc + s.sg * (s.th(v) + d) * w) if abs(w) == 1 else (x, v, s.zc + s.sg * s.th(v) * w)
class Turn:
    "a wall turned and moved: x runs from `o` along `u`, its outer face looks along n = (n0, n1) on the ground"
    step = 0; k = 1.0
    def __init__(s, th, o, n): s.th = th if callable(th) else (lambda v, t=th: t); s.o, s.n = o, n; s.u = (n[1], -n[0]); s.hand = 1
    def P(s, x, v, w, d=0.0): t = (s.th(v) + d) * w if abs(w) == 1 else s.th(v) * w; return (s.o[0] + s.u[0] * x + s.n[0] * t, v, s.o[1] + s.u[1] * x + s.n[1] * t)
class Round:
    "a round (or many-sided) wall: x metres round it at radius R, from +z toward +x; ro(v), ri(v) its two faces"
    def __init__(s, R, ro, ri, step=1.0, sides=0):
        s.R, s.ro, s.ri, s.step, s.sides, s.hand = R, ro, ri, step, sides, 1; s.C = 2 * math.pi * R if not sides else 2 * sides * R * math.sin(math.pi / sides); s.k = round(s.C / TW) * TW / s.C; s.side = s.C / sides if sides else 0
    def P(s, x, v, w, d=0.0):
        r = (s.ro(v) + d) if w == 1 else (s.ri(v) - d) if w == -1 else s.ri(v) + (s.ro(v) - s.ri(v)) * (w + 1) / 2
        if not s.sides: a = x / s.R; return (math.sin(a) * r, v, math.cos(a) * r)
        i = math.floor(x / s.side + 1e-7); t = x / s.side - i; A = 2 * math.pi / s.sides; a0, a1 = (i - .5) * A, (i + .5) * A; return ((math.sin(a0) * (1 - t) + math.sin(a1) * t) * r, v, (math.cos(a0) * (1 - t) + math.cos(a1) * t) * r)      # corners at (i +- 1/2): the middle of face 0 looks to +z

# ---------------------------------------------------------------- finish: light and dark, normals, packing
def finish(m, ground=0.0, reach=2.6, rays=40, crease=42):
    import bpy; from mathutils.bvhtree import BVHTree; from mathutils import Vector
    P = [p for f in m.f for p in f[0]]; T = []; i = 0
    for f in m.f: n = len(f[0]); T += [(i, i + k, i + k + 1) for k in range(1, n - 1)]; i += n
    b = max(abs(c) for p in P for c in (p[0], p[2])) + 9; q = len(P); bvh = BVHTree.FromPolygons(P + [(-b, ground, -b), (b, ground, -b), (b, ground, b), (-b, ground, b)], T + [(q, q + 1, q + 2), (q, q + 2, q + 3)])
    a = np.arange(rays) + .5; z = np.sqrt(1 - a / rays); r = np.sqrt(a / rays); th = a * 2.39996; H = np.stack([np.cos(th) * r, np.sin(th) * r, z], 1); C = []
    N = []; A = []
    for f in m.f:
        p = np.array(f[0], float); n = np.zeros(3)
        for k in range(1, len(p) - 1): n += np.cross(p[k] - p[0], p[k + 1] - p[0])
        l = np.linalg.norm(n); N.append(n / l if l > 1e-9 else np.array([0, 1., 0])); A.append(l / 2)
    keep = [i for i in range(len(m.f)) if A[i] > 1e-5]; ao = {}
    for i in keep:
        f = m.f[i]; p = np.array(f[0], float); n = N[i]; c = p.mean(0)
        if f[5] is not None: ao[i] = [f[5]] * len(p); continue
        t = np.cross(n, (0, 1, 0) if abs(n[1]) < .9 else (1, 0, 0)); t /= np.linalg.norm(t); b_ = np.cross(n, t); D = H[:, :1] * t + H[:, 1:2] * b_ + H[:, 2:] * n; o = []
        for v in p:
            q = v + (c - v) * min(.22, .25 / max(np.linalg.norm(c - v), .25)) + n * .06; s = 0.0
            for d in D:
                h = bvh.ray_cast(Vector(q), Vector(d), reach)
                if h[0] is not None: s += 1 - (h[3] / reach) ** 1.2
            o.append(1 - s / rays)
        ao[i] = o
    # smooth across what bends gently, and across the worn edges of a stone
    from collections import defaultdict
    at = defaultdict(list); key = lambda p: (round(p[0] * 500), round(p[1] * 500), round(p[2] * 500))
    for i in keep:
        for j, p in enumerate(m.f[i][0]): at[key(p)].append((i, j))
    cc = math.cos(math.radians(crease)); ix = {}; V, NN, UV, S, I = [], [], [], [], []
    for i in keep:
        p, uv, lay, tone, moss, fa = m.f[i]; c = []
        for j in range(len(p)):
            near = [(a_, b_) for a_, b_ in at[key(p[j])] if N[a_] @ N[i] > cc]; n = sum(N[a_] * A[a_] ** .5 for a_, _ in near); n = n / max(np.linalg.norm(n), 1e-9); o = ao[i][j] if fa is not None else float(np.mean([ao[a_][b_] for a_, b_ in near if m.f[a_][5] is None] or [ao[i][j]])); k = (key(p[j]), tuple(np.round(n * 60).astype(int)), tuple(np.round(uv[j], 3)), lay, round(tone, 2), round(moss, 2), round(o, 2))
            if k not in ix: ix[k] = len(V); V.append(p[j]); NN.append(n); UV.append(uv[j]); S.append((np.clip(o, 0, 1) * 255, min(1, moss) * 255, tone * 255, lay * 60 + 30))
            c.append(ix[k])
        for k in range(1, len(c) - 1): I.append((c[0], c[k], c[k + 1]))
    return np.array(V, F), np.array(NN, F), np.array(UV, F), np.array(S), np.array(I)
def pack(near, far):
    P = np.concatenate([near[0], far[0]]); U = np.concatenate([near[2], far[2]]); b = np.concatenate([P.min(0), P.max(0)]); u = np.concatenate([U.min(0), U.max(0)]); b64 = lambda a: base64.b64encode(a.tobytes()).decode()
    def one(m): V, N, T, S, I = m; assert len(V) < 65536; return dict(verts=len(V), tris=len(I), pos=b64(np.round(65535 * (V - b[:3]) / (b[3:] - b[:3])).astype(np.uint16)), nrm=b64(np.round(127 * N).astype(np.int8)), uv=b64(np.round(65535 * (T - u[:2]) / np.maximum(u[2:] - u[:2], 1e-6)).astype(np.uint16)), st=b64(np.round(S).astype(np.uint8)), idx=b64(I.astype(np.uint16)))
    return dict(bbox=[round(float(x), 5) for x in b], uvbox=[round(float(x), 5) for x in u], near=one(near), far=one(far))
