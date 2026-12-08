"""14 Brass Crescents (Home altar): three brass crescent plaques lying on the altar, as pictured.

Each crescent is a thick plate cut to its painted outline, hole included: a flat face with a
bevelled edge all round (the painting shows the bevel on the inner curve). The plum inlaid stars,
moons, leaves and dots are cut slightly into the face; the hammered brass is raised from the
picture. They lie flat, so the picture is the view from above; both faces are painted alike.
Size (proposal): the big crescent is 11 cm tall, the others 7 and 5 cm; brass 6 mm thick.
"""
import time, numpy as np
from scipy import ndimage as nd
import kit, lib17 as L

NAME, TITLE = "14-brass-crescents", "Brass Crescents"
BIG_M = 0.11


def main():
    t0 = time.time()
    P = kit.Pic("02-Home-altar/14-brass-crescents.png", angle=0.0, name=NAME)
    M, rows, cols, h, s, v = P.M, P.rows, P.cols, P.h, P.s, P.v
    lab, n = nd.label(M); sz = nd.sum(M, lab, range(1, n + 1))
    comps = [lab == (1 + i) for i in np.argsort(sz)[::-1][:3]]
    inlay = nd.gaussian_filter((M & ((h > 300) | (h < 12)) & (s > 0.3) & (v < 0.6)).astype(np.float32), 1.0)
    parts = []; heights = []
    for k, cm in enumerate(comps):
        r_, c_ = np.nonzero(cm)
        T = 18.0 + 8.0 * (k == 0)
        bevel = lambda sd, x, y, e, T=T: np.minimum(T, 0.75 * sd + 1.0)
        parts.append(kit.plate(f"crescent_{k}", cm, bevel, 0.8, cm, [1500, 1000, 700][k], [(P.det, 1.5), (inlay, -2.0)]))
        heights.append(r_.max() - r_.min())
    zmin = min(p.V[:, 2].min() for p in parts)
    allx = np.concatenate([p.V[:, 0] for p in parts]); ally = np.concatenate([p.V[:, 1] for p in parts])
    org = [float((allx.min() + allx.max()) / 2), float((ally.min() + ally.max()) / 2), float(zmin)]
    s = BIG_M / heights[0]
    lay = np.array([[1, 0, 0], [0, 0, 1], [0, -1, 0]], float)
    kit.finish(NAME, TITLE, "altar", "02-Home-altar", parts, L.Camera(), M.shape, P.pic, s, org, rot=lay, t0=t0,
               normal_px=768, extra=dict(pic_view=dict(tilt=89.9)))


if __name__ == "__main__":
    main()
