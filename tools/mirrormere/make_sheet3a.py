#!/usr/bin/env python3
"""make_sheet3a.py: Mirrormere step 3 stage A's sheet, docs/mirrormere/step-3a/sheet.jpg (1080 wide, for the phone), and
its map on its own, docs/mirrormere/step-3a/map.png.
  1. the map: the land from above (step 2's sampling of it, tests/mirrormere/landmap.py, ALTARS_SCRATCH=/home/claude/
     work/mirrormere-2/scratch; drawn with places_map.py's own shading), the seven camp altars with what waits on each,
     every find (hollow where it lies under the water), the places that give XP, the great altar, the start, the rim
     where the wind eases toward Bogmire Fen; and a close-up of the start, the first camp altar, the lodge and the jetties.
     Where things stand is read from tests/mirrormere/results-pace-3a.json ('where', from the page).
  2. the pictures on the Laptop setting (docs/mirrormere/step-3a/screenshots/laptop-*.jpg), with captions, in the order a
     player meets them; Kore swimming beside Io (kore-*.jpg); then four on the Phone setting, two to a row.
    python3 -I tools/mirrormere/make_sheet3a.py"""
import importlib.util, json, math, os, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.abspath(os.path.join(HERE, '..', '..'))
spec = importlib.util.spec_from_file_location('places_map', os.path.join(HERE, 'places_map.py')); PM = importlib.util.module_from_spec(spec); spec.loader.exec_module(PM)
D = os.path.join(REPO, 'docs', 'mirrormere', 'step-3a'); SH = os.path.join(D, 'screenshots')
SCR = os.environ.get('ALTARS_SCRATCH', '/home/claude/work/mirrormere-2/scratch').rstrip('/') + '/'
F = lambda s, b=False: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if b else ''), s)
W = 1080
CAMP = (120, 230, 255); FIND = (255, 200, 90); PIECE = (255, 150, 220); PLACE = (240, 240, 210); START = (255, 250, 170); EASE = (140, 255, 160)
PACE = json.load(open(os.path.join(REPO, 'tests', 'mirrormere', 'results-pace-3a.json'))); WH = PACE['where']
NAMES = {'pearls': 'Pearls', 'waterLilies': 'Water lilies', 'lilyPadJar': 'Lily-pad jar', 'heronSkull': 'Heron skull', 'heronBillKnife': 'Heron-Bill Knife', 'reedNecklace': 'Reed Necklace', 'pearlShellBangle': 'Pearl-Shell Bangle'}


def mark_map(size=1080):
    L = np.load(SCR + 'land.npz'); J = json.load(open(SCR + 'land.json'))
    X0, Z0, X1, Z1 = -560, -548, 560, 572
    img = PM.shade(L, X0, Z0, X1, Z1, size); k = size / (X1 - X0); P = lambda x, z: ((x - X0) * k, (z - Z0) * k)
    dr = ImageDraw.Draw(img); fs = F(15); fb = F(16, True)
    b = [P(*p) for p in J['border']]; dr.line(b + [b[0]], fill=(255, 210, 90), width=2)
    # the eased rim: the border's stretch inside the way-out sector (bearing +- half), and an arrow toward Bogmire Fen
    e = WH['edge']; I = e['from']; br = e['bearing']
    def insec(x, z): d = math.degrees(math.atan2(x - I['x'], -(z - I['z']))) - br; d = ((d + 540) % 360) - 180; return abs(d) <= 25
    seg = [P(*p) for p in J['border'] if insec(*p)]
    if len(seg) > 1: dr.line(seg, fill=EASE, width=7)
    ax, ay = P(e['x'], e['z']); ex, ey = ax - math.sin(math.radians(br)) * 70, ay + math.cos(math.radians(br)) * 70      # (the arrow ends at the rim)
    dr.line([(ex, ey), (ax, ay)], fill=EASE, width=4); dr.polygon([(ax, ay), (ax - 12 * math.sin(math.radians(br + 30)), ay + 12 * math.cos(math.radians(br + 30))), (ax - 12 * math.sin(math.radians(br - 30)), ay + 12 * math.cos(math.radians(br - 30)))], fill=EASE)
    PM.label(dr, ex, ey, 'toward Bogmire Fen', EASE, fb, -6, 4, 'ra')
    # places that give XP
    for p in WH['places']:
        x, y = P(p['x'], p['z']); r = 6
        if p['under']: dr.ellipse([x - r, y - r, x + r, y + r], outline=PLACE, width=2)
        else: dr.ellipse([x - r, y - r, x + r, y + r], fill=PLACE, outline=(0, 0, 0), width=2)
    # the great altar
    gx, gy = P(WH['great']['x'], WH['great']['z']); dr.regular_polygon((gx, gy, 12), 5, fill=(255, 240, 160), outline=(0, 0, 0)); PM.label(dr, gx, gy, 'great altar (5 holders)', (255, 240, 160), fb, 14, -10)
    # the camp altars
    for c in WH['camps']:
        x, y = P(c['x'], c['z']); dr.polygon([(x, y - 10), (x + 10, y), (x, y + 10), (x - 10, y)], fill=CAMP, outline=(0, 0, 0))
        w = (': ' + ', '.join(NAMES.get(i, i) for i in c['waiting'])) if c['waiting'] else ''
        PM.label(dr, x, y, 'camp %d%s' % (c['n'], w), CAMP, fs, 12, -4)
    # the finds (not on a camp altar)
    for f in WH['finds']:
        if f['site']: continue
        x, y = P(f['x'], f['z']); col = PIECE if f['kind'] == 'piece' else FIND; r = 7
        if f['under']: dr.rectangle([x - r, y - r, x + r, y + r], outline=col, width=3)
        else: dr.rectangle([x - r, y - r, x + r, y + r], fill=col, outline=(0, 0, 0), width=2)
    sx, sy = P(WH['start']['x'], WH['start']['z']); dr.ellipse([sx - 6, sy - 6, sx + 6, sy + 6], fill=START, outline=(0, 0, 0))
    # labels for the finds away from the close-up
    lab = {'heronBillKnife': (12, -8, 'la'), 'pearlShellBangle': (12, -8, 'la'), 'lilyPadJar': (-12, -24, 'ra'), 'heronSkull': (-12, -8, 'ra')}
    for f in WH['finds']:
        if f['site'] or f['id'] not in lab: continue
        x, y = P(f['x'], f['z']); dx, dy, an = lab[f['id']]; PM.label(dr, x, y, NAMES[f['id']] + (' (under water)' if f['under'] else ''), PIECE if f['kind'] == 'piece' else FIND, fs, dx, dy, an)
    bx = (170, -130, 330, 30); (a1, b1), (c1, d1) = P(bx[0], bx[1]), P(bx[2], bx[3]); dr.rectangle([a1, b1, c1, d1], outline=(255, 255, 255), width=2)
    PM.label(dr, a1, d1, 'close-up below', (255, 255, 255), fs, 2, 4, 'la')
    dr.text((size - 60, 20), 'N', font=fb, fill=(255, 255, 255), stroke_width=3, stroke_fill=(0, 0, 0)); dr.line([(size - 50, 50), (size - 50, 100)], fill=(255, 255, 255), width=3)
    dr.polygon([(size - 58, 58), (size - 50, 44), (size - 42, 58)], fill=(255, 255, 255))
    x0, y0 = 30, size - 40; dr.line([(x0, y0), (x0 + 100 * k, y0)], fill=(255, 255, 255), width=4); dr.text((x0, y0 - 26), '100 m', font=fs, fill=(255, 255, 255), stroke_width=3, stroke_fill=(0, 0, 0))
    ky = 16; dr.rectangle([12, 8, 372, 196], fill=(16, 12, 26))
    rows = [('diamond', CAMP, 'a camp altar (and what waits on it)'), ('square', FIND, 'gear to find'), ('square', PIECE, 'an altar piece to find'), ('hollow', PIECE, 'under the water: needs Reedbreath (stage B)'),
            ('dot', PLACE, 'a place: +20 XP the first time'), ('dot', START, 'the start'), ('line', EASE, 'the rim where the wind eases (level 6)')]
    for kind, col, t in rows:
        if kind == 'diamond': dr.polygon([(30, ky + 2), (37, ky + 9), (30, ky + 16), (23, ky + 9)], fill=col, outline=(0, 0, 0))
        elif kind == 'square': dr.rectangle([23, ky + 3, 37, ky + 16], fill=col, outline=(0, 0, 0))
        elif kind == 'hollow': dr.rectangle([23, ky + 3, 37, ky + 16], outline=col, width=3)
        elif kind == 'dot': dr.ellipse([24, ky + 4, 36, ky + 16], fill=col, outline=(0, 0, 0))
        else: dr.line([(18, ky + 9), (40, ky + 9)], fill=col, width=6)
        dr.text((46, ky), t, font=fs, fill=(236, 228, 244)); ky += 25
    # the close-up
    cimg = PM.shade(L, bx[0], bx[1], bx[2], bx[3], size); kc = size / (bx[2] - bx[0]); Q = lambda x, z: ((x - bx[0]) * kc, (z - bx[1]) * kc)
    cd = ImageDraw.Draw(cimg); fm = F(20); fmb = F(22, True)
    for j in WH['P']['jetties']:
        a = (j['x'], j['z']); bb = (j['x'] + math.sin(j['yaw']) * j['len'], j['z'] + math.cos(j['yaw']) * j['len']); cd.line([Q(*a), Q(*bb)], fill=(214, 190, 150), width=10)
    lo = WH['P']['lodge']; lx, ly = Q(lo['x'], lo['z']); cd.rectangle([lx - 36, ly - 36, lx + 36, ly + 36], outline=(255, 214, 120), width=4); PM.label(cd, lx, ly, "the moon-watchers' lodge", (255, 214, 120), fmb, -30, 40, 'la')
    sx, sy = Q(WH['start']['x'], WH['start']['z']); cd.ellipse([sx - 10, sy - 10, sx + 10, sy + 10], fill=START, outline=(0, 0, 0)); PM.label(cd, sx, sy, 'the start', START, fmb, 14, -12)
    c1 = WH['camps'][0]; fc = WH.get('firstCamp') or {}; cx, cy = Q(c1['x'], c1['z'])
    cd.polygon([(cx, cy - 16), (cx + 16, cy), (cx, cy + 16), (cx - 16, cy)], fill=CAMP, outline=(0, 0, 0))
    PM.label(cd, cx, cy, 'camp altar 1: Pearls', CAMP, fmb, 20, -14); PM.label(cd, cx, cy, '%.0f m walk from the start, %.0f m up' % (fc.get('walk', 0), c1['y'] - 12.8), CAMP, fm, 20, 14)
    # (the levelled ground: 3.5 m round, eased out to 7 m)
    cd.ellipse([cx - 7 * kc, cy - 7 * kc, cx + 7 * kc, cy + 7 * kc], outline=CAMP, width=2)
    cd.line([(sx, sy), (cx, cy)], fill=(255, 255, 255), width=2)
    for f in WH['finds']:
        if f['site']: continue
        x, y = Q(f['x'], f['z'])
        if 0 <= x <= size and 0 <= y <= size:
            col = PIECE if f['kind'] == 'piece' else FIND; cd.rectangle([x - 10, y - 10, x + 10, y + 10], fill=col if not f['under'] else None, outline=col if f['under'] else (0, 0, 0), width=3)
            PM.label(cd, x, y, NAMES[f['id']] + (' (under water)' if f['under'] else ''), col, fmb, 14, -12)
    for p in WH['places']:
        x, y = Q(p['x'], p['z'])
        if 0 <= x <= size and 0 <= y <= size and p['name'] in ('The long jetties',): cd.ellipse([x - 8, y - 8, x + 8, y + 8], fill=PLACE, outline=(0, 0, 0), width=2); PM.label(cd, x, y, 'the long jetties (+20 XP)', PLACE, fm, -12, 6, 'ra')
    x0, y0 = 30, size - 40; cd.line([(x0, y0), (x0 + 20 * kc, y0)], fill=(255, 255, 255), width=4); cd.text((x0, y0 - 28), '20 m', font=fm, fill=(255, 255, 255), stroke_width=3, stroke_fill=(0, 0, 0))
    out = Image.new('RGB', (size, size * 2), (0, 0, 0)); out.paste(img, (0, 0)); out.paste(cimg, (0, size)); return out


def title(t, f, h, col=(255, 236, 200), bg=(18, 16, 28)):
    im = Image.new('RGB', (W, max(h, 400)), bg); d = ImageDraw.Draw(im); y = 8
    for line in wrap(d, t, f, W - 32): d.text((16, y), line, font=f, fill=col); y += f.size + 6
    return im.crop((0, 0, W, max(h, y + 8)))


def wrap(d, t, f, w):
    out, cur = [], ''
    for word in t.split(' '):
        if d.textlength((cur + ' ' + word).strip(), font=f) > w: out.append(cur); cur = word
        else: cur = (cur + ' ' + word).strip()
    return out + [cur]


LAPTOP = [('arriving', 'Arriving: level 4, the altar Home Isle\'s great altar left them, facing the lake and the arch.'),
          ('first-camp-asleep', 'Camp altar 1, asleep in the ground on the bluff above the lodge (85 m walk from the start).'),
          ('first-camp-raised', '"Raise the camp altar": it rises, +15 XP, and the Pearls waiting on it are theirs.'),
          ('gear-level-4', 'Gear: the level box (level 4, XP to level 5) and "Your altar".'),
          ('altar-view-level-4', 'Your altar at level 4: 6 places, 4 candles (a cluster of 3 and a single); the Pearls carried, not set yet.'),
          ('altar-view-pearls', 'A learned Home Isle piece comes off, the Pearls go on: "Changed here, not set yet."'),
          ('set-card-pearls', '"Set my altar" at the camp altar: what grew, and what each witch begins to learn (Crescent Blades, Undertow).'),
          ('first-camp-set', 'Set: the altar stands on the camp altar with the Pearls, its candles round it.'),
          ('candles-cluster', 'The candles: his drip candles, a cluster of 3 (and a single behind).'),
          ('find-reed-necklace', 'A find: the Reed Necklace (his model) on the lodge floor, "Take the Reed Necklace".'),
          ('great-altar-dark-holders', 'The great altar at level 4: five dark holders (it asks for level 5).'),
          ('great-altar-four-candles', '"Stand your candles": four of five take a candle. "It asks for level 5. 1 holder stands empty."'),
          ('altar-view-level-5', 'Level 5: 7 places, 5 candles; the Water lilies go on.'),
          ('set-card-level-5', 'The level 5 altar set.'),
          ('level-5-altar-clusters', 'Level 5\'s candles: a cluster of 3 and a cluster of 2.'),
          ('great-altar-lit-card', '"Light the great altar" at level 5: level 6, 8 places and 6 candles; the wind eases toward Bogmire Fen.'),
          ('great-altar-lit', 'The great altar lit: five candles in its holders, the altar set on it.'),
          ('end-card', 'Out over the crater\'s east rim where the wind eased: the one plain end card.')]


def main():
    os.makedirs(D, exist_ok=True)
    mp = mark_map(); mp.save(os.path.join(D, 'map.png'))
    blocks = [title('Mirrormere, step 3 stage A: the growing (Dec 13, 2026)', F(38, True), 70), title('The map: the seven camp altars, every find, the places that give XP, the great altar, and the rim where the wind eases. Below: the start, camp altar 1 and the lodge.', F(22), 40, (210, 210, 230)), mp]
    blocks.append(title('The Laptop setting (1280 x 720), in the order a player meets things', F(28, True), 54))
    files = sorted(os.listdir(SH))
    for key, cap in LAPTOP:
        f = next((x for x in files if x.startswith('laptop-') and x.endswith('-' + key + '.jpg')), None)
        if not f: continue
        blocks.append(title(cap, F(22), 40, (255, 226, 170), (26, 20, 36)))
        blocks.append(Image.open(os.path.join(SH, f)).convert('RGB').resize((W, round(W * 720 / 1280)), Image.LANCZOS))
    for f in [x for x in files if x.startswith('kore-')]:
        blocks.append(title('Kore follows into the water and swims beside Io (' + f[5:-4].replace('-', ' ') + ').', F(22), 40, (255, 226, 170), (26, 20, 36)))
        blocks.append(Image.open(os.path.join(SH, f)).convert('RGB').resize((W, round(W * 720 / 1280)), Image.LANCZOS))
    ph = [x for x in files if x.startswith('phone-')]
    want = ['arriving', 'set-card-pearls', 'gear-level-4', 'great-altar-lit']
    ph = [next((x for x in ph if x.endswith('-' + k + '.jpg')), None) for k in want]; ph = [x for x in ph if x]
    if ph:
        blocks.append(title('The Phone setting (412 x 915, touch)', F(28, True), 54))
        for i in range(0, len(ph), 2):
            row = Image.new('RGB', (W, 1200), (12, 10, 20))
            for j, f in enumerate(ph[i:i + 2]):
                im = Image.open(os.path.join(SH, f)).convert('RGB'); im = im.resize((530, round(530 * im.height / im.width)), Image.LANCZOS); row.paste(im, (j * 545 + 5, 0))
            blocks.append(row)
    H = sum(b.height for b in blocks); sheet = Image.new('RGB', (W, H), (0, 0, 0)); y = 0
    for b in blocks: sheet.paste(b, (0, y)); y += b.height
    sheet.save(os.path.join(D, 'sheet.jpg'), quality=86)
    print('sheet', sheet.size, 'map', mp.size)


if __name__ == '__main__':
    main()
