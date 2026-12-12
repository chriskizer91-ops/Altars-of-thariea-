#!/usr/bin/env python3
"""places_map.py: Mirrormere step 2's map: the land from above as the page built it (tests/mirrormere/landmap.py, run with
ALTARS_SCRATCH=/home/claude/work/mirrormere-2/scratch), north up, with every place and its name, the camp altars' spots,
the landing and the start, any place nudged (an arrow from where Eleven Altars' search put it), and a close-up of the
landing, the lodge and its jetties. Reads tests/mirrormere/results-places.json.
    python3 -I tools/mirrormere/places_map.py OUT.png [--size 1080] [--shots]     (--shots: also where each picture was taken)"""
import json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
SCR = os.environ.get('ALTARS_SCRATCH', '/home/claude/work/mirrormere-2/scratch').rstrip('/') + '/'
F = lambda s, b=False: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if b else ''), s)
PLACE = (255, 214, 120); CAMP = (120, 230, 255); START = (255, 250, 170); NUDGE = (255, 120, 200)


def shade(L, x0, z0, x1, z1, size):
    """the land as a picture between (x0, z0) and (x1, z1), size x size (land_picture.py's colours)"""
    h, w, f, r, s, d = L['h'], L['w'], L['f'], L['r'], L['s'], L['d']; G = h.shape[0]; half = float(L['half']); cell = 2 * half / G
    gy, gx = np.gradient(h, cell); nx, nz = -gx, -gy; ny = np.ones_like(h); n = np.sqrt(nx * nx + ny * ny + nz * nz)
    lit = np.clip((nx * -0.5 + ny * 0.75 + nz * -0.45) / n, 0, 1)
    grass = np.array([0.42, 0.55, 0.28]); forest = np.array([0.16, 0.30, 0.20]); rock = np.array([0.52, 0.50, 0.50]); sand = np.array([0.72, 0.66, 0.50])
    col = grass[None, None] * (1 - f[..., None]) + forest[None, None] * f[..., None]
    col = col * (1 - r[..., None]) + rock[None, None] * r[..., None]
    col = col * (1 - s[..., None] * 0.8) + sand[None, None] * s[..., None] * 0.8
    col = col * (0.35 + 0.85 * lit[..., None]) * (0.8 + 0.3 * np.clip((h - 3) / 140, 0, 1))[..., None]
    water = h < w; depth = np.clip(w - h, 0, 12) / 12
    col = np.where(water[..., None], np.array([0.30, 0.46, 0.62])[None, None] * (1 - depth[..., None] * 0.55), col)
    col = np.where((d > 1.08)[..., None], col * 0.55 + 0.12, col)
    img = Image.fromarray((np.clip(col, 0, 1) * 255).astype(np.uint8))
    k = G / (2 * half)
    return img.crop(((x0 + half) * k, (z0 + half) * k, (x1 + half) * k, (z1 + half) * k)).resize((size, size), Image.BICUBIC)


def label(dr, x, y, text, col, fnt, dx=10, dy=-8, anchor='la'):
    dr.text((x + dx, y + dy), text, font=fnt, fill=col, stroke_width=3, stroke_fill=(0, 0, 0), anchor=anchor)


def main():
    a = sys.argv[1:]; out = a[0]; size = int(a[a.index('--size') + 1]) if '--size' in a else 1080
    L = np.load(SCR + 'land.npz'); J = json.load(open(SCR + 'land.json')); half = float(L['half'])
    R = json.load(open(os.path.join(REPO, 'tests', 'mirrormere', 'results-places.json')))
    pl = {p['name']: p for p in R['places']}; camps = R['camp_spots']['spots']; st = R['start']; land = st['from']
    # the whole crater, a little inside the frame
    X0, Z0, X1, Z1 = -560, -548, 560, 572          # (a square, 1.12 km a side, the border in its middle)
    img = shade(L, X0, Z0, X1, Z1, size); k = size / (X1 - X0); P = lambda x, z: ((x - X0) * k, (z - Z0) * k)
    dr = ImageDraw.Draw(img); fn = F(17); fb = F(18, True); fs = F(14)
    b = [P(*p) for p in J['border']]; dr.line(b + [b[0]], fill=(255, 210, 90), width=2)
    # where each place stands (a dot sized to it), its name
    short = {"The moon-watchers' lodge": None, 'The long jetties (north)': None, 'The long jetties (south)': None, 'The broken pillars': None,
             'The great altar': 'the great altar (drowned island)', 'The standing stones': 'the standing stones', "The Heron Queen's nest": "the Heron Queen's nest",
             'The Pearl Spring': 'the Pearl Spring', 'The drowned village': 'the drowned village (under water)', 'Lookout cairn 1': 'lookout cairn 1', 'Lookout cairn 2': 'lookout cairn 2', 'Lookout cairn 3': 'lookout cairn 3'}
    place_lab = {'The great altar': (12, -10, 'la'), 'The standing stones': (-12, 4, 'ra'), "The Heron Queen's nest": (-12, -22, 'ra'), 'The Pearl Spring': (12, -8, 'la'),
                 'The drowned village': (-12, -26, 'ra'), 'Lookout cairn 1': (10, -26, 'la'), 'Lookout cairn 2': (-10, -26, 'ra'), 'Lookout cairn 3': (10, -6, 'la')}
    for nm, p in pl.items():
        x, y = P(p['x'], p['z']); r = max(5, min(12, max(p['w'], p['d']) / 2 * k))
        if nm == 'The broken pillars': continue
        dr.ellipse([x - r, y - r, x + r, y + r], fill=PLACE, outline=(0, 0, 0), width=2)
        if short.get(nm): dx, dy, an = place_lab.get(nm, (10, -8, 'la')); label(dr, x, y, short[nm], PLACE, fn, dx, dy, an)
    # the landing's area: a box, named
    bx = (160, -170, 360, 30); (ax, ay), (cx, cy) = P(bx[0], bx[1]), P(bx[2], bx[3]); dr.rectangle([ax, ay, cx, cy], outline=(255, 255, 255), width=2)
    label(dr, cx, cy, 'the landing, the lodge, the jetties (close-up below)', (255, 255, 255), fs, -2, 4, 'ra')
    # the camp altars' spots
    for i, c in enumerate(camps):
        x, y = P(c['x'], c['z']); dr.polygon([(x, y - 9), (x + 9, y), (x, y + 9), (x - 9, y)], fill=CAMP, outline=(0, 0, 0))
        label(dr, x, y, 'camp %d' % (i + 1), CAMP, fs, 10, -2)
    # the start
    sx, sy = P(st['x'], st['z']); dr.ellipse([sx - 6, sy - 6, sx + 6, sy + 6], fill=START, outline=(0, 0, 0))
    dr.text((size - 60, 20), 'N', font=fb, fill=(255, 255, 255), stroke_width=3, stroke_fill=(0, 0, 0)); dr.line([(size - 50, 50), (size - 50, 100)], fill=(255, 255, 255), width=3)
    dr.polygon([(size - 58, 58), (size - 50, 44), (size - 42, 58)], fill=(255, 255, 255))
    x0, y0 = 30, size - 40; dr.line([(x0, y0), (x0 + 100 * k, y0)], fill=(255, 255, 255), width=4); dr.text((x0, y0 - 26), '100 m', font=fs, fill=(255, 255, 255), stroke_width=3, stroke_fill=(0, 0, 0))
    # the key
    ky = 18; dr.rectangle([14, 10, 330, 112], fill=(16, 12, 26))
    dr.ellipse([24, ky + 4, 36, ky + 16], fill=PLACE, outline=(0, 0, 0)); dr.text((44, ky), 'a place (full size)', font=fs, fill=(236, 228, 244)); ky += 24
    dr.polygon([(30, ky + 2), (37, ky + 9), (30, ky + 16), (23, ky + 9)], fill=CAMP, outline=(0, 0, 0)); dr.text((44, ky), "a camp altar's spot (step 3)", font=fs, fill=(236, 228, 244)); ky += 24
    dr.ellipse([24, ky + 4, 36, ky + 16], fill=START, outline=(0, 0, 0)); dr.text((44, ky), 'the start', font=fs, fill=(236, 228, 244)); ky += 24
    dr.line([(18, ky + 9), (40, ky + 9)], fill=(255, 210, 90), width=2); dr.text((44, ky), "the wind's line (the border)", font=fs, fill=(236, 228, 244))
    # ---- the close-up: the landing, the lodge and its jetties (180 m square)
    cs = size; cimg = shade(L, bx[0], bx[1], bx[2], bx[3], cs); kc = cs / (bx[2] - bx[0]); Q = lambda x, z: ((x - bx[0]) * kc, (z - bx[1]) * kc)
    cd = ImageDraw.Draw(cimg)
    lo = pl["The moon-watchers' lodge"]
    # the lodge's terrace (10.8 x 8.6 m, turned) and its jetties (2.2 m wide)
    J2 = R.get('jetty_spots') or []
    for j in J2:
        L2 = j['len']; pts = []
        for (u, v) in ((-1.1, -0.24), (1.1, -0.24), (1.1, L2), (-1.1, L2)):
            x = j['x'] + math.sin(j['yaw']) * v + math.cos(j['yaw']) * u; z = j['z'] + math.cos(j['yaw']) * v - math.sin(j['yaw']) * u; pts.append(Q(x, z))
        cd.polygon(pts, fill=(205, 175, 120), outline=(0, 0, 0))
    T = R.get('lodge_spot')
    if T:
        pts = []
        for (u, v) in ((-5.4, -4.3), (5.4, -4.3), (5.4, 4.3), (-5.4, 4.3)):
            x = T['x'] + math.cos(T['yaw']) * u + math.sin(T['yaw']) * v; z = T['z'] - math.sin(T['yaw']) * u + math.cos(T['yaw']) * v; pts.append(Q(x, z))
        cd.polygon(pts, fill=PLACE, outline=(0, 0, 0))
        fx, fz = T['x'] + math.cos(T['yaw']) * 5.4, T['z'] - math.sin(T['yaw']) * 5.4; ex, ey = Q(fx, fz); cd.ellipse([ex - 5, ey - 5, ex + 5, ey + 5], fill=(60, 40, 20))
    lx, ly = Q(lo['x'], lo['z']); label(cd, lx, ly, "the moon-watchers' lodge", PLACE, fb, -30, -60, 'ra')
    label(cd, lx, ly, '(the dark dot: its fallen end, the way in)', PLACE, fs, -30, -36, 'ra')
    for nm, (dx, dy) in (('The long jetties (north)', (-14, -34)), ('The long jetties (south)', (30, 26))):
        p = pl[nm]; j = [q for q in J2 if q['name'] == nm][0]; ex2 = j['x'] + math.sin(j['yaw']) * j['len'] * 0.6; ez2 = j['z'] + math.cos(j['yaw']) * j['len'] * 0.6
        x, y = Q(ex2, ez2); label(cd, x, y, nm.replace('The long jetties', 'jetty') + ', %d m' % j['len'], (240, 220, 170), fn, dx, dy, 'la')
    for n in R['nudges']:
        if n['what'] == 'lodge' and 'from' in n:
            (fx, fy), (tx, ty) = Q(n['from']['x'], n['from']['z']), Q(n['to']['x'], n['to']['z']); cd.line([(fx, fy), (tx, ty)], fill=NUDGE, width=4)
            cd.ellipse([fx - 7, fy - 7, fx + 7, fy + 7], outline=NUDGE, width=3); label(cd, fx, fy, 'where Eleven Altars puts it: on the bluff, 21 m up', NUDGE, fs, -12, -26, 'ra')
            label(cd, fx, fy, 'brought down %.1f m to the shore' % n['metres'], NUDGE, fs, -12, -8, 'ra')
    Lx, Ly = Q(land['x'], land['z']); cd.ellipse([Lx - 9, Ly - 9, Lx + 9, Ly + 9], outline=(255, 255, 255), width=3); label(cd, Lx, Ly, "the landing (Noi's spot)", (255, 255, 255), fn, -14, -6, 'ra')
    sx, sy = Q(st['x'], st['z']); cd.ellipse([sx - 9, sy - 9, sx + 9, sy + 9], fill=START, outline=(0, 0, 0))
    label(cd, sx, sy, 'the start: %.0f m from the landing, %.0f m up its knoll,' % (st['moved'], st['up']), START, fs, 14, 2, 'la'); label(cd, sx, sy, 'the nearest spot the arch shows from (the line: which way she faces)', START, fs, 14, 20, 'la')
    ax3, ay3 = sx + math.sin(st['yaw']) * 60, sy + math.cos(st['yaw']) * 60; cd.line([(sx, sy), (ax3, ay3)], fill=START, width=3)
    cd.text((cs - 60, 20), 'N', font=fb, fill=(255, 255, 255), stroke_width=3, stroke_fill=(0, 0, 0))
    x0, y0 = 30, cs - 40; cd.line([(x0, y0), (x0 + 20 * kc, y0)], fill=(255, 255, 255), width=4); cd.text((x0, y0 - 26), '20 m', font=fs, fill=(255, 255, 255), stroke_width=3, stroke_fill=(0, 0, 0))
    both = Image.new('RGB', (size, size + cs), (16, 12, 26)); both.paste(img, (0, 0)); both.paste(cimg, (0, size))
    both.save(out); print('wrote', out, both.size)


if __name__ == '__main__':
    main()
