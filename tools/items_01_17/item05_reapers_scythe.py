"""05 Reaper's Scythe (Kore): a full two-hand scythe.

Parts read from the picture (turned upright along the staff, blade at the top):
  blade    the long curved blade: sharp along its lower (hollow) edge and tip, a rounded spine along
           the top; the moon, stars and wheat are raised.
  collar   the gold ferrule where blade meets staff.
  staff    turned round its centre line; the purple ribbon and gold band wound round it are raised.
  end cap  the gold cap at the foot.
  wheat, bow and ribbon tails   a shaped plate beside and in front of the staff.
  bells    three small round bells on their cords.
Size (proposal): 1.5 m from the foot of the staff to the top of the blade, sized for a 1.7 m witch.
"""
import time, numpy as np
from scipy import ndimage as nd
import kit, lib17 as L

NAME, TITLE = "05-reapers-scythe", "Reaper's Scythe"
LENGTH_M = 1.50


def main():
    t0 = time.time()
    P = kit.Pic("01-Worn-pieces/05-reapers-scythe.png", angle=27.30, center=(299.22, 887.10), name=NAME)
    M, rows, cols, h, s, v = P.M, P.rows, P.cols, P.h, P.s, P.v
    gold = M & (h > 22) & (h < 55) & (s > 0.4) & (v > 0.4)
    staffcols = (cols > 562) & (cols < 632)
    blade = kit.largest(M & (rows < 455) & ~(staffcols & (rows > 445)))
    blade = nd.binary_fill_holes(blade)
    blade_geo = nd.binary_closing(blade | (M & (rows >= 440) & (rows < 470) & staffcols), iterations=2)
    ol = kit.outline(blade)
    bottom = np.where(blade.any(0), P.H - 1 - np.argmax(blade[::-1], 0), 0)
    sharp = ol & (cols > 640) & (rows >= bottom[None, :] - 4)
    sharp |= ol & (cols > 1040)
    prof = kit.wedge_prof(sharp, None, lambda row: 4.5, 45.0, edge=0.4)
    engr = nd.gaussian_filter((gold & blade).astype(np.float32), 1.0)
    parts = [kit.plate("blade", blade_geo, prof, 0.8, blade, 1500, [(P.det, 0.4), (engr, 1.8)])]
    collar = (452, 522); staff = (515, 1478); cap = (1470, 1564)
    cen, rad = kit.row_table(P, 450, 1564, colmask=(cols > 548) & (cols < 648))
    cs, rs = kit.row_table(P, 520, 1470, colmask=staffcols)
    parts.append(kit.turned("collar", *collar, cen, rad, M & (rows >= collar[0]) & (rows <= collar[1]), 300, [(P.det, 0.8)]))
    bells = [((607, 714), 16.0), ((672, 697), 22.0), ((648, 742), 26.0)]
    bellreg = np.zeros_like(M)
    for (bx, by), br in bells:
        bellreg |= np.hypot(cols - bx, rows - by) < br + 2
    knot = kit.poly(M.shape, [(560, 630), (628, 628), (632, 676), (560, 678)])
    decor = M & (rows > 520) & (rows < 815) & (~staffcols | knot) & ~bellreg
    decor = nd.binary_opening(decor, iterations=1)
    ribbon = M & (rows > 520) & (rows < 1475) & (((h > 300) | (h < 15)) & (s > 0.3) | gold)
    ribm = nd.gaussian_filter(ribbon.astype(np.float32), 1.5)
    parts.append(kit.turned("staff", *staff, cs, rs, M & staffcols & (rows >= staff[0]) & (rows <= staff[1]) & ~decor,
                            1300, [(P.det, 1.0), (ribm, 3.0)], ends=(0, 0), grow=-2.0, game_theta=14))
    parts.append(kit.turned("end_cap", *cap, cen, rad, M & (rows >= cap[0]), 300, [(P.det, 0.8)], ends=(3, 14), game_theta=16))
    parts.append(kit.plate("wheat_and_bow", decor, kit.round_prof(7.0), 0.7, decor, 1400, [(P.det, 1.5)], z0=12.0))
    for i, ((bx, by), br) in enumerate(bells):
        c = [bx, -by, 30.0]
        V, F = L.ellipsoid(c, [br, br, br], n=96)
        parts.append(L.Part(f"bell_{i}", V, F, fill="nearest", region=M & (np.hypot(cols - bx, rows - by) < br),
                            budget=80, relief=[(P.det, 1.2)], game=lambda c=c, r=br: L.ellipsoid(c, [r, r, r], n=10)))
    grip_row = 1200.0
    kit.finish(NAME, TITLE, "blades", "01-Worn-pieces", parts, L.Camera(), M.shape, P.pic,
               LENGTH_M / (P.bottom - P.top), [float(cs(grip_row)), -grip_row, 0.0], t0=t0,
               extra=dict(pic_view=dict(roll=27.30), second_hand=None))


if __name__ == "__main__":
    main()
