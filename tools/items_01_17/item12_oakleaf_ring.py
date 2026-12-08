"""12 Oakleaf Ring: sculpt, paint, bake.

How the picture was read (numbers in picture pixels):
  The ring lies flat and is seen from 27.8 degrees above. That angle and the ring's size come
  from fitting an ellipse to the edge of the hole (fit error 1.5 px): inner radius 390 px,
  band 120 px tall and about 35 px thick.
  band      a closed loop with a rounded-rectangle section, turned round the ring's axis.
  leaves    the oak-leaf wreath is a curved shell on the outside of the band. Its outline on
            the seen half is read straight off the picture (every point of the shell that the
            picture shows as part of the ring); the hidden back half is the mirror of the front,
            plus the leaf tips the picture shows peeking over the far rim. Veins are raised
            from the picture's lines.
  ornament  the heart-shaped frame of gold rims and two leaves, a curved plate standing in
            front of the band (slightly left of centre, as painted).
  acorn     a scaled cap (a flattened dome, scales raised from the picture), a faceted amber
            nut (eight-sided, pointed), and a curled stem.
  wraps     two purple cords, each wound twice round the band beside the ornament.
  berries   five small round buds on short stems, three left and two right.
"""
import os, sys, time, json
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from cutout import load, make_mask, bleed, save_cutout
import lib17 as L

NAME = "12-oakleaf-ring"; TITLE = "Oakleaf Ring"
INNER_DIAM_M = 0.0175    # proposal: about a US size 7 ring (17.5 mm across the inside)

E = np.radians(27.82); SE, CE = np.sin(E), np.cos(E)
OX, OY = 636.0, 480.0
RI, RO, HH = 390.0, 425.0, 60.0      # band inner and outer radius, half height
RL = RO + 4.0                        # leaf shell (inside surface)
RP = 452.0                           # ornament plate
DEBUG = {}


def cam():
    R = np.array([[1, 0, 0], [0, CE, -SE], [0, SE, CE]])
    return L.Camera(R, 1.0, OX, OY)


def poly_mask(shape, pts):
    im = Image.new("L", (shape[1], shape[0]), 0)
    ImageDraw.Draw(im).polygon([tuple(p) for p in pts], fill=255)
    return np.asarray(im) > 0


SRC0, SRC1 = 26.0, 68.0


def src_angle(deg):
    """Which seen angle each angle round the ring copies its leaves from (degrees)."""
    deg = np.asarray(deg, float)
    per = SRC1 - SRC0
    out = deg.copy()
    r = deg > 70
    out = np.where(r, SRC0 + np.mod(deg - 70, per), out)
    l = deg < -70
    out = np.where(l, -(SRC0 + np.mod(-deg - 70, per)) * -1, out)   # mirrored: same pattern, read from the right
    return out


def yscale(deg):
    """Leaves round the back are drawn lower, so they only peek over the far rim as painted."""
    a = np.clip((np.abs(deg) - 70) / 50, 0, 1)
    return 1 - 0.45 * a


def flare(Y):
    return 0.22 * np.maximum(np.abs(Y) - HH, 0)


def build(log=print):
    t0 = time.time()
    img = load("01-Worn-pieces/12-oakleaf-ring.png"); M = make_mask(img)
    save_cutout(NAME, img, M)
    pic = bleed(img, M, 2)
    H, W = M.shape
    C = cam()
    hsv = np.asarray(Image.fromarray(img).convert("HSV")).astype(float)
    h, s, v = hsv[..., 0] * 360 / 255, hsv[..., 1] / 255, hsv[..., 2] / 255
    purple = M & ((h < 12) | (h > 300)) & (s > 0.25)
    purple = nd.binary_opening(purple, iterations=2)
    lab, n = nd.label(purple); sz = nd.sum(purple, lab, range(1, n + 1))
    purple = np.isin(lab, 1 + np.nonzero(sz > 3000)[0])
    det = L.detail_map(img, M, 1.0, 5.0)

    plate_poly = [(300, 640), (335, 603), (420, 596), (500, 604), (560, 596), (650, 598), (702, 624), (728, 680),
                  (742, 760), (768, 842), (752, 884), (690, 912), (620, 946), (560, 962), (492, 976), (430, 958),
                  (360, 922), (300, 884), (283, 830), (288, 760), (298, 700)]
    plate_reg = poly_mask(M.shape, plate_poly) & M & ~nd.binary_dilation(purple, iterations=2)
    berries = [((248, 715), 23), ((290, 738), 19), ((256, 763), 19), ((742, 782), 22), ((792, 802), 25)]
    berry_joint = [(318, 792), (318, 792), (318, 792), (692, 832), (692, 832)]
    rr, cc = np.mgrid[0:H, 0:W]
    berry_reg = np.zeros_like(M)
    for (bx, by), br in berries:
        berry_reg |= np.hypot(cc - bx, rr - by) < br + 2
    stem_reg = np.zeros_like(M)
    for ((bx, by), br), (jx, jy) in zip(berries, berry_joint):
        im = Image.new("L", (W, H), 0); ImageDraw.Draw(im).line([(bx, by), (jx, jy)], fill=255, width=12)
        stem_reg |= np.asarray(im) > 0
    stem_reg &= M

    parts = []
    # ---- band: rounded-rectangle section swept round the axis
    th = np.linspace(0, 2 * np.pi, 1280, endpoint=False)
    Rm = (RI + RO) / 2; a, b, nexp = HH, (RO - RI) / 2, 5.0
    path = np.c_[Rm * np.sin(th), np.zeros_like(th), Rm * np.cos(th)]
    def band_r(t, q):
        return (np.abs(np.cos(q) / a) ** nexp + np.abs(np.sin(q) / b) ** nexp) ** (-1 / nexp)
    V, F = L.tube(path, band_r, n_around=192, closed=True, up=[0, 1, 0])
    band = L.Part("band", V, F, fill="rot", axis=(np.zeros(3), np.array([0, 1.0, 0])), budget=900,
                  relief=[(det, 1.2)])
    parts.append(band); log(f"  band {len(F):,} triangles")
    # where the far half of the band shows in the picture
    far = V[V[:, 2] < 0]
    c_, r_, _ = C.project(far)
    farimg = np.zeros(M.shape, bool)
    farimg[np.clip(r_.astype(int), 0, H - 1), np.clip(c_.astype(int), 0, W - 1)] = True
    farimg = nd.binary_closing(farimg, iterations=3)
    DEBUG["far"] = farimg

    # ---- leaf shell, built flat in (arc length, height) then curved round the band
    step = 1.0
    arc = np.arange(-np.pi * RL, np.pi * RL, step)
    Ys = np.arange(175, -175, -step)
    A_, Y_ = np.meshgrid(arc, Ys)
    phi = A_ / RL
    R_ = RL + flare(Y_) + 6.0
    P = np.stack([R_ * np.sin(phi), Y_, R_ * np.cos(phi)], -1).reshape(-1, 3)
    pc, pr, _ = C.project(P)
    pc = pc.reshape(A_.shape); pr = pr.reshape(A_.shape)
    inb = (pc >= 0) & (pc < W - 1) & (pr >= 0) & (pr < H - 1)
    pci = np.clip(np.round(pc).astype(int), 0, W - 1); pri = np.clip(np.round(pr).astype(int), 0, H - 1)
    sil = M[pri, pci] & inb
    excl = (plate_reg | nd.binary_dilation(purple, iterations=3) | berry_reg | stem_reg)[pri, pci]
    front = np.cos(phi) > 0.03
    near_side = np.abs(np.sin(phi)) > 0.93
    lf = sil & front & ~excl & ~farimg[pri, pci]
    # The picture shows the leaves clearly only where it looks at them fairly squarely. Past
    # 70 degrees round the side (and all round the back) the wreath is continued with copies of
    # the right-hand leaves the picture shows best (26..68 degrees), mirrored on the left side,
    # so the leaf tips always point away from the acorn, as painted.
    deg = np.degrees(phi)
    src = src_angle(deg)
    mi = np.clip(np.round((np.radians(src) * RL + np.pi * RL) / step).astype(int), 0, len(arc) - 1)
    ysrc = Y_ / yscale(deg)
    yi = np.clip(np.round((175 - ysrc) / step).astype(int), 0, len(Ys) - 1)
    tiled = lf[yi, mi] & (np.abs(ysrc) < 174)
    leafmask = np.where(np.abs(deg) > 70, tiled, lf)
    leafmask = nd.binary_opening(leafmask, iterations=2)
    leafmask = (nd.gaussian_filter(leafmask.astype(np.float32), 1.2) > 0.5)
    lab, n = nd.label(leafmask); sz = nd.sum(leafmask, lab, range(1, n + 1))
    leafmask = np.isin(lab, 1 + np.nonzero(sz > 250)[0])
    DEBUG["leafmask"] = leafmask

    def leaf_prof(sd, x, y, e):
        return 7.0 * np.sqrt(np.clip(1 - (1 - np.minimum(sd, 7.0) / 7.0) ** 2, 0, 1))
    def leaf_bend(V):
        ph = V[:, 0] / RL; Y = V[:, 1]
        r = RL + 6.0 + flare(Y) + V[:, 2]
        return np.c_[r * np.sin(ph), Y, r * np.cos(ph)]
    # grid: column 0 = arc[0], row 0 = Y=175 (so y = -(row + origin_r) gives Y)
    V, F = L.slab(leafmask, (-175.0, arc[0]), 1.35, leaf_prof, bend=leaf_bend)
    leaves = L.Part("leaves", V, F, fill="map", budget=2000, relief=[(det, 2.4)])
    def leaf_map(Q):
        ph = np.degrees(np.arctan2(Q[:, 0], Q[:, 2])); r = np.hypot(Q[:, 0], Q[:, 2])
        sp = np.radians(src_angle(ph))
        ys = Q[:, 1] / yscale(ph)
        r = r - flare(Q[:, 1]) + flare(ys)
        return np.c_[r * np.sin(sp), ys, r * np.cos(sp)]
    leaves.mapfn = leaf_map
    parts.append(leaves); log(f"  leaves {len(F):,} triangles")

    # ---- ornament plate: curved shell at RP covering the heart frame
    arc2 = np.arange(-0.9 * RP, 0.5 * RP, 1.0)
    Ys2 = np.arange(230, -320, -1.0)
    A2, Y2 = np.meshgrid(arc2, Ys2)
    ph2 = A2 / RP
    P2 = np.stack([(RP + 20) * np.sin(ph2), Y2, (RP + 20) * np.cos(ph2)], -1).reshape(-1, 3)
    c3, r3, _ = C.project(P2)
    pm = plate_reg[np.clip(np.round(r3).astype(int), 0, H - 1), np.clip(np.round(c3).astype(int), 0, W - 1)].reshape(A2.shape)
    pm = nd.binary_fill_holes(nd.binary_closing(pm, iterations=3))
    def plate_prof(sd, x, y, e):
        return 20.0 * np.sqrt(np.clip(1 - (1 - np.minimum(sd, 20.0) / 20.0) ** 2, 0, 1))
    def plate_bend(V):
        ph = V[:, 0] / RP; r = RP + V[:, 2]
        return np.c_[r * np.sin(ph), V[:, 1], r * np.cos(ph)]
    V, F = L.slab(pm, (-230.0, arc2[0]), 1.2, plate_prof, bend=plate_bend)
    plate = L.Part("ornament", V, F, fill="nearest", region=plate_reg, budget=900, relief=[(det, 5.0)])
    parts.append(plate); log(f"  ornament {len(F):,} triangles")

    # ---- acorn
    AX, AZ = 505.0 - OX, None
    AR = 495.0
    KZ = 0.8                         # the acorn is a little shallower front-to-back than across
    AZ = np.sqrt(AR ** 2 - AX ** 2)
    brim_row = 707.0
    YB = (OY - brim_row + AZ * SE) / CE
    capA, capB = 118.0, 61.0
    sv = np.linspace(YB - 10, YB + capB, 260)
    def cap_r(S, T):
        y = S - YB
        dome = capA * np.sqrt(np.clip(1 - (np.clip(y, 0, None) / capB) ** 2, 0, 1))
        lip = np.where(y < 0, capA + 3 - 4 * np.abs(y + 5) / 5, dome)
        return np.where(y < 0, lip, dome) / np.sqrt(np.cos(T) ** 2 / KZ ** 2 + np.sin(T) ** 2)
    V, F = L.revolve(sv, cap_r, np.array([AX, 0, AZ]), [0, 1, 0], [0, 0, 1], n_theta=512)
    cap_game = lambda: L.revolve(np.r_[np.linspace(YB - 10, YB, 3), np.linspace(YB + 3, YB + capB - 0.5, 12)], cap_r,
                                 np.array([AX, 0, AZ]), [0, 1, 0], [0, 0, 1], n_theta=32)
    cap_reg = M & (np.hypot((cc - 505) / 120, (rr - 705) / 80) < 1.02) & (rr < 790)
    parts.append(L.Part("acorn_cap", V, F, fill="rot", axis=(np.array([AX, 0, AZ]), np.array([0, 1.0, 0])),
                        region=cap_reg, budget=500, relief=[(det, 3.0)], game=cap_game))
    nutL, nutR = 236.0, 93.0
    sv = np.linspace(YB - nutL, YB - 2, 300)
    def nut_r(S, T):
        d = YB - S
        r = np.where(d < 45, nutR * (0.94 + 0.06 * np.clip(d / 45, 0, 1)),
                     nutR * np.clip(1 - np.clip((d - 45) / (nutL - 45), 0, 1) ** 1.7, 0, 1) ** 0.62)
        k = np.pi / 4
        r = r * np.cos(k / 2) / np.cos(((T + k / 2) % k) - k / 2)
        return np.maximum(r / np.sqrt(np.cos(T) ** 2 / KZ ** 2 + np.sin(T) ** 2), 0.3)
    V, F = L.revolve(sv, nut_r, np.array([AX, 0, AZ]), [0, 1, 0], [0, 0, 1], n_theta=512)
    nut_game = lambda: L.revolve(np.linspace(YB - nutL + 1, YB - 2, 14), nut_r, np.array([AX, 0, AZ]), [0, 1, 0], [0, 0, 1], n_theta=16)
    nut_reg = M & (np.hypot((cc - 502) / 96, (rr - 800) / 120) < 1.05) & (rr > 735)
    parts.append(L.Part("acorn_nut", V, F, fill="rot", axis=(np.array([AX, 0, AZ]), np.array([0, 1.0, 0])),
                        region=nut_reg, budget=320, relief=[(det, 1.5)], game=nut_game))
    # stem: up from the cap, curling to the right (picture: 530,630 -> 512,572 -> 570,592)
    tt = np.linspace(0, 1, 120)
    top = np.array([AX + 8, YB + capB - 6, AZ])
    pts = np.c_[top[0] + 10 * np.sin(tt * 2.2) + 48 * np.clip(tt - 0.55, 0, 1) / 0.45 * 1.0,
                top[1] + 72 * np.sin(np.clip(tt, 0, 0.7) / 0.7 * np.pi / 2) - 26 * np.clip(tt - 0.7, 0, 1) / 0.3,
                top[2] + 8 * tt]
    V, F = L.tube(pts, lambda t, q: 15 - 4 * t, n_around=64)
    stem_game = lambda: L.tube(pts[::10], lambda t, q: 15 - 4 * t, n_around=8)
    stem_pic = M & (np.hypot(cc - 535, rr - 595) < 48) & (rr < 640)
    parts.append(L.Part("acorn_stem", V, F, fill="nearest", region=stem_pic, budget=120, relief=[(det, 1.0)], game=stem_game))

    # ---- wraps: two purple cords, each twice round the band
    def wrap_loop(phi0, dphi, n=700):
        u = np.linspace(0, 1, n, endpoint=False)
        # rounded rectangle round the band section: radial from RI-8 to RL+24, height +-74
        ra, rb, ya = RI - 8, RO + 34, 72.0
        rc = (ra + rb) / 2; hw = (rb - ra) / 2
        q = u * 2 * np.pi
        cx = (np.abs(np.cos(q)) ** 0.45) * np.sign(np.cos(q)); sy = (np.abs(np.sin(q)) ** 0.45) * np.sign(np.sin(q))
        rad = rc + hw * cx; Y = ya * sy
        ph = phi0 + dphi * u
        return np.c_[rad * np.sin(ph), Y, rad * np.cos(ph)]
    for nm, phc in (("wrap_left", np.arcsin((335 - OX) / RL) * 1.0), ("wrap_right", np.arcsin((738 - OX) / RL))):
        for k in (-1, 1):
            pth = wrap_loop(phc + k * 0.031, 0.0)
            V, F = L.tube(pth, 14.0, n_around=48, closed=True)
            wg = (lambda a=phc + k * 0.031: L.tube(wrap_loop(a, 0.0, 28), 14.0, n_around=6, closed=True))
            parts.append(L.Part(f"{nm}_{'ab'[k > 0]}", V, F, fill="rot", axis=(np.zeros(3), np.array([0, 1.0, 0])),
                                region=nd.binary_dilation(purple, iterations=1), budget=130, relief=[(det, 1.0)], game=wg))

    # ---- berries and their stems, sitting on the leaves
    def on_shell(col, row, Rr):
        X = col - OX; ph = np.arcsin(np.clip(X / Rr, -1, 1)); Z = Rr * np.cos(ph)
        Y = (OY - row + Z * SE) / CE
        return np.array([X, Y, Z])
    for i, (((bx, by), br), (jx, jy)) in enumerate(zip(berries, berry_joint)):
        cen = on_shell(bx, by, RL + 40)
        V, F = L.ellipsoid(cen, [br, br * 1.15, br], n=96)
        bg = (lambda c=cen, r=br: L.ellipsoid(c, [r, r * 1.15, r], n=10))
        reg = M & (np.hypot(cc - bx, rr - by) < br)
        parts.append(L.Part(f"berry_{i}", V, F, fill="nearest", region=reg, budget=70, relief=[(det, 1.2)], game=bg))
        j = on_shell(jx, jy, RL + 22)
        tt = np.linspace(0, 1, 40)[:, None]
        pth = cen * (1 - tt) + j * tt + np.array([0, 0, 1.0]) * 10 * np.sin(np.pi * tt)
        V, F = L.tube(pth, 5.5, n_around=20)
        sg = (lambda p_=pth: L.tube(p_[::8], 5.5, n_around=5))
        parts.append(L.Part(f"berry_stem_{i}", V, F, fill="nearest", region=stem_reg, budget=40, game=sg))

    tot = sum(p.ntri for p in parts)
    log(f"  sculpt total {tot:,} triangles ({time.time()-t0:.0f}s)")
    L.paint(parts, C, M.shape, tol=3.0, log=log)
    L.apply_relief(parts)
    L.colours(parts, pic)
    return parts, tot


def main():
    out_dir = os.path.join(os.path.dirname(os.path.dirname(HERE)), "assets", "3d", "items-01-17", "01-Worn-pieces")
    t0 = time.time()
    parts, tot = build()
    GV, GF, GL = L.build_game(parts)
    print("  game triangles", len(GF))
    g = L.bake(parts, GV, GF, GL, 1024)
    s = (INNER_DIAM_M / 2) / RI
    # origin: centre of the loop; ring lying flat (axis = Y), acorn toward +Z
    g2 = L.transform_game(g, np.eye(3) * s, np.zeros(3))
    path = os.path.join(out_dir, NAME + ".glb")
    kb = L.write_glb(path, g2, TITLE, normal_px=512) / 1024
    bb = g2["V"].max(0) - g2["V"].min(0)
    info = dict(id=NAME, name=TITLE, group="worn", file="01-Worn-pieces/" + NAME + ".glb",
                sculpt_triangles=int(tot), triangles=int(len(GF)), kb=round(kb),
                size_m=[round(float(x), 4) for x in bb], seconds=round(time.time() - t0))
    json.dump(info, open(os.path.join("/home/claude/work/items17", NAME + ".json"), "w"), indent=1)
    print(info)


if __name__ == "__main__":
    main()
