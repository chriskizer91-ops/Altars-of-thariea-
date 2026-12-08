"""15 Briar Crowns (Home altar): a crown of woven briar lying on the altar, with blossoms.

How the picture was read: the crown lies flat and is seen from 37 degrees above (between the
ellipses of its opening and its outline). The woven briar is a thick round loop 112 px across on an 800 px circle, the woven
stems and bark raised from the picture. Each thorn the picture shows is found by its pale colour
and becomes a real cone growing from the briar in the direction painted; the back half (hidden)
carries the mirror image of the front thorns. The two blossom clusters (flowers, buds, leaves) are
shaped plates lying on the briar.
Size (proposal): 26 cm across the outside, a crown for a head (inside 21 cm), laid on the altar.
"""
import time, numpy as np
from scipy import ndimage as nd
import kit, lib17 as L

NAME, TITLE = "15-briar-crowns", "Briar Crowns"
OUTER_M = 0.26


def main():
    t0 = time.time()
    img = kit.load("02-Home-altar/15-briar-crowns.png"); M = kit.make_mask(img, thr=12)
    kit.save_cutout(NAME, img, M)
    pic = kit.bleed(img, M, 2); H, W = M.shape
    rows, cols = np.mgrid[0:H, 0:W]
    hsv = np.asarray(kit.Image.fromarray(img).convert("HSV")).astype(float)
    h, s, v = hsv[..., 0] * 360 / 255, hsv[..., 1] / 255, hsv[..., 2] / 255
    det = L.detail_map(img, M, 1.0, 5.0)
    C = kit.tilted_cam(624.0, 596.0, 37.0)
    RT = 56.0; RC = 345.0 + RT
    boxL = kit.poly(M.shape, [(110, 600), (460, 600), (460, 890), (110, 890)])
    boxR = kit.poly(M.shape, [(770, 260), (1000, 260), (1000, 470), (770, 470)])
    pink = (h > 290) & (s > 0.15) & (v > 0.55)
    green = (h > 55) & (h < 120) & (s > 0.2)
    bud = (h > 300) & (s > 0.35) & (v > 0.3) & (v <= 0.7)
    blossom = M & (boxL | boxR) & nd.binary_closing(pink | green | bud, iterations=2)
    blossom = nd.binary_opening(blossom, iterations=2)
    lab, n = nd.label(blossom); sz = nd.sum(blossom, lab, range(1, n + 1))
    blossom = np.isin(lab, 1 + np.nonzero(sz > 400)[0])
    thorn = M & (h > 18) & (h < 42) & (s > 0.4) & (v > 0.62) & ~blossom
    thorn = nd.binary_opening(thorn, iterations=1)
    briar_reg = nd.binary_erosion(M, iterations=5) & ~blossom & ~nd.binary_dilation(thorn, iterations=2)
    parts = [kit.loop_tube("briar", RC, RT, briar_reg, 3000, [(det, 10.0)])]
    # thorns from the picture
    lab, n = nd.label(thorn); sz = nd.sum(thorn, lab, range(1, n + 1))
    th = np.linspace(0, 2 * np.pi, 720, endpoint=False)
    cl = np.c_[RC * np.sin(th), np.zeros_like(th), RC * np.cos(th)]
    clc, clr, _ = C.project(cl)
    thorns = []
    for i in np.nonzero(sz > 120)[0]:
        rr_, cc_ = np.nonzero(lab == i + 1)
        k = np.argmin(np.min(np.hypot(clc[None, :] - cc_[:, None], clr[None, :] - rr_[:, None]), axis=0))
        d = np.hypot(cc_ - cc_.mean(), rr_ - rr_.mean())
        # base: component point nearest the loop's centre line; tip: the point farthest from the base
        dl = np.hypot(cc_[:, None] - clc[None, :], rr_[:, None] - clr[None, :]).min(1)
        b = np.argmin(dl); t = np.argmax(np.hypot(cc_ - cc_[b], rr_ - rr_[b]))
        L2 = np.hypot(cc_[t] - cc_[b], rr_[t] - rr_[b])
        if L2 < 25:
            continue
        thorns.append((th[k], np.array([cc_[t] - cc_[b], -(rr_[t] - rr_[b])]), min(L2, 85.0), 2.0 * sz[i] / L2))
    def cone(phi, dvec, ln, wd, mirror=False):
        base = np.array([RC * np.sin(phi), 0, RC * np.cos(phi)])
        out = np.array([np.sin(phi), 0, np.cos(phi)])
        dw = np.array([dvec[0], dvec[1], 0.0]) @ C.R            # picture direction -> world (in the facing plane)
        if np.cos(phi) < 0:     # a thorn on the far side, seen over the rim: it points up and outward
            dw = dw + np.array([0, abs(dw[1]), 0])
        dw = dw / (np.linalg.norm(dw) + 1e-9)
        dw = L.normalize(dw + 0.35 * out)
        if mirror:
            base[2] *= -1; dw[2] *= -1; out[2] *= -1
        start = base + out * (RT * 0.55) + dw * (RT * 0.3)
        A = dw; ref = np.cross(A, [0, 1, 0]) if abs(A[1]) < 0.9 else np.cross(A, [1, 0, 0])
        r0 = min(max(wd * 0.5, 15), 26)
        sv = np.linspace(0, ln + RT * 0.2, 48)
        Vc, Fc = L.revolve(sv, lambda S, T: r0 * (1 - S / sv[-1]) ** 1.1 + 0.3, start, A, ref, n_theta=48)
        g = lambda: L.revolve(np.linspace(0, sv[-1], 3), lambda S, T: r0 * (1 - S / sv[-1]) ** 1.1 + 0.3, start, A, ref, n_theta=6)
        return Vc, Fc, g
    for j, (phi, dvec, ln, wd) in enumerate(thorns):
        for mir in (False, True):
            Vc, Fc, g = cone(phi, dvec, ln, wd, mir)
            parts.append(L.Part(f"thorn_{j}{'b' if mir else 'f'}", Vc, Fc, fill="nearest", region=thorn, budget=24,
                                relief=[], game=g))
    # blossoms: plates lying on the briar, facing the viewer
    for nm, box in (("blossoms_left", boxL), ("blossoms_right", boxR)):
        bm = blossom & box
        rr_, cc_ = np.nonzero(bm)
        ph = kit.loop_angle(cc_.mean(), rr_.mean(), C, RC)
        depth = (RC * np.cos(ph) + RT * 0.7) * C.R[2, 2] + RT * 0.5 * C.R[2, 1] + 12
        parts.append(kit.plate_to(nm, bm, kit.round_prof(10.0), 0.6, bm, 900, [(det, 2.5)], kit.facing_plane(C, depth)))
    s = OUTER_M / (2 * (RC + RT))
    zmin = min(p.V[:, 1].min() for p in parts)
    kit.finish(NAME, TITLE, "altar", "02-Home-altar", parts, C, M.shape, pic, s, [0, float(zmin), 0], t0=t0,
               extra=dict(pic_view=dict(tilt=37.0)))


if __name__ == "__main__":
    main()
