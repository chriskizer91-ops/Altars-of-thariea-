"""10 Reed Necklace.

How the picture was read (turned 7.2 degrees so the loop sits level): the loop of braided reeds is
seen from 30.5 degrees above (from the ellipse of the opening, which OpenCV fits to the hole's
outline). The braid is a round cord 100 px thick on an 800 px circle, its strands raised from the
picture; the three plum wraps are short sleeves round it; the leaves are a shaped plate at the
front. The gold bail, the little rings, the pearl and the wing hang straight down in front, as
painted (and as a pendant hangs when worn).
Size (proposal): the loop is 12 cm across the inside, to sit round a neck as a choker; the
pendant hangs 6.5 cm below it.
"""
import time, numpy as np
from scipy import ndimage as nd
import kit, lib17 as L

NAME, TITLE = "10-reed-necklace", "Reed Necklace"
INNER_M = 0.12


def main():
    t0 = time.time()
    P = kit.Pic("01-Worn-pieces/10-reed-necklace.png", angle=-7.2, center=(638, 299), name=NAME)
    M, rows, cols, h, s, v = P.M, P.rows, P.cols, P.h, P.s, P.v
    C = kit.tilted_cam(937.8, 599.4, 30.5)
    RI, RT = 346.0, 44.0; RC = RI + RT
    green = M & (h > 55) & (h < 100) & (s > 0.3)
    leaves = (kit.poly(M.shape, [(505, 740), (735, 745), (760, 860), (505, 860)]) |
              kit.poly(M.shape, [(895, 830), (1140, 840), (1140, 1025), (895, 1025)])) & M
    th = np.linspace(0, 2 * np.pi, 4000); 
    ring_pts = []
    for a in np.linspace(0, 2 * np.pi, 24, endpoint=False):
        ring_pts.append(np.c_[(RC + RT * np.cos(a)) * np.sin(th), RT * np.sin(a) + 0 * th, (RC + RT * np.cos(a)) * np.cos(th)])
    lc, lr, _ = C.project(np.concatenate(ring_pts))
    loopimg = np.zeros_like(M); loopimg[np.clip(lr.astype(int), 0, P.H - 1), np.clip(lc.astype(int), 0, P.W - 1)] = True
    loopimg = nd.binary_closing(loopimg, iterations=4)
    leaves = leaves & ~loopimg
    leaves = nd.binary_opening(leaves, iterations=2)
    bail = kit.poly(M.shape, [(768, 790), (790, 765), (845, 768), (855, 800), (840, 862), (776, 862)]) & M
    pearl_c, pearl_r = np.array([758.0, 957.0]), 50.0
    pearl = (np.hypot(cols - pearl_c[0], rows - pearl_c[1]) < pearl_r) & M
    wing = M & (rows > 1045) & (cols < 800)
    rings = M & (rows > 860) & (rows < 1050) & (cols > 700) & (cols < 830) & ~pearl
    pend = bail | pearl | wing | rings
    leaves = leaves & ~nd.binary_dilation(pend, iterations=2)
    plum = M & ((h > 310) | (h < 15)) & (s > 0.25) & (v > 0.25)
    loopreg = nd.binary_erosion(M, iterations=5) & ~leaves & ~pend & ~plum
    parts = [kit.loop_tube("braid", RC, RT, loopreg, 2400, [(P.det, 8.0)])]
    for i, (cx, cy) in enumerate(((1083, 392), (613, 707), (1063, 802))):
        ph = kit.loop_angle(cx, cy, C, RC)
        parts.append(kit.sleeve(f"wrap_{i}", RC, RT, ph - 0.07, ph + 0.07, plum, 250, [(P.det, 1.5)]))
    phb = kit.loop_angle(810, 800, C, RC)
    Zf = RC * np.cos(phb) + RT + 12
    hang = kit.upright_plane(C, Zf)
    front_depth = (RC * np.cos(phb) + RT) * C.R[2, 2] + 8
    parts.append(kit.plate_to("leaves", leaves, kit.round_prof(6.0), 0.7, leaves, 700, [(P.det, 2.0)],
                              kit.facing_plane(C, front_depth)))
    parts.append(kit.plate_to("bail", bail, kit.round_prof(20.0), 0.6, bail, 250, [(P.det, 1.0)], hang))
    parts.append(kit.plate_to("rings", rings, kit.round_prof(9.0), 0.6, rings, 300, [(P.det, 1.0)], hang))
    parts.append(kit.plate_to("wing", wing, kit.round_prof(7.0), 0.8, wing, 900, [(P.det, 2.0)], hang))
    pc = hang(np.array([[pearl_c[0], -pearl_c[1], 0.0]]))[0]
    V, F = L.ellipsoid(pc, [pearl_r, pearl_r / C.R[1, 1], pearl_r], n=120)
    parts.append(L.Part("pearl", V, F, fill="nearest", region=pearl, budget=150, relief=[(P.det, 0.5)],
                        game=lambda: L.ellipsoid(pc, [pearl_r, pearl_r / C.R[1, 1], pearl_r], n=12)))
    s = (INNER_M / 2) / RI
    kit.finish(NAME, TITLE, "worn", "01-Worn-pieces", parts, C, M.shape, P.pic, s, [0, 0, 0], t0=t0, normal_px=512,
               extra=dict(pic_view=dict(tilt=30.5, roll=-7.2)))


if __name__ == "__main__":
    main()
