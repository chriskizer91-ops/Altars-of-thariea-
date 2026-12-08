"""13 Little Crescent Knives (Home altar): three small knives lying side by side on the altar.

Each knife is read from its own part of the picture (the picture is turned 28 degrees so the
knives point straight up; the three lie parallel, as painted):
  blade    a crescent blade, sharp along its hollow edge and tip, rounded spine on the outer curve.
  threads  the silver rings below the blade, turned.
  handle   the brass collar with its emblem (moon, star, oval stone), the eight-sided faceted grip
           and the end ring, all turned round the knife's centre line.
  charm    what hangs from the end ring (moon and bead / crystal / hook), a shaped plate.
Then the whole group is laid flat on the altar top (the picture becomes the view from above).
Each knife is tipped 6 degrees so it rests on its grip and its blade tip; the charms lie on the
altar. Size (proposal): each knife is 17 cm long without its charm; the group covers about
16 x 21 cm of the altar.
"""
import time, numpy as np
from scipy import ndimage as nd
import kit, lib17 as L

NAME, TITLE = "13-little-crescent-knives", "Little Crescent Knives"
KNIFE_M = 0.17


def main():
    t0 = time.time()
    P = kit.Pic("02-Home-altar/13-little-crescent-knives.png", name=NAME)
    M, rows, cols, h, s, v = P.M, P.rows, P.cols, P.h, P.s, P.v
    lab, n = nd.label(M); sz = nd.sum(M, lab, range(1, n + 1))
    comps = [lab == (1 + i) for i in np.argsort(sz)[::-1][:3]]
    comps.sort(key=lambda c: np.nonzero(c)[1].mean())
    silver = (s < 0.22) & (v > 0.4)
    brass = (h > 15) & (h < 52) & (s > 0.35)
    parts = []; lengths = []
    for k, cm in enumerate(comps):
        kp = []
        rr = np.nonzero((cm & brass).sum(1) > 40)[0]
        r_b0 = rr.min()
        widths = cm.sum(1)
        r_top = np.nonzero(cm.any(1))[0].min()
        # end of the handle: last row (below the collar) still as wide as the grip
        grip_w = np.median(widths[r_b0 + 80:r_b0 + 300])
        below = np.nonzero(widths[r_b0 + 100:] > 0.75 * grip_w)[0]
        r_end = r_b0 + 100 + below.max()
        blade = cm & (rows < r_b0 - 32)
        blade = kit.largest(blade)
        rows_b = np.nonzero(blade.any(1))[0]
        cb = np.nonzero(blade[int(np.percentile(rows_b, 60))])[0]
        C0 = np.array([cb.max() + 170.0, np.percentile(rows_b, 60)])
        ol = kit.outline(blade)
        dist = np.hypot(cols - C0[0], rows - C0[1])
        sharp = ol & (dist < np.median(dist[ol])) & (rows < r_b0 - 50)
        sharp |= ol & (rows < r_top + 40)
        prof = kit.wedge_prof(sharp, None, lambda row: 8.0, 45.0, edge=0.5)
        bg = nd.binary_closing(blade | (cm & (rows >= r_b0 - 40) & (rows < r_b0 - 20)), iterations=2)
        kp.append(kit.plate(f"blade_{k}", bg, prof, 0.8, blade, 700, [(P.det, 0.5)]))
        cen, rad = kit.row_table(P, r_b0 - 34, r_end, colmask=cm)
        kp.append(kit.turned(f"threads_{k}", r_b0 - 34, r_b0, cen, rad, cm & silver & (rows >= r_b0 - 34) & (rows <= r_b0),
                             150, [(P.det, 2.0)], game_theta=12))
        kp.append(kit.turned(f"collar_{k}", r_b0, r_b0 + 72, cen, rad, cm & (rows >= r_b0) & (rows <= r_b0 + 72),
                             250, [(P.det, 2.0)], game_theta=14))
        kp.append(kit.turned(f"grip_{k}", r_b0 + 68, r_end - 36, cen, rad, cm & (rows >= r_b0 + 68) & (rows <= r_end - 36),
                             400, [(P.det, 1.5)], sides=8, ends=(0, 0)))
        kp.append(kit.turned(f"end_ring_{k}", r_end - 40, r_end, cen, rad, cm & (rows >= r_end - 40) & (rows <= r_end),
                             150, [(P.det, 1.0)], game_theta=12))
        charm = cm & (rows > r_end - 2)
        if charm.sum() > 200:
            kp.append(kit.plate(f"charm_{k}", charm, kit.round_prof(14.0), 0.6, charm, 450, [(P.det, 1.5)]))
        # tip the knife so it rests on its grip and its blade tip; charm lies on the table
        gz = float(rad((r_b0 + r_end) / 2))
        yg = -float((r_b0 + r_end) / 2); ytip = -float(r_top)
        a = np.arcsin(np.clip((gz - 2) / (ytip - yg), 0, 0.3))
        for p in kp:
            if p.name.startswith("charm"):
                p.V[:, 2] -= (p.V[:, 2].min() + gz)
                continue
            y, z = p.V[:, 1] - yg, p.V[:, 2]
            p.V[:, 1] = yg + y * np.cos(a) + z * np.sin(a)
            p.V[:, 2] = -y * np.sin(a) + z * np.cos(a)
        parts += kp
        lengths.append(r_end - r_top)
    zmin = min(p.V[:, 2].min() for p in parts)
    allx = np.concatenate([p.V[:, 0] for p in parts]); ally = np.concatenate([p.V[:, 1] for p in parts])
    org = [float((allx.min() + allx.max()) / 2), float((ally.min() + ally.max()) / 2), float(zmin)]
    s = KNIFE_M / float(np.mean(lengths))
    lay = np.array([[1, 0, 0], [0, 0, 1], [0, -1, 0]], float)     # picture plane -> altar top (view from above)
    kit.finish(NAME, TITLE, "altar", "02-Home-altar", parts, L.Camera(), M.shape, P.pic, s, org, rot=lay, t0=t0,
               extra=dict(pic_view=dict(tilt=89.9, roll=float(P.angle))))


if __name__ == "__main__":
    main()
