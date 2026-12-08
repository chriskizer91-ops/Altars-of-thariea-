"""16 Drip Candles in Lilac Wax (Home altar): sculpt, paint, bake.

How the picture was read (picture pixels):
  Seen from 13.5 degrees above (from the ellipses of the candle tops: 37 px tall for 160 px across).
  Three pillar candles stand on one level altar top, joined at the foot by a pool of wax:
    tall    back left, 890 px tall, 165 px radius
    middle  right, a little in front of the tall one, 700 px tall
    short   front, 540 px tall
  Each candle is turned round its own upright axis: straight sides from the picture's outline,
  a rounded rim, a melted dish on top, a wick and a flame (the flame shape is read row by row off
  the picture; it glows). The drips and facets are raised from the picture's light and dark.
  A two-strand rope runs round all three (its height is fitted to where the picture shows it);
  the bow, the lilac sprig and the crescent charm on its two little rings sit on the front.
"""
import os, sys, time, json
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from scipy.spatial import ConvexHull
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from cutout import load, make_mask, bleed, save_cutout
import lib17 as L

NAME = "16-drip-candles-in-lilac-wax"; TITLE = "Drip Candles in Lilac Wax"
TALL_M = 0.20            # proposal: the tall candle is 20 cm high (wax only)

E = np.radians(13.5); SE, CE = np.sin(E), np.cos(E)
OX, OY = 600.0, 1104.0
CANDLES = {   # name: (centre col, Z, top-rim centre row, core radius, wick col, flame rows (tip, widest, base), flame half width)
    "tall":   (481.0, -120.0, 210.0, 174.0, 478.0, (29, 149, 176), 36.0),
    "middle": (770.0, -40.0, 410.0, 170.0, 776.0, (258, 354, 392), 34.0),
    "short":  (525.0, 235.0, 632.0, 164.0, 540.0, (499, 583, 614), 28.0),
}
DEBUG = {}


def cam():
    R = np.array([[1, 0, 0], [0, CE, -SE], [0, SE, CE]])
    return L.Camera(R, 1.0, OX, OY)


def row_to_Y(row, Z):
    return (OY - row + Z * SE) / CE


def poly_mask(shape, pts):
    im = Image.new("L", (shape[1], shape[0]), 0)
    ImageDraw.Draw(im).polygon([tuple(p) for p in pts], fill=255)
    return np.asarray(im) > 0


def line_mask(shape, pts, width):
    im = Image.new("L", (shape[1], shape[0]), 0)
    ImageDraw.Draw(im).line([tuple(p) for p in pts], fill=255, width=width, joint="curve")
    return np.asarray(im) > 0


def to_world(col, row, depth):
    """Picture point at a given camera depth -> world point."""
    C = cam()
    xc = np.asarray(col, float) - OX; yc = -(np.asarray(row, float) - OY)
    P = np.stack([xc, yc, np.broadcast_to(depth, np.shape(xc))], -1)
    return P @ C.R          # R is orthonormal: world = R^T cam  (row vectors: cam @ R)


def cylinder_windows(cyl, zb, C, max_view=62.0):
    """For each height, the widest stretch of a candle's side the picture sees squarely and
    uncovered (angles in radians, None where there is none)."""
    X0, Z0, rc, Ht = cyl
    phis = np.radians(np.arange(-180, 180, 0.5))
    Ys = np.arange(0, Ht - 14, 2.0)
    Pg, Yg = np.meshgrid(phis, Ys)
    P = np.stack([X0 + (rc + 1) * np.sin(Pg), Yg, Z0 + (rc + 1) * np.cos(Pg)], -1).reshape(-1, 3)
    N = np.stack([np.sin(Pg), np.zeros_like(Pg), np.cos(Pg)], -1).reshape(-1, 3)
    vis, _, _ = L.visible(P, N, C, zb, 6.0)
    vis = vis.reshape(Pg.shape) & (np.abs(np.degrees(Pg)) < max_view)
    win = np.full((len(Ys), 2), np.nan)
    for i in range(len(Ys)):
        v = vis[i]
        lab, n = nd.label(v)
        if n == 0:
            continue
        sz = nd.sum(v, lab, range(1, n + 1)); k = 1 + np.argmax(sz)
        if sz.max() < 12:
            continue
        idx = np.nonzero(lab == k)[0]
        win[i] = phis[idx[0]] + 0.02, phis[idx[-1]] - 0.02
    return win


def make_fold(name, cyls, wins, MIN_W=np.radians(55)):
    """Points of a candle's side the picture does not show copy a seen point of the same wax:
    from the same candle when it shows a wide enough stretch at that height, otherwise from the
    candle that shows the most at the same distance below its rim (drips hang from the rim) or,
    near the foot, at the same height above the altar. The angle is reflected into the seen
    stretch, so drips and facets carry on round the back instead of smearing."""
    X0, Z0, rc, Ht = cyls[name]
    # for every height, the nearest height (within 90 px) that shows a wide enough stretch
    usable = {}
    for nm, w in wins.items():
        wd = np.nan_to_num(w[:, 1] - w[:, 0], nan=0)
        goodm = wd >= MIN_W
        idx = np.arange(len(w))
        Htn = cyls[nm][3]
        # zones: drips hang within 300 px of the rim; the plain body below; the pooled foot
        zone = np.where(Htn - idx * 2.0 < 300, 0, np.where(idx * 2.0 < 130, 2, 1))
        k = idx.copy()
        for zz in (0, 1, 2):
            gz = goodm & (zone == zz)
            lab, n = nd.label(gz)
            runs = [np.nonzero(lab == q)[0] for q in range(1, n + 1)]
            runs = [r_ for r_ in runs if len(r_) >= 20] or runs
            if not runs:
                continue
            longest = max(runs, key=len)
            for i in np.nonzero(~goodm & (zone == zz))[0]:
                if zz == 0:     # near the rim: nearest stretch, repeated, so drips keep hanging down
                    r_ = min(runs, key=lambda r_: min(abs(r_[0] - i), abs(r_[-1] - i)))
                    g0, g1 = r_[0], r_[-1]; ln = max(g1 - g0, 1)
                    k[i] = g0 + np.mod(i - g0, ln)
                else:           # plain body and foot: the longest stretch, mirrored (no seams, no drips to flip)
                    g0, g1 = longest[0], longest[-1]; ln = max(g1 - g0, 1)
                    t = np.mod(i - g0, 2 * ln); k[i] = g0 + (t if t < ln else 2 * ln - t)
        usable[nm] = k
    def width(nm, Y):
        w = wins[nm]; i = np.clip(np.round(Y / 2.0).astype(int), 0, len(w) - 1)
        i = usable[nm][i]
        a, b = w[i, 0], w[i, 1]
        ok = ~np.isnan(a) & (Y >= 0) & (Y <= cyls[nm][3] - 14)
        return np.where(ok, b - a, 0), np.where(ok, a, 0), np.where(ok, b, 0), i * 2.0

    def fold(Q):
        ph = np.arctan2(Q[:, 0] - X0, Q[:, 2] - Z0); r = np.hypot(Q[:, 0] - X0, Q[:, 2] - Z0)
        Y = Q[:, 1]
        best = None
        out = np.zeros_like(Q)
        choice = np.full(len(Q), -1); bw = np.zeros(len(Q)); ba = np.zeros(len(Q)); bb = np.zeros(len(Q)); by = Y.copy()
        names = list(cyls)
        for j, nm in enumerate(names):
            Htd = cyls[nm][3]
            body = (Ht - Y >= 300) & (Y >= 130)
            Yb = 130 + (Y - 130) * np.maximum(Htd - 430, 1) / max(Ht - 430, 1)
            Yd = np.where(Y < 130, Y, np.where(body, Yb, Htd - (Ht - Y)))
            w, a, b, Yu = width(nm, Yd)
            if nm == name:
                w = np.where(w >= MIN_W, w * 10, w)      # prefer its own wax when it shows enough
            better = w > bw
            choice = np.where(better, j, choice); bw = np.where(better, w, bw)
            ba = np.where(better, a, ba); bb = np.where(better, b, bb); by = np.where(better, Yu, by)
        # rows nobody shows: use the nearest shown height of the own candle
        none = choice < 0
        if none.any():
            w = wins[name]; okr = np.nonzero(~np.isnan(w[:, 0]))[0]
            i = np.clip(np.round(Y[none] / 2.0).astype(int), 0, len(w) - 1)
            k = okr[np.argmin(np.abs(okr[None, :] - i[:, None]), axis=1)]
            choice[none] = names.index(name); ba[none] = w[k, 0]; bb[none] = w[k, 1]; by[none] = k * 2.0
        wdt = np.maximum(bb - ba, 1e-3)
        own = (choice == names.index(name)) & (ph >= ba) & (ph <= bb)
        t = np.mod(ph - ba, 2 * wdt); ph2 = ba + np.where(t < wdt, t, 2 * wdt - t)
        ph2 = np.where(own, ph, ph2)
        Xd = np.array([cyls[n][0] for n in names])[choice]; Zd = np.array([cyls[n][1] for n in names])[choice]
        out = np.c_[Xd + r * np.sin(ph2), by, Zd + r * np.cos(ph2)]
        top = Y > Ht - 16
        pht = np.where(np.abs(ph) > np.pi / 2, np.sign(ph) * (np.pi - np.abs(ph)), ph)
        out[top] = np.c_[X0 + r[top] * np.sin(pht[top]), Y[top], Z0 + r[top] * np.cos(pht[top])]
        return out
    return fold


def build(log=print):
    t0 = time.time()
    img = load("02-Home-altar/16-drip-candles-in-lilac-wax.png"); M = make_mask(img, thr=14)
    pic = bleed(img, M, 2)
    H, W = M.shape
    C = cam()
    rr, cc = np.mgrid[0:H, 0:W]
    hsv = np.asarray(Image.fromarray(img).convert("HSV")).astype(float)
    h, s, v = hsv[..., 0] * 360 / 255, hsv[..., 1] / 255, hsv[..., 2] / 255
    # the flames' glow fades into the black: keep it soft in the cut-out, not a dark ring
    core = (v > 0.74) & (h > 12) & (h < 70) & (rr < 660)
    solid = nd.binary_fill_holes(nd.binary_closing(M & (img.max(-1) > 70), iterations=3))
    glow = nd.binary_dilation(core, iterations=80) & ~solid
    save_cutout(NAME, img, M, glow=glow)
    Lum = img.astype(np.float32) @ np.array([0.3, 0.55, 0.15]) / 255
    band = nd.gaussian_filter(Lum, 2) - nd.gaussian_filter(Lum, 18)
    drip = nd.gaussian_filter(np.clip(band, 0, None), 1.5); drip = drip / np.percentile(drip[M], 99)
    det = L.detail_map(img, M, 1.0, 4.0)

    # ---- regions drawn from the picture
    bow_poly = [(585, 840), (640, 835), (700, 842), (760, 820), (830, 797), (850, 800), (862, 850), (860, 880),
                (800, 905), (740, 905), (790, 960), (870, 1060), (860, 1075), (780, 1090), (765, 1125), (730, 1080),
                (700, 960), (690, 950), (680, 1045), (655, 1030), (620, 1010), (665, 925), (615, 945), (595, 925),
                (585, 880)]
    sprig_poly = [(705, 840), (720, 800), (705, 770), (710, 735), (760, 705), (800, 700), (830, 680), (880, 650),
                  (955, 642), (940, 680), (900, 720), (960, 770), (930, 785), (860, 780), (800, 800), (740, 830)]
    bow = poly_mask(M.shape, bow_poly) & M
    sprig = poly_mask(M.shape, sprig_poly) & M & ~bow
    charm_box = (cc > 436) & (cc < 586) & (rr > 924) & (rr < 1082)
    charm = charm_box & M & (h > 12) & (h < 55) & (s > 0.25) & (v > 0.18)
    charm = nd.binary_fill_holes(nd.binary_closing(charm, iterations=3))
    lab, n = nd.label(charm); charm = lab == (1 + np.argmax(nd.sum(charm, lab, range(1, n + 1))))
    rings = ((np.hypot(cc - 507, rr - 876) < 22) | (np.hypot(cc - 507, rr - 912) < 20)) & M
    up_l = [(296, 728), (350, 775), (420, 837), (470, 852), (520, 865), (590, 872)]
    lo_l = [(292, 805), (370, 840), (420, 877), (495, 892), (590, 900)]
    up_r = [(848, 818), (915, 785), (930, 778)]
    lo_r = [(780, 905), (870, 880), (920, 830), (932, 822)]
    rope = (line_mask(M.shape, up_l, 26) | line_mask(M.shape, lo_l, 26) | line_mask(M.shape, up_r, 26)
            | line_mask(M.shape, lo_r, 26)) & M & ~bow & ~rings
    flame = M & (v > 0.74) & (h > 12) & (h < 70) & (s > 0.12) & (rr < 660)
    flame = flame & ~((rr > 180) & (rr < 260)) & ~((rr > 395) & (rr < 470))   # keep the lit dish out
    tan = M & (h >= 10) & (h <= 52) & (s > 0.22) & (rr > 680)
    wax = M & ~bow & ~sprig & ~charm & ~rings & ~nd.binary_dilation(rope | tan, iterations=3) & ~flame
    DEBUG.update(bow=bow, sprig=sprig, charm=charm, rope=rope, flame=flame, wax=wax)

    parts = []
    # ---- candles
    for nm, (col, Z, top_row, rc, wcol, (ftip, fwide, fbase), fhw) in CANDLES.items():
        X = col - OX; Ht = row_to_Y(top_row, Z)
        dish = 28.0
        # profile: centre of the base, out along the floor, up the side, over the rim, into the dish
        rt = []; yt = []
        for f in np.linspace(0, 1, 30)[:-1]:
            rt.append(rc * f); yt.append(0.0)
        for y in np.arange(0, Ht - 14, 1.0):
            rt.append(rc); yt.append(y)
        for a in np.linspace(0, np.pi / 2, 30):
            rt.append(rc - 14 + 14 * np.cos(a)); yt.append(Ht - 14 + 14 * np.sin(a))
        for f in np.linspace(0, 1, 40)[1:]:
            rr_ = (rc - 14) * (1 - 0.28 * f); rt.append(rr_); yt.append(Ht - 2 * f)
        for f in np.linspace(0, 1, 60)[1:]:
            rr_ = (rc - 14) * 0.72 * (1 - f); rt.append(rr_); yt.append(Ht - 2 - dish * np.sin(np.pi / 2 * min(1, f * 1.6)))
        rt = np.array(rt); yt = np.array(yt)
        rt[0] = 0.0; rt[-1] = 0.0
        # foot: the wax pools outward in soft lobes over the bottom 110 px
        def rmod(I, T, rt=rt, yt=yt):
            y = yt[I]
            pool = np.clip(1 - y / 110.0, 0, 1) ** 2
            side = rt[I] >= rc - 0.5
            return np.where(side, pool * (56 + 16 * np.sin(6 * T + 1.3) + 8 * np.sin(11 * T)), 0.0)
        V, F = L.lathe(rt, yt, len(rt), [X, 0, Z], n_theta=440, rmod=rmod)
        ns = len(np.arange(0, Ht - 14, 1.0))
        gidx = np.unique(np.r_[[0, 7, 14, 21, 28], 29 + np.linspace(0, ns - 1, 24).astype(int),
                               29 + ns + np.array([0, 6, 12, 18, 24, 29, 36, 46, 56, 68, 80, 95, 110, 127])])
        gidx = np.clip(gidx, 0, len(rt) - 1)
        game = (lambda rt=rt, yt=yt, X=X, Z=Z, g=gidx, rm=rmod:
                L.lathe(rt[g], yt[g], len(g), [X, 0, Z], n_theta=30,
                        rmod=lambda I, T: rm(g[I], T)))
        cp = L.Part(f"candle_{nm}", V, F, fill="map", region=wax, budget=1500, relief=[(drip, 9.0), (det, 1.2)], game=game)
        cp.cyl = (X, Z, rc, Ht)
        parts.append(cp)
        log(f"  candle {nm}: {len(F):,} triangles, {Ht:.0f} px tall")
        # wick
        wx = wcol - OX
        w0 = Ht - 2 - dish; w1 = row_to_Y(fbase, Z) + 4
        pth = np.c_[np.full(30, wx), np.linspace(w0, w1, 30), np.full(30, Z)]
        pth[:, 0] += 5 * np.linspace(0, 1, 30) ** 2
        V, F = L.tube(pth, 5.0, n_around=24)
        wick_reg = M & (np.hypot(cc - wcol, rr - (fbase + 18)) < 24) & ~flame
        parts.append(L.Part(f"wick_{nm}", V, F, fill="nearest", region=wick_reg, budget=40,
                            game=lambda p=pth: L.tube(p[::6], 5.0, n_around=5)))
        # flame: width read row by row from the picture, leaning as painted
        fl = flame & (np.abs(cc - wcol) < 90) & (rr >= ftip - 3) & (rr <= fbase + 2)
        y_tip = row_to_Y(ftip, Z); y_base = row_to_Y(fbase, Z)
        sv = np.linspace(y_base, y_tip, 160)
        rows = OY - (sv * CE - Z * SE)
        half = []; cen = []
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
        def fmod(I, T, cen=cen, wcol=wcol):
            return 0.0
        V, F = L.lathe(rprof, sv, len(sv), [0, 0, Z], n_theta=160)
        V[:, 0] += np.interp(V[:, 1], sv, cen - OX)
        gi = np.unique(np.r_[np.linspace(0, len(sv) - 1, 14).astype(int)])
        def fgame(rp=rprof, sv=sv, cen=cen, Z=Z, gi=gi):
            v2, f2 = L.lathe(rp[gi], sv[gi], len(gi), [0, 0, Z], n_theta=12)
            v2[:, 0] += np.interp(v2[:, 1], sv, cen - OX)
            return v2, f2
        parts.append(L.Part(f"flame_{nm}", V, F, fill="nearest", region=fl if fl.any() else flame, budget=150,
                            emissive=True, game=fgame))

    # ---- rope round the three candles: two strands on a tilted loop
    pts = []
    for nm, (col, Z, *_r) in CANDLES.items():
        X = col - OX; rc = CANDLES[nm][3]
        th = np.linspace(0, 2 * np.pi, 360, endpoint=False)
        pts.append(np.c_[X + (rc + 13) * np.sin(th), Z + (rc + 13) * np.cos(th)])
    pts = np.concatenate(pts)
    hull = ConvexHull(pts); hp = pts[hull.vertices]
    # resample the hull outline evenly
    seg = np.r_[0, np.cumsum(np.linalg.norm(np.diff(np.r_[hp, hp[:1]], axis=0), axis=1))]
    u = np.linspace(0, seg[-1], 1400, endpoint=False)
    hx = np.interp(u, seg, np.r_[hp[:, 0], hp[0, 0]]); hz = np.interp(u, seg, np.r_[hp[:, 1], hp[0, 1]])
    # fit the tilted plane Y = a + b X + c Z to where the picture shows the upper strand on the front
    rows_fit = []
    for (cx_, ry_) in up_l + up_r:
        X = cx_ - OX
        k = np.argmin(np.abs(hx - X) + 1e6 * (hz < np.median(hz) - 0))
        cand = np.nonzero(np.abs(hx - X) < 6)[0]
        k = cand[np.argmax(hz[cand])] if len(cand) else k
        Zh = hz[k]
        rows_fit.append((X, Zh, row_to_Y(ry_, Zh)))
    A_ = np.array([[1, x, z] for x, z, _ in rows_fit]); bvec = np.array([y for *_, y in rows_fit])
    coef = np.linalg.lstsq(A_, bvec, rcond=None)[0]
    log(f"  rope plane Y = {coef[0]:.0f} + {coef[1]:.3f} X + {coef[2]:.3f} Z")
    for k, dy in (("upper", 0.0), ("lower", -38.0)):
        Y = coef[0] + coef[1] * hx + coef[2] * hz + dy
        pth = np.c_[hx, Y, hz]
        pth = nd.uniform_filter1d(pth, 9, axis=0, mode="wrap")
        rope_r = lambda t, q: 12.0 + 2.6 * np.cos(3 * q + 2 * np.pi * 160 * t)
        V, F = L.tube(pth, rope_r, n_around=40, closed=True, up=[0, 1, 0])
        rp = L.Part(f"rope_{k}", V, F, fill="map", region=rope, budget=600, relief=[(det, 1.0)],
                    game=lambda p=pth: L.tube(p[::20], 12.0, n_around=6, closed=True, up=[0, 1, 0]))
        zmid = (hz.min() + hz.max()) / 2
        def rope_map(Q, zmid=zmid, coef=coef, dy=dy):
            Z2 = np.where(Q[:, 2] < zmid + 60, 2 * (zmid + 60) - Q[:, 2], Q[:, 2])
            return np.c_[Q[:, 0], Q[:, 1] + coef[2] * (Z2 - Q[:, 2]), Z2]
        rp.mapfn = rope_map
        parts.append(rp)

    # ---- front pieces, built as shaped plates facing the picture
    def front_depth(col, row, nm):
        X0, Z0 = CANDLES[nm][0] - OX, CANDLES[nm][1]; rc = CANDLES[nm][3]
        X = col - OX
        Zf = Z0 + np.sqrt(max(rc ** 2 - (X - X0) ** 2, 0))
        Yf = row_to_Y(row, Zf)
        return Yf * SE + Zf * CE      # camera depth of that candle's front surface there

    def plate_unused():
        pass

    def plate(name, mask, half, depth, budget, fill_region, relief, step=0.8):
        r0, r1 = np.nonzero(mask.any(1))[0][[0, -1]]; c0, c1 = np.nonzero(mask.any(0))[0][[0, -1]]
        r0 -= 4; c0 -= 4; r1 += 5; c1 += 5
        m = mask[r0:r1, c0:c1]
        prof = lambda sd, x, y, e: half * np.sqrt(np.clip(1 - (1 - np.minimum(sd, half) / half) ** 2, 0, 1))
        V, F = L.slab(m, (r0, c0), step, prof)
        # picture units -> world: x = col, y = -row, z = camera depth offset
        Vw = to_world(V[:, 0], -V[:, 1], depth + V[:, 2])
        parts.append(L.Part(name, Vw, F, fill="through", region=fill_region, budget=budget, relief=relief))
        log(f"  {name} {len(F):,} triangles")
    plate("bow", nd.binary_closing(bow, iterations=2), 15.0, max(front_depth(640, 900, "short"), front_depth(800, 900, "middle")) + 30,
          900, bow, [(det, 3.0)], step=0.6)
    plate("sprig", sprig, 7.0, front_depth(820, 740, "middle") + 14, 700, sprig, [(det, 2.5)], step=0.6)
    plate("charm", charm, 8.0, front_depth(510, 1000, "short") + 16, 300, charm, [(det, 2.0)], step=0.5)
    # the two little rings the charm hangs from
    dch = front_depth(507, 890, "short") + 16
    for i, (cy, rad) in enumerate(((876, 16), (912, 13))):
        th = np.linspace(0, 2 * np.pi, 200, endpoint=False)
        cen = to_world(np.full_like(th, 507.0) + rad * np.cos(th), cy + rad * np.sin(th), np.full_like(th, dch))
        V, F = L.tube(cen, 4.5, n_around=24, closed=True)
        parts.append(L.Part(f"ring_{i}", V, F, fill="nearest", region=rings, budget=60,
                            game=lambda c=cen: L.tube(c[::20], 4.5, n_around=5, closed=True)))

    tot = sum(p.ntri for p in parts)
    log(f"  sculpt total {tot:,} triangles ({time.time()-t0:.0f}s)")
    zb = L.zbuffer(parts, C, M.shape)
    cyls = {p.name[7:]: p.cyl for p in parts if hasattr(p, "cyl")}
    wins = {nm: cylinder_windows(c, zb, C) for nm, c in cyls.items()}
    for p in parts:
        if hasattr(p, "cyl"):
            p.mapfn = make_fold(p.name[7:], cyls, wins)
    L.paint(parts, C, M.shape, tol=3.0, log=log)
    L.apply_relief(parts)
    L.colours(parts, pic)
    return parts, tot


def main():
    out_dir = os.path.join(os.path.dirname(os.path.dirname(HERE)), "assets", "3d", "items-01-17", "02-Home-altar")
    t0 = time.time()
    parts, tot = build()
    GV, GF, GL = L.build_game(parts)
    print("  game triangles", len(GF))
    g = L.bake(parts, GV, GF, GL, 1024)
    tall = CANDLES["tall"]; Ht = row_to_Y(tall[2], tall[1])
    s = TALL_M / Ht
    # origin: centre of the footprint on the ground (y = 0)
    foot = GV[GV[:, 1] < 30]
    cx, cz = (foot[:, 0].min() + foot[:, 0].max()) / 2, (foot[:, 2].min() + foot[:, 2].max()) / 2
    g2 = L.transform_game(g, np.eye(3) * s, -s * np.array([cx, 0, cz]))
    path = os.path.join(out_dir, NAME + ".glb")
    kb = L.write_glb(path, g2, TITLE, normal_px=768) / 1024
    bb = g2["V"].max(0) - g2["V"].min(0)
    info = dict(id=NAME, name=TITLE, group="altar", file="02-Home-altar/" + NAME + ".glb",
                sculpt_triangles=int(tot), triangles=int(len(GF)), kb=round(kb),
                size_m=[round(float(x), 3) for x in bb], seconds=round(time.time() - t0),
                pic_view=dict(tilt=13.5, yaw=0.0))
    json.dump(info, open(os.path.join("/home/claude/work/items17", NAME + ".json"), "w"), indent=1)
    print(info)


if __name__ == "__main__":
    main()
