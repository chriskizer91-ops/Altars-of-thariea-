"""17 Lilac Blossom (Home altar): a tied sprig of lilac lying on the altar.

Parts read from the picture (the sprig lies flat, so the picture is the view from above):
  flowers   the lilac head is a rounded mound (as deep as it is wide, like a real lilac cone),
            its florets and buds raised from the picture.
  leaves    thin leaves lying under the head, veins raised.
  stems     the bundle of cut stems, a rounded bundle.
  twine     the twine wraps and bow loop, a round cord lying on the stems.
  charm     the little bronze moon and star on its ring, lying on the altar.
Size (proposal): 30 cm from the cut stems to the tip of the lilac.
"""
import time, numpy as np
from scipy import ndimage as nd
import kit, lib17 as L

NAME, TITLE = "17-lilac-blossom", "Lilac Blossom"
LEN_M = 0.30


def main():
    t0 = time.time()
    P = kit.Pic("02-Home-altar/17-lilac-blossom.png", angle=0.0, name=NAME)
    M, rows, cols, h, s, v = P.M, P.rows, P.cols, P.h, P.s, P.v
    O = 300   # the picture is padded by 300 px on every side
    purple = M & ((h > 265) | (h < 10)) & (s > 0.18)
    green = M & (h > 40) & (h < 110) & (s > 0.15) & (cols + rows > 900 + 2 * O)
    twine_box = kit.poly(M.shape, [(170 + O, 690 + O), (500 + O, 690 + O), (500 + O, 960 + O), (170 + O, 960 + O)])
    tan = M & (h > 15) & (h < 40) & (s > 0.25) & (s < 0.7) & (v > 0.5)
    twine = nd.binary_opening(tan & twine_box, iterations=2)
    charm_box = kit.poly(M.shape, [(380 + O, 850 + O), (545 + O, 850 + O), (545 + O, 1085 + O), (380 + O, 1085 + O)])
    charm = M & charm_box & (h > 15) & (h < 45) & (s > 0.4) & ~twine & (cols > 385 + O) & (rows > 860 + O)
    charm = kit.largest(nd.binary_closing(charm, iterations=2))
    head = nd.binary_closing(purple, iterations=6) & M & (cols + rows < 1700 + 2 * O)
    head = kit.largest(nd.binary_fill_holes(head))
    stem_poly = kit.poly(M.shape, [(x + O, y + O) for x, y in [(120, 1060), (230, 950), (395, 700), (470, 735), (520, 690),
                                                              (560, 720), (480, 800), (330, 1000), (240, 1115), (150, 1115)]])
    leaves = M & ~head & ~twine & ~charm & ~stem_poly
    leaves = nd.binary_opening(leaves, iterations=2)
    lab, n = nd.label(leaves); sz = nd.sum(leaves, lab, range(1, n + 1))
    leaves = np.isin(lab, 1 + np.nonzero(sz > 3000)[0])
    stems = M & stem_poly & ~head & ~twine & ~charm
    stems = kit.largest(nd.binary_opening(stems, iterations=2))
    parts = []
    dome = lambda sd, x, y, e: 130.0 * np.sqrt(np.clip(1 - (1 - np.minimum(sd, 150) / 150) ** 2, 0, 1))
    fl = kit.plate("flowers", head, dome, 0.8, head, 2600, [(P.det, 12.0)], z0=8.0)
    below = fl.V[:, 2] < 8.0
    fl.V[below, 2] = 8.0 - np.minimum(8.0 - fl.V[below, 2], 8.0)       # flat underside resting on the leaves
    parts.append(fl)
    parts.append(kit.plate("leaves", leaves, kit.round_prof(6.0), 0.8, leaves, 1500, [(P.det, 2.5)], z0=0.0))
    parts.append(kit.plate("stems", stems, kit.round_prof(36.0), 0.7, stems, 1100, [(P.det, 3.0)], z0=34.0))
    parts.append(kit.plate("twine", twine, kit.round_prof(15.0), 0.6, twine, 900, [(P.det, 2.5)], z0=56.0))
    parts.append(kit.plate("charm", charm, kit.round_prof(9.0), 0.6, charm, 400, [(P.det, 1.5)], z0=-2.0))
    # the leaves droop to the altar beyond the head; lift none of them off the ground
    zmin = min(p.V[:, 2].min() for p in parts)
    allx = np.concatenate([p.V[:, 0] for p in parts]); ally = np.concatenate([p.V[:, 1] for p in parts])
    org = [float((allx.min() + allx.max()) / 2), float((ally.min() + ally.max()) / 2), float(zmin)]
    length = np.hypot(allx.max() - allx.min(), ally.max() - ally.min())
    s = LEN_M / length
    lay = np.array([[1, 0, 0], [0, 0, 1], [0, -1, 0]], float)
    kit.finish(NAME, TITLE, "altar", "02-Home-altar", parts, L.Camera(), M.shape, P.pic, s, org, rot=lay, t0=t0,
               normal_px=768, extra=dict(pic_view=dict(tilt=89.9)))


if __name__ == "__main__":
    main()
