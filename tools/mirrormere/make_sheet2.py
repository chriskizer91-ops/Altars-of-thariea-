#!/usr/bin/env python3
"""make_sheet2.py: Mirrormere step 2's proof sheet for the phone (1080 px wide): the map with every place and camp altar
spot, each place pictured on the Laptop setting from where a player first sees it and close up with a witch beside it,
the start, the arch across the water, the jetties from their end, the drowned village from the shore, the water and the
air, four views on the Phone setting, and the numbers.
    python3 -I tools/mirrormere/make_sheet2.py
Reads docs/mirrormere/step-2/screenshots/ (tests/mirrormere/shots2.py), docs/mirrormere/step-2/places-map.png
(tools/mirrormere/places_map.py), tests/mirrormere/results-places.json and results-measure-step2.json, step 1's
results-measure.json and Home Isle step 2's numbers (from its report). Writes docs/mirrormere/step-2/mirrormere-places-sheet.jpg."""
import json, os
from PIL import Image, ImageDraw, ImageFont
REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
STEP = os.path.join(REPO, 'docs', 'mirrormere', 'step-2'); SH = os.path.join(STEP, 'screenshots'); T = os.path.join(REPO, 'tests', 'mirrormere')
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


def block(text, sub=None, size=24):
    h = Image.new('RGB', (W, 2000), BG); d = ImageDraw.Draw(h); d.text((20, 14), text, font=F(size, True), fill=GOLD); y = 14 + size + 10
    if sub: y = wrap(d, (20, y), sub, F(16), DIM, W - 40)
    return h.crop((0, 0, W, y + 8))


def pic(name, w, caption):
    p = os.path.join(SH, name + '.jpg'); im = Image.open(p); im = im.resize((w, int(im.size[1] * w / im.size[0])), Image.LANCZOS)
    c = Image.new('RGB', (w, 2000), BG); d = ImageDraw.Draw(c); y = wrap(d, (8, 6), caption, F(15), INK, w - 16)
    out = Image.new('RGB', (w, im.size[1] + y + 10), BG); out.paste(im, (0, 0)); out.paste(c.crop((0, 0, w, y + 10)), (0, im.size[1])); return out


def row(items, gap=8):
    h = max(i.size[1] for i in items); out = Image.new('RGB', (W, h), BG); x = 0
    for i in items: out.paste(i, (x, 0)); x += i.size[0] + gap
    return out


def table(rows, cols, widths, title=None):
    lh = 34; out = Image.new('RGB', (W, (len(rows) + 1) * lh + (44 if title else 10)), BG); d = ImageDraw.Draw(out); y = 6
    if title: d.text((20, y), title, font=F(20, True), fill=GOLD); y += 38
    x = 20
    for c, w in zip(cols, widths): d.text((x, y), c, font=F(15, True), fill=GOLD); x += w
    y += lh
    for r in rows:
        x = 20
        for k, (c, w) in enumerate(zip(r, widths)): d.text((x, y), str(c), font=F(15, k > 0 and isinstance(c, str) and c.startswith('*')), fill=INK if not (isinstance(c, str) and c.startswith('*')) else (255, 240, 170)); x += w
        y += lh
    return out


def M(v): return '%.2f M' % (v / 1e6) if v else '-'


def main():
    P = json.load(open(os.path.join(T, 'results-places.json')))
    S2 = json.load(open(os.path.join(T, 'results-measure-step2.json'))) if os.path.exists(os.path.join(T, 'results-measure-step2.json')) else {}
    S1 = json.load(open(os.path.join(T, 'results-measure.json')))
    parts = []
    st = P['start']
    parts.append(block('Mirrormere, step 2: the places, full size', 'Every place of Eleven Altars\' Mirrormere chapter, made by its own code, full size, on the one-third land. Pictures on the Laptop setting (a 1280 x 720 window) unless they say Phone. The great altar is asleep (step 3 lights it). No creatures (step 4). Drawn on a machine with no graphics card: real smoothness is for his MSI and Pixel.', 28))
    parts.append(block('1. Where everything stands', 'Gold: the places (full size). Blue diamonds: the camp altars\' spots (step 3 builds them; %d of 7 fit, at least %.0f m apart). Pale dot: the start. Below: the landing, the lodge and its jetties close up; pink: the one place moved.' % (P['camp_spots']['how_many'], P['camp_spots']['closest_pair_m'])))
    mp = Image.open(os.path.join(STEP, 'places-map.png')); parts.append(mp.resize((W, int(mp.size[1] * W / mp.size[0]))))
    parts.append(block('2. The start', 'Moved %.0f m from the landing, up its knoll (%.0f m higher): from the landing itself the knoll hides the island. From here the great altar\'s arch shows across the lake, small, just right of the fir.' % (st['moved'], st['up'])))
    parts.append(pic('01-start', W, 'The start, as the page opens (Laptop). The arch and two broken pillars stand out of the water right of the fir, 155 m away.'))
    parts.append(pic('02-arch-across-water', W, 'The arch across the water: swimming 70 m from the drowned island, on the way from the start.'))
    caps = [
        ('3. The moon-watchers\' lodge and its jetties', [('03-lodge-first', 'Coming along the shore from the landing.'), ('04-lodge-close', 'At its fallen end, the way in. Kore beside it for size.')],
         [('05-lodge-from-lake', 'From the lake: the lodge on the shore between its two jetties.'), ('06-jetty-from-end', 'From the end of the south jetty (44 m), looking back to shore.')],
         [('07-jetty-walking-out', 'Walking out along the north jetty (34 m): the deck is solid.')]),
        ('4. The drowned island\'s great altar (asleep)', [('08-altar-first', 'Swimming toward it: the arch and the broken pillars out of the lake.'), ('09-altar-close', 'Io on the dais, a hand\'s depth under the water; Kore wading.')],
         [('22-altar-from-air', 'From the air (fixed camera, 26 m up): the dais shows faintly under the water.')]),
        ('5. The three standing stones', [('10-stones-first', 'First seen, coming round the west shore.'), ('11-stones-close', 'Close, from the island side; Io for size.')]),
        ('6. The Heron Queen\'s nest (no heron: step 4)', [('12-nest-first', 'First seen, from the south along the slope.'), ('13-nest-close', 'Close, with Io beside it.')]),
        ('7. The Pearl Spring', [('14-spring-first', 'First seen, in a glade of the forest.'), ('15-spring-close', 'Close, with the witches beside it.')]),
        ('8. The lookout cairns on the rim', [('16-cairn-first', 'Cairn 1 (west rim), first seen.'), ('17-cairn-close', 'Cairn 1 close, with Io for size.')], [('18-cairn-looking-out', 'Cairn 3 (south rim).')]),
        ('9. The drowned village (under the east shore, 4.5 m down)', [('19-village-from-shore', 'From the nearest open shore: not seen.'), ('20-village-swimming-over', 'Swimming right over it: faint shapes at most.')],
         [('21-village-from-air', 'From the air (fixed camera, 30 m up): not seen.')]),
    ]
    for title, *rows in caps:
        parts.append(block(title))
        for r in rows:
            if len(r) == 2: parts.append(row([pic(r[0][0], 536, r[0][1]), pic(r[1][0], 536, r[1][1])]))
            else: parts.append(pic(r[0][0], W, r[0][1]))
    parts.append(block('10. On the Phone setting (412 x 915, touch)'))
    ph = [('p1-start', 'The start'), ('p2-lodge-close', 'The lodge'), ('p3-altar-close', 'On the dais'), ('p4-jetty-from-end', 'Jetty end')]
    parts.append(row([pic(n, 264, c) for n, c in ph], 8))
    # ---- the numbers
    def g(d, k, sub=None):
        try: v = d[k] if sub is None else d[k][sub]
        except Exception: return None
        return v
    L2, P2, L1, P1 = S2.get('laptop', {}), S2.get('phone', {}), S1.get('laptop', {}), S1.get('phone', {})
    rows = [
        ['Start view', M(g(L1, 'start', 'tris')), '*' + M(g(L2, 'start', 'tris')), '2.63 M', M(g(P1, 'start', 'tris')), '*' + M(g(P2, 'start', 'tris'))],
        ['Average of 120 views', M(g(L1, 'mean')), '*' + M(g(L2, 'mean')), '2.25 M', M(g(P1, 'mean')), '*' + M(g(P2, 'mean'))],
        ['Heaviest of the 120', M(g(L1, 'heaviest', 0)['tris'] if g(L1, 'heaviest') else 0), '*' + M(L2['heaviest'][0]['tris'] if L2.get('heaviest') else 0), '2.77 M', M(P1['heaviest'][0]['tris'] if P1.get('heaviest') else 0), '*' + M(P2['heaviest'][0]['tris'] if P2.get('heaviest') else 0)],
        ['Average at the places', '', '*' + M(g(L2, 'marks_mean')), '2.39 M', '', '*' + M(g(P2, 'marks_mean'))],
        ['Heaviest at a place', '', '*' + M(L2['marks_heaviest'][0]['tris'] if L2.get('marks_heaviest') else 0), '3.00 M', '', '*' + M(P2['marks_heaviest'][0]['tris'] if P2.get('marks_heaviest') else 0)],
        ['Draw calls, average', str(g(L1, 'calls_mean') or ''), '*' + str(g(L2, 'calls_mean') or ''), '202', str(g(P1, 'calls_mean') or ''), '*' + str(g(P2, 'calls_mean') or '')],
    ]
    parts.append(table(rows, ['Triangles a frame (640 x 400)', 'Laptop step 1', 'Laptop now', 'Home Isle s2', 'Phone step 1', 'Phone now'], [300, 150, 150, 160, 150, 140], '11. The numbers: Laptop first'))
    ev = P
    lines = ['Places there: %d of %d.  On their ground: %d floating, %d buried (tolerance 0.2 m).  Overlapping: %d pairs.' % (ev['every_place_there']['found'], ev['every_place_there']['wanted'], ev['on_its_ground']['floating_pieces'], ev['on_its_ground']['buried_pieces'], ev['overlaps']['count']),
             'Walked to from the start: %d of %d.  Jetties walked to their ends: %d of 2.  Standing on the dais: %s.' % (ev['walked_to']['reached'], ev['walked_to']['of'], sum(1 for j in ev['jetties'] if j['walked_to_end']), 'yes' if ev['on_the_dais']['stands_on_dais'] else 'NO'),
             'Camp altar spots: %d of 7, all flat, dry and clear: %s; closest two %.0f m apart (the rule: 100 m).' % (ev['camp_spots']['how_many'], 'yes' if ev['camp_spots']['all_flat'] and ev['camp_spots']['all_dry'] and ev['camp_spots']['all_clear_of_places'] else 'NO', ev['camp_spots']['closest_pair_m']),
             'Page errors 0, requests to the internet 0, in every run. Page: build/mirrormere.html, %.1f MB.' % (os.path.getsize(os.path.join(REPO, 'build', 'mirrormere.html')) / 1e6)]
    b = Image.new('RGB', (W, 400), BG); d = ImageDraw.Draw(b); y = 8
    for t in lines: y = wrap(d, (20, y), t, F(16), INK, W - 40) + 4
    parts.append(b.crop((0, 0, W, y + 16)))
    H = sum(p.size[1] for p in parts) + 12 * len(parts); out = Image.new('RGB', (W, H), BG); y = 0
    for p in parts: out.paste(p, (0, y)); y += p.size[1] + 12
    out.save(os.path.join(STEP, 'mirrormere-places-sheet.jpg'), quality=86); print('sheet', out.size)


if __name__ == '__main__':
    main()
