"""make_sheet_look4.py: Mirrormere look pass 4's sheet: every before and after pair side by side, labelled, about 1600 wide.
    python3 -I tools/mirrormere/make_sheet_look4.py        writes docs/mirrormere/look-4/sheet.jpg"""
import os, sys
sys.dont_write_bytecode = True
from PIL import Image, ImageDraw, ImageFont
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'docs', 'mirrormere', 'look-4')
W = 1600; G = 10
def font(n):
    for f in ('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'):
        if os.path.exists(f): return ImageFont.truetype(f, n)
    return ImageFont.load_default()
F1, F2 = font(26), font(17)
WIDE = [('look-01-village-from-30m', 'The village from 30 m (the coordinator\'s look-01)'), ('look-02-village-from-15m', 'The village from 15 m (look-02)'),
        ('look-03-looking-up', 'Looking up (look-03)'), ('look-04-looking-down-on-her', 'The camera above the water, looking down at her under it (look-04)'),
        ('look-05-looking-back-to-the-island', 'Looking back toward the island (look-05)'), ('look-06-sideways', 'Sideways (look-06)'),
        ('look-07-crossing', 'Rising: the camera crossing the surface (look-07)'), ('look-08-island-foot', 'The island\'s foot (look-08)'),
        ('look-09-island-foot-looking-up', 'The island\'s foot, looking up (look-09)'), ('look-10-seen-from-above', 'From above the water: a witch under it (look-10)'),
        ('O1-open-bed-facing-the-island', 'Mine: the open lake bed, facing the island'), ('O2-open-bed-facing-back-to-the-start', 'Mine: the open lake bed, facing back to the start'),
        ('O3-the-shallows-along-the-shore', 'Mine: the shallows along the shore (about 3 m deep)'), ('O4-island-foot-far-side', 'Mine: the island\'s foot from its far side'),
        ('O5-the-deepest-bed', 'Mine: the deepest part of the lake (about 11 m)'),
        ('L01-the-start', 'Above the water, nothing should change: the start'), ('L03-the-lodge-from-the-lake', 'Above the water: the lodge from the lake'),
        ('K02-the-chooser-by-the-mouse', 'The Laptop chooser, opened with the mouse')]
TALL = [('P1-phone-village-from-30m', 'Phone: the village from 30 m'), ('P2-phone-island-foot-far-side', 'Phone: the island\'s foot from its far side')]
rows = []
def bar(text, h=34):
    b = Image.new('RGB', (W, h), (34, 18, 48)); ImageDraw.Draw(b).text((12, 7), text, font=F2, fill=(246, 234, 212)); return b
def pair(name, label, w):
    a, b = Image.open(os.path.join(D, 'before', name + '.jpg')), Image.open(os.path.join(D, 'after', name + '.jpg'))
    h = int(a.height * w / a.width); return a.resize((w, h)), b.resize((w, h)), h
head = Image.new('RGB', (W, 92), (20, 10, 30)); dr = ImageDraw.Draw(head)
dr.text((14, 12), 'Mirrormere, look pass 4: the lake bed under the water', font=F1, fill=(255, 236, 190))
dr.text((14, 52), 'Left: BEFORE (the page as stage B left it).  Right: AFTER (this pass).  Same cameras, same moment of the game\'s clock. Laptop 1280 x 720 first.', font=F2, fill=(220, 210, 235))
rows.append(head)
hw = (W - G) // 2
for name, label in WIDE:
    if not os.path.exists(os.path.join(D, 'after', name + '.jpg')): continue
    a, b, h = pair(name, label, hw); r = Image.new('RGB', (W, h), (20, 10, 30)); r.paste(a, (0, 0)); r.paste(b, (hw + G, 0))
    rows.append(bar(label + '      BEFORE  |  AFTER')); rows.append(r)
tw = (W - 3 * G) // 4; r = None; x = 0
items = [t for t in TALL if os.path.exists(os.path.join(D, 'after', t[0] + '.jpg'))]
if items:
    rows.append(bar('   |   '.join(l for _, l in items) + '      (each: BEFORE  |  AFTER)'))
    hs = []; tiles = []
    for name, label in items: a, b, h = pair(name, label, tw); tiles += [a, b]; hs.append(h)
    r = Image.new('RGB', (W, max(hs)), (20, 10, 30))
    for i, t in enumerate(tiles): r.paste(t, (i * (tw + G), 0))
    rows.append(r)
# the first-cast line on the Phone (the top of the screen, enlarged)
if os.path.exists(os.path.join(D, 'after', 'T1-phone-first-cast-line.jpg')):
    rows.append(bar('Phone: the line the first time Crescent Blades is cast (the top of the screen, enlarged)      BEFORE  |  AFTER'))
    a, b = [Image.open(os.path.join(D, w, 'T1-phone-first-cast-line.jpg')).crop((0, 40, 412, 220)) for w in ('before', 'after')]
    a, b = a.resize((hw, int(180 * hw / 412))), b.resize((hw, int(180 * hw / 412))); r = Image.new('RGB', (W, a.height), (20, 10, 30)); r.paste(a, (0, 0)); r.paste(b, (hw + G, 0)); rows.append(r)
H = sum(x.height for x in rows) + G * len(rows); S = Image.new('RGB', (W, H), (20, 10, 30)); y = 0
for x in rows: S.paste(x, (0, y)); y += x.height + G
S.save(os.path.join(D, 'sheet.jpg'), quality=84); print('sheet', S.size)
