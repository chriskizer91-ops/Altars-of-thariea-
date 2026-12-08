"""Common steps for the item scripts (stage 2): turn a picture upright, read a part's width row by
row, build turned parts and shaped plates, then thin, bake and save. Built from what worked in the
three pilot items.
"""
import os, sys, time, json
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from cutout import load, make_mask, bleed, save_cutout
import lib17 as L

REPO = os.path.dirname(os.path.dirname(HERE))
OUTROOT = os.path.join(REPO, "assets", "3d", "items-01-17")
STATS = "/home/claude/work/items17"


class Pic:
    """A picture turned so the item's long axis points straight up (blade up)."""
    def __init__(self, rel, angle=None, center=None, pad=300, thr=10, name=None, save=True, mask_fn=None):
        img0 = load(rel)
        m0 = make_mask(img0, thr=thr) if mask_fn is None else mask_fn(img0)
        self.img0, self.m0 = img0, m0
        if save and name:
            save_cutout(name, img0, m0)
        ys, xs = np.nonzero(m0)
        if center is None:
            center = (xs.mean(), ys.mean())
        if angle is None:
            P = np.c_[xs, ys].astype(float); c = P.mean(0)
            d = np.linalg.svd(P[::7] - c, full_matrices=False)[2][0]
            if d[1] > 0:
                d = -d
            angle = np.degrees(np.arctan2(d[0], -d[1]))
        self.angle = angle
        img = np.pad(img0, ((pad, pad), (pad, pad), (0, 0))); m = np.pad(m0, pad)
        c = (center[0] + pad, center[1] + pad)
        self.R = np.asarray(Image.fromarray(img).rotate(angle, resample=Image.BICUBIC, center=c))
        self.M = np.asarray(Image.fromarray(m.astype(np.uint8) * 255).rotate(angle, resample=Image.BILINEAR, center=c)) > 127
        self.pic = bleed(self.R, self.M, 2)
        self.H, self.W = self.M.shape
        self.rows, self.cols = np.mgrid[0:self.H, 0:self.W]
        hsv = np.asarray(Image.fromarray(self.R).convert("HSV")).astype(float)
        self.h, self.s, self.v = hsv[..., 0] * 360 / 255, hsv[..., 1] / 255, hsv[..., 2] / 255
        self.det = L.detail_map(self.R, self.M, 1.0, 5.0)
        r_, c_ = np.nonzero(self.M)
        self.top, self.bottom = r_.min(), r_.max()

    def save_grid(self, path, step=50):
        r_, c_ = np.nonzero(self.M)
        x0, x1, y0, y1 = c_.min() - 60, c_.max() + 20, r_.min() - 20, r_.max() + 20
        v = Image.fromarray(self.R).crop((x0, y0, x1, y1)); d = ImageDraw.Draw(v)
        for y in range((y0 // step + 1) * step, y1, step):
            d.line([(0, y - y0), (12, y - y0)], fill=(0, 255, 0)); d.text((14, y - y0 - 5), str(y), fill=(0, 255, 0))
        for x in range((x0 // step + 1) * step, x1, step):
            d.line([(x - x0, 0), (x - x0, 8)], fill=(0, 255, 255)); d.text((x - x0 - 8, 10), str(x), fill=(0, 255, 255))
        v.save(path)


def largest(m):
    lab, n = nd.label(m)
    if n == 0:
        return m
    return lab == (1 + np.argmax(nd.sum(m, lab, range(1, n + 1))))


def poly(shape, pts):
    im = Image.new("L", (shape[1], shape[0]), 0)
    ImageDraw.Draw(im).polygon([tuple(p) for p in pts], fill=255)
    return np.asarray(im) > 0


def row_table(P, r0, r1, colmask=None, smooth_c=41, smooth_r=5):
    """Left/right edge of the item on each row from r0 to r1 -> (centre(row), half width(row)) functions."""
    M = P.M if colmask is None else (P.M & colmask)
    rr = np.arange(int(r0), int(r1) + 1)
    ext = []; last = None
    for r in rr:
        xs = np.nonzero(M[r])[0]
        if len(xs):
            last = (xs.min(), xs.max())
        ext.append(last if last else (0, 0))
    ext = np.array(ext, float)
    first = next((i for i, e in enumerate(ext) if e[1] > 0), 0)
    ext[:first] = ext[first]
    ext = nd.uniform_filter1d(ext, smooth_r, axis=0)
    cen = nd.uniform_filter1d((ext[:, 0] + ext[:, 1]) / 2, smooth_c); rad = (ext[:, 1] - ext[:, 0]) / 2
    return (lambda row: np.interp(row, rr, cen)), (lambda row: np.interp(row, rr, rad))


def turned(name, r0, r1, cen, rad, region, budget, relief, ends=(4.0, 4.0), grow=0.0, sides=None,
           n_theta=384, step=0.5, squash=1.0, game_rows=None, game_theta=20, fill="rot"):
    """A part turned round the item's centre line, as wide as the picture shows it on each row.
    sides: None (round) or n for an n-sided (faceted) section. squash: depth / width."""
    rws = np.arange(r0, r1 + step, step)
    def radius(S, T):
        row = -S
        r = rad(row) + grow
        ea, eb = ends
        if ea:
            r = r - ea * (1 - np.sqrt(np.clip(1 - (np.clip((r0 + ea) - row, 0, ea) / ea) ** 2, 0, 1)))
        if eb:
            r = r - eb * (1 - np.sqrt(np.clip(1 - (np.clip(row - (r1 - eb), 0, eb) / eb) ** 2, 0, 1)))
        if sides:
            k = 2 * np.pi / sides
            r = r * np.cos(k / 2) / np.cos(((T + k / 2) % k) - k / 2)
        if squash != 1.0:
            r = r / np.sqrt(np.cos(T) ** 2 / squash ** 2 + np.sin(T) ** 2)
        return np.maximum(r, 0.5)
    def make(rw, nt):
        V, F = L.revolve(-rw, radius, np.zeros(3), [0, 1, 0], [0, 0, 1], n_theta=nt)
        V[:, 0] += cen(-V[:, 1])
        return V, F
    V, F = make(rws, n_theta)
    nt_game = game_theta if not sides else max(game_theta, sides * 3)
    game_rows = game_rows or int(np.clip(budget / (2 * nt_game), 3, 80))
    gr = np.linspace(r0, r1, game_rows)
    p = L.Part(name, V, F, fill=fill, axis=(np.array([float(cen((r0 + r1) / 2)), 0, 0]), np.array([0, 1.0, 0])),
               region=region, budget=budget, relief=relief,
               game=lambda: make(gr, nt_game))
    return p


def round_prof(R, k=1.0):
    return lambda sd, x, y, e: k * R * np.sqrt(np.clip(1 - (1 - np.minimum(sd, R) / R) ** 2, 0, 1))


def plate(name, mask, prof, step, region, budget, relief, z0=0.0, fill="through", bend=None):
    r_, c_ = np.nonzero(mask)
    r0, r1, c0, c1 = r_.min() - 4, r_.max() + 5, c_.min() - 4, c_.max() + 5
    V, F = L.slab(mask[r0:r1, c0:c1], (r0, c0), step, prof, z0=z0, bend=bend)
    return L.Part(name, V, F, fill=fill, region=region, budget=budget, relief=relief)


def wedge_prof(sharp_mask_full, origin, cap_fn, grind, edge=0.5):
    """Blade cross-section: thin at the sharp edges, rising over `grind` px to the cap thickness,
    rounded where the outline is not sharp (the spine). sharp_mask_full: True on sharp outline px."""
    dsh = nd.distance_transform_edt(~sharp_mask_full).astype(np.float32)
    def prof(sd, x, y, e):
        row = -y
        cap = cap_fn(row)
        ds = L.bilinear(dsh, x, row)
        wedge = edge + (cap - edge) * np.clip(ds / grind, 0, 1)
        rnd = cap * np.sqrt(np.clip(1 - (1 - np.minimum(sd, cap) / cap) ** 2, 0, 1))
        return np.minimum(wedge, rnd)
    return prof


def outline(mask):
    return mask & ~nd.binary_erosion(mask)


def finish(name, title, group, folder, parts, cam, shape, pic, scale, origin, rot=np.eye(3), normal_px=1024,
           extra=None, t0=None, log=print, post=None):
    """Paint, thin, bake and save. origin = point (in build units) that becomes 0,0,0;
    scale = metres per build unit; rot = rotation applied after (det > 0)."""
    t0 = t0 or time.time()
    tot = sum(p.ntri for p in parts)
    log(f"  sculpt total {tot:,} triangles")
    L.paint(parts, cam, shape, tol=3.0, log=lambda *a: None)
    L.apply_relief(parts)
    L.colours(parts, pic)
    if post:
        post(parts)
    GV, GF, GL = L.build_game(parts, log=lambda *a: None)
    g = L.bake(parts, GV, GF, GL, 1024)
    M = rot * scale
    g2 = L.transform_game(g, M, -(M @ np.asarray(origin, float)))
    path = os.path.join(OUTROOT, folder, name + ".glb")
    kb = L.write_glb(path, g2, title, normal_px=normal_px) / 1024
    bb = g2["V"].max(0) - g2["V"].min(0)
    info = dict(id=name, name=title, group=group, file=f"{folder}/{name}.glb", sculpt_triangles=int(tot),
                triangles=int(len(GF)), kb=round(kb), size_m=[round(float(x), 4) for x in bb],
                seconds=round(time.time() - t0))
    if extra:
        info.update(extra)
    json.dump(info, open(os.path.join(STATS, name + ".json"), "w"), indent=1)
    log(str(info))
    return info


def cyl_shell(name, pic_mask, cam, R, y_lo, y_hi, prof, region, budget, relief, phi_lo=-np.pi / 2, phi_hi=np.pi / 2,
              step=1.0, grid=1.0, fill="through", flare=None):
    """A curved piece lying on an upright cylinder of radius R round the Y axis (a ribbon round a
    bangle, a leaf on a ring): its outline is read off the picture where that cylinder shows."""
    arc = np.arange(phi_lo * R, phi_hi * R, grid)
    Ys = np.arange(y_hi, y_lo, -grid)
    A_, Y_ = np.meshgrid(arc, Ys)
    ph = A_ / R
    Rr = R + (flare(Y_) if flare else 0)
    P = np.stack([Rr * np.sin(ph), Y_, Rr * np.cos(ph)], -1).reshape(-1, 3)
    c, r, _ = cam.project(P)
    H, W = pic_mask.shape
    m = pic_mask[np.clip(np.round(r).astype(int), 0, H - 1), np.clip(np.round(c).astype(int), 0, W - 1)].reshape(A_.shape)
    m &= (np.cos(ph) > 0.05)
    if not m.any():
        return None
    def bend(V):
        p = V[:, 0] / R; Y = V[:, 1]
        rr = R + V[:, 2] + (flare(Y) if flare else 0)
        return np.c_[rr * np.sin(p), Y, rr * np.cos(p)]
    V, F = L.slab(m, (-y_hi / grid, arc[0] / grid), step, prof, bend=None)
    V[:, 0] *= grid; V[:, 1] *= grid
    V = bend(V)
    return L.Part(name, V, F, fill=fill, region=region, budget=budget, relief=relief)


def band_loop(name, R_in, R_out, y0, y1, budget, region, relief, n_path=1280, n_around=160, sharp=5.0):
    """A closed flat band (bangle, ring band): rounded-rectangle section swept round the Y axis."""
    th = np.linspace(0, 2 * np.pi, n_path, endpoint=False)
    Rm = (R_in + R_out) / 2; a, b = (y1 - y0) / 2, (R_out - R_in) / 2; yc = (y0 + y1) / 2
    path = np.c_[Rm * np.sin(th), np.full_like(th, yc), Rm * np.cos(th)]
    def rf(t, q):
        return (np.abs(np.cos(q) / a) ** sharp + np.abs(np.sin(q) / b) ** sharp) ** (-1 / sharp)
    V, F = L.tube(path, rf, n_around=n_around, closed=True, up=[0, 1, 0])
    ng = max(8, int(budget / 2 / 12))
    return L.Part(name, V, F, fill="rot", axis=(np.zeros(3), np.array([0, 1.0, 0])), budget=budget, region=region,
                  relief=relief, game=lambda: L.tube(path[::max(1, n_path // ng)], rf, n_around=12, closed=True, up=[0, 1, 0]))


def plate_to(name, mask, prof, step, region, budget, relief, mapper, fill="through"):
    """A shaped plate built in picture units, then placed in the world by mapper(V) -> V."""
    p = plate(name, mask, prof, step, region, budget, relief, fill=fill)
    p.V = mapper(p.V)
    return p


def tilted_cam(ox, oy, e_deg):
    e = np.radians(e_deg)
    return L.Camera(np.array([[1, 0, 0], [0, np.cos(e), -np.sin(e)], [0, np.sin(e), np.cos(e)]]), 1.0, ox, oy)


def facing_plane(cam, depth):
    """Picture-plane plate (x = col, y = -row, z = thickness) -> world, at a camera depth."""
    def f(V):
        P = np.c_[V[:, 0] - cam.ox, V[:, 1] + cam.oy, V[:, 2] + depth]
        return P @ cam.R
    return f


def upright_plane(cam, Zf):
    """Picture-plane plate -> a vertical world plane Z = Zf facing +Z (a hanging pendant)."""
    se, ce = cam.R[2, 1], cam.R[1, 1]
    def f(V):
        col = V[:, 0]; row = -V[:, 1]
        Y = (cam.oy - row + Zf * se) / ce
        return np.c_[col - cam.ox, Y, Zf + V[:, 2]]
    return f


def loop_angle(col, row, cam, Rc):
    """Angle round a flat loop (0 = nearest the viewer) of the loop's centre line at a picture point."""
    se = cam.R[2, 1]
    return np.arctan2((col - cam.ox) / Rc, (row - cam.oy) / (Rc * se))


def sleeve(name, Rc, rt, phi0, phi1, region, budget, relief, extra=10.0, y=0.0):
    tt = np.linspace(phi0, phi1, 100)
    bp = np.c_[Rc * np.sin(tt), np.full_like(tt, y), Rc * np.cos(tt)]
    rf = lambda t, q: rt + extra - (extra * 0.6) * (np.clip(np.abs(t - 0.5) * 2 - 0.8, 0, 1) / 0.2) ** 2
    V, F = L.tube(bp, rf, n_around=128, up=[0, 1, 0])
    return L.Part(name, V, F, fill="rot", axis=(np.zeros(3), np.array([0, 1.0, 0])), budget=budget, region=region,
                  relief=relief, game=lambda: L.tube(bp[::14], rf, n_around=12, up=[0, 1, 0]))


def loop_tube(name, Rc, rt, region, budget, relief, n=1600, around=160, yfn=None):
    th = np.linspace(0, 2 * np.pi, n, endpoint=False)
    Y = yfn(th) if yfn else np.zeros_like(th)
    path = np.c_[Rc * np.sin(th), Y, Rc * np.cos(th)]
    V, F = L.tube(path, rt, n_around=around, closed=True, up=[0, 1, 0])
    ng = max(24, int(budget / 2 / 14))
    return L.Part(name, V, F, fill="rot", axis=(np.zeros(3), np.array([0, 1.0, 0])), budget=budget, region=region,
                  relief=relief, game=lambda: L.tube(path[::max(1, n // ng)], rt, n_around=14, closed=True, up=[0, 1, 0]))
