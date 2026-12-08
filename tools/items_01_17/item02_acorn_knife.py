"""02 Acorn Knife (Io).

Parts read from the picture (turned upright, blade up):
  blade    an oak-leaf blade: thin at every wavy edge, thickest along the raised midrib; the gold
           veins are raised from the picture.
  plate    the diamond plate with the little oak leaf, where blade meets grip.
  roots    the curling root guard: round cords following the painted roots, both faces alike.
  band, grip, band, acorn   turned round the grip's centre line; the grip's grain and knot are raised;
           the acorn pommel has a scaled cap and a smooth nut with a point.
"""
import time, numpy as np
from scipy import ndimage as nd
import kit, lib17 as L

NAME, TITLE = "02-acorn-knife", "Acorn Knife"
LENGTH_M = 0.30


def main():
    t0 = time.time()
    P = kit.Pic("01-Worn-pieces/02-acorn-knife.png", name=NAME)
    M, rows, cols, h, s, v = P.M, P.rows, P.cols, P.h, P.s, P.v
    lilac = M & ((h > 230) | (h < 18)) & (s < 0.45)
    tan = M & (h >= 18) & (h <= 55) & (s > 0.3)
    band1 = (1072, 1132); grip = (1128, 1388); band2 = (1384, 1432); cap = (1428, 1505); nut = (1490, 1601)
    diamond = kit.poly(M.shape, [(950, 900), (1000, 952), (985, 1070), (950, 1092), (915, 1070), (900, 952)]) & M
    blade = kit.largest((M & (rows < 935) & ~diamond) | (nd.binary_closing(lilac & (rows < 1000), iterations=3) & M & ~diamond))
    blade = nd.binary_fill_holes(blade)
    blade_geo = nd.binary_closing(blade | (diamond & (rows < 960)), iterations=3)
    roots = M & (rows > 930) & (rows < band1[0] + 30) & ~blade & ~diamond & ~((rows >= band1[0]) & (cols > 895) & (cols < 1040))
    roots = nd.binary_opening(roots, iterations=1)
    parts = []
    # blade: every edge sharp
    sharp = kit.outline(blade_geo) & (rows < 960)
    prof = kit.wedge_prof(sharp, None, lambda row: 10.0 * np.clip(0.55 + 0.45 * (row - 164) / 500, 0.55, 1), 70.0, edge=0.6)
    vein = nd.gaussian_filter((tan & blade).astype(np.float32), 1.5)
    parts.append(kit.plate("blade", blade_geo, prof, 0.8, blade, 1500, [(P.det, 1.0), (vein, 3.0)]))
    parts.append(kit.plate("plate", diamond, kit.round_prof(16.0), 0.6, diamond, 300, [(P.det, 1.5)]))
    parts.append(kit.plate("roots", roots, kit.round_prof(13.0), 0.7, roots, 1100, [(P.det, 1.2)]))
    cen, rad = kit.row_table(P, band1[0] - 5, nut[1], colmask=(cols > 860) & (cols < 1080))
    cb, rb = kit.row_table(P, band1[0], band1[1], colmask=(cols > 900) & (cols < 1042))
    parts.append(kit.turned("band1", *band1, cb, rb, M & (rows >= band1[0]) & (rows <= band1[1]), 250, [(P.det, 0.8)], grow=1.5))
    parts.append(kit.turned("grip", *grip, cen, rad, M & (rows >= grip[0]) & (rows <= grip[1]), 1200, [(P.det, 2.4)], ends=(0, 0)))
    parts.append(kit.turned("band2", *band2, cen, rad, M & (rows >= band2[0]) & (rows <= band2[1]), 250, [(P.det, 0.8)], grow=1.5))
    parts.append(kit.turned("acorn_cap", *cap, cen, rad, M & (rows >= cap[0]) & (rows <= cap[1]), 500, [(P.det, 3.5)], ends=(3, 6)))
    parts.append(kit.turned("acorn_nut", *nut, cen, rad, M & (rows >= nut[0] + 6), 400, [(P.det, 1.0)], ends=(0, 0)))
    grip_row = (grip[0] + grip[1]) / 2
    kit.finish(NAME, TITLE, "blades", "01-Worn-pieces", parts, L.Camera(), M.shape, P.pic,
               LENGTH_M / (P.bottom - P.top), [float(cen(grip_row)), -grip_row, 0.0], t0=t0,
               extra=dict(pic_view=dict(roll=P.angle)))


if __name__ == "__main__":
    main()
