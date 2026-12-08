"""07 Eel-Skin Cord (bangle).

How the picture was read: the bangle lies flat, seen from 32 degrees above (two ellipse fits, the
hole's edge and the outline's top, agree). The cord is a closed round loop 9.6 mm thick (120 px)
on a 930 px circle; its braid is raised from the picture's light and dark on the side the picture
shows and carried round the back. The two bronze bands are short sleeves round the cord; the
knotted eel clasp is a rounded plate on the front.
Size (proposal): 65 mm across the inside, to slip over a hand onto a wrist.
"""
import time, numpy as np
from scipy import ndimage as nd
import kit, lib17 as L

NAME, TITLE = "07-eel-skin-cord", "Eel-Skin Cord"
INNER_M = 0.065
E = np.radians(32.0); SE, CE = np.sin(E), np.cos(E)
OX, OY = 611.0, 499.0
RC, RT = 458.0, 67.0


def main():
    t0 = time.time()
    img = kit.load("01-Worn-pieces/07-eel-skin-cord.png"); M = kit.make_mask(img, thr=12)
    kit.save_cutout(NAME, img, M)
    pic = kit.bleed(img, M, 2); H, W = M.shape
    rows, cols = np.mgrid[0:H, 0:W]
    hsv = np.asarray(kit.Image.fromarray(img).convert("HSV")).astype(float)
    h, s, v = hsv[..., 0] * 360 / 255, hsv[..., 1] / 255, hsv[..., 2] / 255
    det = L.detail_map(img, M, 1.2, 7.0)
    C = L.Camera(np.array([[1, 0, 0], [0, CE, -SE], [0, SE, CE]]), 1.0, OX, OY)
    bronze = M & (h > 18) & (h < 40) & (s > 0.45) & (v > 0.45) & (rows > 620)
    knot = kit.poly(M.shape, [(585, 745), (600, 700), (640, 668), (700, 642), (790, 640), (848, 680), (815, 712),
                              (835, 790), (800, 860), (740, 900), (660, 905), (600, 870), (575, 800)]) & M
    bands = [((-16.0, -4.0), "band_left"), ((27.0, 43.0), "band_right")]
    parts = []
    th = np.linspace(0, 2 * np.pi, 1600, endpoint=False)
    path = np.c_[RC * np.sin(th), np.zeros_like(th), RC * np.cos(th)]
    V, F = L.tube(path, RT, n_around=200, closed=True, up=[0, 1, 0])
    parts.append(L.Part("cord", V, F, fill="rot", axis=(np.zeros(3), np.array([0, 1.0, 0])), budget=2600,
                        region=nd.binary_erosion(M, iterations=8) & ~knot & (v < 0.92) & ~((h < 12) & (s > 0.6)), relief=[(det, 7.0)],
                        game=lambda: L.tube(path[::20], RT, n_around=16, closed=True, up=[0, 1, 0])))
    for (a0, a1), nm in bands:
        tt = np.radians(np.linspace(a0, a1, 120))
        bp = np.c_[RC * np.sin(tt), np.zeros_like(tt), RC * np.cos(tt)]
        rf = lambda t, q: RT + 11 - 7 * (np.clip(np.abs(t - 0.5) * 2 - 0.85, 0, 1) / 0.15) ** 2
        V, F = L.tube(bp, rf, n_around=160, up=[0, 1, 0])
        parts.append(L.Part(nm, V, F, fill="rot", axis=(np.zeros(3), np.array([0, 1.0, 0])), budget=300,
                            region=bronze & ~knot, relief=[(det, 1.5)],
                            game=lambda bp=bp, rf=rf: L.tube(bp[::12], rf, n_around=16, up=[0, 1, 0])))
    depth = (RC * np.cos(np.radians(13)) + RT + 6) * CE
    def to_world(V):
        P = np.c_[V[:, 0] - OX, V[:, 1] + OY, V[:, 2] + depth]
        return P @ C.R
    r_, c_ = np.nonzero(knot)
    Vk, Fk = L.slab(knot[r_.min() - 4:r_.max() + 5, c_.min() - 4:c_.max() + 5], (r_.min() - 4, c_.min() - 4), 0.6,
                    kit.round_prof(30.0))
    Vk = to_world(Vk)
    parts.append(L.Part("eel_clasp", Vk, Fk, fill="through", region=knot, budget=1500, relief=[(det, 3.5)]))
    s = (INNER_M / 2) / (RC - RT)
    kit.finish(NAME, TITLE, "worn", "01-Worn-pieces", parts, C, M.shape, pic, s, [0, 0, 0], t0=t0, normal_px=512,
               extra=dict(pic_view=dict(tilt=32.0)))


if __name__ == "__main__":
    main()
