#!/usr/bin/env python3
"""make_sheet3b.py: Home Isle step 3b's (stage A) proof sheet for the phone: 1080 px wide, at most 7,900 px tall.
    python3 -I tools/home-isle/make_sheet3b.py
Reads the pictures in docs/home-isle/step-3b/screenshots/ and the results: results-growth-phone-step3b.json,
results-pace-step3b.json, results-measure-step3b.json, results-measure-step3.json (step 3's, to compare),
results-save-step3b.json. Writes docs/home-isle/step-3b/home-isle-3b-sheet.jpg."""
import glob, json, os
from PIL import Image, ImageDraw, ImageFont
REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
OUTD = os.path.join(REPO, 'docs', 'home-isle', 'step-3b'); SH = os.path.join(OUTD, 'screenshots'); T = os.path.join(REPO, 'tests', 'home-isle')
F = lambda s, b=False: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if b else ''), s)
W = 1080; BG = (18, 14, 28); GOLD = (240, 201, 122); INK = (236, 228, 244); DIM = (185, 172, 205); WARN = (255, 170, 120)
J = lambda f: json.load(open(os.path.join(T, f)))
GP, PACE, M3B, M3 = J('results-growth-phone-step3b.json'), J('results-pace-step3b.json'), J('results-measure-step3b.json'), J('results-measure-step3.json')
SV = J('results-save-step3b.json') if os.path.exists(os.path.join(T, 'results-save-step3b.json')) else None


def panel(h): return Image.new('RGB', (W, h), BG)
def wrap(d, xy, text, font, fill, width, gap=5):
    x, y = xy; line = ''
    for word in text.split(' '):
        t = (line + ' ' + word).strip()
        if d.textlength(t, font=font) > width and line: d.text((x, y), line, font=font, fill=fill); y += font.size + gap; line = word
        else: line = t
    if line: d.text((x, y), line, font=font, fill=fill); y += font.size + gap
    return y
def head(text, sub=None):
    h = 70 + (32 if sub else 0); im = panel(h); d = ImageDraw.Draw(im)
    d.text((28, 18), text, font=F(34, True), fill=GOLD)
    if sub: d.text((28, 64), sub, font=F(21), fill=DIM)
    return im
def pic(name):
    f = glob.glob(os.path.join(SH, '*' + name + '.jpg')); f = sorted(f)[0] if f else None
    return Image.open(f).convert('RGB') if f else Image.new('RGB', (412, 915), (60, 0, 0))


ROWS = [
    ('1. From the first camp altar', 'Phone, 412 x 915. Every tap on the page\'s own buttons.', [
        ('phone-01-opening-tip', 'The opening tip, once: build your altar in Gear; set it at a camp altar.'),
        ('camp-altar-raised', 'The first camp altar rises with the Lilac blossom on it. Now "Set my altar".'),
        ('altar-view-planned', 'Gear, then "Your altar": the altar close, its candle spots, its places, the pieces.'),
        ('gear-not-set-yet', 'Planned, not set: "Not set yet. Set it at a camp altar." The Gear button has a dot.')]),
    (None, None, [
        ('phone-07-setting', '"Set my altar" at the camp altar: the candle kindles, the view turns.'),
        ('phone-08-set-card', 'What grew: 4 to 6 flames, heals 4% stronger. Io begins to learn Lunar Mend.'),
        ('gear-learning-from-the-altar', 'Lunar Mend: "from the altar", until it is hers for good.'),
        ('camp-altar-set-few-metres', 'The set altar on the camp altar, from a few metres, with his single drip candle.')]),
    ('2. Learning, then making room', None, [
        ('altar-view-learned-mark', 'At 40 XP Lunar Mend is Io\'s for good. The piece: "keep it for its strength, or make room".'),
        ('altar-view-swapped', 'Lilac blossom off (still carried), Crystal cluster and Moonstones on.'),
        ('gear-level-2', 'Level 2 at 70 XP, on the spot. Its candle and place count from the next set.'),
        ('set-card-level-2', 'Set at camp: 2 candles, 6 to 8 flames.')]),
    ('3. His candles, and the great altar', None, [
        ('candle-close-dusk', 'His single drip candle, lit, at dusk, close.'),
        ('camp-altar-level-2', 'Level 2: two of his candles round the camp altar.'),
        ('great-altar-one-holder-empty', 'Level 2 at the great altar: two candles stand, one holder empty.'),
        ('great-altar-holders-close', 'A holder, dark: his candle at 3 times its size, unlit.')]),
    (None, None, [
        ('gear-bar-stopped', 'Level 3 at 180 XP: the bar stops. "The great altar must be lit to grow."'),
        ('great-altar-lighting', 'Lighting it: the three candles light one by one.'),
        ('great-altar-lit-card', 'Level 4. The altar grows: 6 places and 4 candles, three of them together.'),
        ('great-altar-lit', 'The great altar lit (Eleven Altars\' lit look).')]),
    (None, None, [
        ('great-altar-level-4-altar', 'The set altar there: its pieces, the cluster of 3 and a single.'),
        ('altar-view-level-4', 'The altar view at level 4: "3 together" and "Single".'),
        ('phone-02-wind-before', 'Off the north-east shore before: the sea wind streams past (0.41).'),
        ('wind-after', 'The same place after: the wind has eased (0).')]),
    ('4. Leaving, and saving', None, [
        ('end-card', 'Out over the eased edge: one plain card.'),
        ('save-reopened', 'Closed and opened again: back at the camp altar, the altar set as it was.'),
        ('save-refused', 'Storage refused: it plays on and says once that progress won\'t be kept.'),
        ('gear-button-mark', 'The only play-screen change: the dot on Gear when the plan is not set.')]),
]


def pictures():
    out = []; cw = 258; ch = int(915 * cw / 412)
    for title, sub, items in ROWS:
        if title: out.append(head(title, sub))
        im = panel(ch + 96); d = ImageDraw.Draw(im)
        for i, (f, cap) in enumerate(items):
            x = 12 + i * (cw + 10)
            p = pic(f).resize((cw, ch), Image.LANCZOS); im.paste(p, (x, 4))
            wrap(d, (x + 2, ch + 10), cap, F(16), INK, cw - 4, gap=3)
        out.append(im)
    return out


def table(rows, cw, size=17, hl=None):
    h = 8 + 28 * len(rows); im = panel(h); d = ImageDraw.Draw(im); y = 5
    for i, row in enumerate(rows):
        if i % 2 == 1: d.rectangle([8, y - 3, W - 8, y + 23], fill=(30, 24, 46))
        if hl and hl(i): d.rectangle([8, y - 3, W - 8, y + 23], fill=(70, 40, 40))
        x = 12
        for j, c in enumerate(row):
            c = str(c); fnt = F(size, i == 0)
            while d.textlength(c, font=fnt) > cw[j] - 8 and len(c) > 3: c = c[:-2]
            d.text((x, y), c, font=fnt, fill=GOLD if i == 0 else (INK if j in (0, 4, 5) else DIM)); x += cw[j]
        y += 28
    return im


def short(r):
    did = [x for x in r['did'] if not x.startswith(('kindled', 'found (', 'raised', 'took the'))]
    base = {'shrine': 'kindled +15', 'landmark': 'found +20', 'camp': 'raised', 'find': 'took', 'great': 'lit', 'exit': 'out'}[r['kind']]
    t = [x.replace(' for good', '').replace(' (bar filled)', '') for x in did]
    if r['kind'] in ('great', 'exit'): return '; '.join(t)
    return '; '.join([base] + t)


def pace():
    rows = [['#', 'min', 'XP', 'Lv', 'where', 'what happened', 'altar set (pieces · candles)']]
    P = PACE
    for r in P['rows']:
        alt = ('%d · %d' % (len(r['altar']), r['candles'])) + (('  SET: %d changed' % r['set']['changed']) if r['set'] else '')
        rows.append([r['n'], '%.1f' % r['minute'], r['xp'], r['level'], r['name'].replace(' (', ', ').rstrip(')'), short(r), alt])
    heavy = {i + 1 for i, r in enumerate(P['rows']) if r['heavy']}
    out = [head('5. The pace: the shortest sensible path', 'Real distances, run at 7 m/s; the rules themselves. Straight lines: a lower bound.')]
    out.append(table(rows, [40, 64, 56, 40, 250, 380, 240], size=15, hl=lambda i: i in heavy))
    E = P['everything']; ev = [r for r in E['rows'] if r['set']]
    im = panel(420); d = ImageDraw.Draw(im); y = 8
    y = wrap(d, (24, y), 'Shortest: %.1f minutes to light the great altar (%.1f to the end card), %d m, %d sets of the altar. Doing everything first: %.1f minutes (great altar at %.1f), %d m, %d sets.' % (P['greatAt']['minute'], P['minutes'], P['metres'], P['sets'], E['minutes'], E['greatAt']['minute'], E['metres'], E['sets']), F(19, True), INK, W - 48)
    y = wrap(d, (24, y), 'Every set when doing everything: ' + '; '.join('%.1f min, %d changed (%s)' % (r['minute'], r['set']['changed'], r['set']['why'] or 'nothing new') for r in ev) + '.', F(17), DIM, W - 48)
    hv = [r for r in E['rows'] if r['heavy']]
    y = wrap(d, (24, y), 'Doing everything, a bar filling with 3 or more pieces changed at once: %s. On the shortest path: none. Most big swaps come from new pieces found, not from a bar filling. The bar stops at 180 XP, after %.1f minutes on the shortest path; the island holds 345 XP, so about half of the XP is earned with the bar stopped (it still teaches).' % (', '.join('%.1f min (%d changed)' % (r['minute'], r['set']['changed']) for r in hv) or 'none', [r for r in P['rows'] if r['level'] == 3][0]['minute']), F(17), INK, W - 48)
    y = wrap(d, (24, y), 'Seconds counted for each thing done (proposals): raise 3, kindle 2, take 2, wear 8, set 9 plus 15 a piece changed, light the great altar 12. Climbing counts at the run speed; walls, water and paths are not counted.', F(16), DIM, W - 48)
    out.append(im.crop((0, 0, W, y + 6)))
    return out


def numbers():
    f = lambda v: '%.2f M' % (v / 1e6)
    p3, pb = M3['phone'], M3B['phone']
    rows = [['', 'Phone, step 3', 'Phone, now'],
            ['Average of 120 views', f(p3['mean']), f(pb['mean'])],
            ['Heaviest of the 120', f(p3['heaviest'][0]['tris']), f(pb['heaviest'][0]['tris'])],
            ['Heaviest beside an altar', f(p3['altar_heaviest'][0]['tris']), f(pb['altar_heaviest'][0]['tris'])],
            ['Great altar lit, 3 candles, level-4 altar', '', f(pb['great_lit_view']['tris'])],
            ['  its candles alone (holders · set altar)', '', '%d · %d' % (pb['great_lit_view']['candlesOnIt']['holders'], pb['great_lit_view']['candlesOnIt']['setAltar'])],
            ['The altar view (step 3: the build screen)', f(p3['build_view']['tris']), '%s (%d)' % (f(pb['altar_view']['tris']), pb['altar_view']['tris'])],
            ['Page size', '14.9 MB', '%.1f MB' % (os.path.getsize(os.path.join(REPO, 'build', 'home-isle.html')) / 1e6)]]
    if 'think' in M3B: rows.append(['Thinking, standing (Phone)', M3B.get('think3', '?'), M3B['think']])
    im = panel(40 + 40 * len(rows) + 160); d = ImageDraw.Draw(im); cw = [460, 290, 290]; y = 12
    for i, row in enumerate(rows):
        x = 16
        if i % 2 == 1: d.rectangle([8, y - 4, W - 8, y + 32], fill=(30, 24, 46))
        for j, c in enumerate(row): d.text((x, y), c, font=F(20, i == 0 or j == 2), fill=GOLD if i == 0 else (INK if j != 1 else DIM)); x += cw[j]
        y += 38
    y += 6
    y = wrap(d, (24, y), M3B.get('note', ''), F(17), DIM, W - 48)
    return [head('6. The numbers', 'Triangles a frame, as in step 3 (640 x 400). The phone aim is under 2.1 M.'), im.crop((0, 0, W, y + 8))]


def main():
    title = panel(132); d = ImageDraw.Draw(title)
    d.text((28, 16), 'Home Isle, step 3b (stage A)', font=F(42, True), fill=GOLD); d.text((28, 68), 'One altar, from the first camp altar to leaving Home Isle', font=F(25), fill=INK)
    d.text((28, 102), 'Altars of Thariea · Dec 9, 2026 · build/home-isle.html · checks: %s' % GP['summary'], font=F(18), fill=DIM)
    parts = [title] + pictures() + pace() + numbers()
    H = sum(p.size[1] for p in parts) + 3 * len(parts)
    print('sheet height', H)
    if H > 7900: raise SystemExit('too tall: %d' % H)
    sheet = Image.new('RGB', (W, H), BG); y = 0
    for p in parts: sheet.paste(p, (0, y)); y += p.size[1] + 3
    sheet.save(os.path.join(OUTD, 'home-isle-3b-sheet.jpg'), quality=86); print('saved', H)


if __name__ == '__main__':
    main()
