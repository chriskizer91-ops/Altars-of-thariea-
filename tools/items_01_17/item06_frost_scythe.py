"""06 Frost Scythe (Kore): a hand scythe.

Parts read from the picture (turned upright along the grip, blade at the top):
  blade    the ice blade: sharp along the hollow edge where the icicles hang, a rounded frosted
           spine along the top; facets and frost raised from the picture.
  crystals the cluster of ice crystals where blade meets grip: a faceted plate, thick in the middle.
  collar   the silver collar with the eight-point star, turned.
  grip     dark wood turned round its centre line, with the three fur wraps and the silver wire
           raised from the picture.
  pommel   the silver eight-sided medallion with the snowflake (a bevelled plate facing out on both
           sides) and the pointed silver tip below it, turned.
Size (proposal): 65 cm long, a hand scythe, because the picture shows a short wrapped grip
(about 28 cm) made for one or two hands close together, not a long staff.
"""
import time, numpy as np
from scipy import ndimage as nd
import kit, lib17 as L

NAME, TITLE = "06-frost-scythe", "Frost Scythe"
LENGTH_M = 0.65


def main():
    t0 = time.time()
    P = kit.Pic("01-Worn-pieces/06-frost-scythe.png", angle=23.08, center=(316.49, 846.64), name=NAME)
    M, rows, cols, h, s, v = P.M, P.rows, P.cols, P.h, P.s, P.v
    gripcols = (cols > 555) & (cols < 690)
    crystals = kit.poly(M.shape, [(512, 665), (545, 640), (575, 600), (600, 530), (640, 610), (672, 575),
                                  (725, 620), (690, 660), (665, 690), (560, 695)]) & M
    blade = kit.largest(M & (rows < 640) & ~crystals)
    blade = nd.binary_fill_holes(blade)
    ol = kit.outline(blade)
    top = np.where(blade.any(0), np.argmax(blade, 0), 0)
    sharp = ol & (cols > 640) & ~(rows <= top[None, :] + 6)
    sharp |= ol & (cols > 1080)
    prof = kit.wedge_prof(sharp, None, lambda row: 9.0, 55.0, edge=0.5)
    parts = [kit.plate("blade", nd.binary_closing(blade | (crystals & (rows < 640)), iterations=2), prof, 0.8,
                       blade, 1500, [(P.det, 1.0)])]
    pyramid = lambda sd, x, y, e: np.minimum(34.0, 0.9 * sd + 0.5)
    parts.append(kit.plate("crystals", crystals, pyramid, 0.6, crystals, 500, [(P.det, 0.6)]))
    collar = (668, 772); grip = (760, 1312); tip = (1420, 1458)
    cen, rad = kit.row_table(P, 660, 1458, colmask=(cols > 520) & (cols < 720))
    parts.append(kit.turned("collar", *collar, cen, rad, M & (rows >= collar[0]) & (rows <= collar[1]), 300, [(P.det, 1.0)], game_theta=16))
    cg, rg = kit.row_table(P, 760, 1312, colmask=gripcols)
    wire = M & (v > 0.55) & (s < 0.2) & (rows > 770) & (rows < 1220)
    parts.append(kit.turned("grip", *grip, cg, lambda r: np.minimum(rg(r), 50.0), M & (rows >= grip[0]) & (rows <= grip[1]),
                            900, [(P.det, 1.5), (nd.gaussian_filter(wire.astype(np.float32), 1.2), 2.0)], ends=(0, 0)))
    cf, rf = kit.row_table(P, 770, 1312, colmask=(cols > 520) & (cols < 720), smooth_r=9)
    for i, (a, b) in enumerate(((780, 884), (988, 1084), (1214, 1306))):
        fur = M & (rows >= a) & (rows <= b) & (v > 0.45) & (s < 0.3)
        parts.append(kit.turned(f"fur_{i}", a, b, cf, lambda r: np.maximum(rf(r) - 2, 50.0), M & (rows >= a) & (rows <= b),
                                350, [(P.det, 4.0)], ends=(18, 18), game_theta=16))
    med = kit.poly(M.shape, [(590, 1295), (665, 1290), (700, 1325), (705, 1395), (680, 1428), (610, 1432),
                             (575, 1400), (570, 1325)]) & M
    parts.append(kit.plate("pommel", med, kit.round_prof(26.0), 0.6, med, 400, [(P.det, 1.2)]))
    parts.append(kit.turned("tip", *tip, cen, rad, M & (rows >= tip[0]), 120, [(P.det, 0.6)], ends=(0, 6), game_theta=12))
    grip_row = 1030.0
    kit.finish(NAME, TITLE, "blades", "01-Worn-pieces", parts, L.Camera(), M.shape, P.pic,
               LENGTH_M / (P.bottom - P.top), [float(cg(grip_row)), -grip_row, 0.0], t0=t0,
               extra=dict(pic_view=dict(roll=23.08)))


if __name__ == "__main__":
    main()
