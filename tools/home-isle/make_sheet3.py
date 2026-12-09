#!/usr/bin/env python3
"""make_sheet3.py: Home Isle step 3's proof sheet for the phone (1080 px wide, at most 7,900 px tall) and its map.
    python3 -I tools/home-isle/make_sheet3.py
Reads the pictures in docs/home-isle/step-3/screenshots/, the land (step 2's land.npz, through make_sheet2.py's helpers),
and the results: results-where.json, results-balance.json, results-growth-phone.json, results-measure-step3.json (and
step 2's), results-panel-step3.json (and step 2's). Writes docs/home-isle/step-3/home-isle-3-sheet.jpg and where-map.png."""
import json, os, sys
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import make_sheet2 as S2
from make_sheet2 import F, W, BG, GOLD, INK, DIM, MAG, SKY, GRN, wrap, dot, panel, head, crop, scalebar, north
REPO = S2.REPO; T = os.path.join(REPO, 'tests', 'home-isle')
OUTD = os.path.join(REPO, 'docs', 'home-isle', 'step-3'); SH = os.path.join(OUTD, 'screenshots')
J = lambda f: json.load(open(os.path.join(T, f)))
WH, BAL, GP = J('results-where.json'), J('results-balance.json'), J('results-growth-phone.json')
M2, M3 = J('results-measure-step2.json'), J('results-measure-step3.json')
P2 = J('results-panel-step2.json'); P3 = J('results-panel-step3.json') if os.path.exists(os.path.join(T, 'results-panel-step3.json')) else None
LILAC = (200, 160, 255)


# ---------------------------------------------------------------- 1. the walk, in phone pictures
ROWS = [
    ('1. Growing, from no altar to level 3', [
        ('phone-01-start.jpg', 'The start: no altar yet. "An altar wants to rise." A gold dot on Gear.'),
        ('phone-02-kindle-prompt.jpg', 'At a little altar, one prompt: "Kindle the altar".'),
        ('phone-03-kindled.jpg', 'Kindled: smoke and candle flames. +15 XP.'),
        ('phone-04-found-moonstair.jpg', 'Walking up to a landmark the first time: +20 XP.')]),
    (None, [
        ('phone-05-raise-prompt.jpg', 'A lesser altar sleeps in the ground: "Raise the altar".'),
        ('phone-06-raised.jpg', 'It rises with a piece on it (the Lilac blossom). Now "Build the altar".'),
        ('phone-12-take-prompt.jpg', 'Gear waits where it is found: "Take the Rabbit\'s Tooth".'),
        ('phone-19-altar-2-in-the-world.jpg', 'A built altar stays in the world, with its pieces on it.')]),
    ('2. The altar screen', [
        ('phone-07-build-1-empty.jpg', 'Level 1: 3 pieces, 1 of them a candle. Each row says what it gives and teaches.'),
        ('phone-08-build-1-three.jpg', 'Three set: +4% heals, +2 magic; it will teach Lunar Mend, Emberleaf, Gale Knot.'),
        ('phone-09-build-1-grew.jpg', '"Raise the altar": what grew, in numbers, and what they begin to learn.'),
        ('phone-17-build-3.jpg', 'Level 3: 5 pieces, among them your Little crescent knives and Brass crescents.')]),
    ('3. The witches\' screen (Eleven Altars\' Gear screen)', [
        ('phone-10-gear-level1.jpg', 'Level, XP to the next altar, what she knows, her strength.'),
        ('phone-11-gear-passives.jpg', 'Learning bars; flames: Green Hands lit (3 of 4), Unquiet Tongue (5) refused.'),
        ('phone-13-gear-wear-preview.jpg', 'Before wearing: what changes. The Leather Bracers teach Bramble Cradle.'),
        ('phone-22-gear-level3-kore.jpg', 'Level 3, Kore: what she knows for good, and is still learning.')]),
    (None, [
        ('phone-18-build-3-grew.jpg', 'Level 3 raised: light, blade strength, Witching Hour, flames grow.'),
        ('phone-20-altar-3-in-the-world.jpg', "Level 3's altar by the Lantern Mesa."),
        ('weave-3-cinder.jpg', 'Resting at an altar: weave the herb knife and Ember Bangle into the Cinder Crescent.'),
        ('weave-5-scythe-preview.jpg', 'Kore takes up the Ossuary Scythe, her first scythe.')]),
]


def pictures():
    out = []; cw = 258; ch = int(915 * cw / 412)
    for title, items in ROWS:
        if title: out.append(head(title))
        im = panel(ch + 104); d = ImageDraw.Draw(im)
        for i, (f, cap) in enumerate(items):
            x = 12 + i * (cw + 10)
            p = Image.open(os.path.join(SH, f)).convert('RGB').resize((cw, ch), Image.LANCZOS); im.paste(p, (x, 6))
            wrap(d, (x + 2, ch + 12), cap, F(17), INK, cw - 4, gap=3)
        out.append(im)
    return out


# ---------------------------------------------------------------- 2. the map: where things are found and built
def where_map():
    x0, z0, x1, z1 = -250, -225, 250, 235
    im, P, mpp = crop(x0, z0, x1, z1, W); d = ImageDraw.Draw(im)
    for a in WH['little']:
        px, py = P(a['x'], a['z']); d.ellipse([px - 7, py - 7, px + 7, py + 7], fill=LILAC, outline=(255, 255, 255))
    for p in WH['places']:
        px, py = P(p['x'], p['z']); r = p['r'] / mpp; d.ellipse([px - r, py - r, px + r, py + r], outline=SKY, width=2)
    built = {a['at']: a['level'] for a in GP['final']['altars']}
    for s in WH['sites']:
        px, py = P(s['x'], s['z']); lab = 'G' if s['kind'] == 'great' else s['id'][-1]
        d.rectangle([px - 15, py - 15, px + 15, py + 15], fill=GOLD if s['kind'] == 'lesser' else (120, 110, 140), outline=(255, 255, 255), width=2)
        d.text((px, py), lab, font=F(18, True), fill=(20, 14, 30), anchor='mm')
        if s['id'] in built: d.text((px + 18, py - 26), 'level %d' % built[s['id']], font=F(19, True), fill=(255, 240, 200), stroke_width=3, stroke_fill=(10, 8, 20))
    gl = {}; k = 0
    for f in WH['finds']:
        k += 1; gl[f['id']] = str(k); px, py = P(f['x'], f['z'])
        dot(d, (px + (12 if f['kind'] == 'piece' else -12), py + 12), str(k), fill=GRN if f['kind'] == 'gear' else MAG, r=13, font=F(14, True))
    sx, sz = WH['start']['x'], WH['start']['z']; px, py = P(sx, sz); d.polygon([(px, py - 16), (px - 12, py + 10), (px + 12, py + 10)], fill=(255, 255, 255))
    scalebar(d, (W - 36 - 100 / mpp, im.size[1] - 34), mpp, 100); north(d, (W - 80, 20))
    im.save(os.path.join(OUTD, 'where-map.png'))
    key = panel(1000); d = ImageDraw.Draw(key); y = 14
    y = wrap(d, (24, y), 'Gold squares 1 to 8: Eleven Altars\' eight lesser altars (each must be raised; a level is built on one). G: the great altar, dark until the Star breaks (a later step). Lilac dots: the eleven little altars (15 XP each when kindled). Blue rings: the nine landmarks that give 20 XP, at the distance where they are found. White triangle: the start. Green numbers: gear. Pink numbers: altar pieces found away from the lesser altars.', F(20), INK, W - 48)
    y += 6
    sites = {s['id']: s for s in WH['sites']}
    for s in WH['sites']:
        if s['kind'] != 'lesser': continue
        d.text((32, y), 'Lesser altar %s: %s' % (s['id'][-1], ', '.join(s['waiting']) or '-'), font=F(19), fill=GOLD); y += 27
    y += 6
    for f in WH['finds']:
        d.text((32, y), '%s  %s (level %d): %s' % (gl[f['id']], f['name'], f['level'], f['at']), font=F(19), fill=GRN if f['kind'] == 'gear' else MAG); y += 27
    y += 6
    y = wrap(d, (24, y), 'Built in the test (levels 1, 2, 3) at lesser altars 1, 7 and 4. All of this is a proposal in one small table (game/home-isle/finds.json): the gear is step 2\'s map, unchanged.', F(19), DIM, W - 48)
    return [head('4. Where things are found and built', 'The valley, north up. Proposal: change any of it.'), im, key.crop((0, 0, W, y + 10))]


# ---------------------------------------------------------------- 3. the balance table
def table(rows, cw, size=19, bold_first=True):
    h = 10 + 32 * len(rows); im = panel(h); d = ImageDraw.Draw(im); y = 6
    for i, row in enumerate(rows):
        if i % 2 == 1: d.rectangle([8, y - 3, W - 8, y + 27], fill=(30, 24, 46))
        x = 14
        for j, c in enumerate(row):
            d.text((x, y), str(c), font=F(size, i == 0 and bold_first), fill=GOLD if i == 0 else (INK if j == 0 else DIM)); x += cw[j]
        y += 32
    return im


def balance():
    out = [head('5. The balance table', 'What the catalog and Eleven Altars\' numbers give. Nothing tuned.')]
    rows = [['Where XP comes from', 'each', 'how many', 'XP']] + [[s['what'].split(' (')[0], s['each'], s['count'], s['total']] for s in BAL['sources']] + [['On this page, in all', '', '', BAL['onThisPage']]]
    rows += [['Not here yet: the six rites', 30, 6, 180], ['Not here: the Islet (its ring not placed)', 20, 1, 20], ['Not here: beasts (step 4)', '', '', '?']]
    out.append(table(rows, [600, 120, 160, 120]))
    lv = BAL['levels'][:4]; rows = [['Level', 'XP to build it', 'pieces', 'candles at most', 'flames at most']] + [[l['level'], l['xpToBuild'], l['pieces'], l['candleHolders'], 4 + 2 * sum(m['candleHolders'] for m in lv[:i + 1])] for i, l in enumerate(lv)]
    out.append(table(rows, [150, 240, 150, 240, 200]))
    rows = [['Spell or ability', 'plan level', 'XP (Io / Kore)', 'taught by']]
    for s in BAL['spells']:
        x = s['xp']; rows.append([s['name'] + (' *' if 'passive' in s['kind'] else ''), s['planLevel'], '%s / %s' % (x.get('io', '-'), x.get('kore', '-')), s['taughtBy'] + (' (worn)' if 'worn' in s['how'] else '')])
    out.append(table(rows, [300, 150, 220, 380], size=18))
    fl = BAL['flames'][3]; A, B = BAL['playerA'], BAL['playerB']
    im = panel(560); d = ImageDraw.Draw(im); y = 10
    y = wrap(d, (24, y), '* passives. By level 3 the passives Io could have cost %d flames, Kore\'s %d. The altars can give at most %d flames each (4 to start, 2 for each of the 5 candle holders of levels 1 to 3).' % (fl['passivesSoFarIo'], fl['passivesSoFarKore'], fl['mostFlames']), F(20), INK, W - 48)
    y += 8
    y = wrap(d, (24, y), 'A player who does everything here, no fights (345 XP), building each altar as soon as it can be:', F(21, True), GOLD, W - 48)
    y = wrap(d, (24, y), 'Teachers first (11 teaching pieces and 1 candle on the 12 places of three altars): level 3, and everything learned: Io %d of %d, Kore %d of %d. But only %d flames each, against %d and %d of passives.' % (len(A['learned']['io']), A['toLearn']['io'], len(A['learned']['kore']), A['toLearn']['kore'], A['flames']['io'], fl['passivesSoFarIo'], fl['passivesSoFarKore']), F(20), INK, W - 48)
    y = wrap(d, (24, y), 'Candles first (5 candles, 14 flames): level 3, but 3 each not learned here: %s (Io); %s (Kore).' % (', '.join(m.split(' (')[0] for m in B['missing']['io']), ', '.join(m.split(' (')[0] for m in B['missing']['kore'])), F(20), INK, W - 48)
    y = wrap(d, (24, y), 'Level 1\'s altar holds 3 but the plan has 4 level 1 teachers, so one waits for level 2\'s altar. 345 XP is 15 short of level 4 (360); with the six rites (+180) it would pass it.', F(20), DIM, W - 48)
    out.append(im.crop((0, 0, W, y + 8)))
    return out


# ---------------------------------------------------------------- 4. the numbers
def numbers():
    f = lambda v: '%.2f M' % (v / 1e6)
    p2, p3, l2, l3 = M2['phone'], M3['phone'], M2['laptop'], M3['laptop']
    th = lambda P: P['text'].split('Thinking ')[1].split(' ms')[0] if P else '?'
    gl = lambda P: P['text'].split('GLIDING')[1].split('Thinking ')[1].split(' ms')[0] if P else '?'
    again = lambda P, k: P['text'].split('As it is, again')[1 + k].split()[1] if P else '?'
    gr = (P3['text'].split('altars and growing ')[1].split(',')[0] + ' ms') if P3 and 'altars and growing ' in P3['text'] else '?'
    rows = [['', 'Phone, step 2', 'Phone, now', 'Laptop, step 2', 'Laptop, now'],
            ['Start view', f(p2['start']['tris']), f(p3['start']['tris']), f(l2['start']['tris']), f(l3['start']['tris'])],
            ['Average of 120 views', f(p2['mean']), f(p3['mean']), f(l2['mean']), f(l3['mean'])],
            ['Heaviest of the 120', f(p2['heaviest'][0]['tris']), f(p3['heaviest'][0]['tris']), f(l2['heaviest'][0]['tris']), f(l3['heaviest'][0]['tris'])],
            ['Heaviest beside a landmark', f(p2['marks_heaviest'][0]['tris']), f(p3['marks_heaviest'][0]['tris']), f(l2['marks_heaviest'][0]['tris']), f(l3['marks_heaviest'][0]['tris'])],
            ['Heaviest beside an altar', '', f(p3['altar_heaviest'][0]['tris']), '', f(l3['altar_heaviest'][0]['tris'])],
            ['The altar screen\'s view', '', f(p3['build_view']['tris']), '', f(l3['build_view']['tris'])],
            ['Thinking, standing (Phone)', th(P2) + ' ms', th(P3) + ' ms', '', ''],
            ['Thinking, gliding (Phone)', gl(P2) + ' ms', gl(P3) + ' ms', '', ''],
            ['Page size', '10.9 MB', '%.1f MB' % (os.path.getsize(os.path.join(REPO, 'build', 'home-isle.html')) / 1e6), '', ''],
            ['Starting up (this machine)', '%.0f s' % p2['load_s'], '%.0f s' % p3['load_s'], '%.0f s' % l2['load_s'], '%.0f s' % l3['load_s']]]
    im = panel(60 + 42 * len(rows) + 220); d = ImageDraw.Draw(im); cw = [300, 190, 190, 190, 190]; y = 14
    for i, row in enumerate(rows):
        x = 16
        if i % 2 == 1: d.rectangle([8, y - 4, W - 8, y + 34], fill=(30, 24, 46))
        for j, c in enumerate(row):
            d.text((x, y), c, font=F(20 if j == 0 else 21, i == 0 or j in (2, 4)), fill=GOLD if i == 0 else (INK if j in (0, 2, 4) else DIM)); x += cw[j]
        y += 40
    y += 8
    y = wrap(d, (24, y), 'Triangles a frame, measured as in step 2 (640 x 400, 120 views, 70 beside landmarks), now with every lesser altar raised and three altars built (?level=3&have=all), plus 18 views beside the altars. The Phone aim is under 2.1 M. The altars and growing take %s of the thinking; the totals wobble on this machine (the test panel\'s own "as it is, again" lines read %s ms standing and %s ms gliding). The altar screen\'s view: level 3\'s altar with five pieces. This machine has no graphics chip: real frame rates are for the Pixel and the MSI.' % (gr, again(P3, 0), again(P3, 1)), F(19), DIM, W - 48)
    return [head('6. The numbers', 'Next to step 2\'s.'), im.crop((0, 0, W, y + 10))]


def main():
    title = panel(150); d = ImageDraw.Draw(title)
    d.text((32, 20), 'Home Isle, step 3', font=F(46, True), fill=GOLD); d.text((32, 76), 'The altar: XP, levels 1 to 3, pieces, gear, flames', font=F(28), fill=INK)
    d.text((32, 114), 'Altars of Thariea · Dec 9, 2026 · build/home-isle.html · Phone pictures, 412 x 915', font=F(20), fill=DIM)
    parts = [title] + pictures() + where_map() + balance() + numbers()
    H = sum(p.size[1] for p in parts) + 4 * len(parts)
    print('sheet height', H)
    if H > 7900: raise SystemExit('too tall: %d' % H)
    sheet = Image.new('RGB', (W, H), BG); y = 0
    for p in parts: sheet.paste(p, (0, y)); y += p.size[1] + 4
    sheet.save(os.path.join(OUTD, 'home-isle-3-sheet.jpg'), quality=86); print('saved', H)


if __name__ == '__main__':
    main()
