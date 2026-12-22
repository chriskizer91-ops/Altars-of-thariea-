# kore.py [outdir]: Kore's refined pictures, baked from her OWN pictures (jester_tex.js: satin, gauze, ruffle, ). No new design, no new colours:
#   horn, hornN   the cloth of her two horns, laid once along each horn (before: one swatch, mirrored like a kaleidoscope), and its bumps
#   cap, capN     her cap in the same cloth, with its twelve seams puckered and stitched (before: a plain smear)
#   frill         the gathered black organza of her cuffs and collar, with its lace edge (see-through part in the alpha)
# (Finer copies of her face, bodice, hands and veil paintings were tried too: at 1.5 and 2 times the size they showed nothing more than the old ones. Those stay as they are.)
# Writes src/pics.js (base64) into the folder given. Python: /home/claude/work/venv/bin/python
import sys, os, re, io, json, base64
import numpy as np
from PIL import Image
from scipy import ndimage as nd
OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/work/h/kore'
TEX = '/home/claude/chriskizer91-ops/coven-of-the-moon-faire/game/witches/kore/jester_tex.js'
s = open(TEX).read(); J = json.loads(s[len('window.JESTER_TEX='):].strip().rstrip(';'))
def pic(k, mode='RGB'): return np.asarray(Image.open(io.BytesIO(base64.b64decode(J[k].split(',', 1)[1]))).convert(mode)).astype(np.float64) / 255
rng = np.random.default_rng(11)
sst = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def noise(h, w, cells_y, cells_x, seed, wrap_y=False):      # smooth noise that closes round x
    r = np.random.default_rng(seed); g = r.uniform(-1, 1, (cells_y + 3, cells_x)); y = np.linspace(0, cells_y, h, endpoint=not wrap_y); x = np.arange(w) / w * cells_x
    if wrap_y: g[cells_y:] = g[:3]
    return nd.map_coordinates(g, np.meshgrid(y + 1, x, indexing='ij'), order=3, mode='grid-wrap')
def normal(H, px, py, k):      # H metres; px, py metres a pixel; closes round x
    gx = (np.roll(H, -1, 1) - np.roll(H, 1, 1)) / (2 * px) * k; gy = np.gradient(H, axis=0) / py * k
    n = np.stack([-gx, gy, np.ones_like(H)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True); return n * .5 + .5
def resize(a, w, h): 
    if a.ndim == 2: return np.asarray(Image.fromarray(a.astype(np.float32)).resize((w, h), Image.LANCZOS)).astype(np.float64)
    return np.stack([resize(a[..., i], w, h) for i in range(a.shape[2])], -1)
def tile(sw, h, w, sy, sx):      # a swatch laid over h x w at a scale, with softened joins (each tile's edge fades into its neighbour's)
    H, W, _ = sw.shape; m = 40; core = sw.copy()
    r = np.linspace(0, 1, m)[None, :, None]; core[:, :m] = sw[:, :m] * r + sw[:, W - m:] * (1 - r); core = core[:, :W - m]
    r = np.linspace(0, 1, m)[:, None, None]; c2 = core.copy(); c2[:m] = core[:m] * r + core[H - m:] * (1 - r); core = c2[:H - m]
    y = np.arange(h) / h * sy * core.shape[0]; nx = max(1, round(sx)); x = np.arange(w) / w * nx * core.shape[1]
    G = np.meshgrid(y, x, indexing='ij'); return np.stack([nd.map_coordinates(core[..., i], G, order=1, mode='grid-wrap') for i in range(3)], -1)
lum = lambda a: a @ np.array([.3, .59, .11])
satin = pic('satin'); twill = np.concatenate([satin[140:500, 45:232], satin[140:500, 285:470]], 1); twill = twill / np.maximum(nd.gaussian_filter(twill, (14, 14, 0)), 1e-3) * twill.mean((0, 1))      # her satin between its seams: its thread, without the painted folds
wash = np.array([20, 14, 18]) / 255
def stitches(d, along, pitch, half, wid): return np.exp(-(d / wid) ** 2) * sst(half * 1.15, half * .8, np.abs(((along / pitch) % 1) - .5) * pitch)

# ---------------------------------------------------------------- the horns: u once round (0.42 m at the root to 0.07 m), v once along (0.62 m), eleven stuffed parts as the model has
def horn():
    W, H = 768, 1536; v = np.linspace(0, 1, H)[:, None] * np.ones((1, W)); u = np.arange(W)[None, :] / W * np.ones((H, 1))
    circ = np.interp(v[:, 0], np.linspace(0, 1, 8), 2 * np.pi * np.array([.070, .066, .057, .045, .034, .024, .016, .011]))[:, None]; L = .62
    seg = v * 11; d = (np.abs(seg - np.round(seg)) / 11) * L; k = np.round(seg)      # metres from the nearest gathered line
    end = sst(0, .5, seg) * sst(11, 10.6, seg)
    wob = noise(H, W, 14, 7, 3) * .0065; d = np.abs(d + wob * sst(0, .01, d))
    Hh = -0.0008 * np.exp(-(d / .0065) ** 2) * end * (1 + .5 * noise(H, W, 14, 30, 4))
    for i, (cells, reach, amp) in enumerate([(74, .020, .0011), (46, .034, .0012), (120, .011, .0006)]):      # puckers running out of each gathered line, fewer toward the tip
        n = np.zeros((H, W))
        for q in range(0, 12):
            c = max(7, round(cells * (circ[min(H - 1, int(q / 11 * H)), 0] / .44) ** .75)); a = noise(4, W, 2, c, 100 + i * 20 + q)[1]
            for side in (0, 1):
                b = np.roll(a, side * 5); mask = (k == q) & ((seg >= k) == bool(side)); n = np.where(mask, b[None, :], n)
        Hh += 1.7 * amp * n * np.exp(-d / reach) * sst(0, .004, d + .0015) * sst(.0275, .015, d) * end * np.clip(circ / .30, .35, 1)
    Hh += .00034 * noise(H, W, 26, 110, 14) * (.4 + .6 * np.abs(noise(H, W, 12, 9, 15))) * sst(.02, .12, circ) + .00022 * noise(H, W, 60, 170, 16) * sst(.05, .2, circ)      # fine creases running along it, as stuffed cloth has
    Hh += noise(H, W, 60, 12, 9) * .00045 * sst(.05, .2, circ) + noise(H, W, 22, 5, 10) * .0008 * sst(.05, .2, circ)
    # one long seam with two rows of stitches, along the underside (u = 0.25 or 0.75 is up or down: set where the horn hangs)
    us = .25; du = ((u - us + .5) % 1 - .5) * circ; Hh -= .0011 * np.exp(-(du / .0016) ** 2); st = stitches(np.abs(du) - .0048, v * L, .0046, .0016, .0007); Hh += .0004 * st - .0003 * np.exp(-((np.abs(du) - .0048) / .0014) ** 2)
    T = tile(twill, H, W, 8, 5); T = T * (1 - .25) + wash * .25
    shade = nd.gaussian_filter(Hh, (5, 4), mode=('nearest', 'wrap')); cav = Hh - nd.gaussian_filter(Hh, (16, 12), mode=('nearest', 'wrap'))
    C = T * (1 + np.clip(cav * 300, -.36, .42))[..., None] * (1 + .10 * noise(H, W, 9, 4, 21))[..., None]; C *= (1 - .35 * np.exp(-(du / .0012) ** 2))[..., None]; C = C * (1 - .55 * st[..., None]) + np.array([.30, .25, .27]) * .55 * st[..., None]
    lt = lum(T); Hh = Hh + (lt - nd.gaussian_filter(lt, 3)) * .0022
    # normals: metres a pixel differ along the horn (it gets thin)
    gx = (np.roll(Hh, -1, 1) - np.roll(Hh, 1, 1)) / (2 * circ / W); gy = np.gradient(Hh, axis=0) / (L / H); n = np.stack([-gx, -gy, np.ones_like(Hh)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True)
    return C[::-1], (n * .5 + .5)[::-1]      # (pictures have v = 1 in their first row)
# ---------------------------------------------------------------- the cap: u once round (0.46 m), v from the crown (0) to its rolled edge (1), about 0.19 m; twelve seams as painted before
def cap():
    W, H = 1536, 640; v = np.linspace(0, 1, H)[:, None] * np.ones((1, W)); u = np.arange(W)[None, :] / W * np.ones((H, 1)); L = .19
    circ = (.46 * np.sin(np.clip(v, .02, 1) * 1.45) / np.sin(1.45)); a = u * 12; k = np.round(a); d = (a - k) / 12 * circ
    Hh = -.0010 * np.exp(-(d / .0021) ** 2) + .0012 * np.sqrt(np.clip(1 - (np.abs(a - k) * 2 - 1) ** 2, 0, 1)) * sst(.0, .25, v)
    n = np.zeros((H, W)); 
    for q in range(12):
        for side in (0, 1):
            nn = noise(H, 8, 30, 4, 300 + q * 2 + side)[:, 1:2]; n = np.where(((k % 12) == q) & ((a >= k) == bool(side)), nn, n)
    Hh += .0009 * n * np.exp(-np.abs(d) / .010) * sst(0, .003, np.abs(d) + .0008) * sst(.05, .3, v) + noise(H, W, 7, 13, 31) * .0007
    band = v * L; bt = L * .905; Hh += .0010 * sst(bt - .0012, bt, band) - .0009 * np.exp(-((band - bt) / .0011) ** 2)
    st = np.maximum(stitches(np.abs(d) - .0042, v * L, .0044, .0015, .0006) * sst(bt, bt - .003, band) * sst(.06, .12, v), stitches(band - bt - .0035, u * .46, .0044, .0015, .0006)); Hh += .0004 * st
    T = tile(twill, H, W, 3, 6); T *= np.array([46, 37, 43]) * 1.12 / 255 / T.mean((0, 1)); cav = Hh - nd.gaussian_filter(Hh, (12, 12), mode=('nearest', 'wrap'))
    C = T * (1 + np.clip(cav * 220, -.35, .35))[..., None] * (1 + .10 * noise(H, W, 5, 9, 22))[..., None]; C *= (1 - .25 * np.exp(-(d / .0011) ** 2) * sst(bt, bt - .002, band))[..., None]; C = C * (1 - .3 * st[..., None]) + np.array([.28, .23, .26]) * .3 * st[..., None]
    lt = lum(T); Hh = Hh + (lt - nd.gaussian_filter(lt, 3)) * .0022
    gx = (np.roll(Hh, -1, 1) - np.roll(Hh, 1, 1)) / (2 * np.maximum(circ, .05) / W); gy = np.gradient(Hh, axis=0) / (L / H); nn = np.stack([-gx, -gy, np.ones_like(Hh)], -1); nn /= np.linalg.norm(nn, axis=-1, keepdims=True)
    return C[::-1], (nn * .5 + .5)[::-1]
# ---------------------------------------------------------------- the frill: v 0 where it is sewn, 1 at its lace edge; closes round u; thread from her gauze, edge light from her ruffle painting
def frill():
    W, H = 1024, 320; r = pic('ruffle'); g = pic('gauze'); u = np.arange(W)[None, :] / W * np.ones((H, 1)); v = np.linspace(0, 1, H)[:, None] * np.ones((1, W))
    th = tile(twill, H, W, 1, 4); th = th / th.mean((0, 1)); th = 1 + (th / np.maximum(nd.gaussian_filter(th, (6, 6, 0)), .2) - 1) * 1.6
    th = th * (1 + .16 * noise(H, W, 3, 330, 8) + .10 * noise(H, W, 40, 40, 12))[..., None]      # threads running out to the edge, and the odd thick one across
    base = np.array([62, 50, 54]) / 255 * 1.0
    gath = noise(H, W, 3, 64, 5) * .5 + noise(H, W, 2, 150, 6) * .5; gath *= sst(1.0, .1, v)
    C = base * th * (.42 + .62 * sst(0, .75, v) + .16 * gath)[..., None]
    n = 32; x = (u * n) % 1; sc = np.sqrt(np.clip(1 - (2 * x - 1) ** 2, 0, 1)); edge = .915 + .070 * sc; hem = .835      # small round scallops of lace under a rolled hem
    A = sst(edge + .008, edge - .008, v)
    roll = np.exp(-((v - hem) / .016) ** 2); C = C * (1 - .45 * roll[..., None]) + np.array([104, 90, 93]) / 255 * .45 * roll[..., None] * (.75 + .25 * th)
    lace = sst(hem + .008, hem + .024, v); hole = np.zeros((H, W)); asp = W / n / H      # holes of the lace, in units of a scallop's width
    for cx, cy, rad in [(.5, .955 - .022, .085), (.28, .905, .070), (.72, .905, .070), (.5, .885, .065), (.06, .885, .055), (.94, .885, .055)]:
        d = np.hypot(x - cx, (v - cy) / asp * 1.0 / 1.0); hole = np.maximum(hole, sst(rad * 1.25, rad * .75, d))
    A *= 1 - hole * lace; rim = sst(.030, .006, np.abs(v - edge)); C = C * (1 - .55 * (lace * rim)[..., None]) + np.array([112, 96, 100]) / 255 * .55 * (lace * rim)[..., None]
    C = C * (1 - .25 * lace[..., None] * (1 - rim[..., None])) + .25 * lace[..., None] * (1 - rim[..., None]) * np.array([84, 72, 76]) / 255
    return np.concatenate([C, A[..., None]], -1)[::-1]
def enc(a, q, lossless=False):
    im = Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)); b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6, lossless=lossless, alpha_quality=80); return b.getvalue()
if __name__ == '__main__':
    P = {}; pv = os.path.join(OUT, 'baked'); os.makedirs(pv, exist_ok=True); h, hn = horn(); c, cn = cap()
    for k, a, q in [('horn', h, 80), ('hornN', hn, 82), ('cap', c, 80), ('capN', cn, 82), ('frill', frill(), 82)]:
        b = enc(a, q); open(os.path.join(pv, k + '.webp'), 'wb').write(b); P[k] = 'data:image/webp;base64,' + base64.b64encode(b).decode(); print(k, a.shape[1], a.shape[0], len(b) // 1024, 'KB')
    os.makedirs(os.path.join(OUT, 'src'), exist_ok=True); open(os.path.join(OUT, 'src', 'pics.js'), 'w').write('window.KORE_PICS=' + json.dumps(P, separators=(',', ':')) + ';\n'); print('pics.js', os.path.getsize(os.path.join(OUT, 'src', 'pics.js')) // 1024, 'KB')
