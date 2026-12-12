#!/usr/bin/env python3
"""make_sheet.py: Mirrormere step 1's proof sheet for the phone (1080 px wide) and its map pictures.
    python3 -I tools/mirrormere/make_sheet.py
Reads: Coven's map pictures (where Mirrormere is), the land as the page built it (tests/mirrormere/landmap.py ->
/home/claude/work/mirrormere-1/scratch/land.npz), the screenshots and the results in tests/mirrormere/, and Home Isle's
step-1 numbers (docs/home-isle/step-1/REPORT.md). Writes docs/mirrormere/step-1/mirrormere-sheet.jpg, where-on-his-map.png,
land-map.png. Made from Home Isle's tools/home-isle/make_sheet.py."""
import json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from land_picture import picture
REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
STEP = os.path.join(REPO, 'docs', 'mirrormere', 'step-1'); SH = os.path.join(STEP, 'screenshots')
COVEN = '/home/claude/chriskizer91-ops/coven-of-the-moon-faire/game/art/world/'
F = lambda s, b=False: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if b else ''), s)
W = 1080; BG = (18, 14, 28); GOLD = (240, 201, 122); INK = (236, 228, 244); DIM = (185, 172, 205)


def wrap(d, xy, text, font, fill, width):
    x, y = xy; line = ''
    for w in text.split(' '):
        t = (line + ' ' + w).strip()
        if d.textlength(t, font=font) > width and line: d.text((x, y), line, font=font, fill=fill); y += font.size + 6; line = w
        else: line = t
    if line: d.text((x, y), line, font=font, fill=fill); y += font.size + 6
    return y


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


def head(text, sub=None):
    h = Image.new('RGB', (W, 74 if sub else 50), BG); d = ImageDraw.Draw(h); d.text((20, 12), text, font=F(24, True), fill=GOLD)
    if sub: d.text((20, 46), sub, font=F(15), fill=DIM)
    return h


def main():
    # ---------------------------------------------------------------- 1. where it is on his map
    cm = coven_map()
    # the south-west of his map, where both lands are (picture pixels 0 to 520 across, 470 to 790 down)
    X0, Y0, X1, Y1 = 0, 470, 520, 790; k = 540 / (X1 - X0)
    whole = cm.crop((X0, Y0, X1, Y1)).resize((540, int((Y1 - Y0) * k)), Image.LANCZOS); dw = ImageDraw.Draw(whole)
    for name, (ax, ay), col in (('Mirrormere', (1384, 2480), (255, 70, 70)), ('Home Isle', (420, 2732), (255, 220, 120))):
        cx, cy = (ax / 4 - X0) * k, (ay / 4 - Y0) * k; dw.ellipse([cx - 14, cy - 14, cx + 14, cy + 14], outline=col, width=3)
        dw.text((cx + 17, cy - 28), name, font=F(17, True), fill=col, stroke_width=2, stroke_fill=(0, 0, 0))
    dw.text((8, 6), 'His map of Aethermoor (Coven’s), the south-west', font=F(14), fill=INK, stroke_width=2, stroke_fill=(0, 0, 0))
    full = cm.resize((540, int(cm.size[1] * 540 / cm.size[0])), Image.LANCZOS).resize((180, int(cm.size[1] * 180 / cm.size[0])), Image.LANCZOS)
    dfu = ImageDraw.Draw(full); kk = 180 / cm.size[0]; dfu.rectangle([X0 * kk, Y0 * kk, X1 * kk, Y1 * kk], outline=(255, 255, 255), width=1)
    # close up: Eleven Altars' cut (3.68 km at true size = 92 picture pixels), from the same map picture
    cx, cy, r = 1384 / 4, 2480 / 4, 92 / 2 + 30
    close = cm.crop((int(cx - r), int(cy - r), int(cx + r), int(cy + r))).resize((540, 540), Image.NEAREST); dc = ImageDraw.Draw(close)
    s = 540 / (2 * r); dc.rectangle([(30) * s, (30) * s, (30 + 92) * s, (30 + 92) * s], outline=(255, 70, 70), width=3)
    dc.text((8, 6), 'Close up: the square Eleven Altars cut (3.68 km)', font=F(14), fill=INK, stroke_width=2, stroke_fill=(0, 0, 0))
    dc.text((8, 514), 'Here it is built at one third: 1.23 km', font=F(14), fill=INK, stroke_width=2, stroke_fill=(0, 0, 0))
    sec1 = Image.new('RGB', (W, 540), BG); sec1.paste(whole, (0, 0)); sec1.paste(close, (540, 0))
    sec1.paste(full, (10, whole.size[1] + 10)); ds = ImageDraw.Draw(sec1)
    wrap(ds, (200, whole.size[1] + 12), 'Left, small: his whole map; the white box is the part shown above. Mirrormere is on the mainland, about 10 km east-north-east of Home Isle on his map (true size).', F(14), DIM, 330)
    sec1.save(os.path.join(STEP, 'where-on-his-map.png'))
    # ---------------------------------------------------------------- 2. the land as built, with the views marked
    spots = json.load(open(os.path.join(SH, 'spots.json')))
    nums = {n: n.split('-')[0] for n in spots}
    groups = {}
    for n, (x, z) in sorted(spots.items()):
        if n[:2] in ('14', '15', '16'): continue
        key = (round(x / 12), round(z / 12)); groups.setdefault(key, [x, z, []])[2].append(nums[n])
    land = picture(1080, [[', '.join(g[2]), g[0], g[1]] for g in groups.values()])
    land.save(os.path.join(STEP, 'land-map.png'))
    # ---------------------------------------------------------------- 3. the views
    def tile(name, w, h=None):
        im = Image.open(os.path.join(SH, name)).convert('RGB'); kk = w / im.size[0]; return im.resize((w, int(im.size[1] * kk) if h is None else h), Image.LANCZOS)
    phone = [('01-start.jpg', '1. The start: where Noi’s ship sets down (sites.js "landing"), looking along the open water'),
             ('02-lake-from-shore.jpg', '2. The lake from the shore, toward the drowned island'),
             ('03-island.jpg', '3. Standing on the drowned island: knee-deep, in the middle of the lake'),
             ('04-rim-from-below.jpg', '4. The crater wall from below, swimming in the north arm'),
             ('05-from-the-rim.jpg', '5. From the north-west rim, 114 m above the lake'),
             ('06-swimming.jpg', '6. Swimming (Kore behind, at the right edge)'),
             ('07-gliding.jpg', '7. Gliding over the lake toward the island'),
             ('08-pines.jpg', '8. The pines up close (Look A firs, Eleven Altars’ glowcaps)'),
             ('09-wind-at-border.jpg', '9. The wind at the border: gliding out over the north ridge, held back')]
    rows = []
    for i in range(0, len(phone), 3):
        r = Image.new('RGB', (W, 782 + 70), BG); dr = ImageDraw.Draw(r)
        for j, (fn, cap) in enumerate(phone[i:i + 3]):
            t = tile(fn, 352); r.paste(t, (4 + j * 358, 0)); wrap(dr, (8 + j * 358, 788), cap, F(14), INK, 340)
        rows.append(r)
    lap = [('11-laptop-start.jpg', '11. Laptop setting: the start'), ('12-laptop-lake-from-rim.jpg', '12. Laptop: the lake from the north-west rim'),
           ('13-laptop-far-land.jpg', '13. Laptop: high over the north ridge, the far land beyond (his map, Eleven Altars’ far land)'), ('10-laptop-talk.jpg', '10. Talk (pictured on the Laptop setting: see the report)')]
    for i in range(0, len(lap), 2):
        r = Image.new('RGB', (W, 300 + 52), BG); dr = ImageDraw.Draw(r)
        for j, (fn, cap) in enumerate(lap[i:i + 2]):
            t = tile(fn, 534, 300); r.paste(t, (4 + j * 542, 0)); wrap(dr, (10 + j * 542, 306), cap, F(14), INK, 520)
        rows.append(r)
    ph = Image.new('RGB', (W, 600), BG); dp = ImageDraw.Draw(ph)
    a = tile('14-start-screen.jpg', 258); ph.paste(a.crop((0, 0, 258, 558)), (10, 0)); dp.text((14, 566), 'Start screen (Phone)', font=F(15), fill=INK)
    b = tile('15-panel-frame-cap.jpg', 314); ph.paste(b.crop((0, 0, 314, 558)), (290, 0)); dp.text((294, 566), 'Test panel: frame cap', font=F(15), fill=INK)
    c = tile('16-panel-results.jpg', 314); ph.paste(c.crop((0, 0, 314, 558)), (630, 0)); dp.text((634, 566), 'Test panel: its results', font=F(15), fill=INK)
    rows.append(ph)
    # ---------------------------------------------------------------- 4. the numbers
    M = json.load(open(os.path.join(REPO, 'tests', 'mirrormere', 'results-measure.json')))
    C = json.load(open(os.path.join(REPO, 'tests', 'mirrormere', 'results-checks.json')))
    mm = lambda v: '%.2f M' % (v / 1e6)
    tab = [('', 'Home Isle, Phone', 'Mirrormere, Phone', 'Home Isle, Laptop', 'Mirrormere, Laptop'),
           ('Start view', '1.79 M', mm(M['phone']['start']['tris']), '2.51 M', mm(M['laptop']['start']['tris'])),
           ('Average, 120 views', '1.74 M', mm(M['phone']['mean']), '2.24 M', mm(M['laptop']['mean'])),
           ('Heaviest view', '1.91 M', mm(M['phone']['heaviest'][0]['tris']), '2.72 M', mm(M['laptop']['heaviest'][0]['tris'])),
           ('From the air', '1.03 M', mm(M['phone']['air']['tris']), '1.55 M', mm(M['laptop']['air']['tris'])),
           ('Draw calls, average', '171', str(M['phone']['calls_mean']), '187', str(M['laptop']['calls_mean'])),
           ('Page size', '9.5 MB', '%.1f MB' % (os.path.getsize(os.path.join(REPO, 'build', 'mirrormere.html')) / 1e6), '', ''),
           ('Load time (this machine)', '11.8 s', '%.1f s' % M['phone']['load_s'], '12.5 s', '%.1f s' % M['laptop']['load_s'])]
    num = Image.new('RGB', (W, 1400), BG); dn = ImageDraw.Draw(num)
    dn.text((20, 8), 'The numbers (triangles a frame; Home Isle step 1’s 120-view way, window 640 x 400)', font=F(18, True), fill=GOLD)
    for i, row in enumerate(tab):
        y = 44 + i * 32
        for j, cell in enumerate(row):
            x = 20 + (0 if j == 0 else 250 + (j - 1) * 205)
            dn.text((x, y), cell, font=F(16, i == 0 or j in (2, 4)), fill=INK if j in (0, 2, 4) or i == 0 else DIM)
    y = 48 + 32 * len(tab) + 8
    I = C['to_the_island']; RL = C['round_the_lake']; G = C['glide_off_rim']; JL = C['jump_moonleap_glide']
    lines = [
        'The heaviest Phone view is %.2f million triangles, under the aim of 2.1 million (on the west rim, looking across the crater). The two witches are 1.03 million of every view.' % (M['phone']['heaviest'][0]['tris'] / 1e6),
        'Sizes at one third: the crater (inside the wind’s line) 1.06 km west to east, 0.82 km north to south, 0.58 km². The lake about 600 by 400 m, 0.15 km² of water. The ridge stands 51 to 150 m above the lake (middle 109 m). Home Isle’s Moonwood is 647 m across its rim.',
        'Times, at a run: round the lake on its outer shore %d s (about %.0f minutes, %d m). From the start to the drowned island %.0f s (%.0f s of it swimming; %d m in a straight line). A Moonleap from the start glides %d m. Off the north-west rim (114 m up) a glide crosses the whole crater: %d m in %.0f s.' % (RL['seconds'], RL['seconds'] / 60, RL['metres_point_to_point'], I['seconds'], I['swimSeconds'], I['straight_line_m'], JL['moonleap']['glided_m'], G['glided_m'], G['air_seconds']),
        'In the water: walking in, she wades from %d m out and stops where it is 0.9 m deep (Eleven Altars’ rule, as on Home Isle); a jump carries her in and she swims. On the drowned island she stands knee-deep (%.2f m of water).' % (C['into_the_lake_walking_only']['firstWade']['m'], C['standing_on_the_island']['water_depth_m']),
        'The border: on foot the wind holds her %.0f m inside it; gliding at it she gets no nearer than %.0f m.' % (C['border_on_foot']['closest_m_inside_border'], C['border_gliding']['closest_m_inside_border']),
        'Thinking a frame on this machine (Phone setting, test panel): 6.4 ms standing, 7.0 ms gliding (Home Isle step 1: 7.4 and 13.4 on its machine).',
        'Checks: page, start, wading and swimming, the island, round the lake, the border on foot and in the air, jump, Moonleap, glide, Talk, swap, frame cap, the test panel, the 120-view measure: all passed, 0 page errors, 0 requests to the internet. Home Isle’s page is unchanged, byte for byte.',
        'Not checked: anything on a real phone or laptop (this machine has no graphics card: about 1 to 5 frames a second). Real frame rates, motion and touch are for the Pixel 7a and the MSI.']
    for t in lines: y = wrap(dn, (20, y), t, F(15), INK, W - 40) + 4
    num = num.crop((0, 0, W, y + 14))
    # ---------------------------------------------------------------- assemble
    parts = [head('Mirrormere, step 1: the land to walk', 'Altars of Thariea · Dec 11, 2026 · build/mirrormere.html (one file, works offline)'),
             head('Where it is', 'On the mainland at atlas 1384, 2480 (Eleven Altars’ cut). Home Isle is off the south-west coast.'), sec1,
             head('The land as built (north up)', 'Gold: where the wind turns her back. Numbers: where each picture below was taken.'), land,
             head('In the page', 'Phone setting (412 x 915, touch) unless it says Laptop')] + rows + [num]
    Ht = sum(p.size[1] for p in parts); print('sheet height', Ht)
    sheet = Image.new('RGB', (W, Ht), BG); y = 0
    for p in parts: sheet.paste(p, (0, y)); y += p.size[1]
    sheet.save(os.path.join(STEP, 'mirrormere-sheet.jpg'), quality=86)
    print('saved', os.path.join(STEP, 'mirrormere-sheet.jpg'), os.path.getsize(os.path.join(STEP, 'mirrormere-sheet.jpg')) // 1024, 'KB')


if __name__ == '__main__':
    main()
