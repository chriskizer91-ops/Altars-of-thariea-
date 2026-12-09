#!/usr/bin/env python3
"""make_sheet.py: Home Isle step 1's proof sheet for the phone (1080 px wide, at most 7,900 px tall) and its map pictures.
    python3 -I tools/home-isle/make_sheet.py
Reads: Coven's map pictures (where the island is), the land as the page built it (tests/home-isle/landmap.py ->
/home/claude/work/home-isle/scratch/land.npz), game/home-isle/isle_data.js (landmarks, border), the screenshots and the
results in tests/home-isle/. Writes docs/home-isle/step-1/home-isle-sheet.jpg, landmark-map.png, where-and-what.png."""
import json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from land_picture import shaded
REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
STEP1 = os.path.join(REPO, 'docs', 'home-isle', 'step-1'); SH = os.path.join(STEP1, 'screenshots')
SCR = '/home/claude/work/home-isle/scratch/'
COVEN = '/home/claude/chriskizer91-ops/coven-of-the-moon-faire/game/art/world/'
F = lambda s, b=False: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if b else ''), s)
W = 1080; BG = (18, 14, 28); GOLD = (240, 201, 122); INK = (236, 228, 244); DIM = (185, 172, 205); MAG = (255, 110, 210)
s = open(os.path.join(REPO, 'game', 'home-isle', 'isle_data.js')).read(); D = json.loads(s[s.index('{'):s.rindex('}') + 1])
L = np.load(SCR + 'land.npz'); HALF = float(L['half']); G = L['h'].shape[0]


def wrap(d, xy, text, font, fill, width):
    x, y = xy; words = text.split(' '); line = ''
    for w in words:
        t = (line + ' ' + w).strip()
        if d.textlength(t, font=font) > width and line: d.text((x, y), line, font=font, fill=fill); y += font.size + 6; line = w
        else: line = t
    if line: d.text((x, y), line, font=font, fill=fill); y += font.size + 6
    return y


def dashed(d, pts, fill, w=2, on=10, off=7):
    for (a, b) in zip(pts, pts[1:]):
        L_ = math.hypot(b[0] - a[0], b[1] - a[1]); n = max(1, int(L_ / (on + off)))
        for k in range(n):
            t0, t1 = k * (on + off) / L_, min(1, (k * (on + off) + on) / L_)
            d.line([(a[0] + (b[0] - a[0]) * t0, a[1] + (b[1] - a[1]) * t0), (a[0] + (b[0] - a[0]) * t1, a[1] + (b[1] - a[1]) * t1)], fill=fill, width=w)


def crop(x0, z0, x1, z1, px_w, img_full):
    S = img_full.size[0]; f = lambda v: (v + HALF) / (2 * HALF) * S
    c = img_full.crop((int(f(x0)), int(f(z0)), int(f(x1)), int(f(z1))))
    k = px_w / c.size[0]; c = c.resize((px_w, int(c.size[1] * k)), Image.LANCZOS)
    P = lambda x, z: ((x - x0) / (x1 - x0) * px_w, (z - z0) / (z1 - z0) * c.size[1])
    return c, P, (x1 - x0) / px_w


def scalebar(d, xy, mpp, metres, label):
    x, y = xy; L_ = metres / mpp
    d.rectangle([x - 6, y - 24, x + L_ + 6, y + 12], fill=(0, 0, 0, 160) if False else (10, 8, 20))
    d.line([(x, y), (x + L_, y)], fill=INK, width=4); d.line([(x, y - 6), (x, y + 6)], fill=INK, width=2); d.line([(x + L_, y - 6), (x + L_, y + 6)], fill=INK, width=2)
    d.text((x, y - 22), label, font=F(15), fill=INK)


def coven_map():
    h = np.asarray(Image.open(COVEN + 'aethermoor-terrain-height.png').convert('RGBA')).astype(float)
    k = np.asarray(Image.open(COVEN + 'aethermoor-terrain-kinds.png').convert('RGBA'))[:, :, 0]
    HT = ((h[:, :, 0] * 256 + h[:, :, 1]) / 10 - 100) * 10
    pal = {0: (22, 44, 96), 1: (50, 100, 190), 2: (45, 90, 180), 3: (32, 84, 48), 4: (66, 124, 58), 5: (128, 170, 92), 6: (190, 176, 110), 7: (90, 110, 80), 8: (214, 200, 150),
           9: (214, 186, 128), 10: (180, 110, 80), 11: (140, 136, 130), 12: (236, 236, 240)}
    img = np.zeros(HT.shape + (3,))
    for kk, c in pal.items(): img[k == kk] = c
    img *= (0.6 + 0.4 * np.clip(HT / 1500, 0, 1))[..., None]
    img[k == 0] = np.array(pal[0])[None] * 1.0
    return Image.fromarray(np.clip(img, 0, 255).astype(np.uint8))


def main():
    full = shaded(L, 2200)                                     # 1 px = 1 m
    e, hh, ww, ins = L['e'], L['h'], L['w'], L['i']
    # ---------------------------------------------------------------- 1. where it is on his map
    cm = coven_map(); sx = 540 / cm.size[0]; cms = cm.resize((540, int(cm.size[1] * sx)), Image.LANCZOS)
    dm = ImageDraw.Draw(cms); cx, cy = 105 * sx, 683 * sx
    dm.ellipse([cx - 13, cy - 13, cx + 13, cy + 13], outline=(255, 60, 60), width=3)
    dm.text((cx + 16, cy - 30), 'Home Isle', font=F(17, True), fill=(255, 235, 235))
    dm.text((8, 6), 'His map of Aethermoor (Coven of the Moon Faire’s)', font=F(14), fill=INK)
    isl, P, mpp = crop(-900, -620, 1100, 700, 540, full)
    di = ImageDraw.Draw(isl)
    # the test meadow's walkable oval (780 by 680 m) at the same size, laid over the valley
    mx, mz = 0, 0; pts = [P(mx + 390 * math.cos(t / 40 * 2 * math.pi), mz + 340 * math.sin(t / 40 * 2 * math.pi)) for t in range(41)]
    dashed(di, pts, GOLD, 2); di.text(P(-880, 470), 'gold dashes: the test meadow\u2019s walkable\npart (780 by 680 m), laid over the valley', font=F(14), fill=GOLD)
    scalebar(di, (330, 335), mpp, 500, '500 m'); di.text((8, 6), 'Home Isle at one third (north up)', font=F(14), fill=INK)
    sec1 = Image.new('RGB', (W, max(cms.size[1], isl.size[1]) + 10), BG); sec1.paste(cms, (0, 0)); sec1.paste(isl, (540, 0))
    # ---------------------------------------------------------------- 2. what came from where
    S = 2200; f = lambda v: int((v + HALF) / (2 * HALF) * S)
    up = lambda a: np.array(Image.fromarray(a.astype(np.float32)).resize((S, S), Image.NEAREST))
    E = up(e); land = up((hh >= ww).astype(np.float32)) > 0.5; INS = up(ins.astype(np.float32)) > 0.5
    rgb = np.asarray(full).astype(float)
    val = E < 1.0; join = (up(L['j'].astype(np.float32)) > 0.5) & ~val
    rgb[val] = rgb[val] * 0.55 + np.array([240, 201, 122]) * 0.45
    rgb[join] = rgb[join] * 0.5 + np.array([255, 110, 210]) * 0.5
    wf = Image.fromarray(rgb.astype(np.uint8))
    c2, P2, mpp2 = crop(-900, -620, 1100, 700, W, wf); d2 = ImageDraw.Draw(c2)
    bpts = [P2(x, z) for x, z in D['border']]; dashed(d2, bpts + [bpts[0]], (255, 255, 255), 2)
    scalebar(d2, (40, c2.size[1] - 30), mpp2, 200, '200 m')
    # key
    ky = 12
    for col, t in [((240, 201, 122), 'Eleven Altars’ Moonwood valley, from its own game code, at one third'), ((255, 110, 210), 'joined by Claude: the rim’s outer slope (Eleven Altars’ map edit) meeting his map'),
                   (None, 'everything else: his map of Aethermoor, at one third'), ((255, 255, 255), 'dashed: where the walk ends, 100 m out to sea')]:
        if col: d2.rectangle([12, ky + 3, 30, ky + 19], fill=col)
        else: d2.rectangle([12, ky + 3, 30, ky + 19], outline=INK, width=2)
        d2.text((38, ky), t, font=F(16), fill=INK); ky += 26
    # ---------------------------------------------------------------- 3. the landmark map (the valley at one third)
    c3, P3, mpp3 = crop(-380, -380, 380, 380, W, full); d3 = ImageDraw.Draw(c3)
    marks = [(lm['name'], lm['x'], lm['z'], 'L') for lm in D['landmarks'] if not lm['name'].startswith('Updraft')] + [(a['name'], a['x'], a['z'], 'A') for a in D['altars']]
    legend = []
    for n, (nm, x, z, kind) in enumerate(marks, 1):
        px, pz = P3(x, z); r = 13
        d3.ellipse([px - r, pz - r, px + r, pz + r], fill=(30, 20, 50) if kind == 'L' else (90, 60, 10), outline=GOLD if kind == 'A' else (190, 220, 255), width=2)
        t = str(n); d3.text((px - d3.textlength(t, font=F(14, True)) / 2, pz - 9), t, font=F(14, True), fill=(255, 255, 255)); legend.append((n, nm, kind))
    for lm in D['landmarks']:
        if lm['name'].startswith('Updraft'): px, pz = P3(lm['x'], lm['z']); d3.ellipse([px - 5, pz - 5, px + 5, pz + 5], outline=(150, 230, 255), width=2)
    sx_, sz_ = P3(D['spawn']['x'], D['spawn']['z']); d3.polygon([(sx_, sz_ - 16), (sx_ - 11, sz_ + 8), (sx_ + 11, sz_ + 8)], fill=(255, 80, 80), outline=(255, 255, 255))
    d3.text((sx_ + 14, sz_ - 4), 'start', font=F(16, True), fill=(255, 255, 255))
    scalebar(d3, (40, c3.size[1] - 30), mpp3, 100, '100 m'); d3.text((W - 70, 10), 'N ↑', font=F(20, True), fill=INK)
    c3.save(os.path.join(STEP1, 'landmark-map.png'))
    leg = Image.new('RGB', (W, 30 + 24 * math.ceil(len(legend) / 2)), BG); dl = ImageDraw.Draw(leg)
    for i, (n, nm, kind) in enumerate(legend):
        x = 20 + (i % 2) * 530; y = 6 + (i // 2) * 24
        dl.text((x, y), '%2d  %s' % (n, nm), font=F(15, kind == 'A'), fill=GOLD if kind == 'A' else (200, 225, 255))
    dl.text((20, leg.size[1] - 22), 'blue rings: landmarks (step 2 builds them) · gold: the eleven little altars · small rings: updraft wells', font=F(14), fill=DIM)
    # ---------------------------------------------------------------- 4. the views
    def tile(name, w, h=None):
        im = Image.open(os.path.join(SH, name)).convert('RGB'); k = w / im.size[0]; return im.resize((w, int(im.size[1] * k) if h is None else h), Image.LANCZOS)
    views = [('01-start.jpg', 'The start: Eleven Altars’ own, by the Moon Circle Altar'), ('02-valley-floor.jpg', 'The valley floor, looking to the lake'),
             ('03-woods.jpg', 'The woods: Look A birches, Eleven Altars’ glowcaps'), ('04-rim-from-below.jpg', 'The rim from below (east side)'),
             ('05-valley-from-rim.jpg', 'The valley from the rim (south crest, 54 m up)'), ('06-coast-cliffs.jpg', 'From the north crest: sea cliffs and the sea'),
             ('07-beach.jpg', 'The south-east shore and the open sea'), ('07b-north-shore.jpg', 'The north shore, under the rim'),
             ('08-gliding.jpg', 'Gliding over the valley (after a Moonleap)'), ('10-talk.jpg', 'Talk: side-on, Kore’s veil half see-through'),
             ('09a-before-gust.jpg', 'Wind: before a gust'), ('09b-gust-passing.jpg', 'A gust passing: a small lean in a still (?gust=demo)')]
    rows = []
    for i in range(0, len(views), 2):
        r = Image.new('RGB', (W, 300 + 40), BG); dr = ImageDraw.Draw(r)
        for j, (fn, cap) in enumerate(views[i:i + 2]):
            t = tile(fn, 534, 300); r.paste(t, (4 + j * 542, 0)); dr.text((10 + j * 542, 306), cap, font=F(15), fill=INK)
        rows.append(r)
    ph = Image.new('RGB', (W, 600), BG); dp = ImageDraw.Draw(ph)
    a = tile('11-phone-upright.jpg', 258); ph.paste(a.crop((0, 0, 258, 558)), (10, 0)); dp.text((14, 566), 'Phone, upright', font=F(15), fill=INK)
    b = tile('13-start-screen.jpg', 258); ph.paste(b.crop((0, 0, 258, 558)), (290, 0)); dp.text((294, 566), 'Start: Smooth 30 / Up to 60', font=F(15), fill=INK)
    c = tile('14-panel-frame-cap.jpg', 314); ph.paste(c.crop((0, 0, 314, 558)), (570, 0)); dp.text((574, 566), 'Test panel: the frame cap switch', font=F(15), fill=INK)
    side = tile('12-phone-sideways.jpg', W - 8); sdr = Image.new('RGB', (W, side.size[1] + 40), BG); sdr.paste(side, (4, 0)); ImageDraw.Draw(sdr).text((10, side.size[1] + 6), 'Phone, sideways (the screen: numbers, Io, Talk, Dash, Jump; the left thumb moves)', font=F(15), fill=INK)
    # ---------------------------------------------------------------- 5. the numbers
    M = json.load(open(os.path.join(REPO, 'tests', 'home-isle', 'results-measure.json')))
    C = json.load(open(os.path.join(REPO, 'tests', 'home-isle', 'results-checks.json')))
    mm = lambda v: '%.2f M' % (v / 1e6)
    tab = [('', 'Meadow, Phone', 'Isle, Phone', 'Meadow, Laptop', 'Isle, Laptop'),
           ('Start view', '1.69 M', mm(M['phone']['start']['tris']), '2.11 M', mm(M['laptop']['start']['tris'])),
           ('Average of 120 views', '1.80 M', mm(M['phone']['mean']), '2.51 M', mm(M['laptop']['mean'])),
           ('Heaviest view', '2.05 M', mm(M['phone']['heaviest'][0]['tris']), '2.92 M', mm(M['laptop']['heaviest'][0]['tris'])),
           ('From the air', '0.95 M', mm(M['phone']['air']['tris']), '1.26 M', mm(M['laptop']['air']['tris'])),
           ('Draw calls, average', '173', str(M['phone']['calls_mean']), '191', str(M['laptop']['calls_mean'])),
           ('Page size', '20.8 MB', '%.1f MB' % (os.path.getsize(os.path.join(REPO, 'build', 'home-isle.html')) / 1e6), '', '')]
    nh = 50 + 34 * len(tab) + 330
    num = Image.new('RGB', (W, nh), BG); dn = ImageDraw.Draw(num)
    dn.text((20, 8), 'The numbers (triangles a frame, the meadow’s own 120-view method, window 640 x 400)', font=F(18, True), fill=GOLD)
    for i, row in enumerate(tab):
        y = 46 + i * 34
        for j, cell in enumerate(row):
            x = 20 + (0 if j == 0 else 250 + (j - 1) * 200)
            dn.text((x, y), cell, font=F(17, i == 0 or j in (2, 4)), fill=INK if j in (0, 2, 4) or i == 0 else DIM)
    y = 50 + 34 * len(tab) + 6
    loop = C['valley_loop']; secs = sum(r['seconds'] for r in loop)
    lines = [
        'Island (his map, one third): about 1.7 km east to west, 0.96 km north to south; land 0.85 km². Walkable (to the current, out at sea): 1.45 km².',
        'The Moonwood: 647 m across its rim (flat side to flat side), crest 53 to 100 m up; valley floor about 4 to 9 m; lake at 3 m, sea at 2 m.',
        'Running a loop of the valley (8 points, 190 m out): %d s. Start to the south-east beach, over the rim: %.0f s. A Moonleap off the south crest glides %d m.' % (secs, C['to_coast']['seconds'], C['glide_off_rim']['glided_m']),
        'Thinking a frame on this machine (Phone setting, test panel): 7.4 ms standing, 13.4 ms gliding (the meadow: about 6 to 7 standing).',
        'Smooth 30, checked by counting frames on made-up 60, 90 and 120-a-second screens: exactly 30 a second, every one 33.3 ms apart.',
        'Checks: valley loop, coast, the sea holds (swim and glide), jump, Moonleap, glide, Talk, swap, panel test, frame cap: all passed, 0 page errors.',
        'Not checkable here (no graphics card, about 1 frame a second): real frame rates, motion, touch. Those are for the Pixel 7a and the MSI.']
    for t in lines: y = wrap(dn, (20, y), t, F(15), INK, W - 40) + 2
    num = num.crop((0, 0, W, y + 14))
    # ---------------------------------------------------------------- assemble
    def head(text, sub=None):
        h = Image.new('RGB', (W, 70 if sub else 46), BG); d = ImageDraw.Draw(h); d.text((20, 10), text, font=F(24, True), fill=GOLD)
        if sub: d.text((20, 42), sub, font=F(15), fill=DIM)
        return h
    parts = [head('Home Isle, step 1: the island to walk', 'Altars of Thariea · Dec 8, 2026 · build/home-isle.html (one file, works offline)'),
             head('Where it is', 'Atlas spot 420, 2732 off the south-west coast (Eleven Altars’ regions list). Right: at one third, beside the meadow.'), sec1,
             head('What came from where', 'Gold: Eleven Altars’ valley. Pink: the join (Claude’s). The rest: his map.'), c2,
             head('The landmarks’ spots (kept clear and level; built in step 2)', 'The Moonwood at one third, north up. Nothing is built on them yet.'), c3, leg,
             head('In the page')] + rows + [ph, sdr, num]
    Ht = sum(p.size[1] for p in parts); print('sheet height', Ht)
    sheet = Image.new('RGB', (W, Ht), BG); y = 0
    for p in parts: sheet.paste(p, (0, y)); y += p.size[1]
    if Ht > 7900: sheet = sheet.resize((W, 7900), Image.LANCZOS); print('squeezed to 7900')
    sheet.save(os.path.join(STEP1, 'home-isle-sheet.jpg'), quality=86)
    # the two map pictures also on their own
    c2.save(os.path.join(STEP1, 'what-came-from-where.png')); sec1.save(os.path.join(STEP1, 'where-on-his-map.png'))
    print('saved', os.path.join(STEP1, 'home-isle-sheet.jpg'), os.path.getsize(os.path.join(STEP1, 'home-isle-sheet.jpg')) // 1024, 'KB')


if __name__ == '__main__':
    main()
