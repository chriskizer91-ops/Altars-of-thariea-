"""03 Sea-Glass Knife (Io).

Parts read from the picture (turned upright, blade up):
  blade    a faceted sea-glass blade: sharp on both edges, thickest down the middle (thicker than
           a steel blade, as glass would be).
  guard    gold cross-guard with up- and down-curled horns, rounded bar, the faceted gem and its
           gold ring on both faces.
  grip     driftwood, turned round its centre line; the dark rope wound round it is raised.
  shell    the spiral shell pommel, turned, with its spiral lines raised.
"""
import time, numpy as np
from scipy import ndimage as nd
import kit, lib17 as L

NAME, TITLE = "03-sea-glass-knife", "Sea-Glass Knife"
LENGTH_M = 0.30


def main():
    t0 = time.time()
    P = kit.Pic("01-Worn-pieces/03-sea-glass-knife.png", name=NAME)
    M, rows, cols, h, s, v = P.M, P.rows, P.cols, P.h, P.s, P.v
    gold = M & (h > 22) & (h < 58) & (s > 0.4) & (v > 0.32)
    gem_c, gem_r = np.array([922.0, 953.0]), 36.0
    gem = np.hypot(cols - gem_c[0], rows - gem_c[1]) < gem_r
    bez = (np.hypot(cols - gem_c[0], rows - gem_c[1]) < 50) & ~gem
    gband = nd.binary_closing(gold, iterations=3) & (rows > 900) & (rows < 1000)
    top = np.where(gband.any(0), np.argmax(gband, 0), P.H)
    gripcols = (cols > 836) & (cols < 1038)
    side = (cols < 862) | (cols > 992)
    guard = M & (((rows >= top[None, :]) & (rows <= 1022) & ~side) | (side & (rows > 930) & (rows <= 1118)))
    guard &= ~(gripcols & (rows > 1022))
    guard = kit.largest(guard | gem | bez)
    guard = (nd.gaussian_filter(nd.binary_opening(guard, iterations=2).astype(np.float32), 2.0) > 0.5) & M
    guard = kit.largest(guard)
    blade = kit.largest(M & (rows < 960) & ~guard)
    blade_geo = nd.binary_closing(blade | (guard & (rows < 975) & (cols > 860) & (cols < 990)), iterations=3)
    parts = []
    sharp = kit.outline(blade_geo) & (rows < 925)
    prof = kit.wedge_prof(sharp, None, lambda row: 17.0 * np.clip(0.5 + 0.5 * (row - 184) / 450, 0.5, 1), 75.0, edge=0.8)
    parts.append(kit.plate("blade", blade_geo, prof, 0.8, blade, 1400, [(P.det, 0.6)]))
    GR = 24.0
    parts.append(kit.plate("guard", guard, kit.round_prof(GR, 0.9), 0.7, guard & ~gem & ~bez, 800, [(P.det, 0.8)]))
    gz = GR * 0.9
    for side, sgn in (("front", 1), ("back", -1)):
        def gem_r_fn(S, T, base=gz - 6):
            hgt = S - base
            r = np.where(hgt < 8, gem_r, gem_r - (gem_r - 16) * np.clip((hgt - 8) / 9, 0, 1) ** 0.8)
            k = np.pi / 4
            return r * np.cos(k / 2) / np.cos(((T + k / 2) % k) - k / 2)
        sv = np.linspace(gz - 6, gz + 11, 120)
        V, F = L.revolve(sv, gem_r_fn, np.array([gem_c[0], -gem_c[1], 0.0]), [0, 0, 1], [0, 1, 0], n_theta=256)
        if sgn < 0:
            V[:, 2] *= -1; F = F[:, [0, 2, 1]]
        parts.append(L.Part("gem_" + side, V, F, fill="nearest", region=gem, budget=160, relief=[(P.det, 0.5)]))
        th = np.linspace(0, 2 * np.pi, 420, endpoint=False)
        path = np.c_[gem_c[0] + 43 * np.cos(th), -gem_c[1] + 43 * np.sin(th), np.full_like(th, sgn * (gz + 1))]
        V, F = L.tube(path, 8.0, n_around=48, closed=True)
        parts.append(L.Part("bezel_" + side, V, F, fill="nearest", region=bez, budget=200,
                            game=lambda p=path: L.tube(p[::21], 8.0, n_around=6, closed=True)))
    rope = M & (v < 0.36) & (rows > 1010) & (rows < 1500)
    ropem = nd.gaussian_filter(nd.binary_opening(rope, iterations=2).astype(np.float32), 2.0)
    grip = (1005, 1452); shell = (1440, 1603)
    cen, rad = kit.row_table(P, 1000, 1603, colmask=gripcols | (rows > 1300))
    parts.append(kit.turned("grip", *grip, cen, rad, M & (rows >= grip[0]) & (rows <= grip[1]), 1500,
                            [(P.det, 1.0), (ropem, 6.0)], ends=(0, 0), grow=-5.0))
    parts.append(kit.turned("shell", *shell, cen, rad, M & (rows >= shell[0] + 8), 700, [(P.det, 3.0)], ends=(10, 28)))
    grip_row = 1230.0
    kit.finish(NAME, TITLE, "blades", "01-Worn-pieces", parts, L.Camera(), M.shape, P.pic,
               LENGTH_M / (P.bottom - P.top), [float(cen(grip_row)), -grip_row, 0.0], t0=t0,
               extra=dict(pic_view=dict(roll=float(P.angle))))


if __name__ == "__main__":
    main()
