#!/usr/bin/env python3
"""make_sheet_look.py: Mirrormere's look pass 1 sheet, docs/mirrormere/look-1/before-after-sheet.jpg: 1080 wide, for the
phone. Each view from tests/mirrormere/look_views.json: its name, the 'before' picture above the 'after' one (Laptop
views first, then the Phone views side by side), then the numbers (tests/mirrormere/results-measure-look1-*.json and
results-panel-look1*.json). Run after look_shots.py before/after and the measures:
    python3 -I tools/mirrormere/make_sheet_look.py"""
import json, os
from PIL import Image, ImageDraw, ImageFont
REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
D = os.path.join(REPO, 'docs', 'mirrormere', 'look-1'); T = os.path.join(REPO, 'tests', 'mirrormere')
V = json.load(open(os.path.join(T, 'look_views.json')))
W = 1080
def font(sz):
    for f in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf'):
        if os.path.exists(f): return ImageFont.truetype(f, sz)
    return ImageFont.load_default()
F1, F2, F3 = font(34), font(26), font(22)
NAMES = {
 'L01-start': 'The start', 'L02-lodge-and-bank-from-north-jetty': 'The lodge and its bank, from the north jetty',
 'L03-lodge-from-lake': 'The lodge from the lake', 'L04-inside-lodge-at-bank': 'Inside the lodge, looking at the bank',
 'L05-north-arm-cliffs-from-start': 'From the start, up the north arm', 'L06-cliff-face-from-10m': 'A cliff face from 10 m (swimming)',
 'L07-cliff-from-water-at-its-foot': 'A cliff from the water at its foot', 'L08-far-shore-from-island-north': 'The far shore from the island: north',
 'L09-far-shore-from-island-east': 'The far shore from the island: east', 'L10-far-shore-from-island-south': 'The far shore from the island: south (toward the moon)',
 'L11-far-shore-from-island-west': 'The far shore from the island: west', 'L12-standing-stones-to-island': 'From the standing stones to the island',
 'L13-cairn-1-across-crater': 'From cairn 1 across the crater', 'L14-landing-beach': 'The landing beach, from the water',
 'L15-west-border': 'The west border, where the wind holds her', 'L16-glare-island-toward-moon': 'By the island, toward the moon (the glare)',
 'L17-jetty-end-looking-back': 'The south jetty end, looking back',
 'P1-start': 'Start', 'P2-lodge-close': 'Lodge', 'P3-far-shore-from-island-north': 'Island, N', 'P4-west-border': 'Border'}
blocks = []
def title(t, f=F1, h=56, col=(255, 236, 200)):
    im = Image.new('RGB', (W, h), (18, 16, 28)); ImageDraw.Draw(im).text((16, (h - f.size) // 2 - 2), t, font=f, fill=col); return im
blocks.append(title('Mirrormere look pass 1 (Dec 12, 2026)', font(40), 74))
blocks.append(title('Each view: BEFORE above, AFTER below. Laptop setting (1280 x 720) first.', F3, 40, (210, 210, 230)))
for v in V['laptop']:
    n = v['name']; b, a = os.path.join(D, 'before', n + '.jpg'), os.path.join(D, 'after', n + '.jpg')
    if not (os.path.exists(b) and os.path.exists(a)): continue
    blocks.append(title(n[:3] + '  ' + NAMES.get(n, n), F2, 46))
    for p, lab in ((b, 'BEFORE'), (a, 'AFTER')):
        im = Image.open(p).convert('RGB').resize((W, round(W * 720 / 1280)), Image.LANCZOS); d = ImageDraw.Draw(im)
        d.rectangle((W - 150, 8, W - 10, 46), fill=(0, 0, 0)); d.text((W - 140, 12), lab, font=F2, fill=(255, 210, 120) if lab == 'AFTER' else (200, 200, 200))
        blocks.append(im)
blocks.append(title('Phone setting (412 x 915, touch): BEFORE on the top row, AFTER below', F2, 50))
ph = [v['name'] for v in V['phone']]; cw = W // len(ph); chh = round(cw * 915 / 412)
for which in ('before', 'after'):
    row = Image.new('RGB', (W, chh + 34), (18, 16, 28)); d = ImageDraw.Draw(row)
    for i, n in enumerate(ph):
        p = os.path.join(D, which, n + '.jpg')
        if os.path.exists(p): row.paste(Image.open(p).convert('RGB').resize((cw, chh), Image.LANCZOS), (i * cw, 34))
        d.text((i * cw + 6, 6), which.upper() + ': ' + NAMES.get(n, n), font=F3, fill=(255, 210, 120) if which == 'after' else (200, 200, 200))
    blocks.append(row)
# the numbers
def mres(name):
    p = os.path.join(T, name); return json.load(open(p)) if os.path.exists(p) else {}
mb, ma = mres('results-measure-look1-before.json'), mres('results-measure-look1-after.json')
lines = ['The numbers (measure.py: a 640 x 400 window, 120 views; Laptop first)', '']
for s in ('laptop', 'phone'):
    if s in mb and s in ma:
        B, A = mb[s], ma[s]
        lines.append('%s   average %.2f M -> %.2f M   heaviest %.2f M -> %.2f M   draw calls %d -> %d' % (s.capitalize(), B['mean'] / 1e6, A['mean'] / 1e6, B['heaviest'][0]['tris'] / 1e6, A['heaviest'][0]['tris'] / 1e6, B['calls_mean'], A['calls_mean']))
        lines.append('          start %.2f M -> %.2f M   from the air %.2f M -> %.2f M' % (B['start']['tris'] / 1e6, A['start']['tris'] / 1e6, B['air']['tris'] / 1e6, A['air']['tris'] / 1e6))
ld, fp = mres('results-load-look1.json'), mres('results-fps-look1.json')
av = lambda a: sum(a) / len(a)
for s in ('laptop', 'phone'):
    if s in ld and s in fp:
        lines.append('%s   starting up %.1f s -> %.1f s   frames a second at the start %.2f -> %.2f (this machine)' % (s.capitalize(), av(ld[s]['before']), av(ld[s]['after']), av(fp[s]['before']), av(fp[s]['after'])))
def asis(P, part):
    t = P.get('text', ''); sec = t.split(part, 1)[1] if part in t else ''
    for l in sec.split('\n'):
        if l.startswith('As it is (nothing off)'):
            f = l.split(); return '%s frames a second, thinking %s ms, drawing (chip) %s ms' % (f[5], f[6], f[9])
    return '?'
pb, pa = mres('results-panel-look1-before.json'), mres('results-panel-look1.json')
if pb.get('text') and pa.get('text'):
    lines.append('Test panel run on the Phone setting (this machine):')
    lines.append('  standing, before: %s' % asis(pb, 'STANDING')); lines.append('  standing, after:   %s' % asis(pa, 'STANDING'))
    lines.append('  gliding, before:   %s' % asis(pb, 'GLIDING')); lines.append('  gliding, after:     %s' % asis(pa, 'GLIDING'))
im = Image.new('RGB', (W, 40 + 34 * len(lines)), (18, 16, 28)); d = ImageDraw.Draw(im)
for i, t in enumerate(lines): d.text((16, 16 + 34 * i), t, font=F3 if i else F2, fill=(230, 230, 240))
blocks.append(im)
H = sum(b.height + 6 for b in blocks); sheet = Image.new('RGB', (W, H), (8, 8, 12)); y = 0
for b in blocks: sheet.paste(b, (0, y)); y += b.height + 6
sheet.save(os.path.join(D, 'before-after-sheet.jpg'), quality=84); print('sheet', sheet.size)
