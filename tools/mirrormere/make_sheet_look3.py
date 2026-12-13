#!/usr/bin/env python3
"""make_sheet_look3.py: Mirrormere's look pass 3 sheet, docs/mirrormere/look-3/before-after-sheet.jpg: 1080 wide, for the
phone. Made from pass 2's make_sheet_look2.py (unchanged). BEFORE above AFTER, Laptop first:
  1. the start zoomed on the great arch (a crop of L01 and the 12-degree telephoto N01), then the views this pass is about
     (the start, the water at cliffs' feet, the lodge's bank, the lily pads, the dais), each full width
  2. every other Laptop view, two to a row (each column: BEFORE above AFTER)
  3. the Phone views (BEFORE row above AFTER row)
  4. the numbers (results-look3-timing.json, results-measure-look3.json and pass 2's results-measure-look2-after.json)
    python3 -I tools/mirrormere/make_sheet_look3.py"""
import json, os
from PIL import Image, ImageDraw, ImageFont
REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
D = os.path.join(REPO, 'docs', 'mirrormere', 'look-3'); T = os.path.join(REPO, 'tests', 'mirrormere')
V = json.load(open(os.path.join(T, 'look3_views.json')))
W = 1080
def font(sz):
    for f in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf'):
        if os.path.exists(f): return ImageFont.truetype(f, sz)
    return ImageFont.load_default()
F1, F2, F3 = font(34), font(26), font(21)
NAMES = {
 'L01-start': 'The start', 'L02-lodge-and-bank-from-north-jetty': 'The lodge and its bank, from the north jetty',
 'L03-lodge-from-lake': 'The lodge from the lake', 'L04-inside-lodge-at-bank': 'Inside the lodge, looking at the bank',
 'L05-north-arm-cliffs-from-start': 'From the start, up the north arm', 'L06-cliff-face-from-10m': 'A cliff face from 10 m (swimming)',
 'L07-cliff-from-water-at-its-foot': 'A cliff from the water at its foot', 'L08-far-shore-from-island-north': 'The far shore from the island: north',
 'L09-far-shore-from-island-east': 'The far shore from the island: east', 'L10-far-shore-from-island-south': 'The far shore from the island: south',
 'L11-far-shore-from-island-west': 'The far shore from the island: west', 'L12-standing-stones-to-island': 'From the standing stones to the island',
 'L13-cairn-1-across-crater': 'From cairn 1 across the crater', 'L14-landing-beach': 'The landing beach, from the water',
 'L15-west-border': 'The west border', 'L16-glare-island-toward-moon': 'By the island, toward the moon',
 'L17-jetty-end-looking-back': 'The south jetty end, looking back',
 'M01-lake-from-start-low': 'The lake from the start, looking low', 'M02-lodge-floor-round-window': "From the lodge's floor, through the round window",
 'M03-jetty-end-across': "From the north jetty's end, across the lake", 'M04-stones-rite-view': 'From the standing stones (the rite)',
 'M05-rim-down-on-lake': 'From the rim, down on the lake', 'M06-arch-from-dais-edge': "The arch from the dais' edge, and its reflection",
 'M07-steep-bank-8m': 'A steep bank near the start', 'M08-forest-1': 'Thick forest 1', 'M09-forest-2': 'Thick forest 2', 'M10-forest-3': 'Thick forest 3',
 'N01-start-arch-zoom': 'The start, zoomed on the arch (a 12-degree telephoto)', 'N03-cliff-foot-west': 'Water at a cliff\'s foot: west',
 'N04-cliff-foot-east': 'Water at a cliff\'s foot: east', 'N05-cliff-foot-north': 'Water at a cliff\'s foot: north', 'N06-lily-pads-close': 'Lily pads, close',
 'Q1-lake-from-start-low': 'Lake, low', 'Q2-stones-rite-view': 'Stones', 'Q3-forest-1': 'Forest', 'Q4-start-arch-zoom': 'Start, zoomed', 'Q5-cliff-face-from-10m': 'Cliff, 10 m',
 'P1-start': 'Start', 'P2-lodge-close': 'Lodge', 'P3-far-shore-from-island-north': 'Island, N', 'P4-west-border': 'Border'}
KEY = ['L01-start', 'N01-start-arch-zoom', 'M01-lake-from-start-low', 'L05-north-arm-cliffs-from-start', 'L06-cliff-face-from-10m', 'N03-cliff-foot-west', 'N04-cliff-foot-east',
       'N05-cliff-foot-north', 'L07-cliff-from-water-at-its-foot', 'L08-far-shore-from-island-north', 'L03-lodge-from-lake', 'L14-landing-beach', 'L04-inside-lodge-at-bank',
       'L02-lodge-and-bank-from-north-jetty', 'N06-lily-pads-close', 'L17-jetty-end-looking-back', 'M06-arch-from-dais-edge', 'M03-jetty-end-across', 'M04-stones-rite-view']
blocks = []
def title(t, f=F1, h=56, col=(255, 236, 200)):
    im = Image.new('RGB', (W, h), (18, 16, 28)); ImageDraw.Draw(im).text((16, (h - f.size) // 2 - 2), t, font=f, fill=col); return im
def label(im, lab, f=F2):
    d = ImageDraw.Draw(im); w = int(d.textlength(lab, font=f)) + 20; d.rectangle((im.width - w - 8, 8, im.width - 8, 8 + f.size + 12), fill=(0, 0, 0))
    d.text((im.width - w + 2, 12), lab, font=f, fill=(255, 210, 120) if lab.startswith('AFTER') else (200, 200, 200)); return im
blocks.append(title('Mirrormere look pass 3 (Dec 12, 2026)', font(40), 74))
blocks.append(title('BEFORE (pass 2) above, AFTER (pass 3) below. Laptop setting (1280 x 720) first.', F3, 40, (210, 210, 230)))
# 1. the arch from the start: a crop of L01 round the island, 3 times larger (as the coordinator's zoom)
blocks.append(title('The start: the great arch across the lake (L01, cut out and enlarged 3 times)', F2, 46))
for which in ('before', 'after'):
    p = os.path.join(D, which, 'L01-start.jpg')
    if os.path.exists(p):
        im = Image.open(p).convert('RGB').crop((460, 200, 820, 400)).resize((W, 600), Image.LANCZOS); blocks.append(label(im, which.upper()))
def full(n):
    b, a = os.path.join(D, 'before', n + '.jpg'), os.path.join(D, 'after', n + '.jpg')
    if not (os.path.exists(b) and os.path.exists(a)): return
    blocks.append(title(n[:3] + '  ' + NAMES.get(n, n), F2, 46))
    for p, lab in ((b, 'BEFORE'), (a, 'AFTER')): blocks.append(label(Image.open(p).convert('RGB').resize((W, round(W * 720 / 1280)), Image.LANCZOS), lab))
for n in KEY: full(n)
# 2. the other Laptop views, two to a row
rest = [v['name'] for v in V['laptop'] if v['name'] not in KEY]
blocks.append(title('The other Laptop views (each column: BEFORE above AFTER)', F2, 50))
cw = W // 2; chh = round(cw * 720 / 1280)
for i in range(0, len(rest), 2):
    pair = rest[i:i + 2]; row = Image.new('RGB', (W, 34 + 2 * chh + 4), (18, 16, 28)); d = ImageDraw.Draw(row)
    for k, n in enumerate(pair):
        d.text((k * cw + 6, 6), n[:3] + ' ' + NAMES.get(n, n), font=F3, fill=(230, 230, 240))
        for j, which in enumerate(('before', 'after')):
            p = os.path.join(D, which, n + '.jpg')
            if os.path.exists(p): row.paste(label(Image.open(p).convert('RGB').resize((cw, chh), Image.LANCZOS), which.upper(), F3), (k * cw, 34 + j * (chh + 4)))
    blocks.append(row)
# 3. the Phone views
blocks.append(title('Phone setting (412 x 915, touch): BEFORE row above AFTER row', F2, 50))
ph = [v['name'] for v in V['phone']]
for part in (ph[:5], ph[5:]):
    if not part: continue
    cw = W // 5; chh = round(cw * 915 / 412)
    for which in ('before', 'after'):
        row = Image.new('RGB', (W, chh + 30), (18, 16, 28)); d = ImageDraw.Draw(row)
        for i, n in enumerate(part):
            p = os.path.join(D, which, n + '.jpg')
            if os.path.exists(p): row.paste(Image.open(p).convert('RGB').resize((cw, chh), Image.LANCZOS), (i * cw, 30))
            d.text((i * cw + 4, 5), which.upper() + ': ' + NAMES.get(n, n), font=font(17), fill=(255, 210, 120) if which == 'after' else (200, 200, 200))
        blocks.append(row)
# 4. the numbers
def res(name):
    p = os.path.join(T, name); return json.load(open(p)) if os.path.exists(p) else {}
tm = res('results-look3-timing.json'); lines = ['The numbers (this machine: no graphics chip, so it draws in software)', '']
for s in ('laptop', 'phone'):
    c = tm.get('cost', {}).get(s)
    if c:
        lines.append('%s, gliding (12 stops on 3 gliding circles, %s):' % (s.capitalize(), 'each drawn 5 times, two rounds, in turns' if s == 'laptop' else 'each drawn 3 times, one round only'))
        lines.append('   a frame: before the Mirror %s, pass 2 %s, now %s ms' % tuple(' / '.join(str(x) for x in c[p]['glide_ms']) for p in ('before', 'pass2', 'now')))
        lines.append('   the water\'s own share: %s, %s, %s ms' % tuple(' / '.join(str(x) for x in c[p]['glide_water_ms']) for p in ('before', 'pass2', 'now')))
        lines.append('   so the Mirror adds: pass 2 +%.1f%%, now +%.1f%% (average of the rounds)' % (c['pass2']['adds_pct'], c['now']['adds_pct']))
    pn = tm.get('panel', {}).get(s)
    if pn:
        lines.append('%s, the test panel\'s gliding row ("chip" ms): before %s, pass 2 %s, now %s' % ((s.capitalize(),) + tuple(' / '.join(str(x) for x in pn[p]['glide_chip']) for p in ('before', 'pass2', 'now'))))
        if s == 'laptop': lines.append('   (round 2 of pass 2 and now ran next morning after a restart, on a faster machine: compare round 1 with round 1)')
        lines.append('   standing: before %s, pass 2 %s, now %s' % tuple(' / '.join(str(x) for x in pn[p]['stand_chip']) for p in ('before', 'pass2', 'now')))
ma, mb = res('results-measure-look3.json'), res('results-measure-look2-after.json')
for s in ('laptop', 'phone'):
    if s in ma and s in mb:
        B, A = mb[s], ma[s]
        lines.append('%s triangles: average %.2f M -> %.2f M, heaviest %.2f M -> %.2f M, draw calls %d -> %d' % (s.capitalize(), B['mean'] / 1e6, A['mean'] / 1e6, B['heaviest'][0]['tris'] / 1e6, A['heaviest'][0]['tris'] / 1e6, B['calls_mean'], A['calls_mean']))
im = Image.new('RGB', (W, 40 + 32 * len(lines)), (18, 16, 28)); d = ImageDraw.Draw(im)
for i, t in enumerate(lines): d.text((16, 16 + 32 * i), t, font=font(18) if i else F2, fill=(230, 230, 240))
blocks.append(im)
H = sum(b.height + 6 for b in blocks); sheet = Image.new('RGB', (W, H), (8, 8, 12)); y = 0
for b in blocks: sheet.paste(b, (0, y)); y += b.height + 6
sheet.save(os.path.join(D, 'before-after-sheet.jpg'), quality=82); print('sheet', sheet.size)
