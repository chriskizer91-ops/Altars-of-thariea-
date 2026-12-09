"""Drip candles in lilac wax: one, two and three candles, all cut from Christopher's one picture
(assets/2d/item-art-01-17/02-Home-altar/16-drip-candles-in-lilac-wax.png).

Same method as tools/items_01_17/item16_drip_candles.py (its picture reading, its helpers and lib17 are reused;
nothing in items_01_17 is changed). In plain words:
  1. Sculpt the whole group exactly as item16 reads the picture (three turned candles with drips raised from the
     picture, wicks, flames read row by row, the two-strand rope, the bow, the lilac sprig, the crescent charm), but
     finer (600 steps round each candle instead of 440), so even one candle alone is over a million triangles.
  2. Paint every part from the picture with the whole group standing as painted, so what hides what is the same as
     in the picture. Then pick the parts each model keeps:
        one   = the tall candle (wax, wick, flame)                          bare wax
        two   = the tall and the middle candle, with the rope round the two  (rope only)
        three = all three, with rope, bow, sprig and crescent charm          (the old group, same shape)
  3. Wax as bright as the picture: the painting already has light and shadow painted into the wax (dark left and
     back sides). The game lights it again, so those shadows count twice. The wax's large-scale shadow is lifted
     toward the picture's lit lilac (only lifted, never darkened; the fine drips and facets stay).
  4. Glow: the melted top and the rim glow warm in the picture. That warmth is baked into a separate glow picture
     (the glTF "emissive" picture). Each flame is its own named part ("flame_tall" ...), its origin at the wick,
     with a flame material that glows, so a page can make flames shine and flicker without touching the wax.
  5. Thin each model to a game model, bake colour, surface detail (normal map) and glow, save GLB files.

Run:  python3 -I candles.py            (about a minute; writes assets/3d/candles/*.glb and work stats)
"""
import sys as _s; _s.dont_write_bytecode = True  # never leave caches in his other tool folders
import os, sys, time, json, io
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from scipy.spatial import ConvexHull

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(HERE))
ITEMS = os.path.join(REPO, "tools", "items_01_17")
sys.path.insert(0, ITEMS)
from cutout import load, make_mask, bleed          # noqa: E402  (read only)
import lib17 as L                                  # noqa: E402
import item16_drip_candles as I16                  # noqa: E402  (its picture reading and helpers)

OUT = os.environ.get("CANDLE_OUT") or os.path.join(REPO, "assets", "3d", "candles")
WORK = "/home/claude/work/candles-model"
TALL_M = 0.20                 # same as the old group: the tall candle is 20 cm of wax (proposal)
SCULPT_THETA = 600            # steps round each candle in the sculpt (item16 used 440)
GAME_THETA = [30]             # steps round each candle in the game model (set per model)
CANDLES = I16.CANDLES
OX, OY, SE, CE = I16.OX, I16.OY, I16.SE, I16.CE
row_to_Y, to_world = I16.row_to_Y, I16.to_world

MODELS = [
    dict(id="drip-candle-1", title="Drip Candle in Lilac Wax (one)", count=1, cands=["tall"], rope=None, front=False,
         theta=44, keeps="bare wax: no rope, bow or charm"),
    dict(id="drip-candles-2", title="Drip Candles in Lilac Wax (two)", count=2, cands=["tall", "middle"], rope="pair",
         front=False, theta=32, keeps="the two-strand rope round both; no bow, sprig or charm"),
    dict(id="drip-candles-3", title="Drip Candles in Lilac Wax (three)", count=3, cands=["tall", "middle", "short"],
         rope="group", front=True, theta=30, keeps="everything in his picture: rope, bow, lilac sprig, crescent charm"),
]

# wax brightness: lift the picture's large-scale shadow toward this share of its lit wax
# hidden wax copies a seen stretch: a candle's own stretch is used only where it is at least this wide (degrees);
# item16 used 55 and 62
FOLD_MIN_W = float(os.environ.get("FOLD_MIN_W", "55")); VIEW_MAX = float(os.environ.get("VIEW_MAX", "62"))
LIFT_PCT, LIFT_K, LIFT_MAX, LIFT_SIGMA = 75, 0.75, 1.8, 22


def candle_lathe(nm, n_theta, log):
    col, Z, top_row, rc, wcol, (ftip, fwide, fbase), fhw = CANDLES[nm]
    X = col - OX; Ht = row_to_Y(top_row, Z); dish = 28.0
    rt, yt = [], []
    for f in np.linspace(0, 1, 30)[:-1]:
        rt.append(rc * f); yt.append(0.0)
    for y in np.arange(0, Ht - 14, 1.0):
        rt.append(rc); yt.append(y)
    for a in np.linspace(0, np.pi / 2, 30):
        rt.append(rc - 14 + 14 * np.cos(a)); yt.append(Ht - 14 + 14 * np.sin(a))
    for f in np.linspace(0, 1, 40)[1:]:
        rt.append((rc - 14) * (1 - 0.28 * f)); yt.append(Ht - 2 * f)
    for f in np.linspace(0, 1, 60)[1:]:
        rt.append((rc - 14) * 0.72 * (1 - f)); yt.append(Ht - 2 - dish * np.sin(np.pi / 2 * min(1, f * 1.6)))
    rt = np.array(rt); yt = np.array(yt); rt[0] = 0.0; rt[-1] = 0.0

    def rmod(I, T, rt=rt, yt=yt):
        y = yt[I]; pool = np.clip(1 - y / 110.0, 0, 1) ** 2
        side = rt[I] >= rc - 0.5
        return np.where(side, pool * (56 + 16 * np.sin(6 * T + 1.3) + 8 * np.sin(11 * T)), 0.0)
    V, F = L.lathe(rt, yt, len(rt), [X, 0, Z], n_theta=n_theta, rmod=rmod)
    ns = len(np.arange(0, Ht - 14, 1.0))
    gidx = np.unique(np.r_[[0, 7, 14, 21, 28], 29 + np.linspace(0, ns - 1, 24).astype(int),
                           29 + ns + np.array([0, 6, 12, 18, 24, 29, 36, 46, 56, 68, 80, 95, 110, 127])])
    gidx = np.clip(gidx, 0, len(rt) - 1)
    game = (lambda rt=rt, yt=yt, X=X, Z=Z, g=gidx, rm=rmod:
            L.lathe(rt[g], yt[g], len(g), [X, 0, Z], n_theta=GAME_THETA[0], rmod=lambda I, T: rm(g[I], T)))
    return V, F, game, (X, Z, rc, Ht, dish)


def rope_parts(tag, names, coef, rope_region, det):
    """Two strands on the tilted plane fitted by item16, round the hull of the named candles."""
    pts = []
    for nm in names:
        X = CANDLES[nm][0] - OX; Z = CANDLES[nm][1]; rc = CANDLES[nm][3]
        th = np.linspace(0, 2 * np.pi, 360, endpoint=False)
        pts.append(np.c_[X + (rc + 13) * np.sin(th), Z + (rc + 13) * np.cos(th)])
    pts = np.concatenate(pts)
    hp = pts[ConvexHull(pts).vertices]
    seg = np.r_[0, np.cumsum(np.linalg.norm(np.diff(np.r_[hp, hp[:1]], axis=0), axis=1))]
    u = np.linspace(0, seg[-1], 1400, endpoint=False)
    hx = np.interp(u, seg, np.r_[hp[:, 0], hp[0, 0]]); hz = np.interp(u, seg, np.r_[hp[:, 1], hp[0, 1]])
    out = []
    for k, dy in (("upper", 0.0), ("lower", -38.0)):
        Y = coef[0] + coef[1] * hx + coef[2] * hz + dy
        pth = nd.uniform_filter1d(np.c_[hx, Y, hz], 9, axis=0, mode="wrap")
        rope_r = lambda t, q: 12.0 + 2.6 * np.cos(3 * q + 2 * np.pi * 160 * t)
        V, F = L.tube(pth, rope_r, n_around=40, closed=True, up=[0, 1, 0])
        rp = L.Part(f"rope_{k}", V, F, fill="map", region=rope_region, budget=600, relief=[(det, 1.0)],
                    game=lambda p=pth: L.tube(p[::20], 12.0, n_around=6, closed=True, up=[0, 1, 0]))
        zmid = (hz.min() + hz.max()) / 2
        def rope_map(Q, zmid=zmid, coef=coef):
            Z2 = np.where(Q[:, 2] < zmid + 60, 2 * (zmid + 60) - Q[:, 2], Q[:, 2])
            return np.c_[Q[:, 0], Q[:, 1] + coef[2] * (Z2 - Q[:, 2]), Z2]
        rp.mapfn = rope_map; rp.kind = "rope"; rp.set = tag
        out.append(rp)
    return out


def build(log=print):
    """Sculpt and paint every part once. Returns the parts and the picture data."""
    t0 = time.time()
    img = load("02-Home-altar/16-drip-candles-in-lilac-wax.png"); M = make_mask(img, thr=14)
    pic = bleed(img, M, 2)
    H, W = M.shape; C = I16.cam()
    rr, cc = np.mgrid[0:H, 0:W]
    hsv = np.asarray(Image.fromarray(img).convert("HSV")).astype(float)
    h, s, v = hsv[..., 0] * 360 / 255, hsv[..., 1] / 255, hsv[..., 2] / 255
    Lum = img.astype(np.float32) @ np.array([0.3, 0.55, 0.15]) / 255
    band = nd.gaussian_filter(Lum, 2) - nd.gaussian_filter(Lum, 18)
    drip = nd.gaussian_filter(np.clip(band, 0, None), 1.5); drip = drip / np.percentile(drip[M], 99)
    det = L.detail_map(img, M, 1.0, 4.0)

    # ---- regions drawn from the picture (exactly item16's)
    bow_poly = [(585, 840), (640, 835), (700, 842), (760, 820), (830, 797), (850, 800), (862, 850), (860, 880),
                (800, 905), (740, 905), (790, 960), (870, 1060), (860, 1075), (780, 1090), (765, 1125), (730, 1080),
                (700, 960), (690, 950), (680, 1045), (655, 1030), (620, 1010), (665, 925), (615, 945), (595, 925),
                (585, 880)]
    sprig_poly = [(705, 840), (720, 800), (705, 770), (710, 735), (760, 705), (800, 700), (830, 680), (880, 650),
                  (955, 642), (940, 680), (900, 720), (960, 770), (930, 785), (860, 780), (800, 800), (740, 830)]
    bow = I16.poly_mask(M.shape, bow_poly) & M
    sprig = I16.poly_mask(M.shape, sprig_poly) & M & ~bow
    charm_box = (cc > 436) & (cc < 586) & (rr > 924) & (rr < 1082)
    charm = charm_box & M & (h > 12) & (h < 55) & (s > 0.25) & (v > 0.18)
    charm = nd.binary_fill_holes(nd.binary_closing(charm, iterations=3))
    lab, n = nd.label(charm); charm = lab == (1 + np.argmax(nd.sum(charm, lab, range(1, n + 1))))
    rings = ((np.hypot(cc - 507, rr - 876) < 22) | (np.hypot(cc - 507, rr - 912) < 20)) & M
    up_l = [(296, 728), (350, 775), (420, 837), (470, 852), (520, 865), (590, 872)]
    lo_l = [(292, 805), (370, 840), (420, 877), (495, 892), (590, 900)]
    up_r = [(848, 818), (915, 785), (930, 778)]
    lo_r = [(780, 905), (870, 880), (920, 830), (932, 822)]
    rope = (I16.line_mask(M.shape, up_l, 26) | I16.line_mask(M.shape, lo_l, 26) | I16.line_mask(M.shape, up_r, 26)
            | I16.line_mask(M.shape, lo_r, 26)) & M & ~bow & ~rings
    flame = M & (v > 0.74) & (h > 12) & (h < 70) & (s > 0.12) & (rr < 660)
    flame = flame & ~((rr > 180) & (rr < 260)) & ~((rr > 395) & (rr < 470))
    tan = M & (h >= 10) & (h <= 52) & (s > 0.22) & (rr > 680)
    wax = M & ~bow & ~sprig & ~charm & ~rings & ~nd.binary_dilation(rope | tan, iterations=3) & ~flame

    parts = []
    for nm, (col, Z, top_row, rc, wcol, (ftip, fwide, fbase), fhw) in CANDLES.items():
        V, F, game, (X, Z_, rc_, Ht, dish) = candle_lathe(nm, SCULPT_THETA, log)
        cp = L.Part(f"candle_{nm}", V, F, fill="map", region=wax, budget=1500, relief=[(drip, 9.0), (det, 1.2)], game=game)
        cp.cyl = (X, Z, rc, Ht); cp.kind = "wax"; cp.cand = nm; cp.dish = dish
        parts.append(cp)
        log(f"  candle {nm}: {len(F):,} triangles, {Ht:.0f} px tall")
        # wick
        wx = wcol - OX
        w0 = Ht - 2 - dish; w1 = row_to_Y(fbase, Z) + 4
        pth = np.c_[np.full(30, wx), np.linspace(w0, w1, 30), np.full(30, Z)]
        pth[:, 0] += 5 * np.linspace(0, 1, 30) ** 2
        V, F = L.tube(pth, 5.0, n_around=24)
        wick_reg = M & (np.hypot(cc - wcol, rr - (fbase + 18)) < 24) & ~flame
        wp = L.Part(f"wick_{nm}", V, F, fill="nearest", region=wick_reg, budget=40,
                    game=lambda p=pth: L.tube(p[::6], 5.0, n_around=5))
        wp.kind = "wick"; wp.cand = nm; parts.append(wp)
        # flame (item16's reading: width row by row, leaning as painted)
        fl = flame & (np.abs(cc - wcol) < 90) & (rr >= ftip - 3) & (rr <= fbase + 2)
        y_tip = row_to_Y(ftip, Z); y_base = row_to_Y(fbase, Z)
        sv = np.linspace(y_base, y_tip, 160)
        rows = OY - (sv * CE - Z * SE)
        half, cen = [], []
        for r_ in rows:
            xs = np.nonzero(fl[int(round(r_))])[0]
            if len(xs) >= 2:
                half.append((xs.max() - xs.min()) / 2); cen.append((xs.max() + xs.min()) / 2)
            else:
                half.append(0.0); cen.append(np.nan)
        half = nd.uniform_filter1d(np.array(half), 7)
        cen = np.array(cen); ok = ~np.isnan(cen)
        cen = np.interp(np.arange(len(cen)), np.nonzero(ok)[0], cen[ok]); cen = nd.uniform_filter1d(cen, 15)
        tt = np.linspace(0, 1, len(sv))
        shape = fhw * np.sin(np.pi * np.clip(tt, 0, 1) ** 0.45) ** 0.85
        rprof = np.maximum(0.65 * shape + 0.35 * np.minimum(half, fhw * 1.15), 0.5)
        rprof[0] = 0; rprof[-1] = 0
        V, F = L.lathe(rprof, sv, len(sv), [0, 0, Z], n_theta=160)
        V[:, 0] += np.interp(V[:, 1], sv, cen - OX)
        gi = np.unique(np.r_[np.linspace(0, len(sv) - 1, 14).astype(int)])
        def fgame(rp=rprof, sv=sv, cen=cen, Z=Z, gi=gi):
            v2, f2 = L.lathe(rp[gi], sv[gi], len(gi), [0, 0, Z], n_theta=12)
            v2[:, 0] += np.interp(v2[:, 1], sv, cen - OX)
            return v2, f2
        fp = L.Part(f"flame_{nm}", V, F, fill="nearest", region=fl if fl.any() else flame, budget=150,
                    emissive=True, game=fgame)
        fp.kind = "flame"; fp.cand = nm; parts.append(fp)

    # ---- rope: item16's plane fit (on the three-candle hull), then strands for the group and for the pair
    pts = []
    for nm in CANDLES:
        X = CANDLES[nm][0] - OX; Z = CANDLES[nm][1]; rc = CANDLES[nm][3]
        th = np.linspace(0, 2 * np.pi, 360, endpoint=False)
        pts.append(np.c_[X + (rc + 13) * np.sin(th), Z + (rc + 13) * np.cos(th)])
    pts = np.concatenate(pts); hp = pts[ConvexHull(pts).vertices]
    seg = np.r_[0, np.cumsum(np.linalg.norm(np.diff(np.r_[hp, hp[:1]], axis=0), axis=1))]
    u = np.linspace(0, seg[-1], 1400, endpoint=False)
    hx = np.interp(u, seg, np.r_[hp[:, 0], hp[0, 0]]); hz = np.interp(u, seg, np.r_[hp[:, 1], hp[0, 1]])
    fit = []
    for (cx_, ry_) in up_l + up_r:
        X = cx_ - OX
        cand = np.nonzero(np.abs(hx - X) < 6)[0]
        k = cand[np.argmax(hz[cand])]
        fit.append((X, hz[k], row_to_Y(ry_, hz[k])))
    A_ = np.array([[1, x, z] for x, z, _ in fit]); bvec = np.array([y for *_, y in fit])
    coef = np.linalg.lstsq(A_, bvec, rcond=None)[0]
    log(f"  rope plane Y = {coef[0]:.0f} + {coef[1]:.3f} X + {coef[2]:.3f} Z")
    # the rope's own colour: only its tan strands (the rope band in the picture also holds wax between the strands),
    # so hidden stretches of rope copy rope, not wax
    rope_tan = rope & (h >= 18) & (h <= 50) & (s > 0.25) & (v > 0.25)
    group_rope = rope_parts("group", list(CANDLES), coef, rope_tan, det)
    pair_rope = rope_parts("pair", ["tall", "middle"], coef, rope_tan, det)
    parts += group_rope

    # ---- front pieces (item16's shaped plates)
    def front_depth(col, row, nm):
        X0, Z0 = CANDLES[nm][0] - OX, CANDLES[nm][1]; rc = CANDLES[nm][3]
        X = col - OX
        Zf = Z0 + np.sqrt(max(rc ** 2 - (X - X0) ** 2, 0))
        return row_to_Y(row, Zf) * SE + Zf * CE

    def plate(name, mask, half, depth, budget, fill_region, relief, step=0.8):
        r0, r1 = np.nonzero(mask.any(1))[0][[0, -1]]; c0, c1 = np.nonzero(mask.any(0))[0][[0, -1]]
        r0 -= 4; c0 -= 4; r1 += 5; c1 += 5
        m = mask[r0:r1, c0:c1]
        prof = lambda sd, x, y, e: half * np.sqrt(np.clip(1 - (1 - np.minimum(sd, half) / half) ** 2, 0, 1))
        V, F = L.slab(m, (r0, c0), step, prof)
        Vw = to_world(V[:, 0], -V[:, 1], depth + V[:, 2])
        p = L.Part(name, Vw, F, fill="through", region=fill_region, budget=budget, relief=relief)
        p.kind = "front"; parts.append(p)
    plate("bow", nd.binary_closing(bow, iterations=2), 15.0,
          max(front_depth(640, 900, "short"), front_depth(800, 900, "middle")) + 30, 900, bow, [(det, 3.0)], step=0.6)
    plate("sprig", sprig, 7.0, front_depth(820, 740, "middle") + 14, 700, sprig, [(det, 2.5)], step=0.6)
    plate("charm", charm, 8.0, front_depth(510, 1000, "short") + 16, 300, charm, [(det, 2.0)], step=0.5)
    dch = front_depth(507, 890, "short") + 16
    for i, (cy, rad) in enumerate(((876, 16), (912, 13))):
        th = np.linspace(0, 2 * np.pi, 200, endpoint=False)
        cen = to_world(np.full_like(th, 507.0) + rad * np.cos(th), cy + rad * np.sin(th), np.full_like(th, dch))
        V, F = L.tube(cen, 4.5, n_around=24, closed=True)
        p = L.Part(f"ring_{i}", V, F, fill="nearest", region=rings, budget=60,
                   game=lambda c=cen: L.tube(c[::20], 4.5, n_around=5, closed=True))
        p.kind = "front"; parts.append(p)

    # ---- paint with the whole group standing as painted (same hiding as the picture)
    zb = L.zbuffer(parts, C, M.shape)
    cyls = {p.cand: p.cyl for p in parts if p.kind == "wax"}
    wins = {nm: I16.cylinder_windows(c, zb, C, max_view=VIEW_MAX) for nm, c in cyls.items()}
    for p in parts:
        if p.kind == "wax":
            p.mapfn = I16.make_fold(p.cand, cyls, wins, MIN_W=np.radians(FOLD_MIN_W))
    L.paint(parts, C, M.shape, tol=3.0, log=lambda *a: None)
    # the pair's rope: painted against the same picture hiding (the group's z-buffer)
    real_zb = L.zbuffer
    L.zbuffer = lambda *a, **k: zb
    try:
        L.paint(pair_rope, C, M.shape, tol=3.0, log=lambda *a: None)
    finally:
        L.zbuffer = real_zb
    parts += pair_rope
    # ---- wax as bright as the picture: lift the painted large-scale shadow (never darken)
    Lw = Lum * 255
    wsm = nd.gaussian_filter(wax.astype(np.float32), LIFT_SIGMA)
    Lbig = nd.gaussian_filter(Lw * wax, LIFT_SIGMA) / np.maximum(wsm, 1e-3)
    target = np.percentile(Lw[wax], LIFT_PCT)
    gain = np.clip((target / np.maximum(Lbig, 1.0)) ** LIFT_K, 1.0, LIFT_MAX).astype(np.float32)
    gain = np.where(wsm > 0.02, gain, 1.0).astype(np.float32)
    # the warm glow of the melted tops and lit rims, from the picture: warm (orange-yellow) and bright
    warm = (np.clip((v - 0.42) / 0.38, 0, 1) * np.clip((s - 0.18) / 0.3, 0, 1)
            * ((h > 8) & (h < 62)).astype(np.float32))
    warm = nd.gaussian_filter(warm.astype(np.float32), 1.5)
    stats = dict(lift_target_lum=round(float(target), 1))

    other = [p for p in parts if p.kind != "wax"]
    waxp = [p for p in parts if p.kind == "wax"]
    L.apply_relief(other)
    L.colours(other, pic)
    cleanpx = (wax & ~nd.binary_dilation(rope | bow | sprig | charm | rings | tan, iterations=14)).astype(np.float32)
    flames = [(nm, float(c[4]), float(c[5][1])) for nm, c in CANDLES.items()]
    import copy
    bare = []
    for p in waxp:
        q = copy.copy(p); q.V = p.V.copy(); q.N = p.N.copy(); q.src = p.src.copy(); q.var = "bare"; p.var = "group"
        bare.append(q)
    stats["quilt"] = quilt(waxp, pic, gain, cleanpx, flames, "group", log=log)
    stats["quilt"].update(quilt(bare, pic, gain, cleanpx, flames, "bare", log=log))
    parts += bare
    for p in parts:
        p.G = np.zeros_like(p.C)
        if p.kind == "wax":
            X, Z, rc, Ht = p.cyl
            r = np.hypot(p.V[:, 0] - X, p.V[:, 2] - Z); Y = p.V[:, 1]
            top = np.clip((Y - (Ht - 22)) / 10, 0, 1)                         # rim top and dish
            inner = np.clip(((rc - 14) * 0.80 - r) / 12, 0, 1) * (Y > Ht - p.dish - 8)   # the melted dish
            zone = np.maximum(top, inner) * ~p.q_side
            w = L.bilinear(warm, p.src[:, 0], p.src[:, 1]) * zone
            p.G = p.C0 * np.clip(w, 0, 1)[:, None]; p.Gdish = p.G.copy(); p.dishzone = np.clip(w, 0, 1)
        elif p.kind == "flame":
            p.G = p.C.copy()
    tot = sum(p.ntri for p in parts)
    log(f"  sculpt (all parts) {tot:,} triangles, {time.time()-t0:.0f}s")
    return parts, stats


QUILT_SEEN = 60.0     # degrees either side of the picture's view that count as squarely seen
QUILT_W, QUILT_F, QUILT_FY = 20.0, 4.0, 12.0   # tile width (deg), feather round (deg), feather up-down (px)


def quilt(waxp, pic, gain, cleanpx, flames, mode, seed=11, log=print):
    """Paint the candle sides the picture does not show squarely (behind, beside, or hidden by another candle or
    the rope) by copying seen wax in shifted tiles, never mirrored:
      drip zone (the top 300 px): copied from the same depth below a rim, so drips still hang from the rim;
      body: copied from any seen body wax;   foot (the bottom 130 px): from the same height above the altar.
    A tile carries on its neighbour's copy where it can, so copied stretches stay long and continuous; tile edges
    blend over 4 degrees (12 px up and down).
    Only clean wax is copied: at least 14 px from the rope, bow, sprig and charm in the picture, and outside the glow
    another candle's flame throws on it. mode 'group' keeps all squarely seen wax as painted; mode 'bare' (one candle,
    two candles) also repaints the seen wax that is not clean (rope shadows, the glow of the short candle's flame),
    because those things are not there."""
    from scipy.spatial import cKDTree
    NYB = int(max(p.cyl[3] for p in waxp) // 4) + 4
    for p in waxp:
        X, Z, rc, Ht = p.cyl
        V = p.V; Y = V[:, 1]
        r = np.hypot(V[:, 0] - X, V[:, 2] - Z)
        phi = np.degrees(np.arctan2(V[:, 0] - X, V[:, 2] - Z))
        side = (Y < Ht - 16) & (r >= rc - 0.5)
        front = p.vis & side & (np.abs(phi) < QUILT_SEEN)
        clean = L.bilinear(cleanpx, p.src[:, 0], p.src[:, 1]) > 0.5
        for (fc, fx, fy) in flames:
            if fc != p.cand:
                clean &= np.hypot(p.src[:, 0] - fx, p.src[:, 1] - fy) > 125
        donor = front & clean
        seen = donor if mode == "bare" else front
        pb = np.clip(((phi + 180) // 2).astype(int), 0, 179); yb = np.clip((Y // 4).astype(int), 0, NYB - 1)
        cnt = np.zeros((180, NYB)); sn = np.zeros((180, NYB))
        np.add.at(cnt, (pb[side], yb[side]), 1); np.add.at(sn, (pb[donor], yb[donor]), 1)
        grid = np.where(cnt > 0, sn / np.maximum(cnt, 1), 0.0)
        p.q_sat = np.pad(grid, ((1, 0), (1, 0))).cumsum(0).cumsum(1)     # summed table for window sums
        idx = np.nonzero(donor)[0]
        p.q_tree = cKDTree(np.c_[np.radians(phi[idx]) * rc, Y[idx]]); p.q_idx = idx
        p.q_phi, p.q_Y, p.q_side, p.q_seen = phi, Y, side, seen

    def frac(d, p0, p1, y0, y1):
        a, b = int((p0 + 180) // 2), int(np.ceil((p1 + 180) / 2))
        S = d.q_sat
        c, e = int(max(y0, 0) // 4), min(int(np.ceil(y1 / 4)), S.shape[1] - 1)
        if a < 0 or b > 180 or e <= c or b <= a:
            return 0.0
        tot = S[b, e] - S[a, e] - S[b, c] + S[a, c]
        return tot / ((b - a) * (e - c))

    report = {}
    for t in waxp:
        X, Z, rc, Ht = t.cyl
        rng = np.random.default_rng(seed + len(t.name) * 7 + int(Ht))
        nb = max(1, int(round((Ht - 300 - 130) / 100)))
        be = np.linspace(130, Ht - 300, nb + 1)
        rows = [("foot", 0.0, 130.0)] + [("body", be[i], be[i + 1]) for i in range(nb)] + [("drip", Ht - 300, Ht - 16)]
        cents = np.arange(-170, 180, QUILT_W)
        choice = {}
        for ri, (zone, y0, y1) in enumerate(rows):
            for ci, c in enumerate(cents):
                lo, hi = c - QUILT_W / 2 - QUILT_F, c + QUILT_W / 2 + QUILT_F
                cands = []
                for d in waxp:
                    Htd = d.cyl[3]
                    if zone == "foot":
                        yoffs = [0.0]
                    elif zone == "drip":
                        yoffs = [Htd - Ht]
                    else:
                        yoffs = list(np.arange(130 - y0, (Htd - 150) - y1 + 1, 16.0))
                    smin, smax = -QUILT_SEEN - lo, QUILT_SEEN - hi
                    for s_ in np.arange(np.ceil(smin / 2) * 2, smax + 1e-6, 4.0):
                        for yo in yoffs:
                            cands.append((frac(d, lo + s_, hi + s_, y0 + yo, y1 + yo), d, float(s_), float(yo)))
                def ok(cc):
                    d, s_, yo = cc
                    return frac(d, lo + s_, hi + s_, y0 + yo, y1 + yo) >= 0.93
                pick = None
                left = choice.get((ri, ci - 1))
                if left and ok(left):
                    pick = left
                up = choice.get((ri - 1, ci))
                if pick is None and zone == "body" and up and rows[ri - 1][0] == "body" and ok(up):
                    pick = up
                if pick is None and cands:
                    good = [cc for cc in cands if cc[0] >= 0.93]
                    if good:
                        wts = np.array([3.0 if cc[1] is t else 1.0 for cc in good])
                        k = rng.choice(len(good), p=wts / wts.sum()); pick = good[k][1:]
                    else:
                        pick = max(cands, key=lambda cc: cc[0])[1:]
                choice[(ri, ci)] = pick
        # blend the tiles' copies into the hidden side points
        Hm = t.q_side & ~t.q_seen
        hid = np.nonzero(Hm)[0]
        ph, Yh = t.q_phi[hid], t.q_Y[hid]
        Wsum = np.zeros(len(hid)); Csum = np.zeros((len(hid), 3)); Dsum = np.zeros(len(hid)); Gsum = np.zeros(len(hid))
        best = np.zeros(len(hid)); bsrc = np.zeros((len(hid), 2))
        used = set()
        for (ri, ci), (d, s_, yo) in choice.items():
            zone, y0, y1 = rows[ri]
            c = cents[ci]
            dphi = (ph - c + 180) % 360 - 180
            wp = np.clip((QUILT_W / 2 + QUILT_F - np.abs(dphi)) / (2 * QUILT_F), 0, 1)
            ylo = -1e9 if ri == 0 else y0; yhi = 1e9 if ri == len(rows) - 1 else y1
            wy = np.clip(np.minimum(Yh - ylo + QUILT_FY, yhi - Yh + QUILT_FY) / (2 * QUILT_FY), 0, 1)
            w = wp * wy
            k = np.nonzero(w > 0)[0]
            if not len(k):
                continue
            used.add((d.cand, round(s_), round(yo)))
            Xd, Zd, rcd, Htd = d.cyl
            pd = np.radians(c + dphi[k] + s_)
            yd = np.clip(Yh[k] + yo, 0, Htd - 16)
            j = d.q_idx[d.q_tree.query(np.c_[pd * rcd, yd])[1]]
            src = d.src[j]
            col = L.bilinear(pic.astype(np.float32), src[:, 0], src[:, 1])
            disp = sum(amp * L.bilinear(img, src[:, 0], src[:, 1]) for img, amp in t.relief)
            gg = L.bilinear(gain, src[:, 0], src[:, 1])
            Wsum[k] += w[k]; Csum[k] += w[k, None] * col; Dsum[k] += w[k] * disp; Gsum[k] += w[k] * gg
            b = w[k] > best[k]; best[k[b]] = w[k][b]; bsrc[k[b]] = src[b]
        Wsum = np.maximum(Wsum, 1e-9)
        # own picture for the rest (seen sides, rim, dish), the tiles' blend for the hidden sides
        n = len(t.V)
        src = t.src.copy(); src[hid] = bsrc
        C0 = L.bilinear(pic.astype(np.float32), t.src[:, 0], t.src[:, 1]); C0[hid] = Csum / Wsum[:, None]
        disp = sum(amp * L.bilinear(img, t.src[:, 0], t.src[:, 1]) for img, amp in t.relief); disp[hid] = Dsum / Wsum
        g = L.bilinear(gain, t.src[:, 0], t.src[:, 1]); g[hid] = Gsum / Wsum
        t.src = src
        vis0 = t.vis; t.vis = t.vis & ~Hm
        sm = L.seam_smoother(t)
        t.vis = vis0
        if sm is not None:
            disp = sm(disp, 6); C0 = sm(C0, 8); g = sm(g, 8)
        t.V = t.V + t.N * disp[:, None]; t.N = L.vertex_normals(t.V, t.F)
        t.smoother = sm
        t.C0 = C0; t.gain = g
        t.C = np.clip(C0 * g[:, None], 0, 255)
        report[mode + "_" + t.cand] = dict(hidden_side_share=round(float(len(hid) / max(t.q_side.sum(), 1)), 3), copies=len(used))
        log(f"  quilt {mode} {t.cand}: {len(hid):,} hidden side points ({len(hid)/max(t.q_side.sum(),1)*100:.0f}% of its side), {len(used)} copied stretches")
    return report


def select(parts, m):
    keep = []
    for p in parts:
        k = getattr(p, "kind", "")
        if k == "wax" and p.cand in m["cands"] and p.var == ("group" if m["front"] else "bare"):
            keep.append(p)
        elif k in ("wick", "flame") and p.cand in m["cands"]:
            keep.append(p)
        elif k == "rope" and p.set == m["rope"]:
            keep.append(p)
        elif k == "front" and m["front"]:
            keep.append(p)
    return keep


CANDLELIGHT = float(os.environ.get("CANDLELIGHT", "1.8"))   # strength of the flames' own light in the glow picture
CL_D0 = 260.0                         # px (about 5.8 cm): distance at which a flame's light falls to half
CL_TINT = np.array([1.0, 0.88, 0.78])  # warm candle light (gentle, so the wax stays lilac)


def _lin(c):
    c = np.clip(c / 255.0, 0, 1); return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def _srgb(c):
    c = np.clip(c, 0, 1); return 255 * np.where(c <= 0.0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - 0.055)


def candlelight(parts):
    """The glow picture: each wax point glows with the light of the flames standing in this model, as the painting
    shows (it is lit by its own flames). Its own flame shines through the wax from above, fading with distance down
    the candle; another candle's flame lights the wax that faces it. Added to the warm glow of the melted tops."""
    fl = [(p.cand, p.V.mean(0)) for p in parts if p.kind == "flame"]
    for p in parts:
        if p.kind not in ("wax", "rope", "front"):
            continue
        if not hasattr(p, "Gdish"):
            p.Gdish = np.zeros_like(p.C); p.dishzone = np.zeros(len(p.V))
        tot = np.zeros(len(p.V))
        for cand, c in fl:
            d = np.linalg.norm(p.V - c, axis=1)
            I = 1.0 / (1.0 + (d / CL_D0) ** 2)
            if p.kind == "wax" and cand == p.cand:
                tot += I
            else:
                Ldir = (c - p.V) / np.maximum(d[:, None], 1e-6)
                tot += I * np.clip((np.einsum("ij,ij->i", p.N, Ldir) + 0.3) / 1.3, 0, 1)
        tot *= 1 - p.dishzone            # the melted top already has its painted glow
        E = _lin(p.C) * CL_TINT * (CANDLELIGHT * 0.55 * tot)[:, None]
        p.G = np.clip(p.Gdish + _srgb(E), 0, 255)


def bake_model(parts, m, log=print):
    candlelight(parts)
    GAME_THETA[0] = m["theta"]
    GV, GF, GL = L.build_game(parts, log=lambda *a: None)
    g = L.bake(parts, GV, GF, GL, 1024)
    saved = [p.C for p in parts]
    for p in parts:
        p.C = p.G
    gg = L.bake(parts, GV, GF, GL, 1024, layout=g["layout"])
    for p, c in zip(parts, saved):
        p.C = c
    g["glow"] = gg["color"]
    g["labels"] = GL
    return g, GV, GF, GL


def write_glb(path, title, nodes, color, normal, glow, normal_px=768, glow_px=512, extras=None):
    """nodes: list of dict(name, V, N, UV(glTF: v down), F, material: 'wax'|'flame', T: translation, extras)."""
    import pygltflib as G
    blobs = []
    def add(b):
        off = sum(len(x) for x in blobs); pad = (-len(b)) % 4
        blobs.append(b + b"\0" * pad); return off, len(b)
    views, accs, meshes, gnodes = [], [], [], []
    def acc(arr, tgt, typ, ct, mm=False):
        off, ln = add(arr.tobytes())
        views.append(G.BufferView(buffer=0, byteOffset=off, byteLength=ln, target=tgt))
        a = G.Accessor(bufferView=len(views) - 1, componentType=ct, count=len(arr), type=typ)
        if mm:
            a.min = arr.min(0).tolist(); a.max = arr.max(0).tolist()
        accs.append(a); return len(accs) - 1
    images, textures = [], []
    def add_img(arr, q, px=None):
        im = Image.fromarray(arr)
        if px and px < im.size[0]:
            im = im.resize((px, px), Image.LANCZOS)
        b = io.BytesIO(); im.save(b, "JPEG", quality=q); off, ln = add(b.getvalue())
        views.append(G.BufferView(buffer=0, byteOffset=off, byteLength=ln))
        images.append(G.Image(bufferView=len(views) - 1, mimeType="image/jpeg"))
        textures.append(G.Texture(source=len(images) - 1, sampler=0)); return len(textures) - 1
    tc = add_img(color, 85); tn = add_img(normal, 80, normal_px); tg = add_img(glow, 85, glow_px)
    wax = G.Material(name="wax", pbrMetallicRoughness=G.PbrMetallicRoughness(
        baseColorTexture=G.TextureInfo(index=tc), metallicFactor=0.0, roughnessFactor=0.62),
        normalTexture=G.NormalMaterialTexture(index=tn, scale=1.0), emissiveTexture=G.TextureInfo(index=tg),
        emissiveFactor=[1.0, 1.0, 1.0], doubleSided=False,
        extras=dict(note="emissive picture = the warm glow of the melted top and lit rim, from his picture"))
    flame = G.Material(name="flame", pbrMetallicRoughness=G.PbrMetallicRoughness(
        baseColorTexture=G.TextureInfo(index=tc), metallicFactor=0.0, roughnessFactor=1.0),
        emissiveTexture=G.TextureInfo(index=tc), emissiveFactor=[1.0, 1.0, 1.0], doubleSided=False,
        extensions={"KHR_materials_emissive_strength": {"emissiveStrength": 1.5}},
        extras=dict(note="flame: glows with its own colour; scale or flicker the node about its origin (the wick)"))
    child_ids = []
    for nd_ in nodes:
        a_p = acc(nd_["V"].astype(np.float32), 34962, "VEC3", 5126, mm=True)
        a_n = acc(L.normalize(nd_["N"]).astype(np.float32), 34962, "VEC3", 5126)
        a_t = acc(nd_["UV"].astype(np.float32), 34962, "VEC2", 5126)
        idx = nd_["F"].astype(np.uint16 if len(nd_["V"]) < 65536 else np.uint32).ravel()
        a_i = acc(idx, 34963, "SCALAR", 5123 if idx.dtype == np.uint16 else 5125)
        prim = G.Primitive(attributes=G.Attributes(POSITION=a_p, NORMAL=a_n, TEXCOORD_0=a_t), indices=a_i,
                           material=0 if nd_["material"] == "wax" else 1)
        meshes.append(G.Mesh(primitives=[prim], name=nd_["name"]))
        gnodes.append(G.Node(mesh=len(meshes) - 1, name=nd_["name"], translation=[float(x) for x in nd_["T"]],
                             extras=nd_.get("extras", {})))
        child_ids.append(len(gnodes) - 1)
    gnodes.append(G.Node(name=title, children=child_ids, extras=extras or {}))
    gl = G.GLTF2(scene=0, scenes=[G.Scene(nodes=[len(gnodes) - 1])], nodes=gnodes, meshes=meshes,
                 materials=[wax, flame], accessors=accs, bufferViews=views,
                 buffers=[G.Buffer(byteLength=sum(len(x) for x in blobs))], images=images, textures=textures,
                 samplers=[G.Sampler(magFilter=9729, minFilter=9987, wrapS=33071, wrapT=33071)],
                 extensionsUsed=["KHR_materials_emissive_strength"],
                 asset=G.Asset(version="2.0", generator="Altars of Thariea tools/candles"))
    gl.set_binary_blob(b"".join(blobs)); gl.save_binary(path)
    return os.path.getsize(path)


def save_model(parts, m, g, GL, scale, log=print):
    """Split the baked game model into the wax node and one node per flame, scale to metres, write the GLB."""
    V = g["V"]; N = g["N"]; F = g["F"]; uv = g["uv"]
    lab = np.asarray(GL)
    foot = V[V[:, 1] < 30]
    cx, cz = (foot[:, 0].min() + foot[:, 0].max()) / 2, (foot[:, 2].min() + foot[:, 2].max()) / 2
    Vm = (V - np.array([cx, 0, cz])) * scale
    UV = np.c_[uv[:, 0], 1 - uv[:, 1]]
    nodes = []; flames = []
    groups = [("wax", "wax", [i for i, p in enumerate(parts) if p.kind != "flame"])]
    for i, p in enumerate(parts):
        if p.kind == "flame":
            groups.append((f"flame_{p.cand}", "flame", [i]))
    for name, mat, ids in groups:
        fsel = np.isin(lab, ids)
        Fs = F[fsel]; used = np.unique(Fs); remap = -np.ones(len(V), np.int64); remap[used] = np.arange(len(used))
        Vs = Vm[used]
        if mat == "flame":
            T = np.array([Vs[:, 0].mean(), Vs[:, 1].min(), Vs[:, 2].mean()])
            ex = dict(candle=name[6:], flame_height_m=round(float(np.ptp(Vs[:, 1])), 4),
                      flame_tip_m=[round(float(x), 4) for x in Vs[np.argmax(Vs[:, 1])]],
                      note="origin at the flame's foot on the wick: scale this node to flicker")
            flames.append(dict(node=name, base_m=[round(float(x), 4) for x in T], height_m=ex["flame_height_m"]))
        else:
            T = np.zeros(3); ex = dict(note="wax, wicks and any rope, bow or charm; emissive picture = glow of the melted tops")
        nodes.append(dict(name=name, V=Vs - T, N=N[used], UV=UV[used], F=remap[Fs], material=mat, T=T, extras=ex))
    bb_lo, bb_hi = Vm.min(0), Vm.max(0)
    path = os.path.join(OUT, m["id"] + ".glb")
    extras = dict(candles=m["count"], flames=flames, proposal=True,
                  note="from Christopher's picture 'Drip candles in lilac wax'; sizes are proposals")
    kb = write_glb(path, m["title"], nodes, g["color"], g["normal"], g["glow"], extras=extras) / 1024
    return dict(path=path, kb=kb, bounds=[bb_lo.tolist(), bb_hi.tolist()], flames=flames,
                tri_wax=int(sum(len(n_["F"]) for n_ in nodes if n_["material"] == "wax")),
                tri_flames=int(sum(len(n_["F"]) for n_ in nodes if n_["material"] == "flame")))


def main(only=None):
    os.makedirs(OUT, exist_ok=True); os.makedirs(WORK, exist_ok=True)
    t0 = time.time()
    parts, stats = build()
    Ht = row_to_Y(CANDLES["tall"][2], CANDLES["tall"][1]); scale = TALL_M / Ht
    for m in MODELS:
        if only and m["id"] not in only:
            continue
        sel = select(parts, m)
        g, GV, GF, GL = bake_model(sel, m)
        r = save_model(sel, m, g, GL, scale)
        sculpt = int(sum(p.ntri for p in sel))
        lo, hi = np.array(r["bounds"][0]), np.array(r["bounds"][1])
        wax_heights = {p.cand: round(float(p.cyl[3] * scale), 4) for p in sel if p.kind == "wax"}
        info = dict(id=m["id"], name=m["title"], candles=m["count"], file=os.path.basename(r["path"]),
                    sculpt_triangles=sculpt, triangles=int(len(GF)), triangles_wax=r["tri_wax"],
                    triangles_flames=r["tri_flames"], kb=round(r["kb"]), size_m=[round(float(x), 4) for x in hi - lo],
                    bounds_m=[[round(float(x), 4) for x in lo], [round(float(x), 4) for x in hi]],
                    wax_heights_m=wax_heights, flames=r["flames"], keeps=m["keeps"],
                    parts=[p.name for p in sel], uv_coverage=round(float(g["coverage"]), 3), **stats)
        json.dump(info, open(os.path.join(WORK, m["id"] + ".json"), "w"), indent=1)
        Image.fromarray(g["color"]).save(os.path.join(WORK, m["id"] + "_color.png"))
        Image.fromarray(g["glow"]).save(os.path.join(WORK, m["id"] + "_glow.png"))
        Image.fromarray(g["normal"]).save(os.path.join(WORK, m["id"] + "_normal.png"))
        print(json.dumps({k: info[k] for k in ("id", "sculpt_triangles", "triangles", "kb", "size_m", "wax_heights_m")}))
    print(f"done in {time.time()-t0:.0f}s")


if __name__ == "__main__":
    main(sys.argv[1:] or None)
