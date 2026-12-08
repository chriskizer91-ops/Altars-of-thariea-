"""04 First Crescent (Io): a one-hand sickle.

Parts read from the picture (turned upright along the grip, blade up):
  blade    a crescent sickle blade: sharp along the inner (hollow) edge and at the tip, a rounded
           spine along the outer curve; the gold stars are raised.
  collar   two gold rings and the gold star-shaped block with its red gem (gem on both faces).
  grip     dark red wood, turned round its centre line, with the gold spiral band raised.
  band     the gold band above the pommel.
  pommel   a raised ten-pointed star made of two pentagrams, one point-up and one point-down,
           with the pentagram lines raised on both faces. THIS STAR SHAPE IS CLAUDE'S READING of
           Modeling-detail/04-First-Crescent-double-pentagram.png, NOT YET CONFIRMED BY CHRISTOPHER.
           (His painting shows a layered star; the detail picture shows the double pentagram.)
"""
import time, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
import kit, lib17 as L

NAME, TITLE = "04-first-crescent", "First Crescent"
LENGTH_M = 0.42


def pentagram_pts(c, R, up=True):
    a0 = -np.pi / 2 if up else np.pi / 2
    out = []
    for k in range(5):
        out.append((c[0] + R * np.cos(a0 + 2 * np.pi * k / 5), c[1] + R * np.sin(a0 + 2 * np.pi * k / 5)))
    return out


def star_outline(c, R, up=True, ratio=0.382):
    a0 = -np.pi / 2 if up else np.pi / 2
    pts = []
    for k in range(10):
        r = R if k % 2 == 0 else R * ratio
        a = a0 + np.pi * k / 5
        pts.append((c[0] + r * np.cos(a), c[1] + r * np.sin(a)))
    return pts


def main():
    t0 = time.time()
    P = kit.Pic("01-Worn-pieces/04-first-crescent.png", angle=28.98, center=(348.02, 795.12), name=NAME)
    M, rows, cols, h, s, v = P.M, P.rows, P.cols, P.h, P.s, P.v
    gold = M & (h > 22) & (h < 55) & (s > 0.45) & (v > 0.4)
    blade = kit.largest(M & (rows < 770))
    blade = nd.binary_fill_holes(blade)
    # sharp: the inner (hollow) edge, i.e. outline points nearer the crescent's centre, and the tip
    C0 = np.array([885.0, 640.0])
    ol = kit.outline(blade)
    dist = np.hypot(cols - C0[0], rows - C0[1])
    rr_, cc_ = np.nonzero(ol)
    med = np.median(dist[ol & (rows < 700)])
    sharp = ol & ((dist < med) | (cols > 1000)) & (rows < 745)
    prof = kit.wedge_prof(sharp, None, lambda row: 12.0, 70.0, edge=0.6)
    stars = nd.gaussian_filter((gold & blade).astype(np.float32), 1.0)
    parts = [kit.plate("blade", blade, prof, 0.8, blade, 1400, [(P.det, 0.5), (stars, 2.5)])]
    collar = (752, 802); grip = (880, 1222); band = (1200, 1262)
    gripcols = (cols > 560) & (cols < 735)
    cen, rad = kit.row_table(P, 750, 1262, colmask=gripcols)
    parts.append(kit.turned("collar", *collar, cen, rad, M & (rows >= collar[0]) & (rows <= collar[1]), 300, [(P.det, 0.8)]))
    block_poly = [(558, 858), (585, 815), (598, 796), (650, 788), (700, 796), (738, 800), (718, 848), (690, 878),
                  (650, 905), (612, 884)]
    block = kit.poly(M.shape, block_poly) & M
    parts.append(kit.plate("block", block, kit.round_prof(30.0, 0.9), 0.6, block, 500, [(P.det, 1.2)]))
    gc = np.array([644.0, 808.0])
    gemreg = np.hypot((cols - gc[0]) / 22, (rows - gc[1]) / 28) < 1
    for sgn in (1, -1):
        V, F = L.ellipsoid([gc[0], -gc[1], sgn * 24.0], [22, 28, 12], n=120)
        parts.append(L.Part(f"gem_{'fb'[sgn < 0]}", V, F, fill="nearest", region=gemreg, budget=120,
                            game=lambda c=(gc[0], -gc[1], sgn * 24.0): L.ellipsoid(c, [22, 28, 12], n=12)))
    spiral = nd.gaussian_filter((gold & (rows > 880) & (rows < 1200)).astype(np.float32), 1.6)
    parts.append(kit.turned("grip", *grip, cen, rad, M & (rows >= grip[0]) & (rows <= grip[1]), 1200,
                            [(P.det, 1.6), (spiral, 6.0)], ends=(0, 0), grow=-3.0))
    parts.append(kit.turned("band", *band, cen, rad, M & (rows >= band[0]) & (rows <= band[1]), 250, [(P.det, 0.8)], grow=1.0))
    # pommel: the double pentagram
    sc = (692.0, 1372.0); SR = 126.0
    im = Image.new("L", (P.W, P.H), 0); d = ImageDraw.Draw(im)
    d.polygon(star_outline(sc, SR, True), fill=255); d.polygon(star_outline(sc, SR, False), fill=255)
    star = np.asarray(im) > 0
    linemaps = []
    for up in (True, False):
        im2 = Image.new("L", (P.W, P.H), 0); d2 = ImageDraw.Draw(im2)
        p5 = pentagram_pts(sc, SR * 0.93, up)
        for k in range(5):
            d2.line([p5[k], p5[(k + 2) % 5]], fill=255, width=8)
        linemaps.append(nd.gaussian_filter((np.asarray(im2) > 0).astype(np.float32), 1.2) * star)
    lines = np.maximum(*linemaps)
    star_reg = nd.binary_closing(gold & (rows > 1262), iterations=2)
    pyramid = lambda sd, x, y, e: np.minimum(12.0, 0.8 * sd + 0.5)
    parts.append(kit.plate("pommel_star", star, pyramid, 0.6, star_reg, 900, [(lines, 7.0)]))
    neck = (1255, 1300)
    cn, rn = kit.row_table(P, 1240, 1290, colmask=gripcols)
    parts.append(kit.turned("neck", *neck, cn, lambda r: rn(np.minimum(r, 1285)) * 0.62,
                            M & (rows >= 1262) & (rows <= 1290) & ~gold, 200, [(P.det, 1.0)], ends=(0, 0)))
    # colours of the star: the painted pommel's gold, with the two pentagrams' lines in the two
    # golds of the detail picture (light for the point-up one, deep for the point-down one)
    det_img = np.asarray(Image.open(kit.os.path.join(kit.REPO, "assets/2d/item-art-01-17/Modeling-detail/04-First-Crescent-double-pentagram.png")).convert("RGB")).reshape(-1, 3)
    bright = det_img[det_img.max(1) > 150].astype(float)
    tsum = bright.sum(1); cut = (tsum.min() + tsum.max()) / 2
    light = bright[tsum > cut].mean(0); deep = bright[tsum <= cut].mean(0)
    base = np.median(P.R[star_reg].reshape(-1, 3), 0).astype(float)
    def post(parts):
        p = next(q for q in parts if q.name == "pommel_star")
        shade = L.bilinear(P.det, p.src[:, 0], p.src[:, 1])[:, None]
        a = L.bilinear(linemaps[0], p.V[:, 0], -p.V[:, 1])[:, None]; b = L.bilinear(linemaps[1], p.V[:, 0], -p.V[:, 1])[:, None]
        c = base[None] * (1 + 0.12 * shade)
        c = c * (1 - b) + deep[None] * b
        p.C = np.clip(c * (1 - a) + light[None] * a, 0, 255)
    grip_row = 1050.0
    kit.finish(NAME, TITLE, "blades", "01-Worn-pieces", parts, L.Camera(), M.shape, P.pic,
               LENGTH_M / (P.bottom - P.top), [float(cen(grip_row)), -grip_row, 0.0], t0=t0,
               extra=dict(pic_view=dict(roll=28.98)), post=post)


if __name__ == "__main__":
    main()
