#!/usr/bin/env python3
"""make_sheet3d.py: Home Isle step 3d's proof sheet (the bridge of thread, the lifted island) for the phone: 1080 px wide, at most 7,900 px tall.
    python3 -I tools/home-isle/make_sheet3b.py
Reads the pictures in docs/home-isle/step-3b/screenshots/ and the results: results-growth-phone-step3b.json,
results-pace-step3b.json, results-measure-step3b.json, results-measure-step3.json (step 3's, to compare),
results-save-step3b.json. Writes docs/home-isle/step-3b/home-isle-3b-sheet.jpg."""
import glob, json, os
from PIL import Image, ImageDraw, ImageFont
REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
OUTD = os.path.join(REPO, 'docs', 'home-isle', 'step-3d'); SH = os.path.join(OUTD, 'screenshots'); T = os.path.join(REPO, 'tests', 'home-isle')
F = lambda s, b=False: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if b else ''), s)
W = 1080; BG = (18, 14, 28); GOLD = (240, 201, 122); INK = (236, 228, 244); DIM = (185, 172, 205); WARN = (255, 170, 120)
J = lambda f: json.load(open(os.path.join(T, f)))
GP, PACE, M3B, M3 = J('results-kore.json'), J('results-pace-step3d.json'), J('results-measure-step3d.json'), J('results-measure-step3c.json')
KO, TH = J('results-kore.json'), J('results-cast-think.json')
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
    ("1. The Weaver's Rite gives the Basket of yarn", 'Phone, 412 x 915. Every tap on the page\'s own buttons.', [
        ('cast-rite-loom', "The Weaver's Rite, near the start: swap silks into the tapestry's order."),
        ('cast-rite-loom-solved', 'Solved: "The shrine kindles. The Basket of yarn is yours." No spell.'),
        ('basket-1-on-the-altar', 'At a camp altar: the basket set. It teaches Threadbridge to Kore only.'),
        ('basket-2-kore-chooser', "Switched to Kore: the bridge of thread is in her chooser. Never in Io's.")]),
    ("2. The Drift's fifth island, lifted to 220 m", None, [
        ('kore-1-island-from-the-garden', 'From the Sky Garden (90 m), looking up: the island 130 m overhead.'),
        ('kore-2-io-best-falls-short', "Io's best try from the garden, every spell stacked: 181.6 m, the island still far above."),
        ('kore-3-kore-stair-of-thread', 'Kore: leap, bridge, stand, leap, bridge. A stair of thread.'),
        ('kore-4-kore-on-the-island', 'Five bridges, about 32 s: Kore on the island (Io follows her up).')]),
    (None, None, [
        ('kore-5-shards-waiting', 'Waiting there: the Splintered shards (they teach Kore\'s Last Laugh).'),
        ('kore-6-view-down', 'The view down to the Sky Garden.'),
        ('cast-great-altar-rites-missing', 'The great altar: Glasswater now central with the Star Orrery and Borrowed Flame.'),
        ('cast-chooser-open', "Io's chooser: what she can cast, where each comes from.")]),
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
    base = {'shrine': 'kindled +15', 'rite': 'rite', 'landmark': 'found +20', 'camp': 'raised', 'find': 'took', 'great': 'lit', 'exit': 'out'}[r['kind']]
    t = [x.replace(' for good', '').replace(' (bar filled)', '') for x in did]
    if r['kind'] in ('great', 'exit', 'rite'): return '; '.join(t)
    return '; '.join([base] + t)


def reach():
    out = [head("3. How high Io can get, and Kore's climb", 'Measured on the page, with every spell Io can get here.')]
    rows = [['Io\'s attempt (all spells but the bridge)', 'from', 'highest', 'near it']]
    names = {'leap': 'Jump, Moonleap, glide', 'well': 'Updraft well, Moonleap, Vinecall, Moonleap, Starfold x2', 'windcall': 'Windcall, Moonleap, Vinecall, Moonleap, Starfold x2',
             'windcallAir': 'Windcall cast in the air (refused)', 'rim': 'The same chain from the rim, then glide'}
    for k, v in KO['io'].items():
        rows.append([names.get(k, k), str(v.get('from', '')).replace('the garden, ', 'garden ').replace("the garden's updraft well", 'garden well').split(',')[0], '%.1f m' % v['maxY'], ('%.1f m' % v['maxNear']) if v.get('maxNear') is not None else '-'])
    out.append(table(rows, [520, 200, 160, 160], size=17))
    k = KO['kore']; im = panel(130); d = ImageDraw.Draw(im)
    y = wrap(d, (24, 8), 'The island stands at %.1f m: %.1f m above Io\'s best anywhere (the rim, 325 m away) and %.1f m above her best near it. Kore: %d bridges, standing at %s m, then a leap and a glide: %.0f s from the garden by touch (the bridge waits 4 s; she stands still on each).' % (KO['island']['y'], KO['island']['y'] - KO['ioBest'], KO['island']['y'] - max(v.get('maxNear') or 0 for v in KO['io'].values()), k['casts'], ', '.join('%.0f' % b for b in k['bridges']), k['seconds']), F(18), INK, W - 48)
    out.append(im.crop((0, 0, W, y + 6)))
    return out


def pace():
    rows = [['#', 'min', 'XP', 'Lv', 'where', 'what happened', 'altar set (pieces · candles)']]
    P = PACE
    for r in P['rows']:
        alt = ('%d · %d' % (len(r['altar']), r['candles'])) + (('  SET %d: %s' % (r['set']['changed'], r['set'].get('because', 'lit'))) if r['set'] else '')
        rows.append([r['n'], '%.1f' % r['minute'], r['xp'], r['level'], r['name'].replace(' (', ', ').rstrip(')'), short(r), alt])
    heavy = {i + 1 for i, r in enumerate(P['rows']) if r['heavy']}
    out = [head('4. The pace: the shortest sensible path to leaving', 'Real distances, run at 7 m/s, the rites\' puzzles timed by guess. Straight lines: a lower bound.')]
    out.append(table(rows, [36, 58, 50, 34, 230, 410, 262], size=14, hl=lambda i: i in heavy))
    E = P['everything']; ev = [r for r in E['rows'] if r['set']]
    im = panel(420); d = ImageDraw.Draw(im); y = 8
    y = wrap(d, (24, y), 'Shortest: %.1f minutes to light the great altar (%.1f to the end card), %d m, %d sets of the altar. Doing everything first: %.1f minutes (great altar at %.1f), %d m, %d sets.' % (P['greatAt']['minute'], P['minutes'], P['metres'], P['sets'], E['minutes'], E['greatAt']['minute'], E['metres'], E['sets']), F(19, True), INK, W - 48)
    y = wrap(d, (24, y), 'Every set when doing everything: ' + '; '.join('%.1f min, %d changed (%s)' % (r['minute'], r['set']['changed'], r['set']['why'] or 'nothing new') for r in ev) + '.', F(17), DIM, W - 48)
    hv = [r for r in E['rows'] if r['heavy']]
    y = wrap(d, (24, y), 'A bar filling with 3 or more pieces changed at once: on the shortest path %s; doing everything %s. Most big swaps come from new pieces found, not from a bar filling. The bar stops at 180 XP, after %.1f minutes on the shortest path; the island now holds 525 XP (345 before the rites), so about two-thirds of it is earned with the bar stopped (it still teaches).' % (', '.join('%.1f min (%d changed)' % (r['minute'], r['set']['changed']) for r in P['rows'] if r['heavy']) or 'none', ', '.join('%.1f min (%d changed)' % (r['minute'], r['set']['changed']) for r in hv) or 'none', [r for r in P['rows'] if r['level'] == 3][0]['minute']), F(17), INK, W - 48)
    y = wrap(d, (24, y), 'Seconds counted for each thing done (proposals): raise 3, kindle 2, take 2, wear 8, set 9 plus 15 a piece changed, light the great altar 12; the rites 45 to 90 each (Borrowed Flame 45, Briar Bell 60, Glasswater 90, Weaver\'s 45, Star Orrery 60, Alderroot 60). Climbing counts at the run speed; walls, water and paths are not counted.', F(16), DIM, W - 48)
    out.append(im.crop((0, 0, W, y + 6)))
    return out


def numbers():
    f = lambda v: '%.2f M' % (v / 1e6)
    pa, pb = M3['phone'], M3B['phone']
    q, b = TH['noSpells_ms'], TH['spellsInTheAir_ms']
    rows = [['', 'Phone, stage B', 'Phone, now'],
            ['Average of 120 views', f(pa['mean']), f(pb['mean'])],
            ['Heaviest of the 120 (aim under 2.1 M)', f(pa['heaviest'][0]['tris']), f(pb['heaviest'][0]['tris'])],
            ['Page size', '15.70 MB', '%.2f MB' % (os.path.getsize(os.path.join(REPO, 'build', 'home-isle.html')) / 1e6)],
            ['Thinking, no spells (stage B)', '%.1f ms' % (sum(q) / len(q)), 'not changed'],
            ['Thinking, spells flying (stage B)', '%.1f ms' % (sum(b) / len(b)), 'not changed']]
    im = panel(40 + 40 * len(rows) + 160); d = ImageDraw.Draw(im); cw = [460, 290, 290]; y = 12
    for i, row in enumerate(rows):
        x = 16
        if i % 2 == 1: d.rectangle([8, y - 4, W - 8, y + 32], fill=(30, 24, 46))
        for j, c in enumerate(row): d.text((x, y), c, font=F(20, i == 0 or j == 2), fill=GOLD if i == 0 else (INK if j != 1 else DIM)); x += cw[j]
        y += 38
    y += 6
    y = wrap(d, (24, y), M3B.get('note', ''), F(17), DIM, W - 48)
    return [head('5. The numbers', 'Triangles a frame, as before (640 x 400).'), im.crop((0, 0, W, y + 8))]


def main():
    title = panel(132); d = ImageDraw.Draw(title)
    d.text((28, 16), 'Home Isle, step 3d', font=F(42, True), fill=GOLD); d.text((28, 68), 'The bridge of thread is Kore\'s: a place only it reaches', font=F(25), fill=INK)
    d.text((28, 102), 'Altars of Thariea · Dec 9, 2026 · build/home-isle.html · checks: %s' % GP['summary'], font=F(18), fill=DIM)
    parts = [title] + pictures() + reach() + pace() + numbers()
    H = sum(p.size[1] for p in parts) + 3 * len(parts)
    print('sheet height', H)
    if H > 7900: raise SystemExit('too tall: %d' % H)
    sheet = Image.new('RGB', (W, H), BG); y = 0
    for p in parts: sheet.paste(p, (0, y)); y += p.size[1] + 3
    sheet.save(os.path.join(OUTD, 'home-isle-3d-sheet.jpg'), quality=86); print('saved', H)


if __name__ == '__main__':
    main()
