"""causeway: the old paved causeway of the Stormwall (and, half as wide again and in its own stone, the Heartisle's), and its fallen blocks.
   python places/causeway.py strip|blocks [--preview]        writes work/h/causeway/kits/causeway_road.js, causeway_blocks.baked.js
The road is a height model: every slab, kerb stone and pitched side stone is worked out at a dense grid of points (five and a half million triangles a length), then
laid on light lengths of 4.6 m whose slabs are real (their own tops, slopes and joints). Its flat is the game's own ground (y = 0): slab tops stand 1 to 4.5 cm over it.
A length's own frame is the game's: x across, y up, z along the road (0 .. 4.6); the sides follow the ground's fall (0.9 down a metre from 2.5 m out)."""
import sys, os, json, base64, io, math; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
import sculptkit as sk
F = np.float32; PRE = '--preview' in sys.argv; OUT = '/home/claude/work/h/causeway/kits/'; PIC = '/tmp/causeway/'
EA = '/home/claude/chriskizer91-ops/io-and-kore-lighting-the-alters-/game/src'; TEX = [EA + '/edges/bake/tex/', EA + '/kits/tex/']
L, SIN, COS = 4.6, .9 / math.hypot(1, .9), 1 / math.hypot(1, .9)
def sm(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def fb(P, size, o=4, seed=0): return sk.fbm(np.asarray(P, F), 1.0 / size, o, seed).astype(F) * 2.2      # about -1 .. 1
def lin(a): return np.where(a < .04045, a / 12.92, ((a + .055) / 1.055) ** 2.4)
def srgb(x): x = np.clip(x, 0, 1); return np.where(x < .0031308, x * 12.92, 1.055 * x ** (1 / 2.4) - .055)
def lum(a): return a @ F([.25, .6, .15])
_G = {}
def grain(name, x, y, size, s=50):
    "a photo's own light and dark, about -1 .. 1, laid flat (size = metres it covers)"
    if name not in _G: im = Image.open(next(d + name + '.webp' for d in TEX if os.path.exists(d + name + '.webp'))).convert('RGB'); a = np.log(np.maximum(lum(lin(np.asarray(im, F) / 255)), 1e-3)); a = a - ndi.gaussian_filter(a, s, mode='wrap'); _G[name] = np.clip(a / (a.std() * 2.2), -1.7, 1.7).astype(F)
    a = _G[name]; n = a.shape[0]; return ndi.map_coordinates(a, [(y / size * n) % n, (x / size * n) % n], order=1, mode='grid-wrap').astype(F)
def cells(x, y, size, seed=0): r = sk.cells(np.stack([x / size, y / size, np.full_like(x, seed * 3.7 + .5)], -1).reshape(-1, 3), 1.0, seed); return [q.reshape(x.shape).astype(F) for q in r]

# ---------------------------------------------------------------- the plan: rows of slabs across the road, a kerb each side
HALF, KW, XK = 2.12, .46, 2.60            # the slabs to 2.12 m, the kerb to 2.60
PAL = F([(.235, .205, .165), (.205, .185, .155), (.26, .215, .16), (.18, .17, .152), (.215, .165, .125), (.165, .155, .145), (.285, .25, .20), (.24, .175, .12), (.20, .195, .18)])
class Plan:
    def __init__(s, seed, broken=False):
        g = np.random.default_rng(seed); s.g = g; s.seed = seed; s.broken = broken; h = []
        while sum(h) < L - .3: h.append(g.uniform(.52, .98))
        h = np.array(h) * L / sum(h); s.T = np.concatenate([[0], np.cumsum(h)]); s.k = np.concatenate([[0], g.uniform(-.045, .045, len(h) - 1), [0]]); s.rows = []; prev = []; s.slabs = []
        for i in range(len(h)):
            for _ in range(60):
                w = []
                while sum(w) < 2 * HALF - .35: w.append(g.uniform(.55, 1.25))
                w = np.array(w) * 2 * HALF / sum(w); c = np.concatenate([[0], np.cumsum(w)]) - HALF
                if not len(prev) or min((abs(a - b) for a in c[1:-1] for b in prev), default=1) > .13: break
            prev = c[1:-1]; sl = np.concatenate([[0], g.uniform(-.07, .07, len(c) - 2), [0]]); r0 = len(s.slabs)
            for j in range(len(w)): s.slabs.append(dict(row=i, j=j, off=g.uniform(-.011, .013), tu=g.uniform(-.011, .011), tv=g.uniform(-.011, .011), kind='', pal=int(g.integers(len(PAL))), tone=g.uniform(.80, 1.2), crack=g.random() < .22, ca=g.uniform(0, math.pi), co=g.uniform(-.15, .15), rot=g.uniform(0, 9)))
            s.rows.append((c, sl, r0))
        n = len(s.slabs)
        for q in g.choice(n, max(1, n // 14), replace=False): s.slabs[q].update(kind='sunk', off=-.018 - g.uniform(0, .010))
        for q in g.choice(n, int(g.random() < .6), replace=False): s.slabs[q].update(kind='gone', off=-.075)
        s.kerbs = []
        for sd in (-1, 1):
            t = 0.0
            while t < L - 1e-6:
                w = g.uniform(.62, 1.22); w = L - t if L - t - w < .55 else w
                s.kerbs.append(dict(sd=sd, a=t, b=t + w, off=g.uniform(-.014, .012), tilt=g.uniform(-.012, .012), kind='gone' if g.random() < .09 else '', pal=int(g.integers(len(PAL))), tone=g.uniform(.82, 1.18), rot=g.uniform(0, 9))); t += w
        if broken:
            for q in s.slabs:
                c, sl, r0 = s.rows[q['row']]; m = (c[q['j']] + c[q['j'] + 1]) / 2; tm = (s.T[q['row']] + s.T[q['row'] + 1]) / 2; e = 2.95 + .55 * math.sin(m * 2.3 + 1) + .3 * math.sin(m * 5.1 + 2)
                if tm > e: q.update(kind='gone', off=-.075)
                elif tm > e - .8: q.update(kind='', off=-.005 - .02 * g.random(), tv=-.024)
            for q in s.kerbs:
                e = 3.35 if q['sd'] < 0 else 2.55
                if (q['a'] + q['b']) / 2 > e: q['kind'] = 'gone'
def prof(s):
    "a place across the road (metres along its own skin, 0 in the middle): x, y and the skin's outward direction"
    a = np.abs(s); sg = np.where(s < 0, -1.0, 1.0); x = np.where(a < 2.54, a, np.where(a < 2.65, 2.54 + (a - 2.54) * .72, 2.6192 + (a - 2.65) * .10)); y = np.where(a < 2.54, 0, np.where(a < 2.65, -(a - 2.54) * .69, -.0759 - (a - 2.65) * .995))
    nx = np.where(a < 2.54, 0, np.where(a < 2.65, .69, .995)); ny = np.where(a < 2.54, 1, np.where(a < 2.65, .72, .10)); return np.stack([x * sg, y], -1), np.stack([nx * sg, ny], -1)
SMAX = 2.90

# ---------------------------------------------------------------- the height model of one length and its colour
def stone_skin(x, y, seed, amp=1.0):
    P = np.stack([x, y, np.full_like(x, seed * 7.1)], -1); d1 = grain('shared_rock_cliff', x, y, 1.3); d2 = grain('map_rock', y + 3, x, .9); d3 = grain('thorn_rock_mossy', x + 5, y, 1.1)
    h = d1 * .0042 + d2 * .0030 + d3 * .0018 + fb(P, .07, 2, 3) * .0012; pit = sm(.42, .85, fb(P, .035, 3, 9)); return P, (h - pit * .004) * amp, d1, d2, d3, pit
def sand_c(P, d): c = F([.355, .325, .255]) * (1 + .16 * fb(P, .5, 3, 61) + .10 * d + .12 * fb(P, .012, 2, 62))[..., None]; return c
def deck(plan, t, s, seed):
    x0 = t + seed * 11.3; P, hs, d1, d2, d3, pit = stone_skin(x0, s, seed); wob = .012 * fb(P, .35, 3, 1) + .006 * fb(P, .08, 2, 2); tw, sw = t + wob, s + .012 * fb(P + 40, .35, 3, 4) + .006 * fb(P + 40, .08, 2, 5)
    H = np.full(t.shape, -.02, F); C = np.zeros(t.shape + (3,), F); D = np.full(t.shape, -1.0, F); ID = np.full(t.shape, -1); A = np.abs(s); U = np.zeros_like(H); V = U.copy(); SZ = np.ones(t.shape + (2,), F); off = np.zeros_like(H); tone = np.ones_like(H); pal = np.zeros(t.shape, int); gone = np.zeros(t.shape, bool); sunk = gone.copy(); crack = np.zeros_like(H); q0 = .05
    line = lambda i: plan.T[i] + plan.k[i] * sw
    ed = lambda dx, dy: np.where((dx < q0) & (dy < q0), q0 - np.hypot(q0 - dx, q0 - dy), np.minimum(dx, dy))
    for i, (c, sl, r0) in enumerate(plan.rows):
        a, b = line(i), line(i + 1); tc = (plan.T[i] + plan.T[i + 1]) / 2
        for j in range(len(c) - 1):
            q = plan.slabs[r0 + j]; l, r = c[j] + sl[j] * (tw - tc), c[j + 1] + sl[j + 1] * (tw - tc); m = (tw >= a) & (tw < b) & (sw >= l) & (sw < r) & (A < HALF + .02)
            if not m.any(): continue
            D[m] = ed(np.minimum(tw - a, b - tw), np.minimum(sw - l, r - sw))[m]; ID[m] = r0 + j; u = ((tw - a) / (b - a) * 2 - 1)[m]; v = ((sw - l) / (r - l) * 2 - 1)[m]; U[m], V[m] = u, v; off[m] = q['off'] + q['tv'] * u + q['tu'] * v; tone[m] = q['tone']; pal[m] = q['pal']; gone[m] = q['kind'] == 'gone'; sunk[m] = q['kind'] == 'sunk'
            if q['crack']: w = u * math.cos(q['ca']) * .4 + v * math.sin(q['ca']) * .4 + q['co'] + .07 * fb(P[m], .22, 4, 21); crack[m] = np.maximum(crack[m], sm(.013, .002, np.abs(w)))
    for n, q in enumerate(plan.kerbs):
        ss = sw * q['sd']; m = (tw >= q['a']) & (tw < q['b']) & (ss >= HALF + .02) & (s * q['sd'] > 0)
        if not m.any(): continue
        D[m] = ed(np.minimum(tw - q['a'], q['b'] - tw), np.minimum(ss - HALF - .02, 3.2 - ss))[m]; ID[m] = 100 + n; u = ((tw - q['a']) / (q['b'] - q['a']) * 2 - 1)[m]; U[m] = u; V[m] = 0; off[m] = .030 + q['off'] + q['tilt'] * u; tone[m] = q['tone']; pal[m] = q['pal']; gone[m] = q['kind'] == 'gone'
    kerb = A > HALF + .02; chip = fb(P, .09, 3, 31); big = fb(P, .30, 3, 32); d = D - .010 - np.maximum(0, chip) * .016 - np.maximum(0, big - .35) * .05; rnd = np.random.default_rng(seed).random((400, 4)).astype(F)[ID % 400]
    face = sm(0, .034, d); worn = sm(1.9, .3, A) * (1 - .5 * np.abs(U) ** 4)
    top = .027 + off + hs * 1.25 + .006 * fb(P + rnd[..., :1] * 30, .30, 3, 33) - .009 * worn * (1 - U * U) * (1 - V * V) - .012 * (1 - sm(0, .09, d)) ** 2 - crack * .016
    sand = -.013 + .006 * fb(P, .16, 4, 41) + .0025 * fb(P, .02, 2, 42); creep = .010 * fb(P, .8, 3, 43); top = np.where(gone, -.10, top); H = np.maximum(np.where(face > 0, sand - .004 + (top - sand + .004) * face, sand - .004), sand + np.where(sunk, .014, 0) + creep * .5); isand = sm(.0012, -.0022, (sand - .004 + (top - sand + .004) * face) - (sand + np.where(sunk, .014, 0) + creep * .5) - .001)
    kf = sm(2.60, 2.68, A); isand = isand * (1 - kf); H = np.where(kf > 0, np.where(kf > .5, np.where(face > 0, -.03 + (top + .03) * face, -.03), H), H)
    c = PAL[pal] * (tone * (1 + .26 * d1 + .16 * d2 + .10 * d3 + .15 * fb(P, .45, 4, 51)))[..., None]; c = c * (1 - .40 * crack - .28 * pit)[..., None]; c = c * (1 + .30 * sm(.004, .02, d) * sm(.06, .02, d) * sm(-.3, .7, chip) + .10 * worn * sm(.03, .12, d))[..., None]
    c = c * (.60 + .40 * sm(-.006, .02, d))[..., None]
    stn = sm(.1, .9, fb(P, .85, 5, 52)); c = c * (1 - .34 * stn * (1 - .6 * worn))[..., None]
    li = sm(.60, .74, fb(P, .16, 5, 53)) * sm(-.1, .6, fb(P, 1.6, 2, 54)) * (1 - .8 * worn) * face; c = c + (F([.40, .395, .33]) * (1 + .2 * d2)[..., None] - c) * (li * .62)[..., None]; lo = sm(.66, .78, fb(P, .12, 5, 55)) * sm(.1, .7, fb(P, 1.3, 2, 56)) * (1 - worn) * face; c = c + (F([.40, .235, .055]) - c) * (lo * .6)[..., None]
    dust = sm(-.25, .9, fb(P, .7, 4, 57)) * .42 * (1 - kf) * sm(-.4, 1.2, -hs / .004); c = c + (sand_c(P, d1) * .92 - c) * (dust * sm(.20, 0, d) + .10 * dust)[..., None]
    c = c + (sand_c(P, d1) - c) * isand[..., None]; damp = sm(.4, 1.2, fb(P, .9, 3, 58)); c = c * (1 - .22 * damp * isand)[..., None]
    gr = sm(.30, .75, fb(P, .45, 4, 59)) * isand * sm(.3, 1.6, A) * sm(.050, .0, D); c = c + (F([.085, .098, .034]) * (1 + .5 * fb(P, .016, 2, 60))[..., None] - c) * (gr * .8)[..., None]; H = H + gr * .010 * (.6 + .4 * fb(P, .02, 2, 63))
    # the kerb's outer face: rain-dark, the first algae
    c = c * (1 - .38 * kf * sm(-.5, .8, fb(P, .25, 3, 64)))[..., None]; c = c + (F([.07, .075, .045]) - c) * (kf * sm(2.70, 2.86, A) * .55)[..., None]
    return H.astype(F), c.astype(F), np.clip(gr + isand * .0, 0, 1), D
def apron(t, w, seed):
    "the pitched stones of the side: w metres down the slope from the kerb; the sea stands at y = -0.7 (w about 0.95)"
    x0 = t + seed * 9.7 + 100; P, hs, d1, d2, d3, pit = stone_skin(x0, w, seed + 9); tt = (t / L) % 1
    # cells that run on from one length to the next: the same seeds on both ends
    g = np.random.default_rng(70 + seed); n = 46; p = g.random((n, 2)) * (L, 2.7) + (0, -.25)
    for _ in range(14):      # spread out evenly
        dd = p[:, None] - p[None]; dd[..., 0] = (dd[..., 0] + L / 2) % L - L / 2; r = np.linalg.norm(dd, axis=2) + np.eye(n) * 9; f = (dd / r[..., None] * np.maximum(0, .52 - r)[..., None]).sum(1); p = p + f * .25; p[:, 0] %= L
    from scipy.spatial import cKDTree
    q = np.concatenate([p + (k * L, 0) for k in (-1, 0, 1)]); wx, wy = t + .035 * fb(P, .22, 3, 71), w + .035 * fb(P + 9, .22, 3, 72); dist, ix = cKDTree(q * (1, 1.15)).query(np.stack([wx.ravel(), wy.ravel() * 1.15], 1), k=2); d = ((dist[:, 1] - dist[:, 0]) / 2).reshape(t.shape).astype(F); ID = (ix[:, 0] % n).reshape(t.shape); R = g.random((n, 6)).astype(F)[ID]; cx = q[ix[:, 0]].reshape(t.shape + (2,))
    lx, ly = (wx - cx[..., 0]) / .3, (wy - cx[..., 1]) / .3; d = d - np.maximum(0, fb(P, .10, 3, 73)) * .018; face = sm(0, .085, d); hc = face ** .7 * (.040 + .085 * R[..., 0]) + face * ((R[..., 1] - .5) * lx + (R[..., 2] - .5) * ly) * .05 + face * hs * 1.9 + .012 * face * fb(P + R[..., 3:4] * 20, .22, 4, 74); hc *= sm(-.02, .06, w) * .55 + .45
    y = -.05 - SIN * w + hc * .7; pal = PAL[(R[..., 4] * 997).astype(int) % len(PAL)] * (.78 + .5 * R[..., 5])[..., None]; c = pal * (1 + .28 * d1 + .18 * d2 + .12 * d3 + .2 * fb(P, .4, 4, 75))[..., None]; c = c * (1 - .3 * pit)[..., None]; c = c * (.34 + .66 * sm(-.01, .05, d))[..., None]
    n1 = fb(P, .5, 4, 76); n2 = fb(P, .13, 4, 77); Y = y + .10 * n1 + .05 * n2; li = sm(.45, .62, fb(P, .15, 5, 78)) * sm(-.36, -.22, Y) * face; c = c + (F([.42, .30, .09]) - c) * (li * .55)[..., None]
    blk = sm(-.24, -.40, Y); c = c * (1 - .62 * blk)[..., None] + F([.006, .007, .006]) * blk[..., None]
    ba = sm(-.42, -.52, Y) * sm(-1.05, -.80, Y); f1, f2, i3 = cells(t + 3, w, .022, 5); spot = sm(.44, .30, f1) * sm(.18, .55, i3 * .6 + .45 * (n2 * .5 + .5)) * ba * face; hole = sm(.12, .07, f1); c = c + (F([.44, .425, .37]) * (.75 + .5 * i3)[..., None] - c) * (spot * .7 * (1 - .8 * hole))[..., None]; hc = hc + spot * .007 * (1 - .8 * hole)
    st = fb(np.stack([x0 / .035 * .05, w * .12, 0 * t], -1), .05, 4, 79); we = sm(-.62, -.86, Y + .10 * st) * sm(-.55, .25, fb(P, .32, 3, 80) + .5); wc = (F([.050, .046, .014]) * (1 - .5 * st)[..., None] + F([.030, .055, .012]) * sm(0, .8, n1)[..., None]) * 1.25; c = c + (wc - c) * (we * .9)[..., None]; hc = hc + we * (.010 + .010 * st)
    return hc.astype(F), np.maximum(c, 0).astype(F), np.clip(we * .8, 0, 1), d

# ---------------------------------------------------------------- the pictures
def shade_maps(h, dx, dy):
    gu = np.gradient(h, dx, axis=1); gv = -np.gradient(h, dy, axis=0); ao = np.zeros_like(h)
    for r, k in ((3, .5), (10, .9), (30, 1.1), (80, .8)): ao += np.maximum(0, ndi.gaussian_filter(h, r) - h) / (r * dx) * k
    return np.clip(gu, -2.5, 2.5), np.clip(gv, -2.5, 2.5), np.exp(-ao * 1.25)
A = 2048; PW, PH, AP = 682, 858, 312; M = 5; SS = 1 if PRE else 2
def webp(a, q, mode, size=None): im = Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8), mode); im = im.resize((size, size), Image.LANCZOS) if size and size != im.width else im; b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6); return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
def strip():
    PL = [Plan(s, b) for s, b in ((3, False), (5, False), (8, False), (13, False), (21, False), (34, True))]; col = np.zeros((A, A, 3), F); nu, nv, ao, ms = np.zeros((A, A), F), np.zeros((A, A), F), np.ones((A, A), F), np.zeros((A, A), F); hf = []; hit = 0
    def put(h, c, m, x, y, w, k, mx, my):
        nonlocal hit
        gu, gv, a = shade_maps(h, mx, my); f = lambda q: q.reshape(k, SS, w, SS, *q.shape[2:]).mean((1, 3)); hit += h.size * 2; n = np.sqrt(1 + gu * gu + gv * gv); col[y:y + k, x:x + w] = f(c); nu[y:y + k, x:x + w] = f(-gu / n); nv[y:y + k, x:x + w] = f(-gv / n); ao[y:y + k, x:x + w] = f(a); ms[y:y + k, x:x + w] = f(m)
    for i, pl in enumerate(PL):
        x, y = i % 3 * PW, i // 3 * PH; tt = ((np.arange(PW * SS) + .5) / SS - M) / (PW - 2 * M) * L; ss = -((np.arange(PH * SS) + .5) / SS - PH / 2) / (PH / 2 - M) * SMAX; t, s = np.meshgrid(tt.astype(F), ss.astype(F)); h, c, m, D = deck(pl, t, s, pl.seed); hf.append((tt, ss, h)); put(h, c, m, x, y, PW, PH, tt[1] - tt[0], ss[0] - ss[1]); print('length', i, len(pl.slabs), 'slabs', flush=True)
    ap = []
    for i in range(3):
        tt = ((np.arange(PW * SS) + .5) / SS - M) / (PW - 2 * M) * L; ww = ((np.arange(AP * SS) + .5) / SS - M) / (AP - 2 * M) * 2.2; t, w = np.meshgrid(tt.astype(F), ww.astype(F)); h, c, m, d = apron(t, w, i); ap.append((tt, ww, h)); put(h, c, m, i * PW, 2 * PH, PW, AP, tt[1] - tt[0], ww[1] - ww[0])
    # the grass blades' own colours: a strip along the foot, root to tip
    y = 2 * PH + AP; u = np.linspace(0, 1, A)[None, :, None]; r = np.random.default_rng(2).uniform(.75, 1.25, (A - y, 1, 1)); col[y:] = (F([.075, .085, .030]) * (1 - u) + F([.27, .26, .11]) * u) * r; ms[y:] = 0
    lit = np.clip(np.stack([nu, nv, np.sqrt(np.clip(1 - nu ** 2 - nv ** 2, 0, 1))], -1) @ F([-.45, .5, .74]), 0, 1); Image.fromarray((srgb(col * (ao * (.3 + 1.2 * lit))[..., None] * 1.5) * 255).astype(np.uint8)).save(PIC + 'strip.jpg', quality=90)
    # ---- the light lengths
    def samp(f, a, b):      # a height off the model, a little smoothed
        tt, ss, h = f; i = np.interp(a, tt, np.arange(len(tt))); j = np.interp(b, ss[::-1], np.arange(len(ss))[::-1]) if ss[0] > ss[-1] else np.interp(b, ss, np.arange(len(ss))); return ndi.map_coordinates(h, [np.atleast_1d(j), np.atleast_1d(i)], order=1)
    hs = [(a, b, ndi.gaussian_filter(h, 5 * SS)) for a, b, h in hf]; aps = [(a, b, ndi.gaussian_filter(h, 7 * SS)) for a, b, h in ap]
    uvd = lambda i, t, s: ((i % 3 * PW + M + t / L * (PW - 2 * M)) / A, 1 - (i // 3 * PH + PH / 2 - s / SMAX * (PH / 2 - M)) / A); uva = lambda i, t, w: ((i * PW + M + t / L * (PW - 2 * M)) / A, 1 - (2 * PH + M + w / 2.2 * (AP - 2 * M)) / A)
    def mesh(): return dict(P=[], N=[], U=[], I=[])
    def patch(m, i, ts, ss, hh, skip=None):
        "a grid of points on the road's skin: ts x ss places, hh their heights"
        n0 = len(m['P']); ts, ss = np.asarray(ts, float), np.asarray(ss, float)
        for a in range(ts.shape[0]):
            for b in range(ts.shape[1]): p, n = prof(ss[a, b]); h = hh[a, b]; m['P'].append((p[0] + n[0] * h, p[1] + n[1] * h, ts[a, b])); m['N'].append((n[0], n[1], 0)); m['U'].append(uvd(i, ts[a, b], ss[a, b]))
        k = ts.shape[1]
        for a in range(ts.shape[0] - 1):
            for b in range(k - 1): q = n0 + a * k + b; m['I'] += [(q, q + k, q + 1), (q + 1, q + k, q + k + 1)]
    def side(m, i, sd, nt, nw, flat=False, brk=False):
        n0 = len(m['P']); T, W = np.linspace(0, L, nt + 1), np.array([0, .16, .42, .70, .98, 1.3, 1.7, 2.2]) if not flat else np.array([0, .9, 2.2])
        for a in T:
            for w in W:
                j = 0 if flat else (.05 * math.sin(a * 9 + w * 7 + i) if 0 < a < L and 0 < w < 2.2 else 0); aa, ww = a + j, w + j * .6; h = float(samp(aps[i], aa, ww)[0]) if not flat else .06; h = h * (1 if w > 0 else .5); x, y = 2.57 + COS * ww + SIN * (h + .015), -.05 - SIN * ww + COS * h; zz = a if sd > 0 else L - a; e = sm(3.3, 4.6, zz) if brk else 0; m['P'].append(((x * (1 - .34 * e)) * sd, y - .85 * e * e, zz - .25 * e * w)); m['N'].append((SIN * sd, COS, 0)); m['U'].append(uva(i, aa, ww))
        k = len(W)
        for a in range(nt):
            for b in range(k - 1): q = n0 + a * k + b; m['I'] += ([(q, q + k, q + 1), (q + 1, q + k, q + k + 1)])
    def blade(m, x, z, g, lean, ht):
        n0 = len(m['P']); w = .006 + .004 * g.random(); a = g.uniform(0, 2 * math.pi); dx, dz = math.cos(a) * w, math.sin(a) * w; v = 1 - (2 * PH + AP + g.uniform(3, A - 2 * PH - AP - 3)) / A; tx, tz = x + lean * math.cos(a + 1.5), z + lean * math.sin(a + 1.5)
        for p, u in (((x - dx, -.01, z - dz), .02), ((x + dx, -.01, z + dz), .02), (((x + tx) / 2 + dx * .7, ht * .62, (z + tz) / 2 + dz * .7), .55), ((tx, ht, tz), .98)): m['P'].append(p); m['N'].append((0, 1, 0)); m['U'].append((u, v))
        m['I'] += [(n0, n0 + 1, n0 + 2), (n0, n0 + 2, n0 + 3), (n0 + 2, n0 + 1, n0), (n0 + 3, n0 + 2, n0)]
    out = []
    for i, pl in enumerate(PL):
        near, far = mesh(), mesh(); f = hs[i]; e, bv = .0, .034
        for q in pl.slabs:
            if q['kind'] == 'gone' and pl.broken and (pl.T[q['row']] + pl.T[q['row'] + 1]) / 2 > 2.4: continue
            c, sl, r0 = pl.rows[q['row']]; j = q['j']; T0, T1 = pl.T[q['row']], pl.T[q['row'] + 1]; tc = (T0 + T1) / 2; K0, K1 = pl.k[q['row']], pl.k[q['row'] + 1]
            def pt(u, v):      # u, v from 0 to 1 across the slab
                s = c[j] + (c[j + 1] - c[j]) * v; t = T0 + (T1 - T0) * u + (K0 * (1 - u) + K1 * u) * s; return t, s + (sl[j] * (1 - v) + sl[j + 1] * v) * (t - tc)
            du, dv = bv / (T1 - T0), bv / (c[j + 1] - c[j]); us, vs = [0, du, 1 - du, 1], [0, dv, 1 - dv, 1]
            if q['crack'] or c[j + 1] - c[j] > .9: vs = [0, dv, .5, 1 - dv, 1]
            G = np.array([[pt(u, v) for v in vs] for u in us]); H = samp(f, G[..., 0].ravel(), G[..., 1].ravel()).reshape(G.shape[:2]); inn = np.zeros(H.shape, bool); inn[1:-1, 1:-1] = True; H = np.where(inn, np.maximum(H, .012), .008); patch(near, i, G[..., 0], G[..., 1], H)
        for q in pl.kerbs:
            if q['kind'] == 'gone' and pl.broken and (q['a'] + q['b']) / 2 > 2.4: continue
            S = np.array([HALF + .02, HALF + .06, 2.36, 2.54, 2.65, SMAX]); T = np.array([q['a'], q['a'] + .035, q['b'] - .035, q['b']]); TT, SS_ = np.meshgrid(T, S if q['sd'] > 0 else -S[::-1], indexing='ij'); H = samp(f, TT.ravel(), SS_.ravel()).reshape(TT.shape); a = np.abs(SS_); H = np.where((TT == T[0]) | (TT == T[3]) | (a < HALF + .03), .008, np.maximum(H, .012)) if q['kind'] != 'gone' else np.where(a > 2.5, -.07, .008); patch(near, i, TT, SS_, H)
        for sd, k in ((1, i % 3), (-1, (i + 1) % 3)): side(near, k, sd, 9, 7, brk=pl.broken); side(far, k, sd, 1 if not pl.broken else 3, 2, True, brk=pl.broken)
        g = np.random.default_rng(90 + i); tt, ss, h = hf[i]; nb = 0
        for _ in range(4000):      # tufts in the joints and where a slab is gone, more toward the edges
            if nb >= 26: break
            t, s = g.uniform(.05, L - .05), g.uniform(-2.5, 2.5)
            if abs(s) < .55 or g.random() > .25 + .75 * (abs(s) / 2.5) ** 2 or samp(hf[i], t, s)[0] > -.004: continue
            nb += 1
            for _ in range(int(g.integers(4, 10))): blade(near, s + g.normal(0, .022), t + g.normal(0, .03), g, g.uniform(.01, .07), g.uniform(.05, .17))
        for z0, z1 in ((0, L / 2), (L / 2, L)):
            S = np.array([-SMAX, -2.6, -2.14, 0, 2.14, 2.6, SMAX]); TT, SS_ = np.meshgrid([z0, z1], S, indexing='ij'); patch(far, i, TT, SS_, np.where(np.abs(SS_) > 2.1, .045, .028)) if not (pl.broken and z0 > 0) else None
        out.append((near, far))
    allp = np.concatenate([np.array(m['P'], F) for q in out for m in q]); bb = np.concatenate([allp.min(0), allp.max(0)]); b64 = lambda a: base64.b64encode(a.tobytes()).decode()
    def pack(m): P, N, U, I = np.array(m['P'], F), np.array(m['N'], F), np.array(m['U'], F), np.array(m['I'], np.uint16); return dict(verts=len(P), tris=len(I), index=16, pos=b64(np.round(65535 * np.clip((P - bb[:3]) / (bb[3:] - bb[:3]), 0, 1)).astype(np.uint16)), nrm=b64(np.round(127 * N).astype(np.int8)), uv=b64(np.round(65535 * np.clip(U, 0, 1)).astype(np.uint16)), idx=b64(I))
    a = np.asarray(Image.open(EA + '/edges/bake/tex/thorn_rock_mossy.webp').convert('L').resize((256, 256), Image.LANCZOS), F) / 255; a = a - ndi.gaussian_filter(a, 24, mode='wrap'); a = np.clip(.5 + a / a.std() * .13, 0, 1)
    d = dict(meta=dict(name='causeway_road', atlas=[A, A], maps=dict(col=A, nx=A, ny=A, ao=1024, moss=1024), bbox=[float(b) for b in bb], hiTris=int(hit), detail=dict(photo='thorn_rock_mossy', tile=.55, size=256), length=L), col=webp(srgb(col), 74, 'RGB'), nx=webp(nu * .5 + .5, 56, 'L', 1280), ny=webp(nv * .5 + .5, 56, 'L', 1280), ao=webp(ao, 60, 'L', 1024), moss=webp(ms, 50, 'L', 512), det=webp(a, 60, 'L'))
    d['lengths'] = [dict(near=pack(n), far=pack(f)) for n, f in out]; js = '// Made by tools/models/places/causeway.py. Do not edit by hand.\n// The paved causeway: five whole lengths of 4.6 m and one broken end, one picture for all.\nexport default ' + json.dumps(d, separators=(',', ':')) + ';\n'
    open(OUT + 'causeway_road.js', 'w').write(js); print('wrote', '%.2f MB' % (len(js) / 1e6), 'high', f'{hit:,}', 'near', [len(n['I']) for n, f in out], 'far', [len(f['I']) for n, f in out], {k: len(v) // 1024 for k, v in d.items() if isinstance(v, str)})
if __name__ == '__main__':
    os.makedirs(PIC, exist_ok=True); os.makedirs(OUT, exist_ok=True)
    if 'strip' in sys.argv: strip()
    if 'blocks' in sys.argv: from causeway_blocks import blocks; blocks()
