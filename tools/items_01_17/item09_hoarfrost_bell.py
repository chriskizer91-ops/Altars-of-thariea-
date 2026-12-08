"""09 Hoarfrost Bell (charm).

Parts read from the picture (turned 10 degrees so the bell stands straight):
  bell      a turned bell, as wide as the picture shows it at each height, hollow with a 1 mm wall;
            its mouth is tipped 17.5 degrees toward the viewer (from the ellipse of the rim), so the
            inside and the clapper show, as painted. Frost ferns raised from the picture.
  icicles   28 small icicles hanging all round the rim.
  clapper   a faceted ball on a rod inside the bell.
  rings     the silver loop on top of the bell and the brass link, and the brass nut.
  cord      the twisted cord and its loop, a round cord following the painted outline; the twist
            and frost raised from the picture.
Origin: the top of the cord loop, where it would hang from. Size (proposal): the bell is 3.5 cm
across the mouth; the charm is 8 cm tall with its cord.
"""
import time, numpy as np
from scipy import ndimage as nd
import kit, lib17 as L

NAME, TITLE = "09-hoarfrost-bell", "Hoarfrost Bell"
MOUTH_M = 0.035


def main():
    t0 = time.time()
    P = kit.Pic("01-Worn-pieces/09-hoarfrost-bell.png", angle=10.0, center=(530, 850), name=NAME)
    M, rows, cols, h, s, v = P.M, P.rows, P.cols, P.h, P.s, P.v
    TILT = np.radians(17.5)
    mc = np.array([850.0, 1297.0]); top_row = 905.0
    Hb = (mc[1] - top_row) / np.cos(TILT)
    purple = M & ((h > 290) | (h < 12)) & (s > 0.2) & (rows < 790)
    cord = kit.largest(nd.binary_closing(purple | (M & (rows < 640)), iterations=3))
    nut = kit.poly(M.shape, [(803, 750), (830, 712), (930, 712), (957, 745), (957, 800), (930, 833), (830, 833), (803, 800)]) & M
    link = kit.poly(M.shape, [(828, 800), (895, 793), (900, 900), (830, 900)]) & M & ~nut
    ring = (np.hypot(cols - 858, rows - 878) < 70) & (rows < 928) & M & ~link & ~nut
    bellreg = M & (rows > 900) & ~ring
    ice = M & (rows > 1220) & (v > 0.78) & (s < 0.25)
    # bell profile from the outline
    rws = np.arange(int(top_row), int(mc[1]) - 30)
    half = []
    for r in rws:
        xs = np.nonzero(M[r] & (np.abs(np.arange(P.W) - mc[0]) < 300))[0]
        half.append((xs.max() - xs.min()) / 2 if len(xs) else 0)
    half = nd.uniform_filter1d(np.array(half, float), 9)
    yl = (mc[1] - rws) / np.cos(TILT)                 # height above the mouth, along the bell's axis
    order = np.argsort(yl)
    yl, half = yl[order], half[order]
    def R(y):
        return np.interp(y, yl, half)
    Rm = R(yl.min()) + 6
    WALL = 14.0
    prof_r = []; prof_y = []
    for y in np.linspace(Hb, 0, 260):
        rr = R(y) if y > yl.min() else Rm
        prof_r.append(rr * np.sqrt(np.clip((Hb - y) / 14, 0, 1)) if y > Hb - 14 else rr); prof_y.append(y)
    prof_r[0] = 0.0
    for a in np.linspace(0, np.pi, 24)[1:-1]:
        prof_r.append(Rm - WALL / 2 + WALL / 2 * np.cos(a)); prof_y.append(-WALL / 2 * np.sin(a))
    for y in np.linspace(0, Hb - WALL, 220):
        prof_r.append(max(R(max(y, yl.min())) - WALL, 1.0)); prof_y.append(y)
    prof_r.append(0.0); prof_y.append(Hb - WALL)
    prof_r = np.array(prof_r); prof_y = np.array(prof_y)
    Rx = L.rot_axis([1, 0, 0], -TILT)
    base = np.array([mc[0], -mc[1], 0.0])
    def place(V):
        return V @ Rx.T + base
    axisdir = Rx @ np.array([0, 1.0, 0])
    V, F = L.lathe(prof_r, prof_y, len(prof_r), [0, 0, 0], n_theta=512)
    gi = np.unique(np.r_[np.linspace(0, 259, 16).astype(int), 260 + np.arange(0, 22, 5), np.linspace(282, len(prof_r) - 1, 10).astype(int)])
    parts = [L.Part("bell", place(V), F, fill="rot", axis=(base, axisdir), region=bellreg & ~ice, budget=1600,
                    relief=[(P.det, 2.0)],
                    game=lambda: (lambda v, f: (place(v), f))(*L.lathe(prof_r[gi], prof_y[gi], len(gi), [0, 0, 0], n_theta=28)))]
    # icicles round the rim
    rng = np.random.default_rng(9)
    for k in range(28):
        ph = 2 * np.pi * k / 28 + rng.uniform(-0.05, 0.05)
        ln = rng.uniform(40, 95); rad = rng.uniform(10, 16)
        sv = np.linspace(0, ln, 40)
        Vi, Fi = L.revolve(sv, lambda S, T, ln=ln, rad=rad: rad * (1 - S / ln) ** 0.9 + 0.2,
                           np.zeros(3), [0, -1, 0], [0, 0, 1], n_theta=32)
        off = np.array([(Rm - WALL / 2) * np.sin(ph), -2.0, (Rm - WALL / 2) * np.cos(ph)])
        Vi = place(Vi + off)
        g = lambda ln=ln, rad=rad, off=off: (lambda v, f: (place(v + off), f))(
            *L.revolve(np.linspace(0, ln, 4), lambda S, T: rad * (1 - S / ln) ** 0.9 + 0.2, np.zeros(3), [0, -1, 0], [0, 0, 1], n_theta=6))
        parts.append(L.Part(f"icicle_{k}", Vi, Fi, fill="nearest", region=ice, budget=30, game=g))
    # clapper and rod
    cl = place(np.array([[0, 2.0, 0]]))[0]
    V, F = L.ellipsoid(cl, [50, 50, 50], n=96)
    clreg = M & (np.hypot(cols - 850, rows - 1318) < 50)
    parts.append(L.Part("clapper", V, F, fill="nearest", region=clreg, budget=120,
                        game=lambda: L.ellipsoid(cl, [50, 50, 50], n=10), relief=[(P.det, 2.0)]))
    rod = place(np.c_[np.zeros(30), np.linspace(40, Hb - WALL, 30), np.zeros(30)])
    V, F = L.tube(rod, 9.0, n_around=24)
    parts.append(L.Part("rod", V, F, fill="nearest", region=M & (np.abs(cols - 850) < 14) & (rows > 1230) & (rows < 1275),
                        budget=40, game=lambda: L.tube(rod[::10], 9.0, n_around=6)))
    # top: silver loop, brass link, brass nut, cord
    parts.append(kit.plate("top_loop", ring, kit.round_prof(17.0), 0.6, ring, 300, [(P.det, 1.0)]))
    parts.append(kit.plate("link", link, kit.round_prof(12.0), 0.6, link, 200, [(P.det, 1.0)], z0=4.0))
    parts.append(kit.plate("nut", nut, kit.round_prof(34.0, 0.95), 0.6, nut, 250, [(P.det, 1.5)]))
    parts.append(kit.plate("cord", cord & ~nut, kit.round_prof(40.0), 0.8, cord, 1400, [(P.det, 3.5)]))
    tr, tc = np.nonzero(cord)
    k = np.argmin(tr); hang = [float(tc[k]), -float(tr[k]) - 20, 0.0]
    s = MOUTH_M / (2 * Rm)
    kit.finish(NAME, TITLE, "worn", "01-Worn-pieces", parts, L.Camera(), M.shape, P.pic, s, hang, t0=t0, normal_px=512,
               extra=dict(pic_view=dict(roll=10.0)))


if __name__ == "__main__":
    main()
