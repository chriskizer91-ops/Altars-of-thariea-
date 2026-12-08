"""01 Bog Oak Knife (Io): sculpt, paint, bake.

Parts read from the picture (turned upright, 35.6 degrees, so the blade points up):
  blade   flat-ground wedge: sharp along the right edge and the clipped top-left edge,
          a rounded 5 mm spine along the lower left edge, thinner toward the tip;
          the moon-and-cattail engraving is cut in.
  guard   gold cross-guard with curled horns, rounded bar section; gem and its gold bezel
          on both faces.
  collar, grip, band, pommel   turned round the grip's own centre line; the grip's bark
          grain and the crossing cloth wraps are raised from the picture; the pommel is
          eight-sided with the moth raised.
"""
import os, sys, time, json
import numpy as np
from PIL import Image
from scipy import ndimage as nd
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from cutout import load, make_mask, bleed, save_cutout
import lib17 as L

NAME = "01-bog-oak-knife"; TITLE = "Bog Oak Knife"
LENGTH_M = 0.31           # proposal: tip to pommel end


DEBUG = {}


def build(log=print):
    t0 = time.time()
    img0 = load("01-Worn-pieces/01-bog-oak-knife.png"); m0 = make_mask(img0)
    save_cutout(NAME, img0, m0)
    P = 300; img = np.pad(img0, ((P, P), (P, P), (0, 0))); m = np.pad(m0, P)
    c = (337.14 + P, 930.71 + P); ANG = 35.62
    R = np.asarray(Image.fromarray(img).rotate(ANG, resample=Image.BICUBIC, center=c))
    M = np.asarray(Image.fromarray(m.astype(np.uint8) * 255).rotate(ANG, resample=Image.BILINEAR, center=c)) > 127
    pic = L.np.asarray(bleed(R, M, 2))
    H, W = M.shape
    rows = np.arange(H)[:, None] + np.zeros((1, W), int); cols = np.arange(W)[None, :] + np.zeros((H, 1), int)
    hsv = np.asarray(Image.fromarray(R).convert("HSV")).astype(float)
    h, s, v = hsv[..., 0] * 360 / 255, hsv[..., 1] / 255, hsv[..., 2] / 255
    gold = M & (h > 18) & (h < 50) & (s > 0.45) & (v > 0.35)
    goldc = nd.binary_closing(gold, iterations=4) & M

    # ---- regions in the upright picture
    gem_c = np.array([663.0, 838.0]); gem_r = 37.0
    gem = (np.hypot(cols - gem_c[0], rows - gem_c[1]) < gem_r)
    bez = (np.hypot(cols - gem_c[0], rows - gem_c[1]) < 52) & ~gem
    collar_rows = (902, 952)
    collar = M & (rows >= collar_rows[0]) & (rows <= collar_rows[1]) & (cols > 570) & (cols < 740)
    # guard: from the top edge of the gold down to the silhouette (its shadowed underside is dark)
    gband = goldc & (rows >= 770) & (rows <= 900)
    top = np.where(gband.any(0), np.argmax(gband, 0), H)
    guard = M & (rows >= top[None, :]) & (rows <= 945) & ~((rows >= collar_rows[0]) & (cols > 568) & (cols < 742))
    guard = guard | gem | bez
    lab, n = nd.label(guard); sz = nd.sum(guard, lab, range(1, n + 1)); guard = lab == (1 + np.argmax(sz))
    # smooth the outline: shadowed gold underneath reads as ragged
    guard = nd.binary_opening(guard, iterations=3)
    guard = (nd.gaussian_filter(guard.astype(np.float32), 2.5) > 0.5) & M
    lab, n = nd.label(guard); sz = nd.sum(guard, lab, range(1, n + 1)); guard = lab == (1 + np.argmax(sz))
    DEBUG["guard"] = guard
    blade = M & ~guard & (rows < 900)
    lab, n = nd.label(blade); sz = nd.sum(blade, lab, range(1, n + 1)); blade = lab == (1 + np.argmax(sz))
    blade_paint = blade.copy()
    # the blade carries on under the guard (tang), so it sits inside the guard, not on it
    under = (rows >= 790) & (rows <= 860) & (cols >= 600) & (cols <= 830) & guard
    blade_geo = nd.binary_closing(blade | under, iterations=3)
    grip_rows = (950, 1276); band_rows = (1272, 1320); pom_rows = (1316, 1496)

    last = [600, 700]
    def row_extent(r):
        xs = np.nonzero(M[int(r)] & (np.arange(W) > 560))[0]
        if len(xs):
            last[:] = [xs.min(), xs.max()]
        return tuple(last)
    ext = np.array([row_extent(r) for r in range(900, 1497)], float)
    ext = nd.uniform_filter1d(ext, 5, axis=0)
    cen_tab = (ext[:, 0] + ext[:, 1]) / 2; rad_tab = (ext[:, 1] - ext[:, 0]) / 2
    cen_tab = nd.uniform_filter1d(cen_tab, 41)

    def tab(t, row):
        return np.interp(row, np.arange(900, 1497), t)

    # relief maps (in picture pixels)
    det = L.detail_map(R, M, 1.0, 5.0)
    wrap = M & (h > 15) & (h < 50) & (s < 0.42) & (v > 0.42) & (rows > 960) & (rows < 1270)
    wrapm = nd.gaussian_filter(nd.binary_opening(wrap, iterations=2).astype(np.float32), 1.6)
    goldm = nd.gaussian_filter(gold.astype(np.float32), 1.2)
    engr = M & ((h < 15) | (h > 320)) & (s > 0.28) & (rows > 560) & (rows < 790) & blade
    engr = nd.gaussian_filter(nd.binary_opening(engr).astype(np.float32), 0.8)

    parts = []
    # ---- blade: wedge
    r0, r1 = np.nonzero(blade_geo.any(1))[0][[0, -1]]; c0, c1 = np.nonzero(blade_geo.any(0))[0][[0, -1]]
    r0 -= 4; c0 -= 4; r1 += 5; c1 += 5
    bm = blade_geo[r0:r1, c0:c1]
    # which outline is sharp: everything except the lower-left spine (rows 490..900, left side)
    edge = bm & ~nd.binary_erosion(bm)
    er, ec = np.nonzero(edge); er_abs = er + r0; ec_abs = ec + c0
    midx = np.interp(er_abs, np.arange(H), np.where(blade_geo.any(1), (np.argmax(blade_geo, 1) + (W - 1 - np.argmax(blade_geo[:, ::-1], 1))) / 2, 0))
    spine = (er_abs > 488) & (ec_abs < midx)
    sharp = np.ones_like(bm); sharp[er[~spine], ec[~spine]] = False
    d_sharp = nd.distance_transform_edt(sharp).astype(np.float32)
    CAP = 11.0; GRIND = 58.0

    def blade_prof(sd, x, y, extra):
        row = -y
        cap = CAP * np.clip(0.42 + 0.58 * (row - 84) / 520, 0.42, 1.0)
        ds = L.bilinear(d_sharp, x - c0, row - r0)
        wedge = 0.5 + (cap - 0.5) * np.clip(ds / GRIND, 0, 1)
        rnd = cap * np.sqrt(np.clip(1 - (1 - np.minimum(sd, cap) / cap) ** 2, 0, 1))
        return np.minimum(wedge, np.maximum(rnd, 0.0 if True else 0)) * (sd > 0)
    V, F = L.slab(bm, (r0, c0), 0.8, blade_prof)
    parts.append(L.Part("blade", V, F, fill="through", region=blade_paint, budget=1500,
                        relief=[(engr, -1.6)]))
    log(f"  blade {len(F):,} triangles")

    # ---- guard: rounded bar
    r0, r1 = np.nonzero(guard.any(1))[0][[0, -1]]; c0, c1 = np.nonzero(guard.any(0))[0][[0, -1]]
    r0 -= 4; c0 -= 4; r1 += 5; c1 += 5
    gm = guard[r0:r1, c0:c1]
    GR = 24.0
    def guard_prof(sd, x, y, extra):
        return GR * 0.9 * np.sqrt(np.clip(1 - (1 - np.minimum(sd, GR) / GR) ** 2, 0, 1))
    V, F = L.slab(gm, (r0, c0), 0.7, guard_prof)
    parts.append(L.Part("guard", V, F, fill="through", region=guard & ~gem & ~bez, budget=800,
                        relief=[(det, 0.8)]))
    log(f"  guard {len(F):,} triangles")
    gz = GR * 0.9
    # gem: low faceted dome on both faces; bezel: gold ring round it
    for side, sgn in (("front", 1), ("back", -1)):
        # faceted gem: eight-sided, flat table on top, sloping crown, as painted
        def gem_r_fn(S, T, base=gz - 6):
            hgt = S - base
            r = np.where(hgt < 8, gem_r, gem_r - (gem_r - 17) * np.clip((hgt - 8) / 9, 0, 1) ** 0.8)
            k = np.pi / 4
            return r * np.cos(k / 2) / np.cos(((T + k / 2) % k) - k / 2)
        sv = np.linspace(gz - 6, gz + 11, 120)
        V, F = L.revolve(sv, gem_r_fn, np.array([gem_c[0], -gem_c[1], 0.0]), [0, 0, 1], [0, 1, 0], n_theta=256)
        if sgn < 0:
            V[:, 2] *= -1; F = F[:, [0, 2, 1]]
        parts.append(L.Part("gem_" + side, V, F, fill="nearest", region=gem, budget=160, relief=[(det, 0.5)]))
        th = np.linspace(0, 2 * np.pi, 420, endpoint=False)
        path = np.c_[gem_c[0] + 44 * np.cos(th), -gem_c[1] + 44 * np.sin(th), np.full_like(th, sgn * (gz + 1))]
        V, F = L.tube(path, 8.0, n_around=48, closed=True)
        parts.append(L.Part("bezel_" + side, V, F, fill="nearest", region=bez, budget=200))

    # ---- turned parts: collar, grip, band, pommel
    def turned(name, ra, rb, region, budget, relief, oct=False, grow=0.0, ends=(4.0, 4.0)):
        step = 0.5
        rws = np.arange(ra, rb + step, step)
        def radius(S, T):
            row = -S
            r = tab(rad_tab, row) + grow
            # soften the two ends into a rounded edge
            ea, eb = ends
            r = r - ea * (1 - np.sqrt(np.clip(1 - (np.clip((ra + ea) - row, 0, ea) / ea) ** 2, 0, 1))) if ea else r
            r = r - eb * (1 - np.sqrt(np.clip(1 - (np.clip(row - (rb - eb), 0, eb) / eb) ** 2, 0, 1))) if eb else r
            if oct:
                k = np.pi / 4
                r = r * np.cos(k / 2) / np.cos(((T + k / 2) % k) - k / 2)
            return np.maximum(r, 0.5)
        V, F = L.revolve(-rws, radius, np.zeros(3), [0, 1, 0], [0, 0, 1], n_theta=384)
        V[:, 0] += tab(cen_tab, -V[:, 1])
        ax_x = tab(cen_tab, (ra + rb) / 2)
        p = L.Part(name, V, F, fill="rot", axis=(np.array([ax_x, 0, 0]), np.array([0, 1.0, 0])),
                   region=region, budget=budget, relief=relief)
        parts.append(p); log(f"  {name} {len(F):,} triangles")
    turned("collar", *collar_rows, collar, 300, [(det, 0.8)], grow=2.0, ends=(5, 5))
    gripreg = M & (rows >= grip_rows[0]) & (rows <= grip_rows[1])
    turned("grip", *grip_rows, gripreg, 1500, [(det, 2.2), (wrapm, 5.0)], ends=(0, 0))
    bandreg = M & (rows >= band_rows[0]) & (rows <= band_rows[1])
    turned("band", *band_rows, bandreg, 300, [(det, 0.8)], grow=2.0, ends=(5, 5))
    pomreg = M & (rows >= pom_rows[0])
    turned("pommel", *pom_rows, pomreg, 700, [(det, 1.6), (goldm * (rows > 1330), 4.0)], oct=True, ends=(0, 14))

    tot = sum(p.ntri for p in parts)
    log(f"  sculpt total {tot:,} triangles ({time.time()-t0:.0f}s)")
    cam = L.Camera()
    L.paint(parts, cam, M.shape, tol=3.0, log=log)
    L.apply_relief(parts)
    L.colours(parts, pic)
    meta = dict(length_px=1409.0, grip_row=1113.0, axis_x=float(tab(cen_tab, 1113)), top_row=84.0, bottom_row=1493.0)
    return parts, tot, meta


def main():
    out_dir = os.path.join(os.path.dirname(os.path.dirname(HERE)), "assets", "3d", "items-01-17", "01-Worn-pieces")
    t0 = time.time()
    parts, tot, meta = build()
    GV, GF, GL = L.build_game(parts)
    print("  game triangles", len(GF))
    g = L.bake(parts, GV, GF, GL, 1024)
    s = LENGTH_M / meta["length_px"]
    # origin: middle of the grip; blade up (+Y); flat of the blade faces +Z
    t = -s * np.array([meta["axis_x"], -meta["grip_row"], 0])
    g2 = L.transform_game(g, np.eye(3) * s, t)
    path = os.path.join(out_dir, NAME + ".glb")
    kb = L.write_glb(path, g2, TITLE, normal_px=1024) / 1024
    bb = g2["V"].max(0) - g2["V"].min(0)
    info = dict(id=NAME, name=TITLE, group="blades", file="01-Worn-pieces/" + NAME + ".glb",
                sculpt_triangles=int(tot), triangles=int(len(GF)), kb=round(kb),
                size_m=[round(float(x), 3) for x in bb], seconds=round(time.time() - t0))
    json.dump(info, open(os.path.join("/home/claude/work/items17", NAME + ".json"), "w"), indent=1)
    print(info)


if __name__ == "__main__":
    main()
