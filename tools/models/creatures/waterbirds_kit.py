"""Waders and swans: the grey heron, the bittern, Stillwater the Heron Queen, the swan and the Hearth Swan. One bird function: a true
S-curved neck on a feathered body, scaled legs, and quills: every flight feather, covert and plume is a feather of its own (class Quills)."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import sculptkit as sk
from sculptkit import *
from scipy.interpolate import PchipInterpolator
KIND = sys.argv[1] if len(sys.argv) > 1 else 'heron'; OUT = sys.argv[2]; PRE = '--preview' in sys.argv
QUEEN, BITT, HEARTH = KIND == 'heronqueen', KIND == 'bittern', KIND == 'hearthswan'; SWAN = KIND in ('swan', 'hearthswan')
pi = np.pi; PV = 1.55 if PRE else 1.0                                       # coarser fields while shaping
rng = np.random.default_rng(7)

# ================================================================= the kit, widened from here (sculptkit.py itself is untouched)
# (1) both sides of a bird share one half of the picture, so it is twice as sharp; (2) quills bring their own source mesh and light mesh
CUR, LAST = {}, {}
_dec0, _lar0, _unw0, _ras0 = sk._decimate, sk._largest, sk._unwrap, sk._raster
FLIP = np.array([-1, 1, 1], F)
def _largest(v, f, b): CUR['b'] = b; return (v, f) if isinstance(b, Blades) else _lar0(v, f, b)
def _decimate(v, f, n, keep):
    b = CUR['b']
    if isinstance(b, Blades): return b.lv, b.lf
    if not (b.sym and getattr(b, 'mirror', True)): return _dec0(v, f, n, keep)
    h = (v[f][:, :, 0] > -1e-5).all(1); g = f[h]; m = np.zeros(len(v), bool); m[g] = True; j = np.cumsum(m) - 1
    a, t = _dec0(v[m], j[g], n // 2, keep[m] if keep is not None else None)
    e = np.sort(np.concatenate([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]]), 1); u, c = np.unique(e, axis=0, return_counts=True); bd = np.unique(u[c == 1]); bd = bd[np.abs(a[bd, 0]) < b.res * 3]; a[bd, 0] = 0
    b.half = (len(a), len(t)); return np.concatenate([a, a * FLIP]), np.concatenate([t, t[:, ::-1] + len(a)])
class _Px:
    def __init__(s, tex, n): s.tex, s.n = tex, n
    def normal(s, v): return s.n
def _pack(L, AW, AH):                                                     # as the kit's own, but it goes on shrinking until hundreds of feathers fit
    import xatlas
    co = xatlas.ChartOptions(); co.max_iterations = 2; co.normal_deviation_weight = 1.0; co.max_cost = 6.0; po = xatlas.PackOptions(); po.padding = 2 if AW <= 1024 else 3; po.resolution = AW; po.bilinear = True; po.bruteForce = False
    area = sum(b.tex * np.linalg.norm(np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]), axis=1).sum() / 2 for v, f, b in L); tpu = np.sqrt(AW * AH * .74 / area)
    for _ in range(40):
        a = xatlas.Atlas(); [a.add_mesh((v * np.sqrt(b.tex)).astype(F), f.astype(np.uint32), b.normal(v)) for v, f, b in L]; po.texels_per_unit = tpu; a.generate(co, po)
        if a.atlas_count == 1 and a.width <= AW and a.height <= AH: break
        tpu *= .965
    log('  atlas used %.0f%%, charts %d, %.2f mm a texel' % (100 * a.utilization, a.chart_count, 1000 / tpu)); out = []
    for i in range(len(L)): vm, idx, uv = a[i]; uv = uv * np.array([a.width / AW, a.height / AH]); uv[:, 1] = 1 - uv[:, 1]; out.append((vm.astype(int), idx.astype(np.int64), uv.astype(F)))
    return out
def _unwrap(L, AW, AH):
    M = []
    for v, f, b in L:
        n = b.normal(v); hf = getattr(b, 'half', None)
        if hf: v, f, n = v[:hf[0]], f[:hf[1]], n[:hf[0]]
        M.append((v, f, _Px(b.tex, n.astype(F))))
    out = []
    for (vm, idx, uv), (v, f, b) in zip(_pack(M, AW, AH), L):
        hf = getattr(b, 'half', None)
        if hf: vm, idx, uv = np.concatenate([vm, vm + hf[0]]), np.concatenate([idx, idx[:, ::-1] + len(vm)]), np.concatenate([uv, uv])
        b.vm = vm; out.append((vm, idx, uv))
    return out
def _raster(uv, idx, W, H): r = _ras0(uv, idx, W, H); LAST.update(idx=idx, bc=r[1], tri=r[2], new=True); return r
_open0 = sk._open
def _open(Q, N, bodies, diag, **k):                                        # a thin feather must not lie in its own shadow
    b = LAST.pop('blades', None)
    if b is None: return _open0(Q, N, bodies, diag, **k)
    v = _open0(Q + N * (b.q.field * 1.7), N, bodies, diag, **k); g = b.q.grp[b.ci]
    if os.environ.get('DBG'): log('open', b.name, {n: round(float(v[g == n].mean()), 2) for n in np.unique(g)})
    return v if b.sd > 0 else np.where(np.isin(g, b.q.airy), .66 + .34 * v, .50 + .50 * v)      # light comes through a feather
sk._decimate, sk._largest, sk._unwrap, sk._raster, sk._open = _decimate, _largest, _unwrap, _raster, _open

PROF = dict(flight=lambda s: (.45 + .55 * sst(0, .28, s)) * np.sqrt(np.maximum(0, 1 - np.maximum(0, (s - .66) / .345) ** 2.3)),
            covert=lambda s: (.55 + .45 * sst(0, .3, s)) * np.sqrt(np.maximum(0, 1 - np.maximum(0, (s - .45) / .555) ** 2.3)),
            lance=lambda s: (.35 + .65 * sst(0, .35, s)) * np.maximum(0, 1.004 - s ** 2.2) ** .8,
            plume=lambda s: (.35 + .65 * sst(0, .25, s)) * np.maximum(0, 1.01 - s) ** .55)
ROWS = dict(flight=[0, .3, .62, .82, .94, 1], covert=[0, .35, .66, .88, 1], lance=[0, .25, .5, .75, .92, 1], plume=[0, .15, .3, .45, .6, .75, .89, 1])
class Quills:
    "separate feathers. add(points, half width, up, weights at the root, weights at the tip): a feather along a curve, its upper face toward up"
    barb = .055; airy = ('crest', 'crown', 'plume', 'breast', 'ruff')
    def __init__(s): s.Q = []
    def add(s, pts, w, up, b0, b1=None, kind='flight', grp='', q=0., cam=.14, asym=0., roll=0., rows=None, both=True, bp=1.3, thick=.05):
        P = np.asarray(pts, float); U = np.asarray(up, float); U = np.tile(U, (len(P), 1)) if U.ndim == 1 else U; s.Q.append(dict(P=P, U=U, w=w, b0=b0, b1=b1 or b0, kind=kind, grp=grp, q=q, cam=cam, asym=asym, roll=roll, rows=rows or ROWS[kind], both=both, bp=bp, thick=thick, id=rng.random())); return s
    def row(s, H, n, z0, a0, z1, a1, h0, h1, wd, b0, b1, kind, grp, jit=.15, arch=0, sag=0, roll=.10, wild=.04, **k):
        "a row of n feathers on the hull H: each pair is (at the row's start, at its end); u = 0 the lower edge, 1 near the back"
        for i in range(n):
            u = i / max(1, n - 1); f = lambda p: p if np.isscalar(p) else p[0] + (p[1] - p[0]) * u; r = rng.normal(0, jit, 2) * [wild * .5, wild]; P, U = H.lay((f(z0), f(a0)), (f(z1) + r[0], f(a1) + r[1]), f(h0), f(h1), arch=f(arch), sag=sag); s.add(P, f(wd), U, b0, b1, kind, grp, q=u, roll=roll, **k)
        return s
    def strand(s, P, wd, up, b0, b1, grp, q=0, n=1, spread=.004, kind='plume', **k):
        "a loose plume (n of them, straying a little from each other)"
        P = np.asarray(P, float)
        for i in range(n): o = rng.normal(0, spread, (len(P), 3)) * np.linspace(0, 1, len(P))[:, None] ** 1.2; o[:, 0] = np.where(P[:, 0] + o[:, 0] < .0005, -P[:, 0] + .0005, o[:, 0]); s.add(P + o, wd, up, b0, b1, kind, grp, q=q, **k)
        return s
    def build(s, names, pitch, field):
        A = s.A = {k: np.array([f[k] for f in s.Q]) for k in ('w', 'q', 'cam', 'asym', 'id', 'thick')}; s.grp = np.array([f['grp'] for f in s.Q]); s.pitch = pitch; NS = s.NS = 41
        s.C, s.T, s.S, s.U, s.Wd = [np.zeros((len(s.Q), NS, 3)) for _ in range(4)] + [np.zeros((len(s.Q), NS))]; s.L = np.zeros(len(s.Q)); ss = np.linspace(0, 1, NS)
        for i, f in enumerate(s.Q):
            c = spline(f['P'], NS); s.L[i] = np.linalg.norm(np.diff(c, axis=0), axis=1).sum(); t = unit(np.gradient(c, axis=0)); k = np.linspace(0, 1, len(f['U'])); u = np.stack([np.interp(ss, k, f['U'][:, a]) for a in range(3)], 1); sd = unit(np.cross(u, t)); u = np.cross(t, sd)
            if f['roll']: a = f['roll']; sd, u = sd * np.cos(a) + u * np.sin(a), u * np.cos(a) - sd * np.sin(a)
            s.C[i], s.T[i], s.S[i], s.U[i] = c, t, sd, u; s.Wd[i] = f['w'] * np.maximum(PROF[f['kind']](ss), .10 if f['kind'] in ('lance', 'plume') else .16)
        s.names = names; s.field = field; return s
    def at(s, i, sv, name):                                               # frames read between the rows
        x = np.clip(sv, 0, 1) * (s.NS - 1); a = np.minimum(x.astype(int), s.NS - 2); t = x - a; A = getattr(s, name); t = t[..., None] if A.ndim == 3 else t; return A[i, a] * (1 - t) + A[i, a + 1] * t
    def relief(s, i, sv, tv):                                             # the shaft, the barbs, and a few splits in the vane; metres
        w = s.A['w'][i]; at = np.abs(tv); L = s.L[i]; ident = s.A['id'][i]; sh = np.maximum(0, 1 - (at / (.10 * (1.15 - .7 * sv))) ** 2) * .11 * w; ph = (sv * L / s.pitch - at * w * 1.5 / s.pitch) + ident * 7; b = np.sin(ph * 2 * pi) * s.barb * s.pitch * sst(1.05, .8, sv) * sst(.05, .2, at)
        return sh + b - s.split(i, sv, tv) * .05 * w
    def split(s, i, sv, tv):
        ident = s.A['id'][i]; L, w = s.L[i], s.A['w'][i]; o = np.zeros(len(sv)); at = np.abs(tv); k0 = sv - at * w * .75 / L
        for k in range(3): h = np.mod(ident * (13.7 + 7.3 * k) + .37 * k, 1); sg = np.where(np.mod(ident * (31 + k), 1) > .5, 1, -1); o = np.maximum(o, sst(.020, .004, np.abs(k0 - (.30 + .6 * h)) * (L / np.maximum(w, 1e-4)) / 9) * sst(.35, .6, at) * (tv * sg > 0))
        return o
    def sheet(s, i, sv, tv, side, fine):
        c, sd, u, w = s.at(i, sv, 'C'), s.at(i, sv, 'S'), s.at(i, sv, 'U'), s.at(i, sv, 'Wd'); k = (1 + s.A['asym'][i] * np.sign(tv)) * tv; h = s.A['cam'][i] * w * (1 - tv ** 2) + side * s.A['thick'][i] * s.A['w'][i] * (1 - np.abs(tv)) * (1 if side > 0 else .8)
        if fine: h = h + side * s.relief(i, sv, tv) * (1 - np.abs(tv) ** 6)
        return c + sd * (k * w)[..., None] + u * h[..., None]
    def weights(s, i, sv):
        W = np.zeros((len(i), len(s.names)), F)
        for q in np.unique(i):
            f = s.Q[q]; m = i == q; v = sv[m] ** f['bp']
            for d, k in ((f['b0'], 1 - v), (f['b1'], v)):
                for n, x in d.items(): W[m, s.names.index(n)] += x * k
        return W / W.sum(1, keepdims=True)
def _swap(W, names): return W[:, [names.index('r_' + n[2:] if n.startswith('l_') else 'l_' + n[2:] if n.startswith('r_') else n) for n in names]]
class Blades(Body):
    "one face (upper or under) of a set of quills, both wings"
    def __init__(s, name, q, side, tex): super().__init__(name, 'skin', .002, False, 10, tex); s.q, s.sd, s.fr = q, side, q.field if side > 0 else None; s.coats = []; s.tx = False
    def _mesh(s, fine):
        q = s.q; V_, F_, I_, S_, T_ = [], [], [], [], []; n = 0
        for i, f in enumerate(q.Q):
            sv = np.linspace(0, 1, 44 if not PRE else 16) if fine else np.array(f['rows'], float); tv = np.linspace(-1, 1, 13 if not PRE else 5) if fine else np.array([-1, 0, 1] if (s.sd > 0 or f['cam'] > .3) else [-1, 1], float); a, b = [x.ravel() for x in np.meshgrid(sv, tv, indexing='ij')]; ii = np.full(len(a), i)
            V_.append(q.sheet(ii, a, b, s.sd, fine)); m = len(tv); r, c = [x.ravel() for x in np.meshgrid(np.arange(len(sv) - 1), np.arange(m - 1), indexing='ij')]; k = r * m + c + n; t = np.concatenate([np.stack([k, k + 1, k + m], 1), np.stack([k + 1, k + m + 1, k + m], 1)])
            F_.append(t if s.sd < 0 else t[:, ::-1]); I_.append(ii); S_.append(a); T_.append(b); n += len(a)
        return [np.concatenate(x) for x in (V_, F_, I_, S_, T_)]
    def build(s):
        v, f, i, sv, tv = s._mesh(False); n = len(v); s.lv = np.concatenate([v, v * FLIP]).astype(F); s.lf = np.concatenate([f, f[:, ::-1] + n]).astype(np.int64); s.half = (n, len(f)); s.li, s.ls, s.lt = [np.concatenate([x, x]) for x in (i, sv, tv)]
        nn = s._soft(s._n(i, sv, tv), i); s.ln = np.concatenate([nn, nn * FLIP]).astype(F); w = s.q.weights(i, sv); s.lw = np.concatenate([w, _swap(w, s.q.names)])
        if s.fr:                                                          # a rough field of the whole set, for the shadows
            d = s._mesh(True)[0]; d = np.concatenate([d, d * FLIP]); s.res = s.fr; s.lo = d.min(0) - s.fr * 8; n3 = np.ceil((d.max(0) - s.lo) / s.fr).astype(int) + 9; g = np.ones(n3, bool); g[tuple(np.round((d - s.lo) / s.fr).astype(int).T)] = False; s.D = (ndi.distance_transform_edt(g) * s.fr - .5 * s.fr).astype(F)
        else: s.lo = np.zeros(3); s.D = np.full((2, 2, 2), 9, F)
        s.wmat = lambda P, names: s.lw[s.vm]; return s
    def _n(s, i, sv, tv): return unit(s.q.at(i, sv, 'U') + s.q.at(i, sv, 'S') * (2 * s.q.A['cam'][i] * tv)[:, None]) * s.sd
    def _soft(s, n, i):                                                   # an under face takes some of the light that falls on the feather's other side
        if s.sd > 0: return n
        a = ~np.char.startswith(s.q.grp[i].astype(str), 'o'); return unit(n + np.where(a, 1.35, .45)[:, None] * V(0, 1, 0) + np.where(a, .25, 0)[:, None] * V(0, 0, 1))
    def surface(s, step=1): v, f = s._mesh(True)[:2]; return np.concatenate([v, v * FLIP]).astype(F), np.concatenate([f, f[:, ::-1] + len(v)]).astype(np.int64)
    def project(s, P, it=3):
        if LAST.get('new') and len(P) == len(LAST['tri']):
            LAST['new'] = False; I = LAST['idx'][LAST['tri']]; b = LAST['bc']; vm = s.vm; s.ci = s.li[vm][I[:, 0]]; s.cs = (s.ls[vm][I] * b).sum(1); s.ct = (s.lt[vm][I] * b).sum(1); s.mir = np.where(I[:, 0] >= len(vm) // 2, -1, 1); s.cq = P; s.tx = True; LAST['blades'] = s
        return P
    def normal(s, P):
        if s.tx: s.tx = False; n = s._n(s.ci, s.cs, s.ct); n = s._soft(n, s.ci); n[:, 0] *= s.mir; return n.astype(F)
        if len(P) == len(s.lv): return s.ln
        return s.ln[s.vm]
    @property
    def detail(s): return s._detail
    @detail.setter
    def detail(s, v): pass
    def _detail(s, X, N):
        d = X - s.cq; d[:, 0] *= s.mir; q = s.q; a = s.cs + (d * q.at(s.ci, s.cs, 'T')).sum(1) / q.L[s.ci]; t = s.ct + (d * q.at(s.ci, s.cs, 'S')).sum(1) / np.maximum(q.at(s.ci, s.cs, 'Wd'), 1e-4); return q.relief(s.ci, a, t)
class Down(Coat):
    "body feathers, a little wider than their spacing so that no bare skin shows"
    wide = 1.5
    def plant(s, body, v, f): super().plant(body, v, f); s.W = s.W * s.wide; s.L = s.L * 1.18; s.tree = cKDTree(s.P + s.D * (s.L * .45)[:, None]); return s
    def near(s, Q, k=30): return s.tree.query(Q, k=min(k, len(s.P)), workers=2)[1].astype(np.int32)
    def eval(s, Q, nn): z = super().eval(Q, nn); u = z[:, 4] == 0; z[u, 0] = .45 * s.H[nn[u, 0]]; z[u, 2] = .5; return z      # a chance gap lies as high as its neighbours
def quill_ctx(c):                                                          # what a feather's painter knows
    b = c.body; q = b.q; i = b.ci; c.fs, c.ft, c.fi = b.cs.astype(F), b.ct.astype(F), i; c.fid = q.A['id'][i].astype(F); c.fq = q.A['q'][i].astype(F); c.grp = q.grp[i]; c.under = b.sd < 0; c.sp = q.split(i, b.cs, b.ct).astype(F)
    c.fl = q.L[i].astype(F); c.fw = q.A['w'][i].astype(F); return c
class Hull:
    "a bird's outer shape: rows (z, y centre, half width, half height). at(z, angle from the top, lift) -> point, outward direction"
    def __init__(s, rows): R = np.array(sorted(rows), float); s.f = PchipInterpolator(R[:, 0], R[:, 1:], extrapolate=True); s.z0, s.z1 = R[0, 0], R[-1, 0]
    def pt(s, z, a, h=0): y, rx, ry = s.f(np.clip(z, s.z0, s.z1)); return np.array([(rx + h) * np.sin(a), y + (ry + h) * np.cos(a), z])
    def at(s, z, a, h=0): p = s.pt(z, a, h); e = 1e-3; n = unit(np.cross(s.pt(z, a + e, h) - p, s.pt(z + e, a, h) - p)); return p, -n if n @ [np.sin(a), np.cos(a), 0] < 0 else n
    def lay(s, a, b, h0, h1, n=5, arch=0., sag=0.):
        "a feather lying on the hull from a = (z, angle) to b, lifted from h0 to h1"
        t = np.linspace(0, 1, n); R = [s.at(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * (u + sag * np.sin(pi * u)), h0 + (h1 - h0) * u + arch * np.sin(pi * u) ** 1.0) for u in t]; return np.array([r[0] for r in R]), np.array([r[1] for r in R])
class Line:
    "the bird's own middle line from the bill to the tail: where a spot sits along it (0..1) and which way its feathers lie"
    def __init__(s, pts): s.C = spline(np.asarray(pts, float), 240); s.T = unit(np.gradient(s.C, axis=0)); s.t = cKDTree(s.C)
    def g(s, P): Q = np.array(P, float); Q[:, 0] *= .55; return s.t.query(Q)[1] / 239.
    def d(s, P): Q = np.array(P, float); Q[:, 0] *= .55; j = s.t.query(Q, k=8)[1]; return s.T[j].mean(1)

# ================================================================= anatomy shared by all of them
def leg(b, hip, knee, ank, ft, r, toes, bones, thigh=None, web=False, knob=1.55):
    "a scaled leg: feathered thigh into a thin shank, the knobbed ankle, the tarsus, long jointed toes. toes: (angle, length, joints)"
    hip, knee, ank, ft = [np.array(p, float) for p in (hip, knee, ank, ft)]; th, sh, ta, fo = bones; m = lambda a, c, t, d=(0, 0, 0): (a + (c - a) * t + np.array(d)).tolist(); fwd = np.array([0, 0, 1.])
    if thigh: b.tube([hip.tolist() + [thigh[0], thigh[0] * 1.25], m(hip, knee, 1) + [thigh[1], thigh[1] * 1.25], m(knee, ank, .22, fwd * r * .5) + [thigh[2], thigh[2] * 1.2], m(knee, ank, .42) + [r * 1.25, r * 1.4]], [(th, 0), (sh, .3)] if th != sh else th, k=r * 2)
    b.tube([m(knee, ank, .15) + [r * 1.3], m(knee, ank, .5, fwd * r * .4) + [r * 1.0], m(knee, ank, .86) + [r * .98], ank.tolist() + [r * 1.15]], [(sh, 0), (ta, 1.0)] if sh != ta else sh, k=r * .8)
    b.ball(ank + [0, r * .1, 0], [r * knob * .92, r * knob * 1.35, r * knob * 1.05], ta, k=r * .9); b.ball(ank + [0, -r * .4, -r * 1.2], [r * .7, r * 1.5, r * .75], ta, k=r * .7)          # the ankle and its heel
    b.tube([ank.tolist() + [r * 1.2, r * 1.3], m(ank, ft, .2) + [r * .92, r * 1.12], m(ank, ft, .6) + [r * .86, r * 1.05], m(ank, ft, .92) + [r * 1.05, r * 1.15], ft.tolist() + [r * 1.35, r * 1.3]], [(ta, 0), (fo, .95)], k=r * .8)
    b.tube([m(ank, ft, .1, -fwd * r * .95) + [r * .42], m(ank, ft, .85, -fwd * r * .95) + [r * .4]], ta, k=r * .5)                                                                 # the tendon behind
    b.ball(ft + [0, -r * .3, r * .2], [r * 1.5, r * 1.05, r * 1.5], fo, k=r * .7); tips = []
    for ang, Lt, nj in toes:
        d = np.array([np.sin(ang), 0, np.cos(ang)]); hy = r * .72; P = [(ft + d * r * .5) * [1, 0, 1] + [0, hy * 1.5, 0]]; rr = [r * .92]
        for j in range(nj):
            t0, t1 = (j + .52) / nj, (j + 1) / nj; q = ft * [1, 0, 1] + d * Lt * t1; k = 1 - .42 * t1
            P += [ft * [1, 0, 1] + d * Lt * t0 + [0, hy * k * 1.02, 0], q + [0, hy * k * 1.12, 0]]; rr += [r * .56 * k, r * .80 * k]
        b.tube([p.tolist() + [q, q * .92] for p, q in zip(P, rr)], fo, k=r * .5)
        tip = P[-1]; tips.append((tip, d, r * .66 * .58))
    return tips
def hug(ops, c, d, lift):
    "from c outward along d, to just outside the shapes ops"
    P = np.array(c, float) + np.linspace(0, .2, 400)[:, None] * unit(np.array(d, float)); Q = P * [np.sign(P[-1, 0]) if P[-1, 0] else 1, 1, 1]; D = np.min([sk._dist_pts(o, Q)[0] for o in ops], 0); i = np.flatnonzero(D > lift); return P[i[0]] if len(i) and i[0] < 150 else None
def claws(b, tips, L, bone):
    for tip, d, r in tips: b.tube([(tip - d * L * .15).tolist() + [r * 1.05], (tip + d * L * .45 + [0, r * .35, 0]).tolist() + [r * .85], (tip + d * L + [0, -tip[1] * .75, 0]).tolist() + [r * .12]], bone, k=.0005)
def eyeball(c, r, look, bone, iris, rim, res, pupil=.46, tex=2.5, tris=500, slit=0.):
    e = Body('eye', mat='eye', res=res, tris=tris, tex=tex); e.ball(c, r, bone); e.veins = False; o = unit(np.array(look, float)); sd = unit(np.cross([0, 1., 0], o)); up = np.cross(o, sd); I, R = hexc(iris), hexc(rim)
    def paint(c_):
        d = unit(np.stack([c_.ax, c_.y, c_.z], 1) - V(*c)); a, u = d @ sd, d @ up; q = np.sqrt(a * a + u * u); fr = d @ o; an = np.arctan2(u, a); st = .82 + .22 * np.sin(an * 23 + 3 * np.sin(an * 7)) * sst(pupil * .9, pupil * 1.4, q); col = mix(I * 1.05, R, sst(pupil * 1.15, .96, q) * .85) * st[:, None]; col = mix(col, hexc('#060506'), sst(pupil + .05, pupil - .03, q)); col = mix(col, hexc('#0d0a08'), sst(.86, .97, q)); return np.where((fr < 0)[:, None], hexc('#0d0a08'), col)
    e.paint = paint; return e
def held(d, k, to='hips'):
    "bone weights d, with a share k held by another bone"
    r = {n: x * (1 - k) for n, x in d.items()}; r[to] = r.get(to, 0) + k; return r
def lock(c, name, a=.35, m=.62): return 1 + a * (swatch(name, c.t * .3 + c.id * 7, c.s * .7 + c.id * 3) - m)              # Chris's own brush strokes, one stroke per feather
