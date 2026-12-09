#!/usr/bin/env python3
"""make_sheet2.py: Home Isle step 2's proof sheet for the phone (1080 px wide, at most 7,900 px tall) and its maps.
    python3 -I tools/home-isle/make_sheet2.py
Reads: the land as the page built it (tests/home-isle/landmap.py -> $ALTARS_SCRATCH/land.npz), the landmarks' places,
sizes and test results (tests/home-isle/results-landmarks.json), the numbers (results-measure.json for step 1,
results-measure-step2.json, results-panel.json, results-panel-step2.json) and the pictures in docs/home-isle/step-2/
screenshots/. Writes docs/home-isle/step-2/home-isle-2-sheet.jpg, landmark-map.png, sky-garden-route.png and
gear-find-spots.png."""
import json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from land_picture import shaded
REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
OUTD = os.path.join(REPO, 'docs', 'home-isle', 'step-2'); SH = os.path.join(OUTD, 'screenshots'); T = os.path.join(REPO, 'tests', 'home-isle')
SCR = os.environ.get('ALTARS_SCRATCH', '/home/claude/work/home-isle-2/scratch/')
F = lambda s, b=False: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if b else ''), s)
W = 1080; BG = (18, 14, 28); GOLD = (240, 201, 122); INK = (236, 228, 244); DIM = (185, 172, 205); MAG = (255, 110, 210); SKY = (140, 200, 255); GRN = (150, 230, 150)
L = np.load(SCR + 'land.npz'); HALF = float(L['half'])
R = json.load(open(os.path.join(T, 'results-landmarks.json')))
S1 = json.load(open(os.path.join(T, 'results-measure.json'))); S2 = json.load(open(os.path.join(T, 'results-measure-step2.json')))
P1 = json.load(open(os.path.join(T, 'results-panel.json'))); P2 = json.load(open(os.path.join(T, 'results-panel-step2.json')))
SUM = {s['name']: s for s in R['summary']}
FULL = shaded(L, 2200 * 3)          # 3 px a metre over the whole frame, cropped below


def crop(x0, z0, x1, z1, px_w):
    S = FULL.size[0]; f = lambda v: (v + HALF) / (2 * HALF) * S
    c = FULL.crop((int(f(x0)), int(f(z0)), int(f(x1)), int(f(z1))))
    k = px_w / c.size[0]; c = c.resize((px_w, int(round(c.size[1] * k))), Image.LANCZOS)
    P = lambda x, z: ((x - x0) / (x1 - x0) * px_w, (z - z0) / (z1 - z0) * c.size[1])
    return c.convert('RGB'), P, (x1 - x0) / px_w


def wrap(d, xy, text, font, fill, width, gap=6):
    x, y = xy; line = ''
    for w in text.split(' '):
        t = (line + ' ' + w).strip()
        if d.textlength(t, font=font) > width and line: d.text((x, y), line, font=font, fill=fill); y += font.size + gap; line = w
        else: line = t
    if line: d.text((x, y), line, font=font, fill=fill); y += font.size + gap
    return y


def dot(d, xy, label, fill=GOLD, r=17, ink=(20, 14, 30), font=None):
    x, y = xy; d.ellipse([x - r, y - r, x + r, y + r], fill=fill, outline=(255, 255, 255), width=2)
    f = font or F(17 if len(label) < 3 else 14, True); d.text((x, y), label, font=f, fill=ink, anchor='mm')


def scalebar(d, xy, mpp, metres):
    x, y = xy; L_ = metres / mpp
    d.rectangle([x - 8, y - 30, x + L_ + 8, y + 12], fill=(10, 8, 20))
    d.line([(x, y), (x + L_, y)], fill=INK, width=4); d.line([(x, y - 7), (x, y + 7)], fill=INK, width=2); d.line([(x + L_, y - 7), (x + L_, y + 7)], fill=INK, width=2)
    d.text((x, y - 28), '%d m' % metres, font=F(18), fill=INK)


def north(d, xy): d.text(xy, 'N ↑', font=F(26, True), fill=INK)


def panel(h): return Image.new('RGB', (W, h), BG)


def head(text, sub=None):
    h = 78 + (34 if sub else 0); im = panel(h); d = ImageDraw.Draw(im)
    d.text((32, 22), text, font=F(36, True), fill=GOLD)
    if sub: d.text((32, 70), sub, font=F(22), fill=DIM)
    return im


# ---------------------------------------------------------------- 1. the landmark map, with sizes
MARKS = [  # number, name in the page, what to say (its size here; Eleven Altars' is the same unless said)
    ('1', 'Moonstair', 'Moonstair: a 34 m tower with its stair, 14 m across'),
    ('2', 'Windneedle', 'Windneedle: a 64 m spire (75 m to its crystal), 14 m across'),
    ('3', None, 'Updraft wells (4): 5.8 m across. Two at the Windneedle, one at the Moonstair, one for the Sky Garden'),
    ('4', 'The Drift 3', 'The Drift: five floating islands, 17 to 22 m across, from 32 to 72 m over the ground'),
    ('5', 'Sky Garden', 'Sky Garden: 45 m across, floating 84 m over the Moonstair’s foot'),
    ('6', 'Hidden Library', 'Hidden Library: a cave 28 m across behind the 9 m falls; its rock roof about 7 m over the floor (Eleven Altars: about 29 m; see the report)'),
    ('7', 'Elderhollow', 'Elderhollow: a hollow tree, 34 m to its crown deck (50 m to the treetop), 38 m across'),
    ('8', 'Thimble Cottage', 'Thimble Cottage: 7 x 6 m, 9.4 m to its chimney top; garden 16 x 13 m'),
    ('9', 'Wellstair', 'Wellstair: a well 12 m across and 12 m deep, with its stone ring 21 m across'),
    ('10', 'Starfall Observatory', 'Starfall Observatory: 15 m round inside its wall, 26 m with its fallen stones, 11.6 m tall'),
    ('11', 'Lantern Mesa beacon', 'Lantern Mesa beacon: 7.6 m tall, on the mesa’s top'),
]
ALTAR_LETTERS = 'abcdefghijk'


def landmark_map():
    x0, z0, x1, z1 = -345, -345, 345, 345
    im, P, mpp = crop(x0, z0, x1, z1, W); d = ImageDraw.Draw(im)
    # nudges: a thin line from the one-third spot to where it stands
    for n in R['nudges']:
        a, b = P(*n['from']), P(*n['to']); d.line([a, b], fill=MAG, width=3); d.ellipse([a[0] - 5, a[1] - 5, a[0] + 5, a[1] + 5], outline=MAG, width=2)
    for w in R['wells']: x, y = P(w['x'], w['z']); d.ellipse([x - 7, y - 7, x + 7, y + 7], fill=SKY, outline=(255, 255, 255), width=1)
    for s in R['summary']:
        if s['name'].startswith('The Drift') or s['name'] == 'Sky Garden':
            x, y = P(s['x'], s['z']); r = (s['w'] / 2) / mpp; d.ellipse([x - r, y - r, x + r, y + r], outline=(230, 220, 255), width=2)
    for num, nm, _ in MARKS:
        if not nm: continue
        s = SUM[nm]; dot(d, P(s['x'], s['z']), num)
    x, y = P(R['wells'][3]['x'], R['wells'][3]['z']); dot(d, (x + 22, y - 18), '3', fill=SKY, r=14)
    for i, a in enumerate([s for s in R['summary'] if s['name'].endswith('Altar')]):
        dot(d, P(a['x'], a['z']), ALTAR_LETTERS[i], fill=(250, 180, 220), r=13, font=F(16, True))
    st = R['start']; sx, sy = P(st['x'], st['z']); d.polygon([(sx, sy - 12), (sx - 10, sy + 8), (sx + 10, sy + 8)], fill=(255, 90, 90)); d.text((sx + 14, sy - 6), 'start', font=F(20, True), fill=INK)
    scalebar(d, (36, im.size[1] - 34), mpp, 100); north(d, (W - 80, 20))
    im.save(os.path.join(OUTD, 'landmark-map.png'))
    # the key
    alt = [s for s in R['summary'] if s['name'].endswith('Altar')]
    key = panel(1000); d = ImageDraw.Draw(key); y = 18
    for num, nm, txt in MARKS: dot(d, (46, y + 14), num, fill=SKY if num == '3' else GOLD, r=15); y = wrap(d, (76, y), txt, F(22), INK, W - 100, 4) + 6
    dot(d, (46, y + 14), 'a', fill=(250, 180, 220), r=13, font=F(16, True)); y = wrap(d, (76, y), 'a to k: the eleven little altars (named with their pictures below), each 6.6 to 8.9 m across with its stones, 3.2 to 4.8 m tall', F(22), INK, W - 100, 4) + 6
    y = wrap(d, (32, y), 'Pink lines: a landmark moved from its one-third spot so it fits at full size (each listed in the report). Pale rings: the floating islands, seen from above. Blue: the updraft wells.', F(20), DIM, W - 64)
    return [head('1. Where the landmarks stand', 'The Moonwood from above, north up. Every landmark is full size.'), im, key.crop((0, 0, W, y + 14))]


# ---------------------------------------------------------------- 2. the pictures
BIG = [('01-moonstair', 'Moonstair (34 m)'), ('02-windneedle', 'Windneedle (64 m), two wells'), ('03-drift-from-below', 'The Drift beside the Moonstair'),
       ('04-sky-garden', 'On the Sky Garden, 90 m up'), ('05-hidden-library-falls', 'The falls (9 m wide)'), ('06-hidden-library-inside', 'Inside the Hidden Library'),
       ('07-elderhollow', 'Elderhollow (34 m to its deck)'), ('09-wellstair', 'Wellstair (12 m deep)')]
SMALL = [('16-moonstair-top', 'On the Moonstair\u2019s top'), ('15-updraft-ride', 'Riding a well\u2019s wind'), ('08-thimble-cottage', 'Thimble Cottage'),
         ('10-wellstair-floor', 'The Wellstair\u2019s floor'), ('11-starfall-observatory', 'Starfall Observatory'), ('12-lantern-mesa-beacon', 'Lantern Mesa beacon')]


def grid(items, n, w, h, font):
    out = []
    for i in range(0, len(items), n):
        row = panel(h + font + 14); d = ImageDraw.Draw(row)
        for j, (f, cap) in enumerate(items[i:i + n]):
            im = Image.open(os.path.join(SH, f + '.jpg')).convert('RGB'); sw, sh_ = im.size; k = max(w / sw, h / sh_)
            im = im.resize((int(sw * k + 0.5), int(sh_ * k + 0.5)), Image.LANCZOS); cx, cy = (im.size[0] - w) // 2, (im.size[1] - h) // 2; im = im.crop((cx, cy, cx + w, cy + h))
            x = (W - n * w - (n - 1) * 4) // 2 + j * (w + 4); row.paste(im, (x, 0)); d.text((x + 6, h + 5), cap, font=F(font), fill=INK)
        out.append(row)
    return out


def pictures():
    out = [head('2. Each landmark, a witch beside it', 'Laptop setting. The witches are 1.7 m tall.')]
    out += grid(BIG, 2, 536, 250, 22) + grid(SMALL, 3, 356, 180, 19)
    alt = [('20-altar-%02d' % (i + 1), ALTAR_LETTERS[i] + '  ' + n.replace(' Altar', '')) for i, n in enumerate(['Moon Circle Altar', 'Rootcradle Altar', 'Hollow Stump Altar', 'Glowcap Altar', 'Thornroot Altar', 'Borrowed Flame Altar', 'Briar Bell Altar', 'Glasswater Altar', "Weaver's Altar", 'Star Orrery Altar', 'Alderroot Altar'])]
    hd = panel(44); ImageDraw.Draw(hd).text((32, 8), 'The eleven little altars, asleep (step 3 lights and builds them)', font=F(22, True), fill=GOLD)
    return out + [hd] + grid(alt, 4, 266, 132, 17)


# ---------------------------------------------------------------- 3. up to the Sky Garden
def route():
    x0, z0, x1, z1 = -30, 28, 150, 182
    im, P, mpp = crop(x0, z0, x1, z1, W); d = ImageDraw.Draw(im)
    st, wg = R['start'], [w for w in R['wells'] if w['of'] == 'garden'][0],
    g = SUM['Sky Garden']; ms = SUM['Moonstair']; wm = [w for w in R['wells'] if w['of'] == 'moonstair'][0]
    gx, gy = P(g['x'], g['z']); r = 22 / mpp; d.ellipse([gx - r, gy - r, gx + r, gy + r], outline=(230, 220, 255), width=4)
    for s in R['summary']:
        if s['name'].startswith('The Drift'): x, y = P(s['x'], s['z']); rr = s['w'] / 2 / mpp; d.ellipse([x - rr, y - rr, x + rr, y + rr], outline=(200, 190, 240), width=2)
    # route A: walk to the garden's well, ride it up, glide over
    a = [P(st['x'], st['z']), P(wg['x'], wg['z']), P(g['x'] - 15, g['z'] + 8)]
    d.line(a[:2], fill=GOLD, width=6); d.line(a[1:], fill=SKY, width=6)
    # route B: the Moonstair's stair, then the Drift island by island
    pts = [P(st['x'], st['z']), P(ms['x'], ms['z'])] + [P(s['x'], s['z']) for s in R['summary'] if s['name'].startswith('The Drift')] + [P(g['x'], g['z'])]
    d.line(pts[:2], fill=GRN, width=4); d.line(pts[1:], fill=(170, 255, 170), width=3)
    for p_ in pts[1:-1]: d.ellipse([p_[0] - 5, p_[1] - 5, p_[0] + 5, p_[1] + 5], fill=(170, 255, 170))
    sx, sy = a[0]; d.polygon([(sx, sy - 14), (sx - 12, sy + 9), (sx + 12, sy + 9)], fill=(255, 90, 90)); d.text((sx - 40, sy + 12), 'start', font=F(22, True), fill=INK)
    dot(d, a[1], 'W', fill=SKY); d.text((a[1][0] + 22, a[1][1] - 12), 'its well', font=F(22, True), fill=INK)
    d.text((gx - 70, gy - 12), 'Sky Garden', font=F(24, True), fill=INK); dot(d, P(ms['x'], ms['z']), '1')
    scalebar(d, (W - 36 - 50 / mpp, im.size[1] - 34), mpp, 50); north(d, (W - 80, 20))
    im.save(os.path.join(OUTD, 'sky-garden-route.png'))
    sg, dr, msr = R['sky_garden_route'], R['drift_route'], R['stairs']['Moonstair']
    ev = sg['events']; walk = ev[0]['t']; ride = ev[2]['t'] - ev[1]['t']; glide = ev[4]['t'] - ev[2]['t']
    up = R['updrafts']
    txt = panel(560); d = ImageDraw.Draw(txt); y = 14
    d.text((32, y), 'Way A (gold, then blue): %.0f seconds from the start' % sg['seconds'], font=F(25, True), fill=GOLD); y += 38
    y = wrap(d, (32, y), 'Walk to the garden’s well: about %.0f s. Step in gently and the wind lifts her %.0f m in %.1f s. Hold jump and glide to the garden, %.0f m up: %.0f s. She landed on it, %.0f m from its middle.' % (walk + 1.2, up[3]['rise'], up[3]['seconds'], g['y'], glide, math.hypot(sg['at'][0] - g['x'], sg['at'][1] - g['z'])), F(22), INK, W - 64)
    y += 8; d.text((32, y), 'Way B (green): the Moonstair, then the Drift: %.0f s' % (msr['seconds'] + dr['seconds']), font=F(25, True), fill=GRN); y += 38
    y = wrap(d, (32, y), 'Climb the Moonstair’s stair to its top, 34 m up: %.0f s. Then from its top and from each island, a Moonleap up and a glide down onto the next: islands 1 to 5 and the garden, all six landed, %.0f s.' % (msr['seconds'], dr['seconds']), F(22), INK, W - 64)
    y += 8; d.text((32, y), 'The other wells', font=F(25, True), fill=SKY); y += 38
    y = wrap(d, (32, y), 'The Windneedle’s two: %.0f m up in %.1f s, 12 m over its crown. The Moonstair’s: %.0f m up in %.1f s, 10 m over its top. In each, she can Moonleap again from the top.' % (up[0]['rise'], up[0]['seconds'], up[2]['rise'], up[2]['seconds']), F(22), INK, W - 64)
    return [head('3. Up to the Sky Garden', 'Two ways up that the tests flew, and their times.'), im, txt.crop((0, 0, W, y + 10))]


# ---------------------------------------------------------------- 4. where the gear is found (a proposal)
GEAR = [  # name, level, where (landmark name or 'start' or None for woven), what it says
    ('Crescent Herb Knife', 1, 'start', 'Io starts with it'), ('Moon Sickle', 1, 'start', 'Kore starts with it'),
    ("Rabbit's Tooth", 1, 'Thimble Cottage', 'Thimble Cottage'),
    ('Bone Bangle', 2, 'Wellstair', 'the pool at the foot of the Wellstair'), ('Briar Sickle', 2, 'Thornroot Altar', 'under the Thornroot Altar’s arch'),
    ('Ember Bangle', 2, 'Hidden Library', 'the Hidden Library'), ('Leather Bracers', 2, 'Lantern Mesa beacon', 'the Lantern Mesa beacon *'),
    ('Moon Locket', 2, 'Moonstair', 'the top of the Moonstair'),
    ('Moonsilver Knife', 3, 'Starfall Observatory', 'the Starfall Observatory **'), ('Silver Thimble', 3, 'Elderhollow', 'the top of Elderhollow *'),
    ('Cinder Crescent', 3, None, 'woven: the herb knife and the Ember Bangle'), ('Ossuary Scythe', 3, None, 'woven: the Moon Sickle and the Bone Bangle'),
]
LV = {1: (150, 230, 150), 2: (240, 201, 122), 3: (255, 140, 200)}


def gear():
    x0, z0, x1, z1 = -250, -215, 250, 215
    im, P, mpp = crop(x0, z0, x1, z1, W); d = ImageDraw.Draw(im); placed = {}
    for i, (nm, lv, where, _) in enumerate(GEAR):
        if not where: continue
        if where == 'start': x, z = R['start']['x'], R['start']['z']
        else: s = SUM[where]; x, z = s['x'], s['z']
        k = placed.get(where, 0); placed[where] = k + 1
        px, py = P(x, z); dot(d, (px + k * 30, py), str(i + 1), fill=LV[lv], r=16)
    scalebar(d, (W - 36 - 100 / mpp, im.size[1] - 34), mpp, 100); north(d, (W - 80, 20))
    im.save(os.path.join(OUTD, 'gear-find-spots.png'))
    key = panel(900); d = ImageDraw.Draw(key); y = 14
    for i, (nm, lv, where, txt) in enumerate(GEAR):
        dot(d, (46, y + 14), str(i + 1), fill=LV[lv], r=14); d.text((76, y + 2), '%s (level %d): %s' % (nm, lv, txt), font=F(21), fill=INK); y += 31
    y += 6
    y = wrap(d, (32, y), 'Green: level 1. Gold: level 2. Pink: level 3. All are where Eleven Altars’ own notes put them, except: * Leather Bracers and the Silver Thimble had no place in Eleven Altars. They take the places of two pieces that were set aside: the Ash Cloak’s (it gave guard, as the bracers do) and the Owl-Feather Hat’s (its Eager Hands moved to the thimble). ** In Eleven Altars it is found when the Star breaks; the Starfall is a later step. Nothing can be picked up yet.', F(20), DIM, W - 64)
    return [head('4. Where the gear could be found', 'A proposal, for you to change. Levels 1 to 3, twelve pieces.'), im, key.crop((0, 0, W, y + 12))]


# ---------------------------------------------------------------- 5. the numbers
def numbers():
    f = lambda v: '%.2f M' % (v / 1e6)
    p1, p2, l1, l2 = S1['phone'], S2['phone'], S1['laptop'], S2['laptop']
    th = lambda P, k: P['text'].split(k)[1].split('ms a frame')[0].replace('Thinking', '').strip()
    t1s, t2s = th(P1, 'Thinking '), th(P2, 'Thinking ')
    g1 = P1['text'].split('GLIDING')[1].split('Thinking ')[1].split(' ms')[0]; g2 = P2['text'].split('GLIDING')[1].split('Thinking ')[1].split(' ms')[0]
    rows = [['', 'Phone, step 1', 'Phone, now', 'Laptop, step 1', 'Laptop, now'],
            ['Start view', f(p1['start']['tris']), f(p2['start']['tris']), f(l1['start']['tris']), f(l2['start']['tris'])],
            ['Average of 120 views', f(p1['mean']), f(p2['mean']), f(l1['mean']), f(l2['mean'])],
            ['Heaviest of the 120', f(p1['heaviest'][0]['tris']), f(p2['heaviest'][0]['tris']), f(l1['heaviest'][0]['tris']), f(l2['heaviest'][0]['tris'])],
            ['Heaviest beside a landmark', '', f(p2['marks_heaviest'][0]['tris']), '', f(l2['marks_heaviest'][0]['tris'])],
            ['From the air', f(p1['air']['tris']), f(p2['air']['tris']), f(l1['air']['tris']), f(l2['air']['tris'])],
            ['Draw calls, average', str(p1['calls_mean']), str(p2['calls_mean']), str(l1['calls_mean']), str(l2['calls_mean'])],
            ['Thinking a frame, standing', t1s + ' ms', t2s + ' ms', '', ''],
            ['Thinking a frame, gliding', g1 + ' ms', g2 + ' ms', '', ''],
            ['Page size', '9.5 MB', '%.1f MB' % (os.path.getsize(os.path.join(REPO, 'build', 'home-isle.html')) / 1e6), '', ''],
            ['Starting up (this machine)', '%.0f s' % p1['load_s'], '%.0f s' % p2['load_s'], '%.0f s' % l1['load_s'], '%.0f s' % l2['load_s']]]
    im = panel(60 + 46 * len(rows) + 240); d = ImageDraw.Draw(im); cw = [300, 190, 190, 190, 190]; y = 14
    for i, row in enumerate(rows):
        x = 16
        if i % 2 == 1: d.rectangle([8, y - 4, W - 8, y + 34], fill=(30, 24, 46))
        for j, c in enumerate(row):
            d.text((x, y), c, font=F(21 if j == 0 else 22, i == 0 or j in (2, 4)), fill=GOLD if i == 0 else (INK if j in (0, 2, 4) else DIM)); x += cw[j]
        y += 42
    y += 8
    y = wrap(d, (24, y), 'Triangles drawn a frame, the meadow’s way: a 640 x 400 window, 30 spots facing four ways. Beside a landmark: 8 m from each one, facing it and away, and on three tops (70 views). The Phone aim is under 2.1 M. Thinking is this machine’s, read by the test panel on the Phone setting; the landmarks’ own share of it is %s ms. This machine has no graphics chip: real frame rates are for the Pixel and the MSI.' % P2['text'].split('landmarks ')[1].split(',')[0], F(20), DIM, W - 48)
    return [head('5. The numbers', 'Next to step 1’s.'), im.crop((0, 0, W, y + 10))]


def main():
    title = panel(150); d = ImageDraw.Draw(title)
    d.text((32, 20), 'Home Isle, step 2', font=F(46, True), fill=GOLD); d.text((32, 76), 'The landmarks and the sky, full size', font=F(28), fill=INK)
    d.text((32, 114), 'Altars of Thariea · Dec 8, 2026 · build/home-isle.html', font=F(20), fill=DIM)
    parts = [title] + landmark_map() + pictures() + route() + gear() + numbers()
    H = sum(p.size[1] for p in parts) + 4 * len(parts)
    print('sheet height', H)
    sheet = Image.new('RGB', (W, H), BG); y = 0
    for p in parts: sheet.paste(p, (0, y)); y += p.size[1] + 4
    if H > 7900: raise SystemExit('too tall: %d' % H)
    sheet.save(os.path.join(OUTD, 'home-isle-2-sheet.jpg'), quality=86); print('saved', H)


if __name__ == '__main__':
    main()
