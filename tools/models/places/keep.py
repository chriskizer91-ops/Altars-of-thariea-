"""keep: Hearthstone Keep of the Heartisle, its ten pieces built again on Eleven Altars' own plan (heartisle/layout.mjs and bake/pieces/*.mjs: same lengths, thicknesses, heights,
openings, breaches; what stops a witch and what she stands on is not here and does not change). Dressed courses, plinths, string courses, corbels, capped battlements, framed windows with
real depth, quoins, tops that step down stone by stone where they are broken, and rubble of real blocks. Worn stone from places/keep_tiles.py.
   python places/keep.py [names]     -> work/h/causeway/kits/keep_pieces.js, a sheet of numbers on the screen"""
import sys, os, json, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from keep_kit import *
PI = math.pi; KITS = '/home/claude/work/h/causeway/kits/'; TMP = '/tmp/causeway/keep/'; RAG = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'keep_tops.json')))
def rag(name, a): t = RAG[name]; q = (a / (2 * PI) % 1) * 720; i = int(q); f = q - i; return t[i % 720] * (1 - f) + t[(i + 1) % 720] * f      # Eleven Altars' own broken tops, by angle

# ---------------------------------------------------------------- the ring wall
def curtain(m, o):
    L, YW, G = 28.5, 10.2, -1.2; lod = m.lod; W = Flat(lambda v: 1.55 + .10 * (1 - max(0, v) / YW) + .16 * sst(1.22, 1.0, v)); base = [G, 1.0, 1.22]; vs = [G, 1.0, 1.22, 4.4, 7.4, 9.62] if not lod else [G, 1.2, YW]
    gate, b = o == 'gate', o == 'b'; brk = [] if gate else [(-16.9, -9.7)] if b else [(-9.6, 6.7)]
    if b: top = lambda x: YW - .75 * sst(-16.9, -15.4, x) * sst(-9.7, -11.2, x) - .25 * max(0, n1(x * 1.7, 4))
    else:
        S = [(-28.5, -8.2, YW), (-8.2, -5, 8.9), (-5, -1.2, 6.6), (-1.2, 2.6, 5.6), (2.6, 5.4, 7.6), (5.4, 28.5, YW)]
        def top(x): h = next(q[2] for q in S if q[0] <= x <= q[1]); p = [q for q in S if q[0] <= x <= q[1]][0]; i = S.index(p); d = (S[i - 1][2] - h) * sst(1.1, 0, x - p[0]) * .7 if i and S[i - 1][2] > h and p[2] < YW else 0; e = (S[i + 1][2] - h) * sst(1.1, 0, p[1] - x) * .7 if i < 5 and S[i + 1][2] > h and p[2] < YW else 0; r = max(0, 1.4 - min(abs(x + 8.2), abs(x - 5.4))) * .9 if p[2] == YW else 0; return h + max(d, e) - .45 * max(0, n1(x * 1.9, 3)) - r
    piers = [(-7.6, -3.0), (3.0, 7.6)]; spans = [(-L, -7.5), (7.5, L)] if gate else [(-L, L)]; holes = {1: [], -1: []}
    # loops for the bowmen: narrow outside, wide inside
    lx = [x for x in ([-24.5, -18, -11.5, 11.5, 18, 24.5] if gate else [-24.6, -19.9, -5.2, .2, 6.2, 12.6, 19, 25] if b else [-25, -18.6, -12.4, 10, 16.4, 22.8])]
    for x in lx:
        if any(p - 1 < x < q + 1 for p, q in brk): continue
        holes[1].append(m.opening(W, 1, x - .085, x + .085, 4.3, 6.1, 'flat', .55, .26, .035)); 
        if not lod: holes[-1].append(m.opening(W, -1, x - .42, x + .42, 3.9, 5.5, 'point', .75, .26, .04, splay=.55, rise=.62, n=3))
    for a, c in spans:
        cuts = [a, c] + [q for r in brk for q in r if a < q < c]
        for x0, x1 in zip(sorted(cuts)[:-1], sorted(cuts)[1:]):
            bk_ = any(p <= (x0 + x1) / 2 <= q for p, q in brk); lo = (8.55 if b else 4.75)
            for w in (1, -1): m.face_wall(W, w, x0, x1, [v for v in vs if v < lo - .3] + [lo] if bk_ else vs + ([YW] if not lod else []), [h for h in holes[w] if x0 < h[0] < x1])
            if bk_: m.crest(W, x0, x1, lo, top, seed=5 + b, vmax=YW)
            else: m.across(W, x0, x1, YW, w0=.25, w1=-1, lay='paving', moss=.45); 
    for a, c in spans:      # the walk's edge inside, the course under the parapet outside
        for p, q in ([(a, c)] if not brk else [(a, brk[0][0]), (brk[0][1], c)]):
            m.string(W, -1, p, q, 9.72, YW + .02, .13); m.string(W, 1, p, q, 9.62, 9.98, .12)
    # the parapet and its battlements
    PW = Flat(.33, -.92); gaps = [(-17.0, -9.6), (6.6, 8.4), (21.8, 23.0)] if b else [(-7.4, 7.4)] if gate else [(-8.9, 5.9), (17.2, 19.1)]; px = -L + .05; runs = []
    for g0, g1 in gaps + [(L - .05, L)]:
        if g0 - px > .8: runs.append((px, g0))
        px = g1
    for x0, x1 in runs:
        oa, ob = x0 > -L + 1, x1 < L - 1; T = lambda x: 11.25 - (.75 * sst(x0 + 1.0, x0, x) if oa else 0) - (.8 * sst(x1 - 1.0, x1, x) if ob else 0); a, c = x0 + (1.3 if oa else 0), x1 - (1.3 if ob else 0)
        for w in (1, -1): m.face_wall(PW, w, a, c, [YW - (.25 if w > 0 else 0), 11.13], dx=2.55)
        for p, q in ([(x0, a)] if oa else []) + ([(c, x1)] if ob else []): m.crest(PW, p, q, YW - .2, T, seed=int(p * 7) % 97, ends=(p == x0, q == x1), vmax=11.25, core='block')
        n = round((c - a) / 1.28); mer = []; x = x0 + .9
        while x < x1 - .9:
            k = int(math.floor((x + 40) * 7.3 + .5)); lost = ((k * 2654435761) & 0xffffffff) % 100 < 22; br = ((k * 40503) & 0xffffffff) % 100 < 30
            if not lost: mer.append((x, br, k))
            x += 2.55
        for i in range(n) if not lod else []:      # the coping between and under them
            p, q = a + (c - a) * i / n, a + (c - a) * (i + 1) / n
            if any(p > x - .66 and q < x + .66 for x, *_ in mer): continue
            cap(m, PW, p + .006, q - .006, 11.10, .15, .07, k=i + int(a))
        if lod: m.across(PW, a, c, 11.2, lay='block', moss=.4); 
        for x, br, k in mer:
            h = 12.42 if not br else 11.75 + .35 * h1(k, 2); ya = 11.2; e = .65
            for w in (1, -1): m.strip(PW, w, x - e, x + e, ya, h)
            for sg in (-1, 1): m.end(PW, x + sg * e, ya, h, sg, lay='block')
            if br: m.across(PW, x - e, x + e, h, lay='core', moss=.6); m.lod or m.rock((x - .2, h + .1, -.92 + .05), (.62, .34, .5), (.1, .05, .06), seed=k)
            elif lod: m.across(PW, x - e, x + e, h + .1, lay='block', moss=.5)
            else: cap(m, PW, x - e - .07, x + e + .07, h, .17, .08, k=k, pitch=.09)
    if gate:
        for i, (x0, x1) in enumerate(piers):
            T = 15.6 if i == 0 else 12.4; GW = Flat(lambda v: 2.5 + .07 * (1 - max(0, v) / T) + .16 * sst(1.6, 1.35, v)); GW.pl = (1.35, 1.6); sp = 13.2 if i == 0 else 10.4; tp = (lambda x: 15.75 - .9 * sst(-4.6, -3.0, x) - .4 * max(0, n1(x * 2.1, 2))) if i == 0 else (lambda x: 12.6 - .9 * sst(5.4, 3.0, x) - .45 * max(0, n1(x * 2.3, 5)))
            hs = {1: [], -1: []}; xc = (x0 + x1) / 2
            for w in (1, -1): hs[w].append(m.opening(GW, w, xc - .09, xc + .09, 4.2, 6.0, 'flat', .55, .28, .04))
            for w in (1, -1): m.face_wall(GW, w, x0, x1, [G, 1.35, 1.6, 4, 7.9, 11, sp] if not lod else [G, sp], [h for h in hs[w]], dx=2.3)
            for sg, x in ((-1, x0), (1, x1)):
                for a, c in ([(G, 1.6), (1.6, 7.9), (7.9, sp)] if not lod else [(G, sp)]): pend(m, GW, x, a, c, sg)
            m.crest(GW, x0, x1, sp, tp, seed=21 + i, ends=(True, True))
            for a, c, pr in ((8.0, 8.38, .14), (1.36, 1.62, .07)): ringstring(m, GW, x0, x1, a, c, pr)
            if not lod: quoins(m, GW, x0, x1, 1.65, sp, seed=i)
        # the arch's left half still springing from the left pier, stone by stone, broken short of the crown
        cx, r0, r1 = 3.0, 6.0, 6.92; a0, a1 = PI, math.acos(-cx / 6.45) + .12; n = 11 if not lod else 4; pt = lambda r, a, z: (cx + math.cos(a) * r, 8.35 + math.sin(a) * r, z)
        for i in range(n):
            a, c = a0 + (a1 - a0) * i / n, a0 + (a1 - a0) * (i + 1) / n; z = 2.42 - .02 * h1(i, 3) - (.25 * h1(i, 5) if i > n - 4 else 0); z2 = -2.42 + .02 * h1(i, 4) + (.35 * h1(i, 6) if i > n - 4 else 0); R1 = r1; t = .12 + .76 * h1(i, 8); k = .004; vz = [z, .8, -.8, z2] if not lod else [z, z2]
            Q = lambda L, uv, mo=0: m.face(L, uv, 'block', t, mo); L0 = R1 * abs(c - a)
            Q([pt(r1 * 0 + r0, a, z), pt(r0, c, z), pt(R1, c, z), pt(R1, a, z)][::-1], [(0, 0), (L0, 0), (L0, .9), (0, .9)][::-1]); Q([pt(r0, a, z2), pt(r0, c, z2), pt(R1, c, z2), pt(R1, a, z2)], [(0, 0), (L0, 0), (L0, .9), (0, .9)])
            for z_, z__ in zip(vz[:-1], vz[1:]):
                t = .15 + .7 * h1(i, z_); Q([pt(r0, a, z_), pt(r0, a, z__), pt(r0, c, z__), pt(r0, c, z_)], [(0, z_), (0, z__), (L0, z__), (L0, z_)]) ; Q([pt(R1, a, z_), pt(R1, c, z_), pt(R1, c, z__), pt(R1, a, z__)], [(0, z_), (L0, z_), (L0, z__), (0, z__)], .55)
            if i == n - 1: m.face([pt(r0, c, z), pt(r0, c, z2), pt(R1, c, z2), pt(R1, c, z)], [(0, 0), (4.8, 0), (4.8, .9), (0, .9)], 'core', .5, .2)
        m.heap((1.6, 0, .4), 1.25, (2.4, 2.8), 68, .3, n=16)
    F_ = [((-13.5, -4.6), 1.1, .4), ((-11.2, -5.8), .9, 1.3), ((7.4, 3.6), 1.0, -.7), ((22.5, -4.1), .8, 2.2)] if b else [((-3.2, -4.6), 1.1, .4), ((5.6, -5.4), .9, 1.3), ((-12.5, 3.4), 1.0, -.7)] if gate else [((-3.5, -5.2), 1.1, .4), ((2.2, -6.4), .9, 1.3), ((.6, 5.0), 1.0, -.7), ((-6.0, 4.4), .8, 2.2), ((18.5, -3.9), .9, .9), ((-15.5, -3.6), .7, -1.4)]
    for i, ((x, z), s, t) in enumerate(F_): m.rock((x, .16, z), (s, .46, .58 * s), (t, .12, .2), seed=41 + i)
    if b: m.heap((-13.0, 0, -3.1), .85, (3.2, 1.5), 54, .1, 12)
    elif not gate: m.heap((.3, 0, -3.5), 2.1, (6.0, 2.5), 51, .08, 34); m.heap((-.8, 0, 3.3), 1.6, (5.2, 2.1), 52, -.1, 26); m.heap((3.4, 0, -6.2), .7, (2.8, 1.7), 53, .6, 12)
def cap(m, W, x0, x1, v, h, over, k=0, pitch=.0):
    "a coping stone lying across the wall, its top sloped both ways, its edges worn"
    t = .32 + .36 * h1(k, 5); j = .012 * (h1(k, 6) - .5); y0, y1, y2 = v + j, v + h * .62 + j, v + h + pitch + j; e = .03; P = W.P; L = [(1, over, y0), (1, over, y1), (1, over - .05, y1 + .035), (.2, 0, y2), (-.2, 0, y2), (-1, over - .05, y1 + .035), (-1, over, y1), (-1, over, y0)]; f = lambda i, x: P(x, L[i][2], L[i][0], L[i][1]) if abs(L[i][0]) == 1 else P(x, L[i][2], L[i][0])
    acc = 0
    for i in range(len(L) - 1):
        a, b = f(i, x0), f(i, x1); c, d = f(i + 1, x1), f(i + 1, x0); dd = math.dist(a, d); q = [a, b, c, d]; uv = [(x0, acc), (x1, acc), (x1, acc + dd), (x0, acc + dd)]; acc += dd
        if W.hand < 0: q, uv = q[::-1], uv[::-1]
        m.face(q, uv, 'block', t, .15 if i in (0, 6) else .55)
    for sg, x in ((-1, x0), (1, x1)):
        p = [f(i, x) for i in range(len(L))]; uv = [(q[2] + q[0], q[1]) for q in p]; c = cross([p[1][i] - p[0][i] for i in range(3)], [p[4][i] - p[0][i] for i in range(3)]); a, b = P(x - .05, v, .5), P(x + .05, v, .5); s = sum((b[i] - a[i]) * c[i] for i in range(3)) * sg; p, uv = (p, uv) if s > 0 else (p[::-1], uv[::-1]); m.face(p, uv, 'block', t, .2)
    a, b, c, d = f(0, x0), f(0, x1), f(7, x1), f(7, x0); q = [a, b, c, d][::-1] if W.hand > 0 else [a, b, c, d]; m.face(q, [(0, 0), (1, 0), (1, .5), (0, .5)], 'block', t)
def pend(m, W, x, v0, v1, sg, n=2):
    "the end of a thick wall as good ashlar"
    for b in getattr(W, 'pl', ()) if not m.lod else ():      # cut where the plinth turns, as the faces are
        if v0 < b - 1e-6 and v1 > b + 1e-6: pend(m, W, x, v0, b, sg, n); pend(m, W, x, b, v1, sg, n); return
    for i in range(n if not m.lod else 1): k = n if not m.lod else 1; w0, w1 = 1 - 2 * i / k, 1 - 2 * (i + 1) / k; q = [W.P(x, v0, w0), W.P(x, v0, w1), W.P(x, v1, w1), W.P(x, v1, w0)]; t = lambda p: (p[2] * 1.0 + p[0] * .31, p[1]); c = cross([q[1][k_] - q[0][k_] for k_ in range(3)], [q[3][k_] - q[0][k_] for k_ in range(3)]); a, b = W.P(0, 0, 0), W.P(1, 0, 0); s = sum((b[k_] - a[k_]) * c[k_] for k_ in range(3)) * sg; q = q if s > 0 else q[::-1]; m.face(q, [t(p) for p in q])
def ringstring(m, W, x0, x1, v0, v1, pr):
    "a string course right round a pier"
    for w in (1, -1): m.string(W, w, x0 - pr, x1 + pr, v0, v1, pr)
    T = W.th((v0 + v1) / 2) + pr; zc = getattr(W, 'zc', 0)
    for sg, x in ((-1, x0), (1, x1)): E = Turn(0.0, (x, zc), (sg, 0)); m.string(E, 1, -T, T, v0, v1, pr)
def quoins(m, W, x0, x1, v0, v1, seed=0, pr=.024, ends=(-1, 1), faces=(1, -1), every=1):
    "the great stones at a pier's corners, long and short by turns, a finger proud of the wall"
    V = lines(v0, v1)
    for j in range(0, len(V) - 1, every):
        a, b = V[j] + .01, V[j + 1] - .01
        for sg in ends:
            x = x0 if sg < 0 else x1; l1, l2 = (.95, .48) if j % 2 else (.48, .95); l1 += .16 * (h1(j, sg, seed) - .5); l2 += .16 * (h1(j, sg, seed + 3) - .5); t = .36 + .3 * h1(j, sg, seed + 5)
            for w in faces:
                xa, xb = (x - pr, x + l1) if sg < 0 else (x - l1, x + pr); m.stone(W, w, xa, xb, a, b, -.01, pr, 0, tone=t, sides='tb' + ('r' if sg < 0 else 'l') if W.hand * w > 0 or 1 else 'tblr', topmoss=.2)
                T = W.th((a + b) / 2) + pr; zc = getattr(W, 'zc', 0); E = Turn(0.0, (x, zc), (sg, 0)); z = W.P(0, a, w)[2] - zc; s = (1 if z > 0 else -1) * (E.u[1]); xa, xb = sorted((s * T, s * (T - l2))); m.stone(E, 1, xa, xb, a, b, -.01, pr, 0, tone=t, sides='tb' + ('l' if s > 0 else 'r'), topmoss=.2)

# ---------------------------------------------------------------- the ten towers
def ad(a, b): return (a - b + PI) % (2 * PI) - PI
def tower(m, broken):
    R, TOP, ROOF, G = 6.2, 23.4, 22.2, -1.4; lod = m.lod; ro = lambda v: R + .86 * sst(4.2, 0.0, v) + .10 * sst(.95, .75, v); W = Round(R, ro, lambda v: R - 1.36, 1.05 if not lod else 2.7); C = W.C; WA = -PI / 2; X = lambda a: ((a + PI / 2) % (2 * PI)) * R      # old angle a -> metres round
    SL = [(k * .9 + .35, 3.0 + (k % 3) * .4, 4.7 + (k % 3) * .4) for k in range(7)] + [(k * 1.05 + .9, 8.2 + (k % 2) * .5, 9.9 + (k % 2) * .5) for k in range(6)] + [(k * 1.25 + .2, 13.6, 15.5) for k in range(5) if abs(ad(k * 1.25 + .2, WA)) > .5]
    tp = lambda x: rag('tower_broken', x / R - PI / 2); bands = [(G, 6.35), (6.35, 11.9), (11.9, 20.3)] if not broken else [(G, 6.35), (6.35, 11.9), (11.9, 14.4)]; xo = -C / 2      # the seam runs down the back
    N = lambda x: (x - xo) % C + xo; holes = []
    for a, y0, y1 in SL if not lod else []:
        x = N(X(a)); 
        if abs(x) > C / 2 - .6: x = math.copysign(C / 2 - .7, x)
        if broken and y1 + .4 > 14.3: continue
        holes.append(m.opening(W, 1, x - .105, x + .105, y0, y1, 'flat', .5, .26, .04))
    if not broken: holes.append(m.opening(W, 1, -.72, .72, 12.6, 16.6, 'point', .75, .34, .07, rise=1.3, n=6))
    for a, b in bands:
        V = {G: [G, .75, .95, 1.9, 3.0, 4.2, 6.35], 6.35: [6.35, 9.1, 11.9], 11.9: [11.9, 14.2, 17.2, 20.3] if not broken else [11.9, 14.4]}[a]; V = V if not lod else [V[0], *([4.2] if a == G else []), V[-1]]
        m.face_wall(W, 1, xo, -xo, V, [h for h in holes if a <= h[2] < b], dx=1.15 if not lod else .9)
    for v in (6.35, 11.9): m.string(W, 1, xo, -xo, v - .17, v + .17, .11, stone=1.6)
    if broken:
        m.crest(W, xo, -xo, 14.4, tp, seed=7, ring=True, moss=.6); m.face_wall(W, -1, xo, -xo, [8.6, 11.6, 14.4], dx=1.6, lay='core')
        m.heap((0, 8.5, 0), 1.0, (4.9, 4.9), 77, 0, 14)
        for i, ((x, z), s, t) in enumerate([((8.6, 2.2), 1.1, .4), ((-7.8, -4.2), .9, 1.3), ((3.6, -8.4), 1.0, -.7), ((-5.2, 7.2), .8, 2.0)]): m.rock((x, .14, z), (s, .48, .6 * s), (t, .15, .2), seed=61 + i)
        m.heap((7.4, 0, -2.4), 1.15, (2.7, 2.0), 71, .9, 16); return
    # corbels, the parapet they carry, its battlements (Eleven Altars' own: every 2.7 m, the same ones lost), the paved roof
    B = Round(R, lambda v: 6.70, lambda v: 6.22, 1.0 if not lod else 2.7); m.string(W, 1, xo, -xo, 20.15, 20.45, .10, stone=1.6)
    if not lod:
        for i in range(34):
            x = xo + (i + .5) * C / 34; t = .3 + .4 * h1(i, 77); pr = [(.0, 20.45), (.14, 20.50), (.30, 20.78), (.34, 20.86), (.50, 20.98), (.54, 21.24)]; h = .19
            for (d0, a), (d1, b) in zip(pr[:-1], pr[1:]): m.strip(W, 1, x - h, x + h, a, b, 'block', t, 0, d0, d1)
            for sg in (-1, 1): p = [W.P(x + sg * h, v, 1, d) for d, v in pr] + [W.P(x + sg * h, 21.24, 1, -.01)]; uv = [(d + i, v) for d, v in pr] + [(i, 21.24)]; m.face(p if sg > 0 else p[::-1], uv if sg > 0 else uv[::-1], 'block', t)
        m.face_wall(W, 1, xo, -xo, [20.3, 21.24], dx=1.2)
    else: m.strip(W, 1, xo, -xo, 20.3, 21.24, d1=.5)
    n = 39 if not lod else 14
    for i in range(n): a, b = xo + C * i / n, xo + C * (i + 1) / n; q = [B.P(a, 21.24, 1), B.P(b, 21.24, 1), W.P(b, 21.24, 1, -.05), W.P(a, 21.24, 1, -.05)][::-1]; m.face(q, [(a, 0), (b, 0), (b, .5), (a, .5)], 'block', .45)
    m.string(B, 1, xo, -xo, 21.24, 21.52, .07, stone=1.5); m.face_wall(B, 1, xo, -xo, [21.5, TOP - .12], dx=1.1); m.face_wall(B, -1, xo, -xo, [ROOF, TOP - .12], dx=1.1)
    CO = 2 * PI * 6.7; mer = []
    for k in range(int(CO / 2.7) + 1):
        s0, s1 = k * 2.7 + .55, min(k * 2.7 + 2.15, CO)
        if s1 - s0 > .5: mer.append((N(X(s0 / 6.7)), s1 - s0, ((k * 2654435761) & 0xffffffff) % 100 < 18, k))
    ku = R / 6.7
    for x, l, gone, k in mer:
        x1 = x + l * ku; h = TOP + (1.13 if not gone else .28)
        for w in (1, -1): m.strip(B, w, x, x1, TOP - .12, h)
        for sg, e in ((-1, x), (1, x1)): m.end(B, e, TOP - .12, h, sg, lay='block')
        if gone or lod: m.across(B, x, x1, h, lay='core' if gone else 'block', moss=.5)
        else: cap(m, B, x - .06, (x + x1) / 2 - .004, h, .16, .07, k=k, pitch=.08); cap(m, B, (x + x1) / 2 + .004, x1 + .06, h, .16, .07, k=k + 50, pitch=.08)
    for i in range(34):
        a, b = xo + C * i / 34, xo + C * (i + 1) / 34; c = (a + b) / 2
        if lod and i % 2: continue
        b = b if not lod else xo + C * (i + 2) / 34
        if any(x - .1 < c < x + l * ku + .1 for x, l, *_ in mer) and not lod: continue
        if lod: m.across(B, a, b, TOP, lay='block', moss=.4)
        else: cap(m, B, a + .005, b - .005, TOP - .13, .13, .06, k=i + 200)
    rr = [0.0, 1.5, 3.1, 4.7, 6.24] if not lod else [0.0, 6.24]; n = 24 if not lod else 12
    for a, b in zip(rr[:-1], rr[1:]):
        for i in range(n): t0, t1 = 2 * PI * i / n, 2 * PI * (i + 1) / n; p = lambda r, t: (math.sin(t) * r, ROOF, math.cos(t) * r); L = [p(a, t0), p(b, t0), p(b, t1), p(a, t1)]; L = L if a else L[:3]; m.face(L, [(q[0], q[2]) for q in L], 'paving', .5, .3 + .3 * h1(i, a))

# ---------------------------------------------------------------- the keep tower, ten-sided
def keeptower(m):
    R, G = 6.2, -1.4; lod = m.lod; ro = lambda v: 6.17 + 1.05 * sst(5.0, 0.0, v) + .12 * sst(1.15, .9, v); W = Round(R, ro, lambda v: 4.85, 0, 10); S = W.side; C = W.C; F0 = lambda f: f * S      # face f runs from f to f + 1 sides; its middle looks along 36 f degrees from +z toward +x
    tp = lambda x: rag('keeptower', ((x / S - .5) * PI / 5) - PI / 2); holes = {}; ST = [6.9, 12.5, 18.1, 23.7, 29.3]; bands = [(G, 6.9), (6.9, 12.5), (12.5, 18.1), (18.1, 23.7), (23.7, 29.3)]
    for lvl in range(5):
        for k in range(10):
            if (k + lvl) % 3: continue
            phi = k * PI / 5 + PI / 10 + PI / 2; f = round(phi / (PI / 5)) % 10; y = 4 + lvl * 5.6
            if f == 0 and lvl in (2, 3): continue
            if not lod: holes.setdefault(f, []).append(m.opening(W, 1, F0(f) + S / 2 - .11, F0(f) + S / 2 + .11, y, y + 1.8, 'flat', .55, .28, .045))
    holes.setdefault(0, []).append(m.opening(W, 1, S / 2 - .8, S / 2 + .8, 16.5, 21.2, 'point', .8, .32, .07, rise=1.4, n=6))
    for f in range(10):
        V = [G, .9, 1.15, 2.4, 3.6, 5.0, 6.9, 9.7, 12.5, 15.3, 18.1, 20.9, 23.7, 26.5, 29.3] if not lod else [G, 1.15, 5.0, 16, 29.3]; hs = holes.get(f, [])
        if f == 0: V = [v for v in V if v not in (18.1, 20.9)] if not lod else [G, 1.15, 5, 29.3]
        m.face_wall(W, 1, F0(f), F0(f + 1), V, hs, dx=1.95)
        for v in ST:
            if v == 18.1 and f == 0: continue
            m.string(W, 1, F0(f), F0(f + 1), v - .18, v + .18, .11, stone=1.3)
        if not lod:      # quoins at the corner between this face and the last
            E = lines(1.4, 30.2)
            for j in range(0, len(E) - 2, 2):
                a, b = E[j] + .01, E[j + 2] - .01
                if any(a < v + .2 and b > v - .2 for v in ST): continue
                l1, l2 = (.86, .46) if j % 4 else (.46, .86); t = .3 + .42 * h1(j, f); m.stone(W, 1, F0(f), F0(f) + l1, a, b, -.01, .022, 0, tone=.36 + .3 * h1(j, f), sides='tbr', topmoss=.2); g = (f - 1) % 10; m.stone(W, 1, F0(g + 1) - l2, F0(g + 1) - 1e-6, a, b, -.01, .022, 0, tone=.36 + .3 * h1(j, f), sides='tbl', topmoss=.2)
        m.crest(W, F0(f), F0(f + 1), 29.3, tp, seed=13 + f, moss=.55); m.face_wall(W, -1, F0(f), F0(f + 1), [21, 25, 29.3], dx=2, lay='core')
    m.heap((0, 20.9, 0), 1.3, (4.9, 4.9), 78, 0, 16)
    for i, ((x, z), s, t) in enumerate([((8.8, -3.2), 1.2, .4), ((-8.2, -5.4), 1.0, 1.3), ((2.6, -9.6), 1.1, -.7), ((-6.6, -8.4), .9, 2.0), ((9.6, 1.4), .8, .2)]): m.rock((x, .16, z), (s, .5, .6 * s), (t, .15, .2), seed=81 + i)
    m.heap((6.8, 0, -6.6), 1.45, (3.4, 2.3), 91, .7, 24); m.heap((-7.6, 0, -2.0), .9, (2.3, 1.7), 92, -.4, 14)

# ---------------------------------------------------------------- the great hall's walls
def hall(m, o):
    L, G = 5.6, -1.2; lod = m.lod; door, ruin = o == 'door', o == 'ruin'; TOP = 17.2 if door else 16.6; hw, sill, spr = (2.5, G + .02, 6.0) if door else (1.5, 3.2, 10.4); rise = 2 * hw * math.sin(PI / 3); W = Flat(lambda v: 1.2 + .05 * (1 - max(0, v) / TOP) + .13 * sst(1.12, .92, v)); W.pl = (.92, 1.12); holes = {}
    fr = .42 if door else .36; topL, topR = (11.6, 9.4) if ruin else (TOP, TOP - .4); ap = spr + rise
    if ruin:
        for sg, T in ((-1, topL), (1, topR)):
            a, b = (-L, -hw) if sg < 0 else (hw, L); lo = T - 2.3; tp = (lambda x: 11.75 - 1.5 * sst(-2.6, -1.5, x) - .5 * max(0, n1(x * 2.1, 3))) if sg < 0 else (lambda x: 9.5 - .9 * sst(3.4, 1.5, x) + .35 * sst(4.2, 5.4, x) - .4 * max(0, n1(x * 2.2, 8)))
            for w in (1, -1): m.face_wall(W, w, a, b, [G, .92, 1.12, 3.2, 5.6, lo] if not lod else [G, lo], dx=1.7)
            m.crest(W, a, b, lo, tp, seed=31 + sg, ends=(True, True))
            for v0, v1 in ([(G, 3.2), (3.2, lo)] if not lod else [(G, lo)]): pend(m, W, a, v0, v1, -1); pend(m, W, b, v0, v1, 1)
            if not lod:      # the window's side still has its dressed frame
                E = lines(3.25, lo)
                for j in range(len(E) - 1):
                    for w in (1, -1): xa, xb = (-hw - fr, -hw) if sg < 0 else (hw, hw + fr); m.stone(W, w, xa, xb, E[j] + .006, E[j + 1] - .006, -.02, .045, 0, tone=.35 + .4 * h1(j, sg, w), sides='lrtb')
        for w in (1, -1): m.face_wall(W, w, -hw, hw, [G, .92, 1.12, 3.2] if not lod else [G, 3.2], dx=1.7)
        m.across(W, -hw, hw, 3.2, lay='block', moss=.55, tone=.55); not lod and [m.stone(W, w, -hw - fr, hw + fr, 2.9, 3.2, -.02, .12, .03, tone=.55, topmoss=.5) for w in (1, -1)]
        m.heap((.4, 0, 2.6), 1.3, (2.8, 1.5), 41, .1, 18); m.heap((-.6, 0, -3.0), .9, (2.3, 1.2), 42, -.2, 12)
    else:
        for w in (1, -1): holes[w] = m.opening(W, w, -hw, hw, sill, spr, 'point', 1.4, fr, .09, back='none', sill=not door, n=7, splay=.05)
        lo = TOP - 1.3; tp = lambda x: TOP + .12 - .5 * max(0, n1(x * 1.6, 6 + door)) - (.4 * sst(3.2, 5.4, x) if not door else .3 * sst(-3, -5.4, x))
        for w in (1, -1): m.face_wall(W, w, -L, L, [G, .92, 1.12, 3.4, 5.8, 8.2, 10.6, 13.2, lo] if not lod else [G, 5, lo], [holes[w]], dx=1.7)
        for v0, v1 in ([(G, 3), (3, 8), (8, lo)] if not lod else [(G, lo)]): pend(m, W, -L, v0, v1, -1); pend(m, W, L, v0, v1, 1)
        m.crest(W, -L, L, lo, tp, seed=33, ends=(True, True))
        if not lod:
            for w in (1, -1):      # a hood over the arch, thrown out from the wall, and what is left of the tracery
                n = 9; f = fr + .02
                for sg in (-1, 1):
                    r = 2 * hw + f; T = math.acos(hw / r)
                    for i in range(n):
                        q = []; t0, t1 = T * i / n, T * (i + 1) / n; P = lambda rr, t, d: W.P(sg * (rr * math.cos(t) - hw), spr + rr * math.sin(t), w, d); k = w * W.hand * sg; t_ = .35 + .3 * h1(i, sg); A = lambda L, mo=0: m.face(L if k > 0 else L[::-1], [(0, 0), (.4, 0), (.4, .3), (0, .3)] if k > 0 else [(0, 0), (.4, 0), (.4, .3), (0, .3)][::-1], 'block', t_, mo)
                        A([P(r, t0, .0), P(r + .05, t0, .20), P(r + .05, t1, .20), P(r, t1, .0)]); A([P(r + .05, t0, .20), P(r + .16, t0, .20), P(r + .16, t1, .20), P(r + .05, t1, .20)]); A([P(r + .16, t0, .20), P(r + .26, t0, .0), P(r + .26, t1, .0), P(r + .16, t1, .20)], .4)
            if not door:
                M = Flat(.17, 0.0)
                for x, y0, y1 in ((-.5, 3.18, 3.62), (.5, 3.18, 4.35)): 
                    for a, b in zip(lines(y0, y1)[:-1], lines(y0, y1)[1:]):
                        for w in (1, -1): m.stone(M, w, x - .13, x + .13, a, b, -.17, 0.0, .05, tone=.4 + .3 * h1(a, x), sides='lr' + ('t' if b == y1 else ''))
            for w in (1, -1):
                for a, b in ((-L, -hw - fr - .1), (hw + fr + .1, L)): m.string(W, w, a, b, spr - .22, spr + .10, .12, stone=1.0)
            m.string(W, 1, -L, L, lo - .30, lo + .02, .14, stone=1.2); m.string(W, -1, -L, L, lo - .30, lo + .02, .10, stone=1.2)
            for x in (-4.5, -3.0, -1.5, 0, 1.5, 3.0, 4.5): m.stone(W, -1, x - .16, x + .16, lo - .72, lo - .30, 0, .30, .05, tone=.4 + .2 * h1(x), sides='lrb')      # the roof's corbels
    if not lod: quoins(m, W, -L, L, 1.2, (TOP - 1.7) if not ruin else 6.9, seed=3, faces=(-1,))
    for s in (-1, 1):      # the two buttresses, stepped back twice, each step weathered
        x = s * (L - .85); H = 8.6 if ruin and s > 0 else TOP - 2.8 if not ruin else 9.6; k = [(G, 1.05, -3.42, 1.0), (1.05, H * .52, -3.26, .87), (H * .52 + .5, H * .84, -2.86, .82), (H * .84 + .5, H, -2.42, .78)]; zi = -1.15
        for i, (a, b, z, t) in enumerate(k):
            f = Flat(0.0, z); q = Turn(0.0, (x, z), (0, -1)); pv = [a, b] if b - a < 3 or lod else [a, (a + b) / 2, b]
            for v0, v1 in zip(pv[:-1], pv[1:]):
                m.strip(q, 1, -t, t, v0, v1)
                for sg in (-1, 1): e = Turn(0.0, (x + sg * t, (z + zi) / 2), (sg, 0)); l = (zi - z) / 2; m.strip(e, 1, -l, l, v0, v1)
            nz, nt = (k[i + 1][2], k[i + 1][3]) if i < 3 else (zi, t); y1 = k[i + 1][0] if i < 3 else b + 1.5; y1 = y1 if y1 > b + .1 else b + .16; o = .05 if not lod else 0      # the weathering: a sloped cap
            A, B_ = [(x - t - o, b, z - o), (x + t + o, b, z - o)], [(x + nt, y1, nz), (x - nt, y1, nz)]; m.face([A[1], A[0], B_[1], B_[0]], [(0, 0), (1.7, 0), (1.7, 1), (0, 1)], 'block', .5 + .1 * i, .5)
            for sg in (-1, 1): L_ = [(x + sg * (t + o), b, z - o), (x + sg * nt, y1, nz), (x + sg * nt, y1 if i == 3 else b, zi), (x + sg * (t + o), b, zi)]; c = cross([L_[1][j] - L_[0][j] for j in range(3)], [L_[2][j] - L_[0][j] for j in range(3)]); L_ = L_ if c[0] * sg > 0 or (abs(c[0]) < 1e-6 and c[1] > 0) else L_[::-1]; m.face(L_, [(p[2], p[1] + p[0]) for p in L_], 'block', .5, .3)
            if o:
                for v, d in ((b - .02, .05),): m.strip(q, 1, -t - o, t + o, b - .14, b, 'block', .55, d0=o, d1=o); [m.strip(Turn(0.0, (x + sg * t, (z + zi) / 2), (sg, 0)), 1, -(zi - z) / 2 - o, (zi - z) / 2 + o, b - .14, b, 'block', .5, d0=o, d1=o) for sg in (-1, 1)]
    for i, ((x, z), s, t) in enumerate([((2.6, -3.9), 1.0, .4), ((-3.2, 2.8), .9, 1.1)]): m.rock((x, .16, z), (s, .46, .55 * s), (t, .15, .2), seed=61 + i + 10 * door)

# ---------------------------------------------------------------- one bay of the hall of hats and veils
def statuehall(m):
    L, Z, T, G, H = 6.0, 5.5, .6, -1.0, 9.5; lod = m.lod; hw, sill, spr = 1.15, .5, 3.6; rise = 2 * hw * math.sin(PI / 3)
    for side in (-1, 1):
        zc = side * Z; W = Flat(lambda v: T + .02 * (1 - v / H) + .09 * sst(.42, .3, v), zc, side); W.pl = (.3, .42); hl, hr = (H, H - 1.4) if side < 0 else (H - .6, H); hc = H - .3 if side < 0 else H - .9; tp = lambda x: (hl if x < -hw else hr if x > hw else hc) + .1 - .7 * max(0, n1(x * 1.3 + side * 5, 11)) - .35 * max(0, n1(x * 3, 2)); lo = 7.35
        hole = m.opening(W, -1, -hw, hw, sill, spr, 'point', T + .53, .30, .07, back='wall', n=7)
        m.face_wall(W, -1, -L, L, [G, .3, .42, 3.0, 5.4, lo] if not lod else [G, lo], [hole], dx=2.0); m.face_wall(W, 1, -L, L, [G, .3, .42, 3.6, lo] if not lod else [G, lo], [(-hw - .1, hw + .1, G, 6.2)] if not lod else [], dx=2.0)
        m.crest(W, -L, L, lo, tp, seed=41 + side, ends=(True, True))
        for sg in (-1, 1):      # each bay closed at its ends: seen at the hall's two mouths
            for v0, v1 in ([(G, 3.4), (3.4, lo)] if not lod else [(G, lo)]): pend(m, W, sg * L, v0, v1, sg, n=1)
        if not lod:      # the niche's back standing out behind, with its own weathered head
            z0, z1 = zc + side * (T - .02), zc + side * 1.17; q = Turn(0.0, (0, z1), (0, side)); m.strip(q, 1, -hw - .1, hw + .1, G, 3); m.strip(q, 1, -hw - .1, hw + .1, 3, 5.75)
            for sg in (-1, 1): e = Turn(0.0, (sg * (hw + .1), (z0 + z1) / 2), (sg, 0)); l = abs(z1 - z0) / 2; m.strip(e, 1, -l, l, G, 5.75)
            A = [(-hw - .16, 5.7, z1 + side * .06), (hw + .16, 5.7, z1 + side * .06), (hw + .1, 6.2, z0), (-hw - .1, 6.2, z0)]; m.face(A if side > 0 else A[::-1], [(0, 0), (2.6, 0), (2.6, .8), (0, .8)], 'block', .55, .6)
            for sg in (-1, 1): A = [(sg * (hw + .16), 5.7, z1 + side * .06), (sg * (hw + .1), 5.7, z0), (sg * (hw + .1), 6.2, z0)]; m.face(A if sg * side < 0 else A[::-1], [(0, 0), (.6, 0), (.6, .5)], 'block', .5)
            # the hood over the niche, slender shafts at its two sides, the course the arches spring from
            n = 7; r = 2 * hw + .32; Th = math.acos(hw / r)
            for sg in (-1, 1):
                for i in range(n):
                    t0, t1 = Th * i / n, Th * (i + 1) / n; P = lambda rr, t, d: W.P(sg * (rr * math.cos(t) - hw), spr + rr * math.sin(t), -1, d); k = -W.hand * sg; A = lambda L_, mo=0: m.face(L_ if k > 0 else L_[::-1], [(0, 0), (.4, 0), (.4, .3), (0, .3)], 'block', .5, mo); A([P(r, t0, 0), P(r + .03, t0, .15), P(r + .03, t1, .15), P(r, t1, 0)]); A([P(r + .03, t0, .15), P(r + .12, t0, .15), P(r + .12, t1, .15), P(r + .03, t1, .15)]); A([P(r + .12, t0, .15), P(r + .19, t0, 0), P(r + .19, t1, 0), P(r + .12, t1, .15)], .4)
                x = sg * (hw + .15); zf = zc - side * (T + .10)
                for a, b, rad in ((sill, sill + .16, .13), (sill + .16, spr - .28, .075), (spr - .28, spr - .02, .14)):
                    for i in range(7):
                        t0, t1 = 2 * PI * i / 7, 2 * PI * (i + 1) / 7; f = lambda t, y, r_=rad: (x + math.sin(t) * r_, y, zf + math.cos(t) * r_); m.face([f(t0, a), f(t1, a), f(t1, b), f(t0, b)], [(i * .1, a), (i * .1 + .1, a), (i * .1 + .1, b), (i * .1, b)], 'block', .6)
                        if rad > .1: q = [f(t0, b), f(t1, b), (x, b, zf)]; m.face(q, [(p[0], p[2]) for p in q], 'block', .6, .2)
            for a, b in ((-L + .5, -hw - .36), (hw + .36, L - .5)): m.string(W, -1, a, b, spr - .16, spr + .06, .08, stone=1.1)
            m.string(W, -1, -L, L, lo - .24, lo + .02, .10, stone=1.2); m.string(W, 1, -L, L, lo - .24, lo + .02, .10, stone=1.3)
        for e in (-1, 1):      # half a pilaster at each end of the bay
            x0, x1 = (-L, -L + .55) if e < 0 else (L - .55, L); h = H - (1.2 if e * side > 0 else .2) - .1; zf = zc - side * .82; q = Turn(0.0, ((x0 + x1) / 2, zf), (0, -side)); hv = [G, 3, 6, h] if not lod else [G, h]
            for a, b in zip(hv[:-1], hv[1:]):
                m.strip(q, 1, -.275, .275, a, b); xi = x1 if e < 0 else x0; t = Turn(0.0, (xi, zc - side * .7), (-e, 0)); m.strip(t, 1, -.13, .13, a, b); m.strip(Turn(0.0, (e * L, zc - side * .7), (e, 0)), 1, -.13, .13, a, b)
            A = [(x0, h, zf), (x1, h, zf), (x1, h + .02, zc - side * .5), (x0, h + .02, zc - side * .5)]; m.face(A if side > 0 else A[::-1], [(0, 0), (.55, 0), (.55, .3), (0, .3)], 'core', .5, .6)
            if not lod:
                for v, pr, hh in ((G + 1.0, .07, .32), (spr - .20, .06, .26), (h - .45, .08, .30)):
                    if v < .5: m.stone(q, 1, -.275 - (pr if e > 0 else 0), .275 + (pr if e < 0 else 0), 0.0, hh, 0, pr, .02, tone=.5, sides='lrt')
                    else: m.stone(q, 1, -.275, .275, v, v + hh, 0, pr, .03, tone=.55, sides='lrtb')
    for i, ((x, z), s, t) in enumerate([((2.2, 3.4), 1.0, .4), ((-3.8, -3.0), .9, 1.1), ((4.4, -6.8), 1.1, -.7)]): m.rock((x, .15, z), (s, .46, .55 * s), (t, .12, .2), seed=71 + i)
    m.heap((4.6, 0, 4.0), .6, (1.4, .8), 81, .2, 9)

PIECES = dict(curtain=lambda m: curtain(m, ''), curtain_b=lambda m: curtain(m, 'b'), curtain_gate=lambda m: curtain(m, 'gate'), tower=lambda m: tower(m, False), tower_broken=lambda m: tower(m, True), keeptower=keeptower, hallwall=lambda m: hall(m, ''), hallwall_ruin=lambda m: hall(m, 'ruin'), halldoor=lambda m: hall(m, 'door'), statuehall=statuehall)
OLD = dict(curtain=(3400, 600), curtain_b=(3400, 600), curtain_gate=(2800, 520), tower=(6000, 900), tower_broken=(5600, 900), keeptower=(6400, 1000), hallwall=(2600, 480), hallwall_ruin=(2600, 480), halldoor=(2600, 480), statuehall=(3400, 600))
if __name__ == '__main__':
    os.makedirs(TMP, exist_ok=True); names = [a for a in sys.argv[1:] if a in PIECES] or list(PIECES)
    for n in names:
        q = []
        for lod in (0, 1): m = Mesh(lod); PIECES[n](m); q.append(finish(m, rays=36 if not lod else 20))
        d = pack(*q); json.dump(d, open(TMP + n + '.piece.json', 'w'), separators=(',', ':')); print('%-14s near %5d (was %d)  far %4d (was %d)  points %d  %d KB' % (n, d['near']['tris'], OLD[n][0], d['far']['tris'], OLD[n][1], d['near']['verts'], os.path.getsize(TMP + n + '.piece.json') // 1024), flush=True)
    if all(os.path.exists(TMP + n + '.piece.json') for n in PIECES):
        js = '// Made by tools/models/places/keep.py. Do not edit by hand. Hearthstone Keep\'s ten pieces, near and far.\nexport default ' + json.dumps({n: json.load(open(TMP + n + '.piece.json')) for n in PIECES}, separators=(',', ':')) + ';\n'; open(KITS + 'keep_pieces.js', 'w').write(js); print('keep_pieces.js %.2f MB' % (len(js) / 1e6))
