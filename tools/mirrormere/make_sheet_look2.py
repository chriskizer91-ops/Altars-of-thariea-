#!/usr/bin/env python3
"""make_sheet_look2.py: Mirrormere's look pass 2 sheet, docs/mirrormere/look-2/before-after-sheet.jpg: 1080 wide, for the
phone. Made from pass 1's make_sheet_look.py (unchanged). Each view from tests/mirrormere/look2_views.json: its name, the
'before' picture above the 'after' one (Laptop views first, then the Phone views side by side), the camera in thick
forest (look2_camera.py's pictures, rule off and on), then the numbers (results-measure-look2-*.json,
results-look2-cost.json, results-panel-look2*.json, results-look2-camera.json). Run after look2_shots.py and the measures:
    python3 -I tools/mirrormere/make_sheet_look2.py"""
import json, os
from PIL import Image, ImageDraw, ImageFont
REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
D = os.path.join(REPO, 'docs', 'mirrormere', 'look-2'); T = os.path.join(REPO, 'tests', 'mirrormere')
V = json.load(open(os.path.join(T, 'look2_views.json')))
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
 'M01-lake-from-start-low': 'The lake from the start, looking low', 'M02-lodge-floor-round-window': "From the lodge's floor, through the round window",
 'M03-jetty-end-across': "From the north jetty's end, across the lake", 'M04-stones-rite-view': 'From the standing stones (the rite): the island in the water',
 'M05-rim-down-on-lake': 'From the rim, down on the lake', 'M06-arch-from-dais-edge': "The arch from the dais' edge, and its reflection",
 'M07-steep-bank-8m': 'A steep bank near the start, from 8 m', 'M08-forest-1': 'Thick forest 1', 'M09-forest-2': 'Thick forest 2', 'M10-forest-3': 'Thick forest 3',
 'Q1-lake-from-start-low': 'Lake, low', 'Q2-stones-rite-view': 'Stones', 'Q3-forest-1': 'Forest',
 'P1-start': 'Start', 'P2-lodge-close': 'Lodge', 'P3-far-shore-from-island-north': 'Island, N', 'P4-west-border': 'Border'}
blocks = []
def title(t, f=F1, h=56, col=(255, 236, 200)):
    im = Image.new('RGB', (W, h), (18, 16, 28)); ImageDraw.Draw(im).text((16, (h - f.size) // 2 - 2), t, font=f, fill=col); return im
blocks.append(title('Mirrormere look pass 2 (Dec 12, 2026)', font(40), 74))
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
ph = [v['name'] for v in V['phone']]
for part in (ph[:4], ph[4:]):
    if not part: continue
    cw = W // 4; chh = round(cw * 915 / 412)
    for which in ('before', 'after'):
        row = Image.new('RGB', (W, chh + 34), (18, 16, 28)); d = ImageDraw.Draw(row)
        for i, n in enumerate(part):
            p = os.path.join(D, which, n + '.jpg')
            if os.path.exists(p): row.paste(Image.open(p).convert('RGB').resize((cw, chh), Image.LANCZOS), (i * cw, 34))
            d.text((i * cw + 6, 6), which.upper() + ': ' + NAMES.get(n, n), font=F3, fill=(255, 210, 120) if which == 'after' else (200, 200, 200))
        blocks.append(row)
# the camera in thick forest: look2_camera.py's pictures, the rule off (as pass 1 left it) and on
CAM = os.path.join(D, 'camera'); cr = json.load(open(os.path.join(T, 'results-look2-camera.json'))) if os.path.exists(os.path.join(T, 'results-look2-camera.json')) else {}
pics = cr.get('pictures', [])
if pics:
    blocks.append(title('Thick forest: a tree the camera stands inside. LEFT: as pass 1 left it. RIGHT: pass 2 (that tree not drawn)', F3, 46))
    for off, on in zip(pics[0::2], pics[1::2]):
        row = Image.new('RGB', (W, round(W / 2 * 720 / 1280)), (18, 16, 28))
        for i, f in enumerate((off, on)):
            if os.path.exists(os.path.join(CAM, f)): row.paste(Image.open(os.path.join(CAM, f)).convert('RGB').resize((W // 2, round(W / 2 * 720 / 1280)), Image.LANCZOS), (i * W // 2, 0))
        blocks.append(row)
# the numbers
def mres(name):
    p = os.path.join(T, name); return json.load(open(p)) if os.path.exists(p) else {}
mb, ma = mres('results-measure-look2-before.json'), mres('results-measure-look2-after.json')
lines = ['The numbers (Laptop first). measure.py: a 640 x 400 window, 120 views', '']
for s in ('laptop', 'phone'):
    if s in mb and s in ma:
        B, A = mb[s], ma[s]
        lines.append('%s   average %.2f M -> %.2f M   heaviest %.2f M -> %.2f M   draw calls %d -> %d' % (s.capitalize(), B['mean'] / 1e6, A['mean'] / 1e6, B['heaviest'][0]['tris'] / 1e6, A['heaviest'][0]['tris'] / 1e6, B['calls_mean'], A['calls_mean']))
        lines.append('          start %.2f M -> %.2f M   from the air %.2f M -> %.2f M' % (B['start']['tris'] / 1e6, A['start']['tris'] / 1e6, B['air']['tris'] / 1e6, A['air']['tris'] / 1e6))
co = mres('results-look2-cost.json')
for s in ('laptop', 'phone'):
    c = co.get(s)
    if c: lines.append('%s   drawing a frame (%d views): %d -> %d ms; water\'s share %d -> %d ms' % (s.capitalize(), c['views'], c['before_ms'], c['after_ms'], c['before_water_ms'], c['after_water_ms']))
def asis(P, part):
    t = P.get('text', ''); sec = t.split(part, 1)[1] if part in t else ''
    for l in sec.split('\n'):
        if l.startswith('As it is (nothing off)'):
            f = l.split(); return '%s fps, think %s, chip %s ms' % (f[5], f[6], f[9])
    return '?'
for s, (fb, fa) in (('Laptop', ('results-panel-look2-before-laptop.json', 'results-panel-look2-laptop.json')), ('Phone', ('results-panel-look2-before.json', 'results-panel-look2.json'))):
    pb, pa = mres(fb), mres(fa)
    if pb.get('text') and pa.get('text'):
        lines.append('Test panel run, %s setting (this machine):' % s)
        lines.append('  standing: %s -> %s' % (asis(pb, 'STANDING'), asis(pa, 'STANDING')))
        lines.append('  gliding:  %s -> %s' % (asis(pb, 'GLIDING'), asis(pa, 'GLIDING')))
if cr: lines.append('Camera in the forest (160 views): within 3 m of her %d of 160; inside a crown %d of 160 (that tree not drawn)' % (cr['views_closer_than_3m'], cr['views_camera_inside_a_crown']))
im = Image.new('RGB', (W, 40 + 34 * len(lines)), (18, 16, 28)); d = ImageDraw.Draw(im)
for i, t in enumerate(lines): d.text((16, 16 + 34 * i), t, font=font(19) if i else F2, fill=(230, 230, 240))
blocks.append(im)
H = sum(b.height + 6 for b in blocks); sheet = Image.new('RGB', (W, H), (8, 8, 12)); y = 0
for b in blocks: sheet.paste(b, (0, y)); y += b.height + 6
sheet.save(os.path.join(D, 'before-after-sheet.jpg'), quality=84); print('sheet', sheet.size)
