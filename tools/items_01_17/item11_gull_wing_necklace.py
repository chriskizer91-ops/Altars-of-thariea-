"""11 Gull-Wing Necklace.

How the picture was read: the necklace is drawn as worn, seen from the front: the clasp at the back
of the neck is at the top, the pendant hangs at the front. The rope's centre line is traced from the
picture (rays from the middle of the loop); the loop is then given depth on a tilted plane, back
high and front low, as a necklace sits round a neck (front 450 px nearer the viewer than the
back), so seen from the front it is exactly the painted shape. The twisted rope is a round cord
with its twist and frayed fibres raised from the picture; the two plum wraps are sleeves round it.
The gold end caps, ring and hook, the bail, the gold bar and the two white wings hang in front, as
painted, as shaped plates.
Size (proposal): the loop is about 14 cm across, to sit round a neck; the wings are 9 cm wide.
"""
import time, numpy as np
from scipy import ndimage as nd
import kit, lib17 as L

NAME, TITLE = "11-gull-wing-necklace", "Gull-Wing Necklace"
WIDTH_M = 0.14


def main():
    t0 = time.time()
    P = kit.Pic("01-Worn-pieces/11-gull-wing-necklace.png", angle=0.0, center=(620, 433), name=NAME)
    M, rows, cols, h, s, v = P.M, P.rows, P.cols, P.h, P.s, P.v
    gold = M & (h > 25) & (h < 52) & (s > 0.45) & (v > 0.45)
    wings = M & (rows > 1030) & ~nd.binary_dilation(gold, iterations=1) & (v > 0.55) & (s < 0.35)
    wings = nd.binary_opening(wings, iterations=2)
    pend_box = (rows > 1030) | ((rows > 1000) & (cols > 860) & (cols < 960))
    pendant = M & pend_box & (cols > 400) & (cols < 1480)
    bail = kit.poly(M.shape, [(868, 1040), (950, 1040), (952, 1180), (868, 1180)]) & M
    clasp = M & (rows < 490) & (cols > 740) & (cols < 1160)
    cord = M & ~pendant & ~clasp
    lab, n = nd.label(cord); sz = nd.sum(cord, lab, range(1, n + 1))
    cord = np.isin(lab, 1 + np.nonzero(sz > 2000)[0])
    # centre line: rays from the middle
    c0 = np.array([930.0, 740.0])
    th = np.linspace(0, 2 * np.pi, 1440, endpoint=False)
    rr = np.arange(150, 700, 0.5)
    pts = []
    full = nd.binary_closing(cord | clasp, iterations=3)
    for a in th:
        x = c0[0] + rr * np.cos(a); y = c0[1] + rr * np.sin(a)
        inside = full[np.clip(y.astype(int), 0, P.H - 1), np.clip(x.astype(int), 0, P.W - 1)]
        if inside.any():
            idx = np.nonzero(inside)[0]
            lab, n = nd.label(inside); k = lab[idx[0]]
            seg = np.nonzero(lab == k)[0]
            r_ = rr[seg].mean()
        else:
            r_ = np.nan
        pts.append((a, r_))
    a_, r_ = np.array(pts).T
    ok = ~np.isnan(r_)
    r_ = np.interp(a_, a_[ok], r_[ok], period=2 * np.pi)
    r_ = nd.uniform_filter1d(r_, 15, mode="wrap")
    px = c0[0] + r_ * np.cos(a_); py = c0[1] + r_ * np.sin(a_)
    rmid = (py.min() + py.max()) / 2; span = py.max() - py.min()
    Z = 450.0 * (py - rmid) / (span / 2)
    path = np.c_[px, -py, Z]
    RT = 22.0
    parts = []
    V, F = L.tube(path, RT, n_around=96, closed=True, up=[0, 0, 1])
    parts.append(L.Part("rope", V, F, fill="through", region=nd.binary_erosion(cord, iterations=2), budget=1800,
                        relief=[(P.det, 4.0)],
                        game=lambda: L.tube(path[::16], RT, n_around=10, closed=True, up=[0, 0, 1])))
    plum = M & ((h > 300) | (h < 15)) & (s > 0.3) & (rows > 820) & (rows < 980)
    for i, (cx, cy) in enumerate(((540, 900), (1292, 905))):
        k = np.argmin(np.hypot(px - cx, py - cy))
        seg = np.r_[k - 22:k + 23] % len(px)
        sp = path[seg]
        rf = lambda t, q: RT + 9 - 5 * (np.clip(np.abs(t - 0.5) * 2 - 0.8, 0, 1) / 0.2) ** 2
        Vs, Fs = L.tube(sp, rf, n_around=96, up=[0, 0, 1])
        parts.append(L.Part(f"wrap_{i}", Vs, Fs, fill="through", region=plum, budget=200, relief=[(P.det, 1.5)],
                            game=lambda sp=sp, rf=rf: L.tube(sp[::5], rf, n_around=10, up=[0, 0, 1])))
    zf = Z.max() + RT + 6
    zb = Z.min()
    parts.append(kit.plate("clasp", clasp, kit.round_prof(20.0), 0.6, clasp, 700, [(P.det, 1.0)], z0=zb))
    parts.append(kit.plate("bail", bail, kit.round_prof(22.0), 0.6, bail, 250, [(P.det, 1.0)], z0=zf))
    rest = pendant & ~wings & ~bail
    parts.append(kit.plate("gold_bar", rest, kit.round_prof(16.0), 0.6, rest, 800, [(P.det, 1.2)], z0=zf + 18))
    parts.append(kit.plate("wings", wings, kit.round_prof(11.0), 0.8, wings, 1300, [(P.det, 2.5)], z0=zf + 8))
    s = WIDTH_M / (px.max() - px.min())
    org = [float((px.min() + px.max()) / 2), -float(rmid), 0.0]
    kit.finish(NAME, TITLE, "worn", "01-Worn-pieces", parts, L.Camera(), M.shape, P.pic, s, org, t0=t0, normal_px=512,
               extra=dict(pic_view=dict()))


if __name__ == "__main__":
    main()
