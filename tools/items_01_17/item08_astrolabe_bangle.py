"""08 Astrolabe Bangle.

How the picture was read: three flat bands stacked into one bangle, lying flat, seen from 31
degrees above (from the ellipse of the hole, fit to 0.9 px). Each band is a closed loop with a
rounded-rectangle section; the gaps between them are real grooves. The painting has some
perspective (the near side is drawn taller than the far side); the bands are as tall as the front (3 x 90 px), so the far rim stands higher than painted.
The engraved stars are raised. The
ribbon wrap and bow, and the sun-star with its pale gem, are curved pieces lying on the bands'
outer face, their outlines read off the picture.
Size (proposal): 65 mm across the inside.
"""
import time, numpy as np
from scipy import ndimage as nd
import kit, lib17 as L

NAME, TITLE = "08-astrolabe-bangle", "Astrolabe Bangle"
INNER_M = 0.065
E = np.radians(31.1); SE, CE = np.sin(E), np.cos(E)
OX, OY = 647.0, 483.0
RI, RO = 458.0, 488.0


def main():
    t0 = time.time()
    img = kit.load("01-Worn-pieces/08-astrolabe-bangle.png"); M = kit.make_mask(img, thr=12)
    kit.save_cutout(NAME, img, M)
    pic = kit.bleed(img, M, 2); H, W = M.shape
    rows, cols = np.mgrid[0:H, 0:W]
    hsv = np.asarray(kit.Image.fromarray(img).convert("HSV")).astype(float)
    h, s, v = hsv[..., 0] * 360 / 255, hsv[..., 1] / 255, hsv[..., 2] / 255
    det = L.detail_map(img, M, 1.0, 5.0)
    C = L.Camera(np.array([[1, 0, 0], [0, CE, -SE], [0, SE, CE]]), 1.0, OX, OY)
    ribbon = M & (((h > 300) | (h < 12)) & (s > 0.25)) & (cols < 420)
    ribbon = kit.largest(nd.binary_closing(ribbon, iterations=4)) | (kit.poly(M.shape, [(205, 690), (290, 690), (290, 760), (205, 760)]) & M)
    starpoly = kit.poly(M.shape, [(725, 775), (790, 735), (855, 620), (905, 712), (978, 720), (915, 775), (930, 830),
                                  (880, 815), (850, 880), (815, 810), (760, 790)])
    gc = np.array([853.0, 750.0]); gr = 50.0
    gem = np.hypot(cols - gc[0], rows - gc[1]) < gr
    star = (starpoly | gem) & M
    bandreg = nd.binary_erosion(M, iterations=6) & ~ribbon & ~star & ~((h < 10) & (s > 0.6))
    stars_m = nd.gaussian_filter((M & (h > 28) & (h < 50) & (s > 0.5) & (v > 0.6) & ~star).astype(np.float32), 1.0)
    parts = []
    # the painting draws the far side shorter than the near side (perspective): far points are
    # painted from where the picture shows them
    def squeeze(V):
        k = 1 - 0.4 * np.clip(-V[:, 2], 0, None) / RI
        return np.c_[V[:, 0], -140 + (V[:, 1] + 140) * k, V[:, 2]]
    for i, (y0, y1) in enumerate(((-140, -50), (-45, 45), (50, 140))):
        b = kit.band_loop(f"band_{i}", RI, RO, y0, y1, 900, bandreg, [(det, 1.0), (stars_m, 2.5)])
        b.squeeze = squeeze
        parts.append(b)
    rb = kit.cyl_shell("ribbon", ribbon, C, RO + 6, -340, 180, kit.round_prof(9.0), ribbon, 1200, [(det, 2.5)],
                       phi_lo=-1.45, phi_hi=0.0, flare=lambda Y: 0.15 * np.maximum(-120 - Y, 0))
    parts.append(rb)
    pyramid = lambda sd, x, y, e: np.minimum(13.0, 0.6 * sd + 0.5)
    parts.append(kit.cyl_shell("sun_star", star & ~gem, C, RO + 4, -160, 160, pyramid, star, 500, [(det, 1.0)],
                               phi_lo=0.0, phi_hi=1.0))
    X = gc[0] - OX; ph = np.arcsin(X / (RO + 14)); Z = (RO + 14) * np.cos(ph); Y = (OY - gc[1] + Z * SE) / CE
    nrm = np.array([np.sin(ph), 0, np.cos(ph)])
    axes = np.array([[np.cos(ph), 0, -np.sin(ph)], [0, 1, 0], nrm])
    V, F = L.ellipsoid([0, 0, 0], [gr * 0.95, gr / CE * 0.95 * 0.9, 18], n=160)
    Vg = V @ axes + np.array([X, Y, Z])
    Vgame, Fgame = L.ellipsoid([0, 0, 0], [gr * 0.95, gr / CE * 0.95 * 0.9, 18], n=14)
    parts.append(L.Part("gem", Vg, F, fill="nearest", region=gem & M, budget=200, relief=[(det, 1.0)],
                        game=lambda: (Vgame @ axes + np.array([X, Y, Z]), Fgame)))
    s = (INNER_M / 2) / RI
    kit.finish(NAME, TITLE, "worn", "01-Worn-pieces", parts, C, M.shape, pic, s, [0, 0, 0], t0=t0, normal_px=512,
               extra=dict(pic_view=dict(tilt=31.1)))


if __name__ == "__main__":
    main()
